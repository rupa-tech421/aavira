import { Link } from 'react-router-dom';
import type { Product } from '../../types/database';
import { formatINR } from '../../utils/format';
import { ProductImageFrame } from '../common/ProductImageFrame';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const imageSrc =
    product.resolved_image_url ||
    product.category?.image_url ||
    product.collection?.hero_image_url ||
    null;

  const hasSale =
    typeof product.sale_price_inr === 'number' &&
    product.sale_price_inr < product.price_inr;

  const totalVariantStock =
    product.variants && product.variants.length > 0
      ? product.variants.reduce((sum, v) => sum + v.stock_quantity, 0)
      : product.stock_quantity;
  const isOutOfStock = totalVariantStock <= 0;

  return (
    <Link to={`/product/${product.slug}`} className="group block">
      <div className="relative overflow-hidden border border-[#E4DACB]">
        <ProductImageFrame src={imageSrc} alt={product.name} />

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.is_new_arrival && (
            <span className="bg-[#FAF7F2]/95 px-2.5 py-1 text-[10px] tracking-[0.18em] text-[#2C1E18] uppercase">
              New
            </span>
          )}
          {hasSale && (
            <span className="bg-[#965B5D] px-2.5 py-1 text-[10px] tracking-[0.18em] text-[#FAF7F2] uppercase">
              Offer
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-[#2C1E18]/85 px-2.5 py-1 text-[10px] tracking-[0.18em] text-[#FAF7F2] uppercase">
              Out of Stock
            </span>
          )}
        </div>
      </div>

      <div className="pt-3.5">
        {product.category?.name && (
          <p className="text-[11px] tracking-[0.18em] text-[#847066] uppercase">
            {product.category.name}
          </p>
        )}
        <h3 className="mt-1 font-editorial text-xl font-normal text-[#2C1E18] transition-colors group-hover:text-[#965B5D]">
          {product.name}
        </h3>
        <div className="mt-1.5 flex items-baseline gap-2.5 text-sm">
          {hasSale ? (
            <>
              <span className="font-medium text-[#965B5D]">
                {formatINR(product.sale_price_inr!)}
              </span>
              <span className="text-xs text-[#847066] line-through">
                {formatINR(product.price_inr)}
              </span>
            </>
          ) : (
            <span className="text-[#5E4B42]">{formatINR(product.price_inr)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
