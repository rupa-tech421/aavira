import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import { catalogService } from '../services/catalogService';
import type { Category, Collection, Product } from '../types/database';
import { ProductImageFrame } from '../components/common/ProductImageFrame';
import { ProductCard } from '../components/catalog/ProductCard';
import { FaqAccordion } from '../components/home/FaqAccordion';
import { NewsletterSection } from '../components/home/NewsletterSection';

export function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([
      catalogService.getCategories(),
      catalogService.getCollections(true),
      catalogService.searchProducts({ newArrivalsOnly: true, sort: 'newest' }),
      catalogService.searchProducts({ featuredOnly: true, sort: 'newest' }),
    ])
      .then(([cats, cols, arrivals, featured]) => {
        if (!active) return;
        setCategories(cats);
        setCollections(cols);
        setNewArrivals(arrivals.slice(0, 4));
        setFeaturedProducts(featured.slice(0, 4));
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load catalog data from Supabase.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const renderSupabaseStateNotice = (sectionName: string) => {
    if (!isSupabaseConfigured) {
      return (
        <div className="border border-[#E4DACB] bg-[#F3EDE3]/60 px-6 py-10 text-center">
          <p className="text-xs tracking-[0.18em] text-[#847066] uppercase">
            Supabase Connection Required
          </p>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[#5E4B42]">
            Connect your Supabase project in <code className="bg-[#FAF7F2] px-1">.env</code>{' '}
            and run the migrations &amp; seed SQL to display live {sectionName} here.
          </p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="border border-[#965B5D]/40 bg-[#965B5D]/10 px-6 py-8 text-center text-sm text-[#965B5D]">
          {error}
        </div>
      );
    }
    if (loading) {
      return (
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="animate-pulse">
              <div className="aspect-[3/4] bg-[#EAE0D2]" />
              <div className="mt-3 h-4 w-2/3 bg-[#EAE0D2]" />
              <div className="mt-2 h-3 w-1/3 bg-[#EAE0D2]" />
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div>
      {/* 3. Large Fashion Hero Banner */}
      <section className="relative border-b border-[#E4DACB] bg-[#F3EDE3]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6 lg:pr-10">
            <p className="text-xs tracking-[0.26em] text-[#965B5D] uppercase">
              Aavira Atelier · Seasonal Capsule
            </p>
            <h1 className="mt-4 font-editorial text-4xl font-normal leading-[1.1] text-[#2C1E18] sm:text-5xl lg:text-6xl">
              Sculpted Drapes in Quiet Ivory &amp; Dusk Rose
            </h1>
            <p className="mt-6 max-w-lg text-sm leading-relaxed text-[#5E4B42] sm:text-base">
              Contemporary Indian women&apos;s fashion shaped by unhurried looms,
              fluid organza, and modern evening tailoring designed for intimate
              celebrations.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/new-arrivals"
                className="border border-[#2C1E18] bg-[#2C1E18] px-7 py-3.5 text-xs tracking-[0.2em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#5E4B42]"
              >
                Shop New Arrivals
              </Link>
              <Link
                to="/shop"
                className="border border-[#2C1E18] px-7 py-3.5 text-xs tracking-[0.2em] text-[#2C1E18] uppercase transition-colors hover:bg-[#EAE0D2]"
              >
                Explore All
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#E4DACB] bg-[#EAE0D2]">
              <img
                src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80"
                alt="Aavira editorial silk saree drape"
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2C1E18]/65 via-[#2C1E18]/20 to-transparent p-6 text-[#FAF7F2]">
                <p className="text-[11px] tracking-[0.22em] uppercase">
                  Udaipur Dusk · Editorial Study
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Shop by Category */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between border-b border-[#E4DACB] pb-4">
          <div>
            <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
              Curated Silhouettes
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-normal text-[#2C1E18] sm:text-4xl">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs tracking-[0.18em] text-[#2C1E18] uppercase hover:text-[#965B5D]"
          >
            View All <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {renderSupabaseStateNotice('categories') ??
          (categories.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#5E4B42]">
              No active categories found in the database yet.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/categories/${cat.slug}`}
                  className="group block"
                >
                  <div className="border border-[#E4DACB]">
                    <ProductImageFrame
                      src={cat.image_url}
                      alt={cat.name}
                      aspectClass="aspect-[3/4]"
                    />
                  </div>
                  <h3 className="mt-3 font-editorial text-xl text-[#2C1E18] transition-colors group-hover:text-[#965B5D]">
                    {cat.name}
                  </h3>
                </Link>
              ))}
            </div>
          ))}
      </section>

      {/* 5. New Arrivals */}
      <section className="border-y border-[#E4DACB] bg-[#F3EDE3]/60">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-end justify-between border-b border-[#E4DACB] pb-4">
            <div>
              <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
                Just Landed
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-normal text-[#2C1E18] sm:text-4xl">
                New Arrivals
              </h2>
            </div>
            <Link
              to="/new-arrivals"
              className="inline-flex items-center gap-1.5 text-xs tracking-[0.18em] text-[#2C1E18] uppercase hover:text-[#965B5D]"
            >
              View New Arrivals <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {renderSupabaseStateNotice('new arrivals') ??
            (newArrivals.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#5E4B42]">
                No published new arrivals are currently listed.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {newArrivals.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ))}
        </div>
      </section>

      {/* 6. Featured Collections */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
            Seasonal Edits
          </p>
          <h2 className="mt-2 font-editorial text-3xl font-normal text-[#2C1E18] sm:text-4xl">
            Featured Collections
          </h2>
        </div>

        {renderSupabaseStateNotice('collections') ??
          (collections.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#5E4B42]">
              No featured collections are active yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {collections.map((col) => (
                <Link
                  key={col.id}
                  to={`/collections/${col.slug}`}
                  className="group block border border-[#E4DACB] bg-[#FAF7F2]"
                >
                  <ProductImageFrame
                    src={col.hero_image_url}
                    alt={col.name}
                    aspectClass="aspect-[4/5]"
                  />
                  <div className="p-6">
                    <h3 className="font-editorial text-2xl text-[#2C1E18] group-hover:text-[#965B5D]">
                      {col.name}
                    </h3>
                    {col.description && (
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#5E4B42]">
                        {col.description}
                      </p>
                    )}
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs tracking-[0.18em] text-[#2C1E18] uppercase group-hover:text-[#965B5D]">
                      Discover Edit <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ))}
      </section>

      {/* 7. Brand Introduction */}
      <section className="border-y border-[#E4DACB] bg-[#F3EDE3]">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.26em] text-[#965B5D] uppercase">
            The House of Aavira
          </p>
          <h2 className="mt-4 font-editorial text-3xl font-normal leading-snug text-[#2C1E18] sm:text-4xl lg:text-5xl">
            &ldquo;Crafted for women who carry heritage lightly—where raw handloom
            texture meets quiet architectural drape.&rdquo;
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-[#5E4B42] sm:text-base">
            Every Aavira garment begins with natural Indian fibres—Chanderi silk,
            tussar, organza, and unbleached cotton-linen—elevated through restrained
            tonal embroidery and timeless proportions.
          </p>
          <div className="mt-8">
            <Link
              to="/about"
              className="inline-block border border-[#2C1E18] px-7 py-3 text-xs tracking-[0.2em] text-[#2C1E18] uppercase transition-colors hover:bg-[#2C1E18] hover:text-[#FAF7F2]"
            >
              Read Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between border-b border-[#E4DACB] pb-4">
          <div>
            <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
              Atelier Signatures
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-normal text-[#2C1E18] sm:text-4xl">
              Featured Silhouettes
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs tracking-[0.18em] text-[#2C1E18] uppercase hover:text-[#965B5D]"
          >
            Shop All <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {renderSupabaseStateNotice('featured products') ??
          (featuredProducts.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#5E4B42]">
              No featured products are currently published.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ))}
      </section>

      {/* 9. Fashion Editorial / Campaign Section */}
      <section className="border-y border-[#E4DACB] bg-[#2C1E18] text-[#FAF7F2]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <div className="aspect-[16/10] w-full overflow-hidden border border-[#C9AD88]/30 bg-[#5E4B42]">
              <img
                src="https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=1400&q=80"
                alt="Aavira evening bridal and festive campaign"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
          <div className="lg:col-span-5 lg:pl-6">
            <p className="text-xs tracking-[0.26em] text-[#C9AD88] uppercase">
              Campaign Journal · Vol. I
            </p>
            <h2 className="mt-3 font-editorial text-3xl font-normal leading-tight sm:text-4xl">
              Twilight Courtyards &amp; Hand-Beaded Organza
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#EAE0D2]">
              Inspired by sandstone colonnades at dusk, our inaugural campaign explores
              tonal champagne zari, subtle rosewood resham, and weightless evening drapes.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/blog"
                className="border border-[#C9AD88] px-6 py-3 text-xs tracking-[0.18em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#C9AD88] hover:text-[#2C1E18]"
              >
                Explore the Journal
              </Link>
              <Link
                to="/our-store"
                className="border border-[#FAF7F2]/30 px-6 py-3 text-xs tracking-[0.18em] text-[#FAF7F2] uppercase transition-colors hover:border-[#FAF7F2]"
              >
                Atelier Showcase
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Customer FAQ */}
      <FaqAccordion />

      {/* 11. Newsletter Subscription */}
      <NewsletterSection />
    </div>
  );
}
