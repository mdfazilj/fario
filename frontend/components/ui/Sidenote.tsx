'use client';

import React, { useState } from 'react';

interface SidenoteProps {
  noteText: string;
  anchorText: string;
}

export default function Sidenote({ noteText, anchorText }: SidenoteProps) {
  const [open, setOpen] = useState(false);

  return (
    <span className="inline-none group relative">
      {/* Anchor phrase highlighted in Marigold tint */}
      <span
        onClick={() => setOpen(!open)}
        className="sidenote-anchor font-normal cursor-pointer"
        title="Click to toggle margin note"
      >
        {anchorText}
      </span>

      {/* Inline note for small screens (<1200px) */}
      {open && (
        <span className="block xl:hidden my-2 p-3 bg-[#FFFDF5] border-l-4 border-[var(--marigold)] rounded-control text-sm font-display text-[var(--ink)]">
          <strong className="block text-xs uppercase tracking-wider text-[var(--warning)] mb-1">
            Margin Note
          </strong>
          {noteText}
        </span>
      )}

      {/* Desktop margin note for large screens (>=1200px) */}
      <span className="hidden xl:block absolute left-full top-0 ml-8 w-64 sidenote-card z-20 pointer-events-auto">
        <strong className="block text-[11px] uppercase tracking-wider text-[var(--warning)] font-bold mb-1">
          Margin Note
        </strong>
        {noteText}
      </span>
    </span>
  );
}
