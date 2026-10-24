import React from 'react';
import Image from 'next/image';

export type LogoVariant = 'full' | 'icon' | 'wordmark';

interface LogoProps {
  variant?: LogoVariant;
  className?: string;
  priority?: boolean;
}

export default function Logo({
  variant = 'full',
  className = '',
  priority = false,
}: LogoProps) {
  if (variant === 'icon') {
    return (
      <Image
        src="/fairo-icon-hd.png"
        alt="Fairo"
        width={592}
        height={745}
        className={`w-auto object-contain ${className || 'h-8'}`}
        priority={priority}
      />
    );
  }

  if (variant === 'wordmark') {
    return (
      <Image
        src="/fairo-wordmark-hd.png"
        alt="Fairo"
        width={1024}
        height={547}
        className={`w-auto object-contain ${className || 'h-7'}`}
        priority={priority}
      />
    );
  }

  return (
    <Image
      src="/fairo-logo-hd.png"
      alt="Fairo"
      width={1024}
      height={388}
      className={`w-auto object-contain ${className || 'h-8'}`}
      priority={priority}
    />
  );
}
