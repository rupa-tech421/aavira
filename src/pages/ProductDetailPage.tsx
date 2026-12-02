import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import { catalogService } from '../services/catalogService';
import { useCart } from '../hooks/useCart';
import type { Product } from '../types/database';
import { formatINR } from '../utils/format';
import { ProductImageFrame } from '../components/common/ProductImageFrame';
import { ProductCard } from '../components/catalog/ProductCard';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const [selectedColour, setSelectedColour] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!slug || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    setFeedback(null);
    setQuantity(1);

    catalogService
      .getProductBySlug(slug)
      .then(async (found) => {
        if (!active) return;
        setProduct(found);
        if (found) {
          const firstVariant = found.variants?.[0];
          setSelectedColour(firstVariant?.colour ?? 'Signature');
          setSelectedSize(firstVariant?.size ?? 'Free Size');

          const rel = await catalogService.getRelatedProducts(
            found.id,
            found.category_id,
            4
          );
          if (active) setRelated(rel);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Unable to load product details.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const uniqueColours = useMemo(() => {
    if (!product?.variants || product.variants.length === 0) {
      return [{ colour: 'Signature', hex: '#EAE0D2' }];
    }
    const map = new Map<string, string | null>();
    product.variants.forEach((v) => {
      if (!map.has(v.colour)) {
        map.set(v.colour, v.colour_hex);
      }
    });
    return Array.from(map.entries()).map(([colour, hex]) => ({ colour, hex }));
  }, [product]);

  const uniqueSizes = useMemo(() => {
    if (!product?.variants || product.variants.length === 0) {
      return ['Free Size'];
    }
    return Array.from(new Set(product.variants.map((v) => v.size)));
  }, [product]);

  const matchedVariant = useMemo(() => {
    if (!product?.variants || product.variants.length === 0) return null;
    return (
      product.variants.find(
        (v) => v.colour === selectedColour && v.size === selectedSize
      ) ?? null
    );
  }, [product, selectedColour, selectedSize]);

  const availableStock = useMemo(() => {
    if (!product) return 0;
    if (product.variants && product.variants.length > 0) {
      return matchedVariant ? matchedVariant.stock_quantity : 0;
    }
    return product.stock_quantity;
  }, [matchedVariant, product]);

  const handleAdd = async () => {
    if (!product || availableStock <= 0) return;
    setAdding(true);
    setFeedback(null);
    try {
      await addItem({
        product,
        size: selectedSize,
        colour: selectedColour,
        variantId: matchedVariant?.id ?? null,
        quantity,
        maxStock: availableStock,
      });
      setFeedback('Added to your shopping bag.');
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Unable to add item to bag.'
      );
    } finally {
      setAdding(false);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl text-[#2C1E18]">
          Supabase Connection Required
        </h1>
        <p className="mt-3 text-sm text-[#5E4B42]">
          Product details are loaded from Supabase PostgreSQL. Add your project
          credentials in <code className="bg-[#F3EDE3] px-1.5 py-0.5">.env</code> to
          inspect this garment.
        </p>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid animate-pulse grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="aspect-[3/4] bg-[#EAE0D2] lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <div className="h-4 w-1/4 bg-[#EAE0D2]" />
            <div className="h-10 w-3/4 bg-[#EAE0D2]" />
            <div className="h-6 w-1/3 bg-[#EAE0D2]" />
          </div>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl text-[#2C1E18]">
          {error ? 'Unable to Load Product' : 'Garment Not Found'}
        </h1>
        <p className="mt-3 text-sm text-[#5E4B42]">
          {error ?? 'This garment may be unpublished or no longer available.'}
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block border border-[#2C1E18] px-6 py-3 text-xs tracking-[0.18em] text-[#2C1E18] uppercase"
        >
          Back to Catalog
        </Link>
      </section>
    );
  }

  const primaryImageUrl =
    product.resolved_image_url ||
    product.category?.image_url ||
    product.collection?.hero_image_url ||
    null;
  const hasSale =
    typeof product.sale_price_inr === 'number' &&
    product.sale_price_inr < product.price_inr;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-[#847066]">
        <Link to="/" className="hover:text-[#2C1E18]">
          Home
        </Link>
        <span>/</span>
        {product.category && (
          <>
            <Link to={`/categories/${product.category.slug}`} className="hover:text-[#2C1E18]">
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-[#2C1E18]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Primary Category/Silhouette Image */}
        <div className="lg:col-span-6">
          <div className="border border-[#E4DACB]">
            <ProductImageFrame
              src={primaryImageUrl}
              alt={product.name}
              aspectClass="aspect-[3/4]"
            />
          </div>
        </div>

        {/* Product Details */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-3">
            {product.collection && (
              <Link
                to={`/collections/${product.collection.slug}`}
                className="text-xs tracking-[0.22em] text-[#965B5D] uppercase hover:underline"
              >
                {product.collection.name}
              </Link>
            )}
            <span className="text-xs text-[#847066]">SKU: {product.sku}</span>
          </div>

          <h1 className="mt-2 font-editorial text-4xl font-normal text-[#2C1E18] sm:text-5xl">
            {product.name}
          </h1>

          {/* Pricing */}
          <div className="mt-4 flex items-baseline gap-3">
            {hasSale ? (
              <>
                <span className="text-xl font-medium text-[#965B5D]">
                  {formatINR(product.sale_price_inr!)}
                </span>
                <span className="text-sm text-[#847066] line-through">
                  {formatINR(product.price_inr)}
                </span>
              </>
            ) : (
              <span className="text-xl text-[#2C1E18]">
                {formatINR(product.price_inr)}
              </span>
            )}
            <span className="text-xs text-[#847066]">Inclusive of demonstration taxes</span>
          </div>

          {/* Availability */}
          <p className="mt-3 text-xs tracking-[0.14em] uppercase">
            {availableStock > 0 ? (
              <span className="text-[#5E4B42]">
                In Stock · {availableStock} available in selected option
              </span>
            ) : (
              <span className="text-[#965B5D]">Currently Out of Stock</span>
            )}
          </p>

          {product.description && (
            <p className="mt-6 border-y border-[#E4DACB] py-6 text-sm leading-relaxed text-[#5E4B42]">
              {product.description}
            </p>
          )}

          {/* Colour Selection */}
          <div className="mt-6">
            <p className="text-xs tracking-[0.16em] text-[#5E4B42] uppercase">
              Colour: <span className="font-medium text-[#2C1E18]">{selectedColour}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              {uniqueColours.map(({ colour, hex }) => {
                const isSelected = selectedColour === colour;
                return (
                  <button
                    key={colour}
                    type="button"
                    onClick={() => {
                      setSelectedColour(colour);
                      setQuantity(1);
                    }}
                    className={`flex items-center gap-2 border px-3.5 py-2 text-xs transition-colors ${
                      isSelected
                        ? 'border-[#2C1E18] bg-[#F3EDE3] text-[#2C1E18]'
                        : 'border-[#E4DACB] bg-[#FAF7F2] text-[#5E4B42] hover:border-[#2C1E18]'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-[#2C1E18]/20"
                      style={{ backgroundColor: hex || '#EAE0D2' }}
                    />
                    {colour}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selection */}
          <div className="mt-6">
            <p className="text-xs tracking-[0.16em] text-[#5E4B42] uppercase">
              Size: <span className="font-medium text-[#2C1E18]">{selectedSize}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {uniqueSizes.map((size) => {
                const isSelected = selectedSize === size;
                const variantForSize = product.variants?.find(
                  (v) => v.colour === selectedColour && v.size === size
                );
                const sizeOutOfStock =
                  product.variants && product.variants.length > 0
                    ? !variantForSize || variantForSize.stock_quantity <= 0
                    : false;

                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSelectedSize(size);
                      setQuantity(1);
                    }}
                    className={`min-w-12 border px-4 py-2.5 text-xs tracking-wider uppercase transition-colors ${
                      isSelected
                        ? 'border-[#2C1E18] bg-[#2C1E18] text-[#FAF7F2]'
                        : sizeOutOfStock
                          ? 'border-[#E4DACB] bg-[#FAF7F2] text-[#847066] line-through opacity-60'
                          : 'border-[#E4DACB] bg-[#FAF7F2] text-[#2C1E18] hover:border-[#2C1E18]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex w-32 items-center justify-between border border-[#E4DACB] bg-[#FAF7F2] px-3 py-2.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                className="text-[#5E4B42] disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm text-[#2C1E18]">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))
                }
                aria-label="Increase quantity"
                disabled={quantity >= availableStock}
                className="text-[#5E4B42] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={availableStock <= 0 || adding}
              onClick={() => void handleAdd()}
              className="flex flex-1 items-center justify-center gap-2.5 border border-[#2C1E18] bg-[#2C1E18] px-8 py-3.5 text-xs tracking-[0.2em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#5E4B42] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {availableStock <= 0
                ? 'Out of Stock'
                : adding
                  ? 'Adding...'
                  : 'Add to Shopping Bag'}
            </button>
          </div>

          {feedback && (
            <p
              role="status"
              className="mt-4 flex items-center gap-2 text-xs text-[#2C1E18]"
            >
              <Check className="h-3.5 w-3.5 text-[#965B5D]" aria-hidden="true" />
              {feedback}
            </p>
          )}

          <div className="mt-8 border border-[#E4DACB] bg-[#F3EDE3]/70 p-4 text-xs leading-relaxed text-[#5E4B42]">
            Demonstration Notice: This garment entry is sample catalog data for the
            Aavira storefront showcase and is not available for commercial purchase.
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-24 border-t border-[#E4DACB] pt-16">
          <h2 className="font-editorial text-3xl font-normal text-[#2C1E18]">
            You May Also Like
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
