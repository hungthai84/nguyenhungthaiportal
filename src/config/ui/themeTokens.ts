import type { CardEffectMode, CardStyleMode, WaveMotionMode } from './theme.types.ts';

export const DEFAULT_CARD_STYLE: CardStyleMode = 'light-dong-son-bronze';
export const DEFAULT_CORNER_RADIUS = 14;
export const DEFAULT_WAVE_MOTION: WaveMotionMode = 'normal';
export const DEFAULT_CARD_EFFECT: CardEffectMode = 'default';
export const MIN_CORNER_RADIUS = 0;
export const MAX_CORNER_RADIUS = 28;

export type VisualThemeMode = 'neumorphism' | 'standard';

export const CARD_STYLE_STORAGE_KEY = 'hungthai_card_style_v2';
export const VISUAL_THEME_MODE_STORAGE_KEY = 'hungthai_visual_theme_mode_v1';
export const LAST_STANDARD_CARD_STYLE_STORAGE_KEY = 'hungthai_last_standard_style_v1';
export const COLOR_SCHEME_MODE_STORAGE_KEY = 'hungthai_color_scheme_mode_v1';
export const WALLPAPER_MANUAL_STORAGE_KEY = 'hungthai_wallpaper_manual_v2';
export const GLASS_CUSTOMIZATION_STORAGE_KEY = 'hungthai_glass_customization_v1';
export const WALLPAPER_OVERLAY_STORAGE_KEY = 'hungthai_wallpaper_overlay_v1';
export const ADAPTIVE_ACCENT_STORAGE_KEY = 'hungthai_adaptive_accent_v1';
export const AUTO_TIME_THEME_STORAGE_KEY = 'hungthai_auto_time_theme_v1';
export const GLOBAL_CORNER_RADIUS_STORAGE_KEY = 'hungthai_global_corner_radius_v1';
export const THEME_CORNER_RADIUS_STORAGE_KEY = 'hungthai_theme_corner_radius_v1';
export const WAVE_MOTION_STORAGE_KEY = 'hungthai_wave_motion_v1';
export const CUSTOM_SURFACE_COLOR_STORAGE_KEY = 'hungthai_custom_surface_color_v1';
export const CUSTOM_PRIMARY_COLOR_STORAGE_KEY = 'hungthai_custom_primary_color_v1';
export const CARD_EFFECT_STORAGE_KEY = 'hungthai_card_effect_v1';

export const CARD_STYLE_SYNC_EVENT = 'hungthai:card-style-changed';
export const COLOR_SCHEME_MODE_SYNC_EVENT = 'hungthai:color-scheme-mode-changed';
export const WALLPAPER_SYNC_EVENT = 'hungthai:wallpaper-changed';
export const GLASS_CUSTOMIZATION_SYNC_EVENT = 'hungthai:glass-customization-changed';
export const WALLPAPER_OVERLAY_SYNC_EVENT = 'hungthai:wallpaper-overlay-changed';
export const ADAPTIVE_ACCENT_SYNC_EVENT = 'hungthai:adaptive-accent-changed';
export const AUTO_TIME_THEME_SYNC_EVENT = 'hungthai:auto-time-theme-changed';
export const GLOBAL_CORNER_RADIUS_SYNC_EVENT = 'hungthai:global-corner-radius-changed';
export const THEME_CORNER_RADIUS_SYNC_EVENT = 'hungthai:theme-corner-radius-changed';
export const WAVE_MOTION_SYNC_EVENT = 'hungthai:wave-motion-changed';
export const CUSTOM_SURFACE_COLOR_SYNC_EVENT = 'hungthai:custom-surface-color-changed';
export const CUSTOM_PRIMARY_COLOR_SYNC_EVENT = 'hungthai:custom-primary-color-changed';
export const CARD_EFFECT_SYNC_EVENT = 'hungthai:card-effect-changed';

export interface InterfaceColorPreset {
  id: string;
  labelVi: string;
  labelEn: string;
  hex: string;
  previewBg: string;
}

export const INTERFACE_SURFACE_COLOR_PRESETS: InterfaceColorPreset[] = [
  { id: 'surface-white', labelVi: 'Trắng tinh khiết', labelEn: 'Pure White', hex: '#FFFFFF', previewBg: 'linear-gradient(135deg, #FFFFFF, #F1F5F9)' },
  { id: 'surface-cloud', labelVi: 'Xanh mây dịu', labelEn: 'Cloud Blue', hex: '#EFF6FF', previewBg: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)' },
  { id: 'surface-iris', labelVi: 'Tím oải hương', labelEn: 'Soft Lavender', hex: '#F5F3FF', previewBg: 'linear-gradient(135deg, #F5F3FF, #EDE9FE)' },
  { id: 'surface-mint', labelVi: 'Bạc hà thanh mát', labelEn: 'Fresh Mint', hex: '#ECFDF5', previewBg: 'linear-gradient(135deg, #ECFDF5, #D1FAE5)' },
  { id: 'surface-cream', labelVi: 'Kem lụa ấm', labelEn: 'Warm Silk', hex: '#FFFBEB', previewBg: 'linear-gradient(135deg, #FFFBEB, #FEF3C7)' },
  { id: 'surface-rose', labelVi: 'Hồng phấn nhẹ', labelEn: 'Blush Rose', hex: '#FFF1F2', previewBg: 'linear-gradient(135deg, #FFF1F2, #FFE4E6)' },
  { id: 'surface-slate-dark', labelVi: 'Xám đá tối', labelEn: 'Deep Slate', hex: '#1E293B', previewBg: 'linear-gradient(135deg, #1E293B, #0F172A)' },
  { id: 'surface-navy-dark', labelVi: 'Xanh đêm thẳm', labelEn: 'Midnight Navy', hex: '#0F172A', previewBg: 'linear-gradient(135deg, #172554, #090D16)' },
];

export interface LetterColorToken extends InterfaceColorPreset {
  darkHex: string;
  sourceVi: string;
}

export const LETTER_14_COLOR_PALETTE: LetterColorToken[] = [
  { id: 'letter-c1', labelVi: 'Tím Năng Lực', labelEn: 'Royal Amethyst', hex: '#7E22CE', darkHex: '#C084FC', sourceVi: 'Thẻ Hồ sơ năng lực', previewBg: 'linear-gradient(135deg, #9333EA, #7E22CE)' },
  { id: 'letter-c2', labelVi: 'Chàm Thư Ngỏ', labelEn: 'Signature Indigo', hex: '#4F46E5', darkHex: '#818CF8', sourceVi: 'Thẻ Triết lý & Viền thư', previewBg: 'linear-gradient(135deg, #4F46E5, #3730A3)' },
  { id: 'letter-c3', labelVi: 'Xanh Quy Trình', labelEn: 'Royal Blue', hex: '#2563EB', darkHex: '#60A5FA', sourceVi: 'Thẻ Quy trình & MobiFone', previewBg: 'linear-gradient(135deg, #2563EB, #4338CA)' },
  { id: 'letter-c4', labelVi: 'Xanh Thiên Thanh', labelEn: 'Azure Sky', hex: '#0284C7', darkHex: '#38BDF8', sourceVi: 'Chuyển sắc Xanh - Lam', previewBg: 'linear-gradient(135deg, #0284C7, #0EA5E9)' },
  { id: 'letter-c5', labelVi: 'Lam Ngọc Sáng', labelEn: 'Cerulean Cyan', hex: '#0891B2', darkHex: '#22D3EE', sourceVi: 'Chuyển sắc Lam - Ngọc', previewBg: 'linear-gradient(135deg, #0891B2, #06B6D4)' },
  { id: 'letter-c6', labelVi: 'Xanh Cổ Vịt', labelEn: 'Ocean Teal', hex: '#0D9488', darkHex: '#2DD4BF', sourceVi: 'Thẻ Công nghệ & Đòn bẩy', previewBg: 'linear-gradient(135deg, #0D9488, #0F766E)' },
  { id: 'letter-c7', labelVi: 'Ngọc Lục Bảo', labelEn: 'Emerald Jade', hex: '#059669', darkHex: '#34D399', sourceVi: 'Thẻ Tech Focus & Ví ECO', previewBg: 'linear-gradient(135deg, #10B981, #059669)' },
  { id: 'letter-c8', labelVi: 'Xanh Lá Bền Vững', labelEn: 'Vibrant Olive', hex: '#65A30D', darkHex: '#A3E635', sourceVi: 'Chuyển sắc Ngọc - Vàng', previewBg: 'linear-gradient(135deg, #65A30D, #84CC16)' },
  { id: 'letter-c9', labelVi: 'Vàng Ánh Kim', labelEn: 'Solar Gold', hex: '#CA8A04', darkHex: '#FDE047', sourceVi: 'Ánh kim Thẻ Hồ sơ & Con người', previewBg: 'linear-gradient(135deg, #EAB308, #CA8A04)' },
  { id: 'letter-c10', labelVi: 'Hổ Phách Dấu Sáp', labelEn: 'Wax Seal Amber', hex: '#D97706', darkHex: '#FBBF24', sourceVi: 'Dấu sáp & Kết nối thiện chí', previewBg: 'linear-gradient(135deg, #F59E0B, #D97706)' },
  { id: 'letter-c11', labelVi: 'Cam Nhiệt Huyết', labelEn: 'Tangerine Orange', hex: '#EA580C', darkHex: '#FB923C', sourceVi: 'Thẻ Con người & VED/Shopee', previewBg: 'linear-gradient(135deg, #F97316, #EA580C)' },
  { id: 'letter-c12', labelVi: 'Đỏ Hồng Ngọc', labelEn: 'Crimson Rose', hex: '#E11D48', darkHex: '#FB7185', sourceVi: 'Thẻ Triết lý tâm niệm & Prudential', previewBg: 'linear-gradient(135deg, #E11D48, #BE123C)' },
  { id: 'letter-c13', labelVi: 'Hồng Tâm Niệm', labelEn: 'Magenta Pink', hex: '#DB2777', darkHex: '#F472B6', sourceVi: 'Thẻ Trích dẫn & Garena', previewBg: 'linear-gradient(135deg, #DB2777, #EC4899)' },
  { id: 'letter-c14', labelVi: 'Tím Lan Số Hóa', labelEn: 'Orchid Fuchsia', hex: '#C026D3', darkHex: '#E879F9', sourceVi: 'Cột mốc MoMo & Cầu sắc Tím-Hồng', previewBg: 'linear-gradient(135deg, #C026D3, #9333EA)' },
];

export const LETTER_14_LIGHT_HEXES: string[] = LETTER_14_COLOR_PALETTE.map((c) => c.hex);
export const LETTER_14_DARK_HEXES: string[] = LETTER_14_COLOR_PALETTE.map((c) => c.darkHex);

export const LETTER_14_PALETTE_THEME_STYLES: CardStyleMode[] = [
  'liquid-glass',
  'dark-liquid-glass',
  'flat-soft-ui',
  'dark-flat-soft-ui',
  'color-flat-soft-ui',
  'soft-elevated-ui',
  'dark-soft-elevated-ui',
  'mica-fluent',
  'dark-mica-fluent',
];

export const MICA_FLUENT_16_COLORS: readonly string[] = [
  '#F44336',
  '#E91E63',
  '#9C27B0',
  '#673AB7',
  '#3F51B5',
  '#2196F3',
  '#03A9F4',
  '#00BCD4',
  '#009688',
  '#4CAF50',
  '#8BC34A',
  '#CDDC39',
  '#FFEB3B',
  '#FFC107',
  '#FF9800',
  '#FF5722',
] as const;

export interface FlatColorToken {
  id: string;
  label: string;
  hex: string;
  tailwindClass: string;
  group: 'surface' | 'studio' | 'module';
}

export const FLAT_COLOR_SYSTEM_PALETTE: FlatColorToken[] = [
  { id: 'flat-dark-canvas', label: 'Dark Canvas Base', hex: '#090D16', tailwindClass: 'bg-[#090d16]', group: 'surface' },
  { id: 'flat-light-canvas', label: 'Light Canvas Base', hex: '#F4F7FB', tailwindClass: 'bg-[#f4f7fb]', group: 'surface' },
  { id: 'flat-card-glass-dark', label: 'Card Glass Dark', hex: '#111827', tailwindClass: 'bg-gray-900/90', group: 'surface' },
  { id: 'flat-subcard-overlay', label: 'Sub-Card Overlay', hex: '#0000004D', tailwindClass: 'bg-black/30', group: 'surface' },
  { id: 'flat-studio-violet', label: 'Studio Violet', hex: '#8B5CF6', tailwindClass: 'bg-violet-500', group: 'studio' },
  { id: 'flat-cyber-indigo', label: 'Cyber Indigo', hex: '#4F46E5', tailwindClass: 'bg-indigo-600', group: 'studio' },
  { id: 'flat-electric-cyan', label: 'Electric Cyan', hex: '#06B6D4', tailwindClass: 'bg-cyan-500', group: 'studio' },
  { id: 'flat-emerald-success', label: 'Emerald Success', hex: '#10B981', tailwindClass: 'bg-emerald-500', group: 'studio' },
  { id: 'flat-m01-sdp-gold', label: '01 · SDP Gold', hex: '#FFDF25', tailwindClass: 'text-[#FFDF25]', group: 'module' },
  { id: 'flat-m02-erp-teal', label: '02 · ERP Teal', hex: '#5DC3C8', tailwindClass: 'text-[#5DC3C8]', group: 'module' },
  { id: 'flat-m03-crm-rose', label: '03 · CRM Rose', hex: '#E64C72', tailwindClass: 'text-[#E64C72]', group: 'module' },
  { id: 'flat-m04-hrm-azure', label: '04 · HRM Azure', hex: '#1480C0', tailwindClass: 'text-[#1480C0]', group: 'module' },
  { id: 'flat-m05-bpm-coral', label: '05 · BPM Coral', hex: '#F05A36', tailwindClass: 'text-[#F05A36]', group: 'module' },
  { id: 'flat-m06-okr-lime', label: '06 · OKR Lime', hex: '#A3D43A', tailwindClass: 'text-[#A3D43A]', group: 'module' },
  { id: 'flat-m07-clp-emerald', label: '07 · CLP Emerald', hex: '#0D9488', tailwindClass: 'text-[#0D9488]', group: 'module' },
  { id: 'flat-m08-lms-cobalt', label: '08 · LMS Cobalt', hex: '#2563EB', tailwindClass: 'text-[#2563EB]', group: 'module' },
  { id: 'flat-m09-csc-amber', label: '09 · CSC Amber', hex: '#EC7D21', tailwindClass: 'text-[#EC7D21]', group: 'module' },
  { id: 'flat-m10-bi-lavender', label: '10 · BI Lavender', hex: '#A78BFA', tailwindClass: 'text-[#A78BFA]', group: 'module' },
  { id: 'flat-m11-ai-iris', label: '11 · AI Iris', hex: '#6353B5', tailwindClass: 'text-[#6353B5]', group: 'module' },
  { id: 'flat-m12-pos-sky', label: '12 · POS Sky', hex: '#3BB8E6', tailwindClass: 'text-[#3BB8E6]', group: 'module' },
];

export const FLAT_COLOR_SWATCH_HEXES: string[] = FLAT_COLOR_SYSTEM_PALETTE.filter(
  (c) => c.group !== 'surface'
).map((c) => c.hex);

export const INTERFACE_PRIMARY_COLOR_PRESETS: InterfaceColorPreset[] = LETTER_14_COLOR_PALETTE.map(
  ({ id, labelVi, labelEn, hex, previewBg }) => ({
    id,
    labelVi,
    labelEn,
    hex,
    previewBg,
  })
);

export interface CardEffectPreset {
  id: CardEffectMode;
  labelVi: string;
  labelEn: string;
  descVi: string;
  descEn: string;
  icon: string;
}

export const CARD_EFFECT_PRESETS: CardEffectPreset[] = [
  {
    id: 'default',
    labelVi: 'Mặc định',
    labelEn: 'Default',
    descVi: 'Theo thiết lập nguyên bản của giao diện đang bật',
    descEn: 'Follows the active theme defaults',
    icon: 'layers',
  },
  {
    id: 'float',
    labelVi: 'Nổi bật mượt',
    labelEn: 'Soft Float',
    descVi: 'Nâng nhẹ thẻ lên trên và tăng độ sâu bóng đổ khi chạm',
    descEn: 'Lifts cards gently upward with deeper shadow on hover',
    icon: 'arrow-up-right',
  },
  {
    id: 'inset',
    labelVi: 'Lún chìm mềm',
    labelEn: 'Soft Inset',
    descVi: 'Nhấn chìm bề mặt thẻ vào trong với bóng đổ lõm tinh tế',
    descEn: 'Presses card surfaces subtly inward with recessed tactile shadow',
    icon: 'layers',
  },
  {
    id: 'glow',
    labelVi: 'Viền phát sáng',
    labelEn: 'Aura Glow',
    descVi: 'Tỏa ánh sáng viền dịu theo màu chính của giao diện',
    descEn: 'Emits a soft perimeter aura in the active primary color',
    icon: 'sparkles',
  },
  {
    id: 'shine',
    labelVi: 'Phản quang kính',
    labelEn: 'Glass Sheen',
    descVi: 'Lướt vệt sáng phản quang chéo qua bề mặt thẻ',
    descEn: 'Sweeps a diagonal optical sheen across card surfaces',
    icon: 'zap',
  },
  {
    id: 'tilt',
    labelVi: 'Nổi khối 3D',
    labelEn: '3D Lift',
    descVi: 'Nghiêng phối cảnh tinh tế và phóng nhẹ khi di chuột',
    descEn: 'Subtle perspective tilt and gentle scale on hover',
    icon: 'compass',
  },
  {
    id: 'static',
    labelVi: 'Tĩnh tối giản',
    labelEn: 'Static Focus',
    descVi: 'Giữ nguyên vị trí thẻ, tắt chuyển động khi di chuột',
    descEn: 'Keeps cards stationary without hover motion',
    icon: 'shield-check',
  },
];
