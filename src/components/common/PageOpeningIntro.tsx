'use client';

import React, { useCallback, useState } from 'react';

export type PageIntroVariant = 'home' | 'letter' | 'about' | 'default';

export interface PageOpeningIntroProps {
  variant?: PageIntroVariant;
  isVi?: boolean;
  onRevealStart?: () => void;
  onComplete?: () => void;
}

export interface PageIntroStateResult {
  introState: 'active' | 'revealed';
  showIntroOverlay: boolean;
  onRevealStart: () => void;
  onComplete: () => void;
}

export function usePageIntroState(): PageIntroStateResult {
  const [introState, setIntroState] = useState<'active' | 'revealed'>('revealed');
  const [showIntroOverlay, setShowIntroOverlay] = useState<boolean>(false);

  const onRevealStart = useCallback(() => {
    setIntroState('revealed');
  }, []);

  const onComplete = useCallback(() => {
    setIntroState('revealed');
    setShowIntroOverlay(false);
  }, []);

  return {
    introState,
    showIntroOverlay,
    onRevealStart,
    onComplete,
  };
}

export const PageOpeningIntro: React.FC<PageOpeningIntroProps> = () => {
  return null;
};

export default PageOpeningIntro;
