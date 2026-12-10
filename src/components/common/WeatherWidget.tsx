'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import { WeatherPreset, SiteTheme } from '@/types';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { useToast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { useLanguage, Language } from '@/context/LanguageContext';
import {
  useTheme,
  useMaterial,
  type MaterialAppearance,
  type MaterialId,
} from '@/hooks/useTheme';
import { resolveTheme } from '@/config/ui/themeResolver';

interface MaterialWeatherVisualPreset {
  fontFamily: string;
  timeFontWeight: number;
  letterSpacing: string;
  timeColor: string;
  tempColor: string;
  conditionColor: string;
  locationTextColor: string;
  locationIconColor: string;
  datePrimaryColor: string;
  dateSecondaryColor: string;
  dividerColor: string;
  badgeShapeClass: string;
  badgeBg: string;
  badgeBorder: string;
  badgeOutline?: string;
  badgeShadow: string;
  iconStrokeWidth: number;
  iconGlyphShadow: string;
  toneColors: Record<'sun' | 'cloud' | 'rain' | 'storm' | 'night', string>;
}

const MATERIAL_WEATHER_PRESETS: Record<
  'dong-son-bronze' | 'cowhide-leather' | 'mica-fluent' | 'bento' | 'soft-plastic' | 'mirror',
  Record<MaterialAppearance, MaterialWeatherVisualPreset>
> = {
  'dong-son-bronze': {
    light: {
      fontFamily: "Georgia, 'Palatino Linotype', 'Book Antiqua', serif",
      timeFontWeight: 700,
      letterSpacing: '0.015em',
      timeColor: '#58380A',
      tempColor: '#2A1F0D',
      conditionColor: '#8B5E1A',
      locationTextColor: '#4A3412',
      locationIconColor: '#1F6F63',
      datePrimaryColor: '#2A1F0D',
      dateSecondaryColor: '#70490F',
      dividerColor: '#B8934A',
      badgeShapeClass: 'rounded-full',
      badgeBg: 'linear-gradient(145deg, #8B5E1A 0%, #58380A 100%)',
      badgeBorder: '1.5px solid #F3DC9B',
      badgeOutline: '1px solid rgba(139, 94, 26, 0.36)',
      badgeShadow: '0 2px 7px rgba(88, 56, 10, 0.28), inset 0 1px 1.5px rgba(255, 244, 214, 0.45)',
      iconStrokeWidth: 2.35,
      iconGlyphShadow: 'drop-shadow(0 1px 2px rgba(42, 31, 13, 0.42))',
      toneColors: {
        sun: '#FFE082',
        cloud: '#FFF4D6',
        rain: '#7DD3FC',
        storm: '#FDE047',
        night: '#FDE68A',
      },
    },
    dark: {
      fontFamily: "Georgia, 'Palatino Linotype', 'Book Antiqua', serif",
      timeFontWeight: 700,
      letterSpacing: '0.015em',
      timeColor: '#FAE4A6',
      tempColor: '#FDF6E3',
      conditionColor: '#E2B857',
      locationTextColor: '#F3DFB4',
      locationIconColor: '#5EEAD4',
      datePrimaryColor: '#FDF6E3',
      dateSecondaryColor: '#E2B857',
      dividerColor: 'rgba(226, 184, 87, 0.58)',
      badgeShapeClass: 'rounded-full',
      badgeBg: 'radial-gradient(circle at 32% 30%, #4A371C 0%, #1F170B 100%)',
      badgeBorder: '1.5px solid #E2B857',
      badgeOutline: '1px solid rgba(250, 228, 166, 0.28)',
      badgeShadow: '0 3px 10px rgba(0, 0, 0, 0.48), inset 0 1px 1.5px rgba(250, 228, 166, 0.32)',
      iconStrokeWidth: 2.35,
      iconGlyphShadow: 'drop-shadow(0 1px 3px rgba(0, 0, 0, 0.65))',
      toneColors: {
        sun: '#FFD54F',
        cloud: '#FDF6E3',
        rain: '#5EEAD4',
        storm: '#FACC15',
        night: '#FDE68A',
      },
    },
  },
  'cowhide-leather': {
    light: {
      fontFamily: "'Play', 'Trebuchet MS', sans-serif",
      timeFontWeight: 700,
      letterSpacing: '0.01em',
      timeColor: '#6B320B',
      tempColor: '#241105',
      conditionColor: '#8B4513',
      locationTextColor: '#582808',
      locationIconColor: '#9A551C',
      datePrimaryColor: '#241105',
      dateSecondaryColor: '#7A3B10',
      dividerColor: '#A46A3C',
      badgeShapeClass: 'rounded-[9px]',
      badgeBg: 'linear-gradient(145deg, #8B4513 0%, #582808 100%)',
      badgeBorder: '1px dashed rgba(255, 240, 214, 0.78)',
      badgeShadow: '0 2px 6px rgba(92, 46, 14, 0.28), inset 0 1px 1px rgba(255, 235, 205, 0.34)',
      iconStrokeWidth: 2.25,
      iconGlyphShadow: 'drop-shadow(0 1px 2px rgba(36, 17, 5, 0.38))',
      toneColors: {
        sun: '#FBBF24',
        cloud: '#FFF7ED',
        rain: '#93C5FD',
        storm: '#FDE047',
        night: '#FDE68A',
      },
    },
    dark: {
      fontFamily: "'Play', 'Trebuchet MS', sans-serif",
      timeFontWeight: 700,
      letterSpacing: '0.01em',
      timeColor: '#FDE68A',
      tempColor: '#FFF8EC',
      conditionColor: '#F3C68F',
      locationTextColor: '#F5DEB3',
      locationIconColor: '#FBBF24',
      datePrimaryColor: '#FFF8EC',
      dateSecondaryColor: '#E8CAA4',
      dividerColor: 'rgba(245, 222, 179, 0.48)',
      badgeShapeClass: 'rounded-[9px]',
      badgeBg: 'linear-gradient(145deg, #6E3916 0%, #3A1C09 100%)',
      badgeBorder: '1px dashed rgba(245, 222, 179, 0.74)',
      badgeShadow: '0 3px 9px rgba(0, 0, 0, 0.45), inset 0 1px 1.5px rgba(255, 222, 178, 0.28)',
      iconStrokeWidth: 2.25,
      iconGlyphShadow: 'drop-shadow(0 1px 3px rgba(0, 0, 0, 0.55))',
      toneColors: {
        sun: '#FCD34D',
        cloud: '#FFF8EC',
        rain: '#7DD3FC',
        storm: '#FDE047',
        night: '#FDE68A',
      },
    },
  },
  'mica-fluent': {
    light: {
      fontFamily: "'Play', 'Segoe UI', system-ui, -apple-system, sans-serif",
      timeFontWeight: 700,
      letterSpacing: '-0.01em',
      timeColor: '#0067C0',
      tempColor: '#0F172A',
      conditionColor: '#0284C7',
      locationTextColor: '#334155',
      locationIconColor: '#0078D4',
      datePrimaryColor: '#0F172A',
      dateSecondaryColor: '#475569',
      dividerColor: 'rgba(148, 163, 184, 0.55)',
      badgeShapeClass: 'rounded-[10px]',
      badgeBg: 'linear-gradient(135deg, rgba(255, 255, 255, 0.94) 0%, rgba(224, 242, 254, 0.86) 100%)',
      badgeBorder: '1px solid rgba(255, 255, 255, 0.96)',
      badgeShadow: '0 4px 12px rgba(0, 103, 192, 0.14), inset 0 1px 0 rgba(255, 255, 255, 1)',
      iconStrokeWidth: 2.05,
      iconGlyphShadow: 'drop-shadow(0 2px 4px rgba(15, 23, 42, 0.14))',
      toneColors: {
        sun: '#EA580C',
        cloud: '#0284C7',
        rain: '#2563EB',
        storm: '#7C3AED',
        night: '#4F46E5',
      },
    },
    dark: {
      fontFamily: "'Play', 'Segoe UI', system-ui, -apple-system, sans-serif",
      timeFontWeight: 700,
      letterSpacing: '-0.01em',
      timeColor: '#60CDFF',
      tempColor: '#F8FAFC',
      conditionColor: '#7DD3FC',
      locationTextColor: '#CBD5E1',
      locationIconColor: '#60CDFF',
      datePrimaryColor: '#F8FAFC',
      dateSecondaryColor: '#94A3B8',
      dividerColor: 'rgba(148, 163, 184, 0.36)',
      badgeShapeClass: 'rounded-[10px]',
      badgeBg: 'linear-gradient(135deg, rgba(56, 189, 248, 0.24) 0%, rgba(99, 102, 241, 0.24) 100%)',
      badgeBorder: '1px solid rgba(255, 255, 255, 0.28)',
      badgeShadow: '0 4px 14px rgba(56, 189, 248, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.24)',
      iconStrokeWidth: 2.05,
      iconGlyphShadow: 'drop-shadow(0 2px 5px rgba(2, 6, 23, 0.55))',
      toneColors: {
        sun: '#FBBF24',
        cloud: '#93C5FD',
        rain: '#60CDFF',
        storm: '#C4B5FD',
        night: '#A5B4FC',
      },
    },
  },
  bento: {
    light: {
      fontFamily: "'Play', 'Poppins', system-ui, sans-serif",
      timeFontWeight: 700,
      letterSpacing: '-0.01em',
      timeColor: '#6D28D9',
      tempColor: '#111827',
      conditionColor: '#059669',
      locationTextColor: '#374151',
      locationIconColor: '#7C3AED',
      datePrimaryColor: '#111827',
      dateSecondaryColor: '#4B5563',
      dividerColor: '#E5E7EB',
      badgeShapeClass: 'rounded-[11px]',
      badgeBg: 'linear-gradient(135deg, #7C3AED 0%, #3730A3 100%)',
      badgeBorder: '1px solid rgba(255, 255, 255, 0.85)',
      badgeShadow: '0 4px 12px rgba(124, 58, 237, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.40)',
      iconStrokeWidth: 2.15,
      iconGlyphShadow: 'drop-shadow(0 2px 4px rgba(17, 24, 39, 0.16))',
      toneColors: {
        sun: '#FACC15',
        cloud: '#FFFFFF',
        rain: '#93C5FD',
        storm: '#F97316',
        night: '#DDD6FE',
      },
    },
    dark: {
      fontFamily: "'Play', 'Poppins', system-ui, sans-serif",
      timeFontWeight: 700,
      letterSpacing: '-0.01em',
      timeColor: '#C4B5FD',
      tempColor: '#F9FAFB',
      conditionColor: '#34D399',
      locationTextColor: '#D1D5DB',
      locationIconColor: '#A78BFA',
      datePrimaryColor: '#F9FAFB',
      dateSecondaryColor: '#9CA3AF',
      dividerColor: '#374151',
      badgeShapeClass: 'rounded-[11px]',
      badgeBg: 'linear-gradient(135deg, #7C3AED 0%, #3730A3 100%)',
      badgeBorder: '1px solid rgba(167, 139, 250, 0.45)',
      badgeShadow: '0 4px 14px rgba(124, 58, 237, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
      iconStrokeWidth: 2.15,
      iconGlyphShadow: 'drop-shadow(0 2px 5px rgba(3, 7, 18, 0.55))',
      toneColors: {
        sun: '#FACC15',
        cloud: '#F9FAFB',
        rain: '#60A5FA',
        storm: '#F472B6',
        night: '#DDD6FE',
      },
    },
  },
  'soft-plastic': {
    light: {
      fontFamily: "'Play', 'Segoe UI', system-ui, sans-serif",
      timeFontWeight: 700,
      letterSpacing: '-0.01em',
      timeColor: '#4F7DF3',
      tempColor: '#2B3445',
      conditionColor: '#14B8A6',
      locationTextColor: '#4A5568',
      locationIconColor: '#E864C6',
      datePrimaryColor: '#2B3445',
      dateSecondaryColor: '#64748B',
      dividerColor: 'rgba(174, 187, 206, 0.55)',
      badgeShapeClass: 'rounded-[12px]',
      badgeBg: 'linear-gradient(145deg, #F6F8FC 0%, #E7ECF5 100%)',
      badgeBorder: '1px solid rgba(255, 255, 255, 0.92)',
      badgeShadow: '-3px -3px 7px rgba(255, 255, 255, 0.92), 3px 3px 8px rgba(174, 187, 206, 0.55)',
      iconStrokeWidth: 2.15,
      iconGlyphShadow: 'drop-shadow(0 2px 4px rgba(79, 125, 243, 0.18))',
      toneColors: {
        sun: '#F59E0B',
        cloud: '#4F7DF3',
        rain: '#06B6D4',
        storm: '#E864C6',
        night: '#6366F1',
      },
    },
    dark: {
      fontFamily: "'Play', 'Segoe UI', system-ui, sans-serif",
      timeFontWeight: 700,
      letterSpacing: '-0.01em',
      timeColor: '#60A5FA',
      tempColor: '#F1F5F9',
      conditionColor: '#2DD4BF',
      locationTextColor: '#CBD5E1',
      locationIconColor: '#F472B6',
      datePrimaryColor: '#F1F5F9',
      dateSecondaryColor: '#94A3B8',
      dividerColor: 'rgba(148, 163, 184, 0.25)',
      badgeShapeClass: 'rounded-[12px]',
      badgeBg: 'linear-gradient(145deg, #2A3140 0%, #1F2532 100%)',
      badgeBorder: '1px solid rgba(255, 255, 255, 0.08)',
      badgeShadow: '-3px -3px 7px rgba(48, 57, 74, 0.65), 4px 4px 9px rgba(10, 13, 20, 0.78)',
      iconStrokeWidth: 2.15,
      iconGlyphShadow: 'drop-shadow(0 2px 5px rgba(0, 0, 0, 0.55))',
      toneColors: {
        sun: '#FBBF24',
        cloud: '#60A5FA',
        rain: '#22D3EE',
        storm: '#F472B6',
        night: '#818CF8',
      },
    },
  },
  mirror: {
    light: {
      fontFamily: "'Play', 'Segoe UI', system-ui, sans-serif",
      timeFontWeight: 700,
      letterSpacing: '-0.01em',
      timeColor: '#0F172A',
      tempColor: '#0F172A',
      conditionColor: '#334155',
      locationTextColor: '#334155',
      locationIconColor: '#475569',
      datePrimaryColor: '#0F172A',
      dateSecondaryColor: '#475569',
      dividerColor: 'rgba(148, 163, 184, 0.52)',
      badgeShapeClass: 'rounded-[11px]',
      badgeBg: 'linear-gradient(135deg, #FFFFFF 0%, #E2E8F0 52%, #FFFFFF 100%)',
      badgeBorder: '1px solid rgba(255, 255, 255, 0.96)',
      badgeShadow: '0 4px 12px rgba(15, 23, 42, 0.14), inset 0 1px 0 rgba(255, 255, 255, 1)',
      iconStrokeWidth: 2.15,
      iconGlyphShadow: 'drop-shadow(0 1px 3px rgba(15, 23, 42, 0.22))',
      toneColors: {
        sun: '#D97706',
        cloud: '#334155',
        rain: '#0284C7',
        storm: '#6D28D9',
        night: '#1E293B',
      },
    },
    dark: {
      fontFamily: "'Play', 'Segoe UI', system-ui, sans-serif",
      timeFontWeight: 700,
      letterSpacing: '-0.01em',
      timeColor: '#F8FAFC',
      tempColor: '#FFFFFF',
      conditionColor: '#CBD5E1',
      locationTextColor: '#E2E8F0',
      locationIconColor: '#94A3B8',
      datePrimaryColor: '#F8FAFC',
      dateSecondaryColor: '#94A3B8',
      dividerColor: 'rgba(226, 232, 240, 0.28)',
      badgeShapeClass: 'rounded-[11px]',
      badgeBg: 'linear-gradient(135deg, rgba(71, 85, 105, 0.85) 0%, rgba(15, 23, 42, 0.94) 100%)',
      badgeBorder: '1px solid rgba(226, 232, 240, 0.38)',
      badgeShadow: '0 4px 14px rgba(2, 6, 23, 0.56), inset 0 1px 0 rgba(248, 250, 252, 0.34)',
      iconStrokeWidth: 2.15,
      iconGlyphShadow: 'drop-shadow(0 2px 5px rgba(2, 6, 23, 0.65))',
      toneColors: {
        sun: '#FDE047',
        cloud: '#F8FAFC',
        rain: '#7DD3FC',
        storm: '#E2E8F0',
        night: '#CBD5E1',
      },
    },
  },
};

function resolveMaterialWeatherVisual(
  materialId?: MaterialId | null,
  appearance: MaterialAppearance = 'light'
): MaterialWeatherVisualPreset | null {
  switch (materialId) {
    case 'dong-son-bronze':
      return MATERIAL_WEATHER_PRESETS['dong-son-bronze'][appearance];
    case 'cowhide-leather':
      return MATERIAL_WEATHER_PRESETS['cowhide-leather'][appearance];
    case 'mica-fluent':
      return MATERIAL_WEATHER_PRESETS['mica-fluent'][appearance];
    case 'bento':
      return MATERIAL_WEATHER_PRESETS['bento'][appearance];
    case 'soft-plastic':
      return MATERIAL_WEATHER_PRESETS['soft-plastic'][appearance];
    case 'mirror':
      return MATERIAL_WEATHER_PRESETS.mirror[appearance];
    default:
      return null;
  }
}

export interface WeatherWidgetProps {
  currentPreset?: WeatherPreset;
  onCycle?: () => void;
  currentTheme?: SiteTheme;
  onShowNotification?: (msg: string) => void;
  /**
   * 0 = Đầy đủ (Thời gian + Thời tiết + Thứ ngày tháng năm)
   * 1 = Ẩn Thứ ngày tháng năm
   * 2 = Ẩn tiếp Thời gian (chỉ còn Thời tiết)
   * 3 = Ẩn toàn bộ card thời tiết
   */
  collapseStage?: 0 | 1 | 2 | 3;
}

interface HourlyForecastItem {
  timeLabel: string;
  temp: number;
  weatherCode: number;
  precipProb: number | null;
}

interface DailyForecastItem {
  dateIso: string;
  dayLabel: string;
  weatherCode: number;
  tempMin: number;
  tempMax: number;
  precipProbMax: number | null;
  precipSum: number | null;
  uvMax: number | null;
  windMax: number | null;
  sunrise: string | null;
  sunset: string | null;
}

interface DetailedWeatherSnapshot {
  temp: number;
  apparentTemp: number | null;
  humidity: number | null;
  dewPoint: number | null;
  weatherCode: number;
  isDay: boolean;
  cloudCover: number | null;
  precipitation: number | null;
  pressureMsl: number | null;
  windSpeed: number | null;
  windDirection: number | null;
  windGusts: number | null;
  visibilityKm: number | null;
  latitude: number;
  longitude: number;
  timezone: string;
  timezoneAbbr: string;
  location: string;
  updatedAt: string;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
}

interface WmoConditionMeta {
  condition: string;
  labelVi: string;
  labelEn: string;
  lucideIcon: string;
  tone: 'sun' | 'cloud' | 'rain' | 'storm' | 'night';
}

const resolveWmoCondition = (code: number, isDay = true): WmoConditionMeta => {
  if (code === 0) {
    return isDay
      ? { condition: 'Sunny', labelVi: 'Trời quang, nắng', labelEn: 'Clear Sky', lucideIcon: 'sun', tone: 'sun' }
      : { condition: 'Sunny', labelVi: 'Đêm quang mây', labelEn: 'Clear Night', lucideIcon: 'moon', tone: 'night' };
  }
  if (code === 1) {
    return isDay
      ? { condition: 'Cloudy', labelVi: 'Ít mây, nắng nhẹ', labelEn: 'Mainly Clear', lucideIcon: 'cloud-sun', tone: 'sun' }
      : { condition: 'Cloudy', labelVi: 'Ít mây', labelEn: 'Mainly Clear', lucideIcon: 'cloud-moon', tone: 'night' };
  }
  if (code === 2) {
    return isDay
      ? { condition: 'Cloudy', labelVi: 'Có mây rải rác', labelEn: 'Partly Cloudy', lucideIcon: 'cloud-sun', tone: 'cloud' }
      : { condition: 'Cloudy', labelVi: 'Có mây', labelEn: 'Partly Cloudy', lucideIcon: 'cloud-moon', tone: 'cloud' };
  }
  if (code === 3) {
    return { condition: 'Overcast', labelVi: 'Nhiều mây, âm u', labelEn: 'Overcast', lucideIcon: 'cloud', tone: 'cloud' };
  }
  if (code === 45 || code === 48) {
    return { condition: 'Overcast', labelVi: 'Sương mù', labelEn: 'Foggy', lucideIcon: 'cloud-fog', tone: 'cloud' };
  }
  if ([51, 53, 55, 56, 57].includes(code)) {
    return { condition: 'Heavy Rain', labelVi: 'Mưa phùn nhẹ', labelEn: 'Drizzle', lucideIcon: 'cloud-drizzle', tone: 'rain' };
  }
  if ([61, 63, 80, 81].includes(code)) {
    return { condition: 'Heavy Rain', labelVi: 'Mưa rào', labelEn: 'Rain Showers', lucideIcon: 'cloud-rain', tone: 'rain' };
  }
  if ([65, 66, 67, 82].includes(code)) {
    return { condition: 'Heavy Rain', labelVi: 'Mưa lớn', labelEn: 'Heavy Rain', lucideIcon: 'cloud-showers-heavy', tone: 'rain' };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { condition: 'Overcast', labelVi: 'Tuyết rơi', labelEn: 'Snow', lucideIcon: 'snowflake', tone: 'cloud' };
  }
  if (code === 95 || code === 96) {
    return { condition: 'Thunder Storm', labelVi: 'Giông bão', labelEn: 'Thunderstorm', lucideIcon: 'cloud-lightning', tone: 'storm' };
  }
  if (code >= 99) {
    return { condition: 'Lightning', labelVi: 'Giông sét mạnh', labelEn: 'Severe Thunderstorm', lucideIcon: 'zap', tone: 'storm' };
  }
  return { condition: 'Cloudy', labelVi: 'Nhiều mây', labelEn: 'Cloudy', lucideIcon: 'cloud', tone: 'cloud' };
};

const resolveCompactConditionLabel = (code: number, isEn: boolean): string => {
  if (code === 0) return isEn ? 'Sunny' : 'Nắng';
  if ([1, 2].includes(code)) return isEn ? 'Cloudy' : 'Ít mây';
  if ([3, 45, 48].includes(code)) return isEn ? 'Overcast' : 'Âm u';
  if ([51, 53, 55, 56, 57, 61, 63, 80, 81].includes(code)) return isEn ? 'Rain' : 'Mưa rào';
  if ([65, 66, 67, 82].includes(code)) return isEn ? 'Heavy Rain' : 'Mưa lớn';
  if (code >= 95) return isEn ? 'Storm' : 'Giông bão';
  return isEn ? 'Cloudy' : 'Nhiều mây';
};

const formatWindDirection = (deg: number | null, isEn: boolean): string => {
  if (deg === null || !Number.isFinite(deg)) return '—';
  const normalized = ((deg % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  const dirsVi = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'];
  const dirsEn = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return `${isEn ? dirsEn[idx] : dirsVi[idx]} (${Math.round(normalized)}°)`;
};

const formatUvLevel = (uv: number | null, isEn: boolean): string => {
  if (uv === null || !Number.isFinite(uv)) return '—';
  const rounded = uv.toFixed(1);
  if (uv < 3) return `${rounded} · ${isEn ? 'Low' : 'Thấp'}`;
  if (uv < 6) return `${rounded} · ${isEn ? 'Moderate' : 'Trung bình'}`;
  if (uv < 8) return `${rounded} · ${isEn ? 'High' : 'Cao'}`;
  if (uv < 11) return `${rounded} · ${isEn ? 'Very High' : 'Rất cao'}`;
  return `${rounded} · ${isEn ? 'Extreme' : 'Cực cao'}`;
};

const formatClockTimeFromIso = (iso: string | null): string => {
  if (!iso) return '—';
  const tPart = iso.split('T')[1];
  return tPart ? tPart.slice(0, 5) : iso;
};

const formatForecastDayLabel = (dateIso: string, index: number, isEn: boolean): string => {
  if (index === 0) return isEn ? 'Today' : 'Hôm nay';
  if (index === 1) return isEn ? 'Tomorrow' : 'Ngày mai';
  const [y, m, d] = dateIso.split('-').map(Number);
  if (!y || !m || !d) return dateIso;
  const dt = new Date(y, m - 1, d);
  const daysVi = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dd = String(d).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return `${isEn ? daysEn[dt.getDay()] : daysVi[dt.getDay()]}, ${dd}/${mm}`;
};

const formatLocalizedDateInfo = (date: Date, lang: Language = 'vi') => {
  const days =
    lang === 'en'
      ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      : ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const shortDays =
    lang === 'en'
      ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      : ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dayName = days[date.getDay()];
  const shortDayName = shortDays[date.getDay()];
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');

  return {
    dayName,
    shortDayName,
    compactDate:
      lang === 'en' ? `${monthsEn[date.getMonth()]} ${dd}, ${yyyy}` : `${dd}/${mm}/${yyyy}`,
    fullMonthDate:
      lang === 'en'
        ? `${monthsEn[date.getMonth()]} ${dd}, ${yyyy}`
        : `Ngày ${dd} Tháng ${mm}, ${yyyy}`,
    fullDateHeader:
      lang === 'en'
        ? `${dayName}, ${monthsEn[date.getMonth()]} ${date.getDate()}, ${yyyy}`
        : `${dayName}, ngày ${date.getDate()} tháng ${date.getMonth() + 1} năm ${yyyy}`,
    timeStr: `${hh}:${min}`,
    timeStr24Full: `${hh}:${min}:${ss}`,
  };
};

const resolveTimezoneCityName = (): string => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Ho_Chi_Minh') || tz.includes('Saigon')) return 'Hồ Chí Minh';
    if (tz.includes('Hanoi')) return 'Hà Nội';
    const cityPart = tz.split('/').pop();
    if (cityPart) return cityPart.replace(/_/g, ' ');
  } catch {
    // Fallback below
  }
  return 'Hồ Chí Minh';
};

const DEFAULT_PRESET: WeatherPreset = {
  temp: '32',
  condition: 'Sunny',
  conditionVi: 'Nắng',
  badge: 'Hồ Chí Minh',
  location: 'Hồ Chí Minh',
};

const mapConditionToFallbackCode = (condition?: string): number => {
  switch (condition) {
    case 'Cloudy':
      return 2;
    case 'Overcast':
      return 3;
    case 'Heavy Rain':
      return 65;
    case 'Thunder Storm':
      return 95;
    case 'Lightning':
      return 99;
    case 'Sunny':
    default:
      return 0;
  }
};

const numOrNull = (val: unknown): number | null => {
  const n = typeof val === 'number' ? val : Number(val);
  return Number.isFinite(n) ? n : null;
};

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({
  currentPreset = DEFAULT_PRESET,
  onCycle,
  onShowNotification,
  currentTheme,
  collapseStage = 0,
}) => {
  const { showToast } = useToast();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { cardStyle, isDark } = useTheme();
  const { materialId, materialAppearance } = useMaterial();
  const activeStyleId = cardStyle || currentTheme || 'liquid-glass';
  const activeAppearance: MaterialAppearance =
    materialAppearance || (isDark ? 'dark' : 'light');
  const resolvedWeatherTheme = useMemo(() => resolveTheme(activeStyleId), [activeStyleId]);
  const weatherPresetCfg = resolvedWeatherTheme.componentPresets.weatherCard;
  const materialWeather = useMemo(
    () => resolveMaterialWeatherVisual(materialId, activeAppearance),
    [materialId, activeAppearance]
  );

  const resolvedFontFamily = "'Play', sans-serif";
  const resolvedLetterSpacing = materialWeather?.letterSpacing;
  const resolvedTimeColor = materialWeather?.timeColor ?? weatherPresetCfg.timeColor;
  const resolvedTempColor = materialWeather?.tempColor ?? weatherPresetCfg.tempColor;
  const resolvedConditionColor =
    materialWeather?.conditionColor ?? weatherPresetCfg.conditionColor;
  const resolvedLocationTextColor =
    materialWeather?.locationTextColor ?? weatherPresetCfg.locationTextColor;
  const resolvedLocationIconColor =
    materialWeather?.locationIconColor ?? weatherPresetCfg.locationIconColor;
  const resolvedDatePrimaryColor =
    materialWeather?.datePrimaryColor ?? weatherPresetCfg.datePrimaryColor;
  const resolvedDateSecondaryColor =
    materialWeather?.dateSecondaryColor ?? weatherPresetCfg.dateSecondaryColor;
  const resolvedDividerColor = materialWeather?.dividerColor ?? weatherPresetCfg.dividerColor;

  const [now, setNow] = useState<Date>(() => new Date());
  const [snapshot, setSnapshot] = useState<DetailedWeatherSnapshot | null>(null);
  const [isLoadingGeo, setIsLoadingGeo] = useState<boolean>(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);

  const isEnRef = React.useRef(isEn);
  isEnRef.current = isEn;
  const onShowNotificationRef = React.useRef(onShowNotification);
  onShowNotificationRef.current = onShowNotification;

  // Đồng hồ thời gian thực cập nhật mỗi giây
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleFetchGeoWeather = useCallback(
    async (e?: React.MouseEvent, silent = false) => {
      e?.stopPropagation();
      const currentIsEn = isEnRef.current;
      if (!silent) {
        setIsLoadingGeo(true);
        SoundEngine.playClockTick();
        showToast(
          currentIsEn
            ? 'Updating live weather information...'
            : 'Đang cập nhật thông tin thời tiết thực tế...'
        );
      }

      const fetchFromCoords = async (
        lat: number,
        lon: number,
        fallbackName: string,
        shouldReverseGeocode = false
      ) => {
        try {
          let locName = fallbackName;
          const currentFields = [
            'temperature_2m',
            'apparent_temperature',
            'relative_humidity_2m',
            'dew_point_2m',
            'weather_code',
            'is_day',
            'cloud_cover',
            'precipitation',
            'pressure_msl',
            'wind_speed_10m',
            'wind_direction_10m',
            'wind_gusts_10m',
            'visibility',
          ].join(',');
          const hourlyFields = 'temperature_2m,weather_code,precipitation_probability';
          const dailyFields = [
            'weather_code',
            'temperature_2m_max',
            'temperature_2m_min',
            'sunrise',
            'sunset',
            'uv_index_max',
            'precipitation_probability_max',
            'precipitation_sum',
            'wind_speed_10m_max',
          ].join(',');

          const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=${currentFields}&hourly=${hourlyFields}&daily=${dailyFields}&forecast_days=5&timezone=auto`;
          const weatherPromise = fetch(url).then((r) => r.json());

          const geoPromise = shouldReverseGeocode
            ? fetch(
                `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${currentIsEn ? 'en' : 'vi'}`,
                { signal: AbortSignal.timeout(3000) }
              )
                .then((r) => (r.ok ? r.json() : null))
                .catch(() => null)
            : Promise.resolve(null);

          const [data, geoData] = await Promise.all([weatherPromise, geoPromise]);
          if (geoData) {
            const detected = geoData.city || geoData.locality || geoData.principalSubdivision;
            if (typeof detected === 'string' && detected.trim().length > 0) {
              locName = detected.replace(/^Thành phố\s+/i, '').trim();
            }
          }

          const cur = data?.current || {};
          const weatherCode = numOrNull(cur.weather_code) ?? 0;
          const isDay = cur.is_day === undefined ? true : Number(cur.is_day) === 1;
          const tempVal = Math.round(numOrNull(cur.temperature_2m) ?? 32);
          const visMeters = numOrNull(cur.visibility);

          // Build next 6 hourly slots starting from current local hour
          const hourly: HourlyForecastItem[] = [];
          const hTimes: string[] = Array.isArray(data?.hourly?.time) ? data.hourly.time : [];
          const currentTimeStr = typeof cur.time === 'string' ? cur.time.slice(0, 13) : '';
          let startIdx = hTimes.findIndex((t) => typeof t === 'string' && t.slice(0, 13) >= currentTimeStr);
          if (startIdx < 0) startIdx = 0;
          for (let i = startIdx; i < Math.min(startIdx + 6, hTimes.length); i++) {
            const tIso = hTimes[i];
            const hTemp = numOrNull(data?.hourly?.temperature_2m?.[i]);
            const hCode = numOrNull(data?.hourly?.weather_code?.[i]) ?? weatherCode;
            const hProb = numOrNull(data?.hourly?.precipitation_probability?.[i]);
            if (hTemp !== null) {
              hourly.push({
                timeLabel: i === startIdx ? (currentIsEn ? 'Now' : 'Hiện tại') : formatClockTimeFromIso(tIso),
                temp: Math.round(hTemp),
                weatherCode: hCode,
                precipProb: hProb !== null ? Math.round(hProb) : null,
              });
            }
          }

          // Build 5-day forecast rows
          const daily: DailyForecastItem[] = [];
          const dTimes: string[] = Array.isArray(data?.daily?.time) ? data.daily.time : [];
          for (let i = 0; i < Math.min(5, dTimes.length); i++) {
            const dMin = numOrNull(data?.daily?.temperature_2m_min?.[i]);
            const dMax = numOrNull(data?.daily?.temperature_2m_max?.[i]);
            daily.push({
              dateIso: dTimes[i],
              dayLabel: formatForecastDayLabel(dTimes[i], i, currentIsEn),
              weatherCode: numOrNull(data?.daily?.weather_code?.[i]) ?? weatherCode,
              tempMin: dMin !== null ? Math.round(dMin) : tempVal - 3,
              tempMax: dMax !== null ? Math.round(dMax) : tempVal + 2,
              precipProbMax: numOrNull(data?.daily?.precipitation_probability_max?.[i]),
              precipSum: numOrNull(data?.daily?.precipitation_sum?.[i]),
              uvMax: numOrNull(data?.daily?.uv_index_max?.[i]),
              windMax: numOrNull(data?.daily?.wind_speed_10m_max?.[i]),
              sunrise: typeof data?.daily?.sunrise?.[i] === 'string' ? data.daily.sunrise[i] : null,
              sunset: typeof data?.daily?.sunset?.[i] === 'string' ? data.daily.sunset[i] : null,
            });
          }

          const nowStamp = new Date();
          const updatedAt = `${String(nowStamp.getHours()).padStart(2, '0')}:${String(nowStamp.getMinutes()).padStart(2, '0')}`;

          const nextSnapshot: DetailedWeatherSnapshot = {
            temp: tempVal,
            apparentTemp: numOrNull(cur.apparent_temperature),
            humidity: numOrNull(cur.relative_humidity_2m),
            dewPoint: numOrNull(cur.dew_point_2m),
            weatherCode,
            isDay,
            cloudCover: numOrNull(cur.cloud_cover),
            precipitation: numOrNull(cur.precipitation),
            pressureMsl: numOrNull(cur.pressure_msl),
            windSpeed: numOrNull(cur.wind_speed_10m),
            windDirection: numOrNull(cur.wind_direction_10m),
            windGusts: numOrNull(cur.wind_gusts_10m),
            visibilityKm: visMeters !== null ? Math.round((visMeters / 1000) * 10) / 10 : null,
            latitude: lat,
            longitude: lon,
            timezone: typeof data?.timezone === 'string' ? data.timezone : 'Asia/Ho_Chi_Minh',
            timezoneAbbr: typeof data?.timezone_abbreviation === 'string' ? data.timezone_abbreviation : 'GMT+7',
            location: locName,
            updatedAt,
            hourly,
            daily,
          };

          setSnapshot(nextSnapshot);
          if (!silent) {
            const meta = resolveWmoCondition(weatherCode, isDay);
            SoundEngine.playWeatherFeedback(meta.condition);
            const msg = currentIsEn
              ? `Weather synced (${locName}): ${tempVal}°C • ${meta.labelEn}`
              : `Đã cập nhật thời tiết (${locName}): ${tempVal}°C • ${meta.labelVi}`;
            showToast(msg);
            onShowNotificationRef.current?.(msg);
          }
        } catch {
          if (!silent) {
            showToast(
              currentIsEn
                ? 'Unable to refresh live weather right now.'
                : 'Không thể cập nhật dữ liệu thời tiết lúc này.'
            );
          }
        } finally {
          if (!silent) {
            setIsLoadingGeo(false);
          }
        }
      };

      const tzCity = resolveTimezoneCityName();
      if (!silent && typeof window !== 'undefined' && 'geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => fetchFromCoords(pos.coords.latitude, pos.coords.longitude, tzCity, true),
          () => fetchFromCoords(10.7769, 106.7009, 'Hồ Chí Minh', false),
          { timeout: 5000 }
        );
      } else {
        fetchFromCoords(10.7769, 106.7009, tzCity || 'Hồ Chí Minh', false);
      }
    },
    [showToast]
  );

  // Tự động đồng bộ thời tiết thực tế đúng 1 lần khi tải trang
  useEffect(() => {
    void handleFetchGeoWeather(undefined, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeCode = snapshot ? snapshot.weatherCode : mapConditionToFallbackCode(currentPreset.condition);
  const activeIsDay = snapshot ? snapshot.isDay : now.getHours() >= 6 && now.getHours() < 18;
  const wmoMeta = resolveWmoCondition(activeCode, activeIsDay);
  const dateInfo = formatLocalizedDateInfo(now, language);

  const displayTemp = snapshot
    ? String(snapshot.temp)
    : String(Math.round(Number.parseFloat(String(currentPreset.temp || 32)) || 32));
  const compactCondition = resolveCompactConditionLabel(activeCode, isEn);
  const fullConditionLabel = isEn ? wmoMeta.labelEn : wmoMeta.labelVi;
  const rawLocation = snapshot?.location || currentPreset.location || 'Hồ Chí Minh';
  const displayLocation =
    isEn && rawLocation === 'Hồ Chí Minh' ? 'Ho Chi Minh City' : rawLocation;

  const { iconPalette } = weatherPresetCfg;
  const getToneColor = useCallback(
    (tone: WmoConditionMeta['tone']): string => {
      if (materialWeather) {
        return materialWeather.toneColors[tone];
      }
      if (tone === 'sun') return iconPalette.sunCoreStops[2] || '#F59E0B';
      if (tone === 'rain') return iconPalette.rainDrops[1] || '#38BDF8';
      if (tone === 'storm') return iconPalette.boltStops[1] || '#FACC15';
      if (tone === 'night') return '#818CF8';
      return iconPalette.cloudCoolStops[1] || '#60A5FA';
    },
    [materialWeather, iconPalette]
  );

  const todayForecast = snapshot?.daily?.[0] || null;

  const detailRows = useMemo(() => {
    const tempRange = todayForecast
      ? `${todayForecast.tempMin}°C — ${todayForecast.tempMax}°C`
      : '—';
    const feelsLike =
      snapshot?.apparentTemp !== null && snapshot?.apparentTemp !== undefined
        ? `${Math.round(snapshot.apparentTemp)}°C`
        : '—';
    const humidity =
      snapshot?.humidity !== null && snapshot?.humidity !== undefined
        ? `${Math.round(snapshot.humidity)}%`
        : '—';
    const dewPoint =
      snapshot?.dewPoint !== null && snapshot?.dewPoint !== undefined
        ? `${Math.round(snapshot.dewPoint)}°C`
        : '—';
    const windText =
      snapshot?.windSpeed !== null && snapshot?.windSpeed !== undefined
        ? `${snapshot.windSpeed.toFixed(1)} km/h`
        : '—';
    const gustText =
      snapshot?.windGusts !== null && snapshot?.windGusts !== undefined
        ? `${snapshot.windGusts.toFixed(1)} km/h`
        : '—';
    const rainProb =
      todayForecast?.precipProbMax !== null && todayForecast?.precipProbMax !== undefined
        ? `${Math.round(todayForecast.precipProbMax)}%`
        : '—';
    const rainVol =
      snapshot?.precipitation !== null && snapshot?.precipitation !== undefined
        ? `${snapshot.precipitation.toFixed(1)} mm`
        : '—';
    const rainDaily =
      todayForecast?.precipSum !== null && todayForecast?.precipSum !== undefined
        ? `${todayForecast.precipSum.toFixed(1)} mm`
        : '—';
    const clouds =
      snapshot?.cloudCover !== null && snapshot?.cloudCover !== undefined
        ? `${Math.round(snapshot.cloudCover)}%`
        : '—';
    const pressure =
      snapshot?.pressureMsl !== null && snapshot?.pressureMsl !== undefined
        ? `${Math.round(snapshot.pressureMsl)} hPa`
        : '—';
    const visibility =
      snapshot?.visibilityKm !== null && snapshot?.visibilityKm !== undefined
        ? `${snapshot.visibilityKm} km`
        : '—';
    const sunCycle =
      todayForecast?.sunrise || todayForecast?.sunset
        ? `${formatClockTimeFromIso(todayForecast.sunrise)} / ${formatClockTimeFromIso(todayForecast.sunset)}`
        : '—';
    const coords = snapshot
      ? `${snapshot.latitude.toFixed(3)}°N, ${snapshot.longitude.toFixed(3)}°E`
      : '10.777°N, 106.701°E';
    const tzLabel = snapshot
      ? `${snapshot.timezone} (${snapshot.timezoneAbbr})`
      : 'Asia/Ho_Chi_Minh (GMT+7)';

    return [
      {
        id: 'condition',
        icon: wmoMeta.lucideIcon,
        color: getToneColor(wmoMeta.tone),
        label: isEn ? 'Sky Condition' : 'Trạng thái thời tiết',
        value: `${fullConditionLabel} (WMO ${activeCode})`,
      },
      {
        id: 'temp',
        icon: 'thermometer',
        color: '#F97316',
        label: isEn ? 'Current / Feels Like' : 'Nhiệt độ / Cảm giác như',
        value: `${displayTemp}°C / ${feelsLike}`,
      },
      {
        id: 'range',
        icon: 'arrow-left-right',
        color: '#EF4444',
        label: isEn ? "Today's Low — High" : 'Biên độ nhiệt hôm nay (Thấp — Cao)',
        value: tempRange,
      },
      {
        id: 'humidity',
        icon: 'droplet',
        color: '#0EA5E9',
        label: isEn ? 'Humidity / Dew Point' : 'Độ ẩm / Điểm sương',
        value: `${humidity} / ${dewPoint}`,
      },
      {
        id: 'rain',
        icon: 'cloud-rain',
        color: '#2563EB',
        label: isEn ? 'Rain Chance / Precipitation' : 'Xác suất mưa / Lượng mưa hiện tại',
        value: `${rainProb} · ${rainVol}`,
      },
      {
        id: 'rain-sum',
        icon: 'umbrella',
        color: '#3B82F6',
        label: isEn ? 'Total Daily Rainfall' : 'Tổng lượng mưa dự kiến hôm nay',
        value: rainDaily,
      },
      {
        id: 'wind',
        icon: 'wind',
        color: '#14B8A6',
        label: isEn ? 'Wind Speed / Gusts' : 'Tốc độ gió / Gió giật',
        value: `${windText} / ${gustText}`,
      },
      {
        id: 'wind-dir',
        icon: 'compass',
        color: '#06B6D4',
        label: isEn ? 'Wind Direction' : 'Hướng gió',
        value: formatWindDirection(snapshot?.windDirection ?? null, isEn),
      },
      {
        id: 'uv',
        icon: 'sun',
        color: '#F59E0B',
        label: isEn ? 'Max UV Index' : 'Chỉ số tia UV tối đa',
        value: formatUvLevel(todayForecast?.uvMax ?? null, isEn),
      },
      {
        id: 'clouds',
        icon: 'cloud',
        color: '#64748B',
        label: isEn ? 'Cloud Cover' : 'Độ che phủ mây',
        value: clouds,
      },
      {
        id: 'pressure',
        icon: 'gauge',
        color: '#8B5CF6',
        label: isEn ? 'Atmospheric Pressure' : 'Áp suất khí quyển (MSL)',
        value: pressure,
      },
      {
        id: 'visibility',
        icon: 'eye',
        color: '#10B981',
        label: isEn ? 'Visibility' : 'Tầm nhìn xa',
        value: visibility,
      },
      {
        id: 'sun-cycle',
        icon: 'clock',
        color: '#EA580C',
        label: isEn ? 'Sunrise / Sunset' : 'Bình minh / Hoàng hôn',
        value: sunCycle,
      },
      {
        id: 'location',
        icon: 'map-pin',
        color: '#EC4899',
        label: isEn ? 'Coordinates & Timezone' : 'Tọa độ & Múi giờ',
        value: `${coords} · ${tzLabel}`,
      },
      {
        id: 'updated',
        icon: 'refresh-cw',
        color: '#6366F1',
        label: isEn ? 'Last Synced' : 'Cập nhật gần nhất',
        value: snapshot ? `${snapshot.updatedAt} (Open-Meteo)` : isEn ? 'Syncing...' : 'Đang đồng bộ...',
      },
    ];
  }, [activeCode, displayTemp, fullConditionLabel, getToneColor, isEn, snapshot, todayForecast, wmoMeta.lucideIcon, wmoMeta.tone]);

  const handleOpenDetails = () => {
    onCycle?.();
    SoundEngine.playWeatherFeedback(wmoMeta.condition);
    setIsDetailsOpen(true);
  };

  const showDate = collapseStage < 1;
  const showTime = collapseStage < 2;
  const showWeather = collapseStage < 3;

  return (
    <>
      {showWeather && (
        <div className="flex items-center gap-1.5 shrink-0 select-none">
          <div
            id="weather-widget-card"
            role="button"
            tabIndex={0}
            data-element-type="card"
            data-weather-card="true"
            data-collapse-stage={collapseStage}
            onClick={handleOpenDetails}
            onKeyDown={(e) => {
              if (e.target !== e.currentTarget) return;
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleOpenDetails();
              }
            }}
            aria-label={
              isEn
                ? `Weather ${fullConditionLabel} ${displayTemp}°C in ${displayLocation}, ${dateInfo.fullDateHeader} at ${dateInfo.timeStr}. Click to view full weather list`
                : `Thời tiết ${fullConditionLabel} ${displayTemp}°C tại ${displayLocation}, ${dateInfo.fullDateHeader}, ${dateInfo.timeStr}. Nhấn để xem danh sách thông tin thời tiết đầy đủ`
            }
            title={
              isEn
                ? `${fullConditionLabel} (${displayTemp}°C) • ${displayLocation} • Click for full weather details`
                : `${fullConditionLabel} (${displayTemp}°C) • ${displayLocation} • Nhấn xem chi tiết thời tiết`
            }
            data-theme-synced="true"
            data-weather-material={materialId}
            data-weather-appearance={activeAppearance}
            style={{
              fontFamily: resolvedFontFamily,
              letterSpacing: resolvedLetterSpacing,
            }}
            className="relative h-[38px] sm:h-[50px] px-2 sm:px-3.5 lg:px-4 py-1 sm:py-1.5 rounded-[var(--radius-widget,var(--radius-subcard,var(--radius-card,14px)))] flex items-center justify-between gap-2 sm:gap-2.5 lg:gap-3 cursor-pointer overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            {/* 1. BÊN TRÁI: ĐỒNG HỒ HH:MM (24H) — Ẩn khi collapseStage >= 2 */}
            {showTime && (
              <>
                <div
                  id="weather-time-block"
                  className="relative z-20 flex flex-col items-start justify-center shrink-0"
                >
                  <span
                    suppressHydrationWarning
                    style={{
                      color: resolvedTimeColor,
                      fontFamily: resolvedFontFamily,
                      fontWeight: materialWeather?.timeFontWeight ?? 700,
                      letterSpacing: resolvedLetterSpacing,
                    }}
                    className="typo-h3 font-bold leading-none tracking-tight tabular-nums"
                  >
                    {dateInfo.timeStr}
                  </span>
                </div>

                {/* VÁCH NGĂN 1 */}
                <div
                  id="weather-divider-1"
                  className="relative z-10 w-[1px] sm:w-[1.5px] h-5 sm:h-8 rounded-full shrink-0 opacity-70"
                  style={{ backgroundColor: resolvedDividerColor }}
                  aria-hidden="true"
                />
              </>
            )}

            {/* 2. Ở GIỮA: ICON THỜI TIẾT ĐỒNG BỘ CHẤT LIỆU + NHIỆT ĐỘ + TRẠNG THÁI + KHU VỰC */}
            <div
              id="weather-info-block"
              className="relative z-20 flex items-center gap-1.5 sm:gap-2 lg:gap-2.5 shrink-0 min-w-0"
            >
              <div
                id="weather-icon-badge"
                className={`relative shrink-0 w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center transition-all duration-200 ${
                  materialWeather?.badgeShapeClass ?? ''
                }`}
                data-weather-theme={activeStyleId}
                data-weather-material={materialId}
                style={
                  materialWeather
                    ? {
                        background: materialWeather.badgeBg,
                        border: materialWeather.badgeBorder,
                        outline: materialWeather.badgeOutline,
                        outlineOffset: materialWeather.badgeOutline ? '-2.5px' : undefined,
                        boxShadow: materialWeather.badgeShadow,
                      }
                    : undefined
                }
              >
                <WebIcon
                  name={wmoMeta.lucideIcon}
                  strokeWidth={materialWeather?.iconStrokeWidth ?? 2.2}
                  className={
                    materialWeather
                      ? 'w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] shrink-0'
                      : 'w-5 h-5 sm:w-6 sm:h-6 shrink-0'
                  }
                  style={{
                    color: getToneColor(wmoMeta.tone),
                    filter: materialWeather?.iconGlyphShadow ?? iconPalette.glyphShadow,
                  }}
                />
              </div>
              <div className="flex flex-col justify-center leading-tight text-left min-w-0">
                <div className="flex items-center gap-1 whitespace-nowrap">
                  <span
                    suppressHydrationWarning
                    style={{
                      color: resolvedTempColor,
                      fontFamily: resolvedFontFamily,
                      letterSpacing: resolvedLetterSpacing,
                    }}
                    className="typo-h5 font-bold leading-none tracking-tight tabular-nums"
                  >
                    {displayTemp}°C
                  </span>
                  <span
                    suppressHydrationWarning
                    style={{
                      color: resolvedConditionColor,
                      fontFamily: resolvedFontFamily,
                      letterSpacing: resolvedLetterSpacing,
                    }}
                    className="inline typo-caption font-bold leading-none whitespace-nowrap ml-0.5"
                  >
                    {compactCondition}
                  </span>
                </div>
                <div
                  className="flex items-center gap-1 mt-0.5 min-w-0"
                  style={{ color: resolvedLocationTextColor }}
                >
                  <WebIcon
                    name="map-pin"
                    strokeWidth={materialWeather?.iconStrokeWidth ?? 2.2}
                    className="w-3 h-3 shrink-0"
                    style={{ color: resolvedLocationIconColor }}
                  />
                  <span
                    suppressHydrationWarning
                    style={{ fontFamily: resolvedFontFamily, letterSpacing: resolvedLetterSpacing }}
                    className="typo-label font-medium leading-none truncate max-w-[92px] sm:max-w-[110px] lg:max-w-[140px]"
                  >
                    {displayLocation}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. BÊN PHẢI: THỨ, NGÀY THÁNG NĂM — Ẩn đầu tiên khi collapseStage >= 1 */}
            {showDate && (
              <>
                {/* VÁCH NGĂN 2 */}
                <div
                  id="weather-divider-2"
                  className="block relative z-10 w-[1.5px] h-6 sm:h-8 rounded-full shrink-0 opacity-70"
                  style={{ backgroundColor: resolvedDividerColor }}
                  aria-hidden="true"
                />

                <div
                  id="weather-date-block"
                  className="flex relative z-20 flex-col items-start justify-center gap-0.5 shrink-0 text-left leading-tight"
                >
                  <span
                    suppressHydrationWarning
                    style={{
                      color: resolvedDatePrimaryColor,
                      fontFamily: resolvedFontFamily,
                      letterSpacing: resolvedLetterSpacing,
                    }}
                    className="typo-body-sm font-bold whitespace-nowrap leading-none tracking-tight"
                  >
                    <span className="hidden sm:inline">{dateInfo.dayName}</span>
                    <span className="inline sm:hidden">{dateInfo.shortDayName}</span>
                  </span>
                  <span
                    suppressHydrationWarning
                    style={{
                      color: resolvedDateSecondaryColor,
                      fontFamily: resolvedFontFamily,
                      letterSpacing: resolvedLetterSpacing,
                    }}
                    className="typo-caption font-semibold whitespace-nowrap leading-none tabular-nums"
                  >
                    <span className="xl:hidden">{dateInfo.compactDate}</span>
                    <span className="hidden xl:inline">{dateInfo.fullMonthDate}</span>
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* DANH SÁCH THÔNG TIN THỜI TIẾT ĐẦY ĐỦ */}
      {isDetailsOpen && (
        <Modal
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          title={isEn ? 'Detailed Weather Information' : 'Thông Tin Thời Tiết Chi Tiết'}
          icon={
            <span
              className={`w-7 h-7 flex items-center justify-center shrink-0 ${
                materialWeather?.badgeShapeClass ?? ''
              }`}
              style={
                materialWeather
                  ? {
                      background: materialWeather.badgeBg,
                      border: materialWeather.badgeBorder,
                      outline: materialWeather.badgeOutline,
                      outlineOffset: materialWeather.badgeOutline ? '-2px' : undefined,
                      boxShadow: materialWeather.badgeShadow,
                    }
                  : undefined
              }
            >
              <WebIcon
                name={wmoMeta.lucideIcon}
                strokeWidth={materialWeather?.iconStrokeWidth ?? 2.2}
                className={materialWeather ? 'w-4 h-4 shrink-0' : 'w-5 h-5 shrink-0'}
                style={{
                  color: getToneColor(wmoMeta.tone),
                  filter: materialWeather?.iconGlyphShadow,
                }}
              />
            </span>
          }
          maxWidth="2xl"
        >
          <div
            className="flex flex-col gap-5 p-4 sm:p-6"
            data-weather-material={materialId}
            data-weather-appearance={activeAppearance}
            style={{
              fontFamily: resolvedFontFamily,
              letterSpacing: resolvedLetterSpacing,
            }}
          >
            {/* Tóm tắt nhanh khu vực & nút đồng bộ */}
            <div
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b"
              style={{ borderColor: 'var(--border-subcard, var(--border-color))' }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-12 h-12 flex items-center justify-center shrink-0 ${
                    materialWeather?.badgeShapeClass ?? 'rounded-[12px] border'
                  }`}
                  style={
                    materialWeather
                      ? {
                          background: materialWeather.badgeBg,
                          border: materialWeather.badgeBorder,
                          outline: materialWeather.badgeOutline,
                          outlineOffset: materialWeather.badgeOutline ? '-3px' : undefined,
                          boxShadow: materialWeather.badgeShadow,
                        }
                      : {
                          background: 'var(--bg-subcard, var(--surface-tertiary-bg, transparent))',
                          borderColor: 'var(--border-subcard, var(--border-color))',
                        }
                  }
                >
                  <WebIcon
                    name={wmoMeta.lucideIcon}
                    strokeWidth={materialWeather?.iconStrokeWidth ?? 2.2}
                    className="w-7 h-7 shrink-0"
                    style={{
                      color: getToneColor(wmoMeta.tone),
                      filter: materialWeather?.iconGlyphShadow,
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span
                      className="typo-h1 font-bold tabular-nums leading-none"
                      style={{ color: resolvedTempColor }}
                    >
                      {displayTemp}°C
                    </span>
                    <span
                      className="typo-body font-bold"
                      style={{ color: resolvedConditionColor }}
                    >
                      {fullConditionLabel}
                    </span>
                  </div>
                  <div
                    className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 typo-caption"
                    style={{ color: resolvedDateSecondaryColor }}
                    suppressHydrationWarning
                  >
                    <span className="inline-flex items-center gap-1 font-semibold" style={{ color: resolvedLocationTextColor }}>
                      <WebIcon
                        name="map-pin"
                        strokeWidth={materialWeather?.iconStrokeWidth ?? 2.2}
                        className="w-3 h-3 shrink-0"
                        style={{ color: resolvedLocationIconColor }}
                      />
                      <span>{displayLocation}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{dateInfo.fullDateHeader}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className="font-bold tabular-nums"
                      style={{
                        color: resolvedTimeColor,
                        fontFamily: resolvedFontFamily,
                        fontWeight: materialWeather?.timeFontWeight ?? 700,
                      }}
                    >
                      {dateInfo.timeStr24Full}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => handleFetchGeoWeather(e, false)}
                disabled={isLoadingGeo}
                className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] typo-caption font-bold cursor-pointer transition-opacity hover:opacity-85 disabled:opacity-60 border shrink-0"
                style={{
                  background: 'var(--bg-subcard, var(--surface-tertiary-bg, transparent))',
                  borderColor: 'var(--border-subcard, var(--border-color))',
                  color: 'var(--text-link, var(--color-primary))',
                }}
              >
                <WebIcon
                  name="refresh-cw"
                  className={`w-3.5 h-3.5 shrink-0 ${isLoadingGeo ? 'animate-spin' : ''}`}
                />
                <span>
                  {isLoadingGeo
                    ? isEn
                      ? 'Syncing...'
                      : 'Đang cập nhật...'
                    : isEn
                      ? 'Sync Location'
                      : 'Cập nhật vị trí'}
                </span>
              </button>
            </div>

            {/* 1. Danh sách chỉ số thời tiết chi tiết */}
            <section aria-label={isEn ? 'Current weather metrics' : 'Chỉ số thời tiết hiện tại'}>
              <h3
                className="typo-label font-bold uppercase tracking-wider mb-2"
                style={{ color: 'var(--text-secondary)' }}
              >
                {isEn ? 'Current Conditions' : 'Danh sách chỉ số hiện tại'}
              </h3>
              <dl
                className="divide-y rounded-[12px] border overflow-hidden"
                style={{
                  borderColor: 'var(--border-subcard, var(--border-color))',
                  background: 'var(--bg-subcard, var(--surface-tertiary-bg, transparent))',
                }}
              >
                {detailRows.map((row) => (
                  <div
                    key={row.id}
                    className="flex items-center justify-between gap-4 px-3.5 py-2.5"
                    style={{ borderColor: 'var(--border-subcard, var(--border-color))' }}
                  >
                    <dt
                      className="flex items-center gap-2.5 min-w-0 typo-body-sm font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <WebIcon
                        name={row.icon}
                        className="w-4 h-4 shrink-0"
                        style={{ color: row.color }}
                      />
                      <span className="truncate">{row.label}</span>
                    </dt>
                    <dd
                      className="typo-body-sm font-bold text-right tabular-nums shrink-0"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* 2. Danh sách dự báo theo giờ (6 khung giờ tới) */}
            {snapshot && snapshot.hourly.length > 0 && (
              <section aria-label={isEn ? 'Hourly forecast' : 'Dự báo theo giờ'}>
                <h3
                  className="typo-label font-bold uppercase tracking-wider mb-2"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {isEn ? 'Next 6 Hours' : 'Dự báo 6 giờ tới'}
                </h3>
                <ul
                  className="divide-y rounded-[12px] border overflow-hidden"
                  style={{
                    borderColor: 'var(--border-subcard, var(--border-color))',
                    background: 'var(--bg-subcard, var(--surface-tertiary-bg, transparent))',
                  }}
                >
                  {snapshot.hourly.map((slot, idx) => {
                    const slotMeta = resolveWmoCondition(slot.weatherCode, activeIsDay);
                    return (
                      <li
                        key={`${slot.timeLabel}-${idx}`}
                        className="flex items-center justify-between gap-3 px-3.5 py-2 typo-body-sm"
                        style={{ borderColor: 'var(--border-subcard, var(--border-color))' }}
                      >
                        <span
                          className="font-bold tabular-nums w-20 shrink-0"
                          style={{ color: resolvedTimeColor, fontFamily: resolvedFontFamily }}
                        >
                          {slot.timeLabel}
                        </span>
                        <span
                          className="flex items-center gap-2 flex-1 min-w-0"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <span
                            className={`w-6 h-6 flex items-center justify-center shrink-0 ${
                              materialWeather?.badgeShapeClass ?? ''
                            }`}
                            style={
                              materialWeather
                                ? {
                                    background: materialWeather.badgeBg,
                                    border: materialWeather.badgeBorder,
                                    boxShadow: materialWeather.badgeShadow,
                                  }
                                : undefined
                            }
                          >
                            <WebIcon
                              name={slotMeta.lucideIcon}
                              strokeWidth={materialWeather?.iconStrokeWidth ?? 2.2}
                              className={materialWeather ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'}
                              style={{
                                color: getToneColor(slotMeta.tone),
                                filter: materialWeather?.iconGlyphShadow,
                              }}
                            />
                          </span>
                          <span className="truncate">
                            {isEn ? slotMeta.labelEn : slotMeta.labelVi}
                          </span>
                        </span>
                        <span
                          className="inline-flex items-center gap-1 typo-caption font-semibold tabular-nums w-14 justify-end shrink-0"
                          style={{ color: activeAppearance === 'light' ? '#0284C7' : '#38BDF8' }}
                        >
                          <WebIcon
                            name="droplet"
                            strokeWidth={materialWeather?.iconStrokeWidth ?? 2.2}
                            className="w-3 h-3 shrink-0"
                          />
                          <span>{slot.precipProb !== null ? `${slot.precipProb}%` : '—'}</span>
                        </span>
                        <span
                          className="font-bold tabular-nums w-12 text-right shrink-0"
                          style={{ color: resolvedTempColor }}
                        >
                          {slot.temp}°C
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {/* 3. Danh sách dự báo 5 ngày tới */}
            {snapshot && snapshot.daily.length > 0 && (
              <section aria-label={isEn ? '5-day forecast' : 'Dự báo 5 ngày tới'}>
                <h3
                  className="typo-label font-bold uppercase tracking-wider mb-2"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {isEn ? '5-Day Forecast' : 'Dự báo 5 ngày tới'}
                </h3>
                <ul
                  className="divide-y rounded-[12px] border overflow-hidden"
                  style={{
                    borderColor: 'var(--border-subcard, var(--border-color))',
                    background: 'var(--bg-subcard, var(--surface-tertiary-bg, transparent))',
                  }}
                >
                  {snapshot.daily.map((day, idx) => {
                    const dayMeta = resolveWmoCondition(day.weatherCode, true);
                    return (
                      <li
                        key={day.dateIso}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 typo-body-sm"
                        style={{ borderColor: 'var(--border-subcard, var(--border-color))' }}
                      >
                        <span
                          className="font-bold w-28 shrink-0 truncate"
                          style={{ color: resolvedDatePrimaryColor }}
                        >
                          {formatForecastDayLabel(day.dateIso, idx, isEn)}
                        </span>
                        <span
                          className="flex items-center gap-2 flex-1 min-w-0"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <span
                            className={`w-6 h-6 flex items-center justify-center shrink-0 ${
                              materialWeather?.badgeShapeClass ?? ''
                            }`}
                            style={
                              materialWeather
                                ? {
                                    background: materialWeather.badgeBg,
                                    border: materialWeather.badgeBorder,
                                    boxShadow: materialWeather.badgeShadow,
                                  }
                                : undefined
                            }
                          >
                            <WebIcon
                              name={dayMeta.lucideIcon}
                              strokeWidth={materialWeather?.iconStrokeWidth ?? 2.2}
                              className={materialWeather ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'}
                              style={{
                                color: getToneColor(dayMeta.tone),
                                filter: materialWeather?.iconGlyphShadow,
                              }}
                            />
                          </span>
                          <span className="truncate">
                            {isEn ? dayMeta.labelEn : dayMeta.labelVi}
                          </span>
                        </span>
                        <span
                          className="hidden sm:inline-flex items-center gap-1 typo-caption font-semibold tabular-nums w-14 justify-end shrink-0"
                          style={{ color: activeAppearance === 'light' ? '#0284C7' : '#38BDF8' }}
                        >
                          <WebIcon
                            name="droplet"
                            strokeWidth={materialWeather?.iconStrokeWidth ?? 2.2}
                            className="w-3 h-3 shrink-0"
                          />
                          <span>{day.precipProbMax !== null ? `${Math.round(day.precipProbMax)}%` : '—'}</span>
                        </span>
                        <span
                          className="font-bold tabular-nums w-24 text-right shrink-0"
                          style={{ color: resolvedTempColor }}
                        >
                          <span style={{ color: resolvedDateSecondaryColor }}>{day.tempMin}°</span>
                          <span className="mx-1 opacity-50">/</span>
                          <span>{day.tempMax}°C</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </div>
        </Modal>
      )}
    </>
  );
};

export const WeatherCard = WeatherWidget;
