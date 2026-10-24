'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import TipTapEditor from '@/components/editor/TipTapEditor';
import FileUploadInput from '@/components/ui/FileUploadInput';
import {
  Compass,
  ArrowLeft,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Layers,
  Download,
  Loader2,
  Palette,
  Check,
} from 'lucide-react';

interface Stage {
  id?: string;
  stageNumber?: number;
  title: string;
  description: string;
  skills: string[];
  sortOrder?: number;
}

interface RoadmapFormProps {
  initialData?: {
    id?: string;
    title?: string;
    slug?: string;
    shortDescription?: string;
    description?: string;
    badge?: string;
    badgeColor?: string;
    category?: string;
    difficulty?: string;
    duration?: string;
    downloadUrl?: string;
    downloadLabel?: string;
    isDownloadFile?: boolean;
    status?: string;
    seoTitle?: string;
    seoDescription?: string;
    stages?: any[];
  };
  isEdit?: boolean;
}

const PRESET_COLORS = [
  { name: 'Evergreen', hex: '#245C4B' },
  { name: 'Marigold', hex: '#F6B82E' },
  { name: 'Persimmon', hex: '#EE6C57' },
  { name: 'Lagoon', hex: '#0F7C8A' },
  { name: 'Lavender', hex: '#6F63E0' },
  { name: 'Forest', hex: '#3FA36B' },
  { name: 'Slate', hex: '#8A93A6' },
];

export default function RoadmapForm({ initialData, isEdit = false }: RoadmapFormProps) {
  const router = useRouter();

  // Basic Info
  const [title, setTitle] = useState(initialData?.title || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [shortDescription, setShortDescription] = useState(initialData?.shortDescription || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [badge, setBadge] = useState(initialData?.badge || 'Technical Path');
  const [badgeColor, setBadgeColor] = useState(initialData?.badgeColor || '#245C4B');
  const [category, setCategory] = useState(initialData?.category || 'Engineering');
  const [difficulty, setDifficulty] = useState(initialData?.difficulty || 'All Levels');
  const [duration, setDuration] = useState(initialData?.duration || '5 Stages');
  const [downloadUrl, setDownloadUrl] = useState(initialData?.downloadUrl || '');
  const [downloadLabel, setDownloadLabel] = useState(initialData?.downloadLabel || 'Open Complete Roadmap Infographic');
  const [isDownloadFile, setIsDownloadFile] = useState<boolean>(initialData?.isDownloadFile || false);
  const [status, setStatus] = useState(initialData?.status || 'published');
  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(initialData?.seoDescription || '');

  // Form Stages
  const parsedStages: Stage[] = (initialData?.stages || []).map((stg: any, idx: number) => {
    let skillsList: string[] = [];
    try {
      if (Array.isArray(stg.skills)) {
        skillsList = stg.skills;
      } else if (typeof stg.skills === 'string' && stg.skills.startsWith('[')) {
        skillsList = JSON.parse(stg.skills);
      }
    } catch (e) {
      skillsList = [];
    }

    return {
      id: stg.id,
      stageNumber: stg.stageNumber ?? idx + 1,
      title: stg.title || `Stage ${idx + 1}`,
      description: stg.description || '',
      skills: skillsList,
      sortOrder: stg.sortOrder ?? idx + 1,
    };
  });

  const [stages, setStages] = useState<Stage[]>(
    parsedStages.length > 0
      ? parsedStages
      : [
          {
            stageNumber: 1,
            title: 'Core Foundations',
            description: 'Language syntax, patterns, and object models.',
            skills: ['Syntax', 'Patterns', 'Data Structures'],
            sortOrder: 1,
          },
        ]
  );

  const [newSkillText, setNewSkillText] = useState<{ [key: number]: string }>({});
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEdit) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
      );
    }
  };

  // Stage Handlers
  const handleAddStage = () => {
    const nextOrder = stages.length + 1;
    setStages([
      ...stages,
      {
        stageNumber: nextOrder,
        title: `Stage ${nextOrder}: New Focus`,
        description: '',
        skills: ['Core Competency'],
        sortOrder: nextOrder,
      },
    ]);
  };

  const handleUpdateStage = (idx: number, field: keyof Stage, val: any) => {
    const updated = [...stages];
    (updated[idx] as any)[field] = val;
    setStages(updated);
  };

  const handleRemoveStage = (idx: number) => {
    if (stages.length === 1) {
      alert('A roadmap must have at least one stage.');
      return;
    }
    const updated = stages.filter((_, i) => i !== idx);
    updated.forEach((s, i) => {
      s.stageNumber = i + 1;
      s.sortOrder = i + 1;
    });
    setStages(updated);
  };

  const handleMoveStage = (idx: number, direction: 'up' | 'down') => {
    if (direction === 'up' && idx === 0) return;
    if (direction === 'down' && idx === stages.length - 1) return;

    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    const updated = [...stages];
    const temp = updated[idx];
    updated[idx] = updated[targetIdx];
    updated[targetIdx] = temp;

    updated.forEach((s, i) => {
      s.stageNumber = i + 1;
      s.sortOrder = i + 1;
    });
    setStages(updated);
  };

  // Skills handlers per stage
  const handleAddSkill = (sIdx: number) => {
    const text = (newSkillText[sIdx] || '').trim();
    if (!text) return;
    const updated = [...stages];
    updated[sIdx].skills = [...updated[sIdx].skills, text];
    setStages(updated);
    setNewSkillText({ ...newSkillText, [sIdx]: '' });
  };

  const handleRemoveSkill = (sIdx: number, skIdx: number) => {
    const updated = [...stages];
    updated[sIdx].skills = updated[sIdx].skills.filter((_, i) => i !== skIdx);
    setStages(updated);
  };

  // Submit Handler
  const handleSubmit = async (targetStatus?: string) => {
    if (!title.trim() || !slug.trim()) {
      alert('Roadmap title and URL slug are required.');
      return;
    }

    setSaving(true);
    setErrorMsg('');

    const finalStatus = targetStatus || status;

    const payload = {
      title: title.trim(),
      slug: slug.trim(),
      shortDescription: shortDescription.trim(),
      description,
      badge,
      badgeColor,
      category,
      difficulty,
      duration: `${stages.length} Stages`,
      downloadUrl,
      downloadLabel,
      isDownloadFile,
      status: finalStatus,
      seoTitle,
      seoDescription,
      stages: stages.map((s, idx) => ({
        stageNumber: idx + 1,
        title: s.title,
        description: s.description,
        skills: JSON.stringify(s.skills),
        sortOrder: idx + 1,
      })),
    };

    try {
      const url = isEdit ? `/api/admin/roadmaps/${initialData?.id}` : '/api/admin/roadmaps';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to save roadmap');
      }

      router.push('/admin/roadmaps');
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred while saving roadmap');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/roadmaps"
            className="text-xs font-bold text-[var(--slate)] hover:text-[var(--ink)] inline-flex items-center gap-1 font-mono"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Roadmaps
          </Link>
          <span className="text-[var(--hairline)]">/</span>
          <span className="text-xs font-bold text-[var(--ink)] font-mono">
            {isEdit ? 'Edit Roadmap' : 'New Roadmap'}
          </span>
          <span
            className={`px-2.5 py-0.5 text-[10px] font-mono font-bold rounded-pill uppercase tracking-wider ${
              status === 'published'
                ? 'bg-[var(--mint)] text-[var(--evergreen)] border border-[var(--evergreen)]/20'
                : 'bg-amber-100 text-amber-900 border border-amber-200'
            }`}
          >
            {status}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleSubmit('draft')}
            disabled={saving}
            className="px-4 py-2 text-xs font-bold text-[var(--ink)] bg-[var(--paper)] border border-[var(--hairline)] rounded-control hover:bg-[var(--daylight)] transition-colors shadow-xs"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => handleSubmit('published')}
            disabled={saving}
            className="btn-evergreen px-5 py-2 text-xs font-bold inline-flex items-center gap-2 shadow-xs hover:shadow-md transition-all"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isEdit ? 'Update & Publish' : 'Publish Roadmap'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-control">
          {errorMsg}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Details & Stage Progression Editor */}
        <div className="lg:col-span-8 space-y-8">
          {/* Card 1: Core Roadmap Information */}
          <div className="card-tactile p-6 bg-[var(--paper)] space-y-5">
            <h2 className="font-display font-bold text-base text-[var(--ink)] border-b border-[var(--hairline)] pb-2">
              Roadmap Overview
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                  Roadmap Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Python for AI Development"
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control focus:border-[var(--evergreen)] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                  URL Slug *
                </label>
                <div className="flex items-center">
                  <span className="px-3 py-2.5 text-xs bg-[var(--daylight)] border border-r-0 border-[var(--hairline)] rounded-l-control text-[var(--slate)] font-mono">
                    /courses#
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="python-for-ai-development"
                    className="flex-1 px-3.5 py-2.5 text-xs bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-r-control focus:border-[var(--evergreen)] outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                  Summary
                </label>
                <textarea
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  rows={2}
                  placeholder="A clear 1-2 sentence overview explaining who this roadmap is for and what capabilities it develops..."
                  className="w-full px-3.5 py-2.5 text-xs bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control focus:border-[var(--evergreen)] outline-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                  Extended Narrative &amp; Method
                </label>
                <TipTapEditor
                  contentHtml={description}
                  onChange={setDescription}
                  placeholder="Write background methodology, prerequisites, or learning strategies for this roadmap..."
                />
              </div>
            </div>
          </div>

          {/* Card 2: Sequential Stage Editor */}
          <div className="card-tactile p-6 bg-[var(--paper)] space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-3">
              <div>
                <h2 className="font-display font-bold text-base text-[var(--ink)]">
                  Roadmap Stages &amp; Competencies
                </h2>
                <p className="text-xs text-[var(--slate)]">
                  Sequential progression milestones. Each stage contains focused competencies and topics.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddStage}
                className="btn-secondary px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Stage</span>
              </button>
            </div>

            <div className="space-y-6">
              {stages.map((stg, sIdx) => (
                <div
                  key={sIdx}
                  className="p-5 bg-[var(--paper-warm)] rounded-panel border border-[var(--hairline)] space-y-4"
                >
                  {/* Stage Top Bar */}
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] pb-3">
                    <div className="flex items-center gap-2 flex-1">
                      <span
                        className="w-7 h-7 rounded-full text-white text-xs font-mono font-bold flex items-center justify-center shrink-0 shadow-xs"
                        style={{ backgroundColor: badgeColor }}
                      >
                        {sIdx + 1}
                      </span>
                      <input
                        type="text"
                        value={stg.title}
                        onChange={(e) => handleUpdateStage(sIdx, 'title', e.target.value)}
                        placeholder="Stage title (e.g. Core Syntax & OOP Systems)..."
                        className="flex-1 px-3 py-1.5 text-sm font-bold bg-[var(--paper)] border border-[var(--hairline)] rounded-control focus:border-[var(--evergreen)] outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveStage(sIdx, 'up')}
                        disabled={sIdx === 0}
                        className="p-1 text-[var(--slate)] hover:text-[var(--ink)] disabled:opacity-20"
                        title="Move Stage Up"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveStage(sIdx, 'down')}
                        disabled={sIdx === stages.length - 1}
                        className="p-1 text-[var(--slate)] hover:text-[var(--ink)] disabled:opacity-20"
                        title="Move Stage Down"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveStage(sIdx)}
                        className="p-1 text-[var(--danger)] hover:bg-rose-50 rounded"
                        title="Remove Stage"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Stage Description */}
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                      Stage Focus &amp; Narrative
                    </label>
                    <textarea
                      value={stg.description}
                      onChange={(e) => handleUpdateStage(sIdx, 'description', e.target.value)}
                      rows={2}
                      placeholder="Detailed explanation of what the learner will build and understand at this stage..."
                      className="w-full px-3 py-2 text-xs bg-[var(--paper)] border border-[var(--hairline)] rounded-control focus:border-[var(--evergreen)] outline-none leading-relaxed"
                    />
                  </div>

                  {/* Competencies Checklist */}
                  <div className="space-y-2 pt-2 border-t border-[var(--hairline)]">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--slate)] block">
                      Core Competencies &amp; Tools ({stg.skills.length}):
                    </span>

                    <div className="flex flex-wrap gap-1.5">
                      {stg.skills.map((sk, skIdx) => (
                        <span
                          key={skIdx}
                          className="px-2.5 py-1 text-xs bg-[var(--paper)] border border-[var(--hairline)] rounded-full text-[var(--ink)] inline-flex items-center gap-1.5"
                        >
                          <span>✓ {sk}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(sIdx, skIdx)}
                            className="text-[var(--slate)] hover:text-[var(--danger)]"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-1 max-w-sm">
                      <input
                        type="text"
                        value={newSkillText[sIdx] || ''}
                        onChange={(e) =>
                          setNewSkillText({ ...newSkillText, [sIdx]: e.target.value })
                        }
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill(sIdx))}
                        placeholder="e.g. Type Hints, Pandas MultiIndex..."
                        className="flex-1 px-3 py-1.5 text-xs bg-[var(--paper)] border border-[var(--hairline)] rounded-control outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSkill(sIdx)}
                        className="btn-secondary px-3 py-1.5 text-xs font-bold"
                      >
                        Add Skill
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Taxonomy, Visual Badging, Download Asset */}
        <div className="lg:col-span-4 space-y-6">
          {/* Status & Publication */}
          <div className="card-tactile p-6 bg-[var(--paper)] space-y-4">
            <h3 className="font-display font-bold text-sm text-[var(--ink)] border-b border-[var(--hairline)] pb-2">
              Publication Status
            </h3>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                Roadmap Visibility
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control outline-none"
              >
                <option value="published">Published (Visible on Courses Page)</option>
                <option value="draft">Draft (Hidden from Public)</option>
              </select>
            </div>
          </div>

          {/* Badge & Color Picker */}
          <div className="card-tactile p-6 bg-[var(--paper)] space-y-4">
            <h3 className="font-display font-bold text-sm text-[var(--ink)] border-b border-[var(--hairline)] pb-2">
              Badge &amp; Accent
            </h3>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                Badge Label
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="e.g. Technical Path, Database & Analytics"
                className="w-full px-3 py-2 text-xs bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                Badge Accent Color
              </label>
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="w-6 h-6 rounded-full border border-[var(--hairline)] shrink-0 shadow-xs"
                  style={{ backgroundColor: badgeColor }}
                />
                <input
                  type="text"
                  value={badgeColor}
                  onChange={(e) => setBadgeColor(e.target.value)}
                  placeholder="#245C4B"
                  className="flex-1 px-3 py-1.5 text-xs bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control font-mono uppercase outline-none"
                />
              </div>

              {/* Swatches */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {PRESET_COLORS.map((col) => (
                  <button
                    key={col.hex}
                    type="button"
                    onClick={() => setBadgeColor(col.hex)}
                    className="w-6 h-6 rounded-full border border-black/10 transition-transform hover:scale-110 flex items-center justify-center cursor-pointer"
                    style={{ backgroundColor: col.hex }}
                    title={col.name}
                  >
                    {badgeColor.toLowerCase() === col.hex.toLowerCase() && (
                      <Check className="w-3.5 h-3.5 text-white" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. AI & Machine Learning"
                className="w-full px-3 py-2 text-xs bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control outline-none"
              >
                <option value="All Levels">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          {/* Downloadable Roadmap Asset */}
          <div className="card-tactile p-6 bg-[var(--paper)] space-y-4">
            <h3 className="font-display font-bold text-sm text-[var(--ink)] border-b border-[var(--hairline)] pb-2">
              Companion Resource Download
            </h3>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                Button Label
              </label>
              <input
                type="text"
                value={downloadLabel}
                onChange={(e) => setDownloadLabel(e.target.value)}
                placeholder="Open Complete Roadmap Infographic"
                className="w-full px-3 py-2 text-xs bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                Asset URL (File or Link)
              </label>
              <input
                type="text"
                value={downloadUrl}
                onChange={(e) => setDownloadUrl(e.target.value)}
                placeholder="/uploads/python_roadmap.png"
                className="w-full px-3 py-2 text-xs bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control outline-none font-mono"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="isDownloadFile"
                checked={isDownloadFile}
                onChange={(e) => setIsDownloadFile(e.target.checked)}
                className="w-4 h-4 accent-[var(--evergreen)]"
              />
              <label htmlFor="isDownloadFile" className="text-xs text-[var(--slate)] font-medium cursor-pointer">
                Direct file download (PDF/ZIP)
              </label>
            </div>
          </div>

          {/* SEO Metadata */}
          <div className="card-tactile p-6 bg-[var(--paper)] space-y-4">
            <h3 className="font-display font-bold text-sm text-[var(--ink)] border-b border-[var(--hairline)] pb-2">
              SEO Metadata
            </h3>

            <div>
              <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                SEO Title
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder={title || 'Roadmap Title'}
                className="w-full px-3 py-1.5 text-xs bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--slate)] mb-1">
                SEO Description
              </label>
              <textarea
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                rows={2}
                placeholder={shortDescription || 'Search engine summary...'}
                className="w-full px-3 py-1.5 text-xs bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control outline-none leading-relaxed"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
