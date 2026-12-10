'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

export interface RectangularBrandLogoProps {
  logoUrl: string;
  altText: string;
  sizeClass?: string;
  className?: string;
}

export const RectangularBrandLogo: React.FC<RectangularBrandLogoProps> = React.memo(({
  logoUrl,
  altText,
  sizeClass = 'w-[144px] h-[36px]',
  className,
}) => {
  const [imgSrc, setImgSrc] = useState(logoUrl);

  useEffect(() => {
    setImgSrc(logoUrl);
  }, [logoUrl]);

  const fallbackUrl = `https://placehold.co/160x48/ffffff/1e3a8a?text=${encodeURIComponent(altText)}`;

  return (
    <div
      className={cn(
        sizeClass,
        'rounded-[8px] bg-[var(--bg-card)] border border-[var(--border-subcard)] shadow-xs px-2.5 py-1 flex items-center justify-center overflow-hidden shrink-0',
        className
      )}
    >
      <img
        src={imgSrc}
        alt={altText}
        referrerPolicy="no-referrer"
        decoding="async"
        onError={() => setImgSrc(fallbackUrl)}
        className="max-w-full max-h-full w-auto h-auto object-contain"
      />
    </div>
  );
});

RectangularBrandLogo.displayName = 'RectangularBrandLogo';

export interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackText?: string;
  loading?: 'eager' | 'lazy';
}

export const SafeImage: React.FC<SafeImageProps> = React.memo(({
  src,
  alt,
  className,
  fallbackText,
  loading = 'lazy',
}) => {
  const [imgSrc, setImgSrc] = useState(src);

  useEffect(() => {
    setImgSrc(src);
  }, [src]);

  const fallbackUrl = `https://placehold.co/320x185/1e3a8a/ffffff?text=${encodeURIComponent(fallbackText || alt)}`;

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setImgSrc(fallbackUrl)}
      className={className}
    />
  );
});

SafeImage.displayName = 'SafeImage';
