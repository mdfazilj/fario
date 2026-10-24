'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

interface MotionContextType {
  isMotionReady: boolean;
  prefersReducedMotion: boolean;
}

const MotionContext = createContext<MotionContextType>({
  isMotionReady: false,
  prefersReducedMotion: false,
});

export const useMotion = () => useContext(MotionContext);

export default function MotionProvider({ children }: { children: React.ReactNode }) {
  const [isMotionReady, setIsMotionReady] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // Respect OS-level reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handlePreferenceChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) {
        document.documentElement.classList.remove('motion-ready');
      } else {
        document.documentElement.classList.add('motion-ready');
      }
    };

    if (!mediaQuery.matches) {
      // Mark DOM as ready for motion transitions
      document.documentElement.classList.add('motion-ready');
      setIsMotionReady(true);
    }

    try {
      mediaQuery.addEventListener('change', handlePreferenceChange);
    } catch {
      mediaQuery.addListener(handlePreferenceChange);
    }

    return () => {
      try {
        mediaQuery.removeEventListener('change', handlePreferenceChange);
      } catch {
        mediaQuery.removeListener(handlePreferenceChange);
      }
      document.documentElement.classList.remove('motion-ready');
    };
  }, []);

  return (
    <MotionContext.Provider value={{ isMotionReady, prefersReducedMotion }}>
      {children}
    </MotionContext.Provider>
  );
}
