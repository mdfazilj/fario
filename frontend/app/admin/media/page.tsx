'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Upload, Loader2, Image as ImageIcon, Copy, Check } from 'lucide-react';

export default function AdminMediaPage() {
  const [mediaList, setMediaList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMedia = async () => {
    try {
      const res = await fetch('/api/admin/media');
      const data = await res.json();
      if (data.mediaList) setMediaList(data.mediaList);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Upload failed');

      await fetchMedia();
    } catch (err: any) {
      alert(err.message || 'Failed to upload image');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCopyUrl = (url: string, id: string) => {
    navigator.clipboard.writeText(window.location.origin + url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        className="hidden"
      />

      <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-[var(--ink)]">
            Media Library
          </h1>
          <p className="text-xs text-[var(--slate)]">Upload images, copy URLs, and manage media assets.</p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="px-4 py-2 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control flex items-center gap-1.5 hover:opacity-95"
        >
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          {uploading ? 'Uploading...' : 'Upload File'}
        </button>
      </div>

      {/* Drag and drop / Upload area */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="p-8 border-2 border-dashed border-[var(--hairline)] rounded-panel bg-[var(--paper)] hover:bg-black/5 cursor-pointer text-center space-y-3 transition-colors"
      >
        <Upload className="w-8 h-8 text-[var(--slate)] mx-auto" />
        <div>
          <p className="text-sm font-semibold text-[var(--ink)]">
            Click here or drag and drop images to upload
          </p>
          <p className="text-xs text-[var(--slate)]">
            Supported formats: PNG, JPG, WebP, SVG. Saved locally to your server.
          </p>
        </div>
      </div>

      {/* Media Grid */}
      <div className="space-y-3">
        <h3 className="font-display font-bold text-base text-[var(--ink)]">
          Uploaded Assets ({mediaList.length})
        </h3>

        {loading ? (
          <div className="p-8 text-center text-xs text-[var(--slate)]">Loading media library...</div>
        ) : mediaList.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--slate)] bg-[var(--paper)] border border-[var(--hairline)] rounded-panel">
            No media files uploaded yet. Click &quot;Upload File&quot; above to get started.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {mediaList.map((item) => (
              <div
                key={item.id}
                className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-3 space-y-2 shadow-sm group"
              >
                <div className="aspect-square rounded-control overflow-hidden bg-black/5 border border-[var(--hairline)] flex items-center justify-center">
                  <img
                    src={item.url}
                    alt={item.filename}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-[var(--ink)] truncate" title={item.filename}>
                    {item.filename}
                  </p>
                  <p className="text-[10px] text-[var(--slate)] font-mono">
                    {(item.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyUrl(item.url, item.id)}
                  className="w-full py-1.5 px-2 text-[11px] font-bold text-[var(--lagoon)] bg-[var(--mint)] rounded-control flex items-center justify-center gap-1 hover:opacity-95"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="w-3 h-3" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" /> Copy URL
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
