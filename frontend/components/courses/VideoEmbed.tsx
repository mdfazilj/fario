'use client';

import React from 'react';
import { Play } from 'lucide-react';

interface VideoEmbedProps {
  url?: string | null;
  title?: string;
}

export default function VideoEmbed({ url, title = 'Lesson Video' }: VideoEmbedProps) {
  if (!url || !url.trim()) return null;

  const cleanUrl = url.trim();

  // 1. YouTube handler
  let youtubeId = '';
  if (cleanUrl.includes('youtube.com/watch')) {
    const searchParams = new URL(cleanUrl).searchParams;
    youtubeId = searchParams.get('v') || '';
  } else if (cleanUrl.includes('youtu.be/')) {
    youtubeId = cleanUrl.split('youtu.be/')[1]?.split('?')[0] || '';
  } else if (cleanUrl.includes('youtube.com/embed/')) {
    youtubeId = cleanUrl.split('youtube.com/embed/')[1]?.split('?')[0] || '';
  }

  if (youtubeId) {
    return (
      <div className="my-8 rounded-panel overflow-hidden border border-[var(--hairline)] shadow-card bg-black aspect-video relative">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
    );
  }

  // 2. Vimeo handler
  if (cleanUrl.includes('vimeo.com/')) {
    const vimeoId = cleanUrl.split('vimeo.com/')[1]?.split('?')[0] || '';
    if (vimeoId) {
      return (
        <div className="my-8 rounded-panel overflow-hidden border border-[var(--hairline)] shadow-card bg-black aspect-video relative">
          <iframe
            src={`https://player.vimeo.com/video/${vimeoId}`}
            title={title}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      );
    }
  }

  // 3. Direct video file (mp4, webm)
  return (
    <div className="my-8 rounded-panel overflow-hidden border border-[var(--hairline)] shadow-card bg-black aspect-video relative">
      <video
        controls
        playsInline
        src={cleanUrl}
        className="w-full h-full object-cover"
      >
        Your browser does not support HTML5 video streaming.
      </video>
    </div>
  );
}
