'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Award, Loader2, ArrowRight } from 'lucide-react';

interface ClaimCertificateButtonProps {
  courseSlug: string;
}

export default function ClaimCertificateButton({ courseSlug }: ClaimCertificateButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClaim = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/courses/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseSlug }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to issue certificate.');
      }

      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to claim certificate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-control text-xs text-rose-700 font-semibold text-center">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleClaim}
        disabled={loading}
        className="btn-evergreen px-6 py-3 text-sm font-bold shadow-md inline-flex items-center gap-2 rounded-control cursor-pointer disabled:opacity-50 mx-auto"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Award className="w-4 h-4" />
        )}
        <span>{loading ? 'Issuing Certificate...' : 'Claim Official Certificate of Completion'}</span>
        {!loading && <ArrowRight className="w-4 h-4" />}
      </button>
    </div>
  );
}
