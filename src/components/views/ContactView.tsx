'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import { BentoCard } from '@/components/ui/BentoCard';
import { useLanguage } from '@/context/LanguageContext';
import { useToast } from '@/components/ui/Toast';
import { VideoBanner } from '@/components/common/VideoBanner';
import { getDefaultBannerVideoConfig } from '@/data/driveBannerDefaults';
import { SoundEngine } from '@/components/ui/SoundEngine';

const GOOGLE_CALENDAR_BOOKING_URL =
  'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1a3Mw_pkdsalTQ8K30r6bUr8UJ1591ZRowrMZn07qSE1n9QBEoQ06TGv9p3MCKctU-tQ2Z-0ma?gv=true';

const DIRECT_CONTACT = {
  email: 'hungthai84@gmail.com',
  phoneDisplay: '+84 0909 097 882',
  phoneRaw: '0909097882',
  zaloUrl: 'https://zalo.me/0909097882',
  mailUrl: 'mailto:hungthai84@gmail.com?subject=Dat%20lich%20trao%20doi%20-%20Nguyen%20Hung%20Thai',
};

type CopyField = 'booking' | 'email' | 'phone' | null;

export interface ContactViewProps {
  currentTheme?: string;
  onShowNotification?: (msg: string) => void;
}

export const ContactView: React.FC<ContactViewProps> = React.memo(
  ({ currentTheme = 'liquid-glass', onShowNotification }) => {
    void currentTheme;
    const { language } = useLanguage();
    const { showToast } = useToast();
    const isEn = language === 'en';
    const contactBannerVideo = getDefaultBannerVideoConfig('contact');

    const [isCalendarLoaded, setIsCalendarLoaded] = useState(false);
    const [calendarReloadKey, setCalendarReloadKey] = useState(0);
    const [isCalendarExpanded, setIsCalendarExpanded] = useState(false);
    const [copiedField, setCopiedField] = useState<CopyField>(null);
    const copyResetTimerRef = useRef<number | null>(null);

    const notify = useCallback(
      (message: string) => {
        if (onShowNotification) {
          onShowNotification(message);
        } else {
          showToast(message);
        }
      },
      [onShowNotification, showToast]
    );

    // Safety fallback so loading overlay never stays stuck if a browser extension blocks iframe onLoad
    useEffect(() => {
      if (isCalendarLoaded) return;
      const timer = window.setTimeout(() => {
        setIsCalendarLoaded(true);
      }, 5000);
      return () => window.clearTimeout(timer);
    }, [isCalendarLoaded, calendarReloadKey]);

    useEffect(() => {
      return () => {
        if (copyResetTimerRef.current !== null) {
          window.clearTimeout(copyResetTimerRef.current);
        }
      };
    }, []);

    const handleCopy = useCallback(
      (field: Exclude<CopyField, null>, value: string, label: string) => {
        SoundEngine.playTap();
        const finalize = () => {
          setCopiedField(field);
          if (copyResetTimerRef.current !== null) {
            window.clearTimeout(copyResetTimerRef.current);
          }
          copyResetTimerRef.current = window.setTimeout(() => {
            setCopiedField(null);
            copyResetTimerRef.current = null;
          }, 2000);
          notify(
            isEn ? `Copied ${label}` : `Đã sao chép ${label}`
          );
        };

        if (navigator.clipboard?.writeText) {
          navigator.clipboard
            .writeText(value)
            .then(finalize)
            .catch(() => {
              const area = document.createElement('textarea');
              area.value = value;
              area.style.position = 'fixed';
              area.style.opacity = '0';
              document.body.appendChild(area);
              area.select();
              document.execCommand('copy');
              document.body.removeChild(area);
              finalize();
            });
        } else {
          const area = document.createElement('textarea');
          area.value = value;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
          finalize();
        }
      },
      [isEn, notify]
    );

    const handleReloadCalendar = useCallback(() => {
      SoundEngine.playTap();
      setIsCalendarLoaded(false);
      setCalendarReloadKey((prev) => prev + 1);
      notify(isEn ? 'Refreshing Google Calendar...' : 'Đang tải lại lịch hẹn Google Calendar...');
    }, [isEn, notify]);

    const handleToggleExpand = useCallback(() => {
      SoundEngine.playTap();
      setIsCalendarExpanded((prev) => !prev);
    }, []);

    return (
      <div
        id="contact-page-container"
        data-element-name="Trang Đặt lịch hẹn & Liên hệ"
        data-element-type="container"
        data-element-page="contact"
        data-element-parent="global-content-viewport"
        data-no-wheel-horizontal="true"
        className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-start p-0 gap-[15px] overflow-visible no-scrollbar font-play text-left rounded-[var(--radius-global,var(--radius-main,14px))] text-[var(--text-primary)] box-border"
      >
        <div
          id="contact-cards-track"
          data-element-name="Track căn giữa Liên hệ"
          data-element-type="container"
          data-element-page="contact"
          data-element-parent="contact-page-container"
          className="page-cards-track"
        >
          <div
            id="contact-main-card"
            data-main-card="true"
            data-shell-surface="main"
            data-floating-surface="main"
            data-card-level="1"
            data-card-type="hero"
            data-card-surface="glass"
            data-card-elevation="floating"
            data-card-interaction="static"
            data-element-name="Thẻ chính Trang Đặt lịch hẹn"
            data-element-type="card"
            data-element-page="contact"
            data-element-parent="contact-cards-track"
            className="page-main-card floating-glass-surface floating-surface--main relative flex flex-col justify-start p-[var(--main-card-padding,20px)] gap-0 rounded-[var(--radius-global,var(--radius-main,14px))] overflow-hidden box-border"
            style={{
              padding: 'var(--main-card-padding, 20px)',
              gap: '0px',
              borderRadius: 'var(--radius-global, var(--radius-main, 14px))',
            }}
          >
            <div
              id="contact-main-scroll-viewport"
              data-no-wheel-horizontal="true"
              className="main-card-scroll-viewport w-full h-full flex-1 min-h-0 min-w-0 flex flex-col items-stretch justify-start overflow-hidden no-scrollbar box-border"
            >
              <div
                id="contact-main-content"
                data-element-parent="contact-main-card"
                className="w-full h-full min-h-0 min-w-0 flex-1 flex flex-col lg:flex-row items-stretch justify-start gap-2.5 sm:gap-3 lg:gap-[15px] overflow-hidden box-border"
              >
                {/* 0. HERO BANNER ĐẶT LỊCH HẸN & LIÊN HỆ — GỌN TRÊN MOBILE/TABLET, DỌC BÊN TRÁI TRÊN DESKTOP */}
                {!isCalendarExpanded && (
                  <section
                    id="contact-hero-banner"
                    data-element-name="Banner card Đặt lịch hẹn"
                    data-element-type="banner-card"
                    data-element-page="contact"
                    data-section-card="true"
                    data-card-level="2"
                    data-card-type="hero"
                    data-card-surface="glass"
                    data-card-elevation="elevated"
                    data-card-interaction="static"
                    data-banner-orientation="vertical-left"
                    className="banner-card hero-banner group w-full lg:w-[248px] xl:w-[264px] lg:min-w-[248px] xl:min-w-[264px] lg:max-w-[248px] xl:max-w-[264px] h-auto lg:h-full lg:min-h-0 lg:max-h-full mx-0 rounded-[var(--radius-banner,14px)] overflow-hidden relative border text-[var(--text-primary)] shrink-0 flex flex-row lg:flex-col items-center lg:items-stretch justify-between gap-2 lg:gap-4 px-3.5 py-2.5 lg:p-[var(--space-card-padding,16px)] z-30 transition-all duration-300 box-border"
                    style={{
                      borderRadius: 'var(--radius-banner, 14px)',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div className="project-detail-banner-media absolute inset-0 z-0 rounded-[inherit] overflow-hidden pointer-events-none">
                      <VideoBanner
                        videoId={contactBannerVideo.videoId}
                        title={contactBannerVideo.title}
                        className="rounded-[inherit]"
                      />
                    </div>
                    <div className="project-detail-banner-scrim absolute inset-0 pointer-events-none rounded-[inherit] z-0" />

                    {/* Phần đầu: Tiêu đề (+ Câu trích dẫn chỉ hiện trên Desktop để không chiếm chiều cao màn nhỏ) */}
                    <div className="banner-header-row relative z-10 flex flex-col items-start justify-center lg:justify-start gap-1.5 lg:gap-2 flex-1 lg:flex-none min-w-0">
                      <div
                        className="card-header-sync flex items-center lg:items-start gap-2 w-full min-w-0"
                        style={{ color: 'var(--text-link, var(--color-primary))' }}
                      >
                        <WebIcon name="calendar" className="w-[19px] h-[19px] lg:w-[21px] lg:h-[21px] shrink-0 lg:mt-0.5" />
                        <h1
                          className="typo-h3 card-title-synced font-bold font-play not-italic tracking-tight truncate lg:whitespace-normal lg:break-words leading-snug m-0"
                          data-card-title="true"
                          style={{
                            fontWeight: 700,
                            textTransform: 'none',
                            fontStyle: 'normal',
                            transform: 'none',
                          }}
                        >
                          {isEn ? 'Booking & Appointment' : 'Đặt lịch hẹn & Kết nối'}
                        </h1>
                      </div>
                      <p
                        className="banner-quote hidden lg:block typo-h3 font-handwriting font-quote not-italic font-semibold select-none text-left whitespace-normal break-words overflow-visible w-full max-w-full m-0"
                        style={{
                          color: 'var(--text-secondary)',
                          fontFamily: "var(--font-quote, 'Dancing Script', cursive)",
                          fontWeight: 600,
                          fontStyle: 'normal',
                        }}
                      >
                        &quot;
                        {isEn
                          ? 'Ready to accompany and create sustainable CX value ♡'
                          : 'Sẵn sàng đồng hành, kiến tạo giá trị bền vững ♡'}
                        &quot;
                      </p>
                    </div>

                    {/* Nút thao tác nhanh dạng gọn khi < 1024px để dành tối đa chiều cao cho khung Google Calendar */}
                    <div className="relative z-20 flex lg:hidden items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            'booking',
                            GOOGLE_CALENDAR_BOOKING_URL,
                            isEn ? 'booking link' : 'liên kết đặt lịch'
                          )
                        }
                        aria-label={isEn ? 'Copy booking link' : 'Sao chép link đặt lịch'}
                        title={isEn ? 'Copy booking link' : 'Sao chép link đặt lịch'}
                        className="banner-control-pill h-8 px-2.5 inline-flex items-center justify-center gap-1.5 rounded-full transition-colors cursor-pointer typo-badge font-semibold whitespace-nowrap shrink-0"
                      >
                        <WebIcon
                          name={copiedField === 'booking' ? 'check' : 'copy'}
                          className="w-3.5 h-3.5 shrink-0"
                        />
                        <span className="hidden sm:inline">
                          {copiedField === 'booking'
                            ? isEn
                              ? 'Copied'
                              : 'Đã chép'
                            : isEn
                            ? 'Copy Link'
                            : 'Chép link'}
                        </span>
                      </button>

                      <a
                        href={DIRECT_CONTACT.zaloUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => SoundEngine.playTap()}
                        aria-label="Zalo / Hotline"
                        title={`Zalo / Hotline: ${DIRECT_CONTACT.phoneDisplay}`}
                        className="banner-control-pill w-8 h-8 inline-flex items-center justify-center rounded-full transition-colors cursor-pointer shrink-0"
                      >
                        <WebIcon name="phone" className="w-3.5 h-3.5 shrink-0" />
                      </a>

                      <a
                        href={DIRECT_CONTACT.mailUrl}
                        onClick={() => SoundEngine.playTap()}
                        aria-label="Email"
                        title={`Email: ${DIRECT_CONTACT.email}`}
                        className="banner-control-pill w-8 h-8 inline-flex items-center justify-center rounded-full transition-colors cursor-pointer shrink-0"
                      >
                        <WebIcon name="mail" className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    </div>

                    {/* Thông tin phiên hẹn gọn gàng + Kênh liên hệ trực tiếp (hiển thị đầy đủ trên Desktop >= 1024px, tự cuộn nếu cửa sổ thấp) */}
                    <div className="relative z-20 hidden lg:flex flex-col gap-3 mt-auto w-full min-w-0 overflow-y-auto no-scrollbar">
                      <dl className="grid grid-cols-1 gap-2 pt-2.5 border-t border-white/15 dark:border-white/10 text-[12.5px] leading-snug m-0">
                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <dt className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] opacity-90 shrink-0">
                            <WebIcon name="clock" className="w-3.5 h-3.5 shrink-0" />
                            <span>{isEn ? 'Duration' : 'Thời lượng'}</span>
                          </dt>
                          <dd className="font-semibold text-[var(--text-primary)] tabular-nums truncate m-0">
                            {isEn ? '30–60 min · 1:1' : '30–60 phút · 1:1'}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <dt className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] opacity-90 shrink-0">
                            <WebIcon name="video" className="w-3.5 h-3.5 shrink-0" />
                            <span>{isEn ? 'Format' : 'Hình thức'}</span>
                          </dt>
                          <dd className="font-semibold text-[var(--text-primary)] truncate m-0">
                            {isEn ? 'Google Meet / Direct' : 'Google Meet / Trực tiếp'}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <dt className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] opacity-90 shrink-0">
                            <WebIcon name="globe" className="w-3.5 h-3.5 shrink-0" />
                            <span>{isEn ? 'Time zone' : 'Múi giờ'}</span>
                          </dt>
                          <dd className="font-semibold text-[var(--text-primary)] tabular-nums truncate m-0">
                            GMT+7 · TP. HCM
                          </dd>
                        </div>
                      </dl>

                      {/* Kênh liên hệ nhanh + Nút thao tác */}
                      <div
                        id="contact-hero-banner-controls"
                        className="banner-desktop-controls relative z-30 flex flex-col gap-2 pt-2.5 border-t border-white/15 dark:border-white/10 w-full"
                      >
                        <div className="grid grid-cols-1 gap-1.5 w-full">
                          <div className="flex items-center gap-1 min-w-0">
                            <a
                              href={DIRECT_CONTACT.zaloUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => SoundEngine.playTap()}
                              className="banner-control-pill flex-1 min-w-0 min-h-9 inline-flex items-center justify-start gap-2 px-3 py-1.5 rounded-full transition-colors cursor-pointer typo-button font-semibold font-play whitespace-nowrap"
                              title={isEn ? 'Chat via Zalo / Call' : 'Liên hệ qua Zalo / Hotline'}
                            >
                              <WebIcon name="phone" className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate tabular-nums">
                                {DIRECT_CONTACT.phoneDisplay}
                              </span>
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(
                                  'phone',
                                  DIRECT_CONTACT.phoneRaw,
                                  isEn ? 'phone number' : 'số điện thoại'
                                )
                              }
                              aria-label={isEn ? 'Copy phone number' : 'Sao chép số điện thoại'}
                              title={isEn ? 'Copy phone number' : 'Sao chép số điện thoại'}
                              className="banner-control-pill w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-full transition-colors cursor-pointer"
                            >
                              <WebIcon
                                name={copiedField === 'phone' ? 'check' : 'copy'}
                                className="w-3.5 h-3.5 shrink-0"
                              />
                            </button>
                          </div>

                          <div className="flex items-center gap-1 min-w-0">
                            <a
                              href={DIRECT_CONTACT.mailUrl}
                              onClick={() => SoundEngine.playTap()}
                              className="banner-control-pill flex-1 min-w-0 min-h-9 inline-flex items-center justify-start gap-2 px-3 py-1.5 rounded-full transition-colors cursor-pointer typo-button font-semibold font-play whitespace-nowrap"
                              title={isEn ? 'Send email' : 'Gửi email trực tiếp'}
                            >
                              <WebIcon name="mail" className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{DIRECT_CONTACT.email}</span>
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy('email', DIRECT_CONTACT.email, 'Email')
                              }
                              aria-label={isEn ? 'Copy email address' : 'Sao chép địa chỉ email'}
                              title={isEn ? 'Copy email address' : 'Sao chép địa chỉ email'}
                              className="banner-control-pill w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-full transition-colors cursor-pointer"
                            >
                              <WebIcon
                                name={copiedField === 'email' ? 'check' : 'copy'}
                                className="w-3.5 h-3.5 shrink-0"
                              />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-1.5 w-full pt-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                'booking',
                                GOOGLE_CALENDAR_BOOKING_URL,
                                isEn ? 'booking link' : 'liên kết đặt lịch'
                              )
                            }
                            className="banner-control-pill w-full min-h-9 inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-full transition-colors cursor-pointer typo-button font-semibold font-play whitespace-nowrap"
                          >
                            <WebIcon
                              name={copiedField === 'booking' ? 'check' : 'copy'}
                              className="w-3.5 h-3.5 shrink-0"
                            />
                            <span className="truncate">
                              {copiedField === 'booking'
                                ? isEn
                                  ? 'Link Copied'
                                  : 'Đã sao chép link'
                                : isEn
                                ? 'Copy Booking Link'
                                : 'Sao chép link đặt lịch'}
                            </span>
                          </button>

                          <a
                            href={GOOGLE_CALENDAR_BOOKING_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => SoundEngine.playSelect()}
                            className="banner-control-pill w-full min-h-9 inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-full transition-colors cursor-pointer typo-button font-bold font-play whitespace-nowrap"
                          >
                            <WebIcon name="external-link" className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              {isEn ? 'Open Full Schedule' : 'Mở trang đặt lịch'}
                            </span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* 1. GOOGLE CALENDAR APPOINTMENT SCHEDULER — LUÔN NẰM GỌN 100% TRONG THẺ CHÍNH Ở MỌI KÍCH THƯỚC */}
                <BentoCard
                  as="div"
                  id="contact-info-container"
                  variant="info"
                  cardType="nested"
                  elevation="elevated"
                  surface="glass"
                  accent="indigo"
                  fxMode="minimal"
                  isDarkText={true}
                  data-element-name="Khung đặt lịch hẹn"
                  data-element-type="card"
                  data-section-card="true"
                  data-element-page="contact"
                  data-element-parent="contact-main-card"
                  className="flex-1 min-w-0 min-h-0 w-full h-full max-w-full max-h-full flex flex-col gap-2.5 sm:gap-3 overflow-hidden relative !p-3 sm:!p-3.5 lg:!p-4 box-border"
                >
                  {/* Thanh tiêu đề & công cụ gọn 1 dòng */}
                  <div className="relative z-10 flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subcard)] min-w-0 shrink-0">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-[var(--subcard-radius,10px)] bg-[var(--bg-subcard)] border border-[var(--border-subcard)] flex items-center justify-center shrink-0">
                        <WebIcon
                          name="calendar"
                          className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[var(--text-link,var(--color-primary))]"
                        />
                      </span>
                      <div className="flex flex-col min-w-0">
                        <h3 className="bento-card-subtitle font-bold text-[var(--text-heading,var(--text-primary))] truncate m-0 leading-tight">
                          {isEn
                            ? 'Google Calendar Appointment Schedule'
                            : 'Lịch hẹn trực tuyến Google Calendar'}
                        </h3>
                        <p className="hidden sm:block text-[12px] text-[var(--text-muted,var(--text-secondary))] truncate m-0 mt-0.5">
                          {isEn
                            ? 'Select an available slot · Instant confirmation & Google Meet link'
                            : 'Chọn khung giờ phù hợp · Xác nhận tự động qua email & Google Meet'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleReloadCalendar}
                        title={isEn ? 'Reload calendar' : 'Tải lại lịch'}
                        aria-label={isEn ? 'Reload calendar' : 'Tải lại lịch'}
                        className="inline-flex items-center justify-center gap-1.5 h-8 px-2 sm:px-2.5 rounded-[var(--subcard-radius,10px)] border border-[var(--border-subcard)] bg-[var(--bg-subcard)] text-[var(--text-secondary)] hover:text-[var(--text-heading,var(--text-primary))] transition-colors cursor-pointer typo-badge font-semibold whitespace-nowrap shrink-0"
                      >
                        <WebIcon
                          name="refresh-cw"
                          className={`w-3.5 h-3.5 shrink-0 ${!isCalendarLoaded ? 'animate-spin' : ''}`}
                        />
                        <span className="hidden sm:inline">
                          {isEn ? 'Refresh' : 'Tải lại'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleToggleExpand}
                        title={
                          isCalendarExpanded
                            ? isEn
                              ? 'Show booking sidebar'
                              : 'Hiện thông tin bên trái'
                            : isEn
                            ? 'Expand calendar view'
                            : 'Mở rộng khung lịch'
                        }
                        aria-label={
                          isCalendarExpanded
                            ? isEn
                              ? 'Show booking sidebar'
                              : 'Hiện thông tin bên trái'
                            : isEn
                            ? 'Expand calendar view'
                            : 'Mở rộng khung lịch'
                        }
                        aria-pressed={isCalendarExpanded}
                        className="hidden lg:inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-[var(--subcard-radius,10px)] border border-[var(--border-subcard)] bg-[var(--bg-subcard)] text-[var(--text-secondary)] hover:text-[var(--text-heading,var(--text-primary))] transition-colors cursor-pointer typo-badge font-semibold whitespace-nowrap shrink-0"
                      >
                        <WebIcon
                          name={isCalendarExpanded ? 'minimize-2' : 'maximize-2'}
                          className="w-3.5 h-3.5 shrink-0"
                        />
                        <span>
                          {isCalendarExpanded
                            ? isEn
                              ? 'Show Info'
                              : 'Hiện thông tin'
                            : isEn
                            ? 'Expand'
                            : 'Mở rộng'}
                        </span>
                      </button>

                      <a
                        href={GOOGLE_CALENDAR_BOOKING_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => SoundEngine.playSelect()}
                        title={isEn ? 'Open in new tab' : 'Mở trong tab mới'}
                        aria-label={isEn ? 'Open in new tab' : 'Mở trong tab mới'}
                        className="inline-flex items-center justify-center gap-1.5 h-8 px-2 sm:px-2.5 rounded-[var(--subcard-radius,10px)] border border-[var(--border-subcard)] bg-[var(--bg-subcard)] text-[var(--text-link,var(--color-primary))] hover:opacity-85 transition-opacity cursor-pointer typo-badge font-semibold whitespace-nowrap shrink-0"
                      >
                        <WebIcon name="external-link" className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden md:inline">
                          {isEn ? 'New Tab' : 'Tab mới'}
                        </span>
                      </a>
                    </div>
                  </div>

                  {/* Khung hiển thị Google Calendar — position: relative + iframe absolute inset-0 để luôn vừa khít 100% */}
                  <div
                    id="contact-calendar-viewport"
                    className="relative z-10 flex-1 w-full h-full min-w-0 min-h-0 max-w-full max-h-full overflow-hidden rounded-[var(--subcard-radius,11px)] border border-[var(--border-subcard)] bg-white shadow-inner p-0 m-0 box-border"
                    style={{ padding: '0px', margin: '0px' }}
                  >
                    {/* Loading shimmer overlay — tự ẩn mượt khi iframe tải xong */}
                    {!isCalendarLoaded && (
                      <div
                        aria-live="polite"
                        className="absolute inset-0 z-20 flex flex-col justify-between p-4 sm:p-5 bg-white text-slate-700 pointer-events-none select-none overflow-hidden"
                      >
                        <div className="flex flex-col gap-3 sm:gap-4 animate-pulse min-h-0 overflow-hidden">
                          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-slate-200/80" />
                              <div className="space-y-2">
                                <div className="h-3.5 w-36 sm:w-44 rounded bg-slate-200/90" />
                                <div className="h-2.5 w-24 sm:w-28 rounded bg-slate-200/70" />
                              </div>
                            </div>
                            <div className="h-7 w-20 rounded-md bg-slate-100" />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                            <div className="space-y-2.5">
                              <div className="h-3 w-24 rounded bg-slate-200/80" />
                              <div className="grid grid-cols-7 gap-1.5 pt-1">
                                {Array.from({ length: 28 }).map((_, idx) => (
                                  <div
                                    key={idx}
                                    className="h-6 rounded-full bg-slate-100"
                                  />
                                ))}
                              </div>
                            </div>
                            <div className="md:col-span-2 space-y-2.5">
                              <div className="h-3 w-36 rounded bg-slate-200/80" />
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                                {Array.from({ length: 9 }).map((_, idx) => (
                                  <div
                                    key={idx}
                                    className="h-9 rounded-lg border border-slate-200/80 bg-slate-50"
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-center gap-2 pt-2 text-xs font-medium text-slate-500 shrink-0">
                          <WebIcon name="refresh-cw" className="w-3.5 h-3.5 animate-spin shrink-0" />
                          <span>
                            {isEn
                              ? 'Loading Google Calendar schedule...'
                              : 'Đang kết nối lịch hẹn Google Calendar...'}
                          </span>
                        </div>
                      </div>
                    )}

                    <iframe
                      key={calendarReloadKey}
                      id="contact-calendar-iframe"
                      src={GOOGLE_CALENDAR_BOOKING_URL}
                      onLoad={() => setIsCalendarLoaded(true)}
                      loading="eager"
                      allow="clipboard-write"
                      referrerPolicy="no-referrer-when-downgrade"
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 'auto',
                        display: 'block',
                        border: 0,
                        borderRadius: 'var(--subcard-radius, 11px)',
                        width: '100%',
                        height: '132%',
                        minWidth: 0,
                        minHeight: 0,
                        padding: '0px',
                        margin: '0px',
                        backgroundColor: '#ffffff',
                      }}
                      width="100%"
                      height="132%"
                      title={
                        isEn
                          ? 'Google Calendar Appointment Schedule'
                          : 'Đặt lịch hẹn Google Calendar'
                      }
                      className={`absolute top-0 left-0 right-0 w-full h-[132%] rounded-[var(--subcard-radius,11px)] p-0 m-0 block transition-opacity duration-300 ${
                        isCalendarLoaded ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </div>

                  {/* Thanh tóm tắt quy trình đặt lịch gọn thay thế khoảng trắng thừa phía dưới khung lịch */}
                  <div
                    id="contact-calendar-footer-strip"
                    className="relative z-10 hidden sm:flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-[var(--subcard-radius,10px)] border border-[var(--border-subcard)] bg-[var(--bg-subcard)] typo-badge text-[var(--text-secondary)] shrink-0"
                  >
                    <div className="flex flex-wrap items-center gap-3 min-w-0">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                        <WebIcon name="check-circle" className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
                        <span>{isEn ? 'Instant Email Confirmation' : 'Xác nhận tự động qua Email'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <WebIcon name="video" className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
                        <span>{isEn ? 'Google Meet link attached' : 'Kèm liên kết Google Meet'}</span>
                      </span>
                    </div>
                    <span className="font-semibold text-[var(--color-primary)] shrink-0">
                      {isEn ? '1:1 Session · GMT+7' : 'Trao đổi 1:1 · GMT+7'}
                    </span>
                  </div>
                </BentoCard>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

ContactView.displayName = 'ContactView';

export default ContactView;
