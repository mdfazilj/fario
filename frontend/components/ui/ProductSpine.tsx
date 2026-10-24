import React from 'react';

interface ProductSpineProps {
  colorHex?: string;
  typeName?: string;
  height?: string;
  className?: string;
}

export const DEFAULT_SPINE_COLORS: Record<string, string> = {
  eBook: '#245C4B',
  Template: '#F6B82E',
  Course: '#F06449',
  Dataset: '#6F63E0',
  Software: '#3FA36B',
  'Prompt pack': '#3B9AE1',
  'Design asset': '#D94F86',
  Other: '#8A93A6',
};

export default function ProductSpine({
  colorHex = '#245C4B',
  typeName = 'eBook',
  height = 'h-36',
  className = '',
}: ProductSpineProps) {
  const bg = colorHex || DEFAULT_SPINE_COLORS[typeName] || '#245C4B';

  return (
    <div
      className={`relative w-8 rounded-l-[4px] rounded-r-[1px] flex flex-col justify-between items-center py-3 select-none transition-all duration-200 border-l border-t border-b border-white/25 shadow-md ${height} ${className}`}
      style={{ backgroundColor: bg }}
      title={`${typeName} product`}
    >
      {/* Top spine binding band */}
      <div className="w-4 h-1 bg-white/40 rounded-full shadow-xs" aria-hidden="true" />

      {/* Vertical spine title */}
      <span className="text-[10px] font-bold text-white uppercase tracking-widest -rotate-90 whitespace-nowrap opacity-95">
        {typeName}
      </span>

      {/* Bottom spine binding band */}
      <div className="w-4 h-1 bg-white/40 rounded-full shadow-xs" aria-hidden="true" />
    </div>
  );
}
