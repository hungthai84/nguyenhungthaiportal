import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Headphones, Volume2, VolumeX, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { SoundEngine } from '@/components/ui/SoundEngine';

export interface AudioHeadphoneNoticeModalProps {
  isOpen: boolean;
  context?: 'horoscope' | 'video';
  variant?: 'modal' | 'inline';
  title?: string;
  description?: string;
  onConfirmWithAudio: () => void;
  onConfirmMuted?: () => void;
  onCancel: () => void;
}

export const AudioHeadphoneNoticeModal: React.FC<AudioHeadphoneNoticeModalProps> = ({
  isOpen,
  context = 'video',
  variant = 'modal',
  title,
  description,
  onConfirmWithAudio,
  onConfirmMuted,
  onCancel,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;
  if (variant === 'modal' && typeof document === 'undefined') return null;

  const resolvedTitle =
    title ||
    (context === 'horoscope'
      ? isEn
        ? 'Audio Playback Notice'
        : 'Thông báo phát âm thanh'
      : isEn
        ? 'Video Audio Notice'
        : 'Cảnh báo phát âm thanh');

  const resolvedDescription =
    description ||
    (context === 'horoscope'
      ? isEn
        ? 'Opening the Celestial Compass will play narration audio. Please wear headphones or adjust your volume for the best experience.'
        : 'Khi mở La Bàn Thiên Cơ, hệ thống sẽ tự động phát âm thanh thuyết minh. Bạn nên đeo tai nghe hoặc điều chỉnh âm lượng phù hợp nếu muốn có trải nghiệm trọn vẹn hơn.'
      : isEn
        ? 'This video plays with sound enabled. Please wear headphones or check your device volume before continuing.'
        : 'Video sắp phát kèm âm thanh. Vui lòng đeo tai nghe hoặc kiểm tra âm lượng thiết bị nếu bạn đang ở không gian chung.');

  const isInline = variant === 'inline';

  const cardNode = (
    <div
      role={isInline ? 'region' : undefined}
      aria-labelledby="audio-headphone-notice-title"
      aria-describedby="audio-headphone-notice-desc"
      data-subcard={isInline ? 'true' : undefined}
      data-card-level={isInline ? '3' : undefined}
      onClick={(e) => e.stopPropagation()}
      style={{
        background: isInline
          ? 'var(--ums-subcard-bg, var(--scroll-block-bg, var(--bg-subcard, var(--bg-card))))'
          : 'var(--bg-card, #0F172A)',
        borderColor: isInline
          ? 'var(--ums-subcard-border, var(--scroll-block-border, var(--border-subcard)))'
          : 'var(--border-card, rgba(148, 163, 184, 0.28))',
        color: isInline ? 'var(--scroll-text, var(--text-primary))' : 'var(--text-primary, #F8FAFC)',
        boxShadow: isInline
          ? 'var(--ums-subcard-shadow, var(--scroll-block-shadow, var(--shadow-subcard)))'
          : '0 24px 56px -12px rgba(2, 6, 23, 0.55)',
        backdropFilter: isInline ? 'var(--ums-subcard-backdrop, none)' : undefined,
        WebkitBackdropFilter: isInline ? 'var(--ums-subcard-backdrop, none)' : undefined,
        borderRadius: isInline ? 'var(--radius-card, 14px)' : 'var(--radius-card, 14px)',
      }}
      className={`relative w-full border text-left select-none ${
        isInline
          ? 'sub-card max-w-[500px] mx-auto my-auto p-4 sm:p-5'
          : 'max-w-[420px] p-5 sm:p-6 font-play'
      }`}
    >
      <button
        type="button"
        onClick={() => {
          SoundEngine.playTap();
          onCancel();
        }}
        aria-label={isEn ? 'Close notice' : 'Đóng thông báo'}
        style={{
          background: isInline
            ? 'var(--ums-button-bg, var(--scroll-btn-bg, var(--bg-button-secondary)))'
            : 'var(--bg-subcard, rgba(148, 163, 184, 0.14))',
          borderColor: isInline
            ? 'var(--ums-button-border, var(--scroll-btn-border, var(--border-subcard)))'
            : 'var(--border-subcard, rgba(148, 163, 184, 0.25))',
          color: isInline ? 'var(--scroll-muted, var(--text-secondary))' : 'var(--text-secondary, #94A3B8)',
        }}
        className="ums-surface-btn absolute top-3.5 right-3.5 w-8 h-8 rounded-full border flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-start gap-3.5 pr-8">
        <div
          style={{
            background: 'var(--bg-button-primary, linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%))',
            color: 'var(--text-button-primary, #FFFFFF)',
          }}
          className="w-11 h-11 rounded-[var(--radius-subcard,12px)] flex items-center justify-center shrink-0 shadow-md"
        >
          <Headphones className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3
            id="audio-headphone-notice-title"
            className="typo-h4 font-bold m-0 leading-snug"
            style={{ color: isInline ? 'var(--scroll-heading, var(--text-heading, var(--text-primary)))' : 'var(--text-heading, var(--text-primary))' }}
          >
            {resolvedTitle}
          </h3>
          <p
            id="audio-headphone-notice-desc"
            className="typo-body-sm m-0 mt-1.5 leading-relaxed"
            style={{ color: isInline ? 'var(--scroll-text, var(--text-secondary))' : 'var(--text-secondary)' }}
          >
            {resolvedDescription}
          </p>
        </div>
      </div>

      <div
        data-mini-card={isInline ? 'true' : undefined}
        className="mt-4 px-3 py-2.5 rounded-[var(--radius-subcard,10px)] border flex items-center gap-2.5 typo-caption"
        style={{
          background: isInline
            ? 'var(--ums-mini-bg, var(--surface-nested-bg, var(--bg-subcard)))'
            : 'var(--bg-subcard, rgba(148, 163, 184, 0.08))',
          borderColor: isInline
            ? 'var(--ums-mini-border, var(--border-subcard))'
            : 'var(--border-subcard, rgba(148, 163, 184, 0.2))',
          color: isInline ? 'var(--scroll-muted, var(--text-secondary))' : 'var(--text-secondary)',
        }}
      >
        <Volume2
          className="w-4 h-4 shrink-0"
          style={{ color: isInline ? 'var(--scroll-meta, var(--text-link, var(--color-primary)))' : 'var(--text-link, var(--color-primary, #38BDF8))' }}
        />
        <span>
          {isEn
            ? 'Tip: Using headphones is recommended for clearer voice narration.'
            : 'Gợi ý: Bạn có thể đeo tai nghe để nghe âm thanh rõ ràng và riêng tư hơn.'}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            SoundEngine.playTap();
            onCancel();
          }}
          style={{
            background: isInline
              ? 'var(--ums-button-bg, var(--scroll-btn-bg, var(--bg-button-secondary)))'
              : 'var(--bg-subcard, rgba(148, 163, 184, 0.12))',
            borderColor: isInline
              ? 'var(--ums-button-border, var(--scroll-btn-border, var(--border-subcard)))'
              : 'var(--border-subcard, rgba(148, 163, 184, 0.25))',
            color: isInline ? 'var(--scroll-muted, var(--text-secondary))' : 'var(--text-secondary)',
          }}
          className="ums-surface-btn h-9 px-3.5 rounded-full border typo-button font-semibold transition-opacity hover:opacity-90 cursor-pointer"
        >
          {isEn ? 'Cancel' : 'Để sau'}
        </button>

        {onConfirmMuted && (
          <button
            type="button"
            onClick={() => {
              SoundEngine.playTap();
              onConfirmMuted();
            }}
            style={{
              background: isInline
                ? 'var(--ums-button-bg, var(--scroll-btn-bg, var(--bg-button-secondary)))'
                : 'var(--bg-subcard, rgba(148, 163, 184, 0.16))',
              borderColor: isInline
                ? 'var(--ums-button-border, var(--scroll-btn-border, var(--border-subcard)))'
                : 'var(--border-subcard, rgba(148, 163, 184, 0.3))',
              color: isInline ? 'var(--scroll-text, var(--text-primary))' : 'var(--text-primary)',
            }}
            className="ums-surface-btn h-9 px-3.5 rounded-full border inline-flex items-center gap-1.5 typo-button font-semibold transition-opacity hover:opacity-90 cursor-pointer"
          >
            <VolumeX className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? 'Open Muted' : 'Mở không tiếng'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            SoundEngine.playTap();
            onConfirmWithAudio();
          }}
          style={{
            background: 'var(--bg-button-primary, linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%))',
            color: 'var(--text-button-primary, #FFFFFF)',
          }}
          className="h-9 px-4 rounded-full inline-flex items-center gap-1.5 typo-button font-bold shadow-md transition-transform hover:brightness-105 active:scale-95 cursor-pointer"
        >
          <Headphones className="w-3.5 h-3.5 shrink-0" />
          <span>
            {context === 'horoscope'
              ? isEn
                ? 'Continue & Listen'
                : 'Tiếp tục & Nghe'
              : isEn
                ? 'Play Video'
                : 'Tiếp tục phát'}
          </span>
        </button>
      </div>
    </div>
  );

  if (isInline) {
    return cardNode;
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="audio-headphone-notice-title"
      aria-describedby="audio-headphone-notice-desc"
      onClick={(e) => {
        e.stopPropagation();
        onCancel();
      }}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150"
    >
      {cardNode}
    </div>,
    document.body
  );
};

export default AudioHeadphoneNoticeModal;
