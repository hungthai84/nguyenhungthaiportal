import { readControlledFontScale } from './ui/themePersistence.ts';

export type TypographyFontFamilyRole = 'primary' | 'heading' | 'body' | 'numeric' | 'quote';
export type TypographyResponsiveBehavior = 'breakpoint-tier' | 'fixed';
export type TypographySupportedPlayWeight = 400 | 700;
export type TypographySupportedQuoteWeight = 500 | 600 | 700;

export interface TypographyTokenSpec {
  id: string;
  semanticRole: string;
  /** Compatibility display label */
  token: string;
  /** Canonical CSS variable name */
  cssVariable: string;
  /** Compatibility alias for cssVariable */
  cssVar: string;
  className: string;
  fontFamily: TypographyFontFamilyRole;
  fontWeight: TypographySupportedPlayWeight | TypographySupportedQuoteWeight;
  desktop: string;
  tablet: string;
  mobile: string;
  /** Reference fluid clamp formula (calibrated to 375px–1200px) for metadata/compatibility */
  fluidClamp: string;
  lineHeight: string;
  letterSpacing: string;
  textWrap: 'balance' | 'pretty' | 'normal';
  minimumReadableSize: string;
  responsiveBehavior: TypographyResponsiveBehavior;
  /** Optional restriction note (e.g. Micro Typography restricted to miniature graphic UI) */
  usageRestriction?: string;
}

export const TYPOGRAPHY_FONT_FAMILIES = {
  primary:
    "'Play', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  quote: "'Dancing Script', cursive",
} as const;

/**
 * Verified Google Fonts face weights actually loaded in index.html:
 * - Play: 400 (Regular), 700 (Bold) — Google Fonts does NOT ship 500 or 600 for Play.
 * - Dancing Script: 500, 600, 700.
 */
export const LOADED_FONT_WEIGHTS = {
  Play: [400, 700] as const,
  'Dancing Script': [500, 600, 700] as const,
} as const;

export const TYPOGRAPHY_BREAKPOINTS = {
  mobileMax: 767,
  tabletMin: 768,
  tabletMax: 1199,
  desktopMin: 1200,
} as const;

/**
 * ONE TYPOGRAPHY REGISTRY — Single Source of Truth for Website Typography.
 * - Primary Font: Play (400 / 700)
 * - Quote Font: Dancing Script (500 / 600 / 700)
 * - Responsive Engine: Breakpoint Typography via CSS Media Queries in src/styles/tokens.css
 *   (Mobile <768px | Tablet 768px–1199px | Desktop >=1200px)
 */
export const TYPOGRAPHY_SCALE: Record<string, TypographyTokenSpec> = {
  display: {
    id: 'display',
    semanticRole: 'Hero title nổi bật, thông điệp trọng tâm',
    token: 'Display – Tiêu đề nổi bật',
    cssVariable: '--fs-display',
    cssVar: '--fs-display',
    className: 'typo-display',
    fontFamily: 'heading',
    fontWeight: 700,
    desktop: '36px',
    tablet: '31px',
    mobile: '26px',
    fluidClamp: 'clamp(26px, calc(21.45px + 1.212vw), 36px)',
    lineHeight: '1.16',
    letterSpacing: '-0.024em',
    textWrap: 'balance',
    minimumReadableSize: '26px',
    responsiveBehavior: 'breakpoint-tier',
  },
  h1: {
    id: 'h1',
    semanticRole: 'Tiêu đề chính của trang (mỗi trang tối đa 1 H1 chính)',
    token: 'H1 – Tiêu đề trang',
    cssVariable: '--fs-h1',
    cssVar: '--fs-h1',
    className: 'typo-h1',
    fontFamily: 'heading',
    fontWeight: 700,
    desktop: '30px',
    tablet: '26px',
    mobile: '22px',
    fluidClamp: 'clamp(22px, calc(18.36px + 0.97vw), 30px)',
    lineHeight: '1.22',
    letterSpacing: '-0.02em',
    textWrap: 'balance',
    minimumReadableSize: '22px',
    responsiveBehavior: 'breakpoint-tier',
  },
  h2: {
    id: 'h2',
    semanticRole: 'Tiêu đề khu vực nội dung lớn',
    token: 'H2 – Tiêu đề khu vực',
    cssVariable: '--fs-h2',
    cssVar: '--fs-h2',
    className: 'typo-h2',
    fontFamily: 'heading',
    fontWeight: 700,
    desktop: '24px',
    tablet: '21px',
    mobile: '19px',
    fluidClamp: 'clamp(19px, calc(16.73px + 0.606vw), 24px)',
    lineHeight: '1.26',
    letterSpacing: '-0.016em',
    textWrap: 'balance',
    minimumReadableSize: '19px',
    responsiveBehavior: 'breakpoint-tier',
  },
  h3: {
    id: 'h3',
    semanticRole: 'Tên Card và các khối nội dung cấp chính',
    token: 'H3 – Tiêu đề Card',
    cssVariable: '--fs-h3',
    cssVar: '--fs-h3',
    className: 'typo-h3',
    fontFamily: 'heading',
    fontWeight: 700,
    desktop: '20px',
    tablet: '18.5px',
    mobile: '17px',
    fluidClamp: 'clamp(17px, calc(15.64px + 0.364vw), 20px)',
    lineHeight: '1.3',
    letterSpacing: '-0.01em',
    textWrap: 'balance',
    minimumReadableSize: '17px',
    responsiveBehavior: 'breakpoint-tier',
  },
  h4: {
    id: 'h4',
    semanticRole: 'Tên Subcard',
    token: 'H4 – Tiêu đề Sub Card',
    cssVariable: '--fs-h4',
    cssVar: '--fs-h4',
    className: 'typo-h4',
    fontFamily: 'heading',
    fontWeight: 700,
    desktop: '18px',
    tablet: '17px',
    mobile: '16px',
    fluidClamp: 'clamp(16px, calc(15.09px + 0.242vw), 18px)',
    lineHeight: '1.32',
    letterSpacing: '-0.005em',
    textWrap: 'balance',
    minimumReadableSize: '16px',
    responsiveBehavior: 'breakpoint-tier',
  },
  h5: {
    id: 'h5',
    semanticRole: 'Tiêu đề thành phần bên trong Subcard',
    token: 'H5 – Tiêu đề nhỏ',
    cssVariable: '--fs-h5',
    cssVar: '--fs-h5',
    className: 'typo-h5',
    fontFamily: 'heading',
    fontWeight: 700,
    desktop: '16px',
    tablet: '15.5px',
    mobile: '15px',
    fluidClamp: 'clamp(15px, calc(14.55px + 0.121vw), 16px)',
    lineHeight: '1.35',
    letterSpacing: '-0.005em',
    textWrap: 'balance',
    minimumReadableSize: '15px',
    responsiveBehavior: 'breakpoint-tier',
  },
  bannerTitle: {
    id: 'bannerTitle',
    semanticRole: 'Tiêu đề Hero Banner rút gọn (độc lập với H1 trang chính)',
    token: 'Banner Title – Tiêu đề Hero Banner',
    cssVariable: '--fs-banner-title',
    cssVar: '--fs-banner-title',
    className: 'typo-banner-title',
    fontFamily: 'heading',
    fontWeight: 700,
    desktop: '20px',
    tablet: '18.5px',
    mobile: '17px',
    fluidClamp: 'clamp(17px, calc(15.64px + 0.364vw), 20px)',
    lineHeight: '1.28',
    letterSpacing: '-0.01em',
    textWrap: 'balance',
    minimumReadableSize: '17px',
    responsiveBehavior: 'breakpoint-tier',
  },
  bodyLarge: {
    id: 'bodyLarge',
    semanticRole: 'Giới thiệu, đoạn dẫn và nội dung nổi bật',
    token: 'Body Large',
    cssVariable: '--fs-body-lg',
    cssVar: '--fs-body-lg',
    className: 'typo-body-lg',
    fontFamily: 'body',
    fontWeight: 400,
    desktop: '17.5px',
    tablet: '16.5px',
    mobile: '15.5px',
    fluidClamp: 'clamp(15.5px, calc(14.59px + 0.242vw), 17.5px)',
    lineHeight: '1.6',
    letterSpacing: '0.005em',
    textWrap: 'pretty',
    minimumReadableSize: '15.5px',
    responsiveBehavior: 'breakpoint-tier',
  },
  body: {
    id: 'body',
    semanticRole: 'Nội dung văn bản thông thường',
    token: 'Body Regular',
    cssVariable: '--fs-body',
    cssVar: '--fs-body',
    className: 'typo-body',
    fontFamily: 'body',
    fontWeight: 400,
    desktop: '15.5px',
    tablet: '15px',
    mobile: '15px',
    fluidClamp: 'clamp(15px, calc(14.77px + 0.061vw), 15.5px)',
    lineHeight: '1.6',
    letterSpacing: '0.005em',
    textWrap: 'pretty',
    minimumReadableSize: '15px',
    responsiveBehavior: 'breakpoint-tier',
  },
  bodySmall: {
    id: 'bodySmall',
    semanticRole: 'Chi tiết phụ, nội dung trong thẻ nhỏ / Subcard',
    token: 'Body Small',
    cssVariable: '--fs-body-sm',
    cssVar: '--fs-body-sm',
    className: 'typo-body-sm',
    fontFamily: 'body',
    fontWeight: 400,
    desktop: '14px',
    tablet: '14px',
    mobile: '13.5px',
    fluidClamp: 'clamp(13.5px, calc(13.27px + 0.061vw), 14px)',
    lineHeight: '1.55',
    letterSpacing: '0.005em',
    textWrap: 'pretty',
    minimumReadableSize: '13.5px',
    responsiveBehavior: 'breakpoint-tier',
  },
  caption: {
    id: 'caption',
    semanticRole: 'Ngày tháng, mô tả bổ sung, ghi chú',
    token: 'Caption / Metadata',
    cssVariable: '--fs-caption',
    cssVar: '--fs-caption',
    className: 'typo-caption',
    fontFamily: 'body',
    fontWeight: 400,
    desktop: '12.5px',
    tablet: '12px',
    mobile: '12px',
    fluidClamp: 'clamp(12px, calc(11.77px + 0.061vw), 12.5px)',
    lineHeight: '1.42',
    letterSpacing: '0.01em',
    textWrap: 'pretty',
    minimumReadableSize: '12px',
    responsiveBehavior: 'breakpoint-tier',
  },
  label: {
    id: 'label',
    semanticRole: 'Nhãn chức năng và nhãn phân loại',
    token: 'Label / Tag',
    cssVariable: '--fs-label',
    cssVar: '--fs-label',
    className: 'typo-label',
    fontFamily: 'body',
    fontWeight: 700,
    desktop: '12px',
    tablet: '12px',
    mobile: '12px',
    fluidClamp: '12px',
    lineHeight: '1.38',
    letterSpacing: '0.025em',
    textWrap: 'normal',
    minimumReadableSize: '12px',
    responsiveBehavior: 'fixed',
  },
  badge: {
    id: 'badge',
    semanticRole: 'Trạng thái, tag, thông tin ngắn',
    token: 'Badge',
    cssVariable: '--fs-badge',
    cssVar: '--fs-badge',
    className: 'typo-badge',
    fontFamily: 'body',
    fontWeight: 700,
    desktop: '12px',
    tablet: '12px',
    mobile: '12px',
    fluidClamp: '12px',
    lineHeight: '1.38',
    letterSpacing: '0.025em',
    textWrap: 'normal',
    minimumReadableSize: '12px',
    responsiveBehavior: 'fixed',
  },
  overline: {
    id: 'overline',
    semanticRole: 'Nhãn phân loại trên đầu khối nội dung',
    token: 'Overline – Nhãn phân loại',
    cssVariable: '--fs-overline',
    cssVar: '--fs-overline',
    className: 'typo-overline',
    fontFamily: 'body',
    fontWeight: 700,
    desktop: '12px',
    tablet: '12px',
    mobile: '12px',
    fluidClamp: '12px',
    lineHeight: '1.35',
    letterSpacing: '0.03em',
    textWrap: 'normal',
    minimumReadableSize: '12px',
    responsiveBehavior: 'fixed',
  },
  button: {
    id: 'button',
    semanticRole: 'Nội dung trên nút thao tác',
    token: 'Button',
    cssVariable: '--fs-button',
    cssVar: '--fs-button',
    className: 'typo-button',
    fontFamily: 'body',
    fontWeight: 700,
    desktop: '14px',
    tablet: '14px',
    mobile: '14px',
    fluidClamp: '14px',
    lineHeight: '1.35',
    letterSpacing: '0.01em',
    textWrap: 'normal',
    minimumReadableSize: '14px',
    responsiveBehavior: 'fixed',
  },
  nav: {
    id: 'nav',
    semanticRole: 'Điều hướng Header, Footer và Mobile Navigation',
    token: 'Navigation',
    cssVariable: '--fs-nav',
    cssVar: '--fs-nav',
    className: 'typo-nav',
    fontFamily: 'body',
    fontWeight: 700,
    desktop: '14.5px',
    tablet: '14px',
    mobile: '13.5px',
    fluidClamp: 'clamp(13.5px, calc(13.05px + 0.121vw), 14.5px)',
    lineHeight: '1.35',
    letterSpacing: '0.01em',
    textWrap: 'normal',
    minimumReadableSize: '13.5px',
    responsiveBehavior: 'breakpoint-tier',
  },
  tab: {
    id: 'tab',
    semanticRole: 'Tên các Tab chuyển đổi',
    token: 'Tab',
    cssVariable: '--fs-tab',
    cssVar: '--fs-tab',
    className: 'typo-tab',
    fontFamily: 'body',
    fontWeight: 700,
    desktop: '14px',
    tablet: '14px',
    mobile: '13.5px',
    fluidClamp: 'clamp(13.5px, calc(13.27px + 0.061vw), 14px)',
    lineHeight: '1.35',
    letterSpacing: '0.01em',
    textWrap: 'normal',
    minimumReadableSize: '13.5px',
    responsiveBehavior: 'breakpoint-tier',
  },
  input: {
    id: 'input',
    semanticRole: 'Nội dung nhập liệu và placeholder (tối thiểu 16px tránh zoom iOS)',
    token: 'Input',
    cssVariable: '--fs-input',
    cssVar: '--fs-input',
    className: 'typo-input',
    fontFamily: 'body',
    fontWeight: 400,
    desktop: '16px',
    tablet: '16px',
    mobile: '16px',
    fluidClamp: '16px',
    lineHeight: '1.45',
    letterSpacing: '0em',
    textWrap: 'normal',
    minimumReadableSize: '16px',
    responsiveBehavior: 'fixed',
  },
  kpi: {
    id: 'kpi',
    semanticRole: 'Giá trị số liệu quan trọng (tabular-nums)',
    token: 'KPI Value',
    cssVariable: '--fs-kpi',
    cssVar: '--fs-kpi',
    className: 'typo-kpi',
    fontFamily: 'numeric',
    fontWeight: 700,
    desktop: '30px',
    tablet: '26px',
    mobile: '22px',
    fluidClamp: 'clamp(22px, calc(18.36px + 0.97vw), 30px)',
    lineHeight: '1.18',
    letterSpacing: '-0.02em',
    textWrap: 'normal',
    minimumReadableSize: '22px',
    responsiveBehavior: 'breakpoint-tier',
  },
  quote: {
    id: 'quote',
    semanticRole: 'Câu trích dẫn viết tay, chữ ký trang trí (Dancing Script)',
    token: 'Banner Quote',
    cssVariable: '--fs-quote',
    cssVar: '--fs-quote',
    className: 'banner-quote',
    fontFamily: 'quote',
    fontWeight: 600,
    desktop: '20px',
    tablet: '18.5px',
    mobile: '17px',
    fluidClamp: 'clamp(17px, calc(15.64px + 0.364vw), 20px)',
    lineHeight: '1.35',
    letterSpacing: '0em',
    textWrap: 'balance',
    minimumReadableSize: '17px',
    responsiveBehavior: 'breakpoint-tier',
  },
  popupTitle: {
    id: 'popupTitle',
    semanticRole: 'Tiêu đề Modal và Popup',
    token: 'Popup / Modal Title',
    cssVariable: '--fs-popup-title',
    cssVar: '--fs-popup-title',
    className: 'typo-popup-title',
    fontFamily: 'heading',
    fontWeight: 700,
    desktop: '20px',
    tablet: '18.5px',
    mobile: '17px',
    fluidClamp: 'clamp(17px, calc(15.64px + 0.364vw), 20px)',
    lineHeight: '1.28',
    letterSpacing: '-0.015em',
    textWrap: 'balance',
    minimumReadableSize: '17px',
    responsiveBehavior: 'breakpoint-tier',
  },
  micro: {
    id: 'micro',
    semanticRole: 'Micro Typography — chỉ dành cho giao diện đồ họa thu nhỏ',
    token: 'Micro – Miniature Graphic UI',
    cssVariable: '--fs-micro',
    cssVar: '--fs-micro',
    className: 'typo-micro',
    fontFamily: 'body',
    fontWeight: 700,
    desktop: '10.5px',
    tablet: '10px',
    mobile: '9.5px',
    fluidClamp: 'clamp(9.5px, calc(9.05px + 0.121vw), 10.5px)',
    lineHeight: '1.25',
    letterSpacing: '0.02em',
    textWrap: 'normal',
    minimumReadableSize: '9.5px',
    responsiveBehavior: 'breakpoint-tier',
    usageRestriction:
      'Restricted strictly to miniature graphic UI (diagrams, 3D book covers/spines, timeline fold spines, decorative shelf tags). Never use for readable body or interactive prose.',
  },
};

export function resolveViewportTier(width: number): 'mobile' | 'tablet' | 'desktop' {
  if (!Number.isFinite(width) || width < TYPOGRAPHY_BREAKPOINTS.tabletMin) return 'mobile';
  if (width < TYPOGRAPHY_BREAKPOINTS.desktopMin) return 'tablet';
  return 'desktop';
}

export function resolveTokenSizeForWidth(spec: TypographyTokenSpec, width: number): string {
  const tier = resolveViewportTier(width);
  return spec[tier] || spec.desktop;
}

// Breakpoint tham chiếu mặc định khi không có window
const VIEWPORT_DESKTOP_REF = 1280;

export interface LayoutTypographyEvaluation {
  containerWidth: number;
  containerHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  maxGridCols: number;
  minColWidth: number;
  subcardCount: number;
  isSplitLayout: boolean;
  densityTier: 'compact' | 'balanced' | 'spacious';
  layoutFactor: number;
  colFactor: number;
  optimalChMeasure: string;
}

/**
 * Giữ nguyên tỷ lệ bố cục & cỡ chữ ở mức chuẩn mặc định 100% (1:1).
 * Không tự động phóng to hay thu nhỏ nội dung khi thay đổi kích thước khung.
 */
export function evaluateOverallLayoutTypography(
  targetEl?: HTMLElement | null
): LayoutTypographyEvaluation {
  const vw = typeof window !== 'undefined' ? window.innerWidth : VIEWPORT_DESKTOP_REF;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  let containerWidth = Math.min(1380, vw);
  let containerHeight = Math.max(360, vh * 0.8);
  let maxGridCols = 1;
  let minColWidth = containerWidth;
  let subcardCount = 0;
  let isSplitLayout = false;

  let activeMainCard: HTMLElement | null = null;

  if (typeof document !== 'undefined') {
    const searchRoot = targetEl || document.getElementById('app-content-wrapper') || document.getElementById('global-content-viewport') || document.body;
    const allMainCards = Array.from(
      searchRoot.querySelectorAll<HTMLElement>('.page-main-card, [data-main-card="true"]')
    );

    if (allMainCards.length === 1) {
      activeMainCard = allMainCards[0];
    } else if (allMainCards.length > 1) {
      const viewportCenterY = vh / 2;
      let bestDist = Infinity;
      for (const card of allMainCards) {
        const r = card.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) continue;
        const cardCenterY = r.top + r.height / 2;
        const dist = Math.abs(cardCenterY - viewportCenterY);
        if (dist < bestDist) {
          bestDist = dist;
          activeMainCard = card;
        }
      }
    }

    if (!activeMainCard) {
      activeMainCard = targetEl || document.getElementById('app-content-wrapper') || document.getElementById('global-content-viewport');
    }

    if (activeMainCard) {
      const rect = activeMainCard.getBoundingClientRect();
      if (rect.width > 0) containerWidth = rect.width;
      if (rect.height > 0) containerHeight = rect.height;
      minColWidth = containerWidth;

      const splitContainer = activeMainCard.querySelector<HTMLElement>(
        '#project-detail-layout, #interview-main-content, #about-intro-grid-1'
      );
      if (splitContainer) {
        isSplitLayout = true;
      }

      const grids = activeMainCard.querySelectorAll<HTMLElement>('.grid');
      grids.forEach((g) => {
        const style = window.getComputedStyle(g);
        const cols = style.gridTemplateColumns;
        if (cols && cols !== 'none') {
          const tracks = cols
            .trim()
            .split(/\s+/)
            .filter((t) => t && t !== '0px');
          const trackCount = tracks.length;
          if (trackCount > 1) {
            const gRect = g.getBoundingClientRect();
            const gWidth = gRect.width > 0 ? gRect.width : containerWidth;
            const colGap = parseFloat(style.columnGap || '16') || 16;
            const effectiveColW = (gWidth - colGap * (trackCount - 1)) / trackCount;
            if (trackCount > maxGridCols) maxGridCols = trackCount;
            if (effectiveColW > 80 && effectiveColW < minColWidth) {
              minColWidth = effectiveColW;
            }
          }
        }
      });

      const subcards = activeMainCard.querySelectorAll<HTMLElement>(
        '[data-subcard="true"], .sub-card, .exp-detail-subcard, .skill-swot-subcard, .project-card, .service-card'
      );
      subcardCount = subcards.length;
    }
  }

  const layoutFactor = 1;
  const colFactor = 1;
  const densityTier: LayoutTypographyEvaluation['densityTier'] = 'balanced';
  const optimalChMeasure = '68ch';

  if (typeof document !== 'undefined') {
    const rootEl = document.documentElement;
    rootEl.setAttribute('data-layout-density', densityTier);
    rootEl.setAttribute('data-layout-cols', maxGridCols >= 4 ? '4+' : String(maxGridCols));
    rootEl.style.setProperty('--layout-typo-factor', '1');
    rootEl.style.setProperty('--layout-col-factor', '1');
    rootEl.style.setProperty('--layout-active-w', `${Math.round(containerWidth)}px`);
    rootEl.style.setProperty('--layout-active-h', `${Math.round(containerHeight)}px`);
    rootEl.style.setProperty('--ch-measure', optimalChMeasure);

    if (activeMainCard) {
      activeMainCard.setAttribute('data-layout-density', densityTier);
      activeMainCard.setAttribute('data-layout-cols', maxGridCols >= 4 ? '4+' : String(maxGridCols));
    }
  }

  return {
    containerWidth,
    containerHeight,
    viewportWidth: vw,
    viewportHeight: vh,
    maxGridCols,
    minColWidth: Math.round(minColWidth),
    subcardCount,
    isSplitLayout,
    densityTier,
    layoutFactor,
    colFactor,
    optimalChMeasure,
  };
}

// Global singleton flag to prevent duplicate event listeners
let isResizeListenerBound = false;
let lastAppliedViewportWidth: number | null = null;
let hasInitializedStaticTokens = false;

/**
 * Áp dụng hệ thống Typography chuẩn thống nhất lên tài liệu:
 * - Responsive font-size (--fs-*) được điều phối duy nhất bằng CSS Media Queries trong src/styles/tokens.css
 *   (Mobile <768px | Tablet 768px–1199px | Desktop >=1200px) — KHÔNG ghi đè inline --fs-* khi resize.
 * - Bảo toàn không phá hủy hungthai_font_scale_v1 trong khoảng kiểm soát [0.90, 1.15].
 * - Chỉ cập nhật data-viewport-tier và chỉ số layout khi kích thước thay đổi.
 */
export function applyTypographyScaleToDocument(forcedWidth?: number): void {
  if (typeof document === 'undefined') return;

  const width =
    typeof forcedWidth === 'number' && Number.isFinite(forcedWidth) && forcedWidth > 0
      ? forcedWidth
      : typeof window !== 'undefined'
        ? window.innerWidth
        : VIEWPORT_DESKTOP_REF;

  const isFirstRun = lastAppliedViewportWidth === null;
  if (!isFirstRun && forcedWidth === undefined && lastAppliedViewportWidth === width) {
    return;
  }
  const shouldMeasureLayout =
    isFirstRun ||
    forcedWidth !== undefined ||
    Math.abs((lastAppliedViewportWidth ?? width) - width) >= 2;
  lastAppliedViewportWidth = width;

  const rootEl = document.documentElement;
  const rootStyle = rootEl.style;

  // 1. Static font-family & controlled --font-scale initialization (runs once unless forced)
  if (!hasInitializedStaticTokens || forcedWidth !== undefined) {
    hasInitializedStaticTokens = true;
    rootStyle.setProperty('--font-primary', TYPOGRAPHY_FONT_FAMILIES.primary);
    rootStyle.setProperty('--font-family-primary', TYPOGRAPHY_FONT_FAMILIES.primary);
    rootStyle.setProperty('--font-family-heading', TYPOGRAPHY_FONT_FAMILIES.primary);
    rootStyle.setProperty('--font-family-body', TYPOGRAPHY_FONT_FAMILIES.primary);
    rootStyle.setProperty('--font-family-numeric', TYPOGRAPHY_FONT_FAMILIES.primary);
    rootStyle.setProperty('--font-quote', TYPOGRAPHY_FONT_FAMILIES.quote);

    // Clear any stale inline --fs-* properties so CSS Media Queries in tokens.css remain authoritative
    Object.values(TYPOGRAPHY_SCALE).forEach((spec) => {
      rootStyle.removeProperty(spec.cssVariable);
      rootStyle.removeProperty(`${spec.cssVariable}-fluid`);
    });

    // Controlled, non-destructive font scale (preserves hungthai_font_scale_v1 if present)
    const controlledScale = readControlledFontScale();
    rootStyle.setProperty('--font-scale', String(controlledScale));
    if (controlledScale !== 1) {
      rootEl.setAttribute('data-font-scale', String(Math.round(controlledScale * 100)));
    } else {
      rootEl.removeAttribute('data-font-scale');
    }
    if (document.body) {
      document.body.removeAttribute('data-font-scale');
    }
    rootStyle.setProperty('--layout-typo-factor', '1');
    rootStyle.setProperty('--layout-col-factor', '1');
  }

  // 2. Sync viewport tier attribute for diagnostic / CSS hooks
  const tier = resolveViewportTier(width);
  if (rootEl.getAttribute('data-viewport-tier') !== tier) {
    rootEl.setAttribute('data-viewport-tier', tier);
  }
  rootEl.setAttribute('data-typography-ready', 'true');

  if (shouldMeasureLayout) {
    evaluateOverallLayoutTypography();
  }

  // 3. Lightweight resize listener — only updates data-viewport-tier & layout metrics
  if (typeof window !== 'undefined' && !isResizeListenerBound) {
    isResizeListenerBound = true;
    let rAFId: number | null = null;
    const handleResize = () => {
      if (rAFId) cancelAnimationFrame(rAFId);
      rAFId = requestAnimationFrame(() => {
        rAFId = null;
        applyTypographyScaleToDocument(window.innerWidth);
      });
    };
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });
  }
}
