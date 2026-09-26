import Link from 'next/link';
import { prisma } from '@/lib/db';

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

  return (
    <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <h1 className="font-display font-bold text-3xl text-[var(--ink)]">
        Search Fairo
      </h1>

      <form action="/search" method="GET" className="max-w-xl flex gap-3">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search essays, products, topics..."
          required
          className="flex-1 px-4 py-3 text-sm bg-[var(--paper)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)]"
        />
        <button
          type="submit"
          className="px-6 py-3 text-sm font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95"
        >
          Search
        </button>
      </form>

      {q && (
        <div className="space-y-8">
          <p className="text-xs text-[var(--slate)] font-code">
            Showing results for &quot;{q}&quot;: {posts.length} posts, {products.length} products found.
          </p>

          {/* Posts Results */}
          <div className="space-y-4">
            <h2 className="font-display font-bold text-xl text-[var(--ink)]">Essays</h2>
            {posts.length === 0 ? (
              <p className="text-xs text-[var(--slate)]">No essays matched your query.</p>
            ) : (
              <div className="space-y-3">
                {posts.map((p) => (
                  <div key={p.id} className="p-4 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel">
                    <h3 className="font-display font-bold text-base text-[var(--ink)]">
                      <Link href={`/updates/${p.slug}`} className="hover:text-[var(--lagoon)]">
                        {p.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-[var(--slate)] mt-1">{p.excerpt}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Products Results */}
          <div className="space-y-4">
            <h2 className="font-display font-bold text-xl text-[var(--ink)]">Shelf Catalogue</h2>
            {products.length === 0 ? (
              <p className="text-xs text-[var(--slate)]">No products matched your query.</p>
            ) : (
              <div className="space-y-3">
                {products.map((prod) => (
                  <div key={prod.id} className="p-4 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel flex items-center justify-between">
                    <div>
                      <h3 className="font-display font-bold text-base text-[var(--ink)]">
                        <Link href={`/stuff/${prod.slug}`} className="hover:text-[var(--lagoon)]">
                          {prod.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-[var(--slate)] mt-1">{prod.shortDescription}</p>
                    </div>
                    <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[var(--marigold)] text-[var(--ink)] rounded-pill uppercase">
                      {prod.productType?.name}
                    </span>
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
