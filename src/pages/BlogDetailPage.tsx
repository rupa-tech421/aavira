import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogPosts';
import { ProductImageFrame } from '../components/common/ProductImageFrame';

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl text-[#2C1E18]">Article Not Found</h1>
        <Link
          to="/blog"
          className="mt-6 inline-block border border-[#2C1E18] px-6 py-3 text-xs tracking-[0.18em] text-[#2C1E18] uppercase"
        >
          Back to Journal
        </Link>
      </section>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <Link
        to="/blog"
        className="inline-flex items-center gap-2 text-xs tracking-[0.18em] text-[#847066] uppercase hover:text-[#2C1E18]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Journal
      </Link>

      <header className="mt-6">
        <p className="text-xs tracking-[0.22em] text-[#965B5D] uppercase">
          {post.category} · {post.publishedAt} · {post.readTime}
        </p>
        <h1 className="mt-3 font-editorial text-4xl font-normal leading-tight text-[#2C1E18] sm:text-5xl">
          {post.title}
        </h1>
      </header>

      <div className="mt-8 border border-[#E4DACB]">
        <ProductImageFrame
          src={post.coverImage}
          alt={post.title}
          aspectClass="aspect-[16/10]"
        />
      </div>

      <div className="mt-10 space-y-6 text-base leading-relaxed text-[#5E4B42]">
        {post.body.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
