'use client';

import React, { useState, useRef } from 'react';
import { Upload, X, FileText, Download, Loader2, Check } from 'lucide-react';

interface FileUploadInputProps {
  fileUrl: string;
  fileName: string;
  onChange: (url: string, name: string) => void;
  label?: string;
  acceptedTypes?: string;
}

export default function FileUploadInput({
  fileUrl,
  fileName,
  onChange,
  label = 'Downloadable Asset File (PDF / ZIP / Assets)',
  acceptedTypes = '.pdf,.zip,.rar,.epub,.png,.jpg,.mp3,.json,.docx',
}: FileUploadInputProps) {
  const [uploading, setUploading] = useState(false);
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
      if (!res.ok) throw new Error(data.message || 'Asset file upload failed');

      if (data.url) {
        onChange(data.url, file.name);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to upload asset file');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2 p-4 bg-[var(--daylight)] border border-[var(--hairline)] rounded-panel">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold uppercase tracking-wider text-[var(--slate)] flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-[var(--lagoon)]" />
          <span>{label} *</span>
        </label>
        {fileUrl && (
          <button
            type="button"
            onClick={() => onChange('', '')}
            className="text-[10px] font-bold text-[var(--danger)] hover:underline flex items-center gap-1"
          >
            <X className="w-3 h-3" /> Remove File
          </button>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept={acceptedTypes}
        className="hidden"
      />

      {fileUrl ? (
        <div className="p-3 bg-[var(--paper)] border border-[var(--hairline)] rounded-control flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 overflow-hidden">
            <Check className="w-4 h-4 text-[var(--success)] shrink-0" />
            <div>
              <p className="font-bold text-[var(--ink)] truncate">
                {fileName || 'Downloadable Asset File'}
              </p>
              <p className="text-[10px] text-[var(--slate)] font-mono truncate">
                {fileUrl}
              </p>
            </div>
          </div>
          <a
            href={fileUrl}
            target="_blank"
            download
            rel="noopener noreferrer"
            className="px-2.5 py-1 text-[11px] font-bold text-[var(--lagoon)] bg-[var(--mint)] rounded-pill shrink-0 hover:opacity-95 flex items-center gap-1"
          >
            <Download className="w-3 h-3" /> Test Download
          </a>
        </div>
      ) : (
        <div
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={`p-4 border-2 border-dashed border-[var(--hairline)] rounded-control bg-[var(--paper)] hover:bg-black/5 cursor-pointer text-center space-y-1.5 transition-colors ${
            uploading ? 'opacity-60 cursor-wait' : ''
          }`}
        >
          {uploading ? (
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-[var(--lagoon)]">
              <Loader2 className="w-4 h-4 animate-spin" />
              Uploading downloadable asset file to server...
            </div>
          ) : (
            <>
              <Upload className="w-5 h-5 text-[var(--slate)] mx-auto" />
              <p className="text-xs font-bold text-[var(--ink)]">
                Click to upload downloadable file (PDF, ZIP, EPUB, etc.)
              </p>
              <p className="text-[10px] text-[var(--slate)]">
                Users will get access to this file upon downloading (Free) or checkout (Paid).
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
