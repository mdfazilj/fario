'use client';

import React, { useState, useRef } from 'react';
import { Image as ImageIcon, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';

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

  const colorHex = productType?.colorHex || '#0F7C8A';
  const typeName = productType?.name || 'Digital Object';

  const currentDisplayImage = activeImage || defaultThumbnail;

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = direction === 'left' ? -300 : 300;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const showArrows = imagesList.length > 3;

  return (
    <div className="space-y-6">
      {/* 1. Category Tag Header Bar ("categories.") - From Sketch Top Left */}
      <div className="w-full py-2.5 px-4 rounded-control bg-[var(--paper)] border border-[var(--hairline)] shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--slate)] uppercase tracking-wider">
          <span className="font-bold text-[var(--ink)]">categories.</span>
          <span>/</span>
          <span className="px-2.5 py-0.5 rounded-pill bg-[var(--daylight)] border border-[var(--hairline)] font-sans font-semibold text-[var(--ink)]">
            {categoryName || 'General'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--slate)]">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colorHex }} />
          <span>{typeName}</span>
        </div>
      </div>

      {/* 2. Main Thumbnail Box - From Sketch Left Center */}
      <div className="w-full rounded-panel overflow-hidden border border-[var(--hairline)] bg-[var(--paper)] shadow-shelf">
        {/* Docked Top Spine Accent Bar */}
        <div
          className="w-full py-2.5 px-5 text-white font-display font-bold text-xs tracking-widest uppercase flex items-center justify-between shadow-xs select-none"
          style={{ backgroundColor: colorHex }}
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span className="text-xs font-bold text-white tracking-widest">{typeName}</span>
          </div>
          <span className="text-[10px] font-mono text-white/80 uppercase tracking-wider">Thumbnail Stage</span>
        </div>

        {/* Main Stage Display Area */}
        <div className="p-4 sm:p-6 flex items-center justify-center">
          {currentDisplayImage ? (
            <div
              onClick={() => setFullscreenImage(currentDisplayImage)}
              className="relative w-full h-[320px] sm:h-[420px] flex items-center justify-center overflow-hidden cursor-zoom-in group rounded-control bg-black/5 border border-[var(--hairline)] p-2"
              title="Click to expand full preview"
            >
              <img
                src={currentDisplayImage}
                alt={`${title} Cover`}
                className="w-full h-full object-contain transition-all duration-300 group-hover:scale-[1.01]"
              />
              <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-pill bg-black/75 backdrop-blur-md text-white text-[11px] font-medium flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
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
              <span className="text-xs font-bold bg-[var(--mint)] text-[var(--lagoon)] px-3 py-1 rounded-pill uppercase tracking-wider">
                {typeName} Asset
              </span>
              <h2 className="font-display font-bold text-xl text-[var(--ink)] max-w-sm leading-snug">
                {title}
              </h2>
            </div>
          )}
        </div>
      </div>

      {/* 3. Previs Images Gallery ("previs images") - From Sketch Left Bottom */}
      {imagesList.length > 0 && (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2">
            <h4 className="font-mono font-bold text-xs text-[var(--ink)] uppercase tracking-wider flex items-center gap-2">
              <span className="text-[var(--lagoon)]">❖</span> previs images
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
                className="p-2 rounded-full border border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink)] hover:text-[var(--lagoon)] hover:border-[var(--lagoon)] shrink-0 shadow-sm transition-all cursor-pointer z-10"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}

            {/* Preview Thumbnails Row */}
            <div
              ref={carouselRef}
              className={`flex-1 flex items-center gap-3 overflow-x-auto scroll-smooth scrollbar-none py-1 px-0.5 ${!showArrows ? 'grid grid-cols-2 sm:grid-cols-4 gap-3' : ''
                }`}
            >
              {/* Cover thumbnail button if separate */}
              {coverUrl && !imagesList.includes(coverUrl) && (
                <button
                  type="button"
                  onClick={() => setActiveImage(coverUrl)}
                  className={`relative group h-28 sm:h-36 rounded-panel overflow-hidden border transition-all cursor-pointer p-2 flex items-center justify-center shrink-0 ${currentDisplayImage === coverUrl
                      ? 'border-[var(--lagoon)] ring-2 ring-[var(--lagoon)]/30 bg-[var(--paper)] shadow-md'
                      : 'border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--lagoon)]'
                    } ${showArrows ? 'w-24 sm:w-28' : 'w-full'}`}
                  title="Main Cover"
                >
                  <img
                    src={coverUrl}
                    alt="Cover Thumbnail"
                    className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
                  />
                  <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-mono bg-black/60 text-white">
                    Cover
                  </span>
                </button>
              )}

              {imagesList.map((imgUrl, idx) => {
                const isSelected = currentDisplayImage === imgUrl;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`relative group h-28 sm:h-36 rounded-panel overflow-hidden border transition-all cursor-pointer p-2 flex items-center justify-center shrink-0 ${isSelected
                        ? 'border-[var(--lagoon)] ring-2 ring-[var(--lagoon)]/30 bg-[var(--paper)] shadow-md'
                        : 'border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--lagoon)]'
                      } ${showArrows ? 'w-24 sm:w-28' : 'w-full'}`}
                    title={`View preview image ${idx + 1}`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Preview Thumbnail ${idx + 1}`}
                      className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
                    />
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-mono bg-black/60 text-white">
                      #{idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Scroll Arrow */}
            {showArrows && (
              <button
                type="button"
                onClick={() => scrollCarousel('right')}
                className="p-2 rounded-full border border-[var(--hairline)] bg-[var(--paper)] text-[var(--ink)] hover:text-[var(--lagoon)] hover:border-[var(--lagoon)] shrink-0 shadow-sm transition-all cursor-pointer z-10"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center cursor-default"
          >
            <button
              type="button"
              onClick={() => setFullscreenImage(null)}
              className="absolute -top-10 right-0 text-white font-bold text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-pill cursor-pointer"
            >
              ✕ Close Preview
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
