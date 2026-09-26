import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import ProductGallery from '@/components/ui/ProductGallery';
import ProductActionBox from '@/components/ui/ProductActionBox';

export const revalidate = 60;

interface ProductDetailPageProps {
  params: {
    slug: string;
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      productType: true,
      category: true,
      features: {
        orderBy: { sortOrder: 'asc' },
      },
    },
  });

  if (!product) {
    notFound();
  }

  const typeName = product.productType?.name || 'Digital Object';
  const categoryName = product.category?.name || 'Catalogue';
  const colorHex = product.productType?.colorHex || '#0F7C8A';
  const previewImages = product.previewImages ? JSON.parse(product.previewImages) : [];

  let badgeText = 'Coming Soon';
  let badgeStyle = 'bg-amber-100 text-amber-900 border border-amber-200';

  if (product.availabilityMode === 'free') {
    badgeText = 'Free Download';
    badgeStyle = 'bg-[var(--mint)] text-[var(--lagoon)] border border-[var(--lagoon)]/20';
  } else if (product.availabilityMode === 'paid') {
    const val = product.priceAmountMinor ? product.priceAmountMinor / 100 : 0;
    badgeText = val > 0 ? `₹${val.toLocaleString('en-IN')}` : 'Paid';
    badgeStyle = 'bg-purple-100 text-purple-900 border border-purple-200';
  }

  return (
    <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Breadcrumb Navigation */}
      <div className="flex items-center gap-3 text-xs font-medium text-[var(--slate)]">
        <a href="/stuff" className="hover:text-[var(--lagoon)] transition-colors flex items-center gap-1 font-mono">
          ← Back to Stuff
        </a>
        <span>/</span>
        <span className="flex items-center gap-1.5 font-mono">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colorHex }} />
          <span>{typeName}</span>
        </span>
        <span>/</span>
        <span className="text-[var(--ink)] font-semibold">{product.title}</span>
      </div>

      {/* Main Layout Grid: Left (Gallery) & Right (Product Info) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* LEFT COLUMN: Categories bar, Thumbnail Stage, Previs Images Carousel */}
        <div className="lg:col-span-7">
          <ProductGallery
            coverUrl={product.thumbnailUrl || ''}
            previewImages={previewImages}
            title={product.title}
            categoryName={categoryName}
            productType={product.productType}
          />
        </div>

        {/* RIGHT COLUMN: Title, Subtitle, Description, What inside the catalog, Size | format, Download */}
        <div className="lg:col-span-5 space-y-6">
          {/* 1. Title & Subtitle */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className={`px-3 py-1 text-[11px] font-bold rounded-pill uppercase tracking-wider ${badgeStyle}`}>
                {badgeText}
              </span>
              <span className="text-xs font-mono text-[var(--slate)] uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colorHex }} />
                <span>{typeName}</span>
              </span>
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-4xl text-[var(--ink)] leading-tight">
              {product.title}
            </h1>

            <div className="text-xs font-mono text-[var(--slate)] tracking-wider uppercase">
              Subtitle: {categoryName} Catalog Asset
            </div>
          </div>

          {/* 2. Description */}
          <div className="text-base text-[var(--slate)] leading-relaxed">
            {product.shortDescription || 'No description provided for this catalog item.'}
          </div>

          {/* 3. "What inside the catalog" Section - From Sketch */}
          <div className="p-5 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-xs space-y-3">
            <h3 className="font-mono font-bold text-xs text-[var(--ink)] uppercase tracking-wider flex items-center gap-2 border-b border-[var(--hairline)] pb-2">
              <span className="text-[var(--lagoon)]">📁</span> What inside the catalog
            </h3>

            {product.features && product.features.length > 0 ? (
              <ul className="space-y-2 text-sm text-[var(--ink)] font-medium">
                {product.features.map((feat) => (
                  <li key={feat.id} className="flex items-start gap-2">
                    <span className="text-[var(--lagoon)] font-bold shrink-0">✓</span>
                    <span className="text-xs sm:text-sm text-[var(--slate)]">{feat.featureText}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--slate)] font-medium">
                <div className="flex items-center gap-2 p-2 bg-[var(--daylight)] rounded-control border border-[var(--hairline)]">
                  <span className="text-[var(--lagoon)] font-bold">✓</span>
                  <span>Digital Source Files</span>
                </div>
                <div className="flex items-center gap-2 p-2 bg-[var(--daylight)] rounded-control border border-[var(--hairline)]">
                  <span className="text-[var(--lagoon)] font-bold">✓</span>
                  <span>Documentation & Guide</span>
                </div>
                <div className="flex items-center gap-2 p-2 bg-[var(--daylight)] rounded-control border border-[var(--hairline)]">
                  <span className="text-[var(--lagoon)] font-bold">✓</span>
                  <span>License for Usage</span>
                </div>
                <div className="flex items-center gap-2 p-2 bg-[var(--daylight)] rounded-control border border-[var(--hairline)]">
                  <span className="text-[var(--lagoon)] font-bold">✓</span>
                  <span>Free Future Updates</span>
                </div>
              </div>
            )}
          </div>

          {/* 4. "Size  |  format" Specs Card - From Sketch */}
          <div className="w-full p-4 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-xs flex items-center justify-around font-mono text-sm text-[var(--ink)]">
            <div className="flex-1 text-center px-2">
              <span className="text-[10px] text-[var(--slate)] font-sans font-medium uppercase tracking-wider block mb-0.5">
                Size
              </span>
              <span className="font-bold text-sm sm:text-base text-[var(--ink)]">
                {product.fileSize || '10 MB'}
              </span>
            </div>
            <div className="h-8 w-[1px] bg-[var(--hairline)] shrink-0" />
            <div className="flex-1 text-center px-2">
              <span className="text-[10px] text-[var(--slate)] font-sans font-medium uppercase tracking-wider block mb-0.5">
                Format
              </span>
              <span className="font-bold text-sm sm:text-base text-[var(--ink)]">
                {product.requirements || 'PDF / ZIP'}
              </span>
            </div>
          </div>

          {/* 5. Download Section - From Sketch */}
          <div className="space-y-2">
            <div className="text-xs font-mono text-[var(--slate)] uppercase tracking-wider px-1">
              Download & Access
            </div>
            <ProductActionBox product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}
