import Link from 'next/link';
import { prisma } from '@/lib/db';
import MaskedHeading from '@/components/motion/MaskedHeading';
import { Search as SearchIcon, ArrowRight, BookOpen, Package } from 'lucide-react';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const q = searchParams.q || '';

  const posts = q
    ? await prisma.post.findMany({
        where: {
          status: 'published',
          OR: [
            { title: { contains: q } },
            { excerpt: { contains: q } },
            { contentHtml: { contains: q } },
          ],
        },
        include: { category: true },
        take: 10,
      })
    : [];

  const products = q
    ? await prisma.product.findMany({
        where: {
          status: 'published',
          OR: [
            { title: { contains: q } },
            { shortDescription: { contains: q } },
          ],
        },
        include: { productType: true },
        take: 10,
      })
    : [];

  const suggestedTopics = ['Writing', 'Systems', 'Design', 'SQL', 'Python', 'Templates'];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <header className="space-y-4">
        <span className="text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
          Unified Search
        </span>
        <MaskedHeading
          lines={['Search the Studio & Shelf']}
          as="h1"
          className="font-display font-extrabold text-4xl sm:text-5xl text-[var(--ink)] tracking-tight leading-tight"
        />
        <p className="text-base text-[var(--slate)] max-w-xl leading-relaxed">
          Search across all published journal essays, learning guides, and digital products.
        </p>
      </header>

      {/* Search Input Bar */}
      <form action="/search" method="GET" className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--slate)]" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search essays, products, roadmaps (e.g. writing, SQL)..."
            required
            className="w-full pl-11 pr-4 py-3 text-sm bg-[var(--paper)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] shadow-subtle transition-colors"
          />
        </div>
        <button
          type="submit"
          className="btn-evergreen px-6 py-3 text-sm font-semibold whitespace-nowrap"
        >
          Search
        </button>
      </form>

      {/* Suggested Topic Tags */}
      {!q && (
        <div className="space-y-3 pt-2">
          <span className="text-xs font-mono text-[var(--slate)] uppercase tracking-wider block font-semibold">
            Suggested search terms
          </span>
          <div className="flex flex-wrap gap-2">
            {suggestedTopics.map((topic) => (
              <Link
                key={topic}
                href={`/search?q=${encodeURIComponent(topic)}`}
                className="px-3 py-1.5 rounded-control text-xs font-mono font-medium bg-[var(--paper)] border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors shadow-subtle"
              >
                {topic}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Search Results */}
      {q && (
        <div className="space-y-10 pt-2">
          <div className="p-3 bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control text-xs text-[var(--slate)] font-mono">
            Query &quot;{q}&quot; matched {posts.length} essay{posts.length === 1 ? '' : 's'} and {products.length} product{products.length === 1 ? '' : 's'}.
          </div>

          {/* Posts Results */}
          <div className="space-y-4">
            <h2 className="font-display font-bold text-2xl text-[var(--ink)] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[var(--evergreen)]" />
              <span>Essays ({posts.length})</span>
            </h2>

            {posts.length === 0 ? (
              <p className="text-xs text-[var(--slate)] p-4 bg-[var(--paper)] rounded-control border border-[var(--hairline)]">
                No published essays matched &quot;{q}&quot;.
              </p>
            ) : (
              <div className="space-y-3">
                {posts.map((p) => (
                  <div
                    key={p.id}
                    className="bg-[var(--paper)] border border-[var(--hairline)] border-l-[3.5px] border-l-[var(--evergreen)] rounded-panel p-5 flex flex-col justify-between group shadow-subtle hover:border-[var(--evergreen)]/40 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--slate)] mb-1.5">
                        <span className="font-semibold text-[var(--evergreen)] uppercase tracking-wider">{p.category?.name || 'General'}</span>
                        <span aria-hidden="true" className="text-[var(--hairline)]">•</span>
                        <span>{p.readingMinutes} min read</span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-[var(--ink)] group-hover:text-[var(--evergreen)] transition-colors">
                        <Link href={`/updates/${p.slug}`}>{p.title}</Link>
                      </h3>
                      {p.excerpt && (
                        <p className="text-xs text-[var(--slate)] mt-1.5 line-clamp-2 leading-relaxed">
                          {p.excerpt}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Products Results */}
          <div className="space-y-4">
            <h2 className="font-display font-bold text-2xl text-[var(--ink)] flex items-center gap-2">
              <Package className="w-5 h-5 text-[var(--evergreen)]" />
              <span>Digital Shelf Products ({products.length})</span>
            </h2>

            {products.length === 0 ? (
              <p className="text-xs text-[var(--slate)] p-4 bg-[var(--paper)] rounded-control border border-[var(--hairline)]">
                No products matched &quot;{q}&quot;.
              </p>
            ) : (
              <div className="space-y-3">
                {products.map((prod) => (
                  <div
                    key={prod.id}
                    className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-5 flex items-center justify-between gap-4 group shadow-subtle hover:border-[var(--evergreen)]/40 transition-colors"
                    style={{ borderLeftWidth: '3.5px', borderLeftColor: prod.productType?.colorHex || '#245C4B' }}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--slate)]">
                        <span
                          className="w-2 h-2 rounded-full inline-block"
                          style={{ backgroundColor: prod.productType?.colorHex || '#245C4B' }}
                        />
                        <span className="font-semibold text-[var(--ink)] uppercase">
                          {prod.productType?.name || 'Asset'}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-[var(--ink)] group-hover:text-[var(--evergreen)] transition-colors">
                        <Link href={`/stuff/${prod.slug}`}>{prod.title}</Link>
                      </h3>
                      {prod.shortDescription && (
                        <p className="text-xs text-[var(--slate)] line-clamp-1 max-w-xl">
                          {prod.shortDescription}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/stuff/${prod.slug}`}
                      className="btn-secondary text-xs font-semibold py-2 px-3.5 shrink-0"
                    >
                      View &rarr;
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
