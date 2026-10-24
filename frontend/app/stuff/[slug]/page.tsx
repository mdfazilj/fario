import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import ProductGallery from '@/components/ui/ProductGallery';
import ProductActionBox from '@/components/ui/ProductActionBox';
import { ArrowLeft, Check, FileText } from 'lucide-react';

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
  const colorHex = product.productType?.colorHex || '#245C4B';

  let previewImages: string[] = [];
  try {
    if (Array.isArray(product.previewImages)) {
      previewImages = product.previewImages;
    } else if (typeof product.previewImages === 'string' && product.previewImages.trim().startsWith('[')) {
      previewImages = JSON.parse(product.previewImages);
    }
  } catch (e) {
    previewImages = [];
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      {/* Top Breadcrumb Navigation */}
      <div className="flex items-center gap-3 text-xs font-semibold text-[var(--slate)]">
        <Link
          href="/stuff"
          className="hover:text-[var(--evergreen)] transition-colors inline-flex items-center gap-1.5 font-mono"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Shelf
        </Link>
        <span aria-hidden="true">/</span>
        <span className="flex items-center gap-1.5 font-mono">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colorHex }} />
          <span>{typeName}</span>
        </span>
        <span aria-hidden="true">/</span>
        <span className="text-[var(--ink)] font-bold">{product.title}</span>
      </div>

      {/* Main Layout Grid: Left (Gallery) & Right (Product Info) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* LEFT COLUMN: Gallery & Rich Description */}
        <div className="lg:col-span-7 space-y-6">
          <ProductGallery
            coverUrl={product.thumbnailUrl || ''}
            previewImages={previewImages}
            title={product.title}
            categoryName={categoryName}
            productType={product.productType}
          />

          {/* Description Box */}
          {product.shortDescription && (
            <div className="card-tactile p-6 sm:p-7 space-y-3">
              <span className="text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
                Overview & Purpose
              </span>
              <div
                className="prose max-w-none text-sm sm:text-base leading-relaxed text-[var(--ink)]"
                dangerouslySetInnerHTML={{
                  __html: product.shortDescription,
                }}
              />
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Details, Features Checklist, Specs & Download */}
        <div className="lg:col-span-5 space-y-6">
          {/* 1. Title & Subtitle */}
          <div className="space-y-2.5">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[var(--ink)] leading-tight tracking-tight">
              {product.title}
            </h1>

            {(product.subtitle || categoryName) && (
              <div className="text-xs font-mono text-[var(--slate)] tracking-wider uppercase font-semibold">
                {product.subtitle || categoryName}
              </div>
            )}
          </div>

          {/* 2. What inside the catalog */}
          <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 space-y-4 shadow-subtle">
            <h3 className="font-mono font-semibold text-xs text-[var(--ink)] uppercase tracking-wider flex items-center gap-2 border-b border-[var(--hairline)] pb-3">
              <FileText className="w-4 h-4 text-[var(--evergreen)]" /> Included in this asset
            </h3>

            {product.features && product.features.length > 0 ? (
              <ul className="space-y-3 text-sm text-[var(--ink)]">
                {product.features.map((feat) => (
                  <li key={feat.id} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[var(--evergreen)] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[var(--slate)] leading-relaxed">
                      {feat.featureText}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--slate)] font-medium">
                <div className="flex items-center gap-2 p-2.5 bg-[var(--paper-warm)] rounded-control border border-[var(--hairline)]">
                  <Check className="w-3.5 h-3.5 text-[var(--evergreen)]" />
                  <span>Digital Source Files</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-[var(--paper-warm)] rounded-control border border-[var(--hairline)]">
                  <Check className="w-3.5 h-3.5 text-[var(--evergreen)]" />
                  <span>Curated Guide</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-[var(--paper-warm)] rounded-control border border-[var(--hairline)]">
                  <Check className="w-3.5 h-3.5 text-[var(--evergreen)]" />
                  <span>Usage License</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 bg-[var(--paper-warm)] rounded-control border border-[var(--hairline)]">
                  <Check className="w-3.5 h-3.5 text-[var(--evergreen)]" />
                  <span>Free Future Updates</span>
                </div>
              </div>
            )}
          </div>

          {/* 3. Specs Card */}
          <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-4 flex items-center justify-around font-mono text-sm text-[var(--ink)] shadow-subtle">
            <div className="flex-1 text-center px-2">
              <span className="text-[10px] text-[var(--slate)] font-sans font-bold uppercase tracking-wider block mb-1">
                File Size
              </span>
              <span className="font-bold text-sm sm:text-base text-[var(--ink)]">
                {product.fileSize || '8 MB'}
              </span>
            </div>
            <div className="h-8 w-[1px] bg-[var(--hairline)] shrink-0" />
            <div className="flex-1 text-center px-2">
              <span className="text-[10px] text-[var(--slate)] font-sans font-bold uppercase tracking-wider block mb-1">
                Format
              </span>
              <span className="font-bold text-sm sm:text-base text-[var(--ink)]">
                {product.requirements || 'PDF & Digital Asset'}
              </span>
            </div>
          </div>

          {/* 4. Action & Download Box */}
          <div className="space-y-2">
            <div className="text-xs font-mono text-[var(--slate)] uppercase tracking-wider px-1 font-semibold">
              Access & Download
            </div>
            <ProductActionBox product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}
