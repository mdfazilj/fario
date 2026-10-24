import Link from 'next/link';
import { prisma } from '@/lib/db';
import SingleFilterSelect from '@/components/ui/SingleFilterSelect';
import KineticWordReveal from '@/components/motion/KineticWordReveal';
import { ArrowRight, Clock } from 'lucide-react';

export const revalidate = 60;

export default async function JournalPage({
  searchParams,
}: {
  searchParams: { q?: string; category?: string };
}) {
  const query = searchParams.q || '';
  const categorySlug = searchParams.category || '';

  const categories = await prisma.category.findMany({
    where: { type: 'post' },
  });

  const posts = await prisma.post.findMany({
    where: {
      status: 'published',
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      ...(query
        ? {
            OR: [
              { title: { contains: query } },
              { excerpt: { contains: query } },
            ],
          }
        : {}),
    },
    include: { category: true },
    orderBy: { publishedAt: 'desc' },
  });

  const filterOptions = categories.map((cat) => ({
    label: cat.name,
    value: cat.slug,
  }));

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      {/* Page Header with Editorial Hierarchy */}
      <div className="space-y-4">
        <span className="text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
          The Journal
        </span>
        <div>
          <KineticWordReveal
            text="Updates & Field Notes"
            as="h1"
            className="font-display font-extrabold text-4xl sm:text-5xl text-[var(--ink)] tracking-tight leading-tight"
            delay={0.05}
          />
        </div>
        <p className="text-base sm:text-lg text-[var(--slate)] max-w-2xl leading-relaxed">
          Essays on building digital tools, quiet reading, and systematic thinking.
        </p>
      </div>

      {/* Single Option Category Filter */}
      <SingleFilterSelect
        options={filterOptions}
        selectedValue={categorySlug}
        baseUrl="/updates"
        paramName="category"
        allLabel="All categories"
      />

      {/* Post List Rows */}
      {posts.length === 0 ? (
        <div className="p-12 text-center bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-xs">
          <p className="text-sm font-semibold text-[var(--slate)]">
            No published essays found matching your criteria.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
          {posts.map((post) => (
            <article key={post.id} className="py-7 sm:py-8 group transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
                <div className="space-y-3 max-w-3xl">
                  <div className="flex items-center gap-2.5 text-xs text-[var(--slate)] font-mono">
                    <span className="font-semibold text-[var(--evergreen)] uppercase tracking-wider text-[11px]">
                      {post.category?.name || 'General'}
                    </span>
                    <span aria-hidden="true" className="text-[var(--hairline)]">•</span>
                    <span>
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : 'Draft'}
                    </span>
                  </div>

                  <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--ink)] group-hover:text-[var(--evergreen)] transition-colors leading-snug">
                    <Link href={`/updates/${post.slug}`}>{post.title}</Link>
                  </h2>

                  {post.excerpt && (
                    <p className="text-sm sm:text-base text-[var(--slate)] leading-relaxed line-clamp-2">
                      {post.excerpt}
                    </p>
                  )}
                </div>

                <div className="flex items-center sm:flex-col sm:items-end gap-3 text-xs text-[var(--slate)] font-mono shrink-0 pt-1">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[var(--slate)]" />
                    {post.readingMinutes} min read
                  </span>
                  <Link
                    href={`/updates/${post.slug}`}
                    className="inline-flex items-center gap-1 text-[var(--evergreen)] font-semibold group-hover:translate-x-1 transition-transform"
                  >
                    Read <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
