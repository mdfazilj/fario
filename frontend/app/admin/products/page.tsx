import Link from 'next/link';
import { prisma } from '@/lib/db';
import ProductSpine from '@/components/ui/ProductSpine';

export const revalidate = 0;

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: {
      productType: true,
      waitlists: true,
    },
    orderBy: { updatedAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-[var(--ink)]">
            Products Catalogue (Admin)
          </h1>
          <p className="text-xs text-[var(--slate)]">Manage products, spine colors, version notes, features, and waitlists.</p>
        </div>

        <Link
          href="/admin/products/new"
          className="px-4 py-2.5 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 transition-opacity"
        >
          + Create Product
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((prod) => (
          <div key={prod.id} className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 shadow-shelf flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <ProductSpine
                  colorHex={prod.productType?.colorHex}
                  typeName={prod.productType?.name}
                  height="h-24"
                />
                <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[var(--marigold)] text-[var(--ink)] rounded-pill uppercase">
                  Coming soon
                </span>
              </div>

              <div>
                <span className="text-[11px] font-bold text-[var(--slate)] uppercase tracking-wider block">
                  {prod.productType?.name}
                </span>
                <h3 className="font-display font-bold text-lg text-[var(--ink)]">{prod.title}</h3>
                <p className="text-xs text-[var(--slate)] line-clamp-2 mt-1">{prod.shortDescription}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--hairline)] flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--lagoon)]">
                {prod.waitlists.length} waitlist subscriber{prod.waitlists.length === 1 ? '' : 's'}
              </span>

              <div className="flex items-center gap-2">
                <Link
                  href={`/stuff/${prod.slug}`}
                  target="_blank"
                  className="font-bold text-[var(--slate)] hover:text-[var(--ink)]"
                >
                  View Live →
                </Link>
                <Link
                  href={`/admin/products/edit/${prod.id}`}
                  className="px-3 py-1.5 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95"
                >
                  Edit
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
