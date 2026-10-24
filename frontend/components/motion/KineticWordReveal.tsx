'use client';

import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface KineticWordRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'span';
  className?: string;
  delay?: number;
  stagger?: number;
}

export default function KineticWordReveal({
  text,
  as: Tag = 'h1',
  className = '',
  delay = 0.05,
}: KineticWordRevealProps) {
  const headingRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          opacity: 0,
          y: 8,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: 'power2.out',
          delay,
        }
      );
    }, el);

    return () => ctx.revert();
  }, [delay]);

  return (
    <Tag
      ref={headingRef as any}
      className={className}
    >
      {text}
    </Tag>
  );
}
