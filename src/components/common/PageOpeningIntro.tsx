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

export function usePageIntroState(_skipIntro = true) {
  const revealImmediately = useCallback(() => {}, []);
  const onRevealStart = useCallback(() => {}, []);
  const onComplete = useCallback(() => {}, []);

  return {
    introState: 'revealed' as const,
    showIntroOverlay: false,
    onRevealStart,
    onComplete,
    revealImmediately,
  };
}

export const PageOpeningIntro: React.FC<PageOpeningIntroProps> = () => null;