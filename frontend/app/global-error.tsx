'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-[#F7F9FC] text-[#14213D] p-6">
        <div className="max-w-md w-full p-8 bg-white border border-[#E3E8F0] rounded-2xl shadow-xl text-center space-y-4">
          <h1 className="text-3xl font-bold">Application Error</h1>
          <p className="text-sm text-slate-600">
            {error.message || 'A critical application error occurred.'}
          </p>
          <button
            onClick={() => reset()}
            className="px-6 py-2.5 text-sm font-bold text-white bg-[#0F7C8A] rounded-lg hover:opacity-90 transition-opacity"
          >
            Refresh Application
          </button>
        </div>
      </body>
    </html>
  );
}
