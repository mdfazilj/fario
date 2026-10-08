'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ui/ProductCard';
import ProductSpine from '@/components/ui/ProductSpine';
import { ChevronLeft, ChevronRight, Package, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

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
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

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

  // Top featured product (first product in list)
  const featuredProduct = products.length > 0 ? products[0] : null;

  // Scroll handler for the 3-card carousel row (matching left & right arrows in sketch)
  const checkScroll = () => {
    if (scrollTrackRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollTrackRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [filteredProducts]);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollTrackRef.current) {
      const containerWidth = scrollTrackRef.current.clientWidth;
      const scrollAmount = direction === 'left' ? -containerWidth * 0.8 : containerWidth * 0.8;
      scrollTrackRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-10">
      {/* TOP FEATURED CONTAINER (Matching Top Large Box in Sketch) */}
      {featuredProduct && (
        <section className="relative overflow-hidden bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 sm:p-8 lg:p-10 shadow-shelf transition-all">
          {/* Subtle background glow effect */}
          <div
            className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-15 pointer-events-none"
            style={{ backgroundColor: featuredProduct.productType?.colorHex || '#0F7C8A' }}
          />

          <div className="relative z-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] pb-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[var(--daylight)] border border-[var(--hairline)] text-[var(--ink)]">
                <Sparkles className="w-3.5 h-3.5 text-[var(--lagoon)]" />
                <span className="uppercase tracking-wider">Featured Release</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-[var(--slate)]">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ backgroundColor: featuredProduct.productType?.colorHex || '#0F7C8A' }}
                />
                <span className="font-bold text-[var(--ink)] uppercase">
                  {featuredProduct.productType?.name || 'Digital Asset'}
                </span>
                {featuredProduct.version && <span>• v{featuredProduct.version}</span>}
                {featuredProduct.fileSize && <span>• {featuredProduct.fileSize}</span>}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Featured Left Content */}
              <div className="lg:col-span-8 space-y-4">
                <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-[var(--ink)] leading-tight">
                  {featuredProduct.title}
                </h2>
                <p className="text-sm sm:text-base text-[var(--slate)] leading-relaxed max-w-2xl">
                  {featuredProduct.shortDescription}
                </p>

                {/* Key Highlights / Features */}
                {featuredProduct.features && featuredProduct.features.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                    {featuredProduct.features.slice(0, 4).map((feat: any) => (
                      <div key={feat.id || feat.featureText} className="flex items-center gap-2 text-xs text-[var(--ink)] font-medium">
                        <CheckCircle2 className="w-4 h-4 text-[var(--lagoon)] shrink-0" />
                        <span>{feat.featureText}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Featured Action Button Column */}
              <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center gap-3">
                <Link
                  href={`/stuff/${featuredProduct.slug}`}
                  className="w-full sm:w-auto px-6 py-3.5 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 shadow-md inline-flex items-center justify-center gap-2 transition-transform active:scale-95 text-center"
                >
                  <span>Explore Featured Item</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <span className="text-[11px] text-[var(--slate)] font-mono">
                  {featuredProduct.requirements || 'Digital Download'}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}


      {/* CATEGORY FILTER PILLS & NAVIGATION ARROWS HEADER */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
            {/* "All Categories" Pill */}
            <button
              type="button"
              onClick={() => handleSelectType('')}
              className={`px-4 py-2 text-xs font-bold rounded-full transition-all shrink-0 cursor-pointer flex items-center justify-center ${
                !activeSlug
                  ? 'bg-[var(--lagoon)] text-white shadow-xs border border-[var(--lagoon)]'
                  : 'bg-[var(--paper)] text-[var(--ink)] border border-[var(--hairline)] hover:border-[var(--lagoon)] shadow-xs'
              }`}
            >
              All Items ({products.length})
            </button>

            {/* Category Pills with Color Dots */}
            {productTypes.map((pt) => {
              const isActive = activeSlug === pt.slug;
              const count = products.filter((p) => p.productType?.slug === pt.slug).length;

              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => handleSelectType(pt.slug)}
                  className={`px-4 py-2 text-xs font-bold rounded-full transition-all shrink-0 flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? 'bg-[var(--lagoon)] text-white shadow-xs border border-[var(--lagoon)]'
                      : 'bg-[var(--paper)] text-[var(--ink)] border border-[var(--hairline)] hover:border-[var(--lagoon)] shadow-xs'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 transition-transform"
                    style={{ backgroundColor: isActive ? '#FFFFFF' : pt.colorHex }}
                  />
                  <span className="whitespace-nowrap">{pt.name} ({count})</span>
                </button>
              );
            })}
          </div>

          {/* Carousel Arrow Navigation Buttons (Matching Left <- and Right -> Arrows in Sketch) */}
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => handleScroll('left')}
              disabled={!canScrollLeft}
              aria-label="Previous items"
              className={`p-2.5 rounded-full border transition-all flex items-center justify-center ${
                canScrollLeft
                  ? 'bg-[var(--paper)] border-[var(--hairline)] text-[var(--ink)] hover:bg-[var(--lagoon)] hover:text-white hover:border-[var(--lagoon)] cursor-pointer shadow-xs active:scale-95'
                  : 'bg-[var(--daylight)] border-[var(--hairline)] text-[var(--slate)] opacity-40 cursor-not-allowed'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => handleScroll('right')}
              disabled={!canScrollRight}
              aria-label="Next items"
              className={`p-2.5 rounded-full border transition-all flex items-center justify-center ${
                canScrollRight
                  ? 'bg-[var(--paper)] border-[var(--hairline)] text-[var(--ink)] hover:bg-[var(--lagoon)] hover:text-white hover:border-[var(--lagoon)] cursor-pointer shadow-xs active:scale-95'
                  : 'bg-[var(--daylight)] border-[var(--hairline)] text-[var(--slate)] opacity-40 cursor-not-allowed'
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* BOTTOM 3-CARD CAROUSEL ROW (Matching 3 vertical cards + left & right arrows in Sketch) */}
        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center bg-[var(--paper)] border border-[var(--hairline)] rounded-panel space-y-3">
            <Package className="w-8 h-8 text-[var(--slate)] mx-auto opacity-60" />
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
          <div className="relative group">
            {/* Left Scroll Overlay Arrow Button (Floating Left Arrow <-) */}
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => handleScroll('left')}
                className="hidden lg:flex absolute -left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[var(--paper)] border border-[var(--hairline)] text-[var(--ink)] shadow-md items-center justify-center hover:bg-[var(--lagoon)] hover:text-white transition-all cursor-pointer"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {/* Right Scroll Overlay Arrow Button (Floating Right Arrow ->) */}
            {canScrollRight && (
              <button
                type="button"
                onClick={() => handleScroll('right')}
                className="hidden lg:flex absolute -right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[var(--paper)] border border-[var(--hairline)] text-[var(--ink)] shadow-md items-center justify-center hover:bg-[var(--lagoon)] hover:text-white transition-all cursor-pointer"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}

            {/* Horizontal Track of 3 Cards Side-By-Side (Matching Sketch) */}
            <div
              ref={scrollTrackRef}
              onScroll={checkScroll}
              className="grid grid-flow-col auto-cols-[100%] md:auto-cols-[calc(33.333%-1rem)] gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-none py-2 px-1"
            >
              {filteredProducts.map((prod) => (
                <div key={prod.id} className="snap-start flex flex-col h-full">
                  <ProductCard product={prod} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
