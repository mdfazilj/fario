'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Image as ImageIcon, ChevronLeft, ChevronRight, ZoomIn, X } from 'lucide-react';

interface ProductGalleryProps {
  previewImages?: string[] | string;
  coverUrl?: string;
  title: string;
  categoryName?: string;
  productType?: {
    name?: string;
    colorHex?: string;
  };
}

export default function ProductGallery({
  previewImages,
  coverUrl,
  title,
  categoryName,
  productType,
}: ProductGalleryProps) {
  // Parse previewImages array safely
  let imagesList: string[] = [];
  try {
    if (Array.isArray(previewImages)) {
      imagesList = previewImages;
    } else if (typeof previewImages === 'string' && previewImages.trim().startsWith('[')) {
      imagesList = JSON.parse(previewImages);
    }
  } catch (e) {
    imagesList = [];
  }

  // Cover image default
  const defaultThumbnail = coverUrl || (imagesList.length > 0 ? imagesList[0] : null);

  // Active selected image for the main Thumbnail stage
  const [activeImage, setActiveImage] = useState<string | null>(null);

  // Fullscreen Lightbox Modal state
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  // Ref for thumbnail scroll carousel
  const carouselRef = useRef<HTMLDivElement>(null);

  const colorHex = productType?.colorHex || '#245C4B';
  const typeName = productType?.name || 'Digital Object';

  const currentDisplayImage = activeImage || defaultThumbnail;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreenImage(null);
    };
    if (fullscreenImage) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fullscreenImage]);

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = direction === 'left' ? -300 : 300;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const showArrows = imagesList.length > 3;

  return (
    <div className="space-y-4">
      {/* 1. SEPARATE TOP HEADER BAR */}
      <div
        className="w-full py-3 px-5 text-white font-display font-bold text-xs tracking-widest uppercase flex items-center justify-between rounded-panel shadow-xs select-none"
        style={{ backgroundColor: colorHex }}
      >
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-white/90 animate-pulse" />
          <span className="text-xs font-bold text-white tracking-widest uppercase">{typeName}</span>
        </div>
      </div>

      {/* 2. SEPARATE BOTTOM THUMBNAIL BOX */}
      <div className="w-full rounded-panel overflow-hidden border border-[var(--hairline)] bg-[var(--paper)] p-4 sm:p-6 flex items-center justify-center shadow-card">
        {currentDisplayImage ? (
          <div
            onClick={() => setFullscreenImage(currentDisplayImage)}
            data-cursor="Inspect"
            className="relative w-full h-[320px] sm:h-[420px] flex items-center justify-center overflow-hidden cursor-zoom-in group rounded-control bg-white p-2"
            title="Click to expand full preview"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setFullscreenImage(currentDisplayImage);
            }}
          >
            <img
              src={currentDisplayImage}
              alt={`${title} Cover`}
              className="w-full h-full object-contain transition-all duration-300 group-hover:scale-[1.01]"
            />
            <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-pill bg-[var(--ink)]/80 backdrop-blur-md text-white text-[11px] font-medium flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
              <ZoomIn className="w-3.5 h-3.5" /> Enlarge
            </div>
          </div>
        ) : (
          /* Fallback Graphic if no cover uploaded */
          <div className="w-full p-10 flex flex-col items-center justify-center text-center space-y-3 min-h-[300px]">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md"
              style={{ backgroundColor: colorHex }}
            >
              <ImageIcon className="w-7 h-7 opacity-95" />
            </div>
            <span className="text-xs font-bold bg-[var(--mint)] text-[var(--evergreen)] px-3 py-1 rounded-pill uppercase tracking-wider">
              {typeName} Asset
            </span>
            <h2 className="font-display font-bold text-xl text-[var(--ink)] max-w-sm leading-snug">
              {title}
            </h2>
          </div>
        )}
      </div>

      {/* 3. Preview Images Gallery */}
      {imagesList.length > 0 && (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2">
            <h4 className="font-mono font-bold text-xs text-[var(--ink)] uppercase tracking-wider flex items-center gap-2">
              <span className="text-[var(--evergreen)]">❖</span> Preview Images
            </h4>
            <span className="text-[11px] font-mono text-[var(--slate)]">
              {imagesList.length} preview{imagesList.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="relative flex items-center gap-2">
            {/* Left Scroll Arrow */}
            {showArrows && (
              <button
                type="button"
                onClick={() => scrollCarousel('left')}
                className="p-2 rounded-full border border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink)] hover:text-[var(--evergreen)] hover:border-[var(--evergreen)] shrink-0 shadow-xs transition-all cursor-pointer z-10"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}

            {/* Preview Thumbnails Row */}
            <div
              ref={carouselRef}
              className={`flex-1 flex items-center gap-3 overflow-x-auto scroll-smooth scrollbar-none py-1 px-0.5 ${
                !showArrows ? 'grid grid-cols-2 sm:grid-cols-4 gap-3' : ''
              }`}
            >
              {imagesList.map((imgUrl, idx) => {
                const isSelected = currentDisplayImage === imgUrl;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`relative group h-28 sm:h-36 rounded-panel overflow-hidden border transition-all cursor-pointer p-2 flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'border-[var(--evergreen)] ring-2 ring-[var(--evergreen)]/30 bg-[var(--paper)] shadow-md'
                        : 'border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--evergreen)]'
                    } ${showArrows ? 'w-24 sm:w-28' : 'w-full'}`}
                    title={`View preview image ${idx + 1}`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Preview Thumbnail ${idx + 1}`}
                      className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
                    />
                  </button>
                );
              })}
            </div>

            {/* Right Scroll Arrow */}
            {showArrows && (
              <button
                type="button"
                onClick={() => scrollCarousel('right')}
                className="p-2 rounded-full border border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink)] hover:text-[var(--evergreen)] hover:border-[var(--evergreen)] shrink-0 shadow-xs transition-all cursor-pointer z-10"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {fullscreenImage && (
        <div
          onClick={() => setFullscreenImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 cursor-zoom-out animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center cursor-default"
          >
            <button
              type="button"
              onClick={() => setFullscreenImage(null)}
              className="absolute -top-12 right-0 text-white font-bold text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-pill cursor-pointer flex items-center gap-1.5"
            >
              <X className="w-4 h-4" /> Close
            </button>
            <img
              src={fullscreenImage}
              alt="Fullscreen Preview"
              className="max-w-full max-h-[85vh] object-contain rounded-panel shadow-2xl bg-black/40"
            />
          </div>
        </div>
      )}
    </div>
  );
}
