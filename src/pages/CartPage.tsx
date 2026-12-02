import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import {
  getAvailableStockForItem,
  getUnitPriceInr,
} from '../services/cartService';
import { formatINR } from '../utils/format';
import { ProductImageFrame } from '../components/common/ProductImageFrame';

export function CartPage() {
  const { user } = useAuth();
  const { items, subtotal, loading, error, updateQuantity, removeItem } = useCart();

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4DACB] pb-6">
        <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
          Aavira Boutique
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-normal text-[#2C1E18] sm:text-5xl">
          Shopping Bag
        </h1>
        {!user && items.length > 0 && (
          <p className="mt-2 text-xs text-[#5E4B42]">
            Your bag is saved locally in this browser.{' '}
            <Link
              to="/login?redirect=/cart"
              className="text-[#2C1E18] underline underline-offset-4 hover:text-[#965B5D]"
            >
              Sign in
            </Link>{' '}
            to merge and sync your bag with your account.
          </p>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 border border-[#965B5D]/40 bg-[#965B5D]/10 px-4 py-3 text-xs text-[#965B5D]"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-xs tracking-[0.18em] text-[#847066] uppercase">
          Loading your shopping bag...
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10 border border-[#E4DACB] bg-[#F3EDE3]/50 px-6 py-20 text-center">
          <ShoppingBag
            className="mx-auto h-10 w-10 text-[#847066]"
            strokeWidth={1.3}
            aria-hidden="true"
          />
          <h2 className="mt-4 font-editorial text-3xl text-[#2C1E18]">
            Your Shopping Bag is Empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5E4B42]">
            Explore our seasonal sarees, lehengas, and contemporary silhouettes to begin
            curating your bag.
          </p>
          <Link
            to="/shop"
            className="mt-8 inline-block border border-[#2C1E18] bg-[#2C1E18] px-7 py-3 text-xs tracking-[0.2em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#5E4B42]"
          >
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="divide-y divide-[#E4DACB] border-y border-[#E4DACB] lg:col-span-8">
            {items.map((item) => {
              const product = item.product;
              const imgUrl =
                product?.resolved_image_url ||
                product?.category?.image_url ||
                null;
              const unitPrice = getUnitPriceInr(product);
              const maxStock = getAvailableStockForItem(item);

              return (
                <div
                  key={`${item.product_id}-${item.size}-${item.colour}`}
                  className="flex flex-col gap-5 py-6 sm:flex-row"
                >
                  <Link
                    to={product ? `/product/${product.slug}` : '/shop'}
                    className="w-28 shrink-0 border border-[#E4DACB]"
                  >
                    <ProductImageFrame
                      src={imgUrl}
                      alt={product?.name || 'Aavira garment'}
                      aspectClass="aspect-[3/4]"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          to={product ? `/product/${product.slug}` : '/shop'}
                          className="font-editorial text-2xl text-[#2C1E18] hover:text-[#965B5D]"
                        >
                          {product?.name ?? 'Aavira Silhouette'}
                        </Link>
                        <p className="mt-1 text-xs text-[#847066]">
                          Size: <span className="text-[#2C1E18]">{item.size}</span> ·
                          Colour: <span className="text-[#2C1E18]">{item.colour}</span>
                        </p>
                        {maxStock > 0 && (
                          <p className="mt-1 text-[11px] text-[#847066]">
                            {maxStock} available in stock
                          </p>
                        )}
                      </div>
                      <p className="text-sm font-medium text-[#2C1E18]">
                        {formatINR(unitPrice * item.quantity)}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center border border-[#E4DACB] bg-[#FAF7F2]">
                        <button
                          type="button"
                          onClick={() =>
                            void updateQuantity(
                              item.product_id,
                              item.size,
                              item.colour,
                              item.quantity - 1
                            )
                          }
                          aria-label="Decrease quantity"
                          className="px-3 py-2 text-[#5E4B42] hover:text-[#2C1E18]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-3 text-xs text-[#2C1E18]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            void updateQuantity(
                              item.product_id,
                              item.size,
                              item.colour,
                              item.quantity + 1
                            )
                          }
                          disabled={maxStock > 0 && item.quantity >= maxStock}
                          aria-label="Increase quantity"
                          className="px-3 py-2 text-[#5E4B42] hover:text-[#2C1E18] disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          void removeItem(item.product_id, item.size, item.colour)
                        }
                        className="inline-flex items-center gap-1.5 text-xs text-[#847066] hover:text-[#965B5D]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4">
            <div className="border border-[#E4DACB] bg-[#F3EDE3] p-6 sm:p-8">
              <h2 className="font-editorial text-2xl text-[#2C1E18]">
                Order Summary
              </h2>
              <div className="mt-6 space-y-3 border-b border-[#E4DACB] pb-5 text-sm">
                <div className="flex justify-between text-[#5E4B42]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#2C1E18]">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5E4B42]">
                  <span>Shipping</span>
                  <span>Calculated at launch</span>
                </div>
              </div>

              <div className="mt-5 flex justify-between text-base font-medium text-[#2C1E18]">
                <span>Estimated Total</span>
                <span>{formatINR(subtotal)}</span>
              </div>

              <div className="mt-6 border border-[#C9AD88] bg-[#FAF7F2] p-4 text-xs leading-relaxed text-[#5E4B42]">
                <p className="font-medium tracking-[0.14em] text-[#965B5D] uppercase">
                  Checkout Coming Soon
                </p>
                <p className="mt-1.5">
                  Online payment processing and order placement are planned for a future
                  milestone. Your bag items remain safely saved.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
