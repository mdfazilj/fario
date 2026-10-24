'use client';

import React from 'react';
import WaitlistForm from '@/components/ui/WaitlistForm';
import { Download, ShieldCheck, Check } from 'lucide-react';

interface ProductActionBoxProps {
  product: {
    slug: string;
    title: string;
    availabilityMode?: string;
    downloadFileUrl?: string;
    downloadFileName?: string;
    priceAmountMinor?: number;
    priceLabel?: string;
  };
}

export default function ProductActionBox({ product }: ProductActionBoxProps) {
  const mode = product.availabilityMode || 'coming_soon';
  const priceVal =
    product.priceAmountMinor && product.priceAmountMinor > 0
      ? product.priceAmountMinor > 10000
        ? product.priceAmountMinor / 100
        : product.priceAmountMinor
      : 0;
  const priceFormatted = `₹${priceVal.toLocaleString('en-IN')}`;

  const getDownloadFileName = () => {
    const source = product.downloadFileName || product.downloadFileUrl || '';
    const match = source.match(/\.([a-zA-Z0-9]+)(\?.*)?$/);
    const ext = match ? `.${match[1]}` : '';
    return `${product.title}${ext}`;
  };

  // Option 1: Free Option - Direct instant download
  if (mode === 'free') {
    return (
      <div className="p-6 bg-[var(--paper)] border border-[var(--evergreen)]/30 rounded-panel space-y-4 shadow-subtle">
        <div className="flex items-center justify-between">
          <div>
            <span className="px-2.5 py-1 text-[10px] font-mono font-semibold bg-[var(--mint)] text-[var(--evergreen)] rounded-control uppercase tracking-wider border border-[var(--evergreen)]/20">
              Free Download
            </span>
            <h3 className="font-display font-bold text-lg text-[var(--ink)] mt-2">
              Instant digital download
            </h3>
          </div>
          <span className="text-2xl font-display font-bold text-[var(--evergreen)]">
            ₹0.00
          </span>
        </div>

        {product.downloadFileUrl ? (
          <a
            href={product.downloadFileUrl}
            download={getDownloadFileName()}
            data-cursor="Download"
            className="btn-evergreen w-full py-3.5 px-6 text-sm font-semibold flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" /> Download PDF Now
          </a>
        ) : (
          <div className="p-3 bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control text-xs text-[var(--slate)] text-center font-medium">
            Resource download file is being prepared.
          </div>
        )}

        <div className="flex items-center justify-center gap-5 text-[11px] text-[var(--slate)] pt-1 font-medium font-mono">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--evergreen)]" /> Direct file access
          </span>
          <span className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-[var(--evergreen)]" /> No account required
          </span>
        </div>
      </div>
    );
  }

  // Option 2: Paid Option - Honest waitlist with price
  if (mode === 'paid') {
    return (
      <div className="p-6 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel space-y-4 shadow-subtle">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 text-[10px] font-mono font-semibold bg-[var(--paper-warm)] text-[var(--ink)] border border-[var(--hairline)] rounded-control uppercase tracking-wider">
              COMING SOON
            </span>
          </div>
          {priceVal > 0 && (
            <div className="text-right">
              <span className="text-xl font-display font-bold text-[var(--ink)] block">
                {priceFormatted}
              </span>
              <span className="text-[10px] text-[var(--slate)] uppercase tracking-wider font-mono">
                Price at launch
              </span>
            </div>
          )}
        </div>

        <div className="space-y-1">
          <h3 className="font-display font-bold text-lg text-[var(--ink)]">
            {product.title}
          </h3>
          <p className="text-xs text-[var(--slate)] leading-relaxed">
            This paid product will be released soon{priceVal > 0 ? ` for ${priceFormatted}` : ''}. Join the waitlist to receive priority access and notification at launch.
          </p>
        </div>

        <WaitlistForm productSlug={product.slug} productTitle={product.title} />
      </div>
    );
  }

  // Option 3: Coming Soon Option
  return (
    <div className="p-6 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel space-y-4 shadow-subtle">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 text-[10px] font-mono font-semibold bg-[var(--paper-warm)] text-[var(--ink)] border border-[var(--hairline)] rounded-control uppercase tracking-wider">
            COMING SOON
          </span>
        </div>
        <span className="text-xs text-[var(--slate)] font-mono uppercase tracking-wider font-semibold">
          In Development
        </span>
      </div>

      <div className="space-y-1">
        <h3 className="font-display font-bold text-lg text-[var(--ink)]">
          {product.title}
        </h3>
        <p className="text-xs text-[var(--slate)] leading-relaxed">
          This digital resource is currently in active creation. Join the waitlist to get notified the day it opens.
        </p>
      </div>

      <WaitlistForm productSlug={product.slug} productTitle={product.title} />
    </div>
  );
}
