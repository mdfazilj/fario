'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { BookOpen, ArrowRight, CheckCircle2 } from 'lucide-react';
import { gsap } from 'gsap';

export default function HeroKinetic() {
  const heroRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaGroupRef = useRef<HTMLDivElement>(null);
  const visualCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const el = heroRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

      // Clean, calm editorial reveal
      if (headlineRef.current) {
        tl.fromTo(
          headlineRef.current,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75 },
          0.05
        );
      }

      if (subtitleRef.current) {
        tl.fromTo(
          subtitleRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65 },
          0.2
        );
      }

      if (ctaGroupRef.current) {
        tl.fromTo(
          ctaGroupRef.current.children,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.08 },
          0.32
        );
      }

      if (visualCardRef.current) {
        tl.fromTo(
          visualCardRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.7 },
          0.25
        );
      }
    }, el);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div ref={heroRef} className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-4 pb-8">
      {/* Left Column: Coordinated Typography & Clear Action Hierarchy */}
      <div className="lg:col-span-7 space-y-6">
        {/* Editorial Headline */}
        <h1
          ref={headlineRef}
          className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-[var(--ink)] tracking-tight leading-[1.12]"
        >
          <span>Notes on making things, </span>
          <span className="text-[var(--evergreen)] font-normal italic font-serif">
            and the things I make.
          </span>
        </h1>

        {/* Narrative Subtitle with comfortable reading width */}
        <p
          ref={subtitleRef}
          className="text-base sm:text-lg text-[var(--slate)] max-w-xl font-normal leading-relaxed"
        >
          A quiet studio with essays on writing, system design, and digital craft, alongside a shelf of thoughtful tools.
        </p>

        {/* Action Buttons: Unified Theme that changes color into green on cursor touch/hover */}
        <div ref={ctaGroupRef} className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/updates"
            className="btn-outline-hover-green px-5 py-2.5 text-xs font-semibold shadow-xs"
          >
            <span>Read updates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/stuff"
            className="btn-outline-hover-green px-5 py-2.5 text-xs font-semibold shadow-xs"
          >
            <span>Browse stuff</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/courses"
            className="btn-outline-hover-green px-5 py-2.5 text-xs font-semibold shadow-xs"
          >
            <BookOpen className="w-3.5 h-3.5 text-[var(--evergreen)]" />
            <span>Courses</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Right Column: Tactile Studio Syllabus Dispatch */}
      <div className="lg:col-span-5 flex justify-center lg:justify-end">
        <div
          ref={visualCardRef}
          className="w-full max-w-md bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-7 shadow-subtle relative"
        >
          {/* Card Top Header */}
          <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-3 mb-5">
            <span className="text-[11px] font-mono text-[var(--slate)] uppercase tracking-wider font-medium">
              Curriculum Highlight
            </span>
            <span className="text-[11px] font-mono text-[var(--evergreen)] font-semibold">
              Fairo Studio
            </span>
          </div>

          {/* Courses Content */}
          <div className="space-y-4 text-left">
            <div>
              <span className="text-xs font-serif italic text-[var(--evergreen)] block mb-1">
                Learning, with direction
              </span>
              <h3 className="font-display font-semibold text-xl text-[var(--ink)] leading-snug">
                Build Skills That Move You Forward
              </h3>
            </div>

            <p className="text-sm text-[var(--slate)] leading-relaxed font-normal">
              Explore structured roadmaps, practise Python and SQL, and discover resources designed to support your learning journey.
            </p>

            <div className="pt-2 border-t border-[var(--hairline)] space-y-2.5">
              <div className="flex items-center gap-3 text-xs text-[var(--ink)]">
                <span className="font-mono text-[11px] text-[var(--evergreen)] font-semibold w-5 shrink-0">01</span>
                <span>Python for AI Development</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-[var(--ink)]">
                <span className="font-mono text-[11px] text-[var(--evergreen)] font-semibold w-5 shrink-0">02</span>
                <span>SQL &amp; Analytical Engineering</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-[var(--ink)]">
                <span className="font-mono text-[11px] text-[var(--evergreen)] font-semibold w-5 shrink-0">03</span>
                <span>Interactive Practice &amp; Study Resources</span>
              </div>
            </div>
          </div>

          {/* Bottom Card Footer */}
          <Link
            href="/courses"
            className="mt-6 pt-3.5 border-t border-[var(--hairline)] flex items-center justify-between text-xs text-[var(--slate)] hover:text-[var(--ink)] transition-colors group"
          >
            <span className="text-[11px] text-[var(--slate)] font-mono">
              Learn · Practise · Progress
            </span>
            <span className="text-[var(--evergreen)] font-semibold text-xs inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
              Explore courses &rarr;
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
