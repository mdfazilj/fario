import React from 'react';

interface ProductSpineProps {
  colorHex?: string;
  typeName?: string;
  height?: string;
  className?: string;
}

export const DEFAULT_SPINE_COLORS: Record<string, string> = {
  eBook: '#0F7C8A',
  Template: '#F6B82E',
  Course: '#EE6C57',
  Dataset: '#6F63E0',
  Software: '#3FA36B',
  'Prompt pack': '#3B9AE1',
  'Design asset': '#D94F86',
  Other: '#8A93A6',
};

export default function ProductSpine({
  colorHex = '#0F7C8A',
  typeName = 'eBook',
  height = 'h-36',
  className = '',
}: ProductSpineProps) {
  const bg = colorHex || DEFAULT_SPINE_COLORS[typeName] || '#0F7C8A';

  return (
    <div
      className={`relative w-8 rounded-l-[4px] flex flex-col justify-between items-center py-3 select-none transition-transform hover:-translate-y-1 ${height} ${className}`}
      style={{ backgroundColor: bg }}
      title={`${typeName} spine`}
    >
      <div className="w-4 h-1 bg-white/40 rounded-full" />
      <span className="text-[10px] font-bold text-white uppercase tracking-widest -rotate-90 whitespace-nowrap opacity-90">
        {typeName}
      </span>
      <div className="w-4 h-1 bg-white/40 rounded-full" />
    </div>
  );
}
