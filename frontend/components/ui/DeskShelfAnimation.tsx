'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Download, Sparkles, Layers, CheckCircle2, ChevronRight, Eye } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface ProductType {
  name: string;
  colorHex: string;
}

interface ProductItem {
  id: string;
  title: string;
  slug: string;
  shortDescription?: string;
  availabilityMode?: string;
  priceAmountMinor?: number;
  requirements?: string;
  thumbnailUrl?: string;
  productType?: ProductType;
}

interface DeskShelfProps {
  latestPost?: {
    title: string;
    slug: string;
    readingMinutes: number;
    category?: { name: string };
  };
  products?: ProductItem[];
}

// Natural resting stance for physical shelf presence
const RESTING_STANCE = [
  { rotateZ: -0.4, y: 0 },
  { rotateZ: 0.3, y: 0 },
  { rotateZ: -0.2, y: 0 },
  { rotateZ: 0.5, y: 0 },
];

export default function DeskShelfAnimation({ latestPost, products = [] }: DeskShelfProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shelfStageRef = useRef<HTMLDivElement>(null);
  const booksTrackRef = useRef<HTMLDivElement>(null);
  const shelfWoodRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const inspectorRef = useRef<HTMLDivElement>(null);

  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [hasAnimated, setHasAnimated] = useState<boolean>(false);

  // Fallback defaults with exact database metadata if products is empty
  const bookList: ProductItem[] =
    products.length >= 4
      ? products.slice(0, 4)
      : [
          {
            id: '325e1735-c015-4505-97db-8afd43fb975f',
            title: 'The Weekly Planner',
            slug: 'the-weekly-planner',
            shortDescription: 'Tactile digital planning system with weekly sprint grids and markdown export.',
            requirements: 'eBook & Notion',
            availabilityMode: 'coming_soon',
            priceAmountMinor: 1900,
            productType: { name: 'eBook', colorHex: '#245C4B' },
          },
          {
            id: '46a36fa8-1cc9-4465-b1e6-50c27b1cdc2c',
            title: 'Notion Studio Kit',
            slug: 'notion-studio-kit',
            shortDescription: 'Comprehensive creative workspace and content roadmap dashboard.',
            requirements: 'Notion Template',
            availabilityMode: 'coming_soon',
            priceAmountMinor: 0,
            productType: { name: 'Template', colorHex: '#F6B82E' },
          },
          {
            id: '0a2f3405-90dd-4519-9969-c6ee9ed60881',
            title: 'Writing Sprint',
            slug: 'writing-sprint',
            shortDescription: '7-day guided sprint with video walkthroughs and interactive workbook.',
            requirements: '7 Video Lessons',
            availabilityMode: 'coming_soon',
            priceAmountMinor: 0,
            productType: { name: 'Course', colorHex: '#F06449' },
          },
          {
            id: 'c1d99cfe-4938-4bb2-8e98-f6f3f5ced1db',
            title: 'Prompt Pack Vol. 1',
            slug: 'prompt-pack-vol-1',
            shortDescription: '300 curated SQL and analytical questions with verified answers.',
            requirements: 'Free PDF Download',
            availabilityMode: 'free',
            priceAmountMinor: 0,
            thumbnailUrl: '/uploads/1791456619883-ChatGPT_Image_Aug_12__2026__06_18_47_PM.png',
            productType: { name: 'Prompt pack', colorHex: '#3B9AE1' },
          },
        ];

  const activeProduct = bookList[selectedIndex] || bookList[0];

  const handleSelectBook = useCallback((index: number) => {
    setSelectedIndex(index);

    if (inspectorRef.current) {
      gsap.fromTo(
        inspectorRef.current,
        { opacity: 0.9, y: 2 },
        { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out', overwrite: true }
      );
    }
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setHasAnimated(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);

          const ctx = gsap.context(() => {
            const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

            // 1. Header reveal
            if (headerRef.current) {
              tl.fromTo(
                headerRef.current.querySelectorAll('.shelf-reveal-item'),
                { y: 12, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.6, stagger: 0.06 },
                0
              );
            }

            // 2. Books settle onto shelf with subtle physical entrance
            if (booksTrackRef.current) {
              const books = booksTrackRef.current.querySelectorAll('.shelf-book-item');
              tl.fromTo(
                books,
                { y: 16, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.65, stagger: 0.08 },
                0.15
              );
            }

            // 3. Inspector panel eases in
            if (inspectorRef.current) {
              tl.fromTo(
                inspectorRef.current,
                { y: 10, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.5 },
                0.35
              );
            }
          }, el);

          observer.unobserve(el);
          return () => ctx.revert();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [hasAnimated]);

  // Keyboard accessibility: Left / Right arrows to navigate books
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleSelectBook((selectedIndex + 1) % bookList.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleSelectBook((selectedIndex - 1 + bookList.length) % bookList.length);
    }
  };

  const scrollToCatalogue = (e: React.MouseEvent) => {
    e.preventDefault();
    const target = document.getElementById('catalogue-section');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      ref={containerRef}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      className="relative w-full bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 sm:p-9 lg:p-10 shadow-subtle overflow-hidden focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)]/30 space-y-9"
      aria-label="Interactive Digital Book Shelf"
    >
      {/* 1. Header & Alignment Section */}
      <div ref={headerRef} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--hairline)] pb-5">
        <div className="space-y-1">
          <span className="shelf-reveal-item text-xs font-mono font-medium text-[var(--evergreen)] uppercase tracking-wider block">
            Digital Editions &amp; Studio Shelf
          </span>
          <h2 className="shelf-reveal-item font-display font-semibold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">
            Curated volumes on the studio desk
          </h2>
          <p className="shelf-reveal-item text-sm text-[var(--slate)] max-w-2xl leading-relaxed font-normal">
            Tangible digital publications, guides, and templates. Select or hover any book volume to inspect its contents.
          </p>
        </div>

        <div className="shelf-reveal-item flex items-center gap-3 text-xs font-mono text-[var(--slate)] shrink-0">
          <span className="hidden md:inline-block">Use ← → arrow keys to cycle</span>
          <span className="px-2.5 py-1 rounded-control bg-[var(--paper-warm)] border border-[var(--hairline)] font-medium text-[var(--ink)] text-[11px]">
            Volume 0{selectedIndex + 1} / 0{bookList.length}
          </span>
        </div>
      </div>

      {/* 2. Tangible Publication Shelf Display */}
      <div
        ref={shelfStageRef}
        className="relative w-full pt-6 pb-2 px-2 sm:px-6"
      >
        {/* Book Row: Physical, balanced horizontal shelf */}
        <div
          ref={booksTrackRef}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 lg:gap-10 relative z-10 select-none w-full items-end justify-items-center min-h-[220px] sm:min-h-[250px] lg:min-h-[280px]"
        >
          {bookList.map((book, idx) => {
            const isSelected = selectedIndex === idx;
            const stance = RESTING_STANCE[idx % RESTING_STANCE.length];
            const typeColor = book.productType?.colorHex || '#245C4B';

            return (
              <div
                key={book.id}
                onClick={() => handleSelectBook(idx)}
                onMouseEnter={() => handleSelectBook(idx)}
                className="shelf-book-item relative group cursor-pointer focus:outline-none w-full max-w-[170px] sm:max-w-[190px] lg:max-w-[210px] transition-transform duration-300 ease-out"
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`Select volume: ${book.title}`}
                data-cursor="Inspect"
                style={{
                  transform: isSelected
                    ? 'translateY(-10px)'
                    : `rotate(${stance.rotateZ}deg)`,
                }}
              >
                {/* The Tangible Book Object */}
                <div
                  className={`relative w-full aspect-[1/1.42] rounded-r-[4px] rounded-l-[2px] overflow-hidden border border-black/15 transition-all duration-300 ${
                    isSelected
                      ? 'shadow-[0_16px_32px_rgba(0,0,0,0.20)] ring-2 ring-[var(--evergreen)]'
                      : 'shadow-[0_4px_12px_rgba(0,0,0,0.08)] group-hover:shadow-[0_8px_20px_rgba(0,0,0,0.12)]'
                  }`}
                  style={{
                    backgroundColor: typeColor,
                  }}
                >
                  {/* Spine Crease & Shadow Line (Left edge depth) */}
                  <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/35 via-black/10 to-transparent z-20 pointer-events-none" />

                  {/* Top Headband Line */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-white/25 z-20" />

                  {/* Cover Content: Artwork if available, or Editorial Letterpress Typography */}
                  {book.thumbnailUrl ? (
                    <div className="w-full h-full relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={book.thumbnailUrl}
                        alt={book.title}
                        className="w-full h-full object-cover"
                        loading="eager"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-full p-4 sm:p-5 flex flex-col justify-between text-white relative">
                      {/* Debossed Frame Line */}
                      <div className="absolute inset-2 sm:inset-2.5 border border-white/20 rounded-[2px] pointer-events-none" />

                      {/* Top: Category Tag + Volume No */}
                      <div className="relative z-10 flex items-center justify-between text-[8px] sm:text-[9px] font-mono tracking-widest uppercase opacity-85">
                        <span>{book.productType?.name}</span>
                        <span>VOL. 0{idx + 1}</span>
                      </div>

                      {/* Center: Title & Ornament */}
                      <div className="relative z-10 my-auto text-center space-y-1 px-1">
                        <span className="block font-display font-semibold text-xs sm:text-sm lg:text-base text-white leading-tight">
                          {book.title}
                        </span>
                        <span className="block w-5 h-px bg-white/40 mx-auto my-1" />
                        <span className="text-[8px] sm:text-[9px] font-mono tracking-wider opacity-75 uppercase block">
                          FAIRO EDITIONS
                        </span>
                      </div>

                      {/* Bottom: Format / Price */}
                      <div className="relative z-10 flex items-center justify-between text-[8px] sm:text-[9px] font-mono font-medium pt-1 border-t border-white/20">
                        <span className="truncate max-w-[65%] opacity-85">
                          {book.requirements ? book.requirements.split(' ')[0] : 'Digital'}
                        </span>
                        <span className="bg-black/30 px-1.5 py-0.5 rounded text-[7px] sm:text-[8px] tracking-wide">
                          {book.availabilityMode === 'free' ? 'FREE' : 'EDITION'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Right Paper Edge Layer (simulates page block thickness) */}
                  <div
                    className="absolute right-0 top-0 bottom-0 w-1.5 bg-[#F8F5EE] border-l border-black/15 z-20 pointer-events-none"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(to bottom, #F8F5EE, #F8F5EE 2px, #E8E2D5 3px)',
                    }}
                  />
                </div>

                {/* Subtle Ambient Cast Shadow beneath book */}
                <div
                  className={`w-4/5 mx-auto h-2.5 rounded-full blur-[2px] transition-all duration-300 mt-1.5 ${
                    isSelected
                      ? 'bg-black/35 scale-105'
                      : 'bg-black/15 scale-95 group-hover:bg-black/20'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Architectural Shelf Runner Ledge */}
        <div ref={shelfWoodRef} className="w-full relative mt-1">
          {/* Ledge surface: clean, muted warm stone/oak tone */}
          <div className="w-full h-3 sm:h-3.5 rounded-sm bg-[#D5CCC0] border-t border-white/60 shadow-xs relative overflow-hidden flex items-center justify-center">
            <span className="text-[9px] font-mono uppercase tracking-widest text-[#6B6152] font-medium opacity-60 hidden sm:inline-block">
              FAIRO STUDIO LIBRARY • SHELF 01
            </span>
          </div>

          {/* Under-ledge shadow */}
          <div className="w-full h-1.5 bg-[#8C8170] rounded-b-sm" />
          <div className="w-11/12 mx-auto h-2 bg-black/10 blur-sm rounded-full mt-0.5" />
        </div>
      </div>

      {/* 3. Dedicated Active Volume Inspection Panel */}
      <div
        ref={inspectorRef}
        className="p-5 sm:p-7 rounded-panel bg-[var(--paper-warm)] border border-[var(--hairline)] shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all"
      >
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: activeProduct.productType?.colorHex || '#245C4B' }}
            />
            <span className="text-xs font-mono font-medium text-[var(--ink)] uppercase tracking-wider">
              {activeProduct.productType?.name}
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-control bg-[var(--paper)] border border-[var(--hairline)] text-[var(--slate)] font-medium">
              {activeProduct.availabilityMode === 'free'
                ? 'Free Download'
                : activeProduct.priceAmountMinor && activeProduct.priceAmountMinor > 0
                ? `₹${(activeProduct.priceAmountMinor > 10000 ? activeProduct.priceAmountMinor / 100 : activeProduct.priceAmountMinor).toLocaleString('en-IN')}`
                : 'Coming Soon'}
            </span>
            {activeProduct.requirements && (
              <span className="text-xs font-mono text-[var(--slate)] hidden sm:inline-block">
                • {activeProduct.requirements}
              </span>
            )}
          </div>

          <h3 className="font-display font-semibold text-xl sm:text-2xl text-[var(--ink)] leading-snug">
            {activeProduct.title}
          </h3>

          <p className="text-sm text-[var(--slate)] leading-relaxed font-normal">
            {activeProduct.shortDescription || activeProduct.requirements || 'Curated digital asset and practical learning resource.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href={`/stuff/${activeProduct.slug}`}
            className="btn-evergreen text-xs font-semibold py-2.5 px-5 rounded-control inline-flex items-center gap-2"
            data-cursor="Inspect"
          >
            <span>Inspect Volume Details</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* 4. Smooth Transition Bar into Full Catalogue */}
      <div className="pt-4 border-t border-[var(--hairline)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--slate)]">
        <div className="flex items-center gap-2">
          {latestPost && (
            <span>
              Companion reading:{' '}
              <Link
                href={`/updates/${latestPost.slug}`}
                className="text-[var(--evergreen)] font-bold hover:underline"
                data-cursor="Read"
              >
                {latestPost.title} ({latestPost.readingMinutes} min read) &rarr;
              </Link>
            </span>
          )}
        </div>
        <a
          href="#catalogue-section"
          onClick={scrollToCatalogue}
          className="text-[var(--evergreen)] font-bold hover:underline inline-flex items-center gap-1.5 group cursor-pointer"
          data-cursor="Explore"
        >
          <span>Transition smoothly to full catalogue ({products.length} products)</span>
          <span className="group-hover:translate-y-0.5 transition-transform text-sm font-bold">↓</span>
        </a>
      </div>
    </div>
  );
}
