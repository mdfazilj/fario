'use client';

import React, { useState } from 'react';
import { Download, ChevronRight, CheckCircle2, Layers } from 'lucide-react';

interface Stage {
  num: number;
  title: string;
  desc: string;
  skills: string[];
}

interface RoadmapProps {
  title: string;
  badge: string;
  badgeColor?: string;
  summary: string;
  stages: Stage[];
  downloadUrl: string;
  downloadLabel: string;
  isDownloadFile?: boolean;
}

export default function InteractiveRoadmap({
  title,
  badge,
  badgeColor = '#245C4B',
  summary,
  stages,
  downloadUrl,
  downloadLabel,
  isDownloadFile = false,
}: RoadmapProps) {
  const [activeStage, setActiveStage] = useState(0);
  const current = stages[activeStage] || stages[0];

  return (
    <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 sm:p-8 space-y-6 flex flex-col justify-between h-full group hover:border-[var(--evergreen)]/40 transition-colors shadow-subtle">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4">
          <div>
            <span
              className="px-2.5 py-1 text-[10px] font-mono font-semibold rounded-control uppercase tracking-wider text-white inline-block"
              style={{ backgroundColor: badgeColor }}
            >
              {badge}
            </span>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[var(--ink)] mt-2">
              {title}
            </h3>
          </div>
          <span className="text-xs font-mono text-[var(--slate)] font-semibold">
            {stages.length} Stages
          </span>
        </div>

        <p className="text-xs sm:text-sm text-[var(--slate)] leading-relaxed">
          {summary}
        </p>

        {/* Interactive Stage Step Tabs */}
        <div className="grid grid-cols-5 gap-1.5 pt-1">
          {stages.map((stg, idx) => {
            const isActive = activeStage === idx;
            return (
              <button
                key={stg.num}
                type="button"
                onClick={() => setActiveStage(idx)}
                className={`py-2 px-1 rounded-control text-center font-mono text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[var(--ink)] text-white shadow-xs'
                    : 'bg-[var(--daylight)] border border-[var(--hairline)] text-[var(--slate)] hover:border-[var(--evergreen)]/60 hover:text-[var(--ink)]'
                }`}
                title={`Stage ${stg.num}: ${stg.title}`}
              >
                <span>Stage {stg.num}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Stage Detail Panel */}
        <div className="p-4 sm:p-5 bg-[var(--paper-warm)] rounded-control border border-[var(--hairline)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-[var(--evergreen)] uppercase tracking-wider">
              Stage {current.num} Focus
            </span>
            <span className="text-[11px] font-mono text-[var(--slate)]">
              Step {current.num} of {stages.length}
            </span>
          </div>

          <h4 className="font-display font-bold text-base sm:text-lg text-[var(--ink)]">
            {current.title}
          </h4>
          <p className="text-xs text-[var(--slate)] leading-relaxed">
            {current.desc}
          </p>

          <div className="pt-2 border-t border-[var(--hairline)] space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--slate)] block font-semibold">
              Core Competencies &amp; Tools:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {current.skills.map((sk) => (
                <span
                  key={sk}
                  className="px-2 py-0.5 rounded-control text-[11px] font-mono bg-[var(--paper)] border border-[var(--hairline)] text-[var(--ink)]"
                >
                  ✓ {sk}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action Download / Link */}
      <div className="pt-2">
        <a
          href={downloadUrl}
          target={isDownloadFile ? undefined : '_blank'}
          download={isDownloadFile ? true : undefined}
          rel="noreferrer"
          className="btn-evergreen w-full py-2.5 text-xs font-semibold flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" /> {downloadLabel}
        </a>
      </div>
    </div>
  );
}
