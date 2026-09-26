'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ui/ProductCard';

interface ProductTypeItem {
  id: string;
  name: string;
  slug: string;
  colorHex: string;
}

interface ShelfFilterGridProps {
  productTypes: ProductTypeItem[];
  products: any[];
  initialTypeSlug?: string;
}

export default function ShelfFilterGrid({
  productTypes,
  products,
  initialTypeSlug = '',
}: ShelfFilterGridProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentTypeFromUrl = searchParams.get('type') || initialTypeSlug;
  const [activeSlug, setActiveSlug] = useState(currentTypeFromUrl);

  useEffect(() => {
    setActiveSlug(searchParams.get('type') || '');
  }, [searchParams]);

  const handleSelectType = (slug: string) => {
    setActiveSlug(slug);
    if (slug) {
      router.push(`/stuff?type=${encodeURIComponent(slug)}`, { scroll: false });
    } else {
      router.push('/stuff', { scroll: false });
    }
  };

  const filteredProducts = activeSlug
    ? products.filter((p) => p.productType?.slug === activeSlug)
    : products;

  return (
    <div className="space-y-8">
      {/* Category Filter Pills (Matching Exact Reference Design) */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-3 border-b border-[var(--hairline)] scrollbar-none">
        {/* "All Categories" Pill */}
        <button
          type="button"
          onClick={() => handleSelectType('')}
          className={`px-4 py-2 text-xs font-bold rounded-full transition-all shrink-0 cursor-pointer flex items-center justify-center ${
            !activeSlug
              ? 'bg-[#0F7C8A] text-white shadow-xs border border-[#0F7C8A]'
              : 'bg-white text-[var(--ink)] border border-[var(--hairline)] hover:border-[#0F7C8A] shadow-xs'
          }`}
        >
          All Categories
        </button>

        {/* Category Pills with Color Dots */}
        {productTypes.map((pt) => {
          const isActive = activeSlug === pt.slug;
          const dotColor = pt.colorHex || '#0F7C8A';

          return (
            <button
              key={pt.id}
              type="button"
              onClick={() => handleSelectType(pt.slug)}
              className={`px-4 py-2 text-xs font-bold rounded-full transition-all shrink-0 flex items-center gap-2 cursor-pointer ${
                isActive
                  ? 'bg-[#0F7C8A] text-white shadow-xs border border-[#0F7C8A]'
                  : 'bg-white text-[var(--ink)] border border-[var(--hairline)] hover:border-[#0F7C8A] shadow-xs'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 transition-transform"
                style={{ backgroundColor: isActive ? '#FFFFFF' : dotColor }}
              />
              <span className="whitespace-nowrap">{pt.name}</span>
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="p-12 text-center bg-[var(--paper)] border border-[var(--hairline)] rounded-panel space-y-3">
          <p className="text-base font-bold text-[var(--ink)]">No products found</p>
          <p className="text-xs text-[var(--slate)] max-w-sm mx-auto">
            There are currently no published digital products under this category. Check back soon or select another category above.
          </p>
          <button
            type="button"
            onClick={() => handleSelectType('')}
            className="px-4 py-2 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      )}
    </div>
  );
}
