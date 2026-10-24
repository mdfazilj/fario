'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Compass,
  Plus,
  Search,
  Edit,
  Trash2,
  ExternalLink,
  Layers,
  AlertCircle,
  Loader2,
  FileDown,
} from 'lucide-react';

interface RoadmapStage {
  id: string;
  stageNumber: number;
  title: string;
  skills: string;
}

interface Roadmap {
  id: string;
  title: string;
  slug: string;
  badge: string;
  badgeColor: string;
  category: string;
  difficulty: string;
  shortDescription: string;
  downloadUrl?: string;
  status: string;
  stages: RoadmapStage[];
  publishedAt?: string;
  updatedAt: string;
}

export default function AdminRoadmapsPage() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchRoadmaps = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/roadmaps');
      const data = await res.json();
      if (data.roadmaps) {
        setRoadmaps(data.roadmaps);
      }
    } catch (e) {
      console.error('Failed to load roadmaps', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmaps();
  }, []);

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/roadmaps/${deletingId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setRoadmaps(roadmaps.filter((r) => r.id !== deletingId));
        setDeletingId(null);
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to delete roadmap');
      }
    } catch (e) {
      alert('Network error while deleting roadmap');
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = roadmaps.filter((r) => {
    const matchesSearch =
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.slug.toLowerCase().includes(search.toLowerCase()) ||
      (r.category && r.category.toLowerCase().includes(search.toLowerCase())) ||
      (r.badge && r.badge.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus =
      statusFilter === 'all' ? true : r.status.toLowerCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-md bg-[var(--mint)] text-[var(--evergreen)]">
              <Compass className="w-5 h-5" />
            </span>
            <h1 className="font-display font-bold text-2xl text-[var(--ink)]">
              Learning Roadmaps Management
            </h1>
          </div>
          <p className="text-xs text-[var(--slate)] mt-1">
            Manage structured milestone pathways, competency stages, and infographic download guides.
          </p>
        </div>

        <Link
          href="/admin/roadmaps/new"
          className="btn-evergreen px-4 py-2.5 text-xs font-bold inline-flex items-center gap-2 shadow-xs hover:shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Create Roadmap</span>
        </Link>
      </div>

      {/* Search and Status Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--slate)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, badge, or category..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-[var(--paper)] border border-[var(--hairline)] rounded-control focus:border-[var(--evergreen)] outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 font-mono text-xs">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-control font-semibold transition-colors ${
              statusFilter === 'all'
                ? 'bg-[var(--ink)] text-white'
                : 'bg-[var(--paper)] border border-[var(--hairline)] text-[var(--slate)] hover:text-[var(--ink)]'
            }`}
          >
            All ({roadmaps.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('published')}
            className={`px-3 py-1.5 rounded-control font-semibold transition-colors ${
              statusFilter === 'published'
                ? 'bg-[var(--evergreen)] text-white'
                : 'bg-[var(--paper)] border border-[var(--hairline)] text-[var(--slate)] hover:text-[var(--ink)]'
            }`}
          >
            Published ({roadmaps.filter((r) => r.status === 'published').length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('draft')}
            className={`px-3 py-1.5 rounded-control font-semibold transition-colors ${
              statusFilter === 'draft'
                ? 'bg-amber-600 text-white'
                : 'bg-[var(--paper)] border border-[var(--hairline)] text-[var(--slate)] hover:text-[var(--ink)]'
            }`}
          >
            Drafts ({roadmaps.filter((r) => r.status === 'draft').length})
          </button>
        </div>
      </div>

      {/* Roadmaps List */}
      {loading ? (
        <div className="p-12 text-center text-xs text-[var(--slate)] font-mono flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--evergreen)]" />
          <span>Loading roadmaps...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-tactile p-12 text-center space-y-3 bg-[var(--paper)]">
          <Compass className="w-10 h-10 text-[var(--slate)] mx-auto opacity-40" />
          <h3 className="font-display font-bold text-base text-[var(--ink)]">No roadmaps found</h3>
          <p className="text-xs text-[var(--slate)] max-w-sm mx-auto">
            {search || statusFilter !== 'all'
              ? 'Try adjusting your search criteria or filter options.'
              : 'Create your first milestone roadmap to display on the public Courses platform.'}
          </p>
          <Link
            href="/admin/roadmaps/new"
            className="btn-evergreen px-4 py-2 text-xs font-bold inline-block mt-2"
          >
            + Create First Roadmap
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((roadmap) => {
            const isPublished = roadmap.status === 'published';

            return (
              <div
                key={roadmap.id}
                className="card-tactile p-6 bg-[var(--paper)] flex flex-col justify-between space-y-4 border-t-4"
                style={{ borderTopColor: roadmap.badgeColor || '#245C4B' }}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-pill text-white"
                      style={{ backgroundColor: roadmap.badgeColor || '#245C4B' }}
                    >
                      {roadmap.badge || 'Technical Path'}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        isPublished
                          ? 'bg-[var(--mint)] text-[var(--evergreen)] border border-[var(--evergreen)]/20'
                          : 'bg-amber-100 text-amber-900 border border-amber-200'
                      }`}
                    >
                      {roadmap.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-lg text-[var(--ink)] leading-snug">
                      {roadmap.title}
                    </h3>
                    <p className="text-xs text-[var(--slate)] font-mono mt-0.5">/{roadmap.slug}</p>
                    <p className="text-xs text-[var(--slate)] line-clamp-2 mt-2 leading-relaxed">
                      {roadmap.shortDescription}
                    </p>
                  </div>

                  {/* Roadmap stats pill */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--hairline)] text-center text-[10px] font-mono">
                    <div className="p-1.5 bg-[var(--daylight)] rounded-control">
                      <span className="text-[var(--slate)] block">Stages</span>
                      <span className="font-bold text-[var(--ink)]">{roadmap.stages?.length || 0} Stages</span>
                    </div>
                    <div className="p-1.5 bg-[var(--daylight)] rounded-control">
                      <span className="text-[var(--slate)] block">Category</span>
                      <span className="font-bold text-[var(--ink)] truncate block">{roadmap.category || 'General'}</span>
                    </div>
                  </div>
                </div>

                {/* Card actions */}
                <div className="pt-3 border-t border-[var(--hairline)] flex items-center justify-between text-xs">
                  <Link
                    href={`/courses#roadmaps`}
                    target="_blank"
                    className="font-mono text-[11px] text-[var(--slate)] hover:text-[var(--evergreen)] inline-flex items-center gap-1"
                  >
                    <span>View Public</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDeletingId(roadmap.id)}
                      className="p-1.5 text-[var(--danger)] hover:bg-rose-50 rounded-control transition-colors"
                      title="Delete Roadmap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <Link
                      href={`/admin/roadmaps/edit/${roadmap.id}`}
                      className="btn-evergreen px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Edit className="w-3 h-3" />
                      <span>Edit</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 max-w-sm w-full space-y-4 shadow-card animate-in fade-in duration-200">
            <div className="flex items-center gap-3 text-[var(--danger)]">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <h4 className="font-display font-bold text-base text-[var(--ink)]">Delete Roadmap?</h4>
            </div>
            <p className="text-xs text-[var(--slate)] leading-relaxed">
              Are you sure you want to delete this roadmap? All ordered stages and competency descriptions will also be permanently deleted.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                disabled={isDeleting}
                className="px-3 py-1.5 text-xs font-semibold rounded-control text-[var(--slate)] hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-3 py-1.5 text-xs font-bold rounded-control bg-[var(--danger)] text-white hover:opacity-90 inline-flex items-center gap-1.5"
              >
                {isDeleting && <Loader2 className="w-3 h-3 animate-spin" />}
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
