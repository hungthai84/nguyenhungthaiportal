import React, { useState } from 'react';
import {
  AudioWaveform,
  Loader2,
  Play,
  RotateCcw,
  Square,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import { AudioHeadphoneNoticeModal } from '@/components/ui/AudioHeadphoneNoticeModal';

interface MaterialControlTokens {
  capsuleBg: string;
  capsuleBorder: string;
  capsuleText: string;
  capsuleShadow: string;
  capsuleBlur: string;
  iconBtnBg: string;
  iconBtnBorder: string;
  iconBtnText: string;
  ctaBg: string;
  ctaText: string;
  stopBg: string;
  stopText: string;
  dividerColor: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  fallbackBg: string;
}

function useMaterialControlTokens(): MaterialControlTokens {
  const { activeMaterial, materialAppearance, isDark } = useTheme();
  const effectiveDark = materialAppearance ? materialAppearance === 'dark' : isDark;
  const supportsBlur = activeMaterial?.supportsBlur ?? false;

  if (activeMaterial?.id === 'porcelain-ceramic') {
    if (effectiveDark) {
      return {
        capsuleBg:
          'radial-gradient(120% 90% at 20% 15%, rgba(147, 197, 253, 0.20) 0%, transparent 64%), linear-gradient(148deg, #1B335E 0%, #102140 58%, #09142B 100%)',
        capsuleBorder: '1px solid rgba(147, 197, 253, 0.28)',
        capsuleText: '#EFF5FF',
        capsuleShadow:
          '0 14px 30px -6px rgba(2, 7, 18, 0.78), inset 2px 3px 6px rgba(191, 219, 254, 0.20), inset -3px -4px 8px rgba(2, 6, 18, 0.65)',
        capsuleBlur: 'none',
        iconBtnBg: 'linear-gradient(148deg, #1A325C 0%, #112242 100%)',
        iconBtnBorder: '1px solid rgba(147, 197, 253, 0.26)',
        iconBtnText: '#93C5FD',
        ctaBg: 'linear-gradient(145deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)',
        ctaText: '#FFFFFF',
        stopBg: 'linear-gradient(135deg, #B45309 0%, #9F1239 100%)',
        stopText: '#FFFBEB',
        dividerColor: 'rgba(147, 197, 253, 0.22)',
        badgeBg: '#122343',
        badgeBorder: '1px solid rgba(147, 197, 253, 0.28)',
        badgeText: '#EFF5FF',
        fallbackBg: 'linear-gradient(148deg, #1A315A 0%, #102140 58%, #09142B 100%)',
      };
    }
    return {
      capsuleBg:
        'radial-gradient(120% 90% at 20% 15%, rgba(255, 255, 255, 0.98) 0%, transparent 64%), linear-gradient(148deg, #FFFFFF 0%, #F1F6FE 56%, #E2ECFB 100%)',
      capsuleBorder: '1px solid rgba(255, 255, 255, 0.90)',
      capsuleText: '#102143',
      capsuleShadow:
        '0 14px 28px -6px rgba(24, 54, 112, 0.22), inset 2px 3px 6px rgba(255, 255, 255, 0.96), inset -3px -4px 8px rgba(142, 170, 214, 0.28)',
      capsuleBlur: 'none',
      iconBtnBg: 'linear-gradient(148deg, #FFFFFF 0%, #EAF1FC 100%)',
      iconBtnBorder: '1px solid rgba(255, 255, 255, 0.88)',
      iconBtnText: '#1D4ED8',
      ctaBg: 'linear-gradient(145deg, #3B82F6 0%, #1D4ED8 54%, #1E3A8A 100%)',
      ctaText: '#FFFFFF',
      stopBg: 'linear-gradient(135deg, #C2410C 0%, #BE123C 100%)',
      stopText: '#FFFFFF',
      dividerColor: 'rgba(29, 78, 216, 0.16)',
      badgeBg: '#FFFFFF',
      badgeBorder: '1px solid rgba(255, 255, 255, 0.88)',
      badgeText: '#102143',
      fallbackBg: 'linear-gradient(148deg, #FFFFFF 0%, #EDF4FF 100%)',
    };
  }

  return {
    capsuleBg: effectiveDark
      ? 'var(--ums-navigation-bg, rgba(15, 23, 42, 0.92))'
      : 'var(--ums-navigation-bg, rgba(255, 255, 255, 0.94))',
    capsuleBorder: effectiveDark
      ? '1.5px solid var(--ums-navigation-border, rgba(148, 163, 184, 0.34))'
      : '1.5px solid var(--ums-navigation-border, rgba(15, 23, 42, 0.14))',
    capsuleText: effectiveDark ? 'var(--text-primary, #F8FAFC)' : 'var(--text-primary, #0F172A)',
    capsuleShadow:
      'var(--ums-navigation-shadow, 0 12px 28px -6px rgba(15, 23, 42, 0.28))',
    capsuleBlur: supportsBlur ? 'blur(14px) saturate(145%)' : 'none',
    iconBtnBg: effectiveDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.08)',
    iconBtnBorder: effectiveDark
      ? '1px solid rgba(255, 255, 255, 0.20)'
      : '1px solid rgba(15, 23, 42, 0.14)',
    iconBtnText: effectiveDark ? '#7DD3FC' : 'var(--color-primary, #2563EB)',
    ctaBg: 'var(--bg-button-primary, linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%))',
    ctaText: 'var(--text-button-primary, #FFFFFF)',
    stopBg: 'linear-gradient(135deg, #E11D48 0%, #D97706 100%)',
    stopText: '#FFFFFF',
    dividerColor: effectiveDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(15, 23, 42, 0.14)',
    badgeBg: effectiveDark
      ? 'var(--ums-navigation-bg, rgba(15, 23, 42, 0.90))'
      : 'var(--ums-navigation-bg, rgba(255, 255, 255, 0.92))',
    badgeBorder: effectiveDark
      ? '1px solid var(--ums-navigation-border, rgba(255, 255, 255, 0.20))'
      : '1px solid var(--ums-navigation-border, rgba(15, 23, 42, 0.14))',
    badgeText: effectiveDark ? 'var(--text-primary, #F8FAFC)' : 'var(--text-primary, #0F172A)',
    fallbackBg: effectiveDark
      ? 'linear-gradient(145deg, #0F172A 0%, #1E293B 100%)'
      : 'linear-gradient(145deg, #F1F5F9 0%, #E2E8F0 100%)',
  };
}

export interface VideoStatusBadgeProps {
  id?: string;
  label: string;
  isActiveSecondary: boolean;
  className?: string;
}

export const VideoStatusBadge: React.FC<VideoStatusBadgeProps> = ({
  id,
  label,
  isActiveSecondary,
  className,
}) => {
  const tokens = useMaterialControlTokens();
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold pointer-events-none select-none',
        className
      )}
      style={{
        background: tokens.badgeBg,
        border: tokens.badgeBorder,
        color: tokens.badgeText,
        boxShadow: '0 4px 12px rgba(2, 6, 23, 0.16)',
        backdropFilter: tokens.capsuleBlur,
        WebkitBackdropFilter: tokens.capsuleBlur,
      }}
    >
      <span
        aria-hidden="true"
        className="w-2 h-2 rounded-full shrink-0"
        style={{
          background: isActiveSecondary ? '#D97706' : '#0284C7',
        }}
      />
      <span id={id} className="truncate max-w-[200px] sm:max-w-[260px]">
        {label}
      </span>
    </div>
  );
};

export interface VideoControlCapsuleProps {
  isSecondaryActive: boolean;
  isSecondaryReady: boolean;
  isMuted: boolean;
  primaryPlayLabel: string;
  secondaryStopLabel: string;
  loadingLabel: string;
  muteLabel: string;
  unmuteLabel: string;
  onToggleMute: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onPlaySecondary: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onStopSecondary: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onWarmUp?: () => void;
  groupId?: string;
  soundBtnId?: string;
  playBtnId?: string;
  playTitle?: string;
  stopTitle?: string;
  circularIconOnlyPlay?: boolean;
  className?: string;
}

export const VideoControlCapsule: React.FC<VideoControlCapsuleProps> = ({
  isSecondaryActive,
  isSecondaryReady,
  isMuted,
  primaryPlayLabel,
  secondaryStopLabel,
  loadingLabel,
  muteLabel,
  unmuteLabel,
  onToggleMute,
  onPlaySecondary,
  onStopSecondary,
  onWarmUp,
  groupId,
  soundBtnId,
  playBtnId,
  playTitle,
  stopTitle,
  circularIconOnlyPlay = false,
  className,
}) => {
  const { activeMaterial } = useTheme();
  const tokens = useMaterialControlTokens();
  const useUmsCssSurface = Boolean(activeMaterial && activeMaterial.id !== 'porcelain-ceramic');
  const [isAudioNoticeOpen, setIsAudioNoticeOpen] = useState(false);

  const handlePlayClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onWarmUp?.();
    setIsAudioNoticeOpen(true);
  };

  const handleConfirmVideoAudio = () => {
    setIsAudioNoticeOpen(false);
    const syntheticEvent = {
      stopPropagation: () => {},
      preventDefault: () => {},
    } as React.MouseEvent<HTMLButtonElement>;
    onPlaySecondary(syntheticEvent);
  };

  return (
    <div
      id={groupId}
      onMouseEnter={onWarmUp}
      onFocus={onWarmUp}
      onTouchStart={onWarmUp}
      style={
        useUmsCssSurface
          ? { color: tokens.capsuleText }
          : {
              background: tokens.capsuleBg,
              border: tokens.capsuleBorder,
              color: tokens.capsuleText,
              boxShadow: tokens.capsuleShadow,
              backdropFilter: tokens.capsuleBlur,
              WebkitBackdropFilter: tokens.capsuleBlur,
            }
      }
      className={cn(
        'video-material-capsule relative inline-flex items-center gap-1 rounded-full border p-1 transition-transform duration-200 hover:scale-[1.02] max-w-full',
        className
      )}
    >
      <button
        id={soundBtnId}
        type="button"
        onClick={onToggleMute}
        title={isMuted ? unmuteLabel : muteLabel}
        aria-label={isMuted ? unmuteLabel : muteLabel}
        aria-pressed={!isMuted}
        style={
          useUmsCssSurface
            ? { color: tokens.iconBtnText }
            : {
                background: tokens.iconBtnBg,
                border: tokens.iconBtnBorder,
                color: tokens.iconBtnText,
              }
        }
        className="video-material-capsule-icon-btn ums-surface-btn w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4 shrink-0" />
        ) : (
          <Volume2 className="w-4 h-4 shrink-0" />
        )}
      </button>

      <span
        aria-hidden="true"
        className="w-[1px] h-5 mx-0.5 shrink-0"
        style={{ background: tokens.dividerColor }}
      />

      {!isSecondaryActive ? (
        <button
          id={playBtnId}
          type="button"
          onClick={handlePlayClick}
          title={playTitle || primaryPlayLabel}
          aria-label={playTitle || primaryPlayLabel}
          style={{
            background: tokens.ctaBg,
            color: tokens.ctaText,
          }}
          className={
            circularIconOnlyPlay
              ? 'w-9 h-9 sm:w-10 sm:h-10 rounded-full p-0 flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 hover:brightness-105 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400'
              : 'flex items-center gap-2 pr-3.5 sm:pr-4 pl-2 py-1.5 min-h-[36px] sm:min-h-[40px] rounded-full shadow-sm transition-transform duration-200 hover:brightness-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400'
          }
        >
          <Play
            className={
              circularIconOnlyPlay
                ? 'w-4 h-4 fill-current shrink-0 translate-x-[1px]'
                : 'w-3.5 h-3.5 fill-current shrink-0'
            }
          />
          {!circularIconOnlyPlay && (
            <span className="text-xs sm:text-sm font-bold tracking-wide whitespace-nowrap">
              {primaryPlayLabel}
            </span>
          )}
        </button>
      ) : (
        <button
          id={playBtnId}
          type="button"
          onClick={onStopSecondary}
          title={stopTitle || secondaryStopLabel}
          aria-label={stopTitle || secondaryStopLabel}
          style={{
            background: tokens.stopBg,
            color: tokens.stopText,
          }}
          className={
            circularIconOnlyPlay
              ? 'w-9 h-9 sm:w-10 sm:h-10 rounded-full p-0 flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 hover:brightness-105 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
              : 'flex items-center gap-2 pr-3.5 sm:pr-4 pl-2 py-1.5 min-h-[36px] sm:min-h-[40px] rounded-full shadow-sm transition-transform duration-200 hover:brightness-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
          }
        >
          {!isSecondaryReady ? (
            <Loader2 className={circularIconOnlyPlay ? 'w-4 h-4 animate-spin shrink-0' : 'w-3.5 h-3.5 animate-spin shrink-0'} />
          ) : (
            <Square className={circularIconOnlyPlay ? 'w-3.5 h-3.5 fill-current shrink-0' : 'w-3 h-3 fill-current shrink-0'} />
          )}
          {!circularIconOnlyPlay && (
            <>
              <span className="text-xs sm:text-sm font-bold tracking-wide whitespace-nowrap">
                {!isSecondaryReady ? loadingLabel : secondaryStopLabel}
              </span>
              {isSecondaryReady && <AudioWaveform className="w-3.5 h-3.5 shrink-0 opacity-90" />}
            </>
          )}
        </button>
      )}

      <AudioHeadphoneNoticeModal
        isOpen={isAudioNoticeOpen}
        context="video"
        onConfirmWithAudio={handleConfirmVideoAudio}
        onCancel={() => setIsAudioNoticeOpen(false)}
      />
    </div>
  );
};

export interface VideoErrorFallbackProps {
  message: string;
  retryLabel: string;
  onRetry: () => void;
}

export const VideoErrorFallback: React.FC<VideoErrorFallbackProps> = ({
  message,
  retryLabel,
  onRetry,
}) => {
  const tokens = useMaterialControlTokens();
  return (
    <div
      style={{
        background: tokens.fallbackBg,
        color: tokens.capsuleText,
      }}
      className="absolute inset-0 z-[15] flex flex-col items-center justify-center gap-3 px-6 text-center"
    >
      <div
        style={{
          background: tokens.iconBtnBg,
          border: tokens.iconBtnBorder,
          color: tokens.iconBtnText,
        }}
        className="w-11 h-11 rounded-full flex items-center justify-center"
      >
        <VideoOff className="w-5 h-5" />
      </div>
      <p className="text-xs sm:text-sm font-medium m-0 max-w-xs leading-relaxed opacity-90">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        style={{
          background: tokens.ctaBg,
          color: tokens.ctaText,
        }}
        className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full text-xs font-bold shadow-md transition-transform hover:scale-105 active:scale-95 cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>{retryLabel}</span>
      </button>
    </div>
  );
};
