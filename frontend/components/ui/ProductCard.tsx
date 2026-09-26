'use client';

import React from 'react';
import Link from 'next/link';
import ProductSpine from '@/components/ui/ProductSpine';
import { Image as ImageIcon } from 'lucide-react';

interface ProductCardProps {
  product: {
    id?: string;
    title: string;
    slug?: string;
    shortDescription?: string;
    thumbnailUrl?: string;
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

  const formatPriceINR = (minor: number) => {
    if (!minor || minor === 0) return 'Free';
    const val = minor > 10000 ? minor / 100 : minor;
    return `₹${val.toLocaleString('en-IN')}`;
  };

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

  const content = (
    <div className="space-y-3.5">
      {/* Top Header Row: Status Badge on Top Right */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: colorHex }} />
          <span className="text-[11px] font-bold text-[var(--slate)] uppercase tracking-wider">
            {typeName}
          </span>
        </div>
        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-pill uppercase tracking-wider ${badgeStyle}`}>
          {badgeText}
        </span>
      </div>

      {/* Middle Section: Side-by-side Spine + Image matching the sketch */}
      <div className="flex items-stretch gap-3 min-h-[140px]">
        {/* Left: Product Spine */}
        <ProductSpine
          colorHex={colorHex}
          typeName={typeName}
          height="h-auto min-h-[140px]"
          className="shrink-0"
        />

        {/* Right: Product Thumbnail Image Box */}
        <div className="flex-1 rounded-control overflow-hidden border border-[var(--hairline)] bg-[var(--daylight)] relative flex items-center justify-center min-h-[140px]">
          {product.thumbnailUrl ? (
            <img
              src={product.thumbnailUrl}
              alt={product.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-gradient-to-br from-black/5 to-black/0 space-y-1">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-xs"
                style={{ backgroundColor: colorHex }}
              >
                <ImageIcon className="w-4 h-4 opacity-90" />
              </div>
              <span className="text-[11px] font-bold text-[var(--ink)] line-clamp-1">
                {product.title || 'Product Image'}
              </span>
              <span className="text-[9px] text-[var(--slate)] uppercase tracking-wider font-mono">
                {typeName} Cover
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Details Section */}
      <div className="space-y-1">
        <h3 className="font-display font-bold text-base text-[var(--ink)] group-hover:text-[var(--lagoon)] transition-colors leading-snug">
          {product.title || 'Product Title'}
        </h3>
        <p className="text-xs text-[var(--slate)] line-clamp-2 leading-relaxed">
          {product.shortDescription || 'Short description preview will appear here.'}
        </p>
      </div>

      {/* Bottom Hairline Footer Row */}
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
        {content}
      </div>
    );
  }

  return (
    <Link
      href={`/stuff/${product.slug}`}
      className="group bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-5 flex flex-col justify-between shadow-shelf hover:-translate-y-1 transition-all text-left"
    >
      {content}
    </Link>
  );
}
