
import { requireSupabase } from '../lib/supabase';
import type {
  Category,
  Collection,
  ContactMessage,
  Product,
  ProductImage,
  ProductVariant,
} from '../types/database';
import { AAVIRA_BUCKET } from './storageMediaService';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface ProductUpsertInput {
  name: string;
  slug: string;
  description: string;
  price_inr: number;
  sale_price_inr: number | null;
  category_id: string | null;
  collection_id: string | null;
  sku: string;
  stock_quantity: number;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_published: boolean;
}

export interface VariantInput {
  size: string;
  colour: string;
  colour_hex: string;
  stock_quantity: number;
  sku?: string;
}

export const adminService = {
  validateImageFile(file: File): void {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error(
        `Unsupported image format (${file.type || 'unknown'}). Allowed: JPEG, PNG, WebP.`
      );
    }

    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error(
        `Image "${file.name}" exceeds the 5 MB limit (${(file.size / (1024 * 1024)).toFixed(2)} MB).`
      );
    }
  },

  async uploadBucketImage(
    folder: 'categories' | 'collections',
    slug: string,
    file: File
  ): Promise<string> {
    const supabase = requireSupabase();
    adminService.validateImageFile(file);

    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${folder}/${slug}.${ext}`;

    const { error } = await supabase.storage
      .from(AAVIRA_BUCKET)
      .upload(path, file, {
        contentType: file.type,
        upsert: true,
      });

    if (error) throw error;

    const { data } = supabase.storage.from(AAVIRA_BUCKET).getPublicUrl(path);
    return data.publicUrl;
  },

  async uploadProductImages(
    productId: string,
    files: File[],
    existingImageCount: number
  ): Promise<ProductImage[]> {
    const supabase = requireSupabase();
    const uploadedImages: ProductImage[] = [];
    const uploadedPaths: string[] = [];

    try {
      for (let index = 0; index < files.length; index++) {
        const file = files[index];
        adminService.validateImageFile(file);

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
        const path = `products/${productId}/${Date.now()}-${index}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from(AAVIRA_BUCKET)
          .upload(path, file, {
            contentType: file.type,
            upsert: false,
          });

        if (uploadError) throw uploadError;

        uploadedPaths.push(path);

        const { data: publicData } = supabase.storage
          .from(AAVIRA_BUCKET)
          .getPublicUrl(path);

        const { data, error: insertError } = await supabase
          .from('product_images')
          .insert({
            product_id: productId,
            storage_path: path,
            public_url: publicData.publicUrl,
            alt_text: file.name,
            is_primary: existingImageCount + index === 0,
            display_order: existingImageCount + index,
          })
          .select()
          .single();

        if (insertError) throw insertError;

        uploadedImages.push(data as ProductImage);
      }

      return uploadedImages;
    } catch (error) {
      // Clean up files uploaded during this failed operation.
      if (uploadedPaths.length > 0) {
        await supabase.storage.from(AAVIRA_BUCKET).remove(uploadedPaths);
      }

      if (uploadedImages.length > 0) {
        await supabase
          .from('product_images')
          .delete()
          .in(
            'id',
            uploadedImages.map((image) => image.id)
          );
      }

      throw error;
    }
  },

  async deleteProductImage(image: ProductImage): Promise<void> {
    const supabase = requireSupabase();

    const { error: storageError } = await supabase.storage
      .from(AAVIRA_BUCKET)
      .remove([image.storage_path]);

    if (storageError) throw storageError;

    const { error: databaseError } = await supabase
      .from('product_images')
      .delete()
      .eq('id', image.id);

    if (databaseError) throw databaseError;
  },

  async getOverviewStats() {
    const supabase = requireSupabase();

    const [productsRes, categoriesRes, collectionsRes, messagesRes] =
      await Promise.all([
        supabase.from('products').select('id, is_published'),
        supabase.from('categories').select('id, is_active'),
        supabase.from('collections').select('id, is_active'),
        supabase.from('contact_messages').select('id, is_read'),
      ]);

    const products = productsRes.data ?? [];
    const categories = categoriesRes.data ?? [];
    const collections = collectionsRes.data ?? [];
    const messages = messagesRes.data ?? [];

    return {
      totalProducts: products.length,
      publishedProducts: products.filter((p) => p.is_published).length,
      activeCategories: categories.filter((c) => c.is_active).length,
      totalCollections: collections.length,
      unreadMessages: messages.filter((m) => !m.is_read).length,
      totalMessages: messages.length,
    };
  },

  async listAllProducts(): Promise<Product[]> {
    const supabase = requireSupabase();

    const { data, error } = await supabase
      .from('products')
      .select(`
        id, name, slug, description, price_inr, sale_price_inr,
        category_id, collection_id, sku, stock_quantity,
        is_featured, is_new_arrival, is_published, created_at, updated_at,
        category:categories(id, name, slug, image_url),
        collection:collections(id, name, slug, hero_image_url),
        variants:product_variants(id, product_id, size, colour, colour_hex, stock_quantity, sku, created_at, updated_at),
        images:product_images(id, product_id, storage_path, public_url, alt_text, is_primary, display_order, created_at)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data ?? []) as unknown as Product[];
  },

  async createProduct(input: ProductUpsertInput): Promise<Product> {
    const supabase = requireSupabase();

    const { data, error } = await supabase
      .from('products')
      .insert(input)
      .select()
      .single();

    if (error) throw error;
    return data as Product;
  },

  async updateProduct(
    productId: string,
    input: Partial<ProductUpsertInput>
  ): Promise<Product> {
    const supabase = requireSupabase();

    const { data, error } = await supabase
      .from('products')
      .update(input)
      .eq('id', productId)
      .select()
      .single();

    if (error) throw error;
    return data as Product;
  },

  async deleteProduct(productId: string): Promise<void> {
    const supabase = requireSupabase();

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId);

    if (error) throw error;
  },

  async upsertProductVariant(
    productId: string,
    variant: VariantInput
  ): Promise<ProductVariant> {
    const supabase = requireSupabase();

    const { data, error } = await supabase
      .from('product_variants')
      .upsert(
        {
          product_id: productId,
          size: variant.size.trim(),
          colour: variant.colour.trim(),
          colour_hex: variant.colour_hex || null,
          stock_quantity: variant.stock_quantity,
          sku: variant.sku?.trim() || null,
        },
        { onConflict: 'product_id,size,colour' }
      )
      .select()
      .single();

    if (error) throw error;
    return data as ProductVariant;
  },

  async deleteProductVariant(variantId: string): Promise<void> {
    const supabase = requireSupabase();

    const { error } = await supabase
      .from('product_variants')
      .delete()
      .eq('id', variantId);

    if (error) throw error;
  },

  async listAllCategories(): Promise<Category[]> {
    const supabase = requireSupabase();

    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) throw error;
    return (data ?? []) as Category[];
  },

  async createCategory(input: {
    name: string;
    slug: string;
    description: string;
    image_url: string;
    is_active: boolean;
    display_order: number;
  }): Promise<Category> {
    const supabase = requireSupabase();

    const { data, error } = await supabase
      .from('categories')
      .insert(input)
      .select()
      .single();

    if (error) throw error;
    return data as Category;
  },

  async updateCategory(
    id: string,
    input: Partial<Category>
  ): Promise<Category> {
    const supabase = requireSupabase();

    const { data, error } = await supabase
      .from('categories')
      .update(input)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Category;
  },

  async deleteCategory(id: string): Promise<void> {
    const supabase = requireSupabase();

    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async listAllCollections(): Promise<Collection[]> {
    const supabase = requireSupabase();

    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) throw error;
    return (data ?? []) as Collection[];
  },

  async createCollection(input: {
    name: string;
    slug: string;
    description: string;
    hero_image_url: string;
    is_active: boolean;
    is_featured: boolean;
    display_order: number;
  }): Promise<Collection> {
    const supabase = requireSupabase();

    const { data, error } = await supabase
      .from('collections')
      .insert(input)
      .select()
      .single();

    if (error) throw error;
    return data as Collection;
  },

  async updateCollection(
    id: string,
    input: Partial<Collection>
  ): Promise<Collection> {
    const supabase = requireSupabase();

    const { data, error } = await supabase
      .from('collections')
      .update(input)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Collection;
  },

  async deleteCollection(id: string): Promise<void> {
    const supabase = requireSupabase();

    const { error } = await supabase
      .from('collections')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async listContactMessages(): Promise<ContactMessage[]> {
    const supabase = requireSupabase();

    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data ?? []) as ContactMessage[];
  },

  async setMessageRead(id: string, isRead: boolean): Promise<void> {
    const supabase = requireSupabase();

    const { error } = await supabase
      .from('contact_messages')
      .update({ is_read: isRead })
      .eq('id', id);

    if (error) throw error;
  },

  async deleteContactMessage(id: string): Promise<void> {
    const supabase = requireSupabase();

    const { error } = await supabase
      .from('contact_messages')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};
