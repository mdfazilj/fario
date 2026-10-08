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
  const priceVal = product.priceAmountMinor && product.priceAmountMinor > 0
    ? (product.priceAmountMinor > 10000 ? product.priceAmountMinor / 100 : product.priceAmountMinor)
    : 0;
  const priceFormatted = `₹${priceVal.toLocaleString('en-IN')}`;

  const getDownloadFileName = () => {
    const source = product.downloadFileName || product.downloadFileUrl || '';
    const match = source.match(/\.([a-zA-Z0-9]+)(\?.*)?$/);
    const ext = match ? `.${match[1]}` : '';
    return `${product.title}${ext}`;
  };

  // Option 1: Free Option - Publish for free download
  if (mode === 'free') {
    return (
      <div className="p-6 bg-[var(--mint)] border border-[var(--hairline)] rounded-panel space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="px-2.5 py-0.5 text-[10px] font-bold bg-white text-[var(--lagoon)] rounded-pill uppercase tracking-wider">
              Free Download
            </span>
            <h3 className="font-display font-bold text-lg text-[var(--ink)] mt-1">
              Get this digital asset for free
            </h3>
          </div>
          <span className="text-xl font-display font-bold text-[var(--lagoon)]">
            ₹0.00
          </span>
        </div>

        {product.downloadFileUrl ? (
          <a
            href={product.downloadFileUrl}
            download={getDownloadFileName()}
            className="w-full py-3.5 px-6 text-sm font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 transition-opacity flex items-center justify-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4" /> Download Now
          </a>
        ) : (
          <div className="p-3 bg-white/60 border border-[var(--hairline)] rounded-control text-xs text-[var(--slate)] text-center font-medium">
            Free Download file upload pending in Admin.
          </div>
        )}

        <div className="flex items-center justify-center gap-4 text-[11px] text-[var(--slate)] pt-1">
          <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-[var(--lagoon)]" /> Direct Download</span>
          <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5 text-[var(--lagoon)]" /> No CC Required</span>
        </div>
      </div>
    );
  }

  // Option 2: Paid Option - Displays "Coming Soon" with price because payment gateway is not configured yet
  if (mode === 'paid') {
    return (
      <div className="p-6 bg-purple-50/70 border border-purple-200 rounded-panel space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600 animate-pulse" />
            <span className="px-2.5 py-0.5 text-[10px] font-bold bg-purple-200 text-purple-900 rounded-pill uppercase tracking-wider">
              COMING SOON
            </span>
          </div>
          {priceVal > 0 && (
            <div className="text-right">
              <span className="text-xl font-display font-bold text-purple-950 block">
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
          <p className="text-xs text-[var(--slate)]">
            This paid product will be available soon{priceVal > 0 ? ` for ${priceFormatted}` : ''}. Payment checkout is disabled until a payment gateway is added. Join the waitlist to get notified at launch!
          </p>
        </div>

        <WaitlistForm productSlug={product.slug} productTitle={product.title} />
      </div>
    );
  }

  // Option 3: Coming Soon Option - Price undecided yet
  return (
    <div className="p-6 bg-amber-50/70 border border-amber-200 rounded-panel space-y-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--warning)] animate-pulse" />
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[var(--marigold)] text-[var(--ink)] rounded-pill uppercase tracking-wider">
            COMING SOON
          </span>
        </div>
        <span className="text-xs text-[var(--slate)] font-mono uppercase tracking-wider">
          Price TBD
        </span>
      </div>

      <div className="space-y-1">
        <h3 className="font-display font-bold text-lg text-[var(--ink)]">
          {product.title}
        </h3>
        <p className="text-xs text-[var(--slate)]">
          This product is currently in development. Join the waitlist to get notified when access opens!
        </p>
      </div>

      <WaitlistForm productSlug={product.slug} productTitle={product.title} />
    </div>
  );
}
