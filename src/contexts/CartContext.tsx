import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import {
  cartService,
  getAvailableStockForItem,
  getUnitPriceInr,
} from '../services/cartService';
import type { CartItem, Product } from '../types/database';

export interface AddToCartPayload {
  product: Product;
  size: string;
  colour: string;
  variantId: string | null;
  quantity: number;
  maxStock: number;
}

export interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  loading: boolean;
  error: string | null;
  addItem: (payload: AddToCartPayload) => Promise<void>;
  updateQuantity: (
    productId: string,
    size: string,
    colour: string,
    nextQuantity: number
  ) => Promise<void>;
  removeItem: (productId: string, size: string, colour: string) => Promise<void>;
  refreshCart: () => Promise<void>;
}

export const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>(() => cartService.getGuestCart());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const previousUserIdRef = useRef<string | null>(null);

  const loadCart = useCallback(async () => {
    if (authLoading) return;

    if (!user || !isSupabaseConfigured) {
      setItems(cartService.getGuestCart());
      previousUserIdRef.current = null;
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const shouldMerge = previousUserIdRef.current !== user.id;
      const loaded = shouldMerge
        ? await cartService.mergeGuestCartToUser(user.id)
        : await cartService.fetchUserCart(user.id);
      previousUserIdRef.current = user.id;
      setItems(loaded);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to sync shopping bag.'
      );
    } finally {
      setLoading(false);
    }
  }, [authLoading, user]);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const addItem = useCallback(
    async ({
      product,
      size,
      colour,
      variantId,
      quantity,
      maxStock,
    }: AddToCartPayload) => {
      setError(null);
      if (maxStock <= 0) {
        throw new Error('This option is currently out of stock.');
      }

      const existing = items.find(
        (i) =>
          i.product_id === product.id &&
          i.size === size &&
          i.colour === colour
      );
      const nextQty = (existing?.quantity ?? 0) + quantity;
      if (nextQty > maxStock) {
        throw new Error(
          `Only ${maxStock} available in stock for ${size} / ${colour}.`
        );
      }

      if (user && isSupabaseConfigured) {
        await cartService.upsertUserCartItem(user.id, {
          product_id: product.id,
          variant_id: variantId,
          size,
          colour,
          quantity: nextQty,
          maxStock,
        });
        const refreshed = await cartService.fetchUserCart(user.id);
        setItems(refreshed);
        return;
      }

      const nextItems = existing
        ? items.map((i) =>
            i.product_id === product.id &&
            i.size === size &&
            i.colour === colour
              ? { ...i, quantity: nextQty, product }
              : i
          )
        : [
            ...items,
            {
              product_id: product.id,
              variant_id: variantId,
              size,
              colour,
              quantity: nextQty,
              product,
            },
          ];

      cartService.saveGuestCart(nextItems);
      setItems(nextItems);
    },
    [items, user]
  );

  const updateQuantity = useCallback(
    async (
      productId: string,
      size: string,
      colour: string,
      nextQuantity: number
    ) => {
      setError(null);
      const target = items.find(
        (i) =>
          i.product_id === productId &&
          i.size === size &&
          i.colour === colour
      );
      if (!target) return;

      if (nextQuantity <= 0) {
        if (user && isSupabaseConfigured) {
          await cartService.removeUserCartItem(user.id, productId, size, colour);
          setItems(await cartService.fetchUserCart(user.id));
        } else {
          const filtered = items.filter(
            (i) =>
              !(
                i.product_id === productId &&
                i.size === size &&
                i.colour === colour
              )
          );
          cartService.saveGuestCart(filtered);
          setItems(filtered);
        }
        return;
      }

      const maxStock = getAvailableStockForItem(target);
      if (maxStock > 0 && nextQuantity > maxStock) {
        setError(`Maximum available stock reached (${maxStock}).`);
        return;
      }

      if (user && isSupabaseConfigured) {
        await cartService.upsertUserCartItem(user.id, {
          product_id: productId,
          variant_id: target.variant_id ?? null,
          size,
          colour,
          quantity: nextQuantity,
          maxStock: maxStock > 0 ? maxStock : nextQuantity,
        });
        setItems(await cartService.fetchUserCart(user.id));
        return;
      }

      const updated = items.map((i) =>
        i.product_id === productId &&
        i.size === size &&
        i.colour === colour
          ? { ...i, quantity: nextQuantity }
          : i
      );
      cartService.saveGuestCart(updated);
      setItems(updated);
    },
    [items, user]
  );

  const removeItem = useCallback(
    async (productId: string, size: string, colour: string) => {
      setError(null);
      if (user && isSupabaseConfigured) {
        await cartService.removeUserCartItem(user.id, productId, size, colour);
        setItems(await cartService.fetchUserCart(user.id));
        return;
      }

      const filtered = items.filter(
        (i) =>
          !(
            i.product_id === productId &&
            i.size === size &&
            i.colour === colour
          )
      );
      cartService.saveGuestCart(filtered);
      setItems(filtered);
    },
    [items, user]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + getUnitPriceInr(item.product) * item.quantity,
        0
      ),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount,
      subtotal,
      loading,
      error,
      addItem,
      updateQuantity,
      removeItem,
      refreshCart: loadCart,
    }),
    [addItem, error, itemCount, items, loadCart, loading, removeItem, subtotal, updateQuantity]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
