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

export const DEFAULT_CERTIFICATE_CONFIG: CertificateConfig = {
  nameX: 36,
  nameY: 46,
  nameFontSize: 30,
  nameFontColor: '#133E2F',
  nameFontFamily: 'serif',
  nameAlign: 'center',
  titleX: 36,
  titleY: 56.6,
  titleFontSize: 18,
  titleFontColor: '#163A2B',
  dateX: 19.7,
  dateY: 76.5,
  dateFontSize: 13,
  dateFontColor: '#1E3A2F',
  codeX: 49.1,
  codeY: 76.5,
  codeFontSize: 12,
  codeFontColor: '#1E3A2F',
};

interface CertificateViewerProps {
  certificateCode: string;
  studentName: string;
  courseTitle: string;
  courseSlug: string;
  completionDate: string; // ISO string or formatted date
  templateUrl: string;
  config: CertificateConfig;
  showBackLink?: boolean;
}

export default function CertificateViewer({
  certificateCode,
  studentName,
  courseTitle,
  courseSlug,
  completionDate,
  templateUrl,
  config,
  showBackLink = true,
}: CertificateViewerProps) {
  const certRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fallback safe name if empty
  const displayName = (studentName && studentName.trim().length > 0)
    ? studentName.trim()
    : 'FAIRO Scholar';

  // Format date readable: e.g. "October 24, 2026"
  const formattedDate = (() => {
    try {
      const d = new Date(completionDate);
      if (isNaN(d.getTime())) return completionDate;
      return d.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return completionDate;
    }
  })();

  // Calibrate coordinates: if legacy defaults (50, 50) were stored, map to approved master template coordinates
  const effectiveConfig: CertificateConfig = {
    ...DEFAULT_CERTIFICATE_CONFIG,
    ...config,
  };
  if (effectiveConfig.nameX === 50 && effectiveConfig.titleX === 50) {
    effectiveConfig.nameX = DEFAULT_CERTIFICATE_CONFIG.nameX;
    effectiveConfig.nameY = DEFAULT_CERTIFICATE_CONFIG.nameY;
    effectiveConfig.titleX = DEFAULT_CERTIFICATE_CONFIG.titleX;
    effectiveConfig.titleY = DEFAULT_CERTIFICATE_CONFIG.titleY;
    effectiveConfig.dateX = DEFAULT_CERTIFICATE_CONFIG.dateX;
    effectiveConfig.dateY = DEFAULT_CERTIFICATE_CONFIG.dateY;
    effectiveConfig.codeX = DEFAULT_CERTIFICATE_CONFIG.codeX;
    effectiveConfig.codeY = DEFAULT_CERTIFICATE_CONFIG.codeY;
  }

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
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const canvas = await html2canvas(certRef.current, {
        scale: 3, // High-resolution rendering
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#FCFCF9',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');

      // A4 landscape dimensions in mm: 297 x 210
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const imgRatio = canvas.width / canvas.height;
      let printW = pdfWidth;
      let printH = pdfWidth / imgRatio;
      if (printH > pdfHeight) {
        printH = pdfHeight;
        printW = pdfHeight * imgRatio;
      }
      const posX = (pdfWidth - printW) / 2;
      const posY = (pdfHeight - printH) / 2;

      pdf.addImage(imgData, 'PNG', posX, posY, printW, printH);
      pdf.save(`FAIRO_Certificate_${certificateCode}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
      alert('Unable to generate PDF directly. Please use the Print option or download as PNG.');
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
          {showBackLink && courseSlug && (
            <Link
              href={`/courses/${courseSlug}`}
              className="text-xs font-mono font-bold text-[var(--evergreen)] inline-flex items-center gap-1.5 hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Course Overview</span>
            </Link>
          )}
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-[var(--mint)] text-[var(--evergreen)]">
              <Award className="w-5 h-5" />
            </span>
            <h1 className="font-display font-extrabold text-2xl text-[var(--ink)]">
              Verified Certificate of Completion
            </h1>
          </div>
          <p className="text-xs text-[var(--slate)] font-mono">
            Issued to <strong className="text-[var(--ink)]">{displayName}</strong> • Identifier:{' '}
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

      {/* Certificate Canvas Container (Preserves Aspect Ratio ~ 1024 : 703) */}
      <div className="w-full overflow-x-auto pb-4 cert-print-wrapper">
        <div className="min-w-[720px] max-w-4xl mx-auto p-2 bg-neutral-800/10 rounded-2xl shadow-2xl border border-[var(--hairline)] cert-print-container">
          <div
            ref={certRef}
            className="relative w-full aspect-[1024/703] bg-[#FCFCF9] rounded-xl overflow-hidden shadow-inner select-none font-sans cert-canvas"
          >
            {/* Master Template Background Image */}
            <img
              src={templateUrl || '/uploads/certificate-template.png'}
              alt="FAIRO Certificate Template"
              className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none"
              crossOrigin="anonymous"
            />

            {/* Dynamic Field 1: Recipient Student Name (Directly above line 1) */}
            <div
              className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 px-2 text-center z-10"
              style={{
                left: `${effectiveConfig.nameX}%`,
                top: `${effectiveConfig.nameY}%`,
                maxWidth: '58%',
                width: '58%',
                fontFamily:
                  effectiveConfig.nameFontFamily === 'serif'
                    ? 'Georgia, Cambria, "Times New Roman", serif'
                    : effectiveConfig.nameFontFamily === 'mono'
                    ? 'monospace'
                    : 'var(--font-sans, system-ui, sans-serif)',
                fontSize: `clamp(14px, 2.7vw, ${effectiveConfig.nameFontSize}px)`,
                fontWeight: 700,
                color: effectiveConfig.nameFontColor || '#133E2F',
                textAlign: (effectiveConfig.nameAlign as any) || 'center',
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {displayName}
            </div>

            {/* Dynamic Field 2: Course Title (Directly above line 2) */}
            <div
              className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 px-2 text-center z-10"
              style={{
                left: `${effectiveConfig.titleX}%`,
                top: `${effectiveConfig.titleY}%`,
                maxWidth: '58%',
                width: '58%',
                fontSize: `clamp(11px, 1.8vw, ${effectiveConfig.titleFontSize}px)`,
                fontWeight: 700,
                color: effectiveConfig.titleFontColor || '#163A2B',
                lineHeight: 1.25,
                fontFamily: 'var(--font-sans, system-ui, sans-serif)',
              }}
            >
              {courseTitle}
            </div>

            {/* Dynamic Field 3: Date of Completion (Directly above DATE OF COMPLETION line) */}
            <div
              className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 text-center z-10"
              style={{
                left: `${effectiveConfig.dateX}%`,
                top: `${effectiveConfig.dateY}%`,
                maxWidth: '24%',
                width: '24%',
                fontSize: `clamp(8.5px, 1.25vw, ${effectiveConfig.dateFontSize}px)`,
                fontWeight: 600,
                color: effectiveConfig.dateFontColor || '#1E3A2F',
                fontFamily: 'var(--font-sans, system-ui, sans-serif)',
                whiteSpace: 'nowrap',
              }}
            >
              {formattedDate}
            </div>

            {/* Dynamic Field 4: Unique Certificate ID (Directly above CERTIFICATE ID line) */}
            <div
              className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 text-center font-mono z-10"
              style={{
                left: `${effectiveConfig.codeX}%`,
                top: `${effectiveConfig.codeY}%`,
                maxWidth: '24%',
                width: '24%',
                fontSize: `clamp(8px, 1.15vw, ${effectiveConfig.codeFontSize}px)`,
                fontWeight: 700,
                color: effectiveConfig.codeFontColor || '#1E3A2F',
                letterSpacing: '0.06em',
                whiteSpace: 'nowrap',
              }}
            >
              {certificateCode}
            </div>
          </div>
        </div>
      </div>

      {/* Landscape A4 Print Stylesheet */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 0;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          header, footer, nav, button, [role="navigation"], .no-print {
            display: none !important;
          }
          .cert-print-wrapper {
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
          }
          .cert-print-container {
            border: none !important;
            box-shadow: none !important;
            background: transparent !important;
            padding: 0 !important;
            margin: 0 auto !important;
            max-width: 100vw !important;
            width: 100vw !important;
            height: 100vh !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
          }
          .cert-canvas {
            width: 100vw !important;
            max-width: 297mm !important;
            height: 68.65vw !important;
            max-height: 204mm !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>
    </div>
  );
}

