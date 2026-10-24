'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Image as ImageIcon, ArrowRight } from 'lucide-react';

interface ProductCardProps {
  product: {
    id?: string;
    title: string;
    slug?: string;
    shortDescription?: string;
    thumbnailUrl?: string;
    previewImages?: string[] | string;
    availabilityMode?: string;
    priceAmountMinor?: number;
    requirements?: string;
    status?: string;
    productType?: {
      name?: string;
      colorHex?: string;
    };
  };
  isPreview?: boolean;
  showPreviews?: boolean;
}

export default function ProductCard({
  product,
  isPreview = false,
  showPreviews = false,
}: ProductCardProps) {
  const typeName = product.productType?.name || 'eBook';
  const colorHex = product.productType?.colorHex || '#245C4B';
  const mode = product.availabilityMode || 'coming_soon';

  // Safely parse preview images array
  let previewList: string[] = [];
  try {
    if (Array.isArray(product.previewImages)) {
      previewList = product.previewImages;
    } else if (typeof product.previewImages === 'string' && product.previewImages.trim().startsWith('[')) {
      previewList = JSON.parse(product.previewImages);
    }
  } catch (e) {
    previewList = [];
  }

  const [activeImage, setActiveImage] = useState<string | null>(null);

  const displayImage = activeImage || product.thumbnailUrl || (previewList.length > 0 ? previewList[0] : null);

  let badgeText = 'Coming Soon';
  let badgeStyle = 'bg-amber-100 text-amber-900 border border-amber-200';

  if (mode === 'free') {
    badgeText = 'Free Download';
    badgeStyle = 'bg-[var(--mint)] text-[var(--evergreen)] border border-[var(--evergreen)]/20 font-bold';
  } else if (mode === 'paid') {
    const val = product.priceAmountMinor && product.priceAmountMinor > 0
      ? (product.priceAmountMinor > 10000 ? product.priceAmountMinor / 100 : product.priceAmountMinor)
      : 0;
    badgeText = val > 0 ? `₹${val.toLocaleString('en-IN')}` : 'Edition';
    badgeStyle = 'bg-[var(--paper-warm)] text-[var(--ink)] border border-[var(--hairline)]';
  }

  const cardInner = (
    <div className="flex flex-col justify-between h-full space-y-4">
      <div className="space-y-3.5">
        {/* 1. ELEGANT SPINE METADATA HEADER */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--slate)]">
            <span
              className="w-2.5 h-2.5 rounded-xs shrink-0"
              style={{ backgroundColor: colorHex }}
              aria-hidden="true"
            />
            <span>{typeName}</span>
          </div>
          <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded-xs tracking-wider uppercase ${badgeStyle}`}>
            {badgeText}
          </span>
        </div>

        {/* 2. THUMBNAIL BOX WITH CLEAN EDITORIAL FRAME */}
        <div className="img-zoom-frame w-full h-44 sm:h-48 rounded-control overflow-hidden border border-[var(--hairline)] bg-[var(--paper-warm)] relative flex items-center justify-center p-3">
          {displayImage ? (
            <img
              src={displayImage}
              alt={product.title || 'Product Cover'}
              className="w-full h-full object-contain rounded-xs"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center space-y-1.5">
              <div
                className="w-9 h-9 rounded-control flex items-center justify-center text-white text-xs shadow-xs"
                style={{ backgroundColor: colorHex }}
              >
                <ImageIcon className="w-4 h-4 opacity-90" />
              </div>
              <span className="text-xs font-bold text-[var(--ink)] line-clamp-1">
                {product.title || 'Product Image'}
              </span>
              <span className="text-[10px] text-[var(--slate)] uppercase tracking-wider font-mono">
                Digital Resource
              </span>
            </div>
          )}
        </div>

        {/* 3. ROW OF PREVIEW THUMBNAILS (Optional) */}
        {showPreviews && previewList.length > 0 && (
          <div className="space-y-1.5 pt-0.5">
            <div className="text-[10px] font-mono text-[var(--slate)] uppercase tracking-wider flex items-center justify-between">
              <span>Preview pages</span>
              <span>{previewList.length} files</span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
              {previewList.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveImage(img);
                  }}
                  className={`w-12 h-10 rounded-xs overflow-hidden border shrink-0 transition-all cursor-pointer ${
                    displayImage === img
                      ? 'border-[var(--evergreen)] ring-1 ring-[var(--evergreen)]/40 scale-102'
                      : 'border-[var(--hairline)] opacity-70 hover:opacity-100 hover:border-[var(--slate)]'
                  }`}
                  title={`Preview image ${idx + 1}`}
                >
                  <img src={img} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 4. TITLE & SHORT DESCRIPTION */}
        <div className="space-y-1.5 pt-0.5">
          <h3 className="font-display font-bold text-base sm:text-lg text-[var(--ink)] group-hover:text-[var(--evergreen)] transition-colors leading-snug">
            {product.title || 'Product Title'}
          </h3>
          <p className="text-xs text-[var(--slate)] line-clamp-2 leading-relaxed">
            {product.shortDescription || 'Refined digital resources and learning guides.'}
          </p>
        </div>
      </div>

      {/* 5. FOOTER INFO & ACTION */}
      {!isPreview && (
        <div className="pt-3 border-t border-[var(--hairline)] flex items-center justify-between text-xs text-[var(--slate)] font-medium">
          <span className="truncate max-w-[60%] font-mono text-[11px]">{product.requirements || 'PDF & Digital Asset'}</span>
          <span className="text-[var(--evergreen)] font-semibold text-xs inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
            View details <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      )}
    </div>
  );

  if (isPreview || !product.slug) {
    return (
      <div
        className="card-tactile p-5 text-left border-l-[3.5px]"
        style={{ borderLeftColor: colorHex }}
      >
        {cardInner}
      </div>
    );
  }

  return (
    <Link
      href={`/stuff/${product.slug}`}
      className="group card-tactile p-5 flex flex-col justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--evergreen)] border-l-[3.5px]"
      style={{ borderLeftColor: colorHex }}
    >
      {cardInner}
    </Link>
  );
}
