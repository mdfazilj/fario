'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Image as ImageIcon } from 'lucide-react';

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
}

export default function ProductCard({ product, isPreview = false }: ProductCardProps) {
  const typeName = product.productType?.name || 'eBook';
  const colorHex = product.productType?.colorHex || '#0F7C8A';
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
  let badgeStyle = 'bg-[var(--marigold)] text-[var(--ink)] font-bold';

  if (mode === 'free') {
    badgeText = 'Free Download';
    badgeStyle = 'bg-[var(--mint)] text-[var(--lagoon)] font-bold';
  } else if (mode === 'paid') {
    const val = product.priceAmountMinor && product.priceAmountMinor > 0
      ? (product.priceAmountMinor > 10000 ? product.priceAmountMinor / 100 : product.priceAmountMinor)
      : 0;
    badgeText = val > 0 ? `₹${val.toLocaleString('en-IN')} • Coming Soon` : 'Coming Soon';
    badgeStyle = 'bg-purple-100 text-purple-900 font-bold';
  } else {
    badgeText = 'Coming Soon';
    badgeStyle = 'bg-amber-100 text-amber-900 font-bold';
  }

  const cardInner = (
    <div className="space-y-3.5">
      {/* 1. SEPARATE STANDALONE TOP HEADER BAR BOX */}
      <div
        className="w-full py-2.5 px-3.5 text-white font-display font-bold text-xs tracking-wider uppercase flex items-center justify-between rounded-control shadow-xs select-none"
        style={{ backgroundColor: colorHex }}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-white/90 animate-pulse" />
          <span>{typeName}</span>
        </div>
        <span className={`px-2 py-0.5 text-[9px] font-bold rounded-pill uppercase tracking-wider ${badgeStyle}`}>
          {badgeText}
        </span>
      </div>

      {/* 2. SEPARATE STANDALONE BOTTOM THUMBNAIL BOX */}
      <div className="w-full h-44 sm:h-48 rounded-panel overflow-hidden border border-[var(--hairline)] bg-white relative flex items-center justify-center p-2 shadow-xs">
        {displayImage ? (
          <img
            src={displayImage}
            alt={product.title || 'Product Cover'}
            className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-300 rounded-control"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-gradient-to-br from-black/5 to-transparent space-y-1">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-xs mb-1"
              style={{ backgroundColor: colorHex }}
            >
              <ImageIcon className="w-4 h-4 opacity-90" />
            </div>
            <span className="text-xs font-bold text-[var(--ink)] line-clamp-1">
              {product.title || 'Product Image'}
            </span>
            <span className="text-[10px] text-[var(--slate)] uppercase tracking-wider font-mono">
              Thumbnail Only
            </span>
          </div>
        )}
      </div>

      {/* 3. BOTTOM BLOCK: "Preview images" - Row of small preview thumbnails matching sketch */}
      {previewList.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <div className="text-[10px] font-mono text-[var(--slate)] uppercase tracking-wider flex items-center justify-between">
            <span>Preview images</span>
            <span>{previewList.length} files</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
            {/* Additional Preview Images */}
            {previewList.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setActiveImage(img);
                }}
                className={`w-12 h-10 rounded overflow-hidden border shrink-0 transition-all cursor-pointer ${
                  displayImage === img
                    ? 'border-[var(--lagoon)] ring-2 ring-[var(--lagoon)]/30 scale-105'
                    : 'border-[var(--hairline)] opacity-70 hover:opacity-100'
                }`}
                title={`Preview ${idx + 1}`}
              >
                <img src={img} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Product Title & Short Description */}
      <div className="space-y-1 pt-1">
        <h3 className="font-display font-bold text-base text-[var(--ink)] group-hover:text-[var(--lagoon)] transition-colors leading-snug">
          {product.title || 'Product Title'}
        </h3>
        <p className="text-xs text-[var(--slate)] line-clamp-2 leading-relaxed">
          {product.shortDescription || 'Short description preview will appear here.'}
        </p>
      </div>

      {/* Footer Info Line */}
      {!isPreview && (
        <div className="pt-3 border-t border-[var(--hairline)] mt-3 flex items-center justify-between text-xs text-[var(--slate)] font-medium">
          <span>{product.requirements || 'Digital Asset'}</span>
          <span className="text-[var(--lagoon)] font-bold group-hover:underline">View details →</span>
        </div>
      )}
    </div>
  );

  if (isPreview || !product.slug) {
    return (
      <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-5 shadow-shelf text-left">
        {cardInner}
      </div>
    );
  }

  return (
    <Link
      href={`/stuff/${product.slug}`}
      className="group bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-5 flex flex-col justify-between shadow-shelf hover:-translate-y-1 transition-all text-left"
    >
      {cardInner}
    </Link>
  );
}
