import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  catalogService,
  type ProductSortOption,
} from '../services/catalogService';
import type { Category, Collection, Product } from '../types/database';
import type { StorageMediaAsset } from '../services/storageMediaService';
import { ProductCard } from '../components/catalog/ProductCard';

interface ShopPageProps {
  mode?: 'all' | 'new-arrivals' | 'category' | 'collection';
}

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: undefined, max: undefined },
  { id: 'under-15k', label: 'Under ₹15,000', min: undefined, max: 15000 },
  { id: '15k-30k', label: '₹15,000 – ₹30,000', min: 15000, max: 30000 },
  { id: 'above-30k', label: 'Above ₹30,000', min: 30000, max: undefined },
];

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'Free Size'];

const COLLECTION_GALLERY_PRODUCTS: Record<
  string,
  { slug: string; name: string }[]
> = {
  'atelier-resort': [
    { slug: 'coastal-muse', name: 'Coastal Muse' },
    { slug: 'solstice-edit', name: 'Solstice Edit' },
  ],
  'ivory-looms': [
    { slug: 'ivory-heritage', name: 'Ivory Heritage' },
    { slug: 'golden-weave', name: 'Golden Weave' },
  ],
  'rosewood-festive': [
    { slug: 'blush-royale', name: 'Blush Royale' },
    { slug: 'festive-heirloom', name: 'Festive Heirloom' },
  ],
  'udaipur-dusk': [
    { slug: 'ivory-moonlight', name: 'Ivory Moonlight' },
    { slug: 'rose-etoile', name: 'Rose Étoile' },
    { slug: 'midnight-allure', name: 'Midnight Allure' },
  ],
};

export function ShopPage({ mode = 'all' }: ShopPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') ?? '';
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);

  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>(
    mode === 'category' ? slug ?? '' : ''
  );
  const [selectedCollectionSlug, setSelectedCollectionSlug] = useState<string>(
    mode === 'collection' ? slug ?? '' : ''
  );
  const [priceRangeId, setPriceRangeId] = useState('all');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColour, setSelectedColour] = useState('');
  const [sort, setSort] = useState<ProductSortOption>('newest');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [collectionGallery, setCollectionGallery] = useState<StorageMediaAsset[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = searchParams.get('q') ?? '';
    setSearchInput(q);
    setActiveQuery(q);
  }, [searchParams]);

  useEffect(() => {
    setSelectedCategorySlug(mode === 'category' ? slug ?? '' : '');
    setSelectedCollectionSlug(mode === 'collection' ? slug ?? '' : '');
  }, [mode, slug]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    Promise.all([
      catalogService.getCategories(),
      catalogService.getCollections(),
    ])
      .then(([cats, cols]) => {
        setCategories(cats);
        setCollections(cols);
      })
      .catch(() => {
        // Handled by main catalog fetch error if Supabase is unreachable
      });
  }, []);

  // Load all images belonging to the selected collection.
  useEffect(() => {
    let cancelled = false;

    if (mode !== 'collection' || !slug || !isSupabaseConfigured) {
      setCollectionGallery([]);
      return;
    }

    setCollectionGallery([]);

    catalogService
      .getCollectionGallery(slug)
      .then((images) => {
        if (!cancelled) {
          setCollectionGallery(images);
        }
      })
      .catch((err) => {
        console.error('Unable to load collection gallery:', err);
        if (!cancelled) {
          setCollectionGallery([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [mode, slug]);

  const selectedPriceRange = useMemo(
    () => PRICE_RANGES.find((r) => r.id === priceRangeId) ?? PRICE_RANGES[0],
    [priceRangeId]
  );

  const fetchProducts = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const results = await catalogService.searchProducts({
        query: activeQuery,
        categorySlug: selectedCategorySlug || undefined,
        collectionSlug: selectedCollectionSlug || undefined,
        newArrivalsOnly: mode === 'new-arrivals',
        minPrice: selectedPriceRange.min,
        maxPrice: selectedPriceRange.max,
        size: selectedSize || undefined,
        colour: selectedColour || undefined,
        sort,
      });

      setProducts(results);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch products from Supabase.'
      );
    } finally {
      setLoading(false);
    }
  }, [
    activeQuery,
    mode,
    selectedCategorySlug,
    selectedCollectionSlug,
    selectedColour,
    selectedPriceRange,
    selectedSize,
    sort,
  ]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const availableColours = useMemo(() => {
    const set = new Set<string>();

    products.forEach((p) =>
      p.variants?.forEach((v) => {
        if (v.colour) set.add(v.colour);
      })
    );

    if (set.size === 0) {
      return ['Warm Ivory', 'Dusk Rose', 'Champagne', 'Espresso'];
    }

    return Array.from(set);
  }, [products]);

  const activeCategoryObj = categories.find(
    (c) => c.slug === selectedCategorySlug
  );

  const activeCollectionObj = collections.find(
    (c) => c.slug === selectedCollectionSlug
  );

  const pageTitle = useMemo(() => {
    if (mode === 'new-arrivals') return 'New Arrivals';

    if (mode === 'category') {
      return activeCategoryObj?.name ?? (slug ? slug.replace(/-/g, ' ') : 'Category');
    }

    if (mode === 'collection') {
      return activeCollectionObj?.name ?? (slug ? slug.replace(/-/g, ' ') : 'Collection');
    }

    if (activeQuery) return `Search: “${activeQuery}”`;

    return 'All Silhouettes';
  }, [activeCategoryObj, activeCollectionObj, activeQuery, mode, slug]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();

    const trimmed = searchInput.trim();
    setActiveQuery(trimmed);

    if (trimmed) {
      setSearchParams({ q: trimmed });
    } else {
      setSearchParams({});
    }
  };

  const clearAllFilters = () => {
    setSearchInput('');
    setActiveQuery('');
    setSearchParams({});

    if (mode !== 'category') setSelectedCategorySlug('');
    if (mode !== 'collection') setSelectedCollectionSlug('');

    setPriceRangeId('all');
    setSelectedSize('');
    setSelectedColour('');
    setSort('newest');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="border-b border-[#E4DACB] pb-8">
        <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
          Aavira Boutique
        </p>

        <h1 className="mt-2 font-editorial text-4xl font-normal capitalize text-[#2C1E18] sm:text-5xl">
          {pageTitle}
        </h1>

        {activeCategoryObj?.description && (
          <p className="mt-3 max-w-2xl text-sm text-[#5E4B42]">
            {activeCategoryObj.description}
          </p>
        )}

        {activeCollectionObj?.description && (
          <p className="mt-3 max-w-2xl text-sm text-[#5E4B42]">
            {activeCollectionObj.description}
          </p>
        )}
      </div>

      {/* Collection Image Gallery */}
      {mode === 'collection' && collectionGallery.length > 0 && (
        <div className="border-b border-[#E4DACB] px-0 py-8">
          <div className="mb-6">
            <p className="text-[11px] tracking-[0.2em] text-[#847066] uppercase">
              Explore the Collection
            </p>

            <h2 className="mt-2 font-editorial text-2xl text-[#2C1E18]">
              {pageTitle}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {collectionGallery.map((image, imageIndex) => {
              const product = COLLECTION_GALLERY_PRODUCTS[slug ?? '']?.[imageIndex];

              const productSlug = product?.slug;
              const productName = product?.name;

              const imageContent = (
                <div className="overflow-hidden bg-[#EAE0D2]">
                  <img
                    src={image.publicUrl}
                    alt={productName ?? `${pageTitle} - ${image.name}`}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              );

              if (productSlug) {
                return (
                  <Link
                    key={image.path}
                    to={`/product/${productSlug}`}
                    className="group block"
                    aria-label={`View ${productName ?? productSlug.replace(/-/g, ' ')}`}
                  >
                    {imageContent}
                    {productName && (
                      <p className="mt-3 font-editorial text-base text-[#2C1E18] transition-colors group-hover:text-[#965B5D]">
                        {productName}
                      </p>
                    )}
                  </Link>
                );
              }

              return (
                <div key={image.path} className="group">
                  {imageContent}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search & Controls Bar */}
      <div className="mt-8 flex flex-col gap-4 border-b border-[#E4DACB] pb-6 lg:flex-row lg:items-center lg:justify-between">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-1 items-center border border-[#E4DACB] bg-[#FAF7F2] px-3.5 py-2 lg:max-w-md"
        >
          <Search className="mr-2.5 h-4 w-4 text-[#847066]" aria-hidden="true" />

          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by garment, description, category, collection..."
            aria-label="Search products"
            className="w-full bg-transparent text-sm text-[#2C1E18] placeholder:text-[#847066] focus:outline-none"
          />

          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setActiveQuery('');
                setSearchParams({});
              }}
              aria-label="Clear search"
              className="mr-2 text-[#847066] hover:text-[#2C1E18]"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <button
            type="submit"
            className="border-l border-[#E4DACB] pl-3 text-xs tracking-[0.16em] text-[#2C1E18] uppercase hover:text-[#965B5D]"
          >
            Go
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setFiltersOpen(!filtersOpen)}
            aria-expanded={filtersOpen}
            className="inline-flex items-center gap-2 border border-[#E4DACB] px-4 py-2.5 text-xs tracking-[0.16em] text-[#2C1E18] uppercase hover:border-[#2C1E18]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Filters
          </button>

          <label htmlFor="catalog-sort" className="sr-only">
            Sort products
          </label>

          <select
            id="catalog-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as ProductSortOption)}
            className="border border-[#E4DACB] bg-[#FAF7F2] px-4 py-2.5 text-xs tracking-[0.14em] text-[#2C1E18] uppercase focus:border-[#2C1E18] focus:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <span className="text-xs text-[#847066]">
            {products.length} {products.length === 1 ? 'piece' : 'pieces'}
          </span>
        </div>
      </div>

      {/* Expandable Filters Panel */}
      {filtersOpen && (
        <div className="grid grid-cols-1 gap-6 border-b border-[#E4DACB] bg-[#F3EDE3]/60 p-6 sm:grid-cols-2 lg:grid-cols-5">
          {mode !== 'category' && (
            <div>
              <label
                htmlFor="filter-category"
                className="block text-[11px] tracking-[0.18em] text-[#847066] uppercase"
              >
                Category
              </label>

              <select
                id="filter-category"
                value={selectedCategorySlug}
                onChange={(e) => setSelectedCategorySlug(e.target.value)}
                className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C1E18]"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {mode !== 'collection' && (
            <div>
              <label
                htmlFor="filter-collection"
                className="block text-[11px] tracking-[0.18em] text-[#847066] uppercase"
              >
                Collection
              </label>

              <select
                id="filter-collection"
                value={selectedCollectionSlug}
                onChange={(e) => setSelectedCollectionSlug(e.target.value)}
                className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C1E18]"
              >
                <option value="">All Collections</option>
                {collections.map((col) => (
                  <option key={col.id} value={col.slug}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="filter-price"
              className="block text-[11px] tracking-[0.18em] text-[#847066] uppercase"
            >
              Price Range
            </label>

            <select
              id="filter-price"
              value={priceRangeId}
              onChange={(e) => setPriceRangeId(e.target.value)}
              className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C1E18]"
            >
              {PRICE_RANGES.map((range) => (
                <option key={range.id} value={range.id}>
                  {range.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-size"
              className="block text-[11px] tracking-[0.18em] text-[#847066] uppercase"
            >
              Size
            </label>

            <select
              id="filter-size"
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C1E18]"
            >
              <option value="">All Sizes</option>
              {SIZE_OPTIONS.map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-colour"
              className="block text-[11px] tracking-[0.18em] text-[#847066] uppercase"
            >
              Colour
            </label>

            <select
              id="filter-colour"
              value={selectedColour}
              onChange={(e) => setSelectedColour(e.target.value)}
              className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C1E18]"
            >
              <option value="">All Colours</option>
              {availableColours.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={clearAllFilters}
              className="border border-[#2C1E18] px-4 py-2 text-xs tracking-[0.16em] text-[#2C1E18] uppercase hover:bg-[#2C1E18] hover:text-[#FAF7F2]"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}

      {/* Results Area */}
      <div className="mt-10">
        {!isSupabaseConfigured ? (
          <div className="border border-[#E4DACB] bg-[#F3EDE3]/60 px-6 py-16 text-center">
            <h2 className="font-editorial text-2xl text-[#2C1E18]">
              Supabase Catalog Not Connected
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#5E4B42]">
              All product listings, categories, and search queries are fetched directly
              from Supabase PostgreSQL. Add your credentials in{' '}
              <code className="bg-[#FAF7F2] px-1.5 py-0.5">.env</code> and run the
              schema &amp; seed scripts to browse products here.
            </p>
          </div>
        ) : error ? (
          <div className="border border-[#965B5D]/40 bg-[#965B5D]/10 px-6 py-12 text-center">
            <p className="text-sm text-[#965B5D]">{error}</p>

            <button
              type="button"
              onClick={() => void fetchProducts()}
              className="mt-4 border border-[#2C1E18] px-5 py-2 text-xs tracking-[0.16em] text-[#2C1E18] uppercase"
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="animate-pulse">
                <div className="aspect-[3/4] bg-[#EAE0D2]" />
                <div className="mt-3 h-4 w-3/4 bg-[#EAE0D2]" />
                <div className="mt-2 h-3 w-1/3 bg-[#EAE0D2]" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="border border-[#E4DACB] bg-[#F3EDE3]/50 px-6 py-16 text-center">
            <h2 className="font-editorial text-3xl text-[#2C1E18]">
              {mode === 'category'
                ? 'No Pieces in This Category Yet'
                : 'No Matching Silhouettes Found'}
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm text-[#5E4B42]">
              {mode === 'category'
                ? 'This category is currently awaiting new seasonal creations from the atelier.'
                : 'Try adjusting your search query, price band, size, or colour filters.'}
            </p>

            <div className="mt-6 flex justify-center gap-4">
              <button
                type="button"
                onClick={clearAllFilters}
                className="border border-[#2C1E18] px-6 py-2.5 text-xs tracking-[0.16em] text-[#2C1E18] uppercase hover:bg-[#2C1E18] hover:text-[#FAF7F2]"
              >
                Clear Filters
              </button>

              <Link
                to="/shop"
                className="border border-[#E4DACB] bg-[#FAF7F2] px-6 py-2.5 text-xs tracking-[0.16em] text-[#5E4B42] uppercase hover:border-[#2C1E18]"
              >
                Browse All
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}