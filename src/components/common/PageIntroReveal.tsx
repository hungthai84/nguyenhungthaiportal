'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createFaIcon } from '@/components/ui/WebIcon';
import { useTheme } from '@/hooks/useTheme';
import { SoundEngine } from '@/components/ui/SoundEngine';

const FastForward = createFaIcon('fast-forward');

export type PageIntroMotionType =
  | 'envelope'
  | 'book-open'
  | 'flap-lift'
  | 'twin-doors'
  | 'pocket-slide'
  | 'unfold';

interface PageIntroConfig {
  tabIndex: number;
  pageNameVi: string;
  pageNameEn: string;
  eyebrowVi: string;
  eyebrowEn: string;
  headlineVi: string;
  headlineEn: string;
  descVi: string;
  descEn: string;
  quoteVi: string;
  quoteEn: string;
  ctaHintVi: string;
  ctaHintEn: string;
  motionType: PageIntroMotionType;
  motif:
    | 'about'
    | 'education'
    | 'services'
    | 'experience'
    | 'skills'
    | 'projects'
    | 'systems'
    | 'interview'
    | 'memories'
    | 'contact'
    | 'ai'
    | 'wallpaper'
    | 'pdf';
}

const PAGE_INTRO_CONFIGS: Record<number, PageIntroConfig> = {
  2: {
    tabIndex: 2,
    pageNameVi: 'Giới Thiệu',
    pageNameEn: 'About',
    eyebrowVi: 'Hồ sơ cá nhân · Chương I',
    eyebrowEn: 'Personal Dossier · Chapter I',
    headlineVi: 'Chân Dung & Tư Duy Quản Trị',
    headlineEn: 'Leadership Profile & Mindset',
    descVi:
      'Khám phá nền tảng chuyên môn, giá trị cốt lõi và hành trình 22+ năm xây dựng chuẩn mực dịch vụ khách hàng.',
    descEn:
      'Explore core competencies, leadership values, and 22+ years of customer experience excellence.',
    quoteVi: '“Lấy chân lý làm gốc, thấu cảm làm cầu nối và kết quả làm thước đo.”',
    quoteEn: '“Rooted in truth, connected by empathy, measured by results.”',
    ctaHintVi: 'Hồ sơ Giới Thiệu · Chạm để mở thư',
    ctaHintEn: 'About Dossier · Tap to open the letter',
    motionType: 'envelope',
    motif: 'about',
  },
  3: {
    tabIndex: 3,
    pageNameVi: 'Học Vấn',
    pageNameEn: 'Education',
    eyebrowVi: 'Tri thức & Chứng chỉ · Chương II',
    eyebrowEn: 'Knowledge & Credentials · Chapter II',
    headlineVi: 'Nền Tảng Học Thuật & Chứng Chỉ',
    headlineEn: 'Academic Foundation & Certifications',
    descVi:
      'Tổng hợp các văn bằng, chứng chỉ quản trị, phân tích dữ liệu và ứng dụng AI trong vận hành hiện đại.',
    descEn:
      'A curated shelf of academic degrees, management credentials, BI analytics, and AI certifications.',
    quoteVi: '“Học tập trọn đời là nền móng giúp hệ thống vận hành luôn tiến hóa.”',
    quoteEn: '“Lifelong learning keeps operational architecture evolving.”',
    ctaHintVi: 'Hồ sơ Học Vấn · Chạm để mở thư',
    ctaHintEn: 'Education Library · Tap to open the letter',
    motionType: 'envelope',
    motif: 'education',
  },
  4: {
    tabIndex: 4,
    pageNameVi: 'Dịch Vụ',
    pageNameEn: 'Services',
    eyebrowVi: 'Giải pháp chuyên sâu · Chương IV',
    eyebrowEn: 'Specialized Solutions · Chapter IV',
    headlineVi: 'Giải Pháp Vận Hành & Trải Nghiệm CX',
    headlineEn: 'Operations & CX Solutions',
    descVi:
      'Tư vấn kiến trúc Contact Center, chuẩn hóa SOP/KPI, tự động hóa RPA và chuyển đổi bộ phận CSKH thành Value Center.',
    descEn:
      'Contact Center architecture, SOP/KPI standardization, RPA automation, and transforming CS into a Value Center.',
    quoteVi: '“Giải pháp dịch vụ chuyên sâu kiến tạo trải nghiệm vượt trội.”',
    quoteEn: '“Specialized service solutions creating exceptional experiences.”',
    ctaHintVi: 'Hồ sơ Dịch Vụ · Chạm để mở thư',
    ctaHintEn: 'Services Portfolio · Tap to open the letter',
    motionType: 'envelope',
    motif: 'services',
  },
  5: {
    tabIndex: 5,
    pageNameVi: 'Kinh Nghiệm',
    pageNameEn: 'Experience',
    eyebrowVi: 'Dấu ấn thực chiến · 2002 – 2026',
    eyebrowEn: 'Career Track Record · 2002 – 2026',
    headlineVi: 'Hành Trình 22+ Năm Điều Hành',
    headlineEn: '22+ Years of Operational Leadership',
    descVi:
      'Từ Viễn thông, Truyền hình cáp, Game & Thương mại điện tử đến Bảo hiểm và Tài chính số FinTech.',
    descEn:
      'Spanning Telecom, Cable TV, Gaming, E-Commerce, Life Insurance, and Digital FinTech.',
    quoteVi: '“Mỗi cột mốc là một bài toán quy mô lớn được chuẩn hóa bằng dữ liệu.”',
    quoteEn: '“Every milestone represents large-scale operations standardized by data.”',
    ctaHintVi: 'Hồ sơ Kinh Nghiệm · Chạm để mở thư',
    ctaHintEn: 'Experience Portfolio · Tap to open the letter',
    motionType: 'envelope',
    motif: 'experience',
  },
  6: {
    tabIndex: 6,
    pageNameVi: 'Kỹ Năng',
    pageNameEn: 'Skills',
    eyebrowVi: 'Ma trận năng lực · SWOT CX',
    eyebrowEn: 'Competency Matrix · SWOT CX',
    headlineVi: 'Năng Lực Cốt Lõi & Tư Duy Chiến Lược',
    headlineEn: 'Core Competencies & Strategic Mindset',
    descVi:
      'Hệ thống hóa thế mạnh vận hành, quản trị rủi ro, cơ hội chuyển đổi số và năng lực lãnh đạo đa kênh.',
    descEn:
      'Structured strengths in operations, risk governance, digital transformation, and omnichannel leadership.',
    quoteVi: '“Kỹ năng là nền tảng nâng tầm dịch vụ và tạo nên sự khác biệt bền vững.”',
    quoteEn: '“Skills are the foundation that elevates service excellence.”',
    ctaHintVi: 'Hồ sơ Kỹ Năng · Chạm để mở thư',
    ctaHintEn: 'Skills Matrix · Tap to open the letter',
    motionType: 'envelope',
    motif: 'skills',
  },
  7: {
    tabIndex: 7,
    pageNameVi: 'Dự Án',
    pageNameEn: 'Projects',
    eyebrowVi: 'Kiến trúc triển khai · Portfolio',
    eyebrowEn: 'Implementation Blueprints · Portfolio',
    headlineVi: 'Các Dự Án Trọng Điểm Đa Ngành',
    headlineEn: 'Flagship Cross-Industry Projects',
    descVi:
      'Những dự án chuyển đổi số Contact Center, tối ưu quy trình SLA/QA và tự động hóa trải nghiệm khách hàng.',
    descEn:
      'Contact Center digital transformations, SLA/QA optimizations, and CX automation initiatives.',
    quoteVi: '“Thiết kế bài bản từ gốc giúp dự án mở rộng bền vững và đo lường rõ ràng.”',
    quoteEn: '“Sound architecture enables scalable growth and clear measurable outcomes.”',
    ctaHintVi: 'Bản vẽ Dự Án · Chạm để mở tập bản thiết kế',
    ctaHintEn: 'Project Blueprints · Tap to unfold',
    motionType: 'envelope',
    motif: 'projects',
  },
  8: {
    tabIndex: 8,
    pageNameVi: 'Hệ Thống',
    pageNameEn: 'Systems',
    eyebrowVi: 'Công nghệ & Nền tảng · 12 Modules',
    eyebrowEn: 'Enterprise Tech Stack · 12 Modules',
    headlineVi: 'Hệ Sinh Thái Nền Tảng Vận Hành',
    headlineEn: 'Enterprise Operations Ecosystem',
    descVi:
      'Kiến trúc CRM, Tổng đài đa kênh Omnichannel, BI Dashboard và AI Agent hỗ trợ vận hành 24/7.',
    descEn:
      'Real-time CRM, Omnichannel Contact Center, BI Dashboards, and 24/7 AI Agent workflows.',
    quoteVi: '“Công nghệ đúng lúc biến quy trình phức tạp thành trải nghiệm mượt mà.”',
    quoteEn: '“The right technology turns complex workflows into seamless experiences.”',
    ctaHintVi: 'Kiến trúc Hệ Thống · Chạm để mở thư',
    ctaHintEn: 'Systems Architecture · Tap to open the letter',
    motionType: 'envelope',
    motif: 'systems',
  },
  9: {
    tabIndex: 9,
    pageNameVi: 'Phỏng Vấn',
    pageNameEn: 'Interview',
    eyebrowVi: 'Đối thoại chuyên sâu · Q&A Studio',
    eyebrowEn: 'Executive Dialogue · Q&A Studio',
    headlineVi: 'Góc Nhìn & Câu Hỏi Phỏng Vấn',
    headlineEn: 'Executive Interview & Insights',
    descVi:
      'Lắng nghe chia sẻ thực tế về quản trị khủng hoảng, xây dựng đội ngũ kế thừa và tối ưu chi phí CX.',
    descEn:
      'Candid insights on crisis leadership, succession coaching, and CX cost optimization.',
    quoteVi: '“Câu trả lời thuyết phục nhất luôn bắt nguồn từ trải nghiệm thực chiến.”',
    quoteEn: '“The most compelling answers always come from real-world execution.”',
    ctaHintVi: 'Kịch bản Phỏng Vấn · Chạm để mở thư',
    ctaHintEn: 'Interview Studio · Tap to open the letter',
    motionType: 'envelope',
    motif: 'interview',
  },
  10: {
    tabIndex: 10,
    pageNameVi: 'Tử Vi',
    pageNameEn: 'Horoscope',
    eyebrowVi: 'Bản mệnh & định hướng · Chương VIII',
    eyebrowEn: 'Personal Profile & Direction · Chapter VIII',
    headlineVi: 'Tử Vi Ứng Dụng Trong Công Việc',
    headlineEn: 'Practical Astrology for Work',
    descVi:
      'Khám phá hồ sơ bản mệnh và ma trận định hướng công việc qua góc nhìn tham khảo, tích cực và thực tế.',
    descEn:
      'Explore a personal profile and career direction matrix through a practical, positive lens.',
    quoteVi: '“Hiểu mình để chọn hướng đi phù hợp và phát huy thế mạnh.”',
    quoteEn: '“Know yourself, choose a fitting direction, and build on your strengths.”',
    ctaHintVi: 'Hồ sơ Tử Vi · Chạm để mở thư',
    ctaHintEn: 'Horoscope Profile · Tap to open the letter',
    motionType: 'envelope',
    motif: 'about',
  },
  11: {
    tabIndex: 11,
    pageNameVi: 'Kỷ Niệm',
    pageNameEn: 'Memories',
    eyebrowVi: 'Khoảnh khắc đồng hành · Gallery',
    eyebrowEn: 'Moments Together · Gallery',
    headlineVi: 'Hình Ảnh & Kỷ Niệm Công Việc',
    headlineEn: 'Workplace Memories & Milestones',
    descVi:
      'Lưu giữ những dấu ấn tập thể, những mùa cao điểm sát cánh và niềm tự hào cùng đồng đội.',
    descEn:
      'Preserving team milestones, peak-season collaborations, and shared achievements.',
    quoteVi: '“Thành tựu lớn nhất luôn gắn liền với những con người đã đồng hành.”',
    quoteEn: '“Greatest achievements are always tied to the people beside you.”',
    ctaHintVi: 'Album Kỷ Niệm · Chạm để mở thư',
    ctaHintEn: 'Memories Album · Tap to open the letter',
    motionType: 'envelope',
    motif: 'memories',
  },
  12: {
    tabIndex: 12,
    pageNameVi: 'Liên Hệ',
    pageNameEn: 'Contact',
    eyebrowVi: 'Kết nối hợp tác · Direct Channel',
    eyebrowEn: 'Connect & Collaborate · Direct',
    headlineVi: 'Thông Tin Liên Hệ & Đặt Lịch',
    headlineEn: 'Contact Details & Scheduling',
    descVi:
      'Sẵn sàng trao đổi về cơ hội hợp tác chiến lược, cố vấn vận hành và phát triển hệ thống CX.',
    descEn:
      'Ready to discuss strategic leadership roles, operations advisory, and CX transformation.',
    quoteVi: '“Mọi hợp tác bền vững đều khởi đầu từ một cuộc đối thoại chân thành.”',
    quoteEn: '“Every lasting partnership begins with a sincere conversation.”',
    ctaHintVi: 'Đặt lịch & Liên hệ · Chạm để mở thư',
    ctaHintEn: 'Booking & Contact · Tap to open the letter',
    motionType: 'envelope',
    motif: 'contact',
  },
  13: {
    tabIndex: 13,
    pageNameVi: 'AI Trí Nhân',
    pageNameEn: 'AI Tri Nhan',
    eyebrowVi: 'Trợ lý số 24/7 · Interactive AI',
    eyebrowEn: '24/7 Digital Assistant · Interactive AI',
    headlineVi: 'Trợ Lý AI Phân Tích Hồ Sơ',
    headlineEn: 'Interactive AI Profile Assistant',
    descVi:
      'Đặt câu hỏi trực tiếp để AI Trí Nhân tổng hợp nhanh kinh nghiệm, KPI và năng lực phù hợp.',
    descEn:
      'Ask AI Tri Nhan directly for tailored summaries of experience, KPIs, and capabilities.',
    quoteVi: '“Dữ liệu được kết nối thông minh giúp quyết định nhân sự nhanh và chuẩn xác.”',
    quoteEn: '“Intelligently connected data enables faster, sharper talent decisions.”',
    ctaHintVi: 'AI Trí Nhân · Chạm để mở thư',
    ctaHintEn: 'AI Tri Nhan · Tap to open the letter',
    motionType: 'envelope',
    motif: 'ai',
  },
  14: {
    tabIndex: 14,
    pageNameVi: 'Hình Nền',
    pageNameEn: 'Wallpaper',
    eyebrowVi: 'Không gian thị giác · Studio',
    eyebrowEn: 'Visual Atmosphere · Studio',
    headlineVi: 'Tùy Chỉnh Hình Nền & Ánh Sáng',
    headlineEn: 'Wallpaper & Atmosphere Studio',
    descVi:
      'Chọn lựa phông nền đồng điệu với chất liệu giao diện để tạo cảm hứng trải nghiệm trọn vẹn.',
    descEn:
      'Curate background scenes harmonized with your active interface material.',
    quoteVi: '“Ánh sáng và chất liệu hài hòa tôn vinh từng chi tiết nội dung.”',
    quoteEn: '“Harmonized light and texture elevate every content detail.”',
    ctaHintVi: 'Khung Hình Nền · Chạm để mở thư',
    ctaHintEn: 'Wallpaper Studio · Tap to open the letter',
    motionType: 'envelope',
    motif: 'wallpaper',
  },
  16: {
    tabIndex: 16,
    pageNameVi: 'Tải PDF',
    pageNameEn: 'PDF CV',
    eyebrowVi: 'Bản in chuẩn mực · Executive CV',
    eyebrowEn: 'Print-Ready Edition · Executive CV',
    headlineVi: 'Hồ Sơ Năng Lực Bản PDF',
    headlineEn: 'Executive Curriculum Vitae (PDF)',
    descVi:
      'Xem trước và tải xuống bản hồ sơ năng lực đầy đủ, tối ưu cho lưu trữ và chia sẻ nội bộ.',
    descEn:
      'Preview and download the complete executive CV formatted for sharing and review.',
    quoteVi: '“Chuẩn mực từ cấu trúc nội dung đến từng chi tiết trình bày.”',
    quoteEn: '“Precision from content structure to every typographic detail.”',
    ctaHintVi: 'Bìa Hồ Sơ PDF · Chạm để mở bản in',
    ctaHintEn: 'PDF Portfolio · Tap to open',
    motionType: 'envelope',
    motif: 'pdf',
  },
};

export function hasCustomPageIntro(tabIndex: number): boolean {
  return Boolean(PAGE_INTRO_CONFIGS[tabIndex]);
}

interface PageIntroRevealProps {
  tabIndex: number;
  isEn: boolean;
  children: React.ReactNode;
}

const renderMotifLineArt = (
  motif: PageIntroConfig['motif'],
  strokeColor: string,
  accentStroke: string
) => {
  switch (motif) {
    case 'about':
      return (
        <g fill="none" stroke={strokeColor} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="220" cy="108" r="24" />
          <path d="M180 176c6-22 22-34 40-34s34 12 40 34" />
          <rect x="132" y="64" width="176" height="132" rx="14" stroke={accentStroke} strokeDasharray="5 4" />
        </g>
      );
    case 'education':
      return (
        <g fill="none" stroke={strokeColor} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <path d="M128 84c28-10 64-10 92 6 28-16 64-16 92-6v104c-28-10-64-10-92 6-28-16-64-16-92-6z" />
          <line x1="220" y1="90" x2="220" y2="194" stroke={accentStroke} />
          <path d="M154 114h42M154 134h36M244 114h42M244 134h36" stroke={accentStroke} />
        </g>
      );
    case 'services':
      return (
        <g fill="none" stroke={strokeColor} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="220" cy="130" r="32" />
          <circle cx="220" cy="130" r="14" stroke={accentStroke} />
          <path d="M220 82v14M220 164v14M172 130h14M254 130h14M186 96l10 10M244 154l10 10M254 96l-10 10M196 154l-10 10" stroke={accentStroke} />
        </g>
      );
    case 'skills':
      return (
        <g fill="none" stroke={strokeColor} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <rect x="148" y="72" width="66" height="52" rx="10" />
          <rect x="226" y="72" width="66" height="52" rx="10" stroke={accentStroke} />
          <rect x="148" y="136" width="66" height="52" rx="10" stroke={accentStroke} />
          <rect x="226" y="136" width="66" height="52" rx="10" />
          <circle cx="220" cy="130" r="14" fill="none" stroke={accentStroke} />
        </g>
      );
    case 'experience':
      return (
        <g fill="none" stroke={strokeColor} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <rect x="134" y="88" width="172" height="106" rx="14" />
          <path d="M188 88V72a10 10 0 0 1 10-10h44a10 10 0 0 1 10 10v16" />
          <path d="M134 134h172" stroke={accentStroke} />
          <circle cx="220" cy="134" r="8" fill="none" stroke={accentStroke} />
        </g>
      );
    case 'projects':
      return (
        <g fill="none" stroke={strokeColor} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="220,66 302,188 138,188" />
          <circle cx="220" cy="144" r="28" stroke={accentStroke} strokeDasharray="4 4" />
          <path d="M158 174h124" stroke={accentStroke} />
        </g>
      );
    case 'systems':
      return (
        <g fill="none" stroke={strokeColor} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <rect x="144" y="70" width="152" height="42" rx="10" />
          <rect x="144" y="124" width="152" height="42" rx="10" />
          <path d="M180 112v12M260 112v12M220 166v22M176 188h88" stroke={accentStroke} />
          <circle cx="166" cy="91" r="4" stroke={accentStroke} />
          <circle cx="166" cy="145" r="4" stroke={accentStroke} />
        </g>
      );
    case 'interview':
      return (
        <g fill="none" stroke={strokeColor} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <rect x="202" y="68" width="36" height="68" rx="18" />
          <path d="M182 116a38 38 0 0 0 76 0M220 154v32M194 186h52" />
          <path d="M142 108v24M158 96v48M282 96v48M298 108v24" stroke={accentStroke} />
        </g>
      );
    case 'memories':
      return (
        <g fill="none" stroke={strokeColor} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <rect x="132" y="76" width="176" height="122" rx="14" />
          <circle cx="220" cy="134" r="30" />
          <circle cx="220" cy="134" r="14" stroke={accentStroke} />
          <path d="M148 182l36-30 28 22 30-26 48 34" stroke={accentStroke} />
        </g>
      );
    case 'contact':
      return (
        <g fill="none" stroke={strokeColor} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <path d="M220 70c-22 0-40 18-40 40 0 30 40 76 40 76s40-46 40-76c0-22-18-40-40-40z" />
          <circle cx="220" cy="110" r="14" stroke={accentStroke} />
          <path d="M150 96a78 78 0 0 0 0 56M290 96a78 78 0 0 1 0 56" stroke={accentStroke} strokeDasharray="4 4" />
        </g>
      );
    case 'ai':
      return (
        <g fill="none" stroke={strokeColor} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="220,66 276,98 276,162 220,194 164,162 164,98" />
          <circle cx="220" cy="130" r="24" stroke={accentStroke} />
          <path d="M220 66v40M220 154v40M164 98l35 20M276 98l-35 20M164 162l35-20M276 162l-35-20" stroke={accentStroke} />
        </g>
      );
    case 'wallpaper':
      return (
        <g fill="none" stroke={strokeColor} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <rect x="128" y="68" width="184" height="128" rx="14" />
          <circle cx="176" cy="108" r="14" stroke={accentStroke} />
          <path d="M138 176l48-44 36 32 34-38 46 50" />
        </g>
      );
    case 'pdf':
    default:
      return (
        <g fill="none" stroke={strokeColor} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          <path d="M158 64h90l34 34v102a10 10 0 0 1-10 10H158a10 10 0 0 1-10-10V74a10 10 0 0 1 10-10z" />
          <path d="M248 64v34h34" />
          <path d="M174 126h92M174 148h92M174 170h62" stroke={accentStroke} />
        </g>
      );
  }
};

export const PageIntroReveal: React.FC<PageIntroRevealProps> = ({
  tabIndex,
  isEn,
  children,
}) => {
  const config = PAGE_INTRO_CONFIGS[tabIndex];
  const { isDark } = useTheme();
  const isLight = !isDark;

  const [introState, setIntroState] = useState<'active' | 'revealed'>(() =>
    config ? 'active' : 'revealed'
  );
  const [isVisible, setIsVisible] = useState(() => Boolean(config));
  const [isOpened, setIsOpened] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const isOpenedRef = useRef(false);
  const isClosedRef = useRef(false);
  const autoOpenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const crossFadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideOverlayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (autoOpenTimerRef.current) clearTimeout(autoOpenTimerRef.current);
    if (crossFadeTimerRef.current) clearTimeout(crossFadeTimerRef.current);
    if (hideOverlayTimerRef.current) clearTimeout(hideOverlayTimerRef.current);
  }, []);

  const handleSkipIntro = useCallback(() => {
    if (isClosedRef.current) return;
    isClosedRef.current = true;
    clearTimers();
    setIsClosing(true);
    setIntroState('revealed');
    hideOverlayTimerRef.current = setTimeout(() => {
      setIsVisible(false);
    }, 360);
  }, [clearTimers]);

  const isEnvelopeMode = config?.motionType === 'envelope';

  const handleOpenArtifact = useCallback(() => {
    if (isOpenedRef.current || isClosedRef.current) return;
    isOpenedRef.current = true;
    SoundEngine.playTap?.();
    if (autoOpenTimerRef.current) clearTimeout(autoOpenTimerRef.current);
    setIsOpened(true);

    const revealDelay = isEnvelopeMode ? 1500 : 1050;
    const hideDelay = isEnvelopeMode ? 2150 : 1520;

    crossFadeTimerRef.current = setTimeout(() => {
      if (isClosedRef.current) return;
      isClosedRef.current = true;
      setIntroState('revealed');
      setIsClosing(true);
    }, revealDelay);

    hideOverlayTimerRef.current = setTimeout(() => {
      setIsVisible(false);
    }, hideDelay);
  }, [isEnvelopeMode]);

  useEffect(() => {
    clearTimers();
    isOpenedRef.current = false;
    isClosedRef.current = false;

    if (!config) {
      setIntroState('revealed');
      setIsVisible(false);
      setIsOpened(false);
      setIsClosing(false);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setIntroState('revealed');
      setIsVisible(false);
      return;
    }

    setIntroState('active');
    setIsVisible(true);
    setIsOpened(false);
    setIsClosing(false);

    autoOpenTimerRef.current = setTimeout(() => {
      handleOpenArtifact();
    }, isEnvelopeMode ? 1200 : 420);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isClosedRef.current) {
        handleSkipIntro();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimers();
    };
  }, [config, clearTimers, handleOpenArtifact, handleSkipIntro]);

  if (!config) {
    return <>{children}</>;
  }

  // Keep the page-opening artwork in sync with whichever material is active.
  const lineStroke = 'color-mix(in srgb, var(--color-primary, #d97706) 62%, transparent)';
  const accentStroke = 'color-mix(in srgb, var(--color-secondary, var(--color-primary, #d97706)) 70%, transparent)';

  return (
    <div className="relative w-full h-full flex-1 flex flex-col min-h-0">
      <style>{`
        .nht-page-intro-overlay {
          position: absolute;
          inset: 0;
          z-index: 45;
          background: transparent !important;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          transition: opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.55s ease;
          pointer-events: auto;
        }
        .nht-page-intro-overlay.is-closing {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
        }
        .nht-page-intro-stage {
          perspective: 1400px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: var(--home-main-card-w, var(--header-synced-w, min(calc(100vw - 32px), var(--main-card-target-w, 1200px))));
          max-width: 100%;
          opacity: 0;
          transform: scale(0.9) translateY(14px);
          animation: nhtPageIntroEnter 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes nhtPageIntroEnter {
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .nht-page-intro-wrapper {
          position: relative;
          width: 100%;
          max-width: 100%;
          max-height: 100%;
          aspect-ratio: 16 / 10;
          transform-style: preserve-3d;
          transition: transform 0.85s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .nht-page-intro-base {
          position: absolute;
          inset: 0;
          border-radius: 18px;
          background: linear-gradient(145deg, color-mix(in srgb, var(--color-surface-elevated, #8b5a2b) 84%, var(--color-primary, #d97706) 16%) 0%, var(--color-surface, #653a17) 100%);
          box-shadow: var(--shadow-primary-surface, 0 24px 48px -12px rgba(30, 27, 75, 0.38)), 0 0 0 1px color-mix(in srgb, var(--color-primary, #d97706) 24%, transparent) inset;
          z-index: 1;
          overflow: hidden;
        }
        .nht-page-intro-lining {
          position: absolute;
          inset: 6px;
          border-radius: 14px;
          background: repeating-linear-gradient(
            -45deg,
            rgba(255, 255, 255, 0.04),
            rgba(255, 255, 255, 0.04) 8px,
            color-mix(in srgb, var(--color-secondary, var(--color-primary, #d97706)) 6%, transparent) 8px,
            color-mix(in srgb, var(--color-secondary, var(--color-primary, #d97706)) 6%, transparent) 16px
          );
        }
        .nht-page-intro-trim {
          position: absolute;
          inset: 0;
          border-radius: 18px;
          border: 1.5px solid color-mix(in srgb, var(--color-primary, #d97706) 52%, transparent);
          z-index: 8;
          pointer-events: none;
        }
        .nht-page-intro-sheet {
          position: absolute;
          left: 50%;
          top: 50%;
          width: min(410px, 94%);
          max-height: min(56vh, 330px);
          overflow-y: auto;
          transform: translate(-50%, -44%) translateZ(2px) scale(0.84);
          transform-origin: center center;
          opacity: 0;
          background: var(--surface-primary-bg, var(--bg-card, #ffffff));
          color: var(--text-primary);
          border-radius: var(--radius-card, 16px);
          border: var(--card-border-width, 1.5px) solid var(--surface-secondary-border, var(--border-subcard, rgba(148, 163, 184, 0.35)));
          box-shadow: var(--shadow-card-hover, 0 22px 48px -10px rgba(15, 23, 42, 0.3));
          backdrop-filter: blur(var(--glass-card-blur, 18px)) saturate(140%);
          -webkit-backdrop-filter: blur(var(--glass-card-blur, 18px)) saturate(140%);
          padding: 1.15rem 1.35rem;
          will-change: transform, opacity;
          z-index: 4;
          pointer-events: none;
          transition:
            transform 0.88s cubic-bezier(0.22, 1, 0.36, 1) 0.34s,
            opacity 0.55s ease 0.32s;
        }
        .nht-page-intro-stage.is-opened .nht-page-intro-sheet {
          transform: translate(-50%, -50%) translateZ(30px) scale(1);
          opacity: 1;
          z-index: 26;
          pointer-events: auto;
        }

        /* Variant 1: book-open (About, Education) */
        .nht-intro-cover-book {
          position: absolute;
          inset: 0;
          border-radius: 18px;
          z-index: 12;
          transform-origin: left center;
          transition: transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease 0.25s;
          backface-visibility: hidden;
        }
        .nht-page-intro-stage.is-opened .nht-intro-cover-book {
          transform: rotateY(-135deg);
          opacity: 0;
        }

        /* Variant 2: flap-lift (Experience, Interview, Contact) */
        .nht-intro-cover-flap {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 60%;
          z-index: 12;
          transform-origin: top center;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease 0.2s;
          backface-visibility: hidden;
        }
        .nht-page-intro-stage.is-opened .nht-intro-cover-flap {
          transform: rotateX(155deg);
          opacity: 0;
        }

        /* Variant 3: twin-doors (Systems, AI) */
        .nht-intro-door-left,
        .nht-intro-door-right {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 50%;
          z-index: 12;
          transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease 0.22s;
          backface-visibility: hidden;
        }
        .nht-intro-door-left { left: 0; transform-origin: left center; border-radius: 18px 0 0 18px; }
        .nht-intro-door-right { right: 0; transform-origin: right center; border-radius: 0 18px 18px 0; }
        .nht-page-intro-stage.is-opened .nht-intro-door-left {
          transform: rotateY(-120deg);
          opacity: 0;
        }
        .nht-page-intro-stage.is-opened .nht-intro-door-right {
          transform: rotateY(120deg);
          opacity: 0;
        }

        /* Variant 4: pocket-slide (Memories, PDF) */
        .nht-intro-cover-pocket {
          position: absolute;
          inset: 0;
          border-radius: 18px;
          z-index: 12;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.42s ease 0.18s;
        }
        .nht-page-intro-stage.is-opened .nht-intro-cover-pocket {
          transform: translateY(24px) scale(0.95);
          opacity: 0;
        }

        /* Variant 5: unfold (Projects, Wallpaper) */
        .nht-intro-cover-unfold {
          position: absolute;
          inset: 0;
          border-radius: 18px;
          z-index: 12;
          transform-origin: center bottom;
          transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.42s ease 0.2s;
        }
        .nht-page-intro-stage.is-opened .nht-intro-cover-unfold {
          transform: rotateX(-115deg) scale(0.96);
          opacity: 0;
        }

        /* Variant 6: envelope (exact match to LetterView WelcomeEnvelopeIntro) */
        .nht-page-intro-stage.is-envelope-mode.is-opened .nht-page-intro-wrapper {
          transform: translateY(14px) scale(0.98);
        }
        .nht-page-intro-stage.is-envelope-mode .nht-page-intro-sheet {
          transform: translate(-50%, -44%) translateZ(2px) scale(0.84);
          transition:
            transform 0.88s cubic-bezier(0.22, 1, 0.36, 1) 0.34s,
            opacity 0.55s ease 0.32s;
        }
        .nht-page-intro-stage.is-envelope-mode.is-opened .nht-page-intro-sheet {
          transform: translate(-50%, -50%) translateZ(28px) scale(1);
        }
        .nht-intro-stagger {
          opacity: 0;
          transform: translateY(8px);
          transition:
            opacity 0.45s ease,
            transform 0.45s ease;
        }
        .nht-page-intro-stage.is-opened .nht-intro-stagger {
          opacity: 1;
          transform: translateY(0);
        }
        .nht-page-intro-stage.is-opened .nht-intro-stagger-1 { transition-delay: 0.55s; }
        .nht-page-intro-stage.is-opened .nht-intro-stagger-2 { transition-delay: 0.68s; }
        .nht-page-intro-stage.is-opened .nht-intro-stagger-3 { transition-delay: 0.8s; }
        .nht-page-intro-stage.is-opened .nht-intro-stagger-4 { transition-delay: 0.92s; }
        .nht-page-intro-stage.is-opened .nht-intro-stagger-5 { transition-delay: 1.04s; }
        .nht-intro-env-front-pocket {
          position: absolute;
          inset: 0;
          border-radius: 18px;
          overflow: hidden;
          z-index: 5;
          pointer-events: none;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12) inset;
        }
        .nht-intro-env-top-flap {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 60%;
          z-index: 10;
          transform-origin: top center;
          transform: translateZ(3px) rotateX(0deg);
          transition:
            transform 0.78s cubic-bezier(0.34, 1.35, 0.64, 1),
            z-index 0s linear 0.28s;
          pointer-events: none;
          filter: drop-shadow(0 6px 12px rgba(15, 23, 42, 0.22));
        }
        .nht-page-intro-stage.is-opened .nht-intro-env-top-flap {
          transform: translateZ(2px) rotateX(176deg);
          z-index: 2;
        }
        .nht-intro-cta-area {
          transition: opacity 0.35s ease, transform 0.35s ease;
        }
        .nht-page-intro-stage.is-opened .nht-intro-cta-area {
          opacity: 0;
          transform: translateY(10px);
          pointer-events: none;
        }
      `}</style>

      {isVisible && (
        <div
          className={`nht-page-intro-overlay ${isClosing ? 'is-closing' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? config.pageNameEn : config.pageNameVi}
        >
          <button
            type="button"
            onClick={handleSkipIntro}
            className="no-theme-btn absolute top-3 right-3 sm:top-4 sm:right-4 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-opacity duration-200 cursor-pointer hover:opacity-75"
            style={{
              background: 'transparent',
              color: 'var(--text-primary)',
              border: 'none',
            }}
          >
            <span>{isEn ? 'Skip' : 'Bỏ qua'}</span>
            <FastForward className="w-3 h-3" />
          </button>

          <div className={`nht-page-intro-stage ${isEnvelopeMode ? 'is-envelope-mode' : ''} ${isOpened ? 'is-opened' : ''}`}>
            <div
              className="nht-page-intro-wrapper cursor-pointer"
              onClick={handleOpenArtifact}
            >
              <div className="nht-page-intro-base">
                <div className="nht-page-intro-lining" />
                {!isEnvelopeMode && (
                  <svg
                    viewBox="0 0 440 275"
                    preserveAspectRatio="none"
                    className="w-full h-full block relative z-10"
                    aria-hidden="true"
                  >
                    {renderMotifLineArt(config.motif, lineStroke, accentStroke)}
                  </svg>
                )}
              </div>

              {/* Inner revealed sheet matching WelcomeEnvelopeIntro */}
              <div
                className="nht-page-intro-sheet"
                onClick={(e) => e.stopPropagation()}
              >
                <div
                  className="h-1.5 w-full rounded-full mb-3 opacity-90"
                  style={{
                    background:
                      'repeating-linear-gradient(-45deg, var(--color-primary, #4f46e5), var(--color-primary, #4f46e5) 10px, transparent 10px, transparent 16px, var(--color-accent, #f59e0b) 16px, var(--color-accent, #f59e0b) 26px, transparent 26px, transparent 32px)',
                  }}
                />
                <p
                  className={`typo-overline font-bold tracking-wide mb-0.5 ${isEnvelopeMode ? 'nht-intro-stagger nht-intro-stagger-1' : ''}`}
                  style={{ color: 'var(--color-accent, var(--color-primary, #d97706))' }}
                >
                  {isEn ? config.eyebrowEn : config.eyebrowVi}
                </p>
                <h2
                  className={`text-lg sm:text-xl font-bold tracking-tight mb-2 ${isEnvelopeMode ? 'nht-intro-stagger nht-intro-stagger-2' : ''}`}
                  style={{ color: 'var(--text-primary)' }}
                >
                  {isEn ? config.headlineEn : config.headlineVi}
                </h2>
                <p
                  className={`typo-body-sm mb-2.5 ${isEnvelopeMode ? 'nht-intro-stagger nht-intro-stagger-3' : ''}`}
                  style={{ color: 'var(--text-secondary, var(--text-primary))' }}
                >
                  {isEn ? config.descEn : config.descVi}
                </p>
                <p
                  className={`italic font-semibold pl-3 py-0.5 text-xs sm:text-sm ${isEnvelopeMode ? 'nht-intro-stagger nht-intro-stagger-4' : ''}`}
                  style={{
                    color: 'var(--text-primary)',
                    borderLeft: '2px solid var(--color-accent, var(--color-primary, #f59e0b))',
                  }}
                >
                  {isEn ? config.quoteEn : config.quoteVi}
                </p>
                {isEnvelopeMode && (
                  <div
                    className="mt-3 pt-2.5 border-t border-dashed flex items-end justify-between gap-3 nht-intro-stagger nht-intro-stagger-5"
                    style={{ borderColor: 'var(--border-subcard, var(--border-color))' }}
                  >
                    <div>
                      <p className="text-xs" style={{ color: 'var(--text-muted, var(--text-secondary))' }}>
                        {isEn ? 'Sincerely,' : 'Trân trọng,'}
                      </p>
                      <p className="font-bold text-sm mt-0.5" style={{ color: 'var(--text-primary)' }}>
                        Nguyễn Hùng Thái
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Motion-specific crafted SVG covers */}
              {config.motionType === 'envelope' && (
                <>
                  <div className="nht-intro-env-front-pocket" aria-hidden="true">
                    <svg viewBox="0 0 440 275" preserveAspectRatio="none" className="w-full h-full block">
                      <defs>
                        <linearGradient id={`nhtIntroEnvLeft-${tabIndex}`} x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="var(--color-surface-elevated, #8b5a2b)" />
                          <stop offset="100%" stopColor="var(--color-surface, #653a17)" />
                        </linearGradient>
                        <linearGradient id={`nhtIntroEnvRight-${tabIndex}`} x1="100%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="var(--color-surface, #653a17)" />
                          <stop offset="100%" stopColor="var(--color-surface-elevated, #8b5a2b)" />
                        </linearGradient>
                        <linearGradient id={`nhtIntroEnvBottom-${tabIndex}`} x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="var(--color-surface-elevated, #8b5a2b)" />
                          <stop offset="55%" stopColor="var(--color-surface, #653a17)" />
                          <stop offset="100%" stopColor="var(--color-surface-indigo, #522e10)" />
                        </linearGradient>
                      </defs>
                      <polygon points="0,0 226,142 0,275" fill={`url(#nhtIntroEnvLeft-${tabIndex})`} />
                      <polygon points="440,0 214,142 440,275" fill={`url(#nhtIntroEnvRight-${tabIndex})`} />
                      <path
                        d="M 0,275 L 204,138 Q 220,127 236,138 L 440,275 Z"
                        fill={`url(#nhtIntroEnvBottom-${tabIndex})`}
                      />
                      <path
                        d="M 0,275 L 204,138 Q 220,127 236,138 L 440,275"
                        fill="none"
                        stroke="var(--color-border-soft, rgba(245, 222, 179, 0.45))"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </div>
                  <div className="nht-intro-env-top-flap" aria-hidden="true">
                    <svg viewBox="0 0 440 165" preserveAspectRatio="none" className="w-full h-full block">
                      <defs>
                        <linearGradient id={`nhtIntroEnvTop-${tabIndex}`} x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="var(--color-surface-elevated, #8b5a2b)" />
                          <stop offset="100%" stopColor="var(--color-surface, #653a17)" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 18,0 L 422,0 Q 440,0 434,14 L 234,151 Q 220,161 206,151 L 6,14 Q 0,0 18,0 Z"
                        fill={`url(#nhtIntroEnvTop-${tabIndex})`}
                      />
                      <path
                        d="M 8,14 L 206,151 Q 220,161 234,151 L 432,14"
                        fill="none"
                        stroke="var(--color-border-soft, rgba(245, 222, 179, 0.45))"
                        strokeWidth="1.25"
                      />
                    </svg>
                  </div>
                </>
              )}
              {config.motionType === 'book-open' && (
                <div className="nht-intro-cover-book" aria-hidden="true">
                  <svg viewBox="0 0 440 275" preserveAspectRatio="none" className="w-full h-full block">
                    <rect
                      x="0"
                      y="0"
                      width="440"
                      height="275"
                      rx="18"
                      fill={isLight ? '#e0e7ff' : '#3730a3'}
                    />
                    <line x1="22" y1="0" x2="22" y2="275" stroke={accentStroke} strokeWidth="1.4" />
                    {renderMotifLineArt(config.motif, lineStroke, accentStroke)}
                  </svg>
                </div>
              )}

              {config.motionType === 'flap-lift' && (
                <>
                  <div className="nht-intro-cover-pocket" aria-hidden="true">
                    <svg viewBox="0 0 440 275" preserveAspectRatio="none" className="w-full h-full block">
                      <polygon
                        points="0,0 220,142 0,275"
                        fill={isLight ? '#e0e7ff' : '#312e81'}
                      />
                      <polygon
                        points="440,0 220,142 440,275"
                        fill={isLight ? '#dbeafe' : '#3730a3'}
                      />
                      <path
                        d="M0,275 L220,136 L440,275 Z"
                        fill={isLight ? '#eef2ff' : '#4338ca'}
                      />
                    </svg>
                  </div>
                  <div className="nht-intro-cover-flap" aria-hidden="true">
                    <svg viewBox="0 0 440 165" preserveAspectRatio="none" className="w-full h-full block">
                      <path
                        d="M 18,0 L 422,0 Q 440,0 434,14 L 220,155 L 6,14 Q 0,0 18,0 Z"
                        fill={isLight ? '#ffffff' : '#4f46e5'}
                      />
                      <path
                        d="M 8,14 L 220,155 L 432,14"
                        fill="none"
                        stroke={accentStroke}
                        strokeWidth="1.25"
                      />
                    </svg>
                  </div>
                </>
              )}

              {config.motionType === 'twin-doors' && (
                <>
                  <div
                    className="nht-intro-door-left"
                    style={{
                      background: isLight
                        ? 'linear-gradient(135deg, #eef2ff, #c7d2fe)'
                        : 'linear-gradient(135deg, #4f46e5, #312e81)',
                      borderRight: `1px solid ${accentStroke}`,
                    }}
                    aria-hidden="true"
                  />
                  <div
                    className="nht-intro-door-right"
                    style={{
                      background: isLight
                        ? 'linear-gradient(225deg, #eef2ff, #c7d2fe)'
                        : 'linear-gradient(225deg, #4f46e5, #312e81)',
                      borderLeft: `1px solid ${accentStroke}`,
                    }}
                    aria-hidden="true"
                  />
                </>
              )}

              {(config.motionType === 'pocket-slide' || config.motionType === 'unfold') && (
                <div
                  className={
                    config.motionType === 'pocket-slide'
                      ? 'nht-intro-cover-pocket'
                      : 'nht-intro-cover-unfold'
                  }
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 440 275" preserveAspectRatio="none" className="w-full h-full block">
                    <rect
                      x="0"
                      y="0"
                      width="440"
                      height="275"
                      rx="18"
                      fill={isLight ? '#eef2ff' : '#3730a3'}
                    />
                    {renderMotifLineArt(config.motif, lineStroke, accentStroke)}
                  </svg>
                </div>
              )}

              <div className="nht-page-intro-trim" aria-hidden="true" />
            </div>

            <div className={`mt-4 text-center ${isEnvelopeMode ? 'nht-intro-cta-area' : ''}`}>
              <p
                className="font-semibold text-sm sm:text-base"
                style={{ color: 'var(--text-primary)' }}
              >
                {isEn ? config.ctaHintEn : config.ctaHintVi}
              </p>
            </div>
          </div>
        </div>
      )}

      <div
        className={`w-full h-full flex-1 flex flex-col min-h-0 transition-opacity duration-500 ${
          introState === 'active'
            ? 'opacity-0 invisible pointer-events-none'
            : 'opacity-100 visible'
        }`}
      >
        {children}
      </div>
    </div>
  );
};

export default PageIntroReveal;
