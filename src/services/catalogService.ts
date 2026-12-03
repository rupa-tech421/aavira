
import { supabase } from '../lib/supabase';
import type { Category, Collection, Product } from '../types/database';
import {
  storageMediaService,
  type StorageMediaAsset,
} from './storageMediaService';

export type ProductSortOption = 'newest' | 'price_asc' | 'price_desc';

export interface ProductFilterParams {
  query?: string;
  categorySlug?: string;
  collectionSlug?: string;
  newArrivalsOnly?: boolean;
  featuredOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  colour?: string;
  sort?: ProductSortOption;
}

const PRODUCT_SELECT = `
  id, name, slug, description, price_inr, sale_price_inr,
  category_id, collection_id, sku, stock_quantity,
  is_featured, is_new_arrival, is_published, created_at, updated_at,
  category:categories(id, name, slug, description, image_url, is_active, display_order, created_at, updated_at),
  collection:collections(id, name, slug, description, hero_image_url, is_active, is_featured, display_order, created_at, updated_at),
  variants:product_variants(id, product_id, size, colour, colour_hex, stock_quantity, sku, created_at, updated_at),
  images:product_images(id, product_id, storage_path, public_url, alt_text, is_primary, display_order, created_at)
`;

function sanitizeSearchTerm(raw: string): string {
  return raw.replace(/[,().%*\\]/g, ' ').trim();
}

function handleCatalogError(error: { code?: string; message?: string }): never {
  if (
    error.code === 'PGRST205' ||
    error.message?.includes('schema cache') ||
    error.message?.includes('does not exist')
  ) {
    throw new Error(
      'Supabase tables are not initialized yet. Run the SQL migrations in supabase/migrations/ in your Supabase SQL Editor.'
    );
  }

  throw new Error(error.message || 'Unable to query Supabase catalog.');
}

function enrichCategoryImage(
  cat: Category,
  assets: StorageMediaAsset[]
): Category {
  const matched = storageMediaService.pickPrimaryAsset(
    assets,
    cat.name,
    cat.slug
  );

  return {
    ...cat,
    image_url: matched?.publicUrl || cat.image_url || null,
  };
}

function enrichCollectionImage(
  col: Collection,
  assets: StorageMediaAsset[]
): Collection {
  const matched = storageMediaService.pickPrimaryAsset(
    assets,
    col.name,
    col.slug
  );

  return {
    ...col,
    hero_image_url: matched?.publicUrl || col.hero_image_url || null,
  };
}

function resolveProductImage(
  row: Record<string, unknown>,
  categoryAssets: StorageMediaAsset[],
  collectionAssets: StorageMediaAsset[]
): Product {
  const product = row as unknown as Product;
  const cat = product.category;
  const col = product.collection;

  const matchedCatAsset = cat
    ? storageMediaService.pickPrimaryAsset(
        categoryAssets,
        cat.name,
        cat.slug
      )
    : null;

  const matchedColAsset = col
    ? storageMediaService.pickPrimaryAsset(
        collectionAssets,
        col.name,
        col.slug
      )
    : null;

  const productImage = [...(product.images ?? [])].sort(
    (a, b) =>
      Number(b.is_primary) - Number(a.is_primary) ||
      a.display_order - b.display_order
  )[0];

  return {
    ...product,
    resolved_image_url:
      productImage?.public_url ||
      matchedCatAsset?.publicUrl ||
      cat?.image_url ||
      matchedColAsset?.publicUrl ||
      col?.hero_image_url ||
      null,
  };
}

export const catalogService = {
  async getCategories(): Promise<Category[]> {
    if (!supabase) return [];

    const [{ data, error }, categoryAssets] = await Promise.all([
      supabase
        .from('categories')
        .select(
          'id, name, slug, description, image_url, is_active, display_order, created_at, updated_at'
        )
        .eq('is_active', true)
        .order('display_order', { ascending: true }),
      storageMediaService.listCategoryAssets(),
    ]);

    if (error) handleCatalogError(error);

    return ((data ?? []) as Category[]).map((c) =>
      enrichCategoryImage(c, categoryAssets)
    );
  },
  
  async getCategoryBySlug(slug: string): Promise<Category | null> {
    if (!supabase) return null;

    const [{ data, error }, categoryAssets] = await Promise.all([
      supabase
        .from('categories')
        .select(
          'id, name, slug, description, image_url, is_active, display_order, created_at, updated_at'
        )
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle(),
      storageMediaService.listCategoryAssets(),
    ]);

    if (error) handleCatalogError(error);
    if (!data) return null;

    return enrichCategoryImage(data as Category, categoryAssets);
  },
    async getCollectionGallery(
    slug: string
  ): Promise<StorageMediaAsset[]> {
    return storageMediaService.getCollectionGallery(slug);
  },
  async getCollections(featuredOnly = false): Promise<Collection[]> {
    if (!supabase) return [];

    let query = supabase
      .from('collections')
      .select(
        'id, name, slug, description, hero_image_url, is_active, is_featured, display_order, created_at, updated_at'
      )
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (featuredOnly) {
      query = query.eq('is_featured', true);
    }

    const [{ data, error }, collectionAssets] = await Promise.all([
      query,
      storageMediaService.listCollectionAssets(),
    ]);

    if (error) handleCatalogError(error);

    return ((data ?? []) as Collection[]).map((c) =>
      enrichCollectionImage(c, collectionAssets)
    );
  },

  async getCollectionBySlug(slug: string): Promise<Collection | null> {
    if (!supabase) return null;

    const [{ data, error }, collectionAssets] = await Promise.all([
      supabase
        .from('collections')
        .select(
          'id, name, slug, description, hero_image_url, is_active, is_featured, display_order, created_at, updated_at'
        )
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle(),
      storageMediaService.listCollectionAssets(),
    ]);

    if (error) handleCatalogError(error);
    if (!data) return null;

    return enrichCollectionImage(data as Collection, collectionAssets);
  },

  async searchProducts(filters: ProductFilterParams = {}): Promise<Product[]> {
    if (!supabase) return [];

    let categoryId: string | undefined;

    if (filters.categorySlug) {
      const cat = await catalogService.getCategoryBySlug(
        filters.categorySlug
      );

      if (!cat) return [];
      categoryId = cat.id;
    }

    let collectionId: string | undefined;

    if (filters.collectionSlug) {
      const col = await catalogService.getCollectionBySlug(
        filters.collectionSlug
      );

      if (!col) return [];
      collectionId = col.id;
    }

    let query = supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('is_published', true);

    if (categoryId) query = query.eq('category_id', categoryId);
    if (collectionId) query = query.eq('collection_id', collectionId);
    if (filters.newArrivalsOnly) {
      query = query.eq('is_new_arrival', true);
    }
    if (filters.featuredOnly) {
      query = query.eq('is_featured', true);
    }
    if (typeof filters.minPrice === 'number') {
      query = query.gte('price_inr', filters.minPrice);
    }
    if (typeof filters.maxPrice === 'number') {
      query = query.lte('price_inr', filters.maxPrice);
    }

    const cleanSearch = filters.query
      ? sanitizeSearchTerm(filters.query)
      : '';

    if (cleanSearch) {
      const [matchingCats, matchingCols] = await Promise.all([
        supabase
          .from('categories')
          .select('id')
          .eq('is_active', true)
          .ilike('name', `%${cleanSearch}%`),

        supabase
          .from('collections')
          .select('id')
          .eq('is_active', true)
          .ilike('name', `%${cleanSearch}%`),
      ]);

      const orParts = [
        `name.ilike.%${cleanSearch}%`,
        `description.ilike.%${cleanSearch}%`,
      ];

      const catIds = (matchingCats.data ?? [])
        .map((c) => c.id)
        .filter(Boolean);

      if (catIds.length > 0) {
        orParts.push(`category_id.in.(${catIds.join(',')})`);
      }

      const colIds = (matchingCols.data ?? [])
        .map((c) => c.id)
        .filter(Boolean);

      if (colIds.length > 0) {
        orParts.push(`collection_id.in.(${colIds.join(',')})`);
      }

      query = query.or(orParts.join(','));
    }

    switch (filters.sort) {
      case 'price_asc':
        query = query.order('price_inr', { ascending: true });
        break;

      case 'price_desc':
        query = query.order('price_inr', { ascending: false });
        break;

      case 'newest':
      default:
        query = query.order('created_at', { ascending: false });
        break;
    }

    const [{ data, error }, categoryAssets, collectionAssets] =
      await Promise.all([
        query,
        storageMediaService.listCategoryAssets(),
        storageMediaService.listCollectionAssets(),
      ]);

    if (error) handleCatalogError(error);

    let products = (data ?? []).map((row) =>
      resolveProductImage(
        row as Record<string, unknown>,
        categoryAssets,
        collectionAssets
      )
    );

    if (filters.size) {
      const targetSize = filters.size.toLowerCase();

      products = products.filter((p) =>
        p.variants?.some(
          (v) =>
            v.size.toLowerCase() === targetSize &&
            v.stock_quantity > 0
        )
      );
    }

    if (filters.colour) {
      const targetColour = filters.colour.toLowerCase();

      products = products.filter((p) =>
        p.variants?.some(
          (v) =>
            v.colour.toLowerCase() === targetColour &&
            v.stock_quantity > 0
        )
      );
    }

    return products;
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    if (!supabase) return null;

    const [{ data, error }, categoryAssets, collectionAssets] =
      await Promise.all([
        supabase
          .from('products')
          .select(PRODUCT_SELECT)
          .eq('slug', slug)
          .eq('is_published', true)
          .maybeSingle(),

        storageMediaService.listCategoryAssets(),
        storageMediaService.listCollectionAssets(),
      ]);

    if (error) handleCatalogError(error);
    if (!data) return null;

    return resolveProductImage(
      data as Record<string, unknown>,
      categoryAssets,
      collectionAssets
    );
  },

  async getRelatedProducts(
    productId: string,
    categoryId: string | null,
    limit = 4
  ): Promise<Product[]> {
    if (!supabase) return [];

    let query = supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('is_published', true)
      .neq('id', productId)
      .limit(limit);

    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    const [{ data, error }, categoryAssets, collectionAssets] =
      await Promise.all([
        query.order('created_at', { ascending: false }),
        storageMediaService.listCategoryAssets(),
        storageMediaService.listCollectionAssets(),
      ]);

    if (error) handleCatalogError(error);

    return (data ?? []).map((row) =>
      resolveProductImage(
        row as Record<string, unknown>,
        categoryAssets,
        collectionAssets
      )
    );
  },
};
