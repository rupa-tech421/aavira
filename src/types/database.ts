export type UserRole = 'customer' | 'admin';

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  hero_image_url: string | null;
  is_active: boolean;
  is_featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  size: string;
  colour: string;
  colour_hex: string | null;
  stock_quantity: number;
  sku: string | null;
  created_at: string;
  updated_at: string;
}
export interface ProductImage {
  id: string;
  product_id: string;
  storage_path: string;
  public_url: string;
  alt_text: string | null;
  is_primary: boolean;
  display_order: number;
  created_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  storage_path: string;
  public_url: string;
  alt_text: string | null;
  is_primary: boolean;
  display_order: number;
  created_at: string;
}
export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price_inr: number;
  sale_price_inr: number | null;
  category_id: string | null;
  collection_id: string | null;
  sku: string;
  stock_quantity: number;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  category?: Category | null;
  collection?: Collection | null;
  variants?: ProductVariant[];
  images?: ProductImage[];
  resolved_image_url?: string | null;
}

export interface CartItem {
  id?: string;
  product_id: string;
  variant_id?: string | null;
  size: string;
  colour: string;
  quantity: number;
  product?: Product;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  created_at: string;
}
