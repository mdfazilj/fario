'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Filter } from 'lucide-react';

interface FilterOption {
  label: string;
  value: string;
  colorHex?: string;
}

interface SingleFilterSelectProps {
  options: FilterOption[];
  selectedValue: string;
  baseUrl: string;
  paramName: string;
  allLabel?: string;
}

export default function SingleFilterSelect({
  options,
  selectedValue,
  baseUrl,
  paramName,
  allLabel = 'All',
}: SingleFilterSelectProps) {
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val) {
      router.push(`${baseUrl}?${paramName}=${encodeURIComponent(val)}`);
    } else {
      router.push(baseUrl);
    }
  };

  return (
    <div className="flex items-center gap-3 border-b border-[var(--hairline)] pb-4">
      <div className="relative inline-flex items-center">
        <div className="absolute left-3.5 pointer-events-none text-[var(--slate)] flex items-center">
          <Filter className="w-3.5 h-3.5" />
        </div>
        <select
          value={selectedValue || ''}
          onChange={handleChange}
          className="appearance-none pl-9 pr-9 py-2 text-xs font-mono font-medium bg-[var(--paper)] text-[var(--ink)] border border-[var(--hairline)] rounded-control shadow-xs hover:border-[var(--evergreen)]/60 focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] cursor-pointer transition-all"
        >
          <option value="">{allLabel}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute right-3 pointer-events-none text-[var(--slate)] text-[9px]">
          ▼
        </div>
      </div>
    </div>
  );
}
