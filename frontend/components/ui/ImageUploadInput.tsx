'use client';

import React, { useState, useRef } from 'react';
import { Upload, X, Loader2, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';

interface ImageUploadInputProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

export default function ImageUploadInput({ value, onChange, label = 'Product Thumbnail / Cover Image' }: ImageUploadInputProps) {
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'upload' | 'url'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);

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

      if (data.url) {
        onChange(data.url);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to upload image');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold uppercase tracking-wider text-[var(--slate)]">
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-[10px] font-bold text-[var(--danger)] hover:underline flex items-center gap-1"
          >
            <X className="w-3 h-3" /> Clear Image
          </button>
        )}
      </div>

      {/* Tabs: File Upload vs URL Input */}
      <div className="flex items-center gap-2 border-b border-[var(--hairline)] pb-2 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('upload')}
          className={`px-3 py-1 font-bold rounded-pill flex items-center gap-1.5 transition-colors ${
            activeTab === 'upload'
              ? 'bg-[var(--mint)] text-[var(--lagoon)]'
              : 'text-[var(--slate)] hover:text-[var(--ink)]'
          }`}
        >
          <Upload className="w-3.5 h-3.5" /> Upload File
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('url')}
          className={`px-3 py-1 font-bold rounded-pill flex items-center gap-1.5 transition-colors ${
            activeTab === 'url'
              ? 'bg-[var(--mint)] text-[var(--lagoon)]'
              : 'text-[var(--slate)] hover:text-[var(--ink)]'
          }`}
        >
          <LinkIcon className="w-3.5 h-3.5" /> Paste Image URL
        </button>
      </div>

      {activeTab === 'upload' ? (
        <div className="space-y-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />

          <div
            onClick={() => !uploading && fileInputRef.current?.click()}
            className={`p-4 border-2 border-dashed border-[var(--hairline)] rounded-control bg-[var(--daylight)] hover:bg-black/5 cursor-pointer text-center space-y-2 transition-colors ${
              uploading ? 'opacity-60 cursor-wait' : ''
            }`}
          >
            {uploading ? (
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-[var(--lagoon)]">
                <Loader2 className="w-4 h-4 animate-spin" />
                Uploading image from computer...
              </div>
            ) : (
              <div className="space-y-1">
                <Upload className="w-5 h-5 text-[var(--slate)] mx-auto" />
                <p className="text-xs font-bold text-[var(--ink)]">
                  Click to select an image from your computer
                </p>
                <p className="text-[10px] text-[var(--slate)]">
                  Supports PNG, JPG, WebP, SVG (Saved directly to local media server)
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <input
            type="url"
            placeholder="https://images.unsplash.com/... or image URL"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full text-xs p-2.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--lagoon)] font-mono"
          />

          {/* Preset buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[var(--slate)]">
            <span className="font-semibold text-[10px] uppercase">Presets:</span>
            <button
              type="button"
              onClick={() => onChange('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=crop')}
              className="px-2 py-0.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded hover:bg-black/5 font-medium"
            >
              Book Cover
            </button>
            <button
              type="button"
              onClick={() => onChange('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop')}
              className="px-2 py-0.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded hover:bg-black/5 font-medium"
            >
              Abstract Graphic
            </button>
            <button
              type="button"
              onClick={() => onChange('https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=800&auto=format&fit=crop')}
              className="px-2 py-0.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded hover:bg-black/5 font-medium"
            >
              Minimal Studio
            </button>
            <button
              type="button"
              onClick={() => onChange('https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=800&auto=format&fit=crop')}
              className="px-2 py-0.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded hover:bg-black/5 font-medium"
            >
              Tech Hardware
            </button>
          </div>
        </div>
      )}

      {/* Live Preview Box */}
      {value && (
        <div className="relative mt-2 rounded-control overflow-hidden border border-[var(--hairline)] bg-black/5 aspect-video max-h-40 flex items-center justify-center">
          <img
            src={value}
            alt="Thumbnail preview"
            className="w-full h-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
