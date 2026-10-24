'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Upload,
  Image as ImageIcon,
  Link as LinkIcon,
  X,
  Loader2,
  Check,
  Search,
  FileText,
  AlertCircle,
} from 'lucide-react';

export interface SelectedMediaItem {
  url: string;
  altText?: string;
  caption?: string;
  filename?: string;
}

interface MediaItemRecord {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  altText?: string;
  caption?: string;
  createdAt: string;
}

interface MediaUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (media: SelectedMediaItem) => void;
  title?: string;
  allowedTypes?: 'images' | 'all';
}

export default function MediaUploadModal({
  isOpen,
  onClose,
  onSelect,
  title = 'Insert Media or Resource',
  allowedTypes = 'images',
}: MediaUploadModalProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'library' | 'url'>('upload');

  // Upload Tab State
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string>('');
  const [altText, setAltText] = useState<string>('');
  const [caption, setCaption] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Library Tab State
  const [libraryItems, setLibraryItems] = useState<MediaItemRecord[]>([]);
  const [libraryLoading, setLibraryLoading] = useState<boolean>(false);
  const [librarySearch, setLibrarySearch] = useState<string>('');
  const [selectedLibraryItem, setSelectedLibraryItem] = useState<MediaItemRecord | null>(null);

  // URL Tab State
  const [customUrl, setCustomUrl] = useState<string>('');
  const [urlAltText, setUrlAltText] = useState<string>('');
  const [urlCaption, setUrlCaption] = useState<string>('');

  // Fetch media library when opening modal
  useEffect(() => {
    if (isOpen) {
      fetchLibrary();
    }
  }, [isOpen]);

  const fetchLibrary = async () => {
    setLibraryLoading(true);
    try {
      const res = await fetch('/api/admin/media');
      const data = await res.json();
      if (data.mediaList) {
        setLibraryItems(data.mediaList);
      }
    } catch (e) {
      console.error('Failed to load media library', e);
    } finally {
      setLibraryLoading(false);
    }
  };

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    // Size check: 20MB limit
    if (file.size > 20 * 1024 * 1024) {
      setUploadError('File size exceeds the 20MB limit.');
      return;
    }

    setUploadFile(file);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setUploadPreview('');
    }
  };

  const handleUploadAndInsert = async () => {
    if (!uploadFile) {
      setUploadError('Please select a file to upload.');
      return;
    }

    setIsUploading(true);
    setUploadError('');

    try {
      const formData = new FormData();
      formData.append('file', uploadFile);

      const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'File upload failed');
      }

      const uploadedUrl = data.url;
      onSelect({
        url: uploadedUrl,
        altText: altText.trim(),
        caption: caption.trim(),
        filename: uploadFile.name,
      });

      onClose();
    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload media file.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleInsertFromLibrary = () => {
    if (!selectedLibraryItem) return;
    onSelect({
      url: selectedLibraryItem.url,
      altText: altText.trim() || selectedLibraryItem.filename,
      caption: caption.trim(),
      filename: selectedLibraryItem.filename,
    });
    onClose();
  };

  const handleInsertFromUrl = () => {
    if (!customUrl.trim()) return;
    onSelect({
      url: customUrl.trim(),
      altText: urlAltText.trim(),
      caption: urlCaption.trim(),
    });
    onClose();
  };

  const filteredLibrary = libraryItems.filter((item) => {
    const matchesSearch = item.filename.toLowerCase().includes(librarySearch.toLowerCase());
    if (allowedTypes === 'images') {
      return matchesSearch && (item.mimeType.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg)$/i.test(item.url));
    }
    return matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-[var(--paper)] rounded-panel border-2 border-[var(--hairline)] max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-4 border-b border-[var(--hairline)] bg-[var(--paper-warm)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-[var(--mint)] text-[var(--evergreen)]">
              <ImageIcon className="w-4 h-4" />
            </span>
            <h3 className="font-display font-bold text-sm text-[var(--ink)]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--slate)] hover:text-[var(--ink)] p-1 rounded hover:bg-black/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 p-2 border-b border-[var(--hairline)] bg-[var(--daylight)] text-xs font-mono font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`px-3 py-1.5 rounded-control transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'upload'
                ? 'bg-[var(--ink)] text-white shadow-xs'
                : 'text-[var(--slate)] hover:text-[var(--ink)]'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload from Device</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className={`px-3 py-1.5 rounded-control transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'library'
                ? 'bg-[var(--ink)] text-white shadow-xs'
                : 'text-[var(--slate)] hover:text-[var(--ink)]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Media Library ({libraryItems.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`px-3 py-1.5 rounded-control transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'url'
                ? 'bg-[var(--ink)] text-white shadow-xs'
                : 'text-[var(--slate)] hover:text-[var(--ink)]'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>Direct Web URL</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* TAB 1: UPLOAD FROM DEVICE */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                accept={allowedTypes === 'images' ? 'image/*' : '*/*'}
                className="hidden"
              />

              {!uploadFile ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[var(--hairline)] hover:border-[var(--evergreen)] rounded-panel p-8 text-center cursor-pointer bg-[var(--daylight)]/40 transition-colors space-y-2 group"
                >
                  <Upload className="w-8 h-8 text-[var(--slate)] group-hover:text-[var(--evergreen)] mx-auto transition-colors" />
                  <p className="font-display font-bold text-xs text-[var(--ink)]">
                    Click to browse or drag &amp; drop file here
                  </p>
                  <p className="text-[11px] font-mono text-[var(--slate)]">
                    PNG, JPG, WebP, SVG, GIF or PDF up to 20MB
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-[var(--paper-warm)] rounded-panel border border-[var(--hairline)] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FileText className="w-4 h-4 text-[var(--evergreen)] shrink-0" />
                      <span className="font-mono text-xs font-bold text-[var(--ink)] truncate">
                        {uploadFile.name}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--slate)]">
                        ({(uploadFile.size / 1024).toFixed(0)} KB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadFile(null);
                        setUploadPreview('');
                      }}
                      className="text-rose-500 hover:text-rose-700 text-xs font-mono font-bold cursor-pointer"
                    >
                      Change
                    </button>
                  </div>

                  {uploadPreview && (
                    <div className="w-full h-44 rounded-control overflow-hidden bg-[var(--daylight)] border border-[var(--hairline)] flex items-center justify-center">
                      <img
                        src={uploadPreview}
                        alt="Preview"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold uppercase text-[var(--slate)] block">
                        Alt Text (Accessibility)
                      </label>
                      <input
                        type="text"
                        value={altText}
                        onChange={(e) => setAltText(e.target.value)}
                        placeholder="Descriptive text for screen readers..."
                        className="w-full p-2 bg-[var(--paper)] border border-[var(--hairline)] rounded-control text-xs outline-none focus:border-[var(--evergreen)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold uppercase text-[var(--slate)] block">
                        Optional Caption
                      </label>
                      <input
                        type="text"
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        placeholder="Caption displayed under image..."
                        className="w-full p-2 bg-[var(--paper)] border border-[var(--hairline)] rounded-control text-xs outline-none focus:border-[var(--evergreen)]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {uploadError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-control flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MEDIA LIBRARY */}
          {activeTab === 'library' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--slate)]" />
                <input
                  type="text"
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
                  placeholder="Filter media library by filename..."
                  className="w-full pl-9 pr-4 py-2 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control outline-none focus:border-[var(--evergreen)]"
                />
              </div>

              {libraryLoading ? (
                <div className="p-8 text-center text-xs font-mono text-[var(--slate)] flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[var(--evergreen)]" />
                  <span>Loading library media...</span>
                </div>
              ) : filteredLibrary.length === 0 ? (
                <div className="p-8 text-center text-xs font-mono text-[var(--slate)] bg-[var(--daylight)]/30 rounded-control">
                  No uploaded media files matching your search.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-64 overflow-y-auto p-1">
                  {filteredLibrary.map((item) => {
                    const isSelected = selectedLibraryItem?.id === item.id;
                    const isImage =
                      item.mimeType.startsWith('image/') ||
                      /\.(png|jpe?g|webp|gif|svg)$/i.test(item.url);

                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedLibraryItem(item)}
                        className={`rounded-control border overflow-hidden cursor-pointer relative group transition-all text-left ${
                          isSelected
                            ? 'border-[var(--evergreen)] ring-2 ring-[var(--mint)]'
                            : 'border-[var(--hairline)] hover:border-gray-400'
                        }`}
                      >
                        <div className="w-full h-24 bg-[var(--daylight)] overflow-hidden flex items-center justify-center">
                          {isImage ? (
                            <img
                              src={item.url}
                              alt={item.filename}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FileText className="w-8 h-8 text-[var(--slate)]" />
                          )}
                        </div>
                        <div className="p-1.5 bg-[var(--paper)] text-[10px] font-mono truncate">
                          {item.filename}
                        </div>
                        {isSelected && (
                          <span className="absolute top-1.5 right-1.5 p-1 rounded-full bg-[var(--evergreen)] text-white">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {selectedLibraryItem && (
                <div className="p-3 bg-[var(--daylight)]/40 rounded-control border border-[var(--hairline)] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-[10px] font-mono font-bold uppercase text-[var(--slate)] block mb-1">
                      Alt Text
                    </label>
                    <input
                      type="text"
                      value={altText}
                      onChange={(e) => setAltText(e.target.value)}
                      placeholder={selectedLibraryItem.filename}
                      className="w-full p-1.5 bg-[var(--paper)] border border-[var(--hairline)] rounded text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono font-bold uppercase text-[var(--slate)] block mb-1">
                      Caption
                    </label>
                    <input
                      type="text"
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Optional caption..."
                      className="w-full p-1.5 bg-[var(--paper)] border border-[var(--hairline)] rounded text-xs outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: DIRECT WEB URL */}
          {activeTab === 'url' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                  Media Web URL <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/... or /uploads/..."
                  className="w-full p-2.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-mono text-xs outline-none focus:border-[var(--evergreen)]"
                />
              </div>

              {customUrl && (
                <div className="w-full h-36 rounded-control overflow-hidden bg-[var(--daylight)] border border-[var(--hairline)] flex items-center justify-center">
                  <img
                    src={customUrl}
                    alt="Preview"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase text-[var(--slate)] block">
                    Alt Text
                  </label>
                  <input
                    type="text"
                    value={urlAltText}
                    onChange={(e) => setUrlAltText(e.target.value)}
                    placeholder="Descriptive alt text..."
                    className="w-full p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control text-xs outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase text-[var(--slate)] block">
                    Caption
                  </label>
                  <input
                    type="text"
                    value={urlCaption}
                    onChange={(e) => setUrlCaption(e.target.value)}
                    placeholder="Optional caption..."
                    className="w-full p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control text-xs outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 border-t border-[var(--hairline)] bg-[var(--paper-warm)] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-semibold rounded-control text-[var(--slate)] hover:bg-black/5 cursor-pointer"
          >
            Cancel
          </button>

          {activeTab === 'upload' && (
            <button
              type="button"
              onClick={handleUploadAndInsert}
              disabled={isUploading || !uploadFile}
              className="btn-evergreen px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isUploading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isUploading ? 'Uploading...' : 'Upload & Insert'}</span>
            </button>
          )}

          {activeTab === 'library' && (
            <button
              type="button"
              onClick={handleInsertFromLibrary}
              disabled={!selectedLibraryItem}
              className="btn-evergreen px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Use Selected File</span>
            </button>
          )}

          {activeTab === 'url' && (
            <button
              type="button"
              onClick={handleInsertFromUrl}
              disabled={!customUrl.trim()}
              className="btn-evergreen px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Insert from URL</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
