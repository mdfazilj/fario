'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  Download,
  Share2,
  Printer,
  CheckCircle2,
  ShieldCheck,
  ArrowLeft,
  ExternalLink,
  Award,
  Loader2,
  FileText,
} from 'lucide-react';

export interface CertificateConfig {
  nameX: number;
  nameY: number;
  nameFontSize: number;
  nameFontColor: string;
  nameFontFamily: string;
  nameAlign?: string;
  dateX: number;
  dateY: number;
  dateFontSize: number;
  dateFontColor: string;
  titleX: number;
  titleY: number;
  titleFontSize: number;
  titleFontColor: string;
  codeX: number;
  codeY: number;
  codeFontSize: number;
  codeFontColor: string;
}

interface CertificateViewerProps {
  certificateCode: string;
  studentName: string;
  courseTitle: string;
  courseSlug: string;
  completionDate: string; // ISO string or formatted date
  templateUrl: string;
  config: CertificateConfig;
}

export default function CertificateViewer({
  certificateCode,
  studentName,
  courseTitle,
  courseSlug,
  completionDate,
  templateUrl,
  config,
}: CertificateViewerProps) {
  const certRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Format date readable: e.g. "24 October 2026"
  const formattedDate = (() => {
    try {
      const d = new Date(completionDate);
      if (isNaN(d.getTime())) return completionDate;
      return d.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return completionDate;
    }
  })();

  const verifyUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/verify/${certificateCode}`
    : `/verify/${certificateCode}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDownloadPDF = async () => {
    if (!certRef.current || downloading) return;
    setDownloading(true);

    try {
      // Dynamic imports for html2canvas and jspdf to avoid SSR issues
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const canvas = await html2canvas(certRef.current, {
        scale: 3, // High-resolution rendering
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#FCFCF9',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.98);

      // A4 landscape dimensions in mm: 297 x 210
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`FAIRO_Certificate_${certificateCode}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
      alert('Unable to generate PDF directly. Please use the Print option or download as image.');
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadPNG = async () => {
    if (!certRef.current || downloading) return;
    setDownloading(true);

    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(certRef.current, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#FCFCF9',
      });

      const link = document.createElement('a');
      link.download = `FAIRO_Certificate_${certificateCode}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Error downloading image:', err);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header and Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-5">
        <div className="space-y-1">
          <Link
            href={`/courses/${courseSlug}`}
            className="text-xs font-mono font-bold text-[var(--evergreen)] inline-flex items-center gap-1.5 hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Course Overview</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-[var(--mint)] text-[var(--evergreen)]">
              <Award className="w-5 h-5" />
            </span>
            <h1 className="font-display font-extrabold text-2xl text-[var(--ink)]">
              Verified Certificate of Completion
            </h1>
          </div>
          <p className="text-xs text-[var(--slate)] font-mono">
            Issued to <strong className="text-[var(--ink)]">{studentName}</strong> • Identifier:{' '}
            <span className="text-[var(--evergreen)] font-bold">{certificateCode}</span>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="btn-evergreen px-4 py-2 text-xs font-bold shadow-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPNG}
            disabled={downloading}
            className="px-3 py-2 text-xs font-bold rounded-control bg-[var(--paper)] border border-[var(--hairline)] hover:border-[var(--evergreen)] text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[var(--slate)]" />
            <span>PNG Image</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="px-3 py-2 text-xs font-bold rounded-control bg-[var(--paper)] border border-[var(--hairline)] hover:border-[var(--evergreen)] text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[var(--slate)]" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="px-3 py-2 text-xs font-bold rounded-control bg-[var(--paper-warm)] border border-[var(--hairline)] hover:border-[var(--evergreen)] text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-[var(--slate)]" />
            <span>{copied ? 'Link Copied!' : 'Share Verification'}</span>
          </button>
        </div>
      </div>

      {/* Trust & Verification Callout */}
      <div className="p-4 bg-[var(--mint)]/40 border border-[var(--evergreen)]/20 rounded-control flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[var(--evergreen)] shrink-0" />
          <span className="text-[var(--ink)]">
            This credential is cryptographic, server-verified, and publicly verifiable. Profile updates will not alter this authoritative snapshot.
          </span>
        </div>
        <Link
          href={`/verify/${certificateCode}`}
          target="_blank"
          className="text-xs font-mono font-bold text-[var(--evergreen)] hover:underline inline-flex items-center gap-1 shrink-0"
        >
          <span>Open Public Verification Page</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Certificate Canvas Container (Preserves Aspect Ratio ~ 1.414 : 1 A4 Landscape) */}
      <div className="w-full overflow-x-auto pb-4">
        <div className="min-w-[720px] max-w-4xl mx-auto p-2 bg-neutral-800/10 rounded-2xl shadow-2xl border border-[var(--hairline)]">
          <div
            ref={certRef}
            className="relative w-full aspect-[1.414/1] bg-[#FCFCF9] rounded-xl overflow-hidden shadow-inner select-none font-sans"
            style={{
              backgroundImage: `url(${templateUrl || '/uploads/certificate-template.jpg'})`,
              backgroundSize: '100% 100%',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          >
            {/* Student Name */}
            <div
              className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 px-4 max-w-[85%] text-center"
              style={{
                left: `${config.nameX}%`,
                top: `${config.nameY}%`,
                fontFamily:
                  config.nameFontFamily === 'serif'
                    ? 'Georgia, Cambria, "Times New Roman", serif'
                    : config.nameFontFamily === 'mono'
                    ? 'monospace'
                    : 'var(--font-sans, system-ui, sans-serif)',
                fontSize: `clamp(18px, 3.2vw, ${config.nameFontSize * 1.1}px)`,
                fontWeight: 700,
                color: config.nameFontColor,
                textAlign: (config.nameAlign as any) || 'center',
                lineHeight: 1.2,
                textShadow: '0 1px 2px rgba(255,255,255,0.8)',
              }}
            >
              {studentName}
            </div>

            {/* Course Title */}
            <div
              className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 px-4 max-w-[80%] text-center"
              style={{
                left: `${config.titleX}%`,
                top: `${config.titleY}%`,
                fontSize: `clamp(11px, 1.6vw, ${config.titleFontSize}px)`,
                fontWeight: 600,
                color: config.titleFontColor,
                lineHeight: 1.3,
                textShadow: '0 1px 2px rgba(255,255,255,0.8)',
              }}
            >
              {courseTitle}
            </div>

            {/* Completion Date */}
            <div
              className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 text-center"
              style={{
                left: `${config.dateX}%`,
                top: `${config.dateY}%`,
                fontSize: `clamp(9px, 1.3vw, ${config.dateFontSize}px)`,
                fontWeight: 600,
                color: config.dateFontColor,
                textShadow: '0 1px 2px rgba(255,255,255,0.8)',
              }}
            >
              {formattedDate}
            </div>

            {/* Unique Verification Certificate ID */}
            <div
              className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 text-center font-mono"
              style={{
                left: `${config.codeX}%`,
                top: `${config.codeY}%`,
                fontSize: `clamp(8px, 1.1vw, ${config.codeFontSize}px)`,
                fontWeight: 700,
                color: config.codeFontColor,
                letterSpacing: '0.08em',
                textShadow: '0 1px 2px rgba(255,255,255,0.8)',
              }}
            >
              ID: {certificateCode}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
