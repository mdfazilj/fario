'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="max-w-container mx-auto px-4 py-16 text-center space-y-4">
      <h2 className="text-2xl font-display font-bold text-[var(--ink)]">Something went wrong!</h2>
      <p className="text-sm text-[var(--slate)] max-w-md mx-auto">
        {error.message || 'An unexpected error occurred while loading this page.'}
      </p>
      <button
        onClick={() => reset()}
        className="px-5 py-2 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 transition-opacity"
      >
        Try again
      </button>
    </div>
  );
}
