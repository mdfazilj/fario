import Link from 'next/link';
import { prisma } from '@/lib/db';
import DeskShelfAnimation from '@/components/ui/DeskShelfAnimation';
import ProductCard from '@/components/ui/ProductCard';
import HeroKinetic from '@/components/motion/HeroKinetic';
import MotionReveal from '@/components/motion/MotionReveal';
import ScrollParallaxCard from '@/components/motion/ScrollParallaxCard';
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react';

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
    <div className="w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-28">
      {/* 1. Kinetic Hero Section */}
      <section>
        <HeroKinetic />
      </section>

      {/* 2. Signature Interactive 3D Desk Shelf Moment */}
      <section>
        <DeskShelfAnimation latestPost={featuredPost} products={products} />
      </section>

      {/* 3. Latest Writing Section — Editorial Literary Journal Layout */}
      <section className="space-y-10 pt-4 border-t border-[var(--hairline)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--hairline)] pb-5">
          <div className="space-y-1">
            <span className="text-xs font-mono font-medium text-[var(--slate)] tracking-wider block">
              The Journal · Field Notes &amp; Reflections
            </span>
            <h2 className="font-display font-semibold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">
              Latest writing
            </h2>
          </div>
          <Link
            href="/updates"
            className="text-sm font-semibold text-[var(--evergreen)] hover:underline inline-flex items-center gap-1 group font-mono"
          >
            All essays <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Featured Large Post — Open Editorial Layout */}
          {featuredPost && (
            <article className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2 text-xs text-[var(--slate)] font-mono">
                <span className="font-medium text-[var(--evergreen)] uppercase tracking-wider text-[11px]">
                  {featuredPost.category?.name || 'Notes'}
                </span>
                <span aria-hidden="true" className="text-[var(--hairline)]">•</span>
                <span className="text-[11px] text-[var(--slate)]">Featured Essay</span>
              </div>

              <h3 className="font-display font-semibold text-2xl sm:text-3xl lg:text-4xl text-[var(--ink)] leading-[1.18] tracking-tight group">
                <Link
                  href={`/updates/${featuredPost.slug}`}
                  data-cursor="Read"
                  className="hover:text-[var(--evergreen)] transition-colors"
                >
                  {featuredPost.title}
                </Link>
              </h3>

              <p className="font-reading text-base sm:text-lg text-[var(--slate)] leading-relaxed font-normal">
                {featuredPost.excerpt}
              </p>

              <div className="flex items-center gap-3 text-xs text-[var(--slate)] font-mono pt-4 border-t border-[var(--hairline)]">
                <span>{featuredPost.readingMinutes} min read</span>
                <span aria-hidden="true" className="text-[var(--hairline)]">•</span>
                <span>
                  {featuredPost.publishedAt
                    ? new Date(featuredPost.publishedAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Recent'}
                </span>
                <span aria-hidden="true" className="text-[var(--hairline)]">•</span>
                <Link
                  href={`/updates/${featuredPost.slug}`}
                  className="text-[var(--evergreen)] font-semibold hover:underline inline-flex items-center gap-1"
                >
                  Read essay &rarr;
                </Link>
              </div>
            </article>
          )}

          {/* List Rows with Clean Monospace Indexing */}
          <div className="lg:col-span-5 divide-y divide-[var(--hairline)] border-t lg:border-t-0 lg:border-l lg:border-[var(--hairline)] lg:pl-10">
            {listPosts.map((post, idx) => (
              <article key={post.id} className="py-5 first:pt-0 last:pb-0 group">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[var(--slate)] font-mono">
                    <span className="text-[11px] font-medium text-[var(--slate)]">
                      {String(idx + 2).padStart(2, '0')} / {post.category?.name || 'Essay'}
                    </span>
                    <span className="text-[11px]">{post.readingMinutes} min</span>
                  </div>
                  <h4 className="font-display font-semibold text-base sm:text-lg text-[var(--ink)] group-hover:text-[var(--evergreen)] transition-colors leading-snug">
                    <Link href={`/updates/${post.slug}`} data-cursor="Read">
                      {post.title}
                    </Link>
                  </h4>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. The Shelf Section — Digital Library & Toolkit */}
      <section id="catalogue-section" className="space-y-8 scroll-mt-24 pt-6 border-t border-[var(--hairline)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--hairline)] pb-5">
          <div className="space-y-1">
            <span className="text-xs font-mono font-medium text-[var(--slate)] tracking-wider block">
              Digital Library &amp; Toolkit
            </span>
            <h2 className="font-display font-semibold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">
              Stuff
            </h2>
          </div>
          <Link
            href="/stuff"
            className="text-sm font-semibold text-[var(--evergreen)] hover:underline inline-flex items-center gap-1 group font-mono"
          >
            See everything <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((prod) => (
            <ProductCard key={prod.id} product={prod} showPreviews={false} />
          ))}
        </div>
      </section>
    </div>
  );
}
