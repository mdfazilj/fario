import { prisma } from '@/lib/db';
import ShelfFilterGrid from '@/components/ui/ShelfFilterGrid';

export const revalidate = 60;

export default async function ShelfPage({
  searchParams,
}: {
  searchParams: { type?: string };
}) {
  const typeSlug = searchParams.type || '';

  const productTypes = await prisma.productType.findMany({
    orderBy: { sortOrder: 'asc' },
  });

  const products = await prisma.product.findMany({
    where: {
      status: 'published',
    },
    include: { productType: true, category: true, features: true },
    orderBy: { publishedAt: 'desc' },
  });

  return (
    <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Page Header */}
      <div className="space-y-4">
        <h1 className="font-display font-bold text-4xl text-[var(--ink)]">
          Stuff
        </h1>
        <p className="text-base text-[var(--slate)] max-w-xl">
          A catalogue of digital products, workbooks, templates, and courses. Every object owns a unique color spine.
        </p>
      </div>

      {/* Interactive Category Filter Pills Grid */}
      <ShelfFilterGrid
        productTypes={productTypes}
        products={products}
        initialTypeSlug={typeSlug}
      />
    </div>
  );
}
