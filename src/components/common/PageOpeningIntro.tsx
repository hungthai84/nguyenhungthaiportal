import React, { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';

export type PageIntroVariant =
  | 'home'
  | 'about'
  | 'education'
  | 'services'
  | 'experience'
  | 'projects'
  | 'systems'
  | 'interview'
  | 'horoscope'
  | 'memories'
  | 'contact'
  | 'ai-assistant'
  | 'wallpaper'
  | 'interface'
  | 'pdf'
  | string;

export interface PageOpeningIntroProps {
  variant: PageIntroVariant;
  isVi?: boolean;
  onRevealStart?: () => void;
  onComplete?: () => void;
}

export function usePageIntroState(skipIntro = true) {
  const [introState, setIntroState] = useState<'active' | 'revealed'>(
    skipIntro ? 'revealed' : 'active'
  );
  const [showIntroOverlay, setShowIntroOverlay] = useState<boolean>(!skipIntro);

  const onRevealStart = useCallback(() => {
    setIntroState('revealed');
  }, []);

  const onComplete = useCallback(() => {
    setShowIntroOverlay(false);
  }, []);

  const revealImmediately = useCallback(() => {
    setIntroState('revealed');
    setShowIntroOverlay(false);
  }, []);

  return {
    introState,
    showIntroOverlay,
    onRevealStart,
    onComplete,
    revealImmediately,
  };
}

export const PageOpeningIntro: React.FC<PageOpeningIntroProps> = ({
  variant,
  isVi = true,
  onRevealStart,
  onComplete,
}) => {
  const [isRevealing, setIsRevealing] = useState(false);

  const handleReveal = useCallback(() => {
    if (isRevealing) return;
    setIsRevealing(true);
    if (onRevealStart) onRevealStart();
    const timer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 700);
    return () => clearTimeout(timer);
  }, [isRevealing, onRevealStart, onComplete]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        handleReveal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleReveal]);

  return (
    <div
      className={cn(
        'absolute inset-0 z-50 flex flex-col items-center justify-center bg-[var(--card-bg,rgba(15,23,42,0.85))] backdrop-blur-xl transition-all duration-700 select-none cursor-pointer',
        isRevealing ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      )}
      onClick={handleReveal}
    >
      <div className="relative flex flex-col items-center justify-center p-8 max-w-lg text-center gap-6">
        <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-primary/30 to-accent/30 flex items-center justify-center animate-pulse shadow-2xl border border-primary/20">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center animate-spin">
            <div className="w-8 h-8 rounded-full bg-primary" />
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-bold tracking-wide text-foreground">
            {isVi ? 'Đang mở trang...' : 'Opening page...'}
          </h3>
          <p className="text-sm text-muted-foreground uppercase tracking-widest font-mono">
            {variant}
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleReveal();
          }}
          className="px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-medium text-sm shadow-lg hover:opacity-90 active:scale-95 transition-all duration-200 pointer-events-auto"
        >
          {isVi ? 'Nhấn để mở' : 'Click to Open'}
        </button>
      </div>
    </div>
  );
};