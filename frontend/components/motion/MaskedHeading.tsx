'use client';

import React from 'react';

interface MaskedHeadingProps {
  lines: string[];
  as?: 'h1' | 'h2' | 'h3' | 'h4';
  className?: string;
  delayMs?: number;
}

export default function MaskedHeading({
  lines,
  as: Tag = 'h1',
  className = '',
}: MaskedHeadingProps) {
  return (
    <Tag className={className}>
      {lines.map((line, idx) => (
        <span key={idx} className={lines.length > 1 ? 'block' : 'inline'}>
          {line}
        </span>
      ))}
    </Tag>
  );
}
