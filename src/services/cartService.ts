import { requireSupabase, supabase } from '../lib/supabase';
import type { CartItem, Product } from '../types/database';

const GUEST_CART_KEY = 'aavira_guest_cart_v1';

const CART_ITEM_SELECT = `
  id, product_id, variant_id, size, colour, quantity,
  product:products(
    id, name, slug, price_inr, sale_price_inr, sku, stock_quantity, is_published,
    category:categories(id, name, slug, image_url),
    variants:product_variants(id, product_id, size, colour, colour_hex, stock_quantity, sku, created_at, updated_at)
  )
`;

export function getAvailableStockForItem(item: {
  product?: Product;
  size: string;
  colour: string;
}): number {
  const product = item.product;
  if (!product) return 0;
  if (product.variants && product.variants.length > 0) {
    const matched = product.variants.find(
      (v) => v.size === item.size && v.colour === item.colour
    );
    return matched ? matched.stock_quantity : 0;
  }
  return product.stock_quantity;
}

export function getUnitPriceInr(product?: Product): number {
  if (!product) return 0;
  if (
    typeof product.sale_price_inr === 'number' &&
    product.sale_price_inr < product.price_inr
  ) {
    return product.sale_price_inr;
  }
  return product.price_inr;
}

export const cartService = {
  getGuestCart(): CartItem[] {
    try {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
    } catch {
      return [];
    }
  },

  saveGuestCart(items: CartItem[]): void {
    try {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues gracefully
    }
  },

  clearGuestCart(): void {
    try {
      localStorage.removeItem(GUEST_CART_KEY);
    } catch {
      // Ignore
    }
  },

  async fetchUserCart(userId: string): Promise<CartItem[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('cart_items')
      .select(CART_ITEM_SELECT)
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data ?? []) as unknown as CartItem[];
  },

  async upsertUserCartItem(
    userId: string,
    payload: {
      product_id: string;
      variant_id: string | null;
      size: string;
      colour: string;
      quantity: number;
      maxStock: number;
    }
  ): Promise<void> {
    const client = requireSupabase();
    const clampedQty = Math.min(Math.max(1, payload.quantity), payload.maxStock);
    if (payload.maxStock <= 0) {
      throw new Error('This garment option is currently out of stock.');
    }

    const { error } = await client.from('cart_items').upsert(
      {
        user_id: userId,
        product_id: payload.product_id,
        variant_id: payload.variant_id,
        size: payload.size,
        colour: payload.colour,
        quantity: clampedQty,
      },
      {
        onConflict: 'user_id,product_id,size,colour',
      }
    );

    if (error) throw error;
  },

  async removeUserCartItem(
    userId: string,
    productId: string,
    size: string,
    colour: string
  ): Promise<void> {
    const client = requireSupabase();
    const { error } = await client
      .from('cart_items')
      .delete()
      .eq('user_id', userId)
      .eq('product_id', productId)
      .eq('size', size)
      .eq('colour', colour);

    if (error) throw error;
  },

  async mergeGuestCartToUser(userId: string): Promise<CartItem[]> {
    if (!supabase) return [];
    const guestItems = cartService.getGuestCart();
    if (guestItems.length === 0) {
      return cartService.fetchUserCart(userId);
    }

    const existing = await cartService.fetchUserCart(userId);

    for (const guestItem of guestItems) {
      const existingMatch = existing.find(
        (item) =>
          item.product_id === guestItem.product_id &&
          item.size === guestItem.size &&
          item.colour === guestItem.colour
      );

      let maxStock = getAvailableStockForItem(guestItem);
      if (maxStock <= 0) {
        // Re-fetch authoritative product stock if missing from local storage
        const { data: prod } = await supabase
          .from('products')
          .select(
            'id, stock_quantity, is_published, variants:product_variants(id, size, colour, stock_quantity)'
          )
          .eq('id', guestItem.product_id)
          .eq('is_published', true)
          .maybeSingle();

        if (!prod) continue;
        const typedProd = prod as unknown as Product;
        maxStock = getAvailableStockForItem({
          product: typedProd,
          size: guestItem.size,
          colour: guestItem.colour,
        });
      }

      if (maxStock <= 0) continue;

      const combinedQty = (existingMatch?.quantity ?? 0) + guestItem.quantity;
      const finalQty = Math.min(combinedQty, maxStock);

      await cartService.upsertUserCartItem(userId, {
        product_id: guestItem.product_id,
        variant_id: guestItem.variant_id ?? existingMatch?.variant_id ?? null,
        size: guestItem.size,
        colour: guestItem.colour,
        quantity: finalQty,
        maxStock,
      });
    }

    cartService.clearGuestCart();
    return cartService.fetchUserCart(userId);
  },
};
