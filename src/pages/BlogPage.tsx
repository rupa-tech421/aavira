import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogPosts';
import { ProductImageFrame } from '../components/common/ProductImageFrame';

export function BlogPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4DACB] pb-8 text-center">
        <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
          Editorial Journal
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-normal text-[#2C1E18] sm:text-5xl">
          The Aavira Journal
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[#5E4B42]">
          Essays on handloom craft, seasonal dressing, and garment stewardship.
          Sample editorial articles for demonstration.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
        {BLOG_POSTS.map((post) => (
          <article key={post.slug} className="group border border-[#E4DACB] bg-[#FAF7F2]">
            <Link to={`/blog/${post.slug}`} className="block">
              <ProductImageFrame
                src={post.coverImage}
                alt={post.title}
                aspectClass="aspect-[4/3]"
              />
              <div className="p-6">
                <p className="text-[11px] tracking-[0.18em] text-[#965B5D] uppercase">
                  {post.category} · {post.readTime}
                </p>
                <h2 className="mt-2 font-editorial text-2xl text-[#2C1E18] group-hover:text-[#965B5D]">
                  {post.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#5E4B42]">
                  {post.excerpt}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs tracking-[0.16em] text-[#2C1E18] uppercase">
                  Read Essay <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
