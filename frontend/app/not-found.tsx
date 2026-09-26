import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="max-w-container mx-auto px-4 py-20 text-center space-y-4">
      <span className="px-3 py-1 text-xs font-mono font-bold bg-[var(--mint)] text-[var(--lagoon)] rounded-pill uppercase tracking-wider">
        404 NOT FOUND
      </span>
      <h1 className="text-4xl font-display font-bold text-[var(--ink)]">Page Not Found</h1>
      <p className="text-sm text-[var(--slate)] max-w-md mx-auto">
        The page or resource you are looking for doesn't exist or has been moved.
      </p>
      <div className="pt-2">
        <Link
          href="/"
          className="px-6 py-2.5 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 transition-opacity inline-block"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
