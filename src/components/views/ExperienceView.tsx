'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { createAnimatedIcon } from '@/components/ui/MotionIcons';
import { OrigamiUnfoldStage } from './experience/OrigamiUnfoldStage';
import { ExperienceStoryGalleryView } from './experience/ExperienceStoryGalleryView';
import { BlurUpImage } from '@/components/ui/BlurUpImage';
import { COMPANY_LOGOS } from '@/utils/companyBrandAssets';
import {
  getCardSettleTransition,
  getExpandDetailRevealTransition,
} from '@/components/ui/ExpandCardMotion';
import { type OrigamiFoldPhase } from './experience/origamiMotion';
import { EXPERIENCE_MILESTONES } from '@/data/experience';
import { PROJECTS_DATA } from '@/data/projects';
import { useToast } from '@/components/ui/Toast';
import { WebIcon } from '@/components/ui/WebIcon';
import { cn } from '@/lib/utils';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/context/LanguageContext';
import { resolveTheme } from '@/config/ui/themeResolver';
import { useDraggableCard } from '@/hooks/useDraggableCard';
import { useSubcardLayout } from '@/hooks/useSubcardLayout';
import { SubcardReorderToolbar, SubcardDragHandle } from '@/components/ui/SubcardReorderControls';

const EXP_SUBCARD_DEFAULT_ORDER = [
  'banner',
  'general',
  'responsibility',
  'media',
  'achievement',
  'results',
] as const;

type ExpSubcardKey = (typeof EXP_SUBCARD_DEFAULT_ORDER)[number];

import {
  VideoControlCapsule,
  VideoErrorFallback,
  VideoStatusBadge,
} from '@/components/ui/VideoCardOverlay';
import {
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  normalizePlayableMp4Src,
  observeVideoVisibility,
  resetMp4FallbackState,
  resetVideoElement,
  restartBgVideoLoop,
  startVideoStallWatchdog,
  tryRecoverMp4VideoError,
} from '@/utils/videoPlayback';

const Briefcase = createAnimatedIcon('briefcase');
const Layers = createAnimatedIcon('layers');
const ShieldCheck = createAnimatedIcon('shield-check');
const Camera = createAnimatedIcon('camera');
const ZoomIn = createAnimatedIcon('zoom-in');
const MapPin = createAnimatedIcon('map-pin');
const ArrowUpRight = createAnimatedIcon('arrow-up-right');
const TrendingUp = createAnimatedIcon('trending-up');
const CheckCircle2 = createAnimatedIcon('check-circle');
const Award = createAnimatedIcon('award');
const Clock = createAnimatedIcon('clock');
const Compass = createAnimatedIcon('compass');
const Folder = createAnimatedIcon('folder');
const Shield = createAnimatedIcon('shield');
const ChevronLeft = createAnimatedIcon('chevron-left');
const ChevronRight = createAnimatedIcon('chevron-right');

interface MilestoneCustomContent {
  bannerTitle: string;
  bannerDesc: string;
  gradient: string;
  pillars: Array<{ title: string; desc: string; icon: string; color: string; bg: string }>;
  commitments: Array<{ title: string; desc: string }>;
}

const MILESTONE_CUSTOM_CONTENT: Record<string, MilestoneCustomContent> = {
  '2002': {
    bannerTitle: 'Tiên phong viễn thông di động<br />Chuẩn mực dịch vụ khách hàng',
    bannerDesc: 'Khởi đầu sự nghiệp với nền tảng quy trình viễn thông nghiêm ngặt, rèn luyện kỹ năng lắng nghe, thấu cảm và giải quyết khiếu nại cước đa kênh.',
    gradient: 'from-blue-700 via-blue-600 to-sky-700',
    pillars: [
      { title: 'Nền tảng CSKH Viễn Thông', desc: 'Đào tạo bài bản nghiệp vụ tổng đài di động', icon: 'user-check', color: 'text-rose-600 dark:text-rose-300', bg: 'bg-rose-100 dark:bg-rose-900/60' },
      { title: 'Quản lý Hotline 24/7', desc: 'Tiếp nhận và tư vấn cước viễn thông liên tục', icon: 'phone', color: 'text-blue-600 dark:text-blue-300', bg: 'bg-blue-100 dark:bg-blue-900/60' },
      { title: 'Xử lý khiếu nại FCR', desc: 'Giải quyết triệt để ngay cuộc gọi đầu tiên', icon: 'shield', color: 'text-emerald-600 dark:text-emerald-300', bg: 'bg-emerald-100 dark:bg-emerald-900/60' },
      { title: 'Đào tạo & Kèm cặp', desc: 'Huấn luyện thế hệ nhân sự mới chuẩn SOP', icon: 'heart-handshake', color: 'text-purple-600 dark:text-purple-300', bg: 'bg-purple-100 dark:bg-purple-900/60' },
    ],
    commitments: [
      { title: 'Cam kết chất lượng', desc: 'Giải quyết khiếu nại cước di động lần đầu (FCR) đạt > 89%.' },
      { title: 'Quy chuẩn nghiệp vụ', desc: 'Tuân thủ nghiêm ngặt quy trình CSKH viễn thông di động quốc gia.' },
    ],
  },
  '2007': {
    bannerTitle: 'Kết nối kiều bào toàn cầu<br />Vận hành tổng đài quốc tế 24/7',
    bannerDesc: 'Quản lý ca trực Call Center quốc tế đa múi giờ Hoa Kỳ - Việt Nam, nâng tỷ lệ FCR từ 74% lên 89% và giảm 30% thời gian chờ đợi của khách hàng.',
    gradient: 'from-purple-800 via-purple-700 to-indigo-800',
    pillars: [
      { title: 'Giám sát Call Center', desc: 'Quản lý vận hành ca trực đa múi giờ Hoa Kỳ', icon: 'user-check', color: 'text-rose-600 dark:text-rose-300', bg: 'bg-rose-100 dark:bg-rose-900/60' },
      { title: 'Chuẩn hóa tài liệu SOP', desc: 'Biên soạn bộ quy trình chăm sóc đa kênh', icon: 'headphones', color: 'text-blue-600 dark:text-blue-300', bg: 'bg-blue-100 dark:bg-blue-900/60' },
      { title: 'Cam kết SLA > 98%', desc: 'Kiểm soát chất lượng ghi âm và phản hồi nhanh', icon: 'shield', color: 'text-emerald-600 dark:text-emerald-300', bg: 'bg-emerald-100 dark:bg-emerald-900/60' },
      { title: 'Coaching & Đào tạo', desc: 'Huấn luyện chuẩn mực giao tiếp quốc tế chuyên nghiệp', icon: 'heart-handshake', color: 'text-purple-600 dark:text-purple-300', bg: 'bg-purple-100 dark:bg-purple-900/60' },
    ],
    commitments: [
      { title: 'Cam kết chất lượng', desc: 'Đảm bảo hoạt động tổng đài viễn thông quốc tế 24/7 không gián đoạn.' },
      { title: 'Chất lượng thoại kiều bào', desc: 'Tối ưu chất lượng kết nối và kiểm soát cước quốc tế minh bạch.' },
    ],
  },
  '2011': {
    bannerTitle: 'Truyền hình & Băng rộng số<br />Nâng tầm trải nghiệm giải trí gia đình',
    bannerDesc: 'Chuẩn hóa quy trình chăm sóc khách hàng truyền hình cáp HTVC và internet băng rộng, phối hợp xử lý sự cố kỹ thuật hiện trường 24/7.',
    gradient: 'from-emerald-800 via-emerald-700 to-teal-800',
    pillars: [
      { title: 'Lãnh đạo phòng ban CSKH', desc: 'Quản trị toàn diện hoạt động phòng dịch vụ khách hàng', icon: 'user-check', color: 'text-rose-600 dark:text-rose-300', bg: 'bg-rose-100 dark:bg-rose-900/60' },
      { title: 'Phối hợp kỹ thuật hiện trường', desc: 'Điều phối xử lý sự cố tín hiệu truyền hình cáp', icon: 'headphones', color: 'text-blue-600 dark:text-blue-300', bg: 'bg-blue-100 dark:bg-blue-900/60' },
      { title: 'Quản trị thuê bao CRM', desc: 'Kiểm soát dữ liệu và tối ưu thời gian phản hồi', icon: 'shield', color: 'text-emerald-600 dark:text-emerald-300', bg: 'bg-emerald-100 dark:bg-emerald-900/60' },
      { title: 'Gắn kết khách hàng', desc: 'Duy trì tỷ lệ gia hạn thuê bao và hài lòng dịch vụ', icon: 'heart-handshake', color: 'text-purple-600 dark:text-purple-300', bg: 'bg-purple-100 dark:bg-purple-900/60' },
    ],
    commitments: [
      { title: 'Cam kết chất lượng', desc: 'Tối ưu quy trình tiếp nhận và phân bổ xử lý sự cố kỹ thuật truyền hình.' },
      { title: 'Trải nghiệm thuê bao', desc: 'Đảm bảo tín hiệu truyền hình cáp và internet ổn định cho các hộ gia đình.' },
    ],
  },
  '2013': {
    bannerTitle: 'Vietnam Esports (VED)<br />Kiến tạo giá trị bền vững',
    bannerDesc: 'Với thế mạnh trong lĩnh vực eSports, Thương mại điện tử và Dịch vụ số, VED mang đến những trải nghiệm vượt trội cho hàng triệu người dùng Việt Nam.',
    gradient: 'from-blue-700 via-blue-600 to-indigo-800',
    pillars: [
      { title: 'Xây dựng đội ngũ CSKH', desc: 'với tinh thần phục vụ khách hàng', icon: 'user-check', color: 'text-rose-600 dark:text-rose-300', bg: 'bg-rose-100 dark:bg-rose-900/60' },
      { title: 'Vận hành Contact Center', desc: 'chuẩn quy mô 200 – 500+ nhân sự', icon: 'headphones', color: 'text-blue-600 dark:text-blue-300', bg: 'bg-blue-100 dark:bg-blue-900/60' },
      { title: 'Phát triển hệ sinh thái', desc: 'eSports – TMĐT – Ví điện tử', icon: 'shield', color: 'text-emerald-600 dark:text-emerald-300', bg: 'bg-emerald-100 dark:bg-emerald-900/60' },
      { title: 'Đóng góp cộng đồng', desc: 'Game thủ & người dùng Việt Nam', icon: 'heart-handshake', color: 'text-purple-600 dark:text-purple-300', bg: 'bg-purple-100 dark:bg-purple-900/60' },
    ],
    commitments: [
      { title: 'Cam kết chất lượng', desc: 'Đảm bảo các chỉ số phản hồi Ticket/Chat đạt chuẩn > 90%, 80.000 ticket/ngày.' },
      { title: 'Bảo mật tài khoản người dùng', desc: 'Xử lý sự cố, bảo vệ tài khoản, hạn chế rủi ro gian lận.' },
    ],
  },
  '2016': {
    bannerTitle: 'Tận tâm bảo vệ tương lai<br />Chuẩn mực dịch vụ bảo hiểm quốc tế',
    bannerDesc: 'Chỉ huy trung tâm CallCenter giải quyết quyền lợi bảo hiểm PruLife, nâng cao chỉ số NPS và đảm bảo tính nhân văn trong từng tương tác khách hàng.',
    gradient: 'from-rose-800 via-red-700 to-rose-900',
    pillars: [
      { title: 'Quản lý CallCenter Bảo Hiểm', desc: 'Dẫn dắt đội ngũ tư vấn viên chuẩn mực quốc tế', icon: 'user-check', color: 'text-rose-600 dark:text-rose-300', bg: 'bg-rose-100 dark:bg-rose-900/60' },
      { title: 'Giải quyết quyền lợi', desc: 'Xử lý bồi thường và thủ tục hợp đồng minh bạch', icon: 'headphones', color: 'text-blue-600 dark:text-blue-300', bg: 'bg-blue-100 dark:bg-blue-900/60' },
      { title: 'Đo lường NPS & CSAT', desc: 'Duy trì chỉ số hài lòng khắt khe từ tập đoàn Prudential', icon: 'shield', color: 'text-emerald-600 dark:text-emerald-300', bg: 'bg-emerald-100 dark:bg-emerald-900/60' },
      { title: 'Văn hóa thấu cảm', desc: 'Đặt sự an tâm của khách hàng lên vị trí ưu tiên hàng đầu', icon: 'heart-handshake', color: 'text-purple-600 dark:text-purple-300', bg: 'bg-purple-100 dark:bg-purple-900/60' },
    ],
    commitments: [
      { title: 'Cam kết chất lượng', desc: 'Tỷ lệ tiếp nhận cuộc gọi CallCenter đạt 95%, đo lường NPS chặt chẽ.' },
      { title: 'Bảo mật thông tin hợp đồng', desc: 'Tuân thủ quy định bảo mật thông tin bảo hiểm nhân thọ quốc tế.' },
    ],
  },
  '2018': {
    bannerTitle: 'Kiến tạo trải nghiệm tài chính số<br />Phục vụ 31 Triệu+ người dùng',
    bannerDesc: 'Dẫn dắt trung tâm CSKH 60+ nhân sự, tối ưu hóa tỷ lệ SLA 98.6% và CSAT 98.2%, phục vụ thanh toán không tiền mặt cho hàng triệu người tiêu dùng.',
    gradient: 'from-pink-700 via-rose-600 to-purple-800',
    pillars: [
      { title: 'Chăm sóc 31M+ Người dùng', desc: 'Quản lý trung tâm CSKH Ví MoMo 60 nhân sự', icon: 'user-check', color: 'text-rose-600 dark:text-rose-300', bg: 'bg-rose-100 dark:bg-rose-900/60' },
      { title: 'SLA 98.6% & CSAT 98.2%', desc: 'Chỉ số đo lường dịch vụ hàng đầu ngành FinTech', icon: 'headphones', color: 'text-blue-600 dark:text-blue-300', bg: 'bg-blue-100 dark:bg-blue-900/60' },
      { title: 'Bảo mật giao dịch số', desc: 'Kiểm soát rủi ro gian lận và tra soát tiền tệ 24/7', icon: 'shield', color: 'text-emerald-600 dark:text-emerald-300', bg: 'bg-emerald-100 dark:bg-emerald-900/60' },
      { title: 'Chuyển đổi số thanh toán', desc: 'Thúc đẩy lối sống không tiền mặt tiện lợi tại VN', icon: 'heart-handshake', color: 'text-purple-600 dark:text-purple-300', bg: 'bg-purple-100 dark:bg-purple-900/60' },
    ],
    commitments: [
      { title: 'Cam kết chất lượng', desc: 'Duy trì SLA phản hồi đa kênh > 98.6%, CSAT đạt 98.2% trên 31M ví.' },
      { title: 'Bảo mật giao dịch tài chính', desc: 'Phòng chống gian lận, bảo vệ số dư và giải quyết tra soát giao dịch 24/7.' },
    ],
  },
  '2023': {
    bannerTitle: 'Chuyển đổi số thương mại truyền thống<br />Hệ sinh thái B2B FinTech & Chợ Số',
    bannerDesc: 'Xây dựng hệ thống CSKH số cho ECO SCC và Chợ Số Finviet, số hóa hàng chục ngàn đại lý tạp hóa truyền thống với quy trình chuẩn hóa cao.',
    gradient: 'from-amber-600 via-orange-600 to-yellow-700',
    pillars: [
      { title: 'Vận hành ECO SCC & Chợ Số', desc: 'Kết nối mạng lưới 30.000+ điểm bán lẻ tạp hóa', icon: 'user-check', color: 'text-rose-600 dark:text-rose-300', bg: 'bg-rose-100 dark:bg-rose-900/60' },
      { title: 'Xây dựng SOP FinTech B2B', desc: 'Quy chuẩn hóa quy trình phân phối và hoàn tiền', icon: 'headphones', color: 'text-blue-600 dark:text-blue-300', bg: 'bg-blue-100 dark:bg-blue-900/60' },
      { title: 'Tích hợp đa kênh Omnichannel', desc: 'Tổng đài, Zalo OA, Ticket đồng bộ thời gian thực', icon: 'shield', color: 'text-emerald-600 dark:text-emerald-300', bg: 'bg-emerald-100 dark:bg-emerald-900/60' },
      { title: 'Đồng hành cùng tiểu thương', desc: 'Số hóa và tối ưu nguồn thu cho các đại lý bán lẻ', icon: 'heart-handshake', color: 'text-purple-600 dark:text-purple-300', bg: 'bg-purple-100 dark:bg-purple-900/60' },
    ],
    commitments: [
      { title: 'Cam kết chất lượng', desc: 'Phục vụ mạng lưới 30.000+ điểm bán lẻ ECO SCC với thời gian giải quyết < 15 phút.' },
      { title: 'An toàn dữ liệu B2B', desc: 'Kiểm soát rủi ro luồng tiền ví điện tử và dòng hàng hóa trên Chợ Số.' },
    ],
  },
  '2026': {
    bannerTitle: 'Chiến lược CX toàn diện 2026+<br />Tích hợp AI Agents & Tự động hóa CRM',
    bannerDesc: 'Định hình kiến trúc trải nghiệm khách hàng tương lai, tích hợp AI Agents, CRM tự động hóa và phát triển văn hóa phụng sự lấy khách hàng làm trọng tâm.',
    gradient: 'from-blue-700 via-indigo-600 to-cyan-800',
    pillars: [
      { title: 'Chiến lược CX Toàn Diện', desc: 'Định vị trải nghiệm là lợi thế cạnh tranh cốt lõi', icon: 'user-check', color: 'text-rose-600 dark:text-rose-300', bg: 'bg-rose-100 dark:bg-rose-900/60' },
      { title: 'Tích hợp AI Agents & VoiceBot', desc: 'Tự động hóa 60% tác vụ và hỗ trợ tức thì 24/7', icon: 'headphones', color: 'text-blue-600 dark:text-blue-300', bg: 'bg-blue-100 dark:bg-blue-900/60' },
      { title: 'Kiến trúc tự động hóa CRM', desc: 'Đồng bộ hóa 12 phân hệ vận hành doanh nghiệp', icon: 'shield', color: 'text-emerald-600 dark:text-emerald-300', bg: 'bg-emerald-100 dark:bg-emerald-900/60' },
      { title: 'Tối đa hóa giá trị CLV', desc: 'Gắn kết khách hàng dài hạn và tăng trưởng bền vững', icon: 'heart-handshake', color: 'text-purple-600 dark:text-purple-300', bg: 'bg-purple-100 dark:bg-purple-900/60' },
    ],
    commitments: [
      { title: 'Cam kết chất lượng', desc: 'Ứng dụng AI CRM tự động hóa giúp giảm 40% thời gian xử lý yêu cầu khách hàng.' },
      { title: 'Chiến lược CX dẫn đầu', desc: 'Tối đa hóa giá trị vòng đời khách hàng (CLV) và gắn kết thương hiệu.' },
    ],
  },
};

export interface ExperienceViewProps {
  currentTheme?: string;
  onShowNotification?: (msg: string) => void;
  onNavigateTab?: (tabIndex: number) => void;
  activeKey?: string;
  onActiveKeyChange?: (key: string) => void;
  showJobCard?: boolean;
  onShowJobCardChange?: (show: boolean) => void;
  onOpenProjectFromJob?: (projectId?: string) => void;
}

export const ExperienceView: React.FC<ExperienceViewProps> = React.memo(({ 
  currentTheme = 'liquid-glass',
  onShowNotification,
  onNavigateTab,
  activeKey: activeKeyProp,
  onActiveKeyChange,
  showJobCard: showJobCardProp,
  onShowJobCardChange,
  onOpenProjectFromJob,
}) => {
  const { showToast } = useToast();
  const { language } = useLanguage();
  const { isDark: themeIsDark, cardStyle } = useTheme();
  const resolvedExpTheme = resolveTheme(cardStyle);
  const isDark = themeIsDark;
  const isBrownLeather = resolvedExpTheme.familyId === 'cowhide-leather' && resolvedExpTheme.isDark;
  const isDarkLeather = false;
  const isWalnutWood = resolvedExpTheme.familyId === 'walnut-wood' && resolvedExpTheme.isDark;
  const isLeather = isBrownLeather || isDarkLeather;
  const isDarkSurface = isDark && !isLeather && !isWalnutWood;
  const isDarkCardText = isDarkSurface || isLeather || isWalnutWood;

  const [internalActiveKey, setInternalActiveKey] = useState<string>(activeKeyProp || '2002');
  const [internalShowJobCard, setInternalShowJobCard] = useState<boolean>(Boolean(showJobCardProp));
  const { position, isDragging, dragHandlers, savePosition, resetPosition } = useDraggableCard('experience-detail-card-pos');
  const [taskFilterQuery, setTaskFilterQuery] = useState<string>('');
  const [isStorySpatialExpanded, setIsStorySpatialExpanded] = useState<boolean>(false);

  const isEn = language === 'en';

  const activeKey = activeKeyProp !== undefined ? activeKeyProp : internalActiveKey;
  const showJobCard = showJobCardProp !== undefined ? showJobCardProp : internalShowJobCard;
  const isStoryOverviewMode = !showJobCard;
  const contentKey = activeKey;
  const activeMilestone = EXPERIENCE_MILESTONES[activeKey] || EXPERIENCE_MILESTONES['2013'];

  const setActiveKey = (next: string) => {
    setInternalActiveKey(next);
    onActiveKeyChange?.(next);
  };
  const setShowJobCard = (next: boolean) => {
    setInternalShowJobCard(next);
    onShowJobCardChange?.(next);
  };

  // Tab 5 Kinh nghiệm chỉ có 1 Slide duy nhất (Lịch sử công tác 8 mốc)
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('app:slide-changed', {
        detail: { tabIndex: 5, slide: 0 },
      })
    );
  }, []);

  const [carouselSlideIdx, setCarouselSlideIdx] = useState<number>(0);
  const [isPhotoLightboxOpen, setIsPhotoLightboxOpen] = useState<boolean>(false);

  // Dual-video interactive state for 2026 ("Sẵn sàng Cho thử thách mới") intro-style video card
  const expVideoCardRef = useRef<HTMLDivElement | null>(null);
  const [isExpVideo2Active, setIsExpVideo2Active] = useState<boolean>(false);
  const [isExpVid1Ready, setIsExpVid1Ready] = useState<boolean>(false);
  const [isExpVid2Ready, setIsExpVid2Ready] = useState<boolean>(false);
  const [expVid1Error, setExpVid1Error] = useState<boolean>(false);
  const [isExpVid1Muted, setIsExpVid1Muted] = useState<boolean>(true);
  const [isExpVid2Muted, setIsExpVid2Muted] = useState<boolean>(false);
  const [expVid1PlaySrc, setExpVid1PlaySrc] = useState<string>(() =>
    normalizePlayableMp4Src(activeMilestone.videoCard?.idleUrl)
  );
  const [expVid2PlaySrc, setExpVid2PlaySrc] = useState<string>(() =>
    normalizePlayableMp4Src(activeMilestone.videoCard?.playUrl)
  );
  const expVideo1Ref = useRef<HTMLVideoElement | null>(null);
  const expVideo2Ref = useRef<HTMLVideoElement | null>(null);
  const isExpCardVisibleRef = useRef<boolean>(true);

  useEffect(() => {
    setIsExpVideo2Active(false);
    setIsExpVid1Muted(true);
    setIsExpVid2Muted(false);
    setIsExpVid1Ready(false);
    setIsExpVid2Ready(false);
    setExpVid1Error(false);
    setExpVid1PlaySrc(normalizePlayableMp4Src(activeMilestone.videoCard?.idleUrl));
    setExpVid2PlaySrc(normalizePlayableMp4Src(activeMilestone.videoCard?.playUrl));
    if (expVideo2Ref.current) {
      expVideo2Ref.current.pause();
      try {
        expVideo2Ref.current.currentTime = 0;
      } catch {
        // Ignore seek errors on unmounted/unloaded media
      }
    }
  }, [activeKey, activeMilestone.videoCard?.idleUrl, activeMilestone.videoCard?.playUrl, showJobCard]);

  const retryExpVideo1 = useCallback(() => {
    SoundEngine.playTap();
    const v1 = expVideo1Ref.current;
    setExpVid1Error(false);
    setIsExpVid1Ready(false);
    if (v1 && activeMilestone.videoCard) {
      resetMp4FallbackState(v1);
      const cleanSrc = normalizePlayableMp4Src(activeMilestone.videoCard.idleUrl);
      setExpVid1PlaySrc(cleanSrc);
      v1.src = cleanSrc;
      try {
        v1.load();
      } catch {
        // Ignore
      }
      ensureBgVideoPlaying(v1, {
        muted: isExpVid1Muted,
        autoplay: !isExpVideo2Active,
        loop: true,
      });
    }
  }, [activeMilestone.videoCard, isExpVid1Muted, isExpVideo2Active]);

  const warmUpExpVideo2 = useCallback(() => {
    const v2 = expVideo2Ref.current;
    if (!v2) return;
    if (v2.preload !== 'auto') v2.preload = 'auto';
    if (v2.readyState === 0 && (v2.networkState === 0 || v2.networkState === 3)) {
      try {
        v2.load();
      } catch {
        // Ignore
      }
    }
  }, []);

  const switchToExpVideo2 = () => {
    SoundEngine.playTap();
    setIsExpVideo2Active(true);
    setIsExpVid2Muted(false);
    const v2 = expVideo2Ref.current;
    const v1 = expVideo1Ref.current;
    if (v2) {
      v2.preload = 'auto';
      if (v2.error || v2.networkState === 3) {
        resetMp4FallbackState(v2);
        setIsExpVid2Ready(false);
        if (activeMilestone.videoCard) {
          const cleanSrc = normalizePlayableMp4Src(activeMilestone.videoCard.playUrl);
          setExpVid2PlaySrc(cleanSrc);
          v2.src = cleanSrc;
        }
      } else if (v2.readyState >= 2) {
        setIsExpVid2Ready(true);
      }
      if (v2.readyState >= 2 && v1 && !v1.paused) {
        v1.pause();
      }
      try {
        v2.currentTime = 0;
      } catch {
        // Ignore
      }
      v2.muted = false;
      v2.play().catch(() => {
        v2.muted = true;
        setIsExpVid2Muted(true);
        v2.play().catch(() => {});
      });
    }
  };

  const stopAndReturnToExpVideo1 = () => {
    SoundEngine.playTap();
    setIsExpVideo2Active(false);
    const v2 = expVideo2Ref.current;
    if (v2) {
      v2.pause();
      try {
        v2.currentTime = 0;
      } catch {
        // Ignore seek errors
      }
    }
    const v1 = expVideo1Ref.current;
    if (v1) {
      v1.muted = isExpVid1Muted;
      v1.play().catch(() => {});
    }
  };

  const toggleExpVid1Mute = (e: React.MouseEvent) => {
    e.stopPropagation();
    SoundEngine.playTap();
    const nextMuted = !isExpVid1Muted;
    setIsExpVid1Muted(nextMuted);
    if (expVideo1Ref.current) {
      expVideo1Ref.current.muted = nextMuted;
      if (expVideo1Ref.current.paused) {
        expVideo1Ref.current.play().catch(() => {});
      }
    }
  };

  const toggleExpVid2Mute = (e: React.MouseEvent) => {
    e.stopPropagation();
    SoundEngine.playTap();
    const nextMuted = !isExpVid2Muted;
    setIsExpVid2Muted(nextMuted);
    if (expVideo2Ref.current) {
      expVideo2Ref.current.muted = nextMuted;
      if (expVideo2Ref.current.paused) {
        expVideo2Ref.current.play().catch(() => {});
      }
    }
  };

  useEffect(() => {
    const videoCard = activeMilestone.videoCard;
    if (isExpVid1Ready || expVid1Error || !videoCard) return;
    return startVideoStallWatchdog(expVideo1Ref.current, () => {
      const v1 = expVideo1Ref.current;
      if (!v1 || v1.readyState >= 2) return;
      const recovered = tryRecoverMp4VideoError(v1, videoCard.idleUrl, {
        muted: isExpVid1Muted,
        autoplay: !isExpVideo2Active,
        loop: true,
        onFallbackSrc: (nextSrc) => setExpVid1PlaySrc(nextSrc),
      });
      if (!recovered) setExpVid1Error(true);
    });
  }, [activeMilestone.videoCard, expVid1Error, isExpVid1Muted, isExpVid1Ready, isExpVideo2Active]);

  useEffect(() => {
    return observeVideoVisibility(expVideoCardRef.current, (visible) => {
      isExpCardVisibleRef.current = visible;
      if (!visible || contentKey !== '2026' || !activeMilestone.videoCard) {
        if (expVideo1Ref.current && !expVideo1Ref.current.paused) expVideo1Ref.current.pause();
        if (expVideo2Ref.current && !expVideo2Ref.current.paused) expVideo2Ref.current.pause();
        return;
      }
      if (isExpVideo2Active) {
        const v2 = expVideo2Ref.current;
        if (v2 && v2.paused) {
          v2.muted = isExpVid2Muted;
          v2.play().catch(() => {});
        }
        return;
      }
      const v1 = expVideo1Ref.current;
      if (v1 && v1.paused) {
        ensureBgVideoPlaying(v1, {
          muted: isExpVid1Muted,
          autoplay: true,
          loop: true,
        });
      }
    });
  }, [activeMilestone.videoCard, contentKey, isExpVid1Muted, isExpVid2Muted, isExpVideo2Active]);

  useEffect(() => {
    return () => {
      resetVideoElement(expVideo1Ref.current);
      resetVideoElement(expVideo2Ref.current);
    };
  }, []);

  const prefersReducedMotionHook = useReducedMotion();

  const experienceMainCardRef = useRef<HTMLDivElement | null>(null);
  const milestoneRefs = useRef<Record<string, HTMLElement | null>>({});
  const [morphRect, setMorphRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const [animPhase, setAnimPhase] = useState<'idle' | 'entering' | 'open' | 'closing'>('idle');
  const [isBoardDimmed, setIsBoardDimmed] = useState<boolean>(false);

  const computeTargetBounds = useCallback(() => {
    const hostEl = experienceMainCardRef.current;
    if (!hostEl) return null;
    return {
      top: 0,
      left: 0,
      width: hostEl.clientWidth,
      height: hostEl.clientHeight,
    };
  }, []);

  // Unified 5-state 3D Origami machine: folded -> partial -> unfolding -> expanded -> folding -> folded
  const [foldPhase, setFoldPhase] = useState<OrigamiFoldPhase>(() =>
    Boolean(showJobCardProp) ? 'expanded' : 'folded'
  );
  const [selectedFoldIdx, setSelectedFoldIdx] = useState<number | null>(null);
  const [mobileSlideIdx, setMobileSlideIdx] = useState<number>(0);
  const [origamiTargetIdx, setOrigamiTargetIdx] = useState<number>(0);
  const [isMobileFoldView, setIsMobileFoldView] = useState<boolean>(false);

  const isFoldLocked = foldPhase === 'unfolding' || foldPhase === 'folding';

  const boardRef = useRef<HTMLElement | null>(null);
  const detailCardRef = experienceMainCardRef;
  const unfoldTimerRef = useRef<number | null>(null);
  const foldExitTimerRef = useRef<number | null>(null);
  const foldBackTimerRef = useRef<number | null>(null);

  const clearOrigamiTimers = () => {
    if (unfoldTimerRef.current !== null) {
      window.clearTimeout(unfoldTimerRef.current);
      unfoldTimerRef.current = null;
    }
    if (foldExitTimerRef.current !== null) {
      window.clearTimeout(foldExitTimerRef.current);
      foldExitTimerRef.current = null;
    }
    if (foldBackTimerRef.current !== null) {
      window.clearTimeout(foldBackTimerRef.current);
      foldBackTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearOrigamiTimers();
    };
  }, []);

  // Sync external showJobCard prop if toggled externally
  useEffect(() => {
    if (showJobCard && foldPhase !== 'expanded' && foldPhase !== 'folding') {
      setFoldPhase('expanded');
    } else if (!showJobCard && foldPhase === 'expanded') {
      setFoldPhase('folded');
      setSelectedFoldIdx(null);
    }
  }, [showJobCard, foldPhase]);

  const isReducedMotionActive = () =>
    Boolean(prefersReducedMotionHook) ||
    (typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));

  const handleCloseJobCard = () => {
    if (animPhase === 'closing' || !showJobCard) return;

    SoundEngine.playTap();
    clearOrigamiTimers();
    const reduced = isReducedMotionActive();

    setIsBoardDimmed(false);
    setFoldPhase('folded');
    setSelectedFoldIdx(null);

    if (reduced) {
      setShowJobCard(false);
      setAnimPhase('idle');
      setMorphRect(null);
      return;
    }

    setAnimPhase('closing');
    setShowJobCard(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPhotoLightboxOpen) {
          setIsPhotoLightboxOpen(false);
          return;
        }
        if (showJobCard && foldPhase === 'expanded') {
          handleCloseJobCard();
          return;
        }
        if (!showJobCard && foldPhase === 'partial') {
          SoundEngine.playTap();
          setSelectedFoldIdx(null);
          setFoldPhase('folded');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showJobCard, isPhotoLightboxOpen, foldPhase]);

  const [bannerImgError, setBannerImgError] = useState<boolean>(false);

  useEffect(() => {
    setBannerImgError(false);
    setTaskFilterQuery('');
    if (showJobCard && detailCardRef.current) {
      detailCardRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [activeKey, showJobCard]);

  const handleOpenJobCard = (key: string, idxOverride?: number) => {
    if (isFoldLocked) return;
    clearOrigamiTimers();

    const matchedIdx =
      typeof idxOverride === 'number'
        ? idxOverride
        : roadmapCards.findIndex((c) => c.key === key || (key === '2014' && c.key === '2013'));

    const resolvedIdx = matchedIdx >= 0 ? matchedIdx : 0;
    setSelectedFoldIdx(resolvedIdx);
    setMobileSlideIdx(resolvedIdx);
    setOrigamiTargetIdx(resolvedIdx);
    setActiveKey(key);

    const hostEl = experienceMainCardRef.current;
    const originEl =
      milestoneRefs.current[key] ||
      (typeof document !== 'undefined'
        ? (document.querySelector(`[data-milestone-key="${key}"].active`) as HTMLElement | null) ||
          (document.querySelector(`[data-milestone-key="${key}"]`) as HTMLElement | null) ||
          document.getElementById(`milestone-card-${key}`)
        : null);
    const targetBounds = computeTargetBounds();
    const prefersReducedMotion = isReducedMotionActive();

    if (!prefersReducedMotion && hostEl && originEl) {
      const hostRect = hostEl.getBoundingClientRect();
      const cardRect = originEl.getBoundingClientRect();
      if (cardRect.width > 0 && cardRect.height > 0) {
        setMorphRect({
          top: cardRect.top - hostRect.top,
          left: cardRect.left - hostRect.left,
          width: cardRect.width,
          height: cardRect.height,
        });
      } else {
        setMorphRect(targetBounds || null);
      }
    } else {
      setMorphRect(targetBounds || null);
    }

    setIsBoardDimmed(true);
    setAnimPhase('open');
    setFoldPhase('expanded');
    setShowJobCard(true);
    showToast(`Chi tiết công tác: ${EXPERIENCE_MILESTONES[key]?.company || key}`);
  };

  // Giữ nguyên 100% dữ liệu 8 cột mốc từ website, áp dụng hệ màu & bố cục từ mẫu đính kèm
  const roadmapCards = [
    {
      key: '2002',
      yearBadge: 'Năm 2002',
      companyLine1: 'Công ty',
      companyLine2: 'Viễn thông MobiFone',
      shortName: 'Công ty Viễn thông MobiFone',
      roleSummary: 'Nhân viên CSKH',
      headcountLabel: '12 Nhân sự',
      description: EXPERIENCE_MILESTONES['2002']?.cardDescription || '',
      logo: COMPANY_LOGOS.mobifone,
      productSummary: 'MobiFone Di Động',
      products: [
        { name: 'MobiFone', logo: COMPANY_LOGOS.mobifone },
      ],
      logos: [
        {
          src: COMPANY_LOGOS.mobifone,
          fallback: COMPANY_LOGOS.mobifone,
          alt: 'Logo Mobifone',
        },
      ],
      accentColor: '#06629E',
      darkAccentColor: '#38BDF8',
      blockGradient: 'linear-gradient(to bottom, #0E7EC4, #06629E)',
      colBgGradient: 'linear-gradient(to bottom, #FFFFFF, #F7F9FC)',
      colBgGradientDark: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.84), rgba(23, 33, 52, 0.88))',
      colBgGradientLeather: 'linear-gradient(to bottom, rgba(126, 76, 33, 0.90), rgba(92, 52, 18, 0.94))',
    },
    {
      key: '2007',
      yearBadge: 'Năm 2007',
      companyLine1: 'Công ty',
      companyLine2: 'Viễn Liên V247',
      shortName: 'Công ty Viễn Liên V247',
      roleSummary: 'Giám sát CSKH',
      headcountLabel: '12 Nhân sự',
      description: EXPERIENCE_MILESTONES['2007']?.cardDescription || '',
      logo: COMPANY_LOGOS.v247,
      productSummary: 'Call 247 Quốc Tế',
      products: [
        { name: 'Call 247', logo: COMPANY_LOGOS.v247 },
      ],
      logos: [
        {
          src: COMPANY_LOGOS.v247,
          fallback: COMPANY_LOGOS.v247,
          alt: 'Logo V247',
        },
      ],
      accentColor: '#E37E12',
      darkAccentColor: '#FB923C',
      blockGradient: 'linear-gradient(to bottom, #F99B2A, #E37E12)',
      colBgGradient: 'linear-gradient(to bottom, #F9FBFD, #F0F4F8)',
      colBgGradientDark: 'linear-gradient(to bottom, rgba(20, 29, 48, 0.86), rgba(30, 41, 59, 0.90))',
      colBgGradientLeather: 'linear-gradient(to bottom, rgba(112, 65, 27, 0.92), rgba(78, 43, 14, 0.96))',
    },
    {
      key: '2011',
      yearBadge: 'Năm 2011',
      companyLine1: 'Công ty CP',
      companyLine2: 'Băng thông Rộng LBC',
      shortName: 'Công ty CP Băng thông Rộng LBC',
      roleSummary: 'Trưởng phòng (Quy mô nhỏ)',
      headcountLabel: '12 Nhân sự',
      description: EXPERIENCE_MILESTONES['2011']?.cardDescription || '',
      logo: COMPANY_LOGOS.lbc,
      productSummary: 'Truyền hình Cáp HTVC',
      products: [
        { name: 'HTVC', logo: COMPANY_LOGOS.htvc },
      ],
      logos: [
        {
          src: COMPANY_LOGOS.lbc,
          fallback: COMPANY_LOGOS.lbc,
          alt: 'Logo LBC',
        },
        {
          src: COMPANY_LOGOS.htvc,
          fallback: COMPANY_LOGOS.htvc,
          alt: 'Logo HTVC',
        },
      ],
      accentColor: '#0D9488',
      darkAccentColor: '#2DD4BF',
      blockGradient: 'linear-gradient(to bottom, #0D9488, #0F766E)',
      colBgGradient: 'linear-gradient(to bottom, #F3F6FA, #E8EEF4)',
      colBgGradientDark: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.84), rgba(23, 33, 52, 0.88))',
      colBgGradientLeather: 'linear-gradient(to bottom, rgba(126, 76, 33, 0.90), rgba(92, 52, 18, 0.94))',
    },
    {
      key: '2013',
      yearBadge: 'Năm 2013',
      companyLine1: 'Công ty cổ phần',
      companyLine2: 'Vietnam eSport',
      shortName: 'Công ty cổ phần Vietnam eSport',
      roleSummary: 'Trưởng phòng cấp cao',
      headcountLabel: '129–130 Nhân sự',
      description: EXPERIENCE_MILESTONES['2013']?.cardDescription || '',
      logo: COMPANY_LOGOS.ved,
      productSummary: 'Shopee · Garena · AirPay · GCafe',
      products: [
        { name: 'VED', logo: COMPANY_LOGOS.ved },
        { name: 'Garena', logo: COMPANY_LOGOS.garena },
        { name: 'GCafe', logo: COMPANY_LOGOS.gcafe },
        { name: 'ShopeePay', logo: COMPANY_LOGOS.shopeepay },
        { name: 'Shopee', logo: COMPANY_LOGOS.shopee },
      ],
      logos: [
        {
          src: COMPANY_LOGOS.ved,
          fallback: COMPANY_LOGOS.ved,
          alt: 'Logo VED',
        },
        {
          src: COMPANY_LOGOS.garena,
          fallback: COMPANY_LOGOS.garena,
          alt: 'Logo Garena',
        },
        {
          src: COMPANY_LOGOS.gcafe,
          fallback: COMPANY_LOGOS.gcafe,
          alt: 'Logo GCafe',
        },
        {
          src: COMPANY_LOGOS.shopeepay,
          fallback: COMPANY_LOGOS.shopeepay,
          alt: 'Logo AirPay ShopeePay',
        },
        {
          src: COMPANY_LOGOS.shopee,
          fallback: COMPANY_LOGOS.shopee,
          alt: 'Logo Shopee',
        },
      ],
      accentColor: '#475569',
      darkAccentColor: '#CBD5E1',
      blockGradient: 'linear-gradient(to bottom, #64748B, #475569)',
      colBgGradient: 'linear-gradient(to bottom, #EDF1F7, #E1E8F0)',
      colBgGradientDark: 'linear-gradient(to bottom, rgba(20, 29, 48, 0.86), rgba(30, 41, 59, 0.90))',
      colBgGradientLeather: 'linear-gradient(to bottom, rgba(112, 65, 27, 0.92), rgba(78, 43, 14, 0.96))',
    },
    {
      key: '2016',
      yearBadge: 'Năm 2016',
      companyLine1: 'Công ty BNNT',
      companyLine2: 'Prudential VN',
      shortName: 'Công ty BNNT Prudential VN',
      roleSummary: 'Trưởng Phòng CallCenter',
      headcountLabel: '12 NS + 40 Tư vấn',
      description: EXPERIENCE_MILESTONES['2016']?.cardDescription || '',
      logo: COMPANY_LOGOS.prudential,
      productSummary: 'Bảo hiểm PruLife',
      products: [
        { name: 'Prudential', logo: COMPANY_LOGOS.prudential },
      ],
      logos: [
        {
          src: COMPANY_LOGOS.prudential,
          fallback: COMPANY_LOGOS.prudential,
          alt: 'Logo Prudential Vietnam',
        },
      ],
      accentColor: '#DC2626',
      darkAccentColor: '#F87171',
      blockGradient: 'linear-gradient(to bottom, #EF4444, #DC2626)',
      colBgGradient: 'linear-gradient(to bottom, #E7ECF3, #DAE2EC)',
      colBgGradientDark: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.84), rgba(23, 33, 52, 0.88))',
      colBgGradientLeather: 'linear-gradient(to bottom, rgba(126, 76, 33, 0.90), rgba(92, 52, 18, 0.94))',
    },
    {
      key: '2018',
      yearBadge: 'Năm 2018',
      companyLine1: 'Công ty cổ phần',
      companyLine2: 'Dịch vụ Mservice',
      shortName: 'Công ty cổ phần Dịch vụ Mservice',
      roleSummary: 'Trưởng phòng cấp cao',
      headcountLabel: '60+ NS & BPO',
      description: EXPERIENCE_MILESTONES['2018']?.cardDescription || '',
      logo: COMPANY_LOGOS.momo,
      productSummary: 'Siêu ứng dụng Ví MoMo',
      products: [
        { name: 'Ví MoMo', logo: COMPANY_LOGOS.momo },
      ],
      logos: [
        {
          src: COMPANY_LOGOS.momo,
          fallback: COMPANY_LOGOS.momo,
          alt: 'Logo MoMo',
        },
      ],
      accentColor: '#D1007A',
      darkAccentColor: '#F472B6',
      blockGradient: 'linear-gradient(to bottom, #F50893, #D1007A)',
      colBgGradient: 'linear-gradient(to bottom, #E0E7EF, #D3DCE7)',
      colBgGradientDark: 'linear-gradient(to bottom, rgba(20, 29, 48, 0.86), rgba(30, 41, 59, 0.90))',
      colBgGradientLeather: 'linear-gradient(to bottom, rgba(112, 65, 27, 0.92), rgba(78, 43, 14, 0.96))',
    },
    {
      key: '2023',
      yearBadge: 'Năm 2023',
      companyLine1: 'Công ty cổ phần',
      companyLine2: 'Công nghệ Finviet',
      shortName: 'Công ty cổ phần Công nghệ Finviet',
      roleSummary: 'Trưởng Phòng CSKH',
      headcountLabel: '17 Nhân sự',
      description: EXPERIENCE_MILESTONES['2023']?.cardDescription || '',
      logo: COMPANY_LOGOS.finviet,
      productSummary: 'Chợ Số Finviet',
      products: [
        { name: 'Finviet', logo: COMPANY_LOGOS.finviet },
      ],
      logos: [
        {
          src: COMPANY_LOGOS.finviet,
          fallback: COMPANY_LOGOS.finviet,
          alt: 'Logo Finviet',
        },
      ],
      accentColor: '#C29300',
      darkAccentColor: '#FACC15',
      blockGradient: 'linear-gradient(to bottom, #FAD022, #E6B509)',
      colBgGradient: 'linear-gradient(to bottom, #DAE1EB, #CCD6E2)',
      colBgGradientDark: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.84), rgba(23, 33, 52, 0.88))',
      colBgGradientLeather: 'linear-gradient(to bottom, rgba(126, 76, 33, 0.90), rgba(92, 52, 18, 0.94))',
    },
    {
      key: '2026',
      yearBadge: 'Năm 2026+',
      companyLine1: 'Sẵn sàng',
      companyLine2: 'Cho thử thách mới',
      shortName: 'Sẵn sàng Cho thử thách mới',
      roleSummary: 'Trưởng phòng / GĐ CX',
      headcountLabel: '100–150+ Nhân sự',
      description: EXPERIENCE_MILESTONES['2026']?.cardDescription || '',
      logo: COMPANY_LOGOS.powerservice,
      productSummary: 'Power Service • CS Strategy',
      products: [
        { name: 'Power Service', logo: COMPANY_LOGOS.powerservice },
      ],
      logos: [
        {
          src: COMPANY_LOGOS.powerservice,
          fallback: COMPANY_LOGOS.powerservice,
          alt: 'Logo Power Service',
        },
      ],
      accentColor: '#0A74B8',
      darkAccentColor: '#60A5FA',
      blockGradient: 'linear-gradient(to bottom, #0E7EC4, #06629E)',
      colBgGradient: 'linear-gradient(to bottom, #D4DCE7, #C5D0DD)',
      colBgGradientDark: 'linear-gradient(to bottom, rgba(20, 29, 48, 0.86), rgba(30, 41, 59, 0.90))',
      colBgGradientLeather: 'linear-gradient(to bottom, rgba(112, 65, 27, 0.92), rgba(78, 43, 14, 0.96))',
    },
  ];

  // Tự động phát hiện chế độ Mobile (< 768px) để giữ trải nghiệm đọc rõ nét
  useEffect(() => {
    const updateFoldMode = () => {
      const boardWidth = boardRef.current?.clientWidth || window.innerWidth;
      setIsMobileFoldView(boardWidth < 768);
    };
    updateFoldMode();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && boardRef.current) {
      ro = new ResizeObserver(updateFoldMode);
      ro.observe(boardRef.current);
    }
    window.addEventListener('resize', updateFoldMode);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateFoldMode);
    };
  }, [showJobCard]);

  // Chromatic Folds: Keep --fold-angle at 0deg so paper pleats stand straight vertically facing directly outward
  useEffect(() => {
    if (showJobCard || isMobileFoldView) return;
    const container = boardRef.current?.querySelector('#experience-chromatic-folds');
    if (!container) return;
    const swatches = Array.from(container.querySelectorAll<HTMLElement>('.exp-fold-swatch'));
    swatches.forEach((swatch) => {
      swatch.style.setProperty('--fold-angle', '0deg');
    });
  }, [showJobCard, isMobileFoldView, roadmapCards.length]);

  const getMilestoneDerivedServices = (
    milestone: (typeof EXPERIENCE_MILESTONES)[string],
    matchedRoadmapCard?: (typeof roadmapCards)[number]
  ) => {
    const rawProductNames =
      milestone.products && milestone.products.length > 0
        ? milestone.products.map((p) => p.alt.replace(/^Logo\s+/i, '').trim() || milestone.company)
        : matchedRoadmapCard?.products && matchedRoadmapCard.products.length > 0
          ? matchedRoadmapCard.products.map((p) => p.name)
          : [milestone.company];

    const derived = new Set<string>();
    rawProductNames.forEach((name) => {
      const combined = `${name} ${milestone.tag || ''}`.toLowerCase();
      if (combined.includes('mobifone') || combined.includes('v247') || combined.includes('htvc') || combined.includes('lbc')) {
        derived.add('Dịch vụ Viễn thông');
      }
      if (combined.includes('garena') || combined.includes('ved') || combined.includes('gcafe')) {
        derived.add('Thể thao Điện tử');
      }
      if (combined.includes('shopeepay') || combined.includes('airpay') || combined.includes('momo')) {
        derived.add('Thanh toán Ví Điện tử');
      } else if (combined.includes('shopee')) {
        derived.add('Thương mại Điện tử');
      }
      if (combined.includes('prudential')) {
        derived.add('Tài chính & Bảo hiểm');
      }
      if (combined.includes('finviet')) {
        derived.add('Thanh toán Ví Điện tử');
        derived.add('Thương mại Điện tử');
        derived.add('Tài chính & Bảo hiểm');
      }
      if (combined.includes('power') || combined.includes('powerservice')) {
        derived.add('Xây dựng Hệ thống');
      }
    });
    if (derived.size === 0 && milestone.tag) {
      derived.add(milestone.tag);
    }
    return Array.from(derived);
  };

  const expSubcardLayout = useSubcardLayout<ExpSubcardKey>({
    storageKey: `hungthai_exp_subcards_order_v1_${activeKey}`,
    defaultOrder: EXP_SUBCARD_DEFAULT_ORDER,
  });
  const useExpOrderedFlow = expSubcardLayout.isCustomLayout || expSubcardLayout.isReorderMode;

  const getExpCardStyle = (key: ExpSubcardKey, defaultCol?: string, defaultRow?: string): React.CSSProperties => {
    const style: Record<string, string | number> = {};
    if (useExpOrderedFlow) {
      style.order = expSubcardLayout.order.indexOf(key);
      if (defaultCol && defaultCol.includes('span')) {
        style['--col'] = defaultCol.replace(/^\d+\s*\/\s*/, '');
      }
      if (defaultRow && defaultRow.includes('span')) {
        style['--row'] = defaultRow.replace(/^\d+\s*\/\s*/, '');
      }
    } else {
      if (defaultCol) style['--col'] = defaultCol;
      if (defaultRow) style['--row'] = defaultRow;
    }
    return style as React.CSSProperties;
  };

  const renderExpDragHandle = (key: ExpSubcardKey) => {
    if (!expSubcardLayout.isReorderMode) return null;
    const idx = expSubcardLayout.order.indexOf(key);
    return (
      <SubcardDragHandle
        isEn={isEn}
        index={idx}
        total={expSubcardLayout.order.length}
        onMovePrev={() => expSubcardLayout.shiftItem(key, -1)}
        onMoveNext={() => expSubcardLayout.shiftItem(key, 1)}
      />
    );
  };

  return (
    <div
      id="experience-page-container"
      data-no-wheel-horizontal="true"
      data-element-name="Trang Hành trình sự nghiệp"
      data-element-type="container"
      data-element-page="experience"
      data-element-parent="global-content-viewport"
      className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-start p-0 gap-[15px] overflow-hidden select-none text-[var(--text-primary)] font-play text-left rounded-none box-border"
    >
      <div
        id="experience-cards-track"
        data-element-name="Track căn giữa Hành trình sự nghiệp"
        data-element-type="container"
        data-element-page="experience"
        data-element-parent="experience-page-container"
        className="page-cards-track"
      >
        <div
          ref={experienceMainCardRef}
          id="experience-main-card"
          data-main-card="true"
          data-shell-surface="main"
          data-floating-surface="main"
          data-card-level="1"
          data-card-type="hero"
          data-card-surface="glass"
          data-card-elevation="floating"
          data-card-interaction="static"
          data-detail-open={showJobCard ? 'true' : 'false'}
          data-story-overview={isStoryOverviewMode ? 'true' : 'false'}
          data-element-name="Thẻ chính Trang Hành trình sự nghiệp"
          data-element-type="card"
          data-element-page="experience"
          data-element-parent="experience-cards-track"
          className={cn(
            'page-main-card floating-glass-surface floating-surface--main relative flex flex-col items-stretch justify-start select-none text-[var(--text-primary)] glass-scrollbar font-play text-left box-border rounded-[var(--radius-global,var(--radius-main,14px))] w-full h-full',
            isStoryOverviewMode ? 'overflow-hidden p-0 gap-0' : 'overflow-y-auto overflow-x-hidden p-[15px] gap-[15px]'
          )}
          style={{
            padding: isStoryOverviewMode ? '0px' : '15px',
            borderRadius: 'var(--radius-global, var(--radius-primary-surface, var(--radius-main, 14px)))',
            gap: isStoryOverviewMode ? '0px' : '15px',
          }}
        >
      {/* 3D ORIGAMI MULTI-PANEL STAGE (UNFOLDING / FOLDING BACK SEQUENCE) */}
      {(foldPhase === 'unfolding' || (foldPhase === 'folding' && !showJobCard)) && (() => {
        const stageCard = roadmapCards[origamiTargetIdx] || roadmapCards[0];
        const stageMilestone = EXPERIENCE_MILESTONES[stageCard.key];
        return (
          <OrigamiUnfoldStage
            key={`origami-stage-${foldPhase}-${stageCard.key}`}
            mode={foldPhase === 'unfolding' ? 'unfolding' : 'folding'}
            milestone={{
              key: stageCard.key,
              yearBadge: stageCard.yearBadge,
              shortName: stageCard.shortName,
              roleSummary: stageCard.roleSummary,
              tenure: stageMilestone?.tenure,
              logo: stageCard.logo,
              accentColor: stageCard.accentColor,
              blockGradient: stageCard.blockGradient,
            }}
            slotIndex={origamiTargetIdx}
            totalSlots={roadmapCards.length}
            compact={isMobileFoldView}
            isDarkSurface={isDarkSurface}
            isBrownLeather={isBrownLeather}
            isDarkLeather={isDarkLeather}
            isWalnutWood={isWalnutWood}
          />
        );
      })()}

      {/* KHUNG BANNER + TIMELINE SLIDER CARD — lùi mượt theo cơ chế Expand Card khi mở chi tiết */}
      <div
        aria-hidden={showJobCard}
        className={cn(
          'w-full h-full flex-1 min-h-0 flex flex-col transition-all duration-500 opacity-100 scale-100',
          isStoryOverviewMode ? 'gap-0 rounded-[inherit]' : 'gap-[15px]',
          showJobCard ? 'absolute inset-[15px] pointer-events-none z-0' : 'relative z-10'
        )}
      >
        <motion.div
          data-expand-motion="true"
          className={cn(
            'w-full h-full flex-1 min-h-0 flex flex-col',
            isStoryOverviewMode ? 'gap-0 rounded-[inherit]' : 'gap-[15px]'
          )}
          animate={
            isBoardDimmed || showJobCard
              ? {
                  opacity: 0,
                  scale: isReducedMotionActive() ? 1 : 0.94,
                  y: isReducedMotionActive() ? 0 : -24,
                }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={getCardSettleTransition(isReducedMotionActive())}
        >
          {/* VÙNG HIỂN THỊ HÀNH TRÌNH SỰ NGHIỆP (THẺ STORY 360°) */}
          <div className="relative w-full flex-1 flex flex-col min-h-0 h-full rounded-[inherit]">
            <div className="relative w-full flex-1 min-h-0 flex flex-col">
            <ExperienceStoryGalleryView
              roadmapCards={roadmapCards.map((card) => {
                const milestone = EXPERIENCE_MILESTONES[card.key];
                return {
                  ...card,
                  period: milestone?.period,
                  tenure: milestone?.tenure,
                  roleTitle: milestone?.roleTitle || card.roleSummary,
                  bannerUrl: milestone?.bannerUrl || card.logo,
                  memoryImg: milestone?.memoryImg,
                  cardYearLabel: milestone?.cardYearLabel,
                  tag: milestone?.tag,
                  location: milestone?.location,
                  industry: milestone?.industry,
                  highlightText: milestone?.highlightText,
                  kpis: milestone?.kpis,
                };
              })}
              activeKey={activeKey}
              onActiveKeyChange={setActiveKey}
              onSelectMilestone={(key, idx) => {
                handleOpenJobCard(key, idx);
              }}
              isExpandedExternal={isStorySpatialExpanded}
              onExpandedChange={setIsStorySpatialExpanded}
              isEn={isEn}
              isDarkSurface={isDarkSurface}
              isWalnutWood={isWalnutWood}
              isDarkLeather={isDarkLeather}
              isBrownLeather={isBrownLeather}
            />
            </div>
          </div>
        </motion.div>
      </div>

      {/* =====================================================================
          5. THẺ CHI TIẾT CỘT MỐC ĐANG CHỌN (BENTO GRID + EXPAND CARD SPRING)
          ===================================================================== */}
      <AnimatePresence
        onExitComplete={() => {
          setAnimPhase('idle');
          setMorphRect(null);
        }}
      >
      {showJobCard && (() => {
        const reducedMotion = isReducedMotionActive();
        const hostEl = experienceMainCardRef.current;
        const hostW = hostEl?.clientWidth || 960;
        const originScale = morphRect
          ? Math.max(0.76, Math.min(0.94, morphRect.width / Math.max(1, hostW)))
          : 0.92;
        const contentKey =
          activeKey === '2014' ||
          activeKey === '2015' ||
          activeKey.startsWith('2013') ||
          activeKey === '2014-airpay'
            ? '2013'
            : activeKey;
        const customContent = MILESTONE_CUSTOM_CONTENT[contentKey] || MILESTONE_CUSTOM_CONTENT['2013'];

        const isCompanyLogoAsset = (url?: string, milestoneLogo?: string) => {
          if (!url) return false;
          if (milestoneLogo && url === milestoneLogo) return true;
          return /logo_|_logo|\/logo\//i.test(url);
        };
        const basePhotos = (activeMilestone.photos || []).filter(
          (p) => !isCompanyLogoAsset(p.src, activeMilestone.logo)
        );
        const safeMemoryImg =
          activeMilestone.memoryImg && !isCompanyLogoAsset(activeMilestone.memoryImg, activeMilestone.logo)
            ? activeMilestone.memoryImg
            : '';
        const primaryMemoryPhoto = safeMemoryImg
          ? [
              {
                src: safeMemoryImg,
                title: activeMilestone.company,
                desc: `${activeMilestone.roleTitle} (${activeMilestone.period})`,
              },
            ]
          : [];
        const photosList = [...primaryMemoryPhoto, ...basePhotos.filter((p) => p.src !== safeMemoryImg)];

        // Danh sách Công việc lấy trực tiếp từ activeMilestone.tasks
        const tasksList =
          activeMilestone.tasks && activeMilestone.tasks.length > 0
            ? activeMilestone.tasks
            : [
                'Quản lý và điều hành toàn diện hoạt động phòng CSKH',
                'Thiết lập chỉ số KPI/SLA và cơ chế giám sát chất lượng',
                'Tối ưu hóa quy trình tiếp nhận và xử lý khiếu nại',
              ];

        // Danh sách Dự án lấy từ activeMilestone.projects, ánh xạ đồng bộ tiêu đề & mã số theo PROJECTS_DATA
        const projectsList = (
          activeMilestone.projects && activeMilestone.projects.length > 0
            ? activeMilestone.projects
            : [
                '1. Chuẩn hóa quy trình vận hành CSKH',
                '2. Ứng dụng giải pháp số hóa dịch vụ',
              ]
        ).map((rawProject, idx) => {
          const trimmed = rawProject.trim();
          const codeMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*[·.\-–]\s*(.+)$/);
          const rawCode = codeMatch ? codeMatch[1] : `${idx + 1}`;
          const rawTitle = codeMatch ? codeMatch[2].trim() : trimmed;
          const lowerRaw = trimmed.toLowerCase();

          let matchedProj = undefined as (typeof PROJECTS_DATA)[number] | undefined;
          if (codeMatch && rawCode.includes('.')) {
            if (lowerRaw.includes('bpo')) {
              matchedProj = PROJECTS_DATA.find((p) => p.id === 'p2_5');
            } else {
              const expectedId = `p${rawCode.replace('.', '_')}`;
              matchedProj = PROJECTS_DATA.find((p) => p.id === expectedId);
            }
          } else if (lowerRaw.includes('copilot')) {
            matchedProj = PROJECTS_DATA.find((p) => p.id === 'p5_6');
          } else if (lowerRaw.includes('auto-qa') || lowerRaw.includes('speech-to-text')) {
            matchedProj = PROJECTS_DATA.find((p) => p.id === 'p4_4');
          } else if (lowerRaw.includes('contact center')) {
            matchedProj = PROJECTS_DATA.find((p) => p.id === 'p2_2');
          }

          const displayCode = matchedProj ? matchedProj.code : rawCode;
          const displayTitle = matchedProj
            ? matchedProj.title.replace(/^[\d.]+\s*·\s*/, '').trim()
            : rawTitle;

          return {
            code: displayCode,
            title: displayTitle,
            rawTitle: matchedProj ? matchedProj.title : trimmed,
            projectId: matchedProj?.id,
          };
        });

        // Danh sách Cam kết lấy trực tiếp từ activeMilestone.commitments
        const commitmentsList =
          activeMilestone.commitments && activeMilestone.commitments.length > 0
            ? activeMilestone.commitments
            : customContent.commitments.map((c) => `${c.title}: ${c.desc}`);

        // Danh sách Kết quả đạt được lấy trực tiếp từ activeMilestone.kpis
        const kpisList = Array.isArray(activeMilestone.kpis) ? activeMilestone.kpis : [];

        const introBlocks: Array<{ title: string; desc: string }> =
          Array.isArray(activeMilestone.intro) && activeMilestone.intro.length > 0
            ? activeMilestone.intro.map((item: { title: string; desc: string }) => ({
                title: item.title,
                desc: item.desc,
              }))
            : (activeMilestone.paragraphs || []).map((para: string, idx: number) => {
                const colonIdx = para.indexOf(':');
                if (colonIdx > 0 && colonIdx < 45) {
                  return {
                    title: `${idx + 1}. ${para.slice(0, colonIdx).trim()}`,
                    desc: para.slice(colonIdx + 1).trim(),
                  };
                }
                return {
                  title: `Trọng tâm ${idx + 1}`,
                  desc: para,
                };
              });

        const philosophyText =
          activeMilestone.philosophy ||
          'Khách hàng là trung tâm — Kiến tạo giá trị dịch vụ bền vững và chuẩn hóa vận hành xuất sắc.';

        const currentRoadmapCard = roadmapCards.find(
          (c) => c.key === activeMilestone.key || c.key === activeKey
        );
        const derivedServicesList = getMilestoneDerivedServices(
          activeMilestone,
          currentRoadmapCard
        );

        const introPillarColors = [
          'text-amber-300',
          'text-cyan-300',
          'text-rose-300',
          'text-emerald-300',
        ];

        const matchedRoadmapCard = roadmapCards.find((r) => r.key === activeKey);
        const inlineLogos = matchedRoadmapCard?.logos?.length
          ? matchedRoadmapCard.logos
          : [
              {
                src: activeMilestone.logo,
                fallback: activeMilestone.logo,
                alt: activeMilestone.company,
              },
            ];
        const companyFullName = `${activeMilestone.company}${
          activeMilestone.subCompanies ? ` ${activeMilestone.subCompanies}` : ''
        }`;

        const navigateToServices = () => {
          SoundEngine.playTap();
          if (onNavigateTab) onNavigateTab(4);
          else window.dispatchEvent(new CustomEvent('app:set-slide', { detail: { tabIndex: 4, slide: 0 } }));
        };

        const navigateToProjects = (projectId?: string) => {
          SoundEngine.playTap();
          if (onOpenProjectFromJob) {
            onOpenProjectFromJob(projectId);
          } else if (onNavigateTab) {
            onNavigateTab(7);
          } else {
            window.dispatchEvent(new CustomEvent('app:set-slide', { detail: { tabIndex: 7, slide: 0 } }));
          }
        };

        // Hệ sinh thái thương hiệu kết hợp từ dữ liệu sản phẩm/thương hiệu của cột mốc
        const brandEcosystemList: string[] = (() => {
          if (contentKey === '2013') {
            return ['Garena', 'GCafe', 'Shopee', 'AirPay', 'Liên Quân Mobile', 'LMHT'];
          }
          const rawProductNames = (activeMilestone.products || [])
            .map((p) => p.alt.replace(/^Logo\s+/i, '').trim())
            .filter(Boolean);
          const roadmapProductNames = (currentRoadmapCard?.products || [])
            .map((p) => p.name.trim())
            .filter(Boolean);
          const merged = Array.from(
            new Set([...rawProductNames, ...roadmapProductNames, ...derivedServicesList])
          );
          return merged.length > 0 ? merged : [activeMilestone.subCompanies || activeMilestone.company];
        })();

        // Lọc danh sách công việc theo ô tìm kiếm
        const filteredTasksWithIndex = tasksList
          .map((rawTask, idx) => {
            const stripped = rawTask.replace(/^\d+\.\s*/, '').trim();
            const capitalized = stripped.charAt(0).toUpperCase() + stripped.slice(1);
            return {
              number: idx + 1,
              text: `${idx + 1}. ${capitalized}`,
            };
          })
          .filter((item) =>
            !taskFilterQuery.trim()
              ? true
              : item.text.toLowerCase().includes(taskFilterQuery.trim().toLowerCase())
          );

        const kpiCardStyles = [
          {
            valueClass: 'text-emerald-300',
            badgeClass: 'bg-emerald-500/20 text-emerald-300',
          },
          {
            valueClass: 'text-amber-300',
            badgeClass: 'bg-amber-500/20 text-amber-200',
          },
          {
            valueClass: 'text-rose-300',
            badgeClass: 'bg-rose-500/20 text-rose-200',
          },
          {
            valueClass: 'text-cyan-300',
            badgeClass: 'bg-cyan-500/20 text-cyan-200',
          },
        ];

        const getKpiBadgeLabel = (kpiLabel: string, idx: number): string => {
          if (contentKey === '2013') {
            if (idx === 0) return 'Hoàn thành';
            if (idx === 1) return '50.000 ticket/ngày';
            if (idx === 2) return 'Mức độ hài lòng cao';
            if (idx === 3) return 'CS Academy';
          }
          const lower = kpiLabel.toLowerCase();
          if (lower.includes('sop') || lower.includes('quy trình') || lower.includes('hoàn thành')) {
            return 'Hoàn thành';
          }
          if (lower.includes('sla') || lower.includes('tốc độ') || lower.includes('phản hồi')) {
            return 'Đạt chuẩn SLA';
          }
          if (lower.includes('csat') || lower.includes('hài lòng') || lower.includes('nps')) {
            return 'Mức độ hài lòng cao';
          }
          if (lower.includes('đào tạo') || lower.includes('onboarding') || lower.includes('chứng nhận')) {
            return 'Đào tạo nội bộ';
          }
          return 'Hiệu quả cao';
        };

        const getCommitmentMeta = (cmtText: string, cIdx: number) => {
          const colonIdx = cmtText.indexOf(':');
          if (colonIdx > 0 && colonIdx < 40) {
            return {
              heading: cmtText.slice(0, colonIdx).trim(),
              body: cmtText.slice(colonIdx + 1).trim(),
            };
          }
          const lower = cmtText.toLowerCase();
          let suffix = 'Chất lượng dịch vụ';
          if (lower.includes('tốc độ') || lower.includes('phản hồi') || lower.includes('sla')) {
            suffix = 'Tốc độ phản hồi';
          } else if (lower.includes('bảo mật') || lower.includes('an toàn') || lower.includes('rủi ro')) {
            suffix = 'Bảo mật';
          } else if (lower.includes('quy trình') || lower.includes('chuẩn mực')) {
            suffix = 'Chuẩn mực nghiệp vụ';
          } else if (lower.includes('giữ chân') || lower.includes('retention') || lower.includes('gắn kết')) {
            suffix = 'Gắn kết khách hàng';
          }
          return {
            heading: `Tiêu chuẩn ${cIdx + 1} – ${suffix}`,
            body: cmtText,
          };
        };

        const heroDisplayLogo = inlineLogos[0] || {
          src: activeMilestone.logo,
          fallback: activeMilestone.logo,
          alt: `Logo ${companyFullName}`,
        };

        const shortBrandBadge =
          contentKey === '2013'
            ? 'Garena'
            : activeMilestone.subCompanies || activeMilestone.tag || activeMilestone.company;

        const operationBadgeLabel =
          contentKey === '2013'
            ? 'Vietnam eSport'
            : activeMilestone.subCompanies || activeMilestone.company;

        const operationImageSrc =
          (!bannerImgError && activeMilestone.bannerUrl) ||
          photosList[0]?.src ||
          activeMilestone.memoryImg ||
          activeMilestone.logo;

        const operationCaptionText =
          contentKey === '2013'
            ? 'Vận hành 130 nhân sự • 50.000 ticket/ngày • Garena & TMĐT'
            : `Vận hành ${activeMilestone.headcount} nhân sự • ${activeMilestone.roleTitle} • ${activeMilestone.tag}`;

        const currentMilestoneIdx = Math.max(
          0,
          roadmapCards.findIndex((c) => c.key === activeKey || (activeKey === '2014' && c.key === '2013'))
        );

        const handleStepMilestone = (delta: -1 | 1) => {
          if (roadmapCards.length <= 1) return;
          SoundEngine.playTap();
          const nextIdx = (currentMilestoneIdx + delta + roadmapCards.length) % roadmapCards.length;
          const nextCard = roadmapCards[nextIdx];
          if (!nextCard) return;
          setSelectedFoldIdx(nextIdx);
          setMobileSlideIdx(nextIdx);
          setActiveKey(nextCard.key);
        };

        return (
          <motion.div
            key={`experience-job-detail-${activeKey}`}
            id="experience-bento-grid"
            data-expand-motion="true"
            data-layout-mode="bento-detail-card"
            data-card-layout="bento-detail-card"
            initial={reducedMotion ? false : { opacity: 0, y: 10, scale: originScale }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, transition: { duration: 0.12 } }}
            transition={getExpandDetailRevealTransition(reducedMotion, false)}
            className="bento-card exp-bento-detail-shell rounded-xl p-3 sm:p-4 relative overflow-hidden md:col-span-3 bg-gradient-to-br from-slate-950 via-indigo-950/90 to-rose-950/90 border border-white/15 flex flex-col justify-start gap-3.5 sm:gap-4 w-full min-w-0 z-20"
          >
              {/* 0. HERO BENTO HEADER BAR ĐỊNH DANH DOANH NGHIỆP & ĐIỀU HƯỚNG CỘT MỐC */}
              <div
                id="experience-company-name-card"
                className="exp-bento-card exp-section-card exp-section-card--hero exp-bento-header-row relative z-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-slate-900/80 via-indigo-950/70 to-slate-900/80 border border-white/15"
              >
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
                  <img
                    src={heroDisplayLogo.src}
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (heroDisplayLogo.fallback && target.src !== heroDisplayLogo.fallback) {
                        target.src = heroDisplayLogo.fallback;
                      }
                    }}
                    alt={heroDisplayLogo.alt || `Logo ${companyFullName}`}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-contain bg-transparent p-0 border-0 ring-0 shadow-none shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-rose-200 mb-1">
                      <span>{activeMilestone.period}</span>
                      <span aria-hidden="true" className="opacity-50">·</span>
                      <span className="text-amber-300">{activeMilestone.tenure}</span>
                      <span aria-hidden="true" className="opacity-50">·</span>
                      <span>{shortBrandBadge}</span>
                    </div>
                    <h3 className="text-xl sm:text-3xl font-bold text-white leading-tight break-words text-balance m-0">
                      {companyFullName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-300 mt-1.5">
                      <span className="font-semibold text-amber-200">{activeMilestone.roleTitle}</span>
                      <span aria-hidden="true" className="opacity-50">·</span>
                      <span className="tabular-nums">{activeMilestone.headcount} {isEn ? 'staff' : 'nhân sự'}</span>
                      <span aria-hidden="true" className="opacity-50">·</span>
                      <span>{activeMilestone.tag}</span>
                      {activeMilestone.location && (
                        <>
                          <span aria-hidden="true" className="opacity-50">·</span>
                          <span className="text-emerald-300 font-medium">{activeMilestone.location}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 ml-auto">
                  <SubcardReorderToolbar
                    isEn={isEn}
                    isReorderMode={expSubcardLayout.isReorderMode}
                    isDirty={expSubcardLayout.isDirty}
                    isCustomLayout={expSubcardLayout.isCustomLayout}
                    saveNotice={expSubcardLayout.saveNotice}
                    onStartReorder={() => expSubcardLayout.setIsReorderMode(true)}
                    onSave={() => {
                      expSubcardLayout.saveLayout(
                        isEn ? 'Saved job layout!' : 'Đã lưu bố cục sub-card!'
                      );
                      showToast(
                        isEn
                          ? 'Saved job detail subcard positions.'
                          : 'Đã lưu vị trí các sub-card chi tiết công việc.'
                      );
                    }}
                    onCancel={expSubcardLayout.cancelReorder}
                    onReset={() => {
                      expSubcardLayout.resetLayout(
                        isEn ? 'Restored default' : 'Đã đặt lại mặc định'
                      );
                    }}
                  />
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/25 border border-white/10">
                    <button
                      type="button"
                      onClick={() => handleStepMilestone(-1)}
                      aria-label={isEn ? 'Previous milestone' : 'Cột mốc trước'}
                      title={isEn ? 'Previous milestone' : 'Cột mốc trước'}
                      className="ums-surface-btn w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <WebIcon name="chevron-left" className="w-4 h-4" />
                    </button>
                    <span className="px-2 text-xs font-mono font-bold tabular-nums text-[var(--text-primary)] whitespace-nowrap">
                      {currentMilestoneIdx + 1}/{roadmapCards.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStepMilestone(1)}
                      aria-label={isEn ? 'Next milestone' : 'Cột mốc tiếp theo'}
                      title={isEn ? 'Next milestone' : 'Cột mốc tiếp theo'}
                      className="ums-surface-btn w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <WebIcon name="chevron-right" className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleCloseJobCard}
                    aria-label={isEn ? 'Close milestone details' : 'Đóng chi tiết công việc'}
                    title={isEn ? 'Back to timeline' : 'Quay lại hành trình sự nghiệp'}
                    className="theme-modal-close ums-surface-btn h-10 px-3.5 rounded-xl inline-flex items-center gap-1.5 border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <WebIcon name="cancel" className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Close' : 'Đóng'}</span>
                  </button>
                </div>
              </div>

              {/* BENTO CARD 3-COLUMN GRID (Pattern 1: 1x2 + 1x1 + 1x2 + 1x1 + 1x2 + 1x1) */}
              <div
                id="experience-bento-3col-grid"
                data-layout="bento-grid"
                data-element-name="Bố cục Bento Grid Kinh nghiệm"
                data-element-type="container"
                data-element-page="experience"
                className="experience-bento-responsive-grid bento-grid relative z-10 w-full min-w-0"
              >
                {/* BENTO ITEM 1 (--row: span 2 | Col 1, Rows 1-2): 02. GIỚI THIỆU HÀNH TRÌNH & TRIẾT LÝ */}
                <div
                  id="experience-banner-card"
                  {...expSubcardLayout.getDragProps('banner')}
                  style={getExpCardStyle('banner', undefined, 'span 2')}
                  className="exp-bento-grid-item exp-bento-card exp-section-card exp-section-card--purple h-full min-w-0 flex flex-col justify-between gap-3.5 bg-gradient-to-br from-purple-950/60 via-indigo-950/60 to-slate-900/70 border border-purple-500/25 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                >
                  {renderExpDragHandle('banner')}
                  <div>
                    <div className="flex items-center gap-2 mb-2.5">
                      <span className="text-xs font-mono font-bold tabular-nums text-purple-200 shrink-0">
                        02.
                      </span>
                      <Compass className="w-4 h-4 text-purple-300 shrink-0" />
                      <span className="text-xs font-bold tracking-wide text-purple-200">
                        Giới thiệu hành trình
                      </span>
                    </div>
                    {(activeMilestone.highlightText || activeMilestone.cardDescription) && (
                      <p className="exp-inner-tile text-xs sm:text-sm text-purple-100/95 leading-relaxed mb-3 bg-black/35 border border-white/10 rounded-xl p-3.5">
                        {activeMilestone.highlightText || activeMilestone.cardDescription}
                      </p>
                    )}
                    {introBlocks.length > 0 && (
                      <div className="grid grid-cols-1 gap-2">
                        {introBlocks.map((item, idx) => (
                          <div
                            key={idx}
                            className="exp-inner-tile bg-black/30 border border-white/10 rounded-xl p-3"
                          >
                            <div
                              className={cn(
                                'subcard-subtitle-text typo-body font-bold mb-1',
                                introPillarColors[idx % introPillarColors.length]
                              )}
                            >
                              {item.title}
                            </div>
                            <p className="subcard-body-text text-gray-200 leading-relaxed m-0">
                              {item.desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div
                    id="experience-enterprise-commitment-card"
                    className="exp-quote-box bg-gradient-to-r from-amber-500/15 via-rose-500/15 to-purple-500/15 border border-amber-400/30 rounded-xl p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="subcard-subtitle-text typo-body font-bold text-amber-300">
                        Triết lý vận hành
                      </span>
                      <span className="typo-caption text-gray-300">
                        {activeMilestone.roleTitle} · {activeMilestone.cardYearLabel}
                      </span>
                    </div>
                    <blockquote className="typo-body italic font-bold text-white leading-relaxed m-0">
                      “{philosophyText}”
                    </blockquote>
                  </div>
                </div>

                {/* BENTO ITEM 2 (auto | Col 2, Row 1): 01. THÔNG TIN DOANH NGHIỆP */}
                <div
                  id="experience-general-info-card"
                  {...expSubcardLayout.getDragProps('general')}
                  style={getExpCardStyle('general')}
                  className="exp-bento-grid-item exp-bento-card exp-section-card exp-section-card--rose h-full min-w-0 flex flex-col justify-between gap-3.5 bg-gradient-to-br from-rose-900/50 via-red-950/50 to-slate-900/70 border border-rose-500/25 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                >
                  {renderExpDragHandle('general')}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold tabular-nums text-rose-200 shrink-0">
                          01.
                        </span>
                        <Briefcase className="w-4 h-4 text-amber-300 shrink-0" />
                        <span className="text-xs font-bold tracking-wide text-rose-200">
                          Thông tin doanh nghiệp
                        </span>
                      </div>
                      <span className="typo-caption font-semibold text-amber-200 tabular-nums">
                        {activeMilestone.tenure} · {activeMilestone.headcount} nhân sự
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div
                        id="experience-company-services"
                        className="exp-inner-tile flex items-start gap-2 bg-black/35 rounded-xl px-2.5 py-2 border border-white/10"
                      >
                        <Layers className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="text-rose-200/80 block typo-label">
                            Lĩnh vực
                          </span>
                          <span className="font-bold text-white break-words">
                            {activeMilestone.tag || activeMilestone.industry}
                          </span>
                        </div>
                      </div>
                      <div className="exp-inner-tile flex items-start gap-2 bg-black/35 rounded-xl px-2.5 py-2 border border-white/10">
                        <MapPin className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="text-rose-200/80 block typo-label">
                            Địa điểm
                          </span>
                          <span className="font-bold text-white break-words">
                            {activeMilestone.location || 'TP. Hồ Chí Minh'}
                          </span>
                        </div>
                      </div>
                      <div className="exp-inner-tile flex items-start gap-2 bg-black/35 rounded-xl px-2.5 py-2 border border-white/10">
                        <Clock className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="text-rose-200/80 block typo-label">
                            Thời gian
                          </span>
                          <span className="font-bold text-white break-words tabular-nums">
                            {activeMilestone.period}
                          </span>
                        </div>
                      </div>
                      <div className="exp-inner-tile flex items-start gap-2 bg-black/35 rounded-xl px-2.5 py-2 border border-white/10">
                        <Award className="w-4 h-4 text-yellow-300 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="text-rose-200/80 block typo-label">
                            Chức danh
                          </span>
                          <span className="font-bold text-amber-300 break-words">
                            {activeMilestone.roleTitle}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="pt-2.5 border-t border-white/10">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="typo-caption font-bold text-rose-200/90 block">
                        Hệ sinh thái thương hiệu
                      </span>
                      {derivedServicesList.length > 0 && (
                        <button
                          type="button"
                          onClick={navigateToServices}
                          className="inline-flex items-center gap-1 typo-caption font-bold text-amber-300 hover:underline cursor-pointer"
                          title="Xem chi tiết Lĩnh vực & Dịch vụ"
                        >
                          <span className="tabular-nums">{derivedServicesList.length} dịch vụ</span>
                          <ArrowUpRight className="w-3 h-3 shrink-0" />
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {brandEcosystemList.map((brand) => (
                        <button
                          key={brand}
                          type="button"
                          onClick={navigateToServices}
                          className="exp-brand-chip text-xs font-bold px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/30 text-rose-100 cursor-pointer hover:bg-rose-500/30 transition-colors"
                        >
                          {brand}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* BENTO ITEM 3 (--row: span 2 | Col 3, Rows 1-2): 04. DANH SÁCH CÔNG VIỆC */}
                <div
                  id="experience-responsibility-card"
                  {...expSubcardLayout.getDragProps('responsibility')}
                  style={getExpCardStyle('responsibility', undefined, 'span 2')}
                  className="exp-bento-grid-item exp-bento-card exp-section-card exp-section-card--dark h-full min-w-0 flex flex-col justify-start gap-3 bg-black/35 border border-white/15 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                >
                  {renderExpDragHandle('responsibility')}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold tabular-nums text-amber-200 shrink-0">
                        04.
                      </span>
                      <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
                      <span className="text-xs font-bold tracking-wide text-amber-200">
                        Danh sách công việc
                      </span>
                    </div>
                    <span className="typo-caption font-semibold text-amber-200 tabular-nums">
                      {filteredTasksWithIndex.length}/{tasksList.length} hạng mục
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      value={taskFilterQuery}
                      onChange={(e) => setTaskFilterQuery(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      placeholder="Tìm hạng mục công việc..."
                      className="exp-search-input w-full bg-white/10 border border-white/15 rounded-xl px-3 py-2 pr-9 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-amber-400/60"
                    />
                    {taskFilterQuery && (
                      <button
                        type="button"
                        onClick={() => setTaskFilterQuery('')}
                        aria-label="Xóa từ khóa tìm kiếm"
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-gray-300 hover:bg-white/10 cursor-pointer"
                      >
                        <WebIcon name="cancel" className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  {filteredTasksWithIndex.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2 text-xs">
                      {filteredTasksWithIndex.map((taskItem) => {
                        const cleanTaskText = taskItem.text
                          .replace(/^\d+\.\s*/, '')
                          .replace(/[;.]+$/, '')
                          .trim();
                        return (
                          <div
                            key={taskItem.number}
                            className="exp-task-item exp-inner-tile bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-2.5 flex items-start gap-2.5 text-gray-100 leading-relaxed transition-colors"
                          >
                            <span className="font-mono font-bold tabular-nums text-xs text-amber-300 shrink-0 mt-0.5">
                              {String(taskItem.number).padStart(2, '0')}
                            </span>
                            <span className="min-w-0 break-words">{cleanTaskText}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="exp-inner-tile rounded-xl p-4 text-center text-xs text-gray-300 border border-white/10">
                      Không tìm thấy hạng mục công việc phù hợp với “{taskFilterQuery}”.
                    </div>
                  )}
                </div>

                {/* BENTO ITEM 4 (auto | Col 1, Row 3): 05. DANH SÁCH DỰ ÁN */}
                <div
                  id="experience-achievement-card"
                  {...expSubcardLayout.getDragProps('achievement')}
                  style={getExpCardStyle('achievement')}
                  className="exp-bento-grid-item exp-bento-card exp-section-card exp-section-card--dark h-full min-w-0 flex flex-col justify-between gap-3 bg-black/35 border border-white/15 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                >
                  {renderExpDragHandle('achievement')}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-mono font-bold tabular-nums text-cyan-200 shrink-0">
                          05.
                        </span>
                        <Folder className="w-4 h-4 text-cyan-300 shrink-0" />
                        <span className="text-xs font-bold tracking-wide text-cyan-200 truncate">
                          Danh sách dự án
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateToProjects()}
                        className="exp-btn-cyan inline-flex items-center gap-1 typo-caption font-bold bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-cyan-200 px-2.5 py-1 rounded-lg cursor-pointer transition-colors shrink-0"
                      >
                        <span>Tất cả</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {projectsList.map((proj, pIdx) => (
                        <button
                          key={pIdx}
                          type="button"
                          onClick={() => navigateToProjects(proj.projectId)}
                          className="exp-inner-tile group text-left bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono text-xs font-bold tabular-nums text-amber-300 shrink-0">
                              {proj.code}
                            </span>
                            <span className="text-xs font-bold text-gray-100 leading-snug break-words">
                              {proj.title}
                            </span>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-cyan-300 opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* BENTO ITEM 5 (--col: 2; --row: 2 / span 2 | Col 2, Rows 2-3): HÌNH ẢNH VẬN HÀNH & KỶ NIỆM / VIDEO 2026 */}
                {contentKey === '2026' && activeMilestone.videoCard ? (
                  <div
                    ref={expVideoCardRef}
                    id="experience-2026-video-card"
                    {...expSubcardLayout.getDragProps('media')}
                    style={getExpCardStyle('media', '2', '2 / span 2')}
                    data-section-card="true"
                    data-media-card="video"
                    data-card-level="2"
                    data-card-type="media"
                    data-card-surface="glass"
                    data-card-elevation="elevated"
                    className="exp-bento-grid-item bento-card glass-card exp-bento-card relative flex flex-col rounded-[var(--radius-card,14px)] p-[5px] transition-all duration-300 min-h-[360px] h-full min-w-0 overflow-hidden"
                  >
                    {renderExpDragHandle('media')}
                    <div className="relative flex-1 w-full h-full min-h-[350px] rounded-[var(--radius-card-inner,10px)] overflow-hidden bg-slate-950">
                      {/* VIDEO 1 (Mặc định: Autoplay, Muted, Loop) */}
                      <video
                        id="exp-2026-vid-1"
                        ref={expVideo1Ref}
                        src={expVid1PlaySrc || normalizePlayableMp4Src(activeMilestone.videoCard.idleUrl)}
                        autoPlay
                        muted={isExpVid1Muted}
                        loop
                        playsInline
                        preload="auto"
                        controls={false}
                        disablePictureInPicture
                        controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                        aria-hidden="true"
                        tabIndex={-1}
                        onLoadedMetadata={(e) => {
                          setExpVid1Error(false);
                          if (!isExpVideo2Active) {
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: isExpVid1Muted,
                              autoplay: true,
                              loop: true,
                            });
                          }
                        }}
                        onLoadedData={(e) => {
                          setIsExpVid1Ready(true);
                          setExpVid1Error(false);
                          if (!isExpVideo2Active) {
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: isExpVid1Muted,
                              autoplay: true,
                              loop: true,
                            });
                          }
                        }}
                        onCanPlay={(e) => {
                          setIsExpVid1Ready(true);
                          setExpVid1Error(false);
                          if (!isExpVideo2Active) {
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: isExpVid1Muted,
                              autoplay: true,
                              loop: true,
                            });
                          }
                        }}
                        onPlaying={(e) => {
                          setIsExpVid1Ready(true);
                          setExpVid1Error(false);
                          enforceBgVideoAttributes(e.currentTarget, {
                            muted: isExpVid1Muted,
                            autoplay: true,
                            loop: true,
                          });
                        }}
                        onStalled={(e) => {
                          if (!isExpVideo2Active && e.currentTarget.readyState >= 2 && e.currentTarget.paused) {
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: isExpVid1Muted,
                              autoplay: true,
                              loop: true,
                            });
                          }
                        }}
                        onPause={(e) => {
                          if (isExpVideo2Active || !isExpCardVisibleRef.current) return;
                          if (typeof document !== 'undefined' && document.hidden) return;
                          if (e.currentTarget.seeking) return;
                          ensureBgVideoPlaying(e.currentTarget, {
                            muted: isExpVid1Muted,
                            autoplay: true,
                            loop: true,
                          });
                        }}
                        onError={(e) => {
                          if (activeMilestone.videoCard) {
                            const recovered = tryRecoverMp4VideoError(e.currentTarget, activeMilestone.videoCard.idleUrl, {
                              muted: isExpVid1Muted,
                              autoplay: !isExpVideo2Active,
                              loop: true,
                              onFallbackSrc: (nextSrc) => setExpVid1PlaySrc(nextSrc),
                            });
                            if (!recovered) setExpVid1Error(true);
                          }
                        }}
                        className={cn(
                          'absolute inset-0 w-full h-full object-cover object-[50%_22%] select-none pointer-events-none transition-opacity duration-500',
                          isExpVideo2Active && isExpVid2Ready
                            ? 'opacity-0 pointer-events-none z-[1]'
                            : 'opacity-100 z-[2]'
                        )}
                      />

                      {/* VIDEO 2 (Phát nền lặp vô tận khi bấm vào nút Nghe giới thiệu) */}
                      <video
                        id="exp-2026-vid-2"
                        ref={expVideo2Ref}
                        src={expVid2PlaySrc || normalizePlayableMp4Src(activeMilestone.videoCard.playUrl)}
                        autoPlay={isExpVideo2Active}
                        loop
                        muted={isExpVid2Muted}
                        playsInline
                        preload={isExpVideo2Active ? 'auto' : 'none'}
                        controls={false}
                        disablePictureInPicture
                        controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                        aria-hidden="true"
                        tabIndex={-1}
                        onLoadedMetadata={(e) => {
                          if (isExpVideo2Active && e.currentTarget.readyState >= 2) {
                            setIsExpVid2Ready(true);
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: isExpVid2Muted,
                              autoplay: true,
                              loop: true,
                            });
                          }
                        }}
                        onLoadedData={(e) => {
                          setIsExpVid2Ready(true);
                          if (isExpVideo2Active && e.currentTarget.paused) {
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: isExpVid2Muted,
                              autoplay: true,
                              loop: true,
                            });
                          }
                        }}
                        onCanPlay={(e) => {
                          setIsExpVid2Ready(true);
                          if (isExpVideo2Active && e.currentTarget.paused) {
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: isExpVid2Muted,
                              autoplay: true,
                              loop: true,
                            });
                          }
                        }}
                        onPlaying={(e) => {
                          setIsExpVid2Ready(true);
                          if (expVideo1Ref.current && !expVideo1Ref.current.paused) {
                            expVideo1Ref.current.pause();
                          }
                          enforceBgVideoAttributes(e.currentTarget, {
                            muted: isExpVid2Muted,
                            autoplay: true,
                            loop: true,
                          });
                        }}
                        onPause={(e) => {
                          if (!isExpVideo2Active || !isExpCardVisibleRef.current) return;
                          if (typeof document !== 'undefined' && document.hidden) return;
                          if (e.currentTarget.seeking) return;
                          ensureBgVideoPlaying(e.currentTarget, {
                            muted: isExpVid2Muted,
                            autoplay: true,
                            loop: true,
                          });
                        }}
                        onStalled={(e) => {
                          if (isExpVideo2Active && e.currentTarget.readyState >= 2 && e.currentTarget.paused) {
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: isExpVid2Muted,
                              autoplay: true,
                              loop: true,
                            });
                          }
                        }}
                        onEnded={(e) => {
                          if (!isExpVideo2Active) return;
                          restartBgVideoLoop(e.currentTarget, {
                            muted: isExpVid2Muted,
                            autoplay: true,
                            loop: true,
                          });
                        }}
                        onError={(e) => {
                          if (activeMilestone.videoCard) {
                            const recovered = tryRecoverMp4VideoError(e.currentTarget, activeMilestone.videoCard.playUrl, {
                              muted: isExpVid2Muted,
                              autoplay: isExpVideo2Active,
                              loop: true,
                              onFallbackSrc: (nextSrc) => setExpVid2PlaySrc(nextSrc),
                            });
                            if (!recovered && isExpVideo2Active) {
                              stopAndReturnToExpVideo1();
                            }
                          }
                        }}
                        className={cn(
                          'absolute inset-0 w-full h-full object-cover object-[50%_22%] select-none pointer-events-none transition-opacity duration-500',
                          isExpVideo2Active && isExpVid2Ready
                            ? 'opacity-100 z-[3]'
                            : 'opacity-0 pointer-events-none z-[1]'
                        )}
                      />

                      {expVid1Error && !isExpVideo2Active && (
                        <VideoErrorFallback
                          message="Luồng video giới thiệu 2026 tạm thời bị gián đoạn. Bấm để thử phát lại."
                          retryLabel="Thử phát lại"
                          onRetry={retryExpVideo1}
                        />
                      )}

                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/85 via-black/45 to-transparent pointer-events-none z-[5]"
                      />

                      <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-20 pointer-events-none">
                        <VideoStatusBadge
                          id="experience-status-label"
                          isActiveSecondary={isExpVideo2Active}
                          label={
                            isExpVideo2Active
                              ? !isExpVid2Ready
                                ? 'Video 2 • Đang tải...'
                                : isExpVid2Muted
                                  ? 'Video 2 • Đang tắt âm'
                                  : 'Video 2 • Đang giới thiệu'
                              : isExpVid1Muted
                                ? 'Video 1 • Chế độ chờ'
                                : 'Video 1 • Đang bật âm'
                          }
                        />
                      </div>

                      <div className="absolute bottom-[68px] sm:bottom-[76px] inset-x-0 px-5 text-center pointer-events-none z-10">
                        <p className="typo-badge font-semibold uppercase tracking-[0.14em] text-sky-200/95 drop-shadow m-0 mb-1">
                          Sẵn Sàng Cho Thử Thách Mới · 2026+
                        </p>
                        <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight drop-shadow-md m-0">
                          Giới thiệu Nguyễn Hùng Thái
                        </h3>
                        <p className="text-xs text-slate-100/95 mt-0.5 mx-auto drop-shadow m-0">
                          {activeMilestone.roleTitle} · Chiến lược CX &amp; AI CRM 2026+
                        </p>
                      </div>

                      <div className="absolute bottom-4 sm:bottom-5 inset-x-0 flex justify-center px-4 z-20">
                        <VideoControlCapsule
                          groupId={isExpVideo2Active ? 'exp-btn-group-video-2' : 'exp-btn-group-video-1'}
                          isSecondaryActive={isExpVideo2Active}
                          isSecondaryReady={isExpVid2Ready}
                          isMuted={isExpVideo2Active ? isExpVid2Muted : isExpVid1Muted}
                          primaryPlayLabel="Nghe giới thiệu"
                          secondaryStopLabel="Dừng nghe"
                          loadingLabel="Đang tải..."
                          muteLabel={isExpVideo2Active ? 'Tắt âm thanh Video 2' : 'Tắt âm thanh Video 1'}
                          unmuteLabel={isExpVideo2Active ? 'Bật âm thanh Video 2' : 'Bật âm thanh Video 1'}
                          onWarmUp={warmUpExpVideo2}
                          onToggleMute={isExpVideo2Active ? toggleExpVid2Mute : toggleExpVid1Mute}
                          onPlaySecondary={switchToExpVideo2}
                          onStopSecondary={stopAndReturnToExpVideo1}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    id="experience-memories-card"
                    {...expSubcardLayout.getDragProps('media')}
                    style={getExpCardStyle('media', '2', '2 / span 2')}
                    className="exp-bento-grid-item exp-bento-card exp-section-card exp-section-card--media h-full min-w-0 flex flex-col justify-between gap-3.5 bg-gradient-to-br from-rose-950/65 via-slate-900/80 to-indigo-950/75 border border-amber-400/30 rounded-2xl p-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    {renderExpDragHandle('media')}
                    {/* Phần trên: Hình ảnh vận hành & CSKH */}
                    <div id="experience-info-card" className="flex flex-col gap-2 min-w-0">
                      <div className="flex items-center justify-between gap-2 shrink-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <Camera className="w-4 h-4 text-rose-300 shrink-0" />
                          <span className="text-xs font-bold tracking-wide text-rose-200 truncate">
                            Hình ảnh vận hành {contentKey === '2013' ? 'eSport & CSKH' : '& CSKH'}
                          </span>
                        </div>
                        <span className="typo-caption font-semibold text-rose-200 shrink-0 truncate max-w-[42%]">
                          {operationBadgeLabel}
                        </span>
                      </div>
                      <div className="relative w-full aspect-[16/9] min-h-[155px] rounded-xl overflow-hidden border border-white/15 bg-black/40 shadow-lg">
                        <img
                          src={operationImageSrc}
                          onError={() => setBannerImgError(true)}
                          alt={`Hình ảnh vận hành ${companyFullName}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent pointer-events-none" />
                        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2 text-xs font-bold text-white drop-shadow pointer-events-none">
                          <span className="truncate">{operationCaptionText}</span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/65 border border-white/20 typo-badge text-rose-200 shrink-0">
                            <span>Vận hành</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Phần dưới: Thư viện hình ảnh kỷ niệm công tác */}
                    <div className="flex flex-col flex-1 gap-2 min-h-0 pt-2.5 border-t border-white/10">
                      <div className="flex items-center justify-between gap-2 shrink-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <Camera className="w-4 h-4 text-amber-300 shrink-0" />
                          <span className="text-xs font-bold tracking-wide text-amber-200 truncate">
                            Hình ảnh kỷ niệm công tác
                          </span>
                        </div>
                        <span className="typo-caption font-semibold text-amber-200 shrink-0 tabular-nums">
                          {photosList.length > 0
                            ? `${Math.min(carouselSlideIdx + 1, photosList.length)}/${photosList.length} ảnh`
                            : 'Tư liệu kỷ niệm'}
                        </span>
                      </div>

                      {(() => {
                        const activeMemoryPhoto =
                          photosList[Math.min(carouselSlideIdx, Math.max(0, photosList.length - 1))] ||
                          photosList[0];
                        return (
                          <div className="flex flex-col flex-1 gap-2 min-h-0">
                            <div
                              onClick={() => {
                                if (photosList.length > 0) {
                                  SoundEngine.playTap();
                                  setIsPhotoLightboxOpen(true);
                                }
                              }}
                              className={cn(
                                'relative w-full flex-1 aspect-[16/10] min-h-[155px] rounded-xl overflow-hidden border border-white/15 bg-black/40 shadow-lg',
                                photosList.length > 0 && 'cursor-pointer group'
                              )}
                            >
                              <img
                                src={activeMemoryPhoto ? activeMemoryPhoto.src : operationImageSrc}
                                alt={
                                  activeMemoryPhoto?.title ||
                                  `Hình ảnh kỷ niệm ${companyFullName}`
                                }
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent pointer-events-none" />
                              {photosList.length > 1 && (
                                <>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      SoundEngine.playTap();
                                      setCarouselSlideIdx((prev) =>
                                        prev <= 0 ? photosList.length - 1 : prev - 1
                                      );
                                    }}
                                    aria-label="Ảnh kỷ niệm trước"
                                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/65 hover:bg-black/85 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer z-10"
                                  >
                                    <ChevronLeft className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      SoundEngine.playTap();
                                      setCarouselSlideIdx((prev) =>
                                        prev >= photosList.length - 1 ? 0 : prev + 1
                                      );
                                    }}
                                    aria-label="Ảnh kỷ niệm tiếp theo"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/65 hover:bg-black/85 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer z-10"
                                  >
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2 text-xs font-bold text-white drop-shadow pointer-events-none">
                                <span className="truncate">
                                  {activeMemoryPhoto?.title || operationCaptionText}
                                </span>
                                {photosList.length > 0 && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/65 border border-white/20 typo-badge text-amber-200 shrink-0 tabular-nums">
                                    <ZoomIn className="w-3 h-3" />
                                    <span>Phóng lớn</span>
                                  </span>
                                )}
                              </div>
                            </div>

                            {photosList.length > 1 && (
                              <div className="grid grid-cols-4 gap-1.5 shrink-0">
                                {photosList.slice(0, 4).map((photo, pIdx) => {
                                  const isCurrentThumb = pIdx === carouselSlideIdx;
                                  return (
                                    <button
                                      key={photo.src + pIdx}
                                      type="button"
                                      onClick={() => {
                                        SoundEngine.playTap();
                                        setCarouselSlideIdx(pIdx);
                                      }}
                                      className={cn(
                                        'relative h-10 rounded-lg overflow-hidden border transition-all cursor-pointer',
                                        isCurrentThumb
                                          ? 'border-amber-400 ring-1 ring-amber-400/60 opacity-100'
                                          : 'border-white/15 opacity-70 hover:opacity-100'
                                      )}
                                    >
                                      <img
                                        src={photo.src}
                                        alt={photo.title || `Ảnh kỷ niệm ${pIdx + 1}`}
                                        referrerPolicy="no-referrer"
                                        className="w-full h-full object-cover"
                                      />
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}

                {/* BENTO ITEM 6 (auto | Col 3, Row 3): 06. KẾT QUẢ ĐẠT ĐƯỢC & 03. CAM KẾT CHẤT LƯỢNG */}
                <div
                  id="experience-results-card"
                  {...expSubcardLayout.getDragProps('results')}
                  style={getExpCardStyle('results')}
                  className="exp-bento-grid-item exp-bento-card exp-section-card exp-section-card--kpi h-full min-w-0 flex flex-col justify-between gap-3 bg-gradient-to-r from-indigo-950/75 via-purple-950/75 to-rose-950/75 border border-white/15 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                >
                  {renderExpDragHandle('results')}
                  {kpisList.length > 0 && (
                    <div className="flex flex-col gap-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold tabular-nums text-emerald-200 shrink-0">
                            06.
                          </span>
                          <TrendingUp className="w-4 h-4 text-emerald-300 shrink-0" />
                          <span className="text-xs font-bold tracking-wide text-emerald-200">
                            Kết quả đạt được
                          </span>
                        </div>
                        <span className="typo-caption font-semibold text-emerald-200 tabular-nums">
                          {kpisList.length} chỉ số KPI
                        </span>
                      </div>
                      <div
                        className={cn(
                          'grid gap-2',
                          kpisList.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                        )}
                      >
                        {kpisList.map((kpi, kIdx) => {
                          const styleMeta = kpiCardStyles[kIdx % kpiCardStyles.length];
                          const cleanValue = kpi.displayValue.replace(/^<\s*/, '');
                          return (
                            <div
                              key={`${kpi.label}-${kIdx}`}
                              className="exp-inner-tile bg-black/35 border border-white/10 rounded-xl p-2.5 flex flex-col justify-between gap-1.5"
                            >
                              <div>
                                <div className={cn('text-lg font-bold tabular-nums', styleMeta.valueClass)}>
                                  {cleanValue}
                                </div>
                                <div className="typo-caption font-bold text-white mt-0.5 leading-snug line-clamp-2">
                                  {kpi.label}
                                </div>
                              </div>
                              <div className="space-y-1">
                                <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-current opacity-80"
                                    style={{
                                      width: `${Math.max(8, Math.min(100, Number(kpi.percent) || 100))}%`,
                                      color: 'var(--color-primary, #38bdf8)',
                                    }}
                                  />
                                </div>
                                <span className="block typo-caption font-semibold text-gray-300 truncate">
                                  {getKpiBadgeLabel(kpi.label, kIdx)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 03. CAM KẾT CHẤT LƯỢNG */}
                  <div
                    id="experience-commitments-card"
                    className="flex flex-col justify-between gap-2 pt-2.5 border-t border-white/10"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold tabular-nums text-emerald-200 shrink-0">
                          03.
                        </span>
                        <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                        <span className="text-xs font-bold tracking-wide text-emerald-200">
                          Cam kết chất lượng
                        </span>
                      </div>
                      <span className="typo-caption font-semibold text-emerald-200 tabular-nums">
                        {commitmentsList.length} tiêu chuẩn
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {commitmentsList.map((cmtText, cIdx) => {
                        const { heading, body } = getCommitmentMeta(cmtText, cIdx);
                        return (
                          <div
                            key={cIdx}
                            className="exp-inner-tile bg-black/35 border border-emerald-400/20 rounded-xl px-3 py-2 space-y-0.5"
                          >
                            <div
                              className={cn(
                                'subcard-subtitle-text typo-body font-bold',
                                cIdx % 2 === 0 ? 'text-amber-300' : 'text-cyan-300'
                              )}
                            >
                              {heading}
                            </div>
                            <p className="subcard-body-text text-gray-200 leading-relaxed m-0">
                              {body}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-300 pt-1">
                      <Shield className="w-3.5 h-3.5 shrink-0" />
                      <span>Bảo chứng cam kết SLA &amp; Bảo mật</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
        );
      })()}
      </AnimatePresence>
        </div>
      </div>

      {/* Lightbox Modal for Photo (Đã loại bỏ logo công ty) */}
      {isPhotoLightboxOpen && (() => {
        const isCompanyLogoAsset = (url?: string) => {
          if (!url) return false;
          if (activeMilestone.logo && url === activeMilestone.logo) return true;
          return /logo_|_logo|\/logo\//i.test(url);
        };
        const basePhotos = (activeMilestone.photos || []).filter((p) => !isCompanyLogoAsset(p.src));
        const safeMemoryImg = activeMilestone.memoryImg && !isCompanyLogoAsset(activeMilestone.memoryImg)
          ? activeMilestone.memoryImg
          : '';
        const primaryMemoryPhoto = safeMemoryImg
          ? [
              {
                src: safeMemoryImg,
                title: activeMilestone.company,
                desc: `${activeMilestone.roleTitle} (${activeMilestone.period})`,
              },
            ]
          : [];
        const lightboxPhotos = [
          ...primaryMemoryPhoto,
          ...basePhotos.filter((p) => p.src !== safeMemoryImg),
        ];
        const curPhoto = lightboxPhotos[carouselSlideIdx] || lightboxPhotos[0];
        if (!curPhoto) return null;
        return (
          <div
            onClick={() => setIsPhotoLightboxOpen(false)}
            style={{
              background: 'var(--bg-modal-backdrop, rgba(2, 6, 23, 0.78))',
              backdropFilter: 'blur(var(--blur-modal, 8px))',
              WebkitBackdropFilter: 'blur(var(--blur-modal, 8px))',
            }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 cursor-pointer"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Thư viện ảnh ${activeMilestone.company}`}
              onClick={(e) => e.stopPropagation()}
              className="theme-modal-card max-w-4xl w-full rounded-[var(--radius-card,14px)] overflow-hidden shadow-2xl relative"
            >
              <div
                className={cn(
                  'relative aspect-[16/10] w-full flex items-center justify-center rounded-[var(--radius-subcard,14px)] overflow-hidden',
                  isDarkCardText ? 'bg-[#0B1220]' : 'bg-slate-100'
                )}
              >
                <BlurUpImage
                  src={curPhoto.src}
                  alt={curPhoto.title || activeMilestone.company}
                  priority="eager"
                  variant="contain"
                  className="w-full h-full object-contain rounded-[var(--radius-subcard,14px)]"
                />
                {lightboxPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setCarouselSlideIdx((prev) => (prev - 1 + lightboxPhotos.length) % lightboxPhotos.length)
                      }
                      aria-label="Ảnh trước"
                      className="theme-modal-close absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-9 sm:h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <WebIcon name="chevron-left" className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCarouselSlideIdx((prev) => (prev + 1) % lightboxPhotos.length)
                      }
                      aria-label="Ảnh tiếp theo"
                      className="theme-modal-close absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-9 sm:h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <WebIcon name="chevron-right" className="w-5 h-5" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  aria-label="Đóng trình xem ảnh"
                  onClick={() => setIsPhotoLightboxOpen(false)}
                  className="theme-modal-close absolute top-3 right-3 w-11 h-11 sm:w-8 sm:h-8 rounded-full flex items-center justify-center typo-button cursor-pointer"
                >
                  <WebIcon name="cancel" className="w-4 h-4" />
                </button>
              </div>
              <div className="theme-modal-footer p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="card-header-sync flex items-center gap-2 min-w-0">
                    <WebIcon name="camera" className="w-4 h-4 shrink-0 text-[var(--color-primary)]" />
                    <h4 className="typo-popup-title card-title-synced text-[var(--text-heading,var(--text-primary))] truncate" data-card-title="true">
                      {curPhoto.title || activeMilestone.company}
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-[var(--bg-nested-badge)] border border-[var(--border-subcard)] typo-badge font-mono text-[var(--text-link,var(--color-primary))] shrink-0">
                      {carouselSlideIdx + 1}/{lightboxPhotos.length}
                    </span>
                  </div>
                  <p className="typo-caption text-[var(--text-secondary)] mt-1">
                    {curPhoto.desc || activeMilestone.roleTitle}
                  </p>
                </div>
                {lightboxPhotos.length > 1 && (
                  <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                    {lightboxPhotos.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Chọn ảnh ${idx + 1}`}
                        onClick={() => setCarouselSlideIdx(idx)}
                        className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                          idx === carouselSlideIdx ? 'bg-[var(--color-primary)] scale-125' : 'bg-[var(--divider-nav-pill)] hover:opacity-80'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
});
