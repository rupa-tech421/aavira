import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { INITIAL_CATEGORIES, type NavLinkItem } from '../../constants/navigation';
import { catalogService } from '../../services/catalogService';
import type { Product } from '../../types/database';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  categories?: NavLinkItem[];
}

export function SearchOverlay({
  isOpen,
  onClose,
  categories = INITIAL_CATEGORIES,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const trimmed = query.trim();

    if (!isOpen || trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      setSearchError(false);
      return;
    }

    let cancelled = false;
    const timeoutId = window.setTimeout(async () => {
      setLoading(true);
      setSearchError(false);

      try {
        const products = await catalogService.searchProducts({
          query: trimmed,
          sort: 'newest',
        });

        if (!cancelled) {
          setResults(products.slice(0, 6));
        }
      } catch (error) {
        console.error('Unable to search Aavira products:', error);
        if (!cancelled) {
          setResults([]);
          setSearchError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [isOpen, query]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    onClose();
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  const openProduct = (product: Product) => {
    onClose();
    navigate(`/product/${product.slug}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#2C1E18]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Search Aavira catalog"
    >
      <div className="border-b border-[#E4DACB] bg-[#FAF7F2] px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center justify-between">
            <span className="text-xs tracking-[0.22em] text-[#847066] uppercase">
              Search Aavira
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[#2C1E18] transition-colors hover:text-[#965B5D]"
              aria-label="Close search"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="relative flex items-center border-b border-[#2C1E18]/30 pb-3"
          >
            <Search className="mr-3 h-5 w-5 text-[#847066]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sarees, lehengas, kurta sets, silhouettes..."
              autoFocus
              autoComplete="off"
              aria-label="Search products"
              aria-controls="aavira-search-results"
              className="w-full bg-transparent text-base text-[#2C1E18] placeholder:text-[#847066] focus:outline-none sm:text-lg"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mr-2 p-1 text-[#847066] hover:text-[#2C1E18]"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              className="ml-2 shrink-0 border border-[#2C1E18] px-5 py-2 text-xs tracking-[0.18em] text-[#2C1E18] uppercase transition-colors hover:bg-[#2C1E18] hover:text-[#FAF7F2]"
            >
              Search
            </button>
          </form>

          {query.trim().length >= 2 && (
            <div id="aavira-search-results" className="mt-4" aria-live="polite">
              {loading ? (
                <p className="py-4 text-sm text-[#847066]">Searching products...</p>
              ) : searchError ? (
                <p className="py-4 text-sm text-[#965B5D]">
                  Search is temporarily unavailable. Please try again.
                </p>
              ) : results.length > 0 ? (
                <div>
                  <p className="mb-2 text-[11px] tracking-[0.18em] text-[#847066] uppercase">
                    Matching Pieces
                  </p>
                  <div className="divide-y divide-[#E4DACB] border-y border-[#E4DACB]">
                    {results.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => openProduct(product)}
                        className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-[#F3EDE3]/70"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm text-[#2C1E18]">
                            {product.name}
                          </span>
                          <span className="mt-1 block text-xs text-[#847066]">
                            {product.category?.name ?? product.collection?.name ?? 'Aavira Collection'}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs text-[#5E4B42]">
                          View piece →
                        </span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="mt-3 text-xs tracking-[0.12em] text-[#965B5D] uppercase hover:text-[#2C1E18]"
                  >
                    View all search results
                  </button>
                </div>
              ) : (
                <p className="py-4 text-sm text-[#847066]">
                  No matching pieces found. Try another product or category name.
                </p>
              )}
            </div>
          )}

          <div className="mt-6">
            <p className="mb-3 text-[11px] tracking-[0.18em] text-[#847066] uppercase">
              Popular Categories
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.slice(0, 6).map((cat) => (
                <button
                  key={cat.to}
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(cat.to);
                  }}
                  className="border border-[#E4DACB] bg-[#F3EDE3]/60 px-3.5 py-1.5 text-xs tracking-wide text-[#5E4B42] transition-colors hover:border-[#2C1E18] hover:text-[#2C1E18]"
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <button
        type="button"
        className="min-h-[40vh] w-full cursor-default"
        onClick={onClose}
        aria-label="Close search overlay"
      />
    </div>
  );
}
