'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import TipTapEditor from '@/components/editor/TipTapEditor';

export default function EditPostPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const postId = params.id;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [contentHtml, setContentHtml] = useState('');
  const [status, setStatus] = useState('draft');
  const [categoryId, setCategoryId] = useState('');
  const [readingMinutes, setReadingMinutes] = useState(3);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [featuredImageId, setFeaturedImageId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [categories, setCategories] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch('/api/admin/categories')
      .then((res) => res.json())
      .then((data) => {
        if (data.categories) setCategories(data.categories);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    async function loadPost() {
      try {
        setLoading(true);
        const res = await fetch(`/api/admin/posts/${postId}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || 'Post not found');
        }

        const post = data.post;
        setTitle(post.title || '');
        setSlug(post.slug || '');
        setExcerpt(post.excerpt || '');
        setContentHtml(post.contentHtml || '');
        setStatus(post.status || 'draft');
        setCategoryId(post.categoryId || '');
        setReadingMinutes(post.readingMinutes || 3);
        setSeoTitle(post.seoTitle || '');
        setSeoDescription(post.seoDescription || '');
        setFeaturedImageId(post.featuredImageId || '');
        
        if (post.scheduledAt) {
          try {
            const dt = new Date(post.scheduledAt);
            setScheduledAt(dt.toISOString().slice(0, 16));
          } catch {
            setScheduledAt('');
          }
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (postId) {
      loadPost();
    }
  }, [postId]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
  };

  const handleSave = async (overrideStatus?: string) => {
    if (!title) {
      alert('Post title is required');
      return;
    }
    setSaving(true);
    const targetStatus = overrideStatus || status;

    try {
      const res = await fetch(`/api/admin/posts/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          slug,
          excerpt,
          contentHtml,
          status: targetStatus,
          categoryId: categoryId || null,
          readingMinutes: parseInt(String(readingMinutes), 10) || 3,
          seoTitle: seoTitle || null,
          seoDescription: seoDescription || null,
          featuredImageId: featuredImageId || null,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update post');

      router.push('/admin/posts');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete post "${title}"? This cannot be undone.`)) return;

    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/posts/${postId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete post');

      router.push('/admin/posts');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] text-xs font-mono text-[var(--slate)]">
        Loading post content...
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4 max-w-xl mx-auto py-12 text-center">
        <h2 className="font-display font-bold text-xl text-[var(--ink)]">Error Loading Post</h2>
        <p className="text-xs text-[var(--danger)]">{error}</p>
        <button
          onClick={() => router.push('/admin/posts')}
          className="px-4 py-2 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control"
        >
          Back to Posts List
        </button>
      </div>
    );
  }

  const displaySeoTitle = seoTitle || title || 'Post Title';
  const displaySeoDesc = seoDescription || excerpt || 'Post description preview for Google search results.';

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/admin/posts')}
            className="text-xs font-bold text-[var(--slate)] hover:text-[var(--ink)]"
          >
            &lt; Back to Posts
          </button>
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[var(--mint)] text-[var(--lagoon)] rounded-pill uppercase tracking-wider">
            {status}
          </span>
          <a
            href={`/updates/${slug}`}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-[var(--slate)] hover:text-[var(--ink)] font-mono"
          >
            Preview Live ↗
          </a>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting || saving}
            className="px-3.5 py-2 text-xs font-bold text-[var(--danger)] hover:bg-red-50 border border-red-200 rounded-control transition-colors"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
          <button
            onClick={() => handleSave('draft')}
            disabled={saving}
            className="px-4 py-2 text-xs font-bold text-[var(--ink)] bg-[var(--paper)] border border-[var(--hairline)] rounded-control"
          >
            Save Draft
          </button>
          <button
            onClick={() => handleSave('published')}
            disabled={saving}
            className="px-5 py-2 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95"
          >
            {saving ? 'Saving...' : 'Update & Publish'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Writing Canvas */}
        <div className="lg:col-span-8 space-y-5">
          <input
            type="text"
            placeholder="Post Title..."
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="w-full text-3xl font-display font-bold text-[var(--ink)] bg-transparent border-b border-[var(--hairline)] pb-2 focus:outline-none focus:border-[var(--lagoon)]"
          />

          <div className="flex items-center gap-2 text-xs text-[var(--slate)] font-mono">
            <span className="font-semibold text-[var(--ink)]">Permalink:</span>
            <span>/updates/</span>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="flex-1 bg-[var(--paper)] px-2.5 py-1 border border-[var(--hairline)] rounded-control font-mono text-xs focus:outline-none focus:ring-1 focus:ring-[var(--lagoon)]"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--slate)]">
              Excerpt / Summary
            </label>
            <textarea
              rows={2}
              placeholder="Short excerpt for essay listings and search result previews..."
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="w-full text-sm p-3 bg-[var(--paper)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--lagoon)]"
            />
          </div>

          {/* TipTap Rich Editor */}
          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--slate)]">
              Article Content (TipTap Editor)
            </label>
            <TipTapEditor contentHtml={contentHtml} onChange={setContentHtml} />
          </div>
        </div>

        {/* Right Column: Advanced Options & SEO */}
        <div className="lg:col-span-4 space-y-6">
          {/* 1. Publishing & Taxonomy */}
          <div className="p-6 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-4">
            <h3 className="font-display font-bold text-sm text-[var(--ink)] border-b border-[var(--hairline)] pb-2">
              Publishing & Categorization
            </h3>

            {/* Status Select */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[var(--slate)]">Post Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full p-2 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-semibold"
              >
                <option value="draft">Draft (Private)</option>
                <option value="scheduled">Scheduled (Auto-publish)</option>
                <option value="published">Published (Live)</option>
              </select>
            </div>

            {/* Schedule Date Time Picker */}
            {status === 'scheduled' && (
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[var(--slate)]">Publish Date & Time</label>
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full p-2 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control"
                />
              </div>
            )}

            {/* Category Select */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[var(--slate)]">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full p-2 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-semibold"
              >
                <option value="">Uncategorised</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Reading Minutes */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[var(--slate)]">Reading Duration (Minutes)</label>
              <input
                type="number"
                min="1"
                max="60"
                value={readingMinutes}
                onChange={(e) => setReadingMinutes(parseInt(e.target.value, 10) || 1)}
                className="w-full p-2 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control"
              />
            </div>

            {/* Featured Image URL */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[var(--slate)]">Featured Cover Image URL</label>
              <input
                type="text"
                placeholder="https://images.unsplash.com/..."
                value={featuredImageId}
                onChange={(e) => setFeaturedImageId(e.target.value)}
                className="w-full p-2 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control"
              />
            </div>
          </div>

          {/* 2. Advanced SEO Customization */}
          <div className="p-6 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-4">
            <h3 className="font-display font-bold text-sm text-[var(--ink)] border-b border-[var(--hairline)] pb-2">
              Advanced SEO & Metadata
            </h3>

            {/* SEO Title */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-[var(--slate)]">SEO Meta Title</label>
                <span className={`text-[10px] font-mono ${seoTitle.length > 60 ? 'text-[var(--danger)] font-bold' : 'text-[var(--slate)]'}`}>
                  {seoTitle.length}/60
                </span>
              </div>
              <input
                type="text"
                placeholder={title || 'Custom SEO title override...'}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="w-full p-2 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control"
              />
            </div>

            {/* SEO Description */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-[var(--slate)]">SEO Meta Description</label>
                <span className={`text-[10px] font-mono ${seoDescription.length > 155 ? 'text-[var(--danger)] font-bold' : 'text-[var(--slate)]'}`}>
                  {seoDescription.length}/155
                </span>
              </div>
              <textarea
                rows={2}
                placeholder={excerpt || 'Custom search engine description snippet...'}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="w-full p-2 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control"
              />
            </div>

            {/* Live Search Result Preview */}
            <div className="space-y-1 pt-2">
              <span className="text-xs font-bold text-[var(--slate)] block">Google Search Preview</span>
              <div className="p-4 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control space-y-1">
                <span className="text-[11px] text-[var(--lagoon)] font-bold block truncate font-mono">
                  fairo.example &gt; updates &gt; {slug || 'your-slug'}
                </span>
                <h4 className="text-sm font-bold text-[#1a0dab] line-clamp-1 hover:underline cursor-pointer">
                  {displaySeoTitle}
                </h4>
                <p className="text-xs text-[var(--slate)] line-clamp-2 leading-relaxed">
                  {displaySeoDesc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
