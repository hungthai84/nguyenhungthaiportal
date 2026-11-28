import React from 'react';
import { CardStyleMode, CardStyleConfig, ThemeFamilyId, ThemeMechanismMode } from './theme.types';
import { DEFAULT_CARD_STYLE } from './themeDefaults';

export const THEME_FOUR_WORD_NAMES: Record<CardStyleMode, { vi: string; en: string }> = {
  'liquid-glass': { vi: 'Kính Lỏng Mềm Sáng', en: 'Liquid Glass' },
  'dark-liquid-glass': { vi: 'Kính Lỏng Mềm Tối', en: 'Dark Glass' },
  'glassmorphism': { vi: 'Glassmorphism Tối', en: 'Dark Glassmorphism' },
  'light-glassmorphism': { vi: 'Glassmorphism Sáng', en: 'Light Glassmorphism' },
  'cowhide-leather': { vi: 'Da Bò Cổ Điển Tối', en: 'Cowhide Leather' },
  'light-cowhide-leather': { vi: 'Da Bò Kem Sáng', en: 'Light Leather' },
  'walnut-wood': { vi: 'Vân Gỗ Óc Chó Tối', en: 'Walnut Wood' },
  'light-walnut-wood': { vi: 'Vân Gỗ Sồi Sáng', en: 'Light Wood' },
  'deep-ocean': { vi: 'Đại Dương Sâu Tối', en: 'Deep Ocean' },
  'light-deep-ocean': { vi: 'Đại Dương Xanh Sáng', en: 'Light Ocean' },
  'frost-ice-neu': {
    vi: 'Băng Tuyết Nổi Khối',
    en: 'Frost Ice',
  },
  'neumorphism-soft-ui': {
    vi: 'Neumorphism Sáng',
    en: 'Light Neumorphism',
  },
  'dark-neumorphism-soft-ui': {
    vi: 'Neumorphism Tối',
    en: 'Dark Neumorphism',
  },
  'flat-soft-ui': {
    vi: 'Giao Diện Phẳng Sáng',
    en: 'Flat Soft',
  },
  'dark-flat-soft-ui': {
    vi: 'Giao Diện Phẳng Tối',
    en: 'Dark Flat',
  },
  'color-flat-soft-ui': {
    vi: 'Giao Diện Phẳng Màu',
    en: 'Color Flat',
  },
  'mica-fluent': {
    vi: 'Mica Fluent Sáng',
    en: 'Light Mica Fluent',
  },
  'dark-mica-fluent': {
    vi: 'Mica Fluent Tối',
    en: 'Dark Mica Fluent',
  },
  'iridescent-liquid-glass': {
    vi: 'Kính Xà Cừ Sáng',
    en: 'Iridescent Glass',
  },
  'dark-iridescent-liquid-glass': {
    vi: 'Kính Xà Cừ Tối',
    en: 'Dark Iridescent',
  },
};

export interface ThemeFamilyGroupMeta {
  id: ThemeFamilyId;
  label: string;
  labelEn: string;
  description: string;
  descriptionEn: string;
  icon: string;
  defaultMode?: CardStyleMode;
  lightMode?: CardStyleMode;
  darkMode?: CardStyleMode;
  colorMode?: CardStyleMode;
  presets: CardStyleConfig[];
}

export const THEME_FAMILY_DEFINITIONS: Array<Omit<ThemeFamilyGroupMeta, 'presets'>> = [
  {
    id: 'liquid-glass',
    label: 'Kính Lỏng Mềm Mại',
    labelEn: 'Liquid Glass',
    description:
      'Giao diện kính lỏng quang học trong suốt có viền phản quang sáng mảnh, sắc độ thích ứng theo nền và tách bạch rõ vùng nội dung sáng tối sắc nét.',
    descriptionEn:
      'Liquid Glass Soft UI: optical glass material with subtle specular rim highlights, adaptive tint, and clear separation between floating glass chrome and readable content cards.',
    icon: 'sparkles',
    defaultMode: 'liquid-glass',
    lightMode: 'liquid-glass',
    darkMode: 'dark-liquid-glass',
  },
  {
    id: 'cowhide-leather',
    label: 'Da Bò Thủ Công',
    labelEn: 'Cowhide Leather',
    description:
      'Chất liệu da bò thủ công chỉ khâu tay cổ điển ở cả phiên bản Da Kem Sáng và Da Nâu Tối sang trọng.',
    descriptionEn:
      'Handcrafted cowhide leather with saddle stitching in both Warm Ivory Light and Cognac Brown Dark.',
    icon: 'briefcase',
    defaultMode: 'cowhide-leather',
    lightMode: 'light-cowhide-leather',
    darkMode: 'cowhide-leather',
    colorMode: 'cowhide-leather',
  },
  {
    id: 'walnut-wood',
    label: 'Vân Gỗ Óc Chó',
    labelEn: 'Walnut Wood',
    description:
      'Vân gỗ thủ công với đường khảm đồng mảnh liền nét, hỗ trợ trọn vẹn cả phiên bản Gỗ Sồi Sáng và Gỗ Óc Chó Tối.',
    descriptionEn:
      'Handcrafted wood grain accented by solid hairline brass inlay in both Sunlit Oak Light and American Walnut Dark.',
    icon: 'briefcase',
    defaultMode: 'walnut-wood',
    lightMode: 'light-walnut-wood',
    darkMode: 'walnut-wood',
  },
  {
    id: 'deep-ocean',
    label: 'Đại Dương Sâu Thẳm',
    labelEn: 'Deep Ocean',
    description:
      'Giao diện đại dương trong suốt với hai biến thể: Lam Trời Sáng dịu mắt và Biển Đêm Sâu Thẳm huyền bí.',
    descriptionEn:
      'Ocean Blue Glass UI in both Sunlit Sky Light and Abyssal Navy Dark with crisp sonar cyan highlights.',
    icon: 'compass',
    defaultMode: 'deep-ocean',
    lightMode: 'light-deep-ocean',
    darkMode: 'deep-ocean',
  },
  {
    id: 'neumorphism-soft-ui',
    label: 'Neumorphism Soft UI',
    labelEn: 'Neumorphism Soft UI',
    description:
      'Bề mặt Soft UI lì đồng nhất không viền ở cả chế độ Sáng (#E0E5EC) và Tối (#202633), đùn nổi bằng cặp bóng đổ kép mềm mại.',
    descriptionEn:
      'Pure matte Neumorphism in Light (#E0E5EC) and Dark (#202633) with dual soft raised/inset shadows and zero borders.',
    icon: 'layers',
    defaultMode: 'neumorphism-soft-ui',
    lightMode: 'neumorphism-soft-ui',
    darkMode: 'dark-neumorphism-soft-ui',
  },
  {
    id: 'flat-soft-ui',
    label: 'Giao Diện Phẳng Mềm',
    labelEn: 'Flat Soft',
    description:
      'Giao diện phẳng hiện đại, thanh lịch với độ nổi khối siêu mềm mại ở cả chế độ Sáng, Tối và Màu Studio.',
    descriptionEn:
      'Modern Flat Soft UI with elegant flat planes, pristine matte surfaces, high-contrast readability, and Light/Dark/Color modes.',
    icon: 'layout',
    defaultMode: 'flat-soft-ui',
    lightMode: 'flat-soft-ui',
    darkMode: 'dark-flat-soft-ui',
    colorMode: 'color-flat-soft-ui',
  },
  {
    id: 'mica-fluent',
    label: 'Kính Mờ Phân Lớp',
    labelEn: 'Mica Fluent',
    description:
      'Lớp nền kính mờ phân lớp bán trong suốt hỗ trợ cả chế độ Sáng và Tối, ánh sáng dịu và bề mặt Windows Fluent tinh tế.',
    descriptionEn:
      'Mica / Fluent Design in both Light and Dark modes: translucent layered material illuminated by 14-hue highlights.',
    icon: 'layers',
    defaultMode: 'mica-fluent',
    lightMode: 'mica-fluent',
    darkMode: 'dark-mica-fluent',
    colorMode: 'mica-fluent',
  },
];

/**
 * Mảng hợp nhất tất cả giao diện hệ thống theo từng nhóm đồng nhất (Single Source of Truth)
 */
export const UNIFIED_INTERFACE_THEMES: CardStyleConfig[] = [
  {
    id: 'liquid-glass',
    familyId: 'liquid-glass',
    familyLabel: 'Kính Lỏng Mềm Mại',
    familyLabelEn: 'Soft Optical Liquid Glass',
    mechanism: 'light',
    counterpartMode: 'dark-liquid-glass',
    cardClassName: 'card-liquid-glass',
    name: 'Kính Lỏng Mềm Sáng',
    label: 'Kính Lỏng Mềm Sáng',
    shortBadge: 'Kính Lỏng Mềm Sáng',
    tagLabel: 'Kính lỏng mềm · Phiên bản sáng',
    modeLabel: 'Kính Lỏng Mềm Sáng',
    isDark: false,
    icon: 'sparkles',
    color: '#7E22CE',
    desc: 'Vật liệu kính quang học trong suốt ứng dụng bảng 14 sắc màu từ Trang Thư Ngỏ (#7E22CE → #DB2777), viền phản quang mảnh và thẻ nội dung sáng rõ.',
    cardSampleStyle: {
      background:
        'linear-gradient(145deg, rgba(255, 255, 255, 0.80) 0%, rgba(248, 246, 251, 0.72) 52%, rgba(238, 242, 252, 0.68) 100%)',
      backdropFilter: 'blur(16px) saturate(165%)',
      WebkitBackdropFilter: 'blur(16px) saturate(165%)',
      borderRadius: '14px',
      border: '1px solid rgba(255, 255, 255, 0.86)',
      boxShadow:
        '0 18px 42px -10px rgba(79, 70, 229, 0.16), 0 6px 16px -4px rgba(126, 34, 206, 0.10), inset 0 1.5px 0 rgba(255, 255, 255, 0.94), inset 0 -1px 0 rgba(255, 255, 255, 0.42)',
      color: '#1E293B',
    },
    miniPreviewWrapStyle: {
      background: 'rgba(255, 255, 255, 0.72)',
      borderColor: 'rgba(255, 255, 255, 0.88)',
      borderWidth: '1px',
    },
    miniTabStyle: {
      background: 'rgba(255, 255, 255, 0.82)',
      color: '#1E293B',
      borderColor: 'rgba(255, 255, 255, 0.88)',
    },
    miniBtnStyle: {
      background: 'linear-gradient(135deg, #7E22CE 0%, #4F46E5 52%, #2563EB 100%)',
      color: '#FFFFFF',
    },
    badgeColorClass: 'bg-purple-50/90 text-[#7E22CE] border-purple-200/80',
  },
  {
    id: 'dark-liquid-glass',
    familyId: 'liquid-glass',
    familyLabel: 'Kính Lỏng Mềm Mại',
    familyLabelEn: 'Soft Optical Liquid Glass',
    mechanism: 'dark',
    counterpartMode: 'liquid-glass',
    cardClassName: 'card-dark-liquid-glass',
    name: 'Kính Lỏng Mềm Tối',
    label: 'Kính Lỏng Mềm Tối',
    shortBadge: 'Kính Lỏng Mềm Tối',
    tagLabel: 'Kính lỏng mềm · 14 Sắc màu · Tối',
    modeLabel: 'Kính Lỏng Mềm Tối',
    isDark: true,
    icon: 'moon',
    color: '#C084FC',
    desc: 'Kính lỏng phiên bản tối ứng dụng 14 sắc màu sáng dịu từ Trang Thư Ngỏ (#C084FC → #22D3EE), làm mờ 18px và chiều sâu tương phản rõ nét.',
    cardSampleStyle: {
      background:
        'linear-gradient(145deg, rgba(26, 38, 62, 0.82) 0%, rgba(23, 31, 51, 0.86) 55%, rgba(16, 26, 43, 0.90) 100%)',
      backdropFilter: 'blur(16px) saturate(165%)',
      WebkitBackdropFilter: 'blur(16px) saturate(165%)',
      borderRadius: '14px',
      border: '1px solid rgba(192, 132, 252, 0.28)',
      boxShadow:
        '0 20px 48px -12px rgba(2, 6, 23, 0.72), 0 0 24px -8px rgba(192, 132, 252, 0.20), inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(2, 6, 23, 0.42)',
      color: '#F8FAFC',
    },
    miniPreviewWrapStyle: {
      background: 'rgba(23, 31, 51, 0.78)',
      borderColor: 'rgba(192, 132, 252, 0.26)',
      borderWidth: '1px',
    },
    miniTabStyle: {
      background: 'rgba(34, 48, 78, 0.78)',
      color: '#F8FAFC',
      borderColor: 'rgba(192, 132, 252, 0.26)',
    },
    miniBtnStyle: {
      background: 'linear-gradient(135deg, #C084FC 0%, #818CF8 55%, #22D3EE 100%)',
      color: '#101A2B',
    },
    badgeColorClass: 'bg-[#171F33]/90 text-[#C084FC] border-purple-300/25',
  },
  {
    id: 'cowhide-leather',
    familyId: 'cowhide-leather',
    familyLabel: 'Da Bò Thủ Công',
    familyLabelEn: 'Classic Handcrafted Cowhide Leather',
    mechanism: 'color',
    counterpartMode: 'light-cowhide-leather',
    cardClassName: 'card-cowhide-leather',
    name: 'Da Bò Cổ Điển Tối',
    label: 'Da Bò Cổ Điển Tối',
    shortBadge: 'Da Bò Tối',
    tagLabel: 'Da Bò Cổ Điển · Chỉ kem',
    modeLabel: 'Da Bò Cổ Điển Tối',
    isDark: true,
    icon: 'briefcase',
    color: '#8B5A2B',
    desc: 'Mô phỏng chất liệu da màu nâu cổ điển (#8B5A2B → #653A17) với đường chỉ khâu tay viền đứt nét màu kem và sắc chữ tương phản sang trọng.',
    cardSampleStyle: {
      background: 'linear-gradient(145deg, #8B5A2B 0%, #653A17 50%, #7A4A20 100%)',
      borderRadius: '14px',
      border: '2px solid #522E10',
      boxShadow:
        '0 18px 38px rgba(0, 0, 0, 0.45), inset 0 2px 4px rgba(255, 220, 180, 0.25), inset 0 -3px 6px rgba(0, 0, 0, 0.6)',
      color: '#FFFFFF',
    },
    miniPreviewWrapStyle: {
      background: 'linear-gradient(145deg, #7A4A20 0%, #522E10 100%)',
      borderColor: 'rgba(245, 222, 179, 0.48)',
      borderStyle: 'dashed',
    },
    miniTabStyle: {
      background: 'rgba(82, 46, 16, 0.88)',
      color: '#FFFFFF',
      borderColor: 'rgba(245, 222, 179, 0.45)',
    },
    miniBtnStyle: {
      background: 'linear-gradient(135deg, #D97706 0%, #92400E 100%)',
      color: '#FFFFFF',
    },
    badgeColorClass: 'bg-[#522E10]/90 text-white border-[#F5DEB3]/50',
  },
  {
    id: 'light-cowhide-leather',
    familyId: 'cowhide-leather',
    familyLabel: 'Da Bò Thủ Công',
    familyLabelEn: 'Classic Handcrafted Cowhide Leather',
    mechanism: 'light',
    counterpartMode: 'cowhide-leather',
    cardClassName: 'card-light-cowhide-leather',
    name: 'Da Bò Kem Sáng',
    label: 'Da Bò Kem Sáng',
    shortBadge: 'Da Bò Sáng',
    tagLabel: 'Da Kem Sáng · Chỉ nâu cổ điển',
    modeLabel: 'Da Bò Kem Sáng',
    isDark: false,
    icon: 'sun',
    color: '#9A4B16',
    desc: 'Phiên bản Sáng của Da Bò Thủ Công với sắc da kem ngà ấm (#FBF5EA → #F4E6CE), đường chỉ khâu tay nâu cổ điển và chữ espresso sắc nét.',
    cardSampleStyle: {
      background: 'linear-gradient(145deg, #FFFBF5 0%, #F5E6CF 100%)',
      borderRadius: '14px',
      border: '2px solid #D9B88F',
      boxShadow:
        '0 14px 30px rgba(92, 53, 18, 0.14), inset 0 1px 2px rgba(255, 255, 255, 0.90)',
      color: '#3B200B',
    },
    miniPreviewWrapStyle: {
      background: 'linear-gradient(145deg, #FBF5EA 0%, #EBD5B3 100%)',
      borderColor: 'rgba(139, 90, 43, 0.42)',
      borderStyle: 'dashed',
    },
    miniTabStyle: {
      background: '#FFFBF5',
      color: '#3B200B',
      borderColor: 'rgba(139, 90, 43, 0.36)',
    },
    miniBtnStyle: {
      background: 'linear-gradient(135deg, #B45309 0%, #7C2D12 100%)',
      color: '#FFFFFF',
    },
    badgeColorClass: 'bg-[#FFF5E6] text-[#9A4B16] border-[#D9B88F]',
  },
  {
    id: 'walnut-wood',
    familyId: 'walnut-wood',
    familyLabel: 'Vân Gỗ Óc Chó',
    familyLabelEn: 'Inlaid American Walnut Wood',
    mechanism: 'dark',
    counterpartMode: 'light-walnut-wood',
    cardClassName: 'card-walnut-wood',
    name: 'Vân Gỗ Óc Chó Tối',
    label: 'Vân Gỗ Óc Chó Tối',
    shortBadge: 'Vân Gỗ Tối',
    tagLabel: 'Vân Gỗ Óc Chó · Khảm Đồng',
    modeLabel: 'Vân Gỗ Óc Chó Tối',
    isDark: true,
    icon: 'briefcase',
    color: '#F5C478',
    desc: 'Vân gỗ óc chó sẫm thủ công (#3A2214 → #1B1009) với đường khảm đồng mảnh liền nét, sắc chữ trắng ngà ấm áp và điểm nhấn hổ phách tinh tế.',
    cardSampleStyle: {
      background: 'linear-gradient(145deg, #3A2214 0%, #24150C 50%, #160D07 100%)',
      borderRadius: '14px',
      border: '1.5px solid #4E2F1B',
      boxShadow:
        '0 18px 38px rgba(10, 5, 2, 0.58), inset 0 1px 0 rgba(245, 196, 120, 0.24), inset 0 -3px 6px rgba(0, 0, 0, 0.65)',
      color: '#FFFBF4',
    },
    miniPreviewWrapStyle: {
      background: 'linear-gradient(145deg, #2A190F 0%, #150C06 100%)',
      borderColor: 'rgba(245, 196, 120, 0.36)',
      borderStyle: 'solid',
    },
    miniTabStyle: {
      background: 'rgba(42, 25, 15, 0.92)',
      color: '#FFFBF4',
      borderColor: 'rgba(245, 196, 120, 0.32)',
    },
    miniBtnStyle: {
      background: 'linear-gradient(135deg, #F5C478 0%, #D97706 100%)',
      color: '#1B1009',
    },
    badgeColorClass: 'bg-[#2A190F]/92 text-[#F5C478] border-[#F5C478]/45',
  },
  {
    id: 'light-walnut-wood',
    familyId: 'walnut-wood',
    familyLabel: 'Vân Gỗ Óc Chó',
    familyLabelEn: 'Inlaid American Walnut Wood',
    mechanism: 'light',
    counterpartMode: 'walnut-wood',
    cardClassName: 'card-light-walnut-wood',
    name: 'Vân Gỗ Sồi Sáng',
    label: 'Vân Gỗ Sồi Sáng',
    shortBadge: 'Vân Gỗ Sáng',
    tagLabel: 'Gỗ Sồi Sáng · Khảm Đồng',
    modeLabel: 'Vân Gỗ Sồi Sáng',
    isDark: false,
    icon: 'sun',
    color: '#92400E',
    desc: 'Phiên bản Sáng của Vân Gỗ Thủ Công: tông gỗ sồi kem ấm (#FBF7F0 → #EFE2D0) kèm đường khảm đồng tinh xảo và chữ nâu sẫm sắc nét.',
    cardSampleStyle: {
      background: 'linear-gradient(145deg, #FFFDF9 0%, #F5EBE0 100%)',
      borderRadius: '14px',
      border: '1.5px solid #D6BEA4',
      boxShadow:
        '0 14px 30px rgba(78, 47, 27, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.90)',
      color: '#2D190C',
    },
    miniPreviewWrapStyle: {
      background: 'linear-gradient(145deg, #FBF7F0 0%, #E7D4BC 100%)',
      borderColor: 'rgba(146, 64, 14, 0.32)',
      borderStyle: 'solid',
    },
    miniTabStyle: {
      background: '#FFFDF9',
      color: '#2D190C',
      borderColor: 'rgba(146, 64, 14, 0.28)',
    },
    miniBtnStyle: {
      background: 'linear-gradient(135deg, #B45309 0%, #78350F 100%)',
      color: '#FFFFFF',
    },
    badgeColorClass: 'bg-[#FBF5EA] text-[#92400E] border-[#D6BEA4]',
  },
  {
    id: 'deep-ocean',
    familyId: 'deep-ocean',
    familyLabel: 'Đại Dương Sâu Thẳm',
    familyLabelEn: 'Deep Abyssal Ocean Blue',
    mechanism: 'dark',
    counterpartMode: 'light-deep-ocean',
    cardClassName: 'card-deep-ocean',
    name: 'Đại Dương Sâu Tối',
    label: 'Đại Dương Sâu Tối',
    shortBadge: 'Đại Dương Tối',
    tagLabel: 'Đại dương tối · Xanh lam & Ngọc',
    modeLabel: 'Đại Dương Sâu Tối',
    isDark: true,
    icon: 'compass',
    color: '#38BDF8',
    desc: 'Giao diện đại dương sâu thẳm tối: nền xanh biển sâu (#050B14), các lớp bề mặt xanh đại dương, chữ sáng xanh và điểm nhấn ngọc bích.',
    cardSampleStyle: {
      background: 'linear-gradient(145deg, #101C38 0%, #0A1128 50%, #050B14 100%)',
      borderRadius: '14px',
      border: '1px solid rgba(56, 189, 248, 0.35)',
      boxShadow: '0 18px 38px rgba(5, 11, 20, 0.75), inset 0 1px 2px rgba(56, 189, 248, 0.25)',
      color: '#E2E8F0',
    },
    miniPreviewWrapStyle: {
      background: 'linear-gradient(145deg, #101C38 0%, #050B14 100%)',
      borderColor: 'rgba(56, 189, 248, 0.45)',
    },
    miniTabStyle: {
      background: '#101C38',
      color: '#E2E8F0',
      borderColor: 'rgba(56, 189, 248, 0.35)',
    },
    miniBtnStyle: {
      background: 'linear-gradient(135deg, #06B6D4 0%, #0284C7 100%)',
      color: '#FFFFFF',
    },
    badgeColorClass: 'bg-[#101C38] text-sky-200 border-sky-400/40',
  },
  {
    id: 'light-deep-ocean',
    familyId: 'deep-ocean',
    familyLabel: 'Đại Dương Sâu Thẳm',
    familyLabelEn: 'Deep Abyssal Ocean Blue',
    mechanism: 'light',
    counterpartMode: 'deep-ocean',
    cardClassName: 'card-light-deep-ocean',
    name: 'Đại Dương Xanh Sáng',
    label: 'Đại Dương Xanh Sáng',
    shortBadge: 'Đại Dương Sáng',
    tagLabel: 'Đại dương sáng · Lam trời & Ngọc',
    modeLabel: 'Đại Dương Xanh Sáng',
    isDark: false,
    icon: 'sun',
    color: '#1951FC',
    desc: 'Phiên bản Sáng của Đại Dương: kính lỏng xanh lam trời trong vắt (#CBE9FD → #73BFFF), viền phản quang trắng sáng và chữ xanh navy đậm.',
    cardSampleStyle: {
      background: 'linear-gradient(145deg, rgba(115, 191, 255, 0.42), rgba(55, 129, 252, 0.30), rgba(203, 233, 253, 0.32))',
      backdropFilter: 'blur(18px) saturate(160%)',
      WebkitBackdropFilter: 'blur(18px) saturate(160%)',
      borderRadius: '14px',
      border: '1px solid rgba(255, 255, 255, 0.65)',
      boxShadow: '0 10px 26px rgba(3, 25, 91, 0.14), inset 0 1px 2px rgba(255, 255, 255, 0.80)',
      color: '#03195B',
    },
    miniPreviewWrapStyle: {
      background: 'linear-gradient(145deg, #CBE9FD 0%, #73BFFF 100%)',
      borderColor: 'rgba(255, 255, 255, 0.72)',
    },
    miniTabStyle: {
      background: 'rgba(255, 255, 255, 0.68)',
      color: '#03195B',
      borderColor: 'rgba(255, 255, 255, 0.80)',
    },
    miniBtnStyle: {
      background: 'linear-gradient(135deg, #1951FC 0%, #3781FC 100%)',
      color: '#FFFFFF',
    },
    badgeColorClass: 'bg-sky-50 text-[#0B2CB1] border-sky-300/60',
  },
  {
    id: 'neumorphism-soft-ui',
    familyId: 'neumorphism-soft-ui',
    familyLabel: 'Neumorphism Soft UI',
    familyLabelEn: 'Neumorphism Soft UI',
    mechanism: 'light',
    counterpartMode: 'dark-neumorphism-soft-ui',
    cardClassName: 'card-neumorphism-soft-ui',
    name: 'Neumorphism Sáng',
    label: 'Neumorphism Sáng',
    shortBadge: 'Neumorphism Sáng',
    tagLabel: 'Soft UI lì · Sáng · Bóng kép',
    modeLabel: 'Neumorphism Sáng',
    isDark: false,
    icon: 'layers',
    color: '#4F46E5',
    desc: 'Bề mặt lì đồng màu nền (#E0E5EC) không viền, bo góc rộng, đùn nổi & lún chìm bằng cặp bóng mềm kép, tương phản chữ rõ nét và một sắc nhấn chính bão hòa.',
    cardSampleStyle: {
      background: '#E0E5EC',
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
      borderRadius: '22px',
      border: 'none',
      boxShadow:
        '-6px -6px 12px rgba(255, 255, 255, 0.85), 6px 6px 12px rgba(163, 177, 198, 0.6)',
      color: '#1E293B',
    },
    miniPreviewWrapStyle: {
      background: '#E0E5EC',
      borderWidth: '0px',
      borderColor: 'transparent',
      boxShadow:
        'inset -4px -4px 8px rgba(255, 255, 255, 0.85), inset 4px 4px 8px rgba(163, 177, 198, 0.6)',
    },
    miniTabStyle: {
      background: '#E0E5EC',
      color: '#1E293B',
      borderWidth: '0px',
      borderColor: 'transparent',
      boxShadow:
        '-3px -3px 6px rgba(255, 255, 255, 0.85), 3px 3px 6px rgba(163, 177, 198, 0.55)',
    },
    miniBtnStyle: {
      background: '#4F46E5',
      color: '#FFFFFF',
      boxShadow:
        '-3px -3px 8px rgba(255, 255, 255, 0.82), 4px 4px 10px rgba(79, 70, 229, 0.35)',
    },
    badgeColorClass: 'bg-[#E0E5EC] text-[#3730A3] border-0',
  },
  {
    id: 'dark-neumorphism-soft-ui',
    familyId: 'neumorphism-soft-ui',
    familyLabel: 'Neumorphism Soft UI',
    familyLabelEn: 'Neumorphism Soft UI',
    mechanism: 'dark',
    counterpartMode: 'neumorphism-soft-ui',
    cardClassName: 'card-dark-neumorphism-soft-ui',
    name: 'Neumorphism Tối',
    label: 'Neumorphism Tối',
    shortBadge: 'Neumorphism Tối',
    tagLabel: 'Soft UI lì · Tối #202633 · Bóng kép',
    modeLabel: 'Neumorphism Tối',
    isDark: true,
    icon: 'moon',
    color: '#7185FF',
    desc: 'Phiên bản Tối của Neumorphism (#202633): bề mặt lì than chì không viền, cặp bóng đùn nổi tối sâu–sáng nhẹ êm dịu mắt.',
    cardSampleStyle: {
      background: '#202633',
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
      borderRadius: '22px',
      border: 'none',
      boxShadow:
        '-6px -6px 12px rgba(55, 66, 85, 0.55), 6px 6px 12px rgba(10, 14, 22, 0.70)',
      color: '#E6ECF5',
    },
    miniPreviewWrapStyle: {
      background: '#202633',
      borderWidth: '0px',
      borderColor: 'transparent',
      boxShadow:
        'inset -4px -4px 8px rgba(55, 66, 85, 0.40), inset 4px 4px 8px rgba(10, 14, 22, 0.65)',
    },
    miniTabStyle: {
      background: '#202633',
      color: '#E6ECF5',
      borderWidth: '0px',
      borderColor: 'transparent',
      boxShadow:
        '-3px -3px 6px rgba(55, 66, 85, 0.50), 3px 3px 6px rgba(10, 14, 22, 0.65)',
    },
    miniBtnStyle: {
      background: '#7185FF',
      color: '#10141D',
      boxShadow:
        '-3px -3px 8px rgba(55, 66, 85, 0.50), 4px 4px 10px rgba(10, 14, 22, 0.72)',
    },
    badgeColorClass: 'bg-[#202633] text-[#7185FF] border-0',
  },
  {
    id: 'flat-soft-ui',
    familyId: 'flat-soft-ui',
    familyLabel: 'Giao Diện Phẳng Mềm',
    familyLabelEn: 'Modern Matte Flat Soft',
    mechanism: 'light',
    counterpartMode: 'dark-flat-soft-ui',
    cardClassName: 'card-flat-soft-ui',
    name: 'Giao Diện Phẳng Sáng',
    label: 'Giao Diện Phẳng Sáng',
    shortBadge: 'Giao Diện Phẳng Sáng',
    tagLabel: 'Bề mặt phẳng · 14 Sắc màu · Sáng',
    modeLabel: 'Giao Diện Phẳng Sáng',
    isDark: false,
    icon: 'layout',
    color: '#4F46E5',
    desc: 'Bề mặt sứ mờ siêu phẳng tinh khiết (#FFFFFF), viền mảnh mềm mại phối nhấn 14 sắc màu Thư ngỏ và bóng đổ khuếch tán dịu êm.',
    cardSampleStyle: {
      background: 'rgba(255, 255, 255, 0.94)',
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
      borderRadius: '14px',
      border: '1px solid rgba(226, 232, 240, 0.90)',
      boxShadow:
        '0 1px 3px rgba(15, 23, 42, 0.04), 0 6px 18px -2px rgba(15, 23, 42, 0.05), 0 16px 32px -8px rgba(15, 23, 42, 0.04)',
      color: '#0F172A',
    },
    miniPreviewWrapStyle: {
      background: '#F8FAFC',
      borderColor: 'rgba(226, 232, 240, 0.90)',
      borderWidth: '1px',
    },
    miniTabStyle: {
      background: '#FFFFFF',
      color: '#0F172A',
      borderColor: 'rgba(226, 232, 240, 0.90)',
    },
    miniBtnStyle: {
      background: 'linear-gradient(135deg, #4F46E5 0%, #7E22CE 55%, #DB2777 100%)',
      color: '#FFFFFF',
    },
    badgeColorClass: 'bg-white text-[#4F46E5] border-slate-200 shadow-sm',
  },
  {
    id: 'dark-flat-soft-ui',
    familyId: 'flat-soft-ui',
    familyLabel: 'Giao Diện Phẳng Mềm',
    familyLabelEn: 'Modern Matte Flat Soft',
    mechanism: 'dark',
    counterpartMode: 'flat-soft-ui',
    cardClassName: 'card-dark-flat-soft-ui',
    name: 'Giao Diện Phẳng Tối',
    label: 'Giao Diện Phẳng Tối',
    shortBadge: 'Giao Diện Phẳng Tối',
    tagLabel: 'Bề mặt phẳng · 14 Sắc màu · Tối',
    modeLabel: 'Giao Diện Phẳng Tối',
    isDark: true,
    icon: 'moon',
    color: '#818CF8',
    desc: 'Mặt tối nhung êm dịu (#131B2A) không gây chói mắt, viền mảnh phối 14 sắc màu Thư ngỏ nổi bật và độ tương phản chữ sắc nét.',
    cardSampleStyle: {
      background: 'rgba(19, 27, 42, 0.94)',
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
      borderRadius: '14px',
      border: '1px solid rgba(148, 163, 184, 0.16)',
      boxShadow:
        '0 4px 20px -2px rgba(0, 0, 0, 0.45), 0 10px 30px -4px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
      color: '#F8FAFC',
    },
    miniPreviewWrapStyle: {
      background: '#0B0F17',
      borderColor: 'rgba(148, 163, 184, 0.20)',
      borderWidth: '1px',
    },
    miniTabStyle: {
      background: '#161F30',
      color: '#F8FAFC',
      borderColor: 'rgba(148, 163, 184, 0.20)',
    },
    miniBtnStyle: {
      background: 'linear-gradient(135deg, #818CF8 0%, #C084FC 55%, #F472B6 100%)',
      color: '#0A0E17',
    },
    badgeColorClass: 'bg-[#161F30] text-[#A5B4FC] border-slate-700/60 shadow-sm',
  },
  {
    id: 'color-flat-soft-ui',
    familyId: 'flat-soft-ui',
    familyLabel: 'Giao Diện Phẳng Mềm',
    familyLabelEn: 'Modern Matte Flat Soft',
    mechanism: 'color',
    counterpartMode: 'flat-soft-ui',
    cardClassName: 'card-color-flat-soft-ui',
    name: 'Giao Diện Phẳng Màu',
    label: 'Giao Diện Phẳng Màu',
    shortBadge: 'Giao Diện Phẳng Màu',
    tagLabel: 'Phẳng màu · 20 Mã màu Studio & 12 Module',
    modeLabel: 'Giao Diện Phẳng Màu',
    isDark: true,
    icon: 'palette',
    color: '#8B5CF6',
    desc: 'Giao diện phẳng màu xây dựng từ nền tối #090D16, thẻ #111827, sub-card phủ #0000004D kết hợp 4 sắc Studio (Violet, Indigo, Cyan, Emerald) và 12 mã màu module SDP → POS.',
    cardSampleStyle: {
      background: '#111827',
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
      borderRadius: '14px',
      border: '1px solid rgba(139, 92, 246, 0.36)',
      boxShadow:
        '0 8px 24px -4px rgba(9, 13, 22, 0.56), inset 0 1px 0 rgba(244, 247, 251, 0.08)',
      color: '#F4F7FB',
    },
    miniPreviewWrapStyle: {
      background: '#090D16',
      borderColor: 'rgba(139, 92, 246, 0.36)',
      borderWidth: '1px',
    },
    miniTabStyle: {
      background: 'rgba(0, 0, 0, 0.30)',
      color: '#F4F7FB',
      borderColor: 'rgba(93, 195, 200, 0.35)',
    },
    miniBtnStyle: {
      background: 'linear-gradient(135deg, #8B5CF6 0%, #4F46E5 52%, #06B6D4 100%)',
      color: '#F4F7FB',
    },
    badgeColorClass: 'bg-[#111827] text-[#FFDF25] border-[#8B5CF6]/45 shadow-sm',
  },
  {
    id: 'mica-fluent',
    familyId: 'mica-fluent',
    familyLabel: 'Kính Mờ Phân Lớp',
    familyLabelEn: 'Modern Layered Mica Fluent',
    mechanism: 'light',
    counterpartMode: 'dark-mica-fluent',
    cardClassName: 'card-mica-fluent',
    name: 'Mica Fluent Sáng',
    label: 'Mica Fluent Sáng',
    shortBadge: 'Mica Fluent Sáng',
    tagLabel: 'Kính mờ phân lớp · 14 Sắc màu · Sáng',
    modeLabel: 'Mica Fluent Sáng',
    isDark: false,
    icon: 'layers',
    color: '#DB2777',
    desc: 'Lớp nền kính mờ phân lớp bán trong suốt kết hợp bảng 14 sắc màu phân tích từ Trang Thư Ngỏ (#7E22CE → #0D9488 → #DB2777), ánh sáng dịu và bề mặt tinh tế.',
    cardSampleStyle: {
      background: 'rgba(255, 255, 255, 0.30)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderRadius: '14px',
      border: '1px solid rgba(255, 255, 255, 0.38)',
      boxShadow: '0px 4px 7px 2px rgba(0, 0, 0, 0.09)',
      color: '#1c0708',
    },
    miniPreviewWrapStyle: {
      background: 'rgba(255, 255, 255, 0.30)',
      borderColor: 'rgba(255, 255, 255, 0.48)',
      borderWidth: '1px',
    },
    miniTabStyle: {
      background: 'linear-gradient(135deg, #0891B2 0%, #2563EB 52%, #7E22CE 100%)',
      color: '#FFFFFF',
      borderColor: 'rgba(255, 255, 255, 0.32)',
    },
    miniBtnStyle: {
      background: 'linear-gradient(135deg, #DB2777 0%, #7E22CE 52%, #4F46E5 100%)',
      color: '#FDFDFD',
    },
    badgeColorClass: 'bg-pink-50 text-[#DB2777] border-pink-300/45 shadow-xs',
  },
  {
    id: 'dark-mica-fluent',
    familyId: 'mica-fluent',
    familyLabel: 'Kính Mờ Phân Lớp',
    familyLabelEn: 'Modern Layered Mica Fluent',
    mechanism: 'dark',
    counterpartMode: 'mica-fluent',
    cardClassName: 'card-dark-mica-fluent',
    name: 'Mica Fluent Tối',
    label: 'Mica Fluent Tối',
    shortBadge: 'Mica Fluent Tối',
    tagLabel: 'Kính mờ phân lớp · 14 Sắc màu · Tối',
    modeLabel: 'Mica Fluent Tối',
    isDark: true,
    icon: 'moon',
    color: '#F472B6',
    desc: 'Phiên bản Tối của Mica Fluent: lớp kính tối bán trong suốt blur 20px, viền sáng mảnh và 14 sắc màu đêm sáng.',
    cardSampleStyle: {
      background: 'rgba(20, 24, 38, 0.62)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderRadius: '14px',
      border: '1px solid rgba(255, 255, 255, 0.16)',
      boxShadow: '0 14px 32px rgba(2, 6, 23, 0.56)',
      color: '#F8FAFC',
    },
    miniPreviewWrapStyle: {
      background: 'rgba(20, 24, 38, 0.72)',
      borderColor: 'rgba(255, 255, 255, 0.18)',
      borderWidth: '1px',
    },
    miniTabStyle: {
      background: 'linear-gradient(135deg, #22D3EE 0%, #60A5FA 52%, #C084FC 100%)',
      color: '#090D16',
      borderColor: 'rgba(255, 255, 255, 0.22)',
    },
    miniBtnStyle: {
      background: 'linear-gradient(135deg, #F472B6 0%, #C084FC 52%, #60A5FA 100%)',
      color: '#090D16',
    },
    badgeColorClass: 'bg-[#141826] text-[#F472B6] border-pink-400/35 shadow-xs',
  },
];

export const VALID_CARD_STYLES: CardStyleMode[] = UNIFIED_INTERFACE_THEMES.map((theme) => theme.id);

export const CARD_STYLES_MAP: Record<CardStyleMode, CardStyleConfig> = UNIFIED_INTERFACE_THEMES.reduce(
  (acc, theme) => {
    acc[theme.id] = theme;
    return acc;
  },
  {} as Record<CardStyleMode, CardStyleConfig>
);

export const CARD_STYLE_PRESETS_LIST: CardStyleConfig[] = UNIFIED_INTERFACE_THEMES;

export const CARD_STYLE_GROUPS: ThemeFamilyGroupMeta[] = THEME_FAMILY_DEFINITIONS.map((group) => ({
  ...group,
  presets: UNIFIED_INTERFACE_THEMES.filter((theme) => theme.familyId === group.id),
}));

export interface ThemeFamilyRegistryEntry {
  familyId: ThemeFamilyId;
  label: string;
  labelEn: string;
  description: string;
  descriptionEn: string;
  icon: string;
  light: CardStyleConfig;
  dark: CardStyleConfig;
  color?: CardStyleConfig;
}

export const THEME_REGISTRY: Record<ThemeFamilyId, ThemeFamilyRegistryEntry> = {
  'liquid-glass': {
    familyId: 'liquid-glass',
    label: 'Kính Lỏng Mềm Mại',
    labelEn: 'Soft Optical Liquid Glass',
    description:
      'Giao diện kính lỏng quang học trong suốt có viền phản quang sáng mảnh, sắc độ thích ứng theo nền.',
    descriptionEn: 'Liquid Glass Soft UI: optical glass material with subtle specular rim highlights and adaptive tint.',
    icon: 'sparkles',
    light: CARD_STYLES_MAP['liquid-glass'],
    dark: CARD_STYLES_MAP['dark-liquid-glass'],
  },
  'glassmorphism': {
    familyId: 'glassmorphism',
    label: 'Glassmorphism',
    labelEn: 'Glassmorphism',
    description:
      'Glassmorphism Sáng & Tối: bề mặt kính mờ bán trong suốt (blur 16px) cho mọi thẻ nội dung, viền 1px, chiều sâu nổi rộng và lớp bảo vệ độ tương phản chữ.',
    descriptionEn:
      'Glassmorphism Light & Dark: semi-transparent frosted panels (blur 16px) across all content cards, thin 1px edge borders, vivid backdrop bleed-through, and wide floating shadows.',
    icon: 'sparkles',
    light: CARD_STYLES_MAP['light-glassmorphism'],
    dark: CARD_STYLES_MAP['glassmorphism'],
    color: CARD_STYLES_MAP['glassmorphism'],
  },
  'cowhide-leather': {
    familyId: 'cowhide-leather',
    label: 'Da Bò Thủ Công',
    labelEn: 'Classic Handcrafted Cowhide Leather',
    description: 'Da Bò Kem Sáng & Da Bò Cổ Điển Tối với đường chỉ khâu tay thủ công sắc nét.',
    descriptionEn: 'Light Ivory & Classic Cognac Brown cowhide leather with hand-stitching.',
    icon: 'briefcase',
    light: CARD_STYLES_MAP['light-cowhide-leather'],
    dark: CARD_STYLES_MAP['cowhide-leather'],
    color: CARD_STYLES_MAP['cowhide-leather'],
  },
  'walnut-wood': {
    familyId: 'walnut-wood',
    label: 'Vân Gỗ Óc Chó',
    labelEn: 'Inlaid American Walnut Wood',
    description: 'Vân gỗ Sồi Sáng & Gỗ Óc Chó Tối thủ công với đường khảm đồng mảnh liền nét.',
    descriptionEn: 'Handcrafted Sunlit Oak Light & American Walnut Dark wood grain with solid hairline brass inlay.',
    icon: 'briefcase',
    light: CARD_STYLES_MAP['light-walnut-wood'],
    dark: CARD_STYLES_MAP['walnut-wood'],
  },
  'deep-ocean': {
    familyId: 'deep-ocean',
    label: 'Đại Dương Sâu Thẳm',
    labelEn: 'Deep Abyssal Ocean Blue',
    description: 'Đại Dương Xanh Sáng & Đại Dương Sâu Tối với chiều sâu kính trong trẻo.',
    descriptionEn: 'Daylight Sky Ocean Light & Abyssal Navy Dark glass surfaces with cyan highlights.',
    icon: 'compass',
    light: CARD_STYLES_MAP['light-deep-ocean'],
    dark: CARD_STYLES_MAP['deep-ocean'],
  },
  'neumorphism-soft-ui': {
    familyId: 'neumorphism-soft-ui',
    label: 'Neumorphism Soft UI',
    labelEn: 'Neumorphism Soft UI',
    description:
      'Neumorphism Soft UI Sáng (#E0E5EC) & Tối (#202633): bề mặt lì đồng nhất không viền, đùn nổi và lún chìm bằng cặp bóng kép mềm mại.',
    descriptionEn:
      'Neumorphism Soft UI Light (#E0E5EC) & Dark (#202633): uniform matte surface, zero borders, dual soft shadows, and accessible accents.',
    icon: 'layers',
    light: CARD_STYLES_MAP['neumorphism-soft-ui'],
    dark: CARD_STYLES_MAP['dark-neumorphism-soft-ui'],
  },
  'flat-soft-ui': {
    familyId: 'flat-soft-ui',
    label: 'Giao Diện Phẳng Mềm',
    labelEn: 'Modern Matte Flat Soft',
    description:
      'Giao Diện Phẳng Sáng, Tối & Màu: phong cách phẳng thanh lịch với độ nổi khối siêu mềm mại, bề mặt mịn màng tinh tế và chống mỏi mắt.',
    descriptionEn:
      'Flat Soft UI Light, Dark & Color: elegant flat planes, whisper-soft elevation, pristine matte surfaces, high contrast, and zero glare.',
    icon: 'layout',
    light: CARD_STYLES_MAP['flat-soft-ui'],
    dark: CARD_STYLES_MAP['dark-flat-soft-ui'],
    color: CARD_STYLES_MAP['color-flat-soft-ui'],
  },
  'mica-fluent': {
    familyId: 'mica-fluent',
    label: 'Kính Mờ Phân Lớp',
    labelEn: 'Modern Layered Mica Fluent',
    description:
      'Mica Fluent Sáng & Tối: lớp nền bán trong suốt, ánh sáng dịu, phân cấp cửa sổ và bề mặt tinh tế theo phong cách Windows hiện đại.',
    descriptionEn:
      'Mica / Fluent Design Light & Dark: translucent layered material, soft ambient illumination, refined window hierarchy.',
    icon: 'layers',
    light: CARD_STYLES_MAP['mica-fluent'],
    dark: CARD_STYLES_MAP['dark-mica-fluent'],
    color: CARD_STYLES_MAP['mica-fluent'],
  },
  'frost-ice-neu': {
    familyId: 'frost-ice-neu',
    label: 'Băng Tuyết Nổi Khối',
    labelEn: 'Frost Ice Matte Soft',
    description: 'Băng tuyết nổi khối mềm mại.',
    descriptionEn: 'Frost Ice Matte Soft.',
    icon: 'sparkles',
    light: CARD_STYLES_MAP['frost-ice-neu'],
    dark: CARD_STYLES_MAP['frost-ice-neu'],
  },
  'iridescent-liquid-glass': {
    familyId: 'iridescent-liquid-glass',
    label: 'Kính Xà Cừ Sáng',
    labelEn: 'Light Iridescent Liquid Glass',
    description: 'Kính xà cừ quang học phát sáng.',
    descriptionEn: 'Light Iridescent Liquid Glass.',
    icon: 'sparkles',
    light: CARD_STYLES_MAP['iridescent-liquid-glass'],
    dark: CARD_STYLES_MAP['dark-iridescent-liquid-glass'],
  },
};

export const getCardStyleProperties = (styleId: CardStyleMode, _isDark?: boolean): CardStyleConfig => {
  return CARD_STYLES_MAP[styleId] || CARD_STYLES_MAP[DEFAULT_CARD_STYLE] || UNIFIED_INTERFACE_THEMES[0];
};

export const getCardStyleConfig = getCardStyleProperties;

export const getLightDarkCounterpart = (styleId: CardStyleMode, targetDark?: boolean): CardStyleMode => {
  const config = CARD_STYLES_MAP[styleId];
  if (!config) return DEFAULT_CARD_STYLE;
  const group = CARD_STYLE_GROUPS.find((g) => g.id === config.familyId);
  if (typeof targetDark === 'boolean') {
    if (group) {
      if (targetDark && group.darkMode) return group.darkMode;
      if (!targetDark && group.lightMode) return group.lightMode;
    }
    if (config.isDark === targetDark) return styleId;
    return config.counterpartMode || styleId;
  }
  return config.counterpartMode || styleId;
};

export const getThemeForMechanism = (
  styleId: CardStyleMode,
  mechanism: ThemeMechanismMode
): CardStyleMode => {
  const currentConfig = CARD_STYLES_MAP[styleId] || CARD_STYLES_MAP[DEFAULT_CARD_STYLE];
  const currentGroup = CARD_STYLE_GROUPS.find((g) => g.id === currentConfig.familyId);

  const pickFromGroup = (group: ThemeFamilyGroupMeta | undefined): CardStyleMode | undefined => {
    if (!group) return undefined;
    if (mechanism === 'light') return group.lightMode;
    if (mechanism === 'dark') return group.darkMode;
    return group.colorMode;
  };

  const sameFamilyMatch = pickFromGroup(currentGroup);
  if (sameFamilyMatch) return sameFamilyMatch;

  const fallbackGroup = CARD_STYLE_GROUPS.find((g) => Boolean(pickFromGroup(g)));
  return pickFromGroup(fallbackGroup) || DEFAULT_CARD_STYLE;
};

const DELETED_THEME_MIGRATION_MAP: Record<string, CardStyleMode> = {
  'glassmorphism': 'dark-liquid-glass',
  'light-glassmorphism': 'liquid-glass',
  'flat-ui': 'flat-soft-ui',
  'nexus-bento': 'dark-liquid-glass',
  'light-nexus-bento': 'liquid-glass',
  'gradient-dopamine': 'color-flat-soft-ui',
  'frost-ice-neu': 'flat-soft-ui',
  'dark-frost-ice-neu': 'dark-flat-soft-ui',
  'iridescent-liquid-glass': 'liquid-glass',
  'dark-iridescent-liquid-glass': 'dark-liquid-glass',
  'soft-indigo-fintech': 'flat-soft-ui',
  'dark-soft-indigo-fintech': 'dark-liquid-glass',
  'ice-blue-neu': 'liquid-glass',
  'dark-ice-blue-neu': 'dark-liquid-glass',
  'glass-flat': 'liquid-glass',
  'rainbow-glass': 'liquid-glass',
  'dark-rainbow-glass': 'dark-liquid-glass',
  'special-rainbow-glass': 'dark-liquid-glass',
  'black-cowhide-leather': 'cowhide-leather',
  'dark-cowhide-leather': 'cowhide-leather',
};

export const normalizeCardStyle = (raw: string | null | undefined): CardStyleMode => {
  if (!raw) return DEFAULT_CARD_STYLE;
  if (VALID_CARD_STYLES.includes(raw as CardStyleMode)) {
    return raw as CardStyleMode;
  }
  if (raw in DELETED_THEME_MIGRATION_MAP) {
    return DELETED_THEME_MIGRATION_MAP[raw];
  }
  return DEFAULT_CARD_STYLE;
};
