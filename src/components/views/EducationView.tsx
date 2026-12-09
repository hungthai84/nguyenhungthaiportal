'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import { formatCardTitle } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';
import { BlurUpImage } from '@/components/ui/BlurUpImage';
import { PageBannerCard } from '@/components/common/PageBannerCard';
import { EducationReadingRoom } from './education/EducationReadingRoom';
import {
  EDUCATION_COURSES,
  EducationCourse,
  CREDENTIAL_VERIFICATION_MAP,
} from '@/data/education';
import { SiteTheme } from '@/types';
import { SoundEngine } from '@/components/ui/SoundEngine';

// Map kỹ năng đầu ra khóa học sang ID kỹ năng tương ứng trong Ma trận SWOT (SkillsView)
const mapEducationSkillToSwot = (skill: string): { skillId: string; quadrant: 'S' | 'W' | 'O' | 'T' } => {
  const norm = (skill || '').toLowerCase();
  if (norm.includes('ui/ux') || norm.includes('web dev') || norm.includes('responsive')) {
    return { skillId: 'w-6', quadrant: 'W' };
  }
  if (norm.includes('ai agent') || norm.includes('gemini') || norm.includes('prompt') || norm.includes('rag') || norm.includes('automation')) {
    return { skillId: 'o-1', quadrant: 'O' };
  }
  if (norm.includes('data analytics') || norm.includes('power bi') || norm.includes('dashboard') || norm.includes('dax')) {
    return { skillId: 'o-5', quadrant: 'O' };
  }
  if (norm.includes('kpi') || norm.includes('sla') || norm === 'operations') {
    return { skillId: 's-3', quadrant: 'S' };
  }
  if (norm.includes('risk') || norm.includes('crisis') || norm.includes('escalation') || norm.includes('retention')) {
    return { skillId: 's-6', quadrant: 'S' };
  }
  if (norm.includes('sop') || norm.includes('process') || norm.includes('lean')) {
    return { skillId: 's-5', quadrant: 'S' };
  }
  if (norm.includes('project management') || norm === 'wbs' || norm.includes('budget')) {
    return { skillId: 'w-4', quadrant: 'W' };
  }
  if (norm.includes('cross-functional')) {
    return { skillId: 't-6', quadrant: 'T' };
  }
  if (norm.includes('executive') || norm.includes('strategy') || norm.includes('strategic') || norm.includes('leadership')) {
    return { skillId: 'w-3', quadrant: 'W' };
  }
  if (norm.includes('change management')) {
    return { skillId: 'o-2', quadrant: 'O' };
  }
  if (
    norm.includes('organization') ||
    norm.includes('management') ||
    norm.includes('team') ||
    norm.includes('supervision') ||
    norm.includes('delegation') ||
    norm.includes('train') ||
    norm.includes('curriculum') ||
    norm.includes('facilitation') ||
    norm.includes('coaching') ||
    norm.includes('sư phạm') ||
    norm.includes('giảng dạy') ||
    norm.includes('onboarding') ||
    norm.includes('evaluation') ||
    norm.includes('assessment') ||
    norm.includes('recruit') ||
    norm.includes('talent') ||
    norm.includes('sourcing') ||
    norm.includes('cost-per-hire') ||
    norm.includes('employer') ||
    norm.includes('c&b')
  ) {
    return { skillId: 's-4', quadrant: 'S' };
  }
  if (
    norm.includes('presentation') ||
    norm.includes('speaking') ||
    norm.includes('pitch') ||
    norm.includes('storytelling') ||
    norm.includes('body language') ||
    norm.includes('interview') ||
    norm.includes('star')
  ) {
    return { skillId: 'w-2', quadrant: 'W' };
  }
  if (
    norm.includes('software') ||
    norm.includes('information technology') ||
    norm.includes('computer science') ||
    norm.includes('system analysis') ||
    norm.includes('database') ||
    norm.includes('sql') ||
    norm.includes('network') ||
    norm.includes('architecture') ||
    norm.includes('ccna') ||
    norm.includes('routing') ||
    norm.includes('switching') ||
    norm.includes('tcp/ip') ||
    norm.includes('vlan') ||
    norm.includes('mcsa') ||
    norm.includes('windows') ||
    norm.includes('active directory') ||
    norm.includes('system admin') ||
    norm.includes('infrastructure')
  ) {
    return { skillId: 'o-6', quadrant: 'O' };
  }
  if (norm.includes('call center') || norm.includes('voip') || norm.includes('telecom') || norm.includes('complaint') || norm.includes('crm') || norm.includes('customer care') || norm.includes('de-escalation')) {
    return { skillId: 's-2', quadrant: 'S' };
  }
  if (norm.includes('empathy') || norm.includes('voice etiquette') || norm.includes('service recovery')) {
    return { skillId: 'w-1', quadrant: 'W' };
  }
  return { skillId: 's-1', quadrant: 'S' };
};

export interface EducationViewProps {
  currentTheme?: SiteTheme;
}

export const EducationView: React.FC<EducationViewProps> = () => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);
  const [verifyingCourse, setVerifyingCourse] = useState<EducationCourse | null>(null);
  const [copiedCredentialId, setCopiedCredentialId] = useState<string | null>(null);

  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);
  const [lightboxImage, setLightboxImage] = useState<string>('');
  const [lightboxTitle, setLightboxTitle] = useState<string>('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.key !== 'Escape') return;
      if (isLightboxOpen) {
        e.preventDefault();
        setIsLightboxOpen(false);
      } else if (verifyingCourse) {
        e.preventDefault();
        setVerifyingCourse(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, verifyingCourse]);

  const handleNavigateSkillToSwot = useCallback((skill: string) => {
    SoundEngine.playTap();
    const target = mapEducationSkillToSwot(skill);
    try {
      sessionStorage.setItem('hungthai_focus_swot_skill', JSON.stringify(target));
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent('app:navigate-tab', { detail: 6 }));
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('app:focus-swot-skill', { detail: target }));
    }, 80);
  }, []);

  const handleOpenVerifyModal = useCallback((course: EducationCourse, e?: React.MouseEvent) => {
    e?.stopPropagation();
    SoundEngine.playTap();
    setVerifyingCourse(course);
  }, []);

  const handleCopyCredential = async (credId: string) => {
    SoundEngine.playTap();
    try {
      await navigator.clipboard.writeText(credId);
      setCopiedCredentialId(credId);
      window.setTimeout(() => setCopiedCredentialId(null), 2000);
    } catch {
      // Fallback ignore
    }
  };

  const handleOpenLightbox = useCallback((imgSrc: string, title: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    SoundEngine.playTap();
    setLightboxImage(imgSrc);
    setLightboxTitle(title);
    setIsLightboxOpen(true);
  }, []);

  return (
    <div
      id="education-page-container"
      data-element-name="Trang Học Vấn & Bằng Cấp"
      data-element-type="container"
      data-element-page="education"
      data-element-parent="global-content-viewport"
      className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-start p-0 gap-[15px] overflow-visible no-scrollbar font-play select-none text-left rounded-none box-border"
    >
      <div
        id="education-cards-track"
        data-element-name="Track căn giữa Học Vấn"
        data-element-type="container"
        data-element-page="education"
        data-element-parent="education-page-container"
        className="page-cards-track min-w-0 max-w-full overflow-visible"
      >
        <div
          id="education-main-card"
          data-main-card="true"
          data-shell-surface="main"
          data-floating-surface="main"
          data-card-level="1"
          data-card-type="hero"
          data-card-surface="glass"
          data-card-elevation="floating"
          data-card-interaction="static"
          data-detail-open={isDetailOpen ? 'true' : 'false'}
          data-bookshelf-mode={isDetailOpen ? 'false' : 'true'}
          data-element-name="Card học vấn"
          data-element-type="card"
          data-element-page="education"
          data-element-parent="education-cards-track"
          className="page-main-card floating-glass-surface floating-surface--main relative mx-auto flex h-full min-h-0 max-h-full w-[var(--home-main-card-w,min(calc(100vw_-_32px),var(--main-card-target-w,1200px)))] max-w-full shrink-0 flex-col justify-start gap-0 overflow-hidden p-0 text-left font-play"
        >
          <div
            id="education-main-scroll-viewport"
            className="main-card-scroll-viewport w-full max-w-full min-w-0 h-full flex-1 min-h-0 flex flex-col items-stretch justify-start overflow-hidden no-scrollbar box-border"
          >
            <div className="relative flex-1 min-h-0 w-full flex flex-col overflow-hidden">
              <EducationReadingRoom
                courses={EDUCATION_COURSES}
                verificationMap={CREDENTIAL_VERIFICATION_MAP}
                isEn={isEn}
                disableEscapeKey={isLightboxOpen || Boolean(verifyingCourse)}
                onDetailStateChange={setIsDetailOpen}
                onNavigateSkillToSwot={handleNavigateSkillToSwot}
                onOpenVerifyModal={handleOpenVerifyModal}
                onOpenLightbox={handleOpenLightbox}
              />
            </div>
          </div>
        </div>
      </div>

      {/* POPUP KIỂM TRA MÃ CHỨNG CHỈ & TRA CỨU TRỰC TUYẾN (CREDENTIAL VERIFICATION MODAL) */}
      {verifyingCourse && (() => {
        const verifyInfo = CREDENTIAL_VERIFICATION_MAP[verifyingCourse.id];
        if (!verifyInfo) return null;
        const isCopied = copiedCredentialId === verifyInfo.credentialId;

        return (
          <div
            onClick={() => setVerifyingCourse(null)}
            style={{
              background: 'var(--bg-modal-backdrop)',
              backdropFilter: 'blur(var(--blur-modal, 6px))',
              WebkitBackdropFilter: 'blur(var(--blur-modal, 6px))',
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={formatCardTitle(verifyingCourse.title)}
              onClick={(e) => e.stopPropagation()}
              data-element-type="card"
              className="theme-modal-card relative w-full max-w-md rounded-[14px] p-[15px] shadow-2xl flex flex-col gap-[15px]"
            >
              <div className="flex items-start justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--border-subcard)' }}>
                <div className="card-header-sync flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400">
                  <WebIcon name="shield-check" className="w-5 h-5 shrink-0" />
                  <div>
                    <span className="typo-label font-mono tracking-wider text-emerald-600 dark:text-emerald-400 block">
                      {isEn ? 'Digital Credential Verification' : 'Chứng chỉ xác thực số • Digital Credential'}
                    </span>
                    <h3 className="typo-popup-title card-title-synced font-play text-emerald-600 dark:text-emerald-400" data-card-title="true">
                      {formatCardTitle(verifyingCourse.title)}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setVerifyingCourse(null)}
                  aria-label={isEn ? 'Close' : 'Đóng'}
                  className="theme-modal-close p-1 rounded-full transition cursor-pointer"
                >
                  <WebIcon name="cancel" className="w-4 h-4" />
                </button>
              </div>

              <div className="theme-modal-subcard p-[15px] rounded-[14px] flex flex-col gap-[15px] typo-body-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium" style={{ color: 'var(--text-muted)' }}>
                    {isEn ? 'Credential ID:' : 'Mã chứng chỉ số:'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <code className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-mono typo-badge border border-emerald-400/30">
                      {verifyInfo.credentialId}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyCredential(verifyInfo.credentialId)}
                      className="theme-modal-close p-1 rounded-[14px] transition cursor-pointer"
                      title={isEn ? 'Copy credential ID' : 'Sao chép mã chứng chỉ'}
                    >
                      {isCopied ? <WebIcon name="check" className="w-3.5 h-3.5 text-emerald-500" /> : <WebIcon name="copy" className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium" style={{ color: 'var(--text-muted)' }}>
                    {isEn ? 'Issuer:' : 'Tổ chức cấp:'}
                  </span>
                  <span className="font-semibold text-right">{verifyInfo.organization}</span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium" style={{ color: 'var(--text-muted)' }}>
                    {isEn ? 'Registry:' : 'Hệ thống đăng ký:'}
                  </span>
                  <span className="font-semibold text-right" style={{ color: 'var(--accent-cyan, var(--color-primary))' }}>{verifyInfo.registryName}</span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium" style={{ color: 'var(--text-muted)' }}>
                    {isEn ? 'Year & Code:' : 'Năm cấp & Mã hồ sơ:'}
                  </span>
                  <span className="font-mono font-semibold">
                    {isEn ? `Year ${verifyingCourse.year}` : `Năm ${verifyingCourse.year}`} ({verifyingCourse.code})
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t" style={{ borderColor: 'var(--border-subcard)' }}>
                  <span className="font-medium" style={{ color: 'var(--text-muted)' }}>
                    {isEn ? 'Status:' : 'Trạng thái xác thực:'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                    <WebIcon name="check-circle-02" className="w-3.5 h-3.5" />
                    <span>{verifyInfo.status}</span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={verifyInfo.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => SoundEngine.playTap()}
                  className="flex-1 py-2 px-3 rounded-full typo-button font-play text-white bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700 shadow-md transition flex items-center justify-center gap-1.5"
                >
                  <span>{isEn ? 'Verify Online' : 'Tra cứu trực tuyến'}</span>
                  <WebIcon name="external-link" className="w-3.5 h-3.5" />
                </a>

                {verifyingCourse.image && (
                  <button
                    type="button"
                    onClick={() => {
                      const img = verifyingCourse.image;
                      const title = verifyingCourse.title;
                      setVerifyingCourse(null);
                      handleOpenLightbox(img, title);
                    }}
                    className="theme-modal-close py-2 px-3 rounded-full typo-button font-play transition cursor-pointer flex items-center gap-1"
                  >
                    <WebIcon name="maximize" className="w-3.5 h-3.5" />
                    <span>{isEn ? 'View Original' : 'Xem bản gốc'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* LIGHTBOX PHÓNG TO ẢNH BẰNG CẤP FULL MÀN HÌNH */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxTitle}
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-xl animate-in zoom-in-95 duration-200 cursor-zoom-out"
        >
          <div className="relative max-w-4xl max-h-[92vh] flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              aria-label={isEn ? 'Close Lightbox' : 'Đóng Lightbox'}
              className="absolute -top-10 right-0 p-1.5 rounded-full bg-white/20 hover:bg-rose-600 text-white transition cursor-pointer"
              title={isEn ? 'Close Lightbox' : 'Đóng Lightbox'}
            >
              <WebIcon name="cancel" className="w-6 h-6" />
            </button>
            <BlurUpImage
              src={lightboxImage}
              alt={lightboxTitle}
              priority="eager"
              variant="contain"
              className="max-w-full max-h-[82vh] object-contain rounded-[var(--radius-card,14px)] shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-white/20 select-none pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            />
            <p className="mt-3 typo-body font-play font-semibold text-white/90 drop-shadow-md text-center">
              {lightboxTitle}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default EducationView;