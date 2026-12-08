'use client';

import React from 'react';
import { BentoCard } from '@/components/ui/BentoCard';
import { ViewState } from '@/components/common/ViewState';
import { useLanguage } from '@/context/LanguageContext';

export interface HoroscopeViewProps {
  currentTheme?: string;
}

export const HoroscopeView: React.FC<HoroscopeViewProps> = () => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  return (
    <div
      id="horoscope-page-root"
      className="page-root w-full h-full flex flex-col justify-start items-center p-0 m-0 overflow-hidden box-border"
    >
      <div
        id="horoscope-page-container"
        className="page-container w-full h-full flex flex-col justify-start items-center p-0 m-0 overflow-hidden box-border"
      >
        <div
          id="horoscope-cards-track"
          className="page-cards-track w-full h-full flex flex-col justify-start items-center p-0 m-0 overflow-hidden box-border"
        >
          <BentoCard
            id="horoscope-card-1"
            data-main-card="true"
            data-shell-surface="main"
            data-floating-surface="main"
            data-card-level="1"
            data-card-type="hero"
            data-card-surface="glass"
            data-card-elevation="floating"
            data-card-interaction="static"
            level={1}
            cardType="hero"
            surface="glass"
            elevation="floating"
            interaction="static"
            className="page-main-card floating-glass-surface floating-surface--main relative flex flex-col justify-center items-center p-[20px] rounded-[var(--radius-global,var(--radius-main,14px))] overflow-hidden font-play select-none text-center box-border w-full h-full"
          >
            <ViewState
              variant="empty"
              icon="compass"
              title={isEn ? 'Horoscope Content Cleared' : 'Trang Tử Vi Đã Được Dọn Sạch'}
              description={
                isEn
                  ? 'All horoscope content and related source files have been wiped clean.'
                  : 'Toàn bộ nội dung trang Tử vi và các file mã nguồn liên quan đã được xóa sạch.'
              }
            />
          </BentoCard>
        </div>
      </div>
    </div>
  );
};

export default HoroscopeView;
