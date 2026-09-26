'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import ProductSpine from './ProductSpine';

interface DeskShelfProps {
  latestPost?: {
    title: string;
    slug: string;
    readingMinutes: number;
    category?: { name: string };
  };
  products?: Array<{
    id: string;
    title: string;
    slug: string;
    productType?: { name: string; colorHex: string };
  }>;
}

export default function DeskShelfAnimation({ latestPost, products = [] }: DeskShelfProps) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    // Run animation once per session
    const hasAnimated = sessionStorage.getItem('fairo_shelf_animated');
    if (!hasAnimated) {
      setAnimated(true);
      sessionStorage.setItem('fairo_shelf_animated', 'true');
    } else {
      setAnimated(false);
    }
  }, []);

  const defaultProducts = products.length >= 4 ? products.slice(0, 4) : [
    { id: '1', title: 'Weekly Planner', slug: 'the-weekly-planner', productType: { name: 'eBook', colorHex: '#0F7C8A' } },
    { id: '2', title: 'Notion Kit', slug: 'notion-studio-kit', productType: { name: 'Template', colorHex: '#F6B82E' } },
    { id: '3', title: 'Writing Sprint', slug: 'writing-sprint', productType: { name: 'Course', colorHex: '#EE6C57' } },
    { id: '4', title: 'Prompt Pack', slug: 'prompt-pack-vol-1', productType: { name: 'Dataset', colorHex: '#6F63E0' } },
  ];

  return (
    <div className="relative w-full bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 shadow-shelf overflow-hidden">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left Side: Tilted Essay Preview Card */}
        <div className="w-full md:w-1/2 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control p-5 transform -rotate-1 transition-transform hover:rotate-0 duration-300">
          <span className="inline-block px-2.5 py-0.5 text-[11px] font-bold bg-[var(--mint)] text-[var(--lagoon)] rounded-pill mb-2">
            {latestPost?.category?.name || 'Notes'}
          </span>
          <h3 className="font-display font-bold text-lg text-[var(--ink)] leading-snug mb-2">
            <Link href={`/updates/${latestPost?.slug || 'how-i-plan-a-week-of-writing'}`} className="hover:text-[var(--lagoon)]">
              {latestPost?.title || 'How I plan a week of writing'}
            </Link>
          </h3>
          <div className="flex items-center gap-3 text-xs text-[var(--slate)] font-medium">
            <span>{latestPost?.readingMinutes || 6} min read</span>
            <span>•</span>
            <span className="text-[var(--lagoon)] font-semibold">Latest Essay</span>
          </div>
        </div>

        {/* Right Side: The Product Spines on a Shelf Line */}
        <div className="w-full md:w-1/2 flex flex-col items-center justify-end h-44 relative">
          <div className="flex items-end gap-3 bottom-0 mb-1 z-10">
            {defaultProducts.map((p, idx) => {
              const animClass = animated ? `spine-anim-${idx + 1}` : '';
              return (
                <Link
                  key={p.id}
                  href={`/stuff/${p.slug}`}
                  className={`group transition-transform hover:-translate-y-2 duration-200 ${animClass}`}
                >
                  <ProductSpine
                    colorHex={p.productType?.colorHex}
                    typeName={p.productType?.name}
                    height={idx % 2 === 0 ? 'h-36' : 'h-32'}
                  />
                </Link>
              );
            })}
          </div>

          {/* Wooden / Hairline Shelf Line */}
          <div className="w-full h-1.5 bg-[var(--ink)]/10 rounded-full mt-auto" />
        </div>
      </div>
    </div>
  );
}
