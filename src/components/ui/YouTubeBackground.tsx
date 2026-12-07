'use client';

import React, { useState, useEffect, useRef } from 'react';

export interface YouTubeBackgroundProps {
  videoId: string;
  posterUrl?: string;
  lazyMount?: boolean;
  className?: string;
}

export const YouTubeBackground: React.FC<YouTubeBackgroundProps> = ({
  videoId,
  posterUrl,
  lazyMount = true,
  className = '',
}) => {
  const [isIntersecting, setIsIntersecting] = useState(!lazyMount);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!lazyMount) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsIntersecting(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, [lazyMount]);

  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&rel=0&iv_load_policy=3&disablekb=1&playsinline=1`;

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none pointer-events-none bg-black ${className}`}
      style={
        posterUrl
          ? {
              backgroundImage: `url(${posterUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
    >
      {isIntersecting && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[124vw] h-[124vh] min-w-[177.77vh] min-h-[56.25vw] pointer-events-none select-none overflow-hidden">
          <iframe
            src={embedUrl}
            title="YouTube background video"
            className="w-full h-full border-0 pointer-events-none select-none scale-125"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
    </div>
  );
};
