import Link from 'next/link';
import { prisma } from '@/lib/db';
import DeskShelfAnimation from '@/components/ui/DeskShelfAnimation';
import ProductSpine from '@/components/ui/ProductSpine';
import ProductCard from '@/components/ui/ProductCard';
import WaitlistForm from '@/components/ui/WaitlistForm';

export const revalidate = 60;

export default async function HomePage() {
  const posts = await prisma.post.findMany({
    where: { status: 'published' },
    include: { category: true },
    orderBy: { publishedAt: 'desc' },
    take: 4,
  });

  const products = await prisma.product.findMany({
    where: { status: 'published' },
    include: { productType: true, category: true },
    orderBy: { publishedAt: 'desc' },
    take: 4,
  });

  const featuredPost = posts[0];
  const listPosts = posts.slice(1);

  return (
    <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-20">
      {/* 1. Hero Section */}
      <section className="space-y-6">
        <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-[var(--ink)] tracking-tight leading-[1.15] max-w-2xl">
          Notes on making things, and the things I make.
        </h1>
        <p className="text-lg text-[var(--slate)] max-w-xl font-normal leading-relaxed">
          A quiet studio with essays on writing, system design, and digital craft, alongside a shelf of thoughtful tools.
        </p>

        {/* Call to Actions & Stats */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link
            href="/updates"
            className="px-6 py-3 text-sm font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 transition-opacity"
          >
            Read updates
          </Link>
          <Link
            href="/stuff"
            className="px-6 py-3 text-sm font-bold text-[var(--ink)] bg-[var(--paper)] border border-[var(--hairline)] rounded-control hover:bg-black/5 transition-colors"
          >
            Browse stuff
          </Link>
        </div>

        <p className="text-xs text-[var(--slate)] font-code tracking-wide">
          116 essays • 5 products • one desk
        </p>
      </section>

      {/* 2. The Desk: Animated Desk & Shelf Moment */}
      <section>
        <DeskShelfAnimation latestPost={featuredPost} products={products} />
      </section>

      {/* 3. Latest Writing Section */}
      <section className="space-y-8">
        <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4">
          <h2 className="font-display font-bold text-2xl text-[var(--ink)]">
            Latest writing
          </h2>
          <Link
            href="/updates"
            className="text-sm font-semibold text-[var(--lagoon)] hover:underline"
          >
            All posts →
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Featured Large Post (Left Col) */}
          {featuredPost && (
            <div className="lg:col-span-6 bg-[var(--mint)] border border-[var(--hairline)] rounded-panel p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="inline-block px-3 py-1 text-xs font-bold bg-[var(--paper)] text-[var(--lagoon)] rounded-pill">
                  {featuredPost.category?.name || 'Notes'}
                </span>
                <h3 className="font-display font-bold text-2xl text-[var(--ink)] leading-snug">
                  <Link href={`/updates/${featuredPost.slug}`} className="hover:text-[var(--lagoon)]">
                    {featuredPost.title}
                  </Link>
                </h3>
                <p className="text-sm text-[var(--slate)] line-clamp-3 leading-relaxed">
                  {featuredPost.excerpt}
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs text-[var(--slate)] font-medium pt-4 border-t border-[var(--hairline)]">
                <span>{featuredPost.readingMinutes} min read</span>
                <span>•</span>
                <span>{featuredPost.publishedAt ? new Date(featuredPost.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent'}</span>
              </div>
            </div>
          )}

          {/* List Rows separated by hairlines (Right Col) */}
          <div className="lg:col-span-6 space-y-0 divide-y divide-[var(--hairline)]">
            {listPosts.map((post) => (
              <div key={post.id} className="py-4 first:pt-0 last:pb-0 group">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="w-2 h-2 rounded-full bg-[var(--lagoon)]" />
                      <span className="font-semibold text-[var(--slate)]">{post.category?.name || 'Essay'}</span>
                    </div>
                    <h4 className="font-display font-bold text-base text-[var(--ink)] group-hover:text-[var(--lagoon)] transition-colors">
                      <Link href={`/updates/${post.slug}`}>{post.title}</Link>
                    </h4>
                  </div>
                  <span className="text-xs text-[var(--slate)] font-medium whitespace-nowrap">
                    {post.readingMinutes} min
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. The Shelf Section */}
      <section className="space-y-8">
        <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4">
          <h2 className="font-display font-bold text-2xl text-[var(--ink)]">
            Stuff
          </h2>
          <Link
            href="/stuff"
            className="text-sm font-semibold text-[var(--lagoon)] hover:underline"
          >
            See everything →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>

      {/* 5. Newsletter Band on Lilac Haze */}
      <section id="newsletter" className="bg-[var(--lilac)] border border-[var(--hairline)] rounded-panel p-8 sm:p-12">
        <div className="max-w-xl mx-auto text-center space-y-4">
          <h2 className="font-display font-bold text-2xl text-[var(--ink)]">
            New posts, in your inbox. No spam.
          </h2>
          <p className="text-sm text-[var(--slate)]">
            Join 1,200+ readers who receive one essay every two weeks on digital craft and system design.
          </p>
          <form action="/api/newsletter/subscribe" method="POST" className="flex flex-col sm:flex-row gap-3 pt-2">
            <input
              type="email"
              name="email"
              placeholder="you@email.com"
              required
              className="flex-1 px-4 py-3 text-sm bg-white border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)]"
            />
            <button
              type="submit"
              className="px-6 py-3 text-sm font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 transition-opacity"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
