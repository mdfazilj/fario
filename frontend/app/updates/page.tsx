import Link from 'next/link';
import { prisma } from '@/lib/db';
import SingleFilterSelect from '@/components/ui/SingleFilterSelect';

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
    <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Page Header */}
      <div className="space-y-4">
        <h1 className="font-display font-bold text-4xl text-[var(--ink)]">
          Updates
        </h1>
        <p className="text-base text-[var(--slate)] max-w-xl">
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
        <div className="p-12 text-center bg-[var(--paper)] border border-[var(--hairline)] rounded-panel">
          <p className="text-sm text-[var(--slate)]">No published essays found matching your criteria.</p>
        </div>
      ) : (
        <div className="space-y-0 divide-y divide-[var(--hairline)]">
          {posts.map((post) => (
            <article key={post.id} className="py-6 group">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[var(--slate)]">
                    <span className="w-2 h-2 rounded-full bg-[var(--lagoon)]" />
                    <span className="font-semibold text-[var(--ink)]">{post.category?.name || 'General'}</span>
                    <span>•</span>
                    <span>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Draft'}</span>
                  </div>
                  <h2 className="font-display font-bold text-xl text-[var(--ink)] group-hover:text-[var(--lagoon)] transition-colors">
                    <Link href={`/updates/${post.slug}`}>{post.title}</Link>
                  </h2>
                  {post.excerpt && (
                    <p className="text-sm text-[var(--slate)] max-w-2xl line-clamp-2">
                      {post.excerpt}
                    </p>
                  )}
                </div>
                <div className="text-xs text-[var(--slate)] font-medium whitespace-nowrap">
                  {post.readingMinutes} min read
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
