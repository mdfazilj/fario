'use client';

import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface ScrollParallaxCardProps {
  children: React.ReactNode;
  className?: string;
  enableTilt?: boolean;
  scaleOnScroll?: boolean;
}

export default function ScrollParallaxCard({
  children,
  className = '',
  scaleOnScroll = true,
}: ScrollParallaxCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || !scaleOnScroll) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        card,
        {
          y: 18,
          opacity: 0.94,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 92%',
            end: 'top 70%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, card);

    return () => {
      ctx?.revert();
    };
  }, [scaleOnScroll]);

  return (
    <div
      ref={cardRef}
      className={`transition-all duration-200 ${className}`}
    >
      {children}
    </div>
  );
}

