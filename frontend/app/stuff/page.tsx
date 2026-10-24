import { prisma } from '@/lib/db';
import ShelfFilterGrid from '@/components/ui/ShelfFilterGrid';
import KineticWordReveal from '@/components/motion/KineticWordReveal';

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
    <div className="w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      {/* Page Header */}
      <div className="space-y-4">
        <span className="text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
          The Shelf & Library
        </span>
        <div>
          <KineticWordReveal
            text="Stuff & Digital Objects"
            as="h1"
            className="font-display font-extrabold text-4xl sm:text-5xl text-[var(--ink)] tracking-tight leading-tight"
            delay={0.05}
          />
        </div>
        <p className="text-base sm:text-lg text-[var(--slate)] max-w-2xl leading-relaxed">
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
