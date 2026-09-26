'use client';

import React, { useState, useRef } from 'react';
import { Upload, Trash2, ArrowLeft, ArrowRight, Image as ImageIcon, Plus, Loader2, Star } from 'lucide-react';

interface PreviewImagesManagerProps {
  images: string[];
  onChange: (images: string[]) => void;
  onSetAsCover?: (url: string) => void;
  coverUrl?: string;
}

export default function PreviewImagesManager({
  images = [],
  onChange,
  onSetAsCover,
  coverUrl,
}: PreviewImagesManagerProps) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlField, setShowUrlField] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleMultipleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const newUrls: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append('file', files[i]);

        const res = await fetch('/api/admin/media/upload', {
          method: 'POST',
          body: formData,
        });

        const data = await res.json();
        if (res.ok && data.url) {
          newUrls.push(data.url);
        }
      }

      if (newUrls.length > 0) {
        const updated = [...images, ...newUrls];
        onChange(updated);
        // Automatically set first uploaded image as cover if cover is empty
        if (onSetAsCover && !coverUrl && newUrls[0]) {
          onSetAsCover(newUrls[0]);
        }
      }
    } catch (err: any) {
      alert(err.message || 'Failed to upload preview images');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddUrl = () => {
    if (!urlInput.trim()) return;
    const updated = [...images, urlInput.trim()];
    onChange(updated);
    setUrlInput('');
    setShowUrlField(false);
  };

  const handleRemove = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleMove = (index: number, direction: 'left' | 'right') => {
    const targetIdx = direction === 'left' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= images.length) return;

    const updated = [...images];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;

    onChange(updated);
  };

  return (
    <div className="space-y-3 p-4 bg-[var(--daylight)] border border-[var(--hairline)] rounded-panel">
      <div className="flex items-center justify-between">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-[var(--lagoon)]" />
            <span>Product Preview Gallery Images</span>
          </label>
          <p className="text-[11px] text-[var(--slate)]">
            Upload multiple screenshots or mockup images. Arrange order manually (Amazon-style gallery).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowUrlField(!showUrlField)}
            className="text-xs font-bold text-[var(--lagoon)] hover:underline"
          >
            {showUrlField ? 'Cancel' : '+ Add URL'}
          </button>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        multiple
        accept="image/*"
        onChange={handleMultipleUpload}
        className="hidden"
      />

      {showUrlField && (
        <div className="flex gap-2 p-2 bg-[var(--paper)] border border-[var(--hairline)] rounded-control">
          <input
            type="text"
            placeholder="Paste image URL (https://...)"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="flex-1 text-xs p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control"
          />
          <button
            type="button"
            onClick={handleAddUrl}
            className="px-3 py-1.5 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95"
          >
            Add Image
          </button>
        </div>
      )}

      {/* Upload Drop Zone Button */}
      <div
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={`p-4 border-2 border-dashed border-[var(--hairline)] rounded-control bg-[var(--paper)] hover:bg-black/5 cursor-pointer text-center space-y-1.5 transition-colors ${uploading ? 'opacity-60 cursor-wait' : ''
          }`}
      >
        {uploading ? (
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-[var(--lagoon)]">
            <Loader2 className="w-4 h-4 animate-spin" />
            Uploading preview images...
          </div>
        ) : (
          <div className="space-y-1">
            <Upload className="w-5 h-5 text-[var(--slate)] mx-auto" />
            <p className="text-xs font-bold text-[var(--ink)]">
              Click to select & upload multiple preview images
            </p>
            <p className="text-[10px] text-[var(--slate)]">
              Supports PNG, JPG, WEBP formats. You can reorder or arrange thumbnails below.
            </p>
          </div>
        )}
      </div>

      {/* Preview Thumbnails List with Reordering Controls */}
      {images.length > 0 && (
        <div className="space-y-2 pt-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--slate)] block">
            Uploaded Preview Gallery ({images.length} images) — Use arrows to reorder:
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {images.map((url, idx) => {
              const isCover = coverUrl === url;
              return (
                <div
                  key={idx}
                  className={`relative group bg-[var(--paper)] border rounded-control p-2 space-y-2 shadow-xs transition-all ${isCover ? 'border-[var(--lagoon)] ring-2 ring-[var(--mint)]' : 'border-[var(--hairline)]'
                    }`}
                >
                  <div className="relative w-full h-24 rounded overflow-hidden bg-black/5">
                    <img
                      src={url}
                      alt={`Preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-1 left-1 px-1.5 py-0.5 text-[9px] font-mono font-bold bg-black/70 text-white rounded">
                      #{idx + 1} {isCover ? '⭐ Cover' : ''}
                    </span>
                  </div>

                  {/* Action Controls: Move Left, Move Right, Set Cover, Delete */}
                  <div className="flex items-center justify-between text-xs gap-1 pt-1 border-t border-[var(--hairline)]">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMove(idx, 'left')}
                        disabled={idx === 0}
                        className="p-1 rounded bg-[var(--daylight)] border border-[var(--hairline)] hover:bg-black/10 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move left in gallery"
                      >
                        <ArrowLeft className="w-3 h-3 text-[var(--ink)]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, 'right')}
                        disabled={idx === images.length - 1}
                        className="p-1 rounded bg-[var(--daylight)] border border-[var(--hairline)] hover:bg-black/10 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move right in gallery"
                      >
                        <ArrowRight className="w-3 h-3 text-[var(--ink)]" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      {onSetAsCover && (
                        <button
                          type="button"
                          onClick={() => onSetAsCover(url)}
                          className={`p-1 rounded border transition-colors ${isCover
                              ? 'bg-[var(--mint)] border-[var(--lagoon)] text-[var(--lagoon)]'
                              : 'bg-[var(--daylight)] border-[var(--hairline)] text-[var(--slate)] hover:text-[var(--ink)]'
                            }`}
                          title="Set as Main Cover Thumbnail"
                        >
                          <Star className="w-3 h-3 fill-current" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemove(idx)}
                        className="p-1 rounded bg-red-50 text-[var(--danger)] hover:bg-red-100"
                        title="Remove preview image"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
