import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-24 text-center space-y-5">
      <span className="inline-block px-3 py-1 text-xs font-mono font-bold bg-[var(--mint)] text-[var(--evergreen)] rounded-pill uppercase tracking-wider">
        404 NOT FOUND
      </span>
      <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-[var(--ink)] tracking-tight">
        Page Not Found
      </h1>
      <p className="text-base text-[var(--slate)] max-w-md mx-auto leading-relaxed">
        The page or resource you are looking for doesn&apos;t exist or has been moved to another section.
      </p>
      <div className="pt-3 flex items-center justify-center gap-4">
        <Link
          href="/"
          className="btn-evergreen text-xs font-bold"
        >
          Back to Home
        </Link>
        <Link
          href="/stuff"
          className="btn-secondary text-xs font-semibold"
        >
          Browse Shelf
        </Link>
      </div>
    </div>
  );
}
