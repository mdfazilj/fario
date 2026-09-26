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
          <Filter className="w-4 h-4" />
        </div>
        <select
          value={selectedValue || ''}
          onChange={handleChange}
          className="appearance-none pl-10 pr-10 py-2 text-xs font-bold bg-[var(--paper)] text-[var(--ink)] border border-[var(--hairline)] rounded-pill shadow-xs hover:border-[var(--lagoon)] focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)] cursor-pointer transition-all"
        >
          <option value="">{allLabel}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute right-3.5 pointer-events-none text-[var(--slate)] text-xs">
          ▼
        </div>
      </div>
    </div>
  );
}
