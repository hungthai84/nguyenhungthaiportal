import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  AlertTriangle,
  Mic,
  Volume2,
  ScrollText,
  BookOpen,
  Compass,
  Sparkles,
  Plus,
  Minus,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Radio,
  Search,
  Calendar,
  Briefcase,
  Lightbulb,
  ChevronLeft,
  ChevronRight,
  Hourglass,
  RefreshCw,
  Pointer,
  Target,
  Layers,
  Award,
  Users,
  Check,
  CheckCircle2,
  Settings,
  Droplet,
  Sprout,
  Flame,
  Landmark,
  ShieldCheck,
  Hash,
  User,
  Clock,
  Wand2,
  Upload,
  RotateCcw,
  Moon,
} from 'lucide-react';

/* ============================================================================
 * DỮ LIỆU BẢN ĐỒ TỬ VI & PHONG THỦY SỰ NGHIỆP – NGUYỄN HÙNG THÁI (GIÁP TÝ 1984)
 * ============================================================================ */
const PODCAST_MP3_URL =
  'https://cdn.scena.ai/project/9626/b40b848d5a2ad108760073e8c64bd80f963850ab7e79c19af228c82a83f6419d.mp3';

const PODCAST_ANALYSIS_STORAGE_KEY = 'horoscope_podcast_mp3_analysis_v1';

const HERO_AVATAR_URL =
  'https://res.cloudinary.com/q5tpzaxk/image/upload/v1793591948/T%E1%BB%AD_vi.png';

const BAGUA_CORE_VIDEO_URL =
  'https://cdn.scena.ai/project/10223/50fa79ad5c25c7dec42334262fa1ddf347fc3ac37045824740e75234fd4c724b.mp4';

const SCROLL_PAPER_BG_URL =
  'https://i.postimg.cc/RqxZf4pW/Nen-cuon-giay-thien-thu.webp';

const SCROLL_ROD_BG_URL =
  'https://i.postimg.cc/ZYCVKpkz/Nen-cot-giay-thien-thu.webp';

const HERO_MOTTO =
  '“Tư duy chiến lược, dẫn dắt bằng dữ liệu, thấu cảm bằng trái tim — lấy chân lý làm gốc, hành động làm đường, kết quả làm thước đo.”';

const CORE_PROFILE_ITEMS = [
  {
    label: 'Ngày sinh dương lịch',
    value: '22/06/1984 (17:00)',
    meaning: 'Tứ trụ: Giáp Tý • Canh Ngọ • Quý Dậu',
  },
  {
    label: 'Ngày sinh âm lịch',
    value: '24/05/1984',
    meaning: 'Năm Giáp Tý • Tam Hợp Thân - Tý - Thìn',
  },
  {
    label: 'Giờ sinh & Nhịp điều phối',
    value: 'Giờ Quý Dậu (17h - 19h)',
    meaning: 'Tư duy tổng kết ca & tối ưu vận hành cuối ngày',
  },
  {
    label: 'Nạp âm & Thế sự nghiệp',
    value: 'Hải Trung Kim',
    meaning: 'Bản lĩnh kín đáo · Vững vàng trước bài toán lớn',
  },
  {
    label: 'Cung mệnh la bàn',
    value: 'Đoài Kim (Hành Kim)',
    meaning: 'Tây Tứ Mệnh · Hướng đại cát Tây Bắc',
  },
  {
    label: 'Cục vận & Chuẩn mực',
    value: 'Kim Tứ Cục (Số 4)',
    meaning: 'Kỷ luật chuẩn hóa · Kiến trúc hệ thống bền bỉ',
  },
];

const BAGUA_DIRECTIONS = [
  { dir: 'Tây Bắc (315°)', star: 'Sinh Khí', rank: 'Đại Cát' },
  { dir: 'Tây Nam (225°)', star: 'Thiên Y', rank: 'Thượng Cát' },
  { dir: 'Đông Bắc (45°)', star: 'Diên Niên', rank: 'Thượng Cát' },
  { dir: 'Tây (270°)', star: 'Phục Vị', rank: 'Trung Cát' },
];

const COMPASS_LUCKY_DIRECTIONS = [
  {
    direction: 'Tây Bắc',
    degree: 315,
    starName: 'Sinh Khí',
    element: 'Kim',
    elementBadge: 'Đại Cát',
    meaning: 'Tài lộc hanh thông · Sự nghiệp thăng hoa · Vạn sự như ý',
  },
  {
    direction: 'Tây Nam',
    degree: 225,
    starName: 'Thiên Y',
    element: 'Thổ',
    elementBadge: 'Thượng Cát',
    meaning: 'Quý nhân phù trợ · Sức khỏe khang an · Tâm trí an định',
  },
  {
    direction: 'Đông Bắc',
    degree: 45,
    starName: 'Diên Niên',
    element: 'Thổ',
    elementBadge: 'Thượng Cát',
    meaning: 'Hòa khí sinh tài · Đội ngũ gắn kết · Quan hệ bền chặt',
  },
  {
    direction: 'Tây',
    degree: 270,
    starName: 'Phục Vị',
    element: 'Kim',
    elementBadge: 'Trung Cát',
    meaning: 'Củng cố nội lực · Bản lĩnh kiên định · Vững vàng trước biến cố',
  },
];

const WORK_PERSONALITY_TRAITS_SILENT = [
  {
    id: 'trait-1',
    title: 'Quyết Đoán Kỷ Luật',
    tag: 'Bản lĩnh Kim',
    subtitle: 'Chuẩn hóa hệ thống SOP & Giám sát SLA 99% nghiêm ngặt',
    description:
      'Sở hữu bản lĩnh Kim tinh kiên định, đưa ra quyết sách dứt khoát dựa trên dữ liệu thực chứng. Không né tránh điểm nghẽn quy trình, thiết lập chuẩn mực dịch vụ cao cấp và kiên trì theo đuổi mục tiêu chiến lược đến cùng.',
    highlights: ['SOP Chuẩn hóa', 'SLA 99%', 'Quản trị rủi ro'],
  },
  {
    id: 'trait-2',
    title: 'Thấu Cảm Con Người',
    tag: 'Nhân hòa',
    subtitle: 'Lắng nghe đa chiều & Xây dựng văn hóa phụng sự chân thành',
    description:
      'Lãnh đạo bằng sự đồng cảm sâu sắc. Tôn trọng từng mắt xích nhân sự trong tổ chức CSKH, xem sự thỏa mãn của khách hàng và mức độ gắn kết đội ngũ là thước đo thành công dài hạn nhất của doanh nghiệp.',
    highlights: ['CSAT 96%', 'Văn hóa phụng sự', 'Gắn kết 150+ nhân sự'],
  },
  {
    id: 'trait-3',
    title: 'Tư Duy Chiến Lược',
    tag: 'Data-Driven',
    subtitle: 'Đo lường bằng Dashboard dữ liệu lớn & Quản trị mục tiêu OKRs',
    description:
      'Thiết lập các mốc đo lường định lượng minh bạch: FCR, AHT, NPS, CSAT. Chuyển hóa toàn bộ dữ liệu phản hồi từ khách hàng thành báo cáo Realtime trực quan, hỗ trợ Ban điều hành ra quyết định chuẩn xác.',
    highlights: ['FCR & AHT Tối ưu', 'Realtime BI', 'OKRs Thực chiến'],
  },
  {
    id: 'trait-4',
    title: 'Đổi Mới Công Nghệ',
    tag: 'Tiên phong số',
    subtitle: 'Đón đầu làn sóng AI Agent Workflows & Omnichannel AICC',
    description:
      'Chủ động nghiên cứu và đưa các giải pháp AI, Chatbot, Smart IVR vào tối ưu hóa chi phí vận hành. Chuyển đổi mô hình Contact Center truyền thống thành trung tâm trải nghiệm số đa kênh hiện đại.',
    highlights: ['GenAI CSKH', 'AICC Cloud', 'Tự động hóa 24/7'],
  },
];

const SIX_CORE_PALACES_SILENT = [
  {
    id: 'palace-menh',
    name: 'Cung Mệnh Chủ Quản',
    tag: 'Chủ Mệnh',
    description:
      'Tập trung bản lĩnh nội tại, tư duy độc lập và ý chí kiên định. Giáp Tý Hải Trung Kim trầm tĩnh, sâu sắc, lấy chữ Tín làm gốc.',
    stars: [
      { name: 'Hải Trung Kim', main: true },
      { name: 'Hóa Khoa', main: true },
      { name: 'Thiên Khôi', main: false },
      { name: 'Long Trì', main: false },
    ],
    checkpoints: [
      'Tư duy hệ thống sắc sảo',
      'Kiên định mục tiêu chiến lược',
      'Bản lĩnh điều hành vững vàng',
    ],
  },
  {
    id: 'palace-quan',
    name: 'Cung Quan Lộc Thân',
    tag: 'Thân Cư Quan',
    description:
      'Thân cư Quan Lộc khẳng định sự nghiệp và phụng sự là trọng tâm cuộc đời. Năng lực xây dựng bộ máy, chuẩn hóa SOP và quản lý 150+ nhân sự.',
    stars: [
      { name: 'Thái Dương', main: true },
      { name: 'Thiên Lương', main: true },
      { name: 'Hóa Quyền', main: true },
      { name: 'Tướng Quân', main: false },
    ],
    checkpoints: [
      'Quản trị đội ngũ 150+ nhân sự',
      'Tối ưu hóa SLA & KPI CSKH',
      'Chuyển đổi số & AI Workflows',
    ],
  },
  {
    id: 'palace-tai',
    name: 'Cung Tài Bạch Vận',
    tag: 'Hiệu Quả',
    description:
      'Quản trị dòng tài chính vận hành minh bạch. Chuyển hóa Cost Center thành Value Center, tạo ra ROI vượt trội từ chất lượng trải nghiệm.',
    stars: [
      { name: 'Thiên Đồng', main: true },
      { name: 'Cự Môn', main: true },
      { name: 'Hóa Lộc', main: true },
      { name: 'Lộc Tồn', main: false },
    ],
    checkpoints: [
      'Tối ưu 20-30% chi phí vận hành',
      'Định lượng giá trị trải nghiệm',
      'Kiểm soát ngân sách chính xác',
    ],
  },
  {
    id: 'palace-phuc',
    name: 'Cung Phúc Đức Gốc',
    tag: 'Nền Tảng',
    description:
      'Gốc rễ của thịnh vượng đến từ tâm đức phụng sự. Lấy văn hóa tử tế, thấu cảm và sự gắn kết chân thành làm kim chỉ nam dài lâu.',
    stars: [
      { name: 'Thiên Đức', main: true },
      { name: 'Phúc Đức', main: true },
      { name: 'Nguyệt Đức', main: false },
    ],
    checkpoints: [
      'Triết lý phụng sự khách hàng',
      'Gắn kết giá trị nội bộ sâu sắc',
      'Xây dựng uy tín thương hiệu bền vững',
    ],
  },
  {
    id: 'palace-di',
    name: 'Cung Thiên Di Hợp',
    tag: 'Đối Ngoại',
    description:
      'Thích ứng linh hoạt trong môi trường đa văn hóa, làm việc cùng đối tác quốc tế, mở rộng hệ sinh thái công nghệ dịch vụ khách hàng.',
    stars: [
      { name: 'Thiên Mã', main: true },
      { name: 'Hóa Khoa', main: true },
      { name: 'Bát Tọa', main: false },
    ],
    checkpoints: [
      'Kết nối đa kênh đối tác',
      'Thích ứng nhanh với biến động',
      'Dẫn dắt các dự án quy mô lớn',
    ],
  },
  {
    id: 'palace-no',
    name: 'Cung Nô Bộc Đội',
    tag: 'Đồng Đội',
    description:
      'Hòa hợp nhân duyên, thu phục nhân tâm. Đào tạo và phát triển thế hệ kế cận, tạo môi trường phát huy tối đa năng lực từng cá nhân.',
    stars: [
      { name: 'Tả Phù', main: true },
      { name: 'Hữu Bật', main: true },
      { name: 'Ân Quang', main: false },
    ],
    checkpoints: [
      'Văn hóa Empower trao quyền',
      'Tỷ lệ gắn kết nhân sự >95%',
      'Đào tạo lộ trình thăng tiến rõ ràng',
    ],
  },
];

const FIVE_ELEMENTS_GOVERNANCE_SILENT = [
  {
    hanzi: '金',
    palaceBadge: 'Cung Quan Lộc',
    icon: Settings,
    title: 'Hành Kim Kỷ Luật • SOP Chuẩn Hóa',
    desc: 'Nguyên tắc thép, chuẩn hóa quy trình vận hành, giám sát SLA 99% nghiêm ngặt và kiểm soát rủi ro hệ thống.',
    boxLabel: 'TRỌNG TÂM QUẢN TRỊ:',
    boxContent: 'SOP, KPI, SLA 99%, Quality Assurance & Kiểm Soát Rủi Ro',
    footer: 'Phong Cách: Kỷ Luật & Chính Trực',
    accentBar: 'linear-gradient(90deg, #0ea5e9, #3b82f6, #6366f1)',
    accentColor: '#0284c7',
    darkAccentColor: '#38bdf8',
  },
  {
    hanzi: '水',
    palaceBadge: 'Cung Thiên Di',
    icon: Droplet,
    title: 'Hành Thủy Linh Hoạt • Đa Kênh',
    desc: 'Hòa nhập dòng chảy Omnichannel, giao tiếp mềm mỏng, giải quyết khiếu nại êm thấm và xoa dịu khách hàng.',
    boxLabel: 'TRỌNG TÂM QUẢN TRỊ:',
    boxContent: 'Omnichannel, CRM, AI Gen, Data Analytics & Xử Lý Khiếu Nại',
    footer: 'Phong Cách: Nhạy Bén Số & Tinh Gọn',
    accentBar: 'linear-gradient(90deg, #14b8a6, #06b6d4, #10b981)',
    accentColor: '#0d9488',
    darkAccentColor: '#2dd4bf',
  },
  {
    hanzi: '木',
    palaceBadge: 'Cung Nô Bộc',
    icon: Sprout,
    title: 'Hành Mộc Phát Triển • Nhân Tâm',
    desc: 'Ươm mầm nhân tài, đào tạo kỹ năng thấu cảm và bồi dưỡng văn hóa gắn kết 150+ nhân sự phụng sự bền vững.',
    boxLabel: 'TRỌNG TÂM QUẢN TRỊ:',
    boxContent: 'Training, Coaching 1-on-1, Văn Hóa Gắn Kết 150+ Nhân Sự',
    footer: 'Phong Cách: Thấu Cảm & Phát Triển',
    accentBar: 'linear-gradient(90deg, #10b981, #84cc16, #fbbf24)',
    accentColor: '#059669',
    darkAccentColor: '#34d399',
  },
  {
    hanzi: '火',
    palaceBadge: 'Cung Mệnh',
    icon: Flame,
    title: 'Hành Hỏa Nhiệt Huyết • Tiên Phong AI',
    desc: 'Thắp lửa đam mê, tiên phong ứng dụng AI Agent Workflows và lan tỏa tinh thần đổi mới sáng tạo mỗi ngày.',
    boxLabel: 'TRỌNG TÂM QUẢN TRỊ:',
    boxContent: 'AI Agent Workflows, CSAT, NPS, FCR & Đổi Mới Sáng Tạo',
    footer: 'Phong Cách: Quyết Đoán & Tận Tâm',
    accentBar: 'linear-gradient(90deg, #f43f5e, #ec4899, #ef4444)',
    accentColor: '#e11d48',
    darkAccentColor: '#fb7185',
  },
  {
    hanzi: '土',
    palaceBadge: 'Tài Bạch • Phúc Đức',
    icon: Landmark,
    title: 'Hành Thổ Bền Vững • Dữ Liệu Thực Chứng',
    desc: 'Nền móng vững chắc từ hệ thống báo cáo BI Realtime, giữ trọn chữ Tín và bảo vệ uy tín thương hiệu doanh nghiệp.',
    boxLabel: 'TRỌNG TÂM QUẢN TRỊ:',
    boxContent: 'BI Realtime, Cost-to-Serve, BCP & Bảo Vệ Uy Tín Thương Hiệu',
    footer: 'Phong Cách: Điềm Tĩnh & Bền Vững',
    accentBar: 'linear-gradient(90deg, #f59e0b, #f97316, #eab308)',
    accentColor: '#d97706',
    darkAccentColor: '#fbbf24',
  },
  {
    hanzi: '合',
    palaceBadge: 'Ngũ Hành Toàn Diện',
    icon: Sparkles,
    title: 'Mô Hình Điều Hành Tích Hợp',
    desc: 'Quy trình (Kim) tạo chuẩn mực · Công nghệ (Thủy) tạo hiệu suất · Con người (Mộc) tạo nội lực · Trải nghiệm (Hỏa) tạo giá trị · Nền tảng (Thổ) tạo sự trường tồn.',
    boxLabel: 'TRIẾT LÝ CỐT LÕI:',
    boxContent: 'Thuận Tự Nhiên Để Quản Trị Bền Vững & Chuẩn Hóa Xuất Sắc',
    footer: 'Đồng Bộ 5 Trụ Cột Vận Hành',
    accentBar: 'linear-gradient(90deg, #0ea5e9, #14b8a6, #9333ea)',
    accentColor: '#7c3aed',
    darkAccentColor: '#c084fc',
  },
];

const ACTION_PHILOSOPHY_CARDS_SILENT = [
  {
    title: 'Tư Duy Bằng Chiến Lược',
    icon: Target,
    desc: 'Xây dựng tầm nhìn dài hạn, định hình mô hình vận hành bền vững và dự báo chuẩn xác các xu thế chuyển dịch thị trường.',
  },
  {
    title: 'Dẫn Dắt Bằng Dữ Liệu',
    icon: Target,
    desc: 'Mọi quyết định, cải tiến và tối ưu hóa quy trình đều dựa trên số liệu thực chứng minh bạch, khách quan và khoa học.',
  },
  {
    title: 'Thấu Cảm Bằng Trái Tim',
    icon: Target,
    desc: 'Đặt trải nghiệm khách hàng và giá trị con người làm trọng tâm, lắng nghe đa chiều và thấu hiểu sâu sắc từng điểm chạm.',
  },
  {
    title: 'Lấy Chân Lý Làm Gốc',
    icon: Compass,
    desc: 'Mọi quyết sách đều dựa trên sự thật khách quan, dữ liệu minh bạch và giá trị đạo đức bền vững.',
  },
  {
    title: 'Lấy Hành Động Làm Đường',
    icon: Sparkles,
    desc: 'Không dừng lại ở lý thuyết suông; kiên trì thực thi, tối ưu từng quy trình và từng điểm chạm mỗi ngày.',
  },
  {
    title: 'Lấy Kết Quả Làm Thước Đo',
    icon: Award,
    desc: 'Đo lường thành công bằng sự hài lòng của khách hàng (CSAT), hiệu quả chi phí (Cost-to-Serve) và sự trưởng thành của đội ngũ.',
  },
];

const ZODIAC_TWELVE_ORDER = [
  { id: 'ty', chi: 'Tý', name: 'Tý', emoji: '🐀', defaultYear: '1984' },
  { id: 'suu', chi: 'Sửu', name: 'Sửu', emoji: '🐂', defaultYear: '1985' },
  { id: 'dan', chi: 'Dần', name: 'Dần', emoji: '🐅', defaultYear: '1986' },
  { id: 'mao', chi: 'Mão', name: 'Mão', emoji: '🐇', defaultYear: '1987' },
  { id: 'thin', chi: 'Thìn', name: 'Thìn', emoji: '🐉', defaultYear: '1988' },
  { id: 'ty_snake', chi: 'Tỵ', name: 'Tỵ', emoji: '🐍', defaultYear: '1989' },
  { id: 'ngo', chi: 'Ngọ', name: 'Ngọ', emoji: '🐎', defaultYear: '1990' },
  { id: 'mui', chi: 'Mùi', name: 'Mùi', emoji: '🐐', defaultYear: '1991' },
  { id: 'than', chi: 'Thân', name: 'Thân', emoji: '🐒', defaultYear: '1992' },
  { id: 'dau', chi: 'Dậu', name: 'Dậu', emoji: '🐓', defaultYear: '1993' },
  { id: 'tuat', chi: 'Tuất', name: 'Tuất', emoji: '🐕', defaultYear: '1994' },
  { id: 'hoi', chi: 'Hợi', name: 'Hợi', emoji: '🐖', defaultYear: '1995' },
];

const ZODIAC_WORK_MATCHES_SILENT = [
  {
    id: 'ty',
    chi: 'Tý',
    name: 'Tuổi Tý',
    yearDetail: '1984 • Giáp Tý (1984, 1996, 2008)',
    nguHanh: 'Ngũ hành: Đồng Khí Tri Kỷ (Bản mệnh Hải Trung Kim)',
    badge: 'Đồng Hành Bản Mệnh • 85% Đồng Điệu',
    role: 'Vai trò: Cộng sự chuyên môn & Cố vấn nội bộ',
    summary:
      'Cùng bước sóng tư duy, dễ thấu hiểu và chia sẻ khối lượng công việc. Phù hợp trong Ban thư ký, kiến trúc hệ thống và cố vấn nội bộ.',
    pros: 'Đồng điệu cao về tư duy logic, phân tích hệ thống sắc sảo và kỷ luật thực thi quy chuẩn.',
    cons: 'Cần phân công nhiệm vụ cụ thể và rõ người chịu trách nhiệm cuối cùng để tránh giẫm chân lên nhau.',
    advice: 'Phân định Owner rõ ràng từng đầu việc và khuyến khích phản biện đa chiều để tối ưu giải pháp.',
  },
  {
    id: 'suu',
    chi: 'Sửu',
    name: 'Tuổi Sửu',
    yearDetail: '1985 • Ất Sửu (1985, 1997, 2009)',
    nguHanh: 'Ngũ hành: Lục Hợp Thổ Sinh Kim (96% Hòa Hợp)',
    badge: 'Lục Hợp (Tý - Sửu) • Vững Chãi & Kỷ Luật',
    role: 'Vai trò: Giám sát Vận hành, QA & Hậu cần dự án',
    summary:
      'Tý – Sửu Lục Hợp tạo nên sự gắn kết vững bền. Sự trung thành, kiên định và tỉ mỉ của tuổi Sửu tạo thành điểm tựa vững chắc cho khâu thực thi quy trình SOP.',
    pros: 'Quản trị tài chính minh bạch, kiểm soát rủi ro cực tốt và tối ưu hóa chi phí (Cost-to-Serve); hai bên bổ trợ chặt chẽ, ít xung đột.',
    cons: 'Sửu hơi thận trọng, có thể làm chậm tốc độ nếu Tý muốn bứt phá công nghệ nhanh.',
    advice: 'Cặp đôi hoàn hảo cho ban điều hành kiểm soát chất lượng, giám sát vận hành (Supervisors) và tuân thủ SOP.',
  },
  {
    id: 'dan',
    chi: 'Dần',
    name: 'Tuổi Dần',
    yearDetail: '1986 • Bính Dần (1986, 1998, 2010)',
    nguHanh: 'Ngũ hành: Thủy Sinh Mộc Tiên Phong (80% Tích Cực)',
    badge: 'Tương Trợ Đồng Hành • Tiên Phong Mở Đường',
    role: 'Vai trò: Phát triển Kinh doanh (BD) & Marketing',
    summary:
      'Tuổi Dần dũng cảm, quyết liệt mở đường cho các dự án mới. Người tuổi Tý hỗ trợ hậu phương bằng quy trình và hệ thống kiểm soát chất lượng, tạo đà bứt phá vững vàng.',
    pros: 'Kết hợp sức mạnh tiên phong mở rộng thị trường của Dần với nền tảng vận hành chuẩn mực của Tý.',
    cons: 'Dần hành động tốc độ cao, cần thống nhất trước các tiêu chuẩn SLA để tránh quá tải tuyến sau.',
    advice: 'Giao Dần mũi nhọn phát triển kinh doanh & mở thị trường; Tý chuẩn hóa quy trình tiếp nhận và hậu cần.',
  },
  {
    id: 'mao',
    chi: 'Mão',
    name: 'Tuổi Mão',
    yearDetail: '1987 • Đinh Mão (1975, 1987, 1999)',
    nguHanh: 'Ngũ hành: Vô Lễ Chi Hình (60% Cần Minh Bạch)',
    badge: 'Tương Hình (Tý - Mão) • Tinh Tế Giao Tiếp',
    role: 'Vai trò: Bộ phận độc lập & Thiết kế trải nghiệm',
    summary:
      'Cần tôn trọng phong cách làm việc riêng biệt của nhau, lấy quy chuẩn công ty, văn bản minh bạch và hiệu quả công việc làm thước đo chung.',
    pros: 'Tuổi Mão khéo léo, tinh tế trong giao tiếp mềm và chăm sóc cảm xúc khách hàng.',
    cons: 'Dễ phát sinh khác biệt trong cách diễn đạt hoặc kỳ vọng nếu thiếu quy chuẩn đánh giá rõ ràng.',
    advice: 'Phân tách mảng phụ trách độc lập, giao tiếp bằng văn bản và dùng số liệu KPI khách quan làm chuẩn chung.',
  },
  {
    id: 'thin',
    chi: 'Thìn',
    name: 'Tuổi Thìn',
    yearDetail: '1988 • Mậu Thìn (1976, 1988, 2000)',
    nguHanh: 'Ngũ hành: Tam Hợp Thủy Cục (Đại cát · 98% Rất Hợp)',
    badge: 'Tam Hợp (Thân - Tý - Thìn) • Vĩ Mô & Uy Quyền',
    role: 'Vai trò: Hội đồng Quản trị & Lãnh đạo định hướng',
    summary:
      'Thìn và Tý nằm trong Tam Hợp Thủy cục tối cao. Tuổi Thìn mang tầm vóc bao quát và uy lực lãnh đạo lớn, kết hợp với sự bền bỉ, chi tiết của tuổi Tý sẽ hiện thực hóa các chiến lược vận hành quy mô hàng trăm nhân sự.',
    pros: 'Tạo sức mạnh tổng lực trong việc hoạch định chiến lược dài hạn và điều hành các hệ thống quy mô lớn đạt hiệu quả tối ưu.',
    cons: 'Cả hai đều có tầm nhìn và chủ kiến mạnh, cần thống nhất mục tiêu chung để tránh tranh luận định hướng.',
    advice: 'Thìn đứng đầu các sáng kiến mở rộng thị trường & định hướng vĩ mô, Tý kiểm soát kiến trúc vận hành cốt lõi.',
  },
  {
    id: 'ty_snake',
    chi: 'Tỵ',
    name: 'Tuổi Tỵ',
    yearDetail: '1989 • Kỷ Tỵ (1977, 1989, 2001)',
    nguHanh: 'Ngũ hành: Hỏa Khắc Kim Tương Kiềm (78% Cân Nhắc)',
    badge: 'Bình Hòa • Uyển Chuyển & Khéo Léo',
    role: 'Vai trò: Nghiên cứu Sản phẩm (R&D) & Đàm phán',
    summary:
      'Sự sắc sảo, uyển chuyển của tuổi Tỵ kết hợp ăn ý với sự điềm đạm của Giáp Tý trong nghiên cứu sản phẩm, chiến lược cạnh tranh và các mối quan hệ đối ngoại.',
    pros: 'Giải quyết các vấn đề khủng hoảng, phân tích đối thủ và đàm phán hợp đồng lớn rất uyển chuyển.',
    cons: 'Cần sự minh bạch thông tin định kỳ để duy trì sự đồng bộ và lòng tin tuyệt đối.',
    advice: 'Phù hợp giao phó các công việc R&D, chiến lược cạnh tranh và đàm phán đối tác chiến lược.',
  },
  {
    id: 'ngo',
    chi: 'Ngọ',
    name: 'Tuổi Ngọ',
    yearDetail: '1990 • Canh Ngọ (1978, 1990, 2002)',
    nguHanh: 'Ngũ hành: Tương Xung Thủy - Hỏa (Bổ khuyết tốc độ)',
    badge: 'Tương Xung • Tốc Độ & Linh Hoạt',
    role: 'Vai trò: Kinh doanh tuyến đầu & Đối ngoại',
    summary:
      'Tý – Ngọ xung khắc trực diện: một bên trầm tĩnh chiến lược, một bên phóng khoáng tốc độ cao. Khi phân định rõ ranh giới sẽ tạo lực đẩy mạnh mẽ.',
    pros: 'Nếu phân định rạch ròi không gian làm việc, Ngọ mang lại nguồn năng lượng bùng nổ cho kinh doanh tuyến đầu.',
    cons: 'Dễ xảy ra bất đồng quan điểm trong cách vận hành chi tiết và nhịp độ xử lý.',
    advice: 'Tôn trọng thế mạnh của nhau: Ngọ đánh bắt thị trường tốc độ cao, Tý hậu thuẫn hệ thống và kiểm soát SLA.',
  },
  {
    id: 'mui',
    chi: 'Mùi',
    name: 'Tuổi Mùi',
    yearDetail: '1991 • Tân Mùi (1979, 1991, 2003)',
    nguHanh: 'Ngũ hành: Thổ Sinh Kim (Tương Hại Tý - Mùi)',
    badge: 'Tương Hại • Thấu Cảm & Tận Tâm',
    role: 'Vai trò: Thiết kế dịch vụ & Hỗ trợ tuyến đầu',
    summary:
      'Người tuổi Mùi chu đáo, tận tâm và giàu lòng trắc ẩn; bản mệnh Thổ bồi đắp cho Kim nhưng cần quy trình giao việc rạch ròi để tránh hiểu nhầm.',
    pros: 'Tận tụy trong chăm sóc điểm chạm dịch vụ, giữ hòa khí và hỗ trợ đồng đội nhiệt tình.',
    cons: 'Nhạy cảm với áp lực phê bình trực diện nếu thiếu khung phản hồi xây dựng.',
    advice: 'Ghi nhận cam kết bằng đầu việc (task) minh bạch và tạo môi trường trao đổi cởi mở, an toàn.',
  },
  {
    id: 'than',
    chi: 'Thân',
    name: 'Tuổi Thân',
    yearDetail: '1992 • Nhâm Thân (1980, 1992, 2004)',
    nguHanh: 'Ngũ hành: Đồng hành Kim (Cộng hưởng, cùng tần số)',
    badge: 'Tam Hợp • Đổi Mới & Trí Tuệ',
    role: 'Vai trò: Công nghệ & Giải pháp thông minh',
    summary:
      'Thuộc bộ Tam Hợp (Thân – Tý – Thìn). Thân nổi bật với sự thông minh, tháo vát và thích ứng cực nhanh với công nghệ mới, là cộng sự đắc lực trong chuyển đổi số của Giáp Tý.',
    pros: 'Sự sáng tạo linh hoạt của Thân kết hợp với tư duy bài bản của Tý giúp biến ý tưởng công nghệ (CRM, AI) thành hệ thống vận hành thực tế.',
    cons: 'Thân thích sự mới mẻ nên đôi khi giảm hứng thú với các công việc duy trì sự ổn định đi lặp lại.',
    advice: 'Giao cho Thân phụ trách các dự án đổi mới, cải tiến mô hình; Tý hỗ trợ chuẩn hóa quy trình chuyển giao.',
  },
  {
    id: 'dau',
    chi: 'Dậu',
    name: 'Tuổi Dậu',
    yearDetail: '1993 • Quý Dậu (1981, 1993, 2005)',
    nguHanh: 'Ngũ hành: Lưỡng Kim Thành Khí (Tương Phá Nhẹ)',
    badge: 'Đồng Hành Kim • Kỷ Luật & Chính Xác',
    role: 'Vai trò: Kiểm soát chất lượng (QA/QC) & Phân tích BI',
    summary:
      'Cùng mang hành Kim sắc bén, đề cao tính chuẩn xác và tỉ mỉ từng chi tiết trong quy trình vận hành và đo lường số liệu.',
    pros: 'Kiểm soát chất lượng chặt chẽ, minh bạch số liệu và giảm thiểu tối đa sai sót vận hành.',
    cons: 'Cả hai đều kỹ tính nên dễ tranh luận sâu về chi tiết kỹ thuật nếu chưa chốt tiêu chí nghiệm thu.',
    advice: 'Thống nhất tiêu chí nghiệm thu định lượng (Acceptance Criteria) ngay từ đầu dự án.',
  },
  {
    id: 'tuat',
    chi: 'Tuất',
    name: 'Tuổi Tuất',
    yearDetail: '1994 • Giáp Tuất (1982, 1994, 2006)',
    nguHanh: 'Ngũ hành: Thổ Sinh Kim · Trung Tín Vững Vàng',
    badge: 'Bình Hòa • Bảo Mật & Tuân Thủ',
    role: 'Vai trò: Quản trị rủi ro & Giám sát tuân thủ',
    summary:
      'Tuổi Tuất đề cao chữ Tín, tinh thần trách nhiệm hậu phương và tuân thủ nghiêm ngặt các chuẩn mực an toàn vận hành.',
    pros: 'Giữ vững hậu phương an toàn, trung thành với mục tiêu chung và giám sát tuân thủ chặt chẽ.',
    cons: 'Thận trọng trước các thay đổi đột ngột nếu chưa có dữ liệu chứng minh tính an toàn.',
    advice: 'Cung cấp cơ sở dữ liệu và đánh giá rủi ro rõ ràng trước mỗi đợt cải tiến hệ thống.',
  },
  {
    id: 'hoi',
    chi: 'Hợi',
    name: 'Tuổi Hợi',
    yearDetail: '1995 • Ất Hợi (1983, 1995, 2007)',
    nguHanh: 'Ngũ hành: Kim sinh Thủy (Tương sinh thuận lợi)',
    badge: 'Tương Sinh • Nhân Văn & Gắn Kết',
    role: 'Vai trò: Chăm sóc khách hàng & Nhân sự',
    summary:
      'Hợi mang tính Thủy thuần hòa, rất hợp với nạp âm Hải Trung Kim của Giáp Tý, tạo sự hài hòa và gắn kết đội ngũ bền chặt.',
    pros: 'Xây dựng văn hóa đội ngũ gắn kết, thấu cảm và chăm sóc khách hàng xuất sắc (CSAT cao).',
    cons: 'Thiếu sự quyết đoán mạnh mẽ trong các quyết định cắt giảm hoặc tái cấu trúc nhân sự.',
    advice: 'Hợi phụ trách trải nghiệm con người và CSKH, Tý định hướng chiến lược và kỷ luật vận hành.',
  },
];

const SCROLL_CHAPTERS = [
  { id: 0, shortTitle: '01. Hồ sơ tử vi', title: '1. Hồ Sơ Tử Vi', subtitle: 'Giáp Tý 1984 · Hải Trung Kim · Đoài Kim', startRatio: 0.0, endRatio: 0.2 },
  { id: 1, shortTitle: '02. Quản trị', title: '2. Phong Cách Quản Trị', subtitle: '4 Trụ Cột Quản Trị & Điều Hành', startRatio: 0.2, endRatio: 0.4 },
  { id: 2, shortTitle: '03. Chân dung', title: '3. Chân Dung Công Việc', subtitle: 'Lục Cung Trọng Yếu (Tam Hợp Thân – Tý – Thìn)', startRatio: 0.4, endRatio: 0.6 },
  { id: 3, shortTitle: '04. Ngũ hành', title: '4. Kỹ Năng Ngũ Hành', subtitle: 'Hệ Thống Quản Trị Đa Chiều (Kim - Thủy - Mộc - Hỏa - Thổ)', startRatio: 0.6, endRatio: 0.8 },
  { id: 4, shortTitle: '05. Triết lý', title: '5. Triết Lý Lãnh Đạo', subtitle: '6 Trụ Cột Triết Lý Hành Động', startRatio: 0.8, endRatio: 1.001 },
  { id: 5, shortTitle: '06. Công cụ tra cứu', title: '6. Công Cụ Tra Cứu', subtitle: 'Tra Cứu 12 Con Giáp & Đối Chiếu Giáp Tý 1984', startRatio: 0.18, endRatio: 0.35 },
];

const MANAGEMENT_PILLARS = [
  {
    code: '2.1',
    title: 'Chiến Lược & Kiến Trúc Hệ Thống',
    basis: 'Tam Hợp Thân - Tý - Thìn · Cung Quan Lộc',
    tag: 'Tầm Nhìn Vận Hành',
    desc: 'Nhìn tổng thể bài toán sự nghiệp, tái cấu trúc quy trình và thiết kế lộ trình vận hành có tính mở rộng, tránh lối mòn chắp vá.',
    highlights: [
      'Quy hoạch lộ trình dài hạn',
      'Tư duy hệ thống & nhận diện điểm nghẽn',
      'Chốt hướng ở thời điểm then chốt',
    ],
  },
  {
    code: '2.2',
    title: 'Bản Lĩnh & Phân Tích Gốc Rễ',
    basis: 'Hải Trung Kim · Nội Lực Kín Đáo',
    tag: 'Vững Vàng Áp Lực',
    desc: 'Giữ sự điềm tĩnh khi xử lý sự cố phức tạp hoặc áp lực cao; ưu tiên bóc tách nguyên nhân gốc rễ và bảo toàn chữ tín hơn phô trương.',
    highlights: [
      'Bình tĩnh trước biến động',
      'Phân tích Root Cause sắc bén',
      'Giữ cam kết & bảo mật cao',
    ],
  },
  {
    code: '2.3',
    title: 'Kỷ Luật Chuẩn Hóa & Dữ Liệu',
    basis: 'Kim Tứ Cục · Quản Trị Thực Chứng',
    tag: 'Minh Bạch & Chính Xác',
    desc: 'Chuẩn hóa trách nhiệm, tiêu chí nghiệm thu và nhịp đo lường minh bạch để đội ngũ vận hành nhất quán, giảm lãng phí nguồn lực.',
    highlights: [
      'Rõ vai trò & tiêu chí đầu ra',
      'Quyết định dựa trên số liệu',
      'Tối ưu nguồn lực & hiệu suất',
    ],
  },
  {
    code: '2.4',
    title: 'Kết Nối Nhân Tài & Phối Hợp',
    basis: 'Thiên Can Giáp · Thu Phục Đồng Đội',
    tag: 'Đồng Thuận Cao',
    desc: 'Lắng nghe đa chiều, trao quyền đúng sở trường và dung hòa lợi ích giữa các bộ phận để tạo sự đồng thuận trong thực thi.',
    highlights: [
      'Trao quyền theo năng lực',
      'Đối thoại thẳng thắn, xây dựng',
      'Gắn kết đội ngũ liên phòng ban',
    ],
  },
];

const SIX_CAREER_PALACES = [
  {
    name: '1. Cung Mệnh (Tý) — Bản Sắc Điều Hành',
    stars: '★ Hải Trung Kim · ★ Thiên Phủ · ★ Hóa Khoa',
    analysis: 'Chủ về trí phân tích, sự điềm đạm và chữ tín; giúp giữ nhịp điều hành ổn định và đánh giá vấn đề khách quan.',
    focus: 'Tư duy phân tích & điềm tĩnh; Trọng chữ tín & nguyên tắc.',
  },
  {
    name: '2. Cung Quan Lộc (Thìn) — Trọng Tâm Sự Nghiệp',
    stars: '★ Thái Âm · ★ Văn Xương · ★ Thiên Khôi',
    analysis: 'Vượng khi vận hành hệ thống quy mô, chuẩn hóa dịch vụ và ứng dụng công nghệ để nâng cao năng lực tổ chức.',
    focus: 'Vận hành dịch vụ & quy trình; Chuyển đổi số CRM & AI.',
  },
  {
    name: '3. Cung Tài Bạch (Thân) — Hiệu Quả Nguồn Lực',
    stars: '★ Thiên Đồng · ★ Lộc Tồn · ★ Hóa Lộc',
    analysis: 'Tài lộc gắn với kỷ luật ngân sách và tối ưu chi phí vận hành, tạo giá trị thặng dư thực chất thay vì chạy theo rủi ro ngắn hạn.',
    focus: 'Tối ưu chi phí phục vụ; Quản trị ngân sách minh bạch.',
  },
  {
    name: '4. Cung Thiên Di (Ngọ) — Thích Ứng & Đối Ngoại',
    stars: '★ Thất Sát · ★ Thiên Mã · ★ Quý Nhân',
    analysis: 'Dễ hòa nhập môi trường đa chức năng, làm việc với đối tác/công nghệ mới và chuyển hóa áp lực thị trường thành cơ hội.',
    focus: 'Thích ứng nhanh mô hình mới; Kết nối đối tác & đa kênh.',
  },
  {
    name: '5. Cung Nô Bộc (Tỵ) — Đội Ngũ & Cộng Sự',
    stars: '★ Tả Phù · ★ Hữu Bật · ★ Thiên Đức',
    analysis: 'Phát huy sức mạnh tập thể khi có cơ chế phân quyền rõ, huấn luyện thực chiến và nuôi dưỡng nhân sự kế thừa.',
    focus: 'Huấn luyện & trao quyền; Xây dựng đội ngũ kế thừa.',
  },
  {
    name: '6. Cung Phúc Đức (Dần) — Nền Tảng Đạo Nghề',
    stars: '★ Thiên Phúc · ★ Thiên Quan · ★ Long Trì',
    analysis: 'Giữ vững chuẩn mực đạo đức nghề nghiệp và sự công bằng nội bộ, giúp tập thể bền bỉ qua các giai đoạn chuyển tiếp.',
    focus: 'Minh bạch & công bằng; Bền bỉ qua giai đoạn chuyển giao.',
  },
];

const SIX_ACTION_PRINCIPLES = [
  { title: '1. Tư Duy Bằng Chiến Lược', desc: 'Định hình bài toán dài hạn và cấu trúc vận hành trước khi mở rộng quy mô thực thi.' },
  { title: '2. Dẫn Dắt Bằng Dữ Liệu', desc: 'Chốt phương án và đánh giá hiệu quả dựa trên số liệu thực chứng, hạn chế cảm tính.' },
  { title: '3. Thấu Cảm Bằng Trái Tim', desc: 'Hiểu áp lực thực tế của khách hàng và tuyến đầu để thiết kế giải pháp khả thi, nhân văn.' },
  { title: '4. Lấy Chân Lý Làm Gốc', desc: 'Báo cáo trung thực, đối diện đúng vấn đề và giữ chuẩn mực nghề nghiệp nhất quán.' },
  { title: '5. Lấy Hành Động Làm Đường', desc: 'Triển khai từng bước rõ ràng, kiểm thử và cải tiến liên tục thay vì trì hoãn vì hoàn hảo.' },
  { title: '6. Lấy Kết Quả Làm Thước Đo', desc: 'Đo bằng chất lượng dịch vụ, hiệu quả chi phí vận hành và năng lực tự chủ của đội ngũ.' },
];

const FIVE_ELEMENTS_SKILLS = [
  {
    element: '金 Kim',
    palace: 'Cung Quan Lộc',
    title: 'Chuẩn Hóa & Kỷ Luật',
    desc: 'Thiết lập khung quy trình, phân quyền rõ ràng và kiểm soát chất lượng đồng nhất.',
    apps: 'SOP, SLA, QA & chuẩn hóa vận hành',
    core: 'Kỷ luật & chính xác',
    accent: '#d97706',
    darkAccent: '#f0c674',
  },
  {
    element: '水 Thủy',
    palace: 'Cung Thiên Di',
    title: 'Công Nghệ & Dòng Chảy',
    desc: 'Tự động hóa điểm chạm, kết nối dữ liệu đa kênh và rút ngắn thời gian xử lý.',
    apps: 'CRM, AI hỗ trợ, Omnichannel & BI',
    core: 'Nhanh nhạy & tinh gọn',
    accent: '#0284c7',
    darkAccent: '#6be8f5',
  },
  {
    element: '木 Mộc',
    palace: 'Cung Nô Bộc',
    title: 'Con Người & Kế Thừa',
    desc: 'Đào tạo thực chiến, coaching đúng điểm nghẽn và phát triển năng lực tự chủ cho nhân sự.',
    apps: 'Coaching, onboarding & lộ trình nghề',
    core: 'Thấu cảm & phát triển',
    accent: '#16a34a',
    darkAccent: '#7ce39c',
  },
  {
    element: '火 Hỏa',
    palace: 'Cung Mệnh',
    title: 'Trải Nghiệm & Xử Lý',
    desc: 'Tăng tốc phản hồi các tình huống nóng, giải quyết dứt điểm ngay lần chạm đầu tiên.',
    apps: 'Xử lý điểm nóng, FCR & trải nghiệm CX',
    core: 'Quyết đoán & tận tâm',
    accent: '#dc2626',
    darkAccent: '#ff8a7a',
  },
  {
    element: '土 Thổ',
    palace: 'Tài Bạch • Phúc Đức',
    title: 'Chi Phí & Nền Tảng',
    desc: 'Cân đối ngân sách, kiểm soát rủi ro vận hành và duy trì tính liên tục của hệ thống.',
    apps: 'Tối ưu chi phí, quản trị rủi ro & BCP',
    core: 'Ổn định & bền vững',
    accent: '#b45309',
    darkAccent: '#e5c17b',
  },
  {
    element: '合 Hợp Nhất',
    palace: 'Ngũ Hành Vận Hành',
    title: 'Vận Hành Cân Bằng',
    desc: 'Kim giữ chuẩn mực, Thủy tăng tốc độ, Mộc nuôi con người, Hỏa giữ nhịp trải nghiệm, Thổ bảo toàn nền tảng.',
    apps: 'Đồng bộ quy trình – công nghệ – con người',
    core: 'Hiệu quả toàn diện',
    accent: '#0d9488',
    darkAccent: '#a8fbff',
  },
];

const ZODIAC_HIGH_COMPATIBILITY = [
  {
    name: 'Tuổi Sửu (Lục Hợp · Trụ cột vận hành)',
    role: 'Đối tác chiến lược - Thực thi',
    strength: 'Giáp Tý định hướng và thiết kế mô hình; Sửu đảm bảo tuân thủ, bám sát deadline và giữ vững vận hành.',
    note: 'Sửu ưa quy trình ổn định, cần thời gian thích nghi khi đổi mới công nghệ nhanh.',
    advice: 'Phân vai rõ ràng: một bên mở đường đổi mới, một bên giữ nhịp và bảo vệ chất lượng chuẩn mực.',
  },
  {
    name: 'Tuổi Thìn (Tam Hợp · Kiến tạo tầm nhìn)',
    role: 'Mở rộng quy mô & Dẫn dắt',
    strength: 'Thìn định hướng thị trường và tạo động lực; Tý thiết lập bộ máy quy trình và công nghệ vận hành chuẩn xác.',
    note: 'Cần kiểm soát chi tiết nguồn lực tài chính để tránh mở rộng quá đà.',
    advice: 'Cùng xây dựng Roadmap dài hạn, tổ chức review định kỳ để kiểm soát ngân sách và tiến độ.',
  },
  {
    name: 'Tuổi Thân (Tam Hợp · Đổi mới & Trí tuệ)',
    role: 'Công nghệ & Giải pháp thông minh',
    strength: 'Sự sáng tạo linh hoạt của Thân kết hợp với tư duy bài bản của Tý giúp biến ý tưởng công nghệ (CRM, AI) thành hệ thống vận hành thực tế.',
    note: 'Thân thích sự mới mẻ, đôi khi giảm hứng thú với các công việc duy trì lặp đi lặp lại.',
    advice: 'Giao Thân phụ trách dự án đổi mới, cải tiến mô hình; Tý hỗ trợ chuẩn hóa quy trình chuyển giao.',
  },
];

const ZODIAC_OTHER_GROUPS = [
  {
    group: 'Nhóm Bình Hòa & Đồng Chi',
    items: [
      'Tuổi Tý (Đồng Chi): Phản biện & Tối ưu giải pháp — phân định Owner rõ ràng, khuyến khích phản biện trái chiều.',
      'Tuổi Dần (Bình Hòa): Mở rộng thị trường & Đột phá — trao quyền theo mục tiêu cam kết (Outcome-based) và thống nhất KPI/SLA.',
      'Tuổi Tỵ (Bình Hòa): Đàm phán & Quản trị rủi ro — hiệu quả xử lý khủng hoảng, thiết lập điểm chạm thông tin hàng tuần.',
      'Tuổi Tuất (Bình Hòa): Bảo mật & Giám sát tuân thủ — cung cấp cơ sở lý luận và đánh giá rủi ro rõ ràng trước cải tiến lớn.',
      'Tuổi Hợi (Bình Hòa): Văn hóa doanh nghiệp & Hậu cần — tạo không khí hòa nhã, giữ chân nhân tài.',
    ],
  },
  {
    group: 'Nhóm Cần Điều Phối & Minh Bạch Quy Trình (Xung / Hình / Hại / Phá)',
    items: [
      'Tuổi Mão (Tương Hình): Phát triển dịch vụ & Chăm sóc — giao tiếp rõ bằng văn bản và phản hồi dựa trên số liệu khách quan.',
      'Tuổi Ngọ (Tương Xung): Tốc độ & Thực chiến — dùng dữ liệu làm trọng tài, tách rõ thực chiến thị trường (Ngọ) và điều phối (Tý).',
      'Tuổi Mùi (Tương Hại): Trải nghiệm khách hàng & Thiết kế — tạo môi trường an toàn tâm lý, ghi nhận cam kết bằng task rõ ràng.',
      'Tuổi Dậu (Tương Phá): Kiểm soát chất lượng (QA/QC) — thống nhất tiêu chí nghiệm thu định lượng (Acceptance Criteria) từ đầu.',
    ],
  },
  {
    group: 'Quy Tắc Đối Chiếu Ngũ Hành Với Bản Mệnh Kim (1984)',
    items: [
      'Mệnh Thổ: Thổ sinh Kim (Được tương trợ, bồi đắp) · Mệnh Kim: Đồng hành Kim (Cộng hưởng, cùng tần số).',
      'Mệnh Thủy: Kim sinh Thủy (Chủ động hỗ trợ, trao quyền) · Mệnh Hỏa: Hỏa khắc Kim (Cần dung hòa, tránh va chạm).',
      'Mệnh Mộc: Kim khắc Mộc (Cần điều phối khéo, tránh áp đặt).',
    ],
  },
];

const DEPARTMENT_SYNERGY = [
  {
    name: '1. Kỹ Thuật & Công Nghệ (IT / System / AI)',
    score: 96,
    badge: 'Hỗ Trợ Rất Cao · Kim Sinh Thủy',
    element: 'Hành Thủy & Kim · Logic & Dữ liệu (水 / 金)',
    resonance: 'Dễ chuyển hóa yêu cầu vận hành thành bài toán hệ thống, luồng dữ liệu và tiêu chí nghiệm thu rõ ràng cho đội kỹ thuật.',
    strength: 'Tăng tốc tự động hóa quy trình, giảm thao tác thủ công và nâng độ tin cậy hệ thống.',
    balance: 'Làm rõ tiêu chí đầu vào/đầu ra và phạm vi thay đổi để tránh phát sinh chỉnh sửa giữa chừng.',
    kpis: 'Uptime hệ thống, Tỷ lệ tự động hóa, Thời gian xử lý sự cố.',
  },
  {
    name: '2. Vận Hành & Đảm Bảo Chất Lượng (Operations / QA)',
    score: 94,
    badge: 'Hỗ Trợ Cao · Thổ Sinh Kim',
    element: 'Hành Thổ & Kim · Quy chuẩn & Ổn định (土 / 金)',
    resonance: 'Phối hợp nhịp nhàng trong chuẩn hóa SOP, đánh giá chất lượng theo dữ liệu và cải tiến quy trình theo chu kỳ.',
    strength: 'Quy trình chặt chẽ, dễ đo lường hiệu suất và kiểm soát chi phí vận hành hiệu quả.',
    balance: 'Tránh cứng nhắc theo thủ tục khi gặp ngoại lệ thực tế đòi hỏi xử lý linh hoạt.',
    kpis: 'Điểm chuẩn QA, Tỷ lệ tuân thủ SLA, Chi phí trên mỗi lượt phục vụ.',
  },
  {
    name: '3. Chăm Sóc Khách Hàng & Trải Nghiệm (CSKH & CX)',
    score: 92,
    badge: 'Hỗ Trợ Cao · Dễ Đồng Thuận',
    element: 'Hành Mộc & Thủy · Thấu cảm & Kết nối (木 / 水)',
    resonance: 'Phù hợp để chuẩn hóa quy trình xử lý đa kênh, trao quyền giải quyết nhanh tại tuyến đầu và giảm tải áp lực ca trực.',
    strength: 'Dễ đồng bộ chuẩn phục vụ, giữ nhịp gắn kết đội ngũ và nâng mức độ hài lòng khách hàng.',
    balance: 'Kiểm soát quá tải cảm xúc ở các ca khiếu nại kéo dài và phân ca nghỉ hợp lý.',
    kpis: 'CSAT / NPS, FCR (Xử lý lần đầu), Tỷ lệ giữ chân nhân sự.',
  },
  {
    name: '4. Kinh Doanh & Phát Triển (Sales & BizDev)',
    score: 88,
    badge: 'Bổ Trợ Tốt · Cần Đồng Bộ Cam Kết',
    element: 'Hành Hỏa & Kim · Mục tiêu & Tốc độ (火 / 金)',
    resonance: 'Giữ sự cân bằng giữa tốc độ chốt mở rộng và năng lực đáp ứng thực tế của vận hành để bảo vệ uy tín dài hạn.',
    strength: 'Tăng khả năng giữ chân khách hàng sau bán và tạo hiệu ứng giới thiệu từ trải nghiệm tốt.',
    balance: 'Dễ lệch kỳ vọng nếu cam kết chào bán vượt năng lực hoặc quy trình tiếp nhận chưa đồng bộ.',
    kpis: 'Tỷ lệ duy trì khách hàng, Tỷ lệ gia hạn / tái sử dụng, Đúng cam kết bàn giao.',
  },
];

const PODCAST_NARRATION_SCRIPTS = {
  0: [
    'Mở đầu bản đồ sự nghiệp Nguyễn Hùng Thái, kim chỉ nam xuyên suốt chính là tư duy chiến lược, dẫn dắt bằng dữ liệu, thấu cảm bằng trái tim — lấy chân lý làm gốc, hành động làm đường, kết quả làm thước đo.',
    'Xét về tứ trụ dương lịch ngày 22 tháng 6 năm 1984 lúc 17 giờ: Giáp Tý, Canh Ngọ, Quý Dậu — tạo nên cấu trúc tư duy phân tích sắc sảo và mạch lạc.',
    'Tính theo âm lịch ngày 24 tháng 5 năm Giáp Tý, lá số hội tụ bộ Tam Hợp Thân - Tý - Thìn, mở ra tầm nhìn quy hoạch hệ thống quy mô lớn.',
    'Sinh vào giờ Quý Dậu từ 17 đến 19 giờ, đây là khung giờ vàng của tư duy tổng kết ca, rà soát chi tiết và tối ưu vận hành cuối ngày.',
    'Bản mệnh Hải Trung Kim — vàng ẩn dưới đáy biển — kết hợp cung Đoài Kim và Kim Tứ Cục, hướng đại cát Tây Bắc Sinh Khí, mang lại nội lực kín đáo và chuẩn mực kỷ luật bền bỉ.',
    'Sáu câu châm ngôn lãnh đạo cô đọng triết lý điều hành: dùng dữ liệu thực chứng soi đường quyết định, giữ trọn niềm tin ở từng điểm chạm dịch vụ.',
  ],
  1: [
    'Bước sang hồi hai, sáu cung cốt lõi định hình chân dung sự nghiệp: đầu tiên là Cung Mệnh tại Tý với Hải Trung Kim, Thiên Phủ và Hóa Khoa, chủ về sự điềm đạm và giữ trọn chữ tín.',
    'Thứ hai là Cung Quan Lộc tại Thìn có Thái Âm, Văn Xương và Thiên Khôi, cực vượng khi chuẩn hóa quy trình dịch vụ và ứng dụng chuyển đổi số CRM, AI.',
    'Thứ ba là Cung Tài Bạch tại Thân với Thiên Đồng, Lộc Tồn và Hóa Lộc, gắn liền với kỷ luật ngân sách và tối ưu chi phí phục vụ thực chất.',
    'Thứ tư là Cung Thiên Di tại Ngọ có Thất Sát, Thiên Mã và Quý Nhân, giúp thích ứng nhanh với mô hình đa kênh và chuyển hóa áp lực thị trường thành cơ hội.',
    'Thứ năm là Cung Nô Bộc tại Tỵ với Tả Phù, Hữu Bật, phát huy sức mạnh tập thể thông qua huấn luyện thực chiến và trao quyền đúng sở trường.',
    'Thứ sáu là Cung Phúc Đức tại Dần và sáu trụ cột hành động: giữ chuẩn mực công bằng, báo cáo trung thực và đo lường mọi nỗ lực bằng kết quả cuối cùng.',
  ],
  2: [
    'Ở hồi ba, kỹ năng quản trị được vận hành theo vòng tương sinh Ngũ Hành. Trước hết là hành Kim ở Cung Quan Lộc: thiết lập quy trình SOP, SLA và kiểm soát chất lượng QA chuẩn xác.',
    'Tiếp theo là hành Thủy ở Cung Thiên Di: khơi thông dòng chảy dữ liệu đa kênh, ứng dụng CRM và trí tuệ nhân tạo để rút ngắn thời gian xử lý.',
    'Thứ ba là hành Mộc ở Cung Nô Bộc: nuôi dưỡng và phát triển con người qua đào tạo thực chiến, coaching đúng điểm nghẽn để đội ngũ tự chủ.',
    'Thứ tư là hành Hỏa tại Cung Mệnh: tạo xung lực quyết đoán, xử lý dứt điểm các tình huống nóng ngay từ lần chạm đầu tiên.',
    'Thứ năm là hành Thổ ở Tài Bạch và Phúc Đức: cân đối ngân sách, quản trị rủi ro và giữ vững nền tảng vận hành liên tục.',
    'Cuối cùng là thế Hợp Nhất Ngũ Hành: đồng bộ hài hòa giữa quy trình chuẩn mực, công nghệ tinh gọn và con người tận tâm.',
  ],
  3: [
    'Hồi bốn phân tích ma trận tương hợp nhân sự với tuổi Giáp Tý 1984. Nổi bật nhất là tuổi Sửu Lục Hợp — trụ cột vận hành bám sát tiến độ và bảo vệ chất lượng đầu ra.',
    'Thứ hai là tuổi Thìn trong bộ Tam Hợp: Thìn mở rộng tầm nhìn thị trường, Tý kiến trúc bộ máy quy trình giúp mục tiêu lớn hạ cánh an toàn.',
    'Thứ ba là tuổi Thân trong bộ Tam Hợp: sự sáng tạo công nghệ của Thân kết hợp tư duy bài bản của Tý tạo nên những đột phá về CRM và AI.',
    'Với nhóm Bình Hòa như Tý, Dần, Tỵ, Tuất, Hợi và nhóm cần điều phối như Mão, Ngọ, Mùi, Dậu, nguyên tắc vàng là dùng dữ liệu làm trọng tài và phân định rõ trách nhiệm.',
    'Đối chiếu với bốn khối phòng ban: Kỹ thuật Công nghệ đạt 96% nhờ Kim sinh Thủy; Vận hành QA đạt 94% nhờ Thổ sinh Kim; CSKH đạt 92% và Kinh doanh đạt 88%.',
    'Bạn có thể chuyển sang mục Tra Cứu để đối chiếu trực tiếp từng con giáp hoặc nhập năm sinh cụ thể của cộng sự.',
  ],
  4: [
    'Tổng luận lá số sự nghiệp Nguyễn Hùng Thái: thế cục Hải Trung Kim, Kim Tứ Cục cùng Tam Hợp Thân - Tý - Thìn tạo nên mẫu hình nhà lãnh đạo kiến trúc hệ thống sắc bén và vững vàng trước sóng gió.',
    'Vàng dưới đáy biển càng tôi luyện qua áp lực lớn càng tỏa sáng giá trị thực chất, không phô trương mà bền bỉ.',
    'Thế mạnh cốt lõi nằm ở trục Mệnh Kim và Quan Lộc: kỷ luật quy trình, quản trị dữ liệu minh bạch, tối ưu chi phí và dẫn dắt đội ngũ bằng sự thấu cảm.',
    'Sự kết hợp giữa chuẩn mực QA/SLA chặt chẽ và tư duy nhân văn giúp giữ vững chất lượng dịch vụ ở quy mô lớn.',
    'Đòn bẩy bứt phá mạnh mẽ nhất chính là hành Thủy công nghệ: chuyển đổi số trải nghiệm khách hàng, tự động hóa đa kênh và khai thác sức mạnh dữ liệu BI, AI.',
    'Khép lại bản luận giải Thiên Thư — chúc hành trình kiến tạo sự nghiệp luôn vững tâm thế, sáng tầm nhìn và gặt hái thành tựu bền vững.',
  ],
  5: [
    'Chào mừng bạn đến với khu vực Quản Trị và Tra Cứu Hợp Tuổi trực tiếp cùng bản mệnh Giáp Tý 1984 Hải Trung Kim.',
    'Trụ cột quản trị đầu tiên là Chiến Lược và Kiến Trúc Hệ Thống: quy hoạch lộ trình dài hạn, nhận diện điểm nghẽn và tái cấu trúc quy trình có tính mở rộng.',
    'Trụ cột thứ hai là Bản Lĩnh và Phân Tích Gốc Rễ: giữ sự điềm tĩnh trước biến động, truy tìm nguyên nhân tận gốc thay vì xử lý phần ngọn.',
    'Trụ cột thứ ba là Kỷ Luật Chuẩn Hóa và Dữ Liệu: phân định rõ vai trò, tiêu chí nghiệm thu và ra quyết định dựa trên số liệu thực chứng.',
    'Trụ cột thứ tư là Kết Nối Nhân Tài và Phối Hợp: lắng nghe đa chiều, trao quyền đúng sở trường và tạo sự đồng thuận liên phòng ban.',
    'Hãy chọn biểu tượng 12 con giáp hoặc nhập năm sinh bất kỳ ở khung bên trên để xem ngay mức độ tương hợp và lời khuyên phối hợp chi tiết.',
  ],
};

/* ============================================================================
 * BẢN NỘI DUNG 2: PODCAST AUDIO EDITION (CẤU TRÚC THEO LỜI BÌNH PODCAST)
 * ============================================================================ */
const PODCAST_EPISODE_CHAPTERS = {
  0: {
    episodeTag: 'Tập 01 · Bản Mệnh Giáp Tý 1984',
    headline: 'Hải Trung Kim & Tứ Trụ Định Hình Tư Duy Lãnh Đạo',
    intro: 'Chào mừng bạn đến với không gian nghe Podcast Luận Giải Lá Số Nguyễn Hùng Thái. Bấm vào bất kỳ phân đoạn nào bên dưới để tua nhanh đúng lời bình tương ứng.',
    segments: [
      {
        beat: '01',
        cue: 'Mở Đầu · Kim Chỉ Nam Lãnh Đạo',
        quote: '“Lấy chân lý làm gốc, hành động làm đường, kết quả làm thước đo.”',
        script: PODCAST_NARRATION_SCRIPTS[0][0],
        takeaway: 'Chiến lược đi trước · Dữ liệu dẫn đường · Trái tim giữ niềm tin.',
      },
      {
        beat: '02',
        cue: 'Tứ Trụ Dương Lịch · 22/06/1984 (17:00)',
        quote: 'Giáp Tý • Canh Ngọ • Quý Dậu',
        script: PODCAST_NARRATION_SCRIPTS[0][1],
        takeaway: 'Tư duy phân tích sắc sảo, rạch ròi giữa hiện tượng và bản chất.',
      },
      {
        beat: '03',
        cue: 'Thế Âm Lịch & Tam Hợp Quy Hoạch',
        quote: '24/05/1984 · Tam Hợp Thân - Tý - Thìn',
        script: PODCAST_NARRATION_SCRIPTS[0][2],
        takeaway: 'Khả năng bao quát hệ thống lớn và kiến trúc lộ trình dài hạn.',
      },
      {
        beat: '04',
        cue: 'Giờ Sinh Quý Dậu (17h - 19h)',
        quote: 'Khung giờ tổng kết & tối ưu vận hành',
        script: PODCAST_NARRATION_SCRIPTS[0][3],
        takeaway: 'Mạnh về rà soát điểm nghẽn cuối ca và chuẩn hóa bàn giao.',
      },
      {
        beat: '05',
        cue: 'Hải Trung Kim · Đoài Kim · Kim Tứ Cục',
        quote: 'Hướng Đại Cát Tây Bắc (315° · Sinh Khí)',
        script: PODCAST_NARRATION_SCRIPTS[0][4],
        takeaway: 'Nội lực trầm tĩnh, kỷ luật chuẩn mực, không phô trương mà bền vững.',
      },
      {
        beat: '06',
        cue: 'Đúc Kết 6 Châm Ngôn Thực Chiến',
        quote: 'Dữ liệu thực chứng · Thấu cảm đa chiều',
        script: PODCAST_NARRATION_SCRIPTS[0][5],
        takeaway: 'Trải nghiệm hài lòng của khách hàng là thước đo giá trị cao nhất.',
      },
    ],
  },
  1: {
    episodeTag: 'Tập 02 · Lục Cung Sự Nghiệp',
    headline: 'Giải Mã 6 Cung Cốt Lõi & Triết Lý Điều Hành',
    intro: 'Cùng đi qua từng cung trọng yếu trên lá số Tử Vi để thấy cách năng lượng Mệnh – Quan – Tài – Di – Nô – Phúc phối hợp trong vận hành thực tế.',
    segments: [
      {
        beat: '01',
        cue: 'Cung Mệnh (Tý) · Bản Sắc Điều Hành',
        quote: '★ Hải Trung Kim · ★ Thiên Phủ · ★ Hóa Khoa',
        script: PODCAST_NARRATION_SCRIPTS[1][0],
        takeaway: 'Điềm đạm trước áp lực, đặt chữ tín và tính khách quan lên hàng đầu.',
      },
      {
        beat: '02',
        cue: 'Cung Quan Lộc (Thìn) · Trọng Tâm Sự Nghiệp',
        quote: '★ Thái Âm · ★ Văn Xương · ★ Thiên Khôi',
        script: PODCAST_NARRATION_SCRIPTS[1][1],
        takeaway: 'Vượng nhất khi chuẩn hóa dịch vụ quy mô lớn và số hóa CRM/AI.',
      },
      {
        beat: '03',
        cue: 'Cung Tài Bạch (Thân) · Hiệu Quả Nguồn Lực',
        quote: '★ Thiên Đồng · ★ Lộc Tồn · ★ Hóa Lộc',
        script: PODCAST_NARRATION_SCRIPTS[1][2],
        takeaway: 'Tối ưu chi phí phục vụ và kỷ luật ngân sách minh bạch.',
      },
      {
        beat: '04',
        cue: 'Cung Thiên Di (Ngọ) · Thích Ứng Đối Ngoại',
        quote: '★ Thất Sát · ★ Thiên Mã · ★ Quý Nhân',
        script: PODCAST_NARRATION_SCRIPTS[1][3],
        takeaway: 'Chuyển hóa biến động thị trường thành cơ hội mở rộng đa kênh.',
      },
      {
        beat: '05',
        cue: 'Cung Nô Bộc (Tỵ) · Đội Ngũ & Kế Thừa',
        quote: '★ Tả Phù · ★ Hữu Bật · ★ Thiên Đức',
        script: PODCAST_NARRATION_SCRIPTS[1][4],
        takeaway: 'Huấn luyện thực chiến, phân quyền rõ và xây lớp nhân sự kế cận.',
      },
      {
        beat: '06',
        cue: 'Cung Phúc Đức (Dần) & 6 Kim Chỉ Nam',
        quote: '★ Thiên Phúc · ★ Thiên Quan · ★ Long Trì',
        script: PODCAST_NARRATION_SCRIPTS[1][5],
        takeaway: 'Giữ đạo nghề minh bạch, công bằng giúp tập thể bền bỉ đường dài.',
      },
    ],
  },
  2: {
    episodeTag: 'Tập 03 · Vòng Xoay Ngũ Hành',
    headline: 'Quản Trị Đa Chiều Theo Ngũ Hành Tương Sinh',
    intro: 'Nghe phân tích cách vận dụng 5 hành Kim – Thủy – Mộc – Hỏa – Thổ để cân bằng giữa quy trình, công nghệ, con người và chi phí.',
    segments: [
      {
        beat: '01',
        cue: '金 Hành Kim · Chuẩn Hóa & Kỷ Luật',
        quote: 'SOP · SLA · QA đồng nhất',
        script: PODCAST_NARRATION_SCRIPTS[2][0],
        takeaway: 'Thiết lập tiêu chuẩn rõ ràng giúp giảm sai sót lặp lại.',
      },
      {
        beat: '02',
        cue: '水 Hành Thủy · Công Nghệ & Dòng Chảy',
        quote: 'CRM · AI · Omnichannel · BI',
        script: PODCAST_NARRATION_SCRIPTS[2][1],
        takeaway: 'Kim sinh Thủy — công nghệ là đòn bẩy tăng tốc độ xử lý.',
      },
      {
        beat: '03',
        cue: '木 Hành Mộc · Con Người & Kế Thừa',
        quote: 'Coaching · Onboarding · Lộ trình nghề',
        script: PODCAST_NARRATION_SCRIPTS[2][2],
        takeaway: 'Phát triển năng lực tự chủ thay vì kiểm soát vi mô.',
      },
      {
        beat: '04',
        cue: '火 Hành Hỏa · Trải Nghiệm & Xử Lý Nóng',
        quote: 'FCR · Xử lý điểm nóng · CX',
        script: PODCAST_NARRATION_SCRIPTS[2][3],
        takeaway: 'Phản hồi quyết đoán và giải quyết dứt điểm ngay lần chạm đầu.',
      },
      {
        beat: '05',
        cue: '土 Hành Thổ · Chi Phí & Nền Tảng',
        quote: 'Ngân sách · Quản trị rủi ro · BCP',
        script: PODCAST_NARRATION_SCRIPTS[2][4],
        takeaway: 'Thổ sinh Kim — giữ vững sự ổn định và tính liên tục hệ thống.',
      },
      {
        beat: '06',
        cue: '合 Thế Hợp Nhất · Vận Hành Cân Bằng',
        quote: 'Quy trình – Công nghệ – Con người',
        script: PODCAST_NARRATION_SCRIPTS[2][5],
        takeaway: 'Đồng bộ cả 5 yếu tố tạo nên cỗ máy vận hành hiệu quả toàn diện.',
      },
    ],
  },
  3: {
    episodeTag: 'Tập 04 · Tương Hợp Nhân Sự',
    headline: 'Phối Hợp 12 Con Giáp & 4 Khối Phòng Ban',
    intro: 'Tập podcast này bật mí cách kết hợp cộng sự ăn ý nhất với tuổi Giáp Tý 1984 và nguyên tắc điều phối khi làm việc cùng các nhóm tuổi tương phản.',
    segments: [
      {
        beat: '01',
        cue: 'Tuổi Sửu · Lục Hợp Trụ Cột Vận Hành',
        quote: 'Tý định hướng · Sửu giữ nhịp chất lượng',
        script: PODCAST_NARRATION_SCRIPTS[3][0],
        takeaway: 'Cặp bài trùng hoàn hảo cho vận hành chuẩn mực và bám sát deadline.',
      },
      {
        beat: '02',
        cue: 'Tuổi Thìn · Tam Hợp Kiến Tạo Tầm Nhìn',
        quote: 'Thìn mở quy mô · Tý xây bộ máy',
        script: PODCAST_NARRATION_SCRIPTS[3][1],
        takeaway: 'Kiểm soát tốt ngân sách khi mở rộng bằng nhịp review định kỳ.',
      },
      {
        beat: '03',
        cue: 'Tuổi Thân · Tam Hợp Đổi Mới Công Nghệ',
        quote: 'Sáng tạo linh hoạt + Tư duy hệ thống',
        script: PODCAST_NARRATION_SCRIPTS[3][2],
        takeaway: 'Giao dự án cải tiến CRM/AI cho Thân, Tý chuẩn hóa quy trình bàn giao.',
      },
      {
        beat: '04',
        cue: 'Nhóm Bình Hòa & Nhóm Cần Điều Phối',
        quote: 'Dùng dữ liệu & SLA làm trọng tài chung',
        script: PODCAST_NARRATION_SCRIPTS[3][3],
        takeaway: 'Phân định rõ Owner và tiêu chí nghiệm thu giúp hóa giải mọi xung khắc.',
      },
      {
        beat: '05',
        cue: 'Cộng Hưởng 4 Khối Phòng Ban',
        quote: 'IT/AI 96% · Ops/QA 94% · CSKH 92% · Sales 88%',
        script: PODCAST_NARRATION_SCRIPTS[3][4],
        takeaway: 'Mạnh nhất ở trục Công nghệ & Vận hành; cần đồng bộ cam kết với Sales.',
      },
      {
        beat: '06',
        cue: 'Mở Rộng · Tra Cứu Cộng Sự Trực Tiếp',
        quote: 'Đối chiếu 12 con giáp & năm sinh thực tế',
        script: PODCAST_NARRATION_SCRIPTS[3][5],
        takeaway: 'Chuyển sang Tập 06 để nhập năm sinh bất kỳ và xem điểm tương hợp.',
      },
    ],
  },
  4: {
    episodeTag: 'Tập 05 · Tổng Luận Lá Số',
    headline: 'Đúc Kết Thế Cục Hải Trung Kim & Đòn Bẩy Tương Lai',
    intro: 'Lắng nghe lời tổng kết toàn diện về sức mạnh nội lực, trục Quan Lộc và vận hội bứt phá bằng công nghệ của bản mệnh Giáp Tý 1984.',
    segments: [
      {
        beat: '01',
        cue: 'Tổng Hợp Thế Cục Sự Nghiệp',
        quote: 'Hải Trung Kim · Kim Tứ Cục · Tam Hợp Thủy Cục',
        script: PODCAST_NARRATION_SCRIPTS[4][0],
        takeaway: 'Mẫu hình nhà quản trị kiến trúc hệ thống vững vàng trước sóng gió.',
      },
      {
        beat: '02',
        cue: 'Khí Chất Vàng Dưới Đáy Biển',
        quote: 'Càng qua áp lực lớn, giá trị càng tỏa sáng',
        script: PODCAST_NARRATION_SCRIPTS[4][1],
        takeaway: 'Chiều sâu chuyên môn và sự điềm tĩnh tạo uy tín tự nhiên.',
      },
      {
        beat: '03',
        cue: 'Trục Thế Mạnh Mệnh Kim & Quan Lộc',
        quote: 'Kỷ luật quy trình · Dữ liệu minh bạch',
        script: PODCAST_NARRATION_SCRIPTS[4][2],
        takeaway: 'Tối ưu chi phí gắn liền với giữ vững chuẩn mực SLA/QA.',
      },
      {
        beat: '04',
        cue: 'Cân Bằng Chuẩn Mực & Nhân Văn',
        quote: 'Quy chuẩn chặt · Lãnh đạo thấu cảm',
        script: PODCAST_NARRATION_SCRIPTS[4][3],
        takeaway: 'Duy trì chất lượng dịch vụ cao mà vẫn giữ nhịp gắn kết đội ngũ.',
      },
      {
        beat: '05',
        cue: 'Vận Hội Đòn Bẩy Công Nghệ',
        quote: 'Hợp Thủy Sinh Khí · Chuyển Đổi Số CX',
        script: PODCAST_NARRATION_SCRIPTS[4][4],
        takeaway: 'Tự động hóa đa kênh, CRM, BI và AI là chìa khóa bứt phá quy mô.',
      },
      {
        beat: '06',
        cue: 'Lời Kết Thiên Thư',
        quote: 'Vững tâm thế · Sáng tầm nhìn · Bền thành tựu',
        script: PODCAST_NARRATION_SCRIPTS[4][5],
        takeaway: 'Bản đồ Tử Vi & Phong Thủy – Nguyễn Hùng Thái (Giáp Tý 1984).',
      },
    ],
  },
  5: {
    episodeTag: 'Tập 06 · Quản Trị & Tra Cứu',
    headline: '4 Trụ Cột Quản Trị & Tra Cứu Hợp Tuổi Tương Tác',
    intro: 'Nghe phân tích 4 trụ cột phong cách quản trị kết hợp sử dụng bảng tra cứu hợp tuổi trực tiếp ngay bên dưới.',
    segments: [
      {
        beat: '01',
        cue: 'Mở Đầu · Kết Nối Quản Trị & Nhân Sự',
        quote: 'Đối chiếu trực tiếp cùng Giáp Tý 1984',
        script: PODCAST_NARRATION_SCRIPTS[5][0],
        takeaway: 'Hiểu phong cách lãnh đạo để sắp xếp đúng người, đúng vai trò.',
      },
      {
        beat: '02',
        cue: 'Trụ Cột 2.1 · Chiến Lược & Kiến Trúc',
        quote: 'Tầm nhìn vận hành có tính mở rộng',
        script: PODCAST_NARRATION_SCRIPTS[5][1],
        takeaway: 'Quy hoạch lộ trình dài hạn, tránh sửa chữa chắp vá.',
      },
      {
        beat: '03',
        cue: 'Trụ Cột 2.2 · Bản Lĩnh & Root Cause',
        quote: 'Điềm tĩnh bóc tách nguyên nhân gốc rễ',
        script: PODCAST_NARRATION_SCRIPTS[5][2],
        takeaway: 'Xử lý tận gốc sự cố và giữ trọn cam kết bảo mật.',
      },
      {
        beat: '04',
        cue: 'Trụ Cột 2.3 · Kỷ Luật Chuẩn Hóa & Dữ Liệu',
        quote: 'Quản trị thực chứng dựa trên số liệu',
        script: PODCAST_NARRATION_SCRIPTS[5][3],
        takeaway: 'Rõ vai trò, rõ tiêu chí đầu ra, tối ưu nguồn lực.',
      },
      {
        beat: '05',
        cue: 'Trụ Cột 2.4 · Kết Nối Nhân Tài',
        quote: 'Trao quyền theo sở trường · Đồng thuận cao',
        script: PODCAST_NARRATION_SCRIPTS[5][4],
        takeaway: 'Lắng nghe đa chiều và gắn kết nhịp nhàng liên phòng ban.',
      },
      {
        beat: '06',
        cue: 'Thực Hành · Tra Cứu 12 Con Giáp',
        quote: 'Chọn con giáp hoặc nhập năm sinh bất kỳ',
        script: PODCAST_NARRATION_SCRIPTS[5][5],
        takeaway: 'Xem ngay điểm tương hợp, hướng bàn làm việc và lời khuyên phối hợp.',
      },
    ],
  },
};

const ZODIAC_MATRIX_DATA = [
  {
    chi: 'Thân',
    animal: 'Khỉ',
    emoji: '🐒',
    score: 98,
    tone: 'emerald',
    category: 'tam_hop',
    headline: 'Đồng chí hướng & Tương trợ hoàn hảo',
    relationTag: 'Tam Hợp (Thân - Tý - Thìn)',
    years: '1968, 1980, 1992, 2004, 2016',
    environment: 'Đổi mới công nghệ, Chiến lược sản phẩm, Xử lý tình huống linh hoạt',
    deskDirection: 'Hướng Tây Nam hoặc Tây',
    advice: 'Người tuổi Thân nhanh nhạy, sáng tạo, phối hợp ăn ý với tính cẩn trọng và chiến lược của Giáp Tý, tạo nên bộ đôi bứt phá ngoạn mục.',
  },
  {
    chi: 'Thìn',
    animal: 'Rồng',
    emoji: '🐉',
    score: 96,
    tone: 'emerald',
    category: 'tam_hop',
    headline: 'Kiến tạo tầm nhìn & Bứt phá quy mô',
    relationTag: 'Tam Hợp (Thân - Tý - Thìn)',
    years: '1964, 1976, 1988, 2000, 2012',
    environment: 'Phát triển thị trường, Mở rộng quy mô, Dẫn dắt dự án chiến lược',
    deskDirection: 'Hướng Đông Nam hoặc Tây Bắc',
    advice: 'Tuổi Thìn giàu tầm nhìn và tạo động lực mạnh mẽ; Giáp Tý kiến trúc hệ thống quy trình và dữ liệu chuẩn xác giúp mục tiêu lớn hạ cánh an toàn.',
  },
  {
    chi: 'Sửu',
    animal: 'Trâu',
    emoji: '🐂',
    score: 95,
    tone: 'purple',
    category: 'tam_hop',
    headline: 'Trụ cột vận hành & Thực thi bền bỉ',
    relationTag: 'Lục Hợp (Tý - Sửu)',
    years: '1961, 1973, 1985, 1997, 2009',
    environment: 'Quản trị vận hành, Đảm bảo chất lượng (QA), Chuẩn hóa quy trình SOP',
    deskDirection: 'Hướng Đông Bắc hoặc Tây Bắc',
    advice: 'Giáp Tý định hướng chiến lược và thiết kế mô hình; tuổi Sửu đảm bảo kỷ luật tuân thủ, bám sát tiến độ và bảo vệ chuẩn mực đầu ra.',
  },
  {
    chi: 'Hợi',
    animal: 'Heo',
    emoji: '🐖',
    score: 88,
    tone: 'blue',
    category: 'tuong_tro',
    headline: 'Hài hòa gắn kết & Nuôi dưỡng văn hóa',
    relationTag: 'Tam Hội (Hợi - Tý - Sửu)',
    years: '1959, 1971, 1983, 1995, 2007',
    environment: 'Chăm sóc khách hàng (CSKH), Phát triển nhân sự, Văn hóa nội bộ',
    deskDirection: 'Hướng Tây Bắc hoặc Bắc',
    advice: 'Sự điềm đạm, chân thành của tuổi Hợi giúp dung hòa áp lực vận hành, giữ vững sự gắn kết đội ngũ và nâng cao trải nghiệm khách hàng.',
  },
  {
    chi: 'Tuất',
    animal: 'Chó',
    emoji: '🐕',
    score: 85,
    tone: 'blue',
    category: 'tuong_tro',
    headline: 'Trung tín vững vàng & Bảo vệ chuẩn mực',
    relationTag: 'Bình Hòa · Thổ Sinh Kim',
    years: '1958, 1970, 1982, 1994, 2006',
    environment: 'Quản trị rủi ro, Kiểm soát tuân thủ, An toàn thông tin & Bảo mật',
    deskDirection: 'Hướng Tây Bắc hoặc Tây',
    advice: 'Tuổi Tuất đề cao chữ tín và trách nhiệm hậu phương; nên cung cấp cơ sở dữ liệu rõ ràng trước mỗi đợt cải tiến để phát huy tối đa sự hậu thuẫn.',
  },
  {
    chi: 'Dậu',
    animal: 'Gà',
    emoji: '🐓',
    score: 84,
    tone: 'blue',
    category: 'tuong_tro',
    headline: 'Kỷ luật chính xác & Tối ưu chi tiết',
    relationTag: 'Đồng Hành Kim · Tương Phá Nhẹ',
    years: '1957, 1969, 1981, 1993, 2005',
    environment: 'Kiểm soát chất lượng (QA/QC), Phân tích số liệu BI, Tài chính kế toán',
    deskDirection: 'Hướng Tây hoặc Tây Bắc',
    advice: 'Cùng tần số hành Kim sắc bén, tỉ mỉ; chỉ cần thống nhất tiêu chí nghiệm thu định lượng ngay từ đầu sẽ tạo nên hệ thống vận hành không kẽ hở.',
  },
  {
    chi: 'Tý',
    animal: 'Chuột',
    emoji: '🐀',
    score: 82,
    tone: 'blue',
    category: 'tuong_tro',
    headline: 'Đồng điệu tư duy & Phản biện sắc sảo',
    relationTag: 'Đồng Chi (Tý - Tý)',
    years: '1960, 1972, 1984, 1996, 2008',
    environment: 'Kiến trúc hệ thống, Nghiên cứu giải pháp, Hoạch định dữ liệu',
    deskDirection: 'Hướng Tây Bắc hoặc Tây Nam',
    advice: 'Dễ thấu hiểu bài toán hệ thống và tư duy logic của nhau; cần phân định rõ người chịu trách nhiệm cuối cùng (Owner) để chốt quyết định nhanh.',
  },
  {
    chi: 'Tỵ',
    animal: 'Rắn',
    emoji: '🐍',
    score: 80,
    tone: 'blue',
    category: 'tuong_tro',
    headline: 'Linh hoạt chiến thuật & Xử lý khủng hoảng',
    relationTag: 'Bình Hòa · Mưu Lược',
    years: '1965, 1977, 1989, 2001, 2013',
    environment: 'Đàm phán đối tác, Xử lý sự cố khẩn, Tối ưu nguồn lực',
    deskDirection: 'Hướng Đông Bắc hoặc Tây',
    advice: 'Tuổi Tỵ bình tĩnh, sắc bén trong các tình huống biến động; duy trì nhịp đồng bộ thông tin định kỳ hàng tuần giúp hai bên phối hợp mượt mà.',
  },
  {
    chi: 'Dần',
    animal: 'Hổ',
    emoji: '🐅',
    score: 78,
    tone: 'blue',
    category: 'tuong_tro',
    headline: 'Tiên phong mở đường & Quyết đoán mục tiêu',
    relationTag: 'Bình Hòa · Bổ Trợ Năng Lượng',
    years: '1962, 1974, 1986, 1998, 2010',
    environment: 'Phát triển kinh doanh mới, Triển khai dự án đột phá',
    deskDirection: 'Hướng Đông Bắc hoặc Tây Bắc',
    advice: 'Dần mạnh về tốc độ mở thị trường, Tý mạnh về xây nền tảng vận hành; nên trao quyền theo kết quả (Outcome-based) và thống nhất rõ SLA.',
  },
  {
    chi: 'Mão',
    animal: 'Mèo',
    emoji: '🐈',
    score: 72,
    tone: 'orange',
    category: 'tranh_xung',
    headline: 'Tinh tế giao tiếp & Cần minh bạch quy chuẩn',
    relationTag: 'Tương Hình (Tý - Mão)',
    years: '1963, 1975, 1987, 1999, 2011',
    environment: 'Trải nghiệm khách hàng (CX), Truyền thông & Thiết kế dịch vụ',
    deskDirection: 'Hướng Tây Nam hoặc Đông Bắc',
    advice: 'Tuổi Mão khéo léo, tinh tế trong chăm sóc điểm chạm; nên giao tiếp rõ ràng bằng văn bản và dùng số liệu khách quan làm chuẩn đánh giá.',
  },
  {
    chi: 'Mùi',
    animal: 'Dê',
    emoji: '🐐',
    score: 70,
    tone: 'orange',
    category: 'tranh_xung',
    headline: 'Thấu cảm tận tâm & Cần phân định đầu việc',
    relationTag: 'Tương Hại (Tý - Mùi)',
    years: '1967, 1979, 1991, 2003, 2015',
    environment: 'Thiết kế trải nghiệm, Hỗ trợ tuyến đầu, Đào tạo nội bộ',
    deskDirection: 'Hướng Tây Nam hoặc Tây Bắc',
    advice: 'Người tuổi Mùi chu đáo và giàu lòng trắc ẩn; nên ghi nhận cam kết bằng đầu việc (task) cụ thể và tạo môi trường trao đổi cởi mở, an toàn.',
  },
  {
    chi: 'Ngọ',
    animal: 'Ngựa',
    emoji: '🐎',
    score: 65,
    tone: 'orange',
    category: 'tranh_xung',
    headline: 'Tốc độ thực chiến & Bổ khuyết tương phản',
    relationTag: 'Lục Xung (Tý - Ngọ)',
    years: '1966, 1978, 1990, 2002, 2014',
    environment: 'Kinh doanh thực chiến tuyến đầu (Sales), Kích hoạt chiến dịch nhanh',
    deskDirection: 'Hướng Đông Bắc hoặc Tây Bắc',
    advice: 'Ngọ hành động tốc độ cao, Giáp Tý điềm tĩnh kiểm soát rủi ro; hãy dùng dữ liệu làm trọng tài và tách bạch rõ mảng mở rộng với mảng điều phối.',
  },
];

const THIEN_CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const DIA_CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const TWENTY_FOUR_MOUNTAINS = ['子', '癸', '丑', '艮', '寅', '甲', '卯', '乙', '辰', '巽', '巳', '丙', '午', '丁', '未', '坤', '申', '庚', '酉', '辛', '戌', '乾', '亥', '壬'];
const TWENTY_FOUR_SOLAR_TERMS = [
  'Đông Chí', 'Tiểu Hàn', 'Đại Hàn', 'Lập Xuân', 'Vũ Thủy', 'Kinh Trập',
  'Xuân Phân', 'Thanh Minh', 'Cốc Vũ', 'Lập Hạ', 'Tiểu Mãn', 'Mang Chủng',
  'Hạ Chí', 'Tiểu Thử', 'Đại Thử', 'Lập Thu', 'Xử Thử', 'Bạch Lộ',
  'Thu Phân', 'Hàn Lộ', 'Sương Giáng', 'Lập Đông', 'Tiểu Tuyết', 'Đại Tuyết',
];
const BAGUA_TRIGRAM_LINES = [
  [1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1],
  [1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0],
];
const LUC_THAP_NAP_AM = [
  { name: 'Hải Trung Kim', element: 'Kim' }, { name: 'Lư Trung Hỏa', element: 'Hỏa' },
  { name: 'Đại Lâm Mộc', element: 'Mộc' }, { name: 'Lộ Bàng Thổ', element: 'Thổ' },
  { name: 'Kiếm Phong Kim', element: 'Kim' }, { name: 'Sơn Đầu Hỏa', element: 'Hỏa' },
  { name: 'Giản Hạ Thủy', element: 'Thủy' }, { name: 'Thành Đầu Thổ', element: 'Thổ' },
  { name: 'Bạch Lạp Kim', element: 'Kim' }, { name: 'Dương Liễu Mộc', element: 'Mộc' },
  { name: 'Tuyền Trung Thủy', element: 'Thủy' }, { name: 'Ốc Thượng Thổ', element: 'Thổ' },
  { name: 'Tích Lịch Hỏa', element: 'Hỏa' }, { name: 'Tùng Bách Mộc', element: 'Mộc' },
  { name: 'Trường Lưu Thủy', element: 'Thủy' }, { name: 'Sa Trung Kim', element: 'Kim' },
  { name: 'Sơn Hạ Hỏa', element: 'Hỏa' }, { name: 'Bình Địa Mộc', element: 'Mộc' },
  { name: 'Bích Thượng Thổ', element: 'Thổ' }, { name: 'Kim Bạch Kim', element: 'Kim' },
  { name: 'Phú Đăng Hỏa', element: 'Hỏa' }, { name: 'Thiên Hà Thủy', element: 'Thủy' },
  { name: 'Đại Trạch Thổ', element: 'Thổ' }, { name: 'Thoa Xuyến Kim', element: 'Kim' },
  { name: 'Tang Đố Mộc', element: 'Mộc' }, { name: 'Đại Khê Thủy', element: 'Thủy' },
  { name: 'Sa Trung Thổ', element: 'Thổ' }, { name: 'Thiên Thượng Hỏa', element: 'Hỏa' },
  { name: 'Thạch Lựu Mộc', element: 'Mộc' }, { name: 'Đại Hải Thủy', element: 'Thủy' },
];

const CHI_WORK_PROFILES = {
  Sửu: {
    relation: 'Lục Hợp · Trụ Cột Vận Hành',
    scoreDelta: 18,
    role: 'Đối tác chiến lược & Thực thi quy trình',
    strength: 'Giáp Tý định hướng và thiết kế mô hình; tuổi Sửu đảm bảo tuân thủ, bám sát deadline và giữ vững chất lượng vận hành.',
    advice: 'Phân vai rõ ràng: một bên mở đường đổi mới, một bên giữ nhịp và bảo vệ tiêu chuẩn đầu ra.',
    dept: 'Vận Hành & Đảm Bảo Chất Lượng (Operations / QA)',
  },
  Thìn: {
    relation: 'Tam Hợp · Kiến Tạo Tầm Nhìn',
    scoreDelta: 18,
    role: 'Mở rộng quy mô & Dẫn dắt mục tiêu',
    strength: 'Tuổi Thìn định hướng thị trường và tạo động lực; Giáp Tý thiết lập bộ máy quy trình và công nghệ vận hành chuẩn xác.',
    advice: 'Cùng xây dựng Roadmap dài hạn, tổ chức review định kỳ để kiểm soát ngân sách và tiến độ.',
    dept: 'Kinh Doanh & Phát Triển Chiến Lược (BizDev)',
  },
  Thân: {
    relation: 'Tam Hợp · Đổi Mới & Trí Tuệ',
    scoreDelta: 18,
    role: 'Công nghệ & Giải pháp thông minh',
    strength: 'Sự sáng tạo linh hoạt của Thân kết hợp tư duy bài bản của Tý giúp biến ý tưởng công nghệ (CRM, AI) thành hệ thống thực tế.',
    advice: 'Giao Thân phụ trách dự án đổi mới, cải tiến mô hình; Tý hỗ trợ chuẩn hóa quy trình chuyển giao.',
    dept: 'Kỹ Thuật & Công Nghệ (IT / System / AI)',
  },
  Tý: {
    relation: 'Đồng Chi · Cùng Chí Hướng',
    scoreDelta: 10,
    role: 'Phản biện & Tối ưu giải pháp',
    strength: 'Đồng điệu cao trong tư duy phân tích chi tiết, giải quyết bài toán hệ thống và kỷ luật làm việc.',
    advice: 'Phân định người chịu trách nhiệm cuối (Owner) rõ ràng và khuyến khích phản biện trái chiều để tránh trùng góc nhìn.',
    dept: 'Kiến Trúc Hệ Thống & Quản Trị Dữ Liệu (BI)',
  },
  Dần: {
    relation: 'Bình Hòa · Tiên Phong Bứt Phá',
    scoreDelta: 9,
    role: 'Mở rộng thị trường & Đột phá',
    strength: 'Kết hợp tốt giữa phân tích hệ thống (Tý) và tốc độ chiếm lĩnh mục tiêu thực chiến (Dần).',
    advice: 'Trao quyền theo mục tiêu cam kết (Outcome-based) và thống nhất rõ KPI/SLA ngay từ đầu.',
    dept: 'Phát Triển Kinh Doanh & Dự Án Mới',
  },
  Tỵ: {
    relation: 'Bình Hòa · Linh Hoạt Sắc Bén',
    scoreDelta: 9,
    role: 'Đàm phán & Quản trị rủi ro',
    strength: 'Hiệu quả cao trong xử lý khủng hoảng, đàm phán đối tác và tối ưu chi phí vận hành.',
    advice: 'Thiết lập các điểm chạm chia sẻ thông tin ngắn gọn hàng tuần để đồng bộ tiến độ.',
    dept: 'Đối Ngoại & Kiểm Soát Rủi Ro',
  },
  Tuất: {
    relation: 'Bình Hòa · Trung Thành & Trách Nhiệm',
    scoreDelta: 9,
    role: 'Bảo mật & Giám sát tuân thủ',
    strength: 'Giữ vững hậu phương, đề cao chữ tín và tuân thủ nghiêm ngặt tiêu chuẩn bảo mật.',
    advice: 'Cung cấp cơ sở lý luận và đánh giá rủi ro rõ ràng trước khi triển khai thay đổi lớn.',
    dept: 'Quản Trị Rủi Ro & Đảm Bảo Chất Lượng (QA)',
  },
  Hợi: {
    relation: 'Bình Hòa · Hài Hòa & Kết Nối',
    scoreDelta: 10,
    role: 'Văn hóa doanh nghiệp & Hậu cần',
    strength: 'Tạo không khí làm việc hòa nhã, gắn kết nhân sự và duy trì sự ổn định nội bộ.',
    advice: 'Phân công mảng kết nối nhân sự, đào tạo hội nhập (onboarding) và chăm sóc trải nghiệm đội ngũ.',
    dept: 'Nhân Sự & Chăm Sóc Khách Hàng (CSKH)',
  },
  Mão: {
    relation: 'Tương Hình · Cần Minh Bạch Quy Trình',
    scoreDelta: 2,
    role: 'Phát triển dịch vụ & Chăm sóc',
    strength: 'Tinh tế trong giao tiếp, khéo léo xử lý tình huống mềm và thấu cảm khách hàng.',
    advice: 'Giao tiếp rõ ràng bằng văn bản và phản hồi dựa trên số liệu khách quan thay vì cảm tính.',
    dept: 'Trải Nghiệm Khách Hàng (CX / CSKH)',
  },
  Ngọ: {
    relation: 'Tương Xung · Bổ Khuyết Tương Phản',
    scoreDelta: 1,
    role: 'Tốc độ & Thực chiến tuyến đầu',
    strength: 'Ngọ hành động nhanh, quyết liệt mở đường; Tý điềm tĩnh quản trị rủi ro và hậu phương.',
    advice: 'Dùng dữ liệu làm trọng tài, tách bạch rõ mảng thực chiến thị trường (Ngọ) và điều phối hệ thống (Tý).',
    dept: 'Kinh Doanh Thực Chiến (Sales)',
  },
  Mùi: {
    relation: 'Tương Hại · Cần Rõ Ràng Trách Nhiệm',
    scoreDelta: 2,
    role: 'Trải nghiệm khách hàng & Thiết kế',
    strength: 'Chu đáo, giàu sự thấu cảm và tận tâm trong từng điểm chạm dịch vụ.',
    advice: 'Tạo môi trường an toàn tâm lý và ghi nhận cam kết bằng quản lý đầu việc (task management) minh bạch.',
    dept: 'Thiết Kế Dịch Vụ & CSKH',
  },
  Dậu: {
    relation: 'Tương Phá · Kỷ Luật & Tiêu Chuẩn',
    scoreDelta: 3,
    role: 'Kiểm soát chất lượng (QA / QC)',
    strength: 'Cả hai đều đề cao tiêu chuẩn khắt khe, tỉ mỉ và tính chính xác cao trong vận hành.',
    advice: 'Thống nhất tiêu chí nghiệm thu định lượng (Acceptance Criteria) trước khi bắt đầu để tránh tranh luận chi tiết.',
    dept: 'Kiểm Soát Chất Lượng & Quy Chuẩn (QA/QC)',
  },
};

function evaluateWorkCompatibility(rawYear) {
  const year = Math.max(1940, Math.min(2035, Number(rawYear) || 1990));
  const offset = (((year - 4) % 60) + 60) % 60;
  const can = THIEN_CAN[offset % 10];
  const chi = DIA_CHI[offset % 12];
  const napAm = LUC_THAP_NAP_AM[Math.floor(offset / 2)];
  const chiProfile = CHI_WORK_PROFILES[chi];

  let elementTitle = '';
  let elementDesc = '';
  let elementScore = 0;

  if (napAm.element === 'Thổ') {
    elementTitle = 'Thổ Sinh Kim · Đại Cát Tương Trợ';
    elementDesc = 'Bản mệnh Thổ bồi đắp và nâng đỡ Hải Trung Kim (1984), tạo nền tảng vững chắc và sự tin cậy cao trong hợp tác.';
    elementScore = 15;
  } else if (napAm.element === 'Kim') {
    elementTitle = 'Lưỡng Kim Thành Khí · Cộng Hưởng';
    elementDesc = 'Cùng tần số hành Kim: đề cao kỷ luật, chuẩn mực rõ ràng, tư duy logic và tính minh bạch trong quản trị.';
    elementScore = 12;
  } else if (napAm.element === 'Thủy') {
    elementTitle = 'Kim Sinh Thủy · Chủ Động Hỗ Trợ';
    elementDesc = 'Giáp Tý (Kim) truyền năng lượng, trao quyền và định hướng thuận lợi giúp mệnh Thủy phát huy tốc độ và sáng tạo.';
    elementScore = 13;
  } else if (napAm.element === 'Hỏa') {
    elementTitle = 'Hỏa Khắc Kim · Cần Dung Hòa Mục Tiêu';
    elementDesc = 'Hỏa mang nhiệt huyết và tốc độ, Kim giữ kỷ luật: cần thống nhất SLA và dùng dữ liệu làm thước đo chung để tránh va chạm.';
    elementScore = 4;
  } else {
    elementTitle = 'Kim Khắc Mộc · Cần Điều Phối Khéo';
    elementDesc = 'Kim sắc bén quy chuẩn, Mộc giàu tính nhân văn: nên trao quyền theo năng lực, lắng nghe đa chiều và tránh áp đặt cứng nhắc.';
    elementScore = 5;
  }

  let canTitle = '';
  let canScore = 0;
  if (can === 'Kỷ') {
    canTitle = 'Giáp – Kỷ Hợp Hóa Thổ (Thiên Can Tương Hợp)';
    canScore = 8;
  } else if (can === 'Nhâm' || can === 'Quý') {
    canTitle = `${can} Thủy Sinh Giáp Mộc (Tương Sinh Thuận Lợi)`;
    canScore = 6;
  } else if (can === 'Bính' || can === 'Đinh') {
    canTitle = `Giáp Mộc Sinh ${can} Hỏa (Thúc Đẩy Phát Triển)`;
    canScore = 5;
  } else if (can === 'Canh' || can === 'Mậu') {
    canTitle = `Giáp – ${can} Tương Xung (Cần Thống Nhất Nguyên Tắc)`;
    canScore = 1;
  } else {
    canTitle = `Giáp – ${can} Bình Hòa (Ổn Định)`;
    canScore = 4;
  }

  const rawScore = 56 + chiProfile.scoreDelta + elementScore + canScore;
  const totalScore = Math.max(66, Math.min(98, rawScore));

  let verdict = 'Tương Hợp Tốt · Phối Hợp Hiệu Quả';
  if (totalScore >= 90) verdict = 'Đại Cát Tương Hợp · Cộng Hưởng Rất Cao';
  else if (totalScore >= 82) verdict = 'Tương Hợp Cao · Bổ Trợ Vững Vàng';
  else if (totalScore < 75) verdict = 'Bổ Khuyết Tương Phản · Cần Rõ Quy Trình';

  return {
    year,
    canChi: `${can} ${chi}`,
    napAmName: napAm.name,
    element: napAm.element,
    totalScore,
    verdict,
    canTitle,
    elementTitle,
    elementDesc,
    chiRelation: chiProfile.relation,
    role: chiProfile.role,
    strength: chiProfile.strength,
    advice: chiProfile.advice,
    dept: chiProfile.dept,
  };
}

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, chunk);
  }
  return btoa(binary);
}

async function analyzeMp3WithGemini(base64Audio, mimeType, durationSec) {
  const apiKey = '';
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const promptText = `Hãy nghe kỹ toàn bộ tệp âm thanh Podcast tiếng Việt này (tổng thời lượng khoảng ${
    durationSec > 0 ? Math.round(durationSec) + ' giây' : 'vài phút'
  }) về Bản Đồ Tử Vi & Phong Thủy Sự Nghiệp của Nguyễn Hùng Thái (Giáp Tý 1984).
Nhiệm vụ:
1. Bóc tách chính xác nội dung thực tế được nói trong tệp âm thanh theo đúng trình tự thời gian từ đầu đến cuối.
2. Chia toàn bộ bài nói thành đúng 6 hồi (chapterId từ 0 đến 5) tương ứng với 6 phần của Thiên Thư:
   - Hồi 0: Hồ Sơ Tử Vi & Bản Mệnh (Giáp Tý 1984, Hải Trung Kim, Tứ trụ)
   - Hồi 1: Phong Cách Quản Trị & Điều Hành
   - Hồi 2: Chân Dung Công Việc & Lục Cung
   - Hồi 3: Kỹ Năng Ngũ Hành (Kim - Thủy - Mộc - Hỏa - Thổ)
   - Hồi 4: Triết Lý Lãnh Đạo & Tổng Luận
   - Hồi 5: Tương Hợp Nhân Sự & Tra Cứu 12 Con Giáp
   (Nếu nội dung audio tập trung vào phần nào thì phân bổ các đoạn nói theo đúng mốc giây thực tế trong audio, đảm bảo các mốc startSec và endSec liên tục, không chồng chéo và khớp chính xác với giọng đọc).
3. Mỗi hồi gồm 3 đến 6 phân đoạn (segments). Mỗi phân đoạn ghi rõ:
   - beat: số thứ tự dạng "01", "02"...
   - cue: tiêu đề ngắn gọn của ý đang nói
   - quote: câu đúc kết hoặc từ khóa nổi bật trong đoạn đó
   - script: lời thoại/lời bình thực tế nghe được trong MP3 (viết tự nhiên, chuẩn tiếng Việt)
   - takeaway: điểm nhấn ứng dụng thực tế
   - startSec: giây bắt đầu đoạn này trong MP3 (số thực)
   - endSec: giây kết thúc đoạn này trong MP3 (số thực)`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          { text: promptText },
          {
            inlineData: {
              mimeType: mimeType || 'audio/mp3',
              data: base64Audio,
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          chapters: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                chapterId: { type: 'INTEGER' },
                episodeTag: { type: 'STRING' },
                headline: { type: 'STRING' },
                intro: { type: 'STRING' },
                startSec: { type: 'NUMBER' },
                endSec: { type: 'NUMBER' },
                segments: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      beat: { type: 'STRING' },
                      cue: { type: 'STRING' },
                      quote: { type: 'STRING' },
                      script: { type: 'STRING' },
                      takeaway: { type: 'STRING' },
                      startSec: { type: 'NUMBER' },
                      endSec: { type: 'NUMBER' },
                    },
                    required: ['beat', 'cue', 'quote', 'script', 'takeaway', 'startSec', 'endSec'],
                  },
                },
              },
              required: ['chapterId', 'episodeTag', 'headline', 'intro', 'startSec', 'endSec', 'segments'],
            },
          },
        },
        required: ['chapters'],
      },
    },
  };

  let lastError = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const result = await response.json();
      const rawJson = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawJson) {
        throw new Error('Không nhận được dữ liệu phân tích từ AI');
      }
      return JSON.parse(rawJson);
    } catch (err) {
      lastError = err;
      if (attempt < 3) {
        await new Promise((res) => setTimeout(res, Math.pow(2, attempt) * 1000));
      }
    }
  }
  throw lastError || new Error('Lỗi kết nối phân tích âm thanh');
}

function playScrollChime(isOpening) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const freqs = isOpening ? [392, 523.25, 659.25] : [659.25, 493.88, 392];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.08);
      gain.gain.setValueAtTime(0.0001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.06, now + i * 0.08 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.5);
    });
  } catch (e) {
    // Bỏ qua nếu trình duyệt chặn audio tự động
  }
}

function playPageTurnRustle() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const duration = 0.24;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.32;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + duration);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    noise.stop(ctx.currentTime + duration + 0.02);
  } catch (e) {
    // Bỏ qua nếu trình duyệt chặn audio tự động
  }
}

/* Âm thanh click ngọc bội / khánh gỗ thanh âm cổ Trung Hoa */
function playChineseClickSound(variant = 'jade') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const presets = {
      jade: { freqs: [1318.5, 1975.5, 2637], type: 'sine', decay: 0.19, peak: 0.045 },
      wood: { freqs: [440, 660], type: 'triangle', decay: 0.12, peak: 0.055 },
      brass: { freqs: [880, 1318.5, 1760], type: 'triangle', decay: 0.24, peak: 0.04 },
    };
    const cfg = presets[variant] || presets.jade;

    cfg.freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = cfg.type;
      osc.frequency.setValueAtTime(freq, now + idx * 0.015);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.012, now + cfg.decay);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.015);
      gain.gain.linearRampToValueAtTime(cfg.peak / (idx + 1), now + idx * 0.015 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + cfg.decay);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.015);
      osc.stop(now + cfg.decay + 0.02);
    });
  } catch (e) {
    // Bỏ qua nếu trình duyệt chặn audio tự động
  }
}

/* Âm thanh tương tác với cuộn giấy cổ Trung Hoa: sột soạt giấy Tuyên Chỉ, ma sát trục gỗ & rung khánh tua rua */
function playAncientScrollInteraction(action = 'silk', intensity = 1) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const clampedIntensity = Math.max(0.35, Math.min(1.6, intensity));

    if (action === 'unroll' || action === 'reroll') {
      // Tiếng giấy Tuyên Chỉ mở rộng / cuộn chặt kết hợp âm trục gỗ trầm ấm
      const dur = action === 'unroll' ? 0.52 : 0.42;
      const sampleCount = Math.floor(ctx.sampleRate * dur);
      const noiseBuf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const t = i / sampleCount;
        const envelope = Math.sin(t * Math.PI) * (0.65 + 0.35 * Math.sin(t * Math.PI * 14));
        data[i] = (Math.random() * 2 - 1) * envelope;
      }

      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.Q.value = 1.6;
      if (action === 'unroll') {
        bandpass.frequency.setValueAtTime(720, now);
        bandpass.frequency.exponentialRampToValueAtTime(2650, now + dur * 0.85);
      } else {
        bandpass.frequency.setValueAtTime(2500, now);
        bandpass.frequency.exponentialRampToValueAtTime(680, now + dur * 0.9);
      }

      const paperGain = ctx.createGain();
      paperGain.gain.setValueAtTime(0.0001, now);
      paperGain.gain.linearRampToValueAtTime(0.095 * clampedIntensity, now + 0.05);
      paperGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      noiseSrc.connect(bandpass);
      bandpass.connect(paperGain);
      paperGain.connect(ctx.destination);
      noiseSrc.start(now);
      noiseSrc.stop(now + dur + 0.02);

      // Âm ma sát trục gỗ đàn hương
      const woodOsc = ctx.createOscillator();
      const woodGain = ctx.createGain();
      woodOsc.type = 'triangle';
      woodOsc.frequency.setValueAtTime(action === 'unroll' ? 168 : 225, now);
      woodOsc.frequency.exponentialRampToValueAtTime(action === 'unroll' ? 235 : 152, now + dur * 0.85);

      woodGain.gain.setValueAtTime(0.0001, now);
      woodGain.gain.linearRampToValueAtTime(0.045 * clampedIntensity, now + 0.04);
      woodGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.9);

      woodOsc.connect(woodGain);
      woodGain.connect(ctx.destination);
      woodOsc.start(now);
      woodOsc.stop(now + dur + 0.02);

      // Tiếng khánh đồng / dây lụa ngân nhẹ khi kết thúc thao tác
      const chimeFreq = action === 'unroll' ? 987.77 : 783.99;
      const bellOsc = ctx.createOscillator();
      const bellGain = ctx.createGain();
      bellOsc.type = 'sine';
      bellOsc.frequency.setValueAtTime(chimeFreq, now + dur * 0.45);
      bellGain.gain.setValueAtTime(0.0001, now + dur * 0.45);
      bellGain.gain.linearRampToValueAtTime(0.035 * clampedIntensity, now + dur * 0.45 + 0.02);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.25);

      bellOsc.connect(bellGain);
      bellGain.connect(ctx.destination);
      bellOsc.start(now + dur * 0.45);
      bellOsc.stop(now + dur + 0.28);
      return;
    }

    if (action === 'drag') {
      // Tiếng nấc trục cuộn / ma sát giấy khi kéo trục trái/phải
      const dur = 0.085;
      const sampleCount = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.sin((i / sampleCount) * Math.PI);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1250 + 600 * clampedIntensity, now);
      filter.Q.value = 2.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.05 * clampedIntensity, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + dur + 0.01);
      return;
    }

    // Mặc định ('silk'): chạm nhẹ mặt giấy cuộn thư pháp hoặc dây cột tua rua
    const dur = 0.16;
    const sampleCount = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin((i / sampleCount) * Math.PI), 1.4);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1650, now);
    filter.frequency.exponentialRampToValueAtTime(2900, now + dur);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.042 * clampedIntensity, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.01);
  } catch (e) {
    // Bỏ qua nếu trình duyệt chặn audio tự động
  }
}

/* Mặt dây chuyền & tua rua trang trí hai đầu trục cuộn cổ Trung Hoa */
function ScrollRodPendant({ side }) {
  return (
    <div
      className={`scroll-rod-pendant scroll-rod-pendant--${side}`}
      aria-hidden="true"
    >
      <span className="scroll-rod-pendant-chain" />
      <svg className="scroll-rod-pendant-medallion" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="15" className="pendant-medallion-bg" strokeWidth="2.4" />
        <circle cx="18" cy="18" r="10.5" fill="none" className="pendant-medallion-ring" strokeWidth="1.4" />
        <path d="M18 4 V32 M4 18 H32 M11 11 H25 V25 H11 Z" fill="none" className="pendant-medallion-motif" strokeWidth="1.6" />
      </svg>
      <svg className="scroll-rod-pendant-tassel-svg" viewBox="0 0 36 48">
        <path d="M13 0 H23 L25 7 H11 Z" className="pendant-tassel-cap" strokeWidth="0.8" />
        <path className="tassel-strand tassel-strand-1" d="M12 7 C11 22, 8 36, 4 46" fill="none" strokeWidth="1.4" />
        <path className="tassel-strand tassel-strand-2" d="M14 7 C13 22, 11 36, 8 47" fill="none" strokeWidth="1.4" />
        <path className="tassel-strand tassel-strand-3" d="M17 7 C16 23, 14 37, 12 48" fill="none" strokeWidth="1.5" />
        <path className="tassel-strand tassel-strand-4" d="M19 7 C19 23, 18 37, 17 48" fill="none" strokeWidth="1.4" />
        <path className="tassel-strand tassel-strand-5" d="M22 7 C22 22, 22 36, 22 47" fill="none" strokeWidth="1.4" />
        <path className="tassel-strand tassel-strand-6" d="M24 7 C25 22, 26 35, 27 45" fill="none" strokeWidth="1.3" />
      </svg>
    </div>
  );
}

/* ============================================================================
 * COMPONENT CHÍNH: APP
 * ============================================================================ */
export const HoroscopeScrollExperience = ({ isDark = true }) => {
  const [openPercent, setOpenPercent] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [contentMode, setContentMode] = useState('silent'); // 'silent' | 'podcast'
  const [isAbsorbingIntoBagua, setIsAbsorbingIntoBagua] = useState(false);
  const [isRolledInCenter, setIsRolledInCenter] = useState(false);
  const [isScrollConfirmed, setIsScrollConfirmed] = useState(false);
  const [waterSplashActive, setWaterSplashActive] = useState(false);
  const [selectedZodiacChi, setSelectedZodiacChi] = useState('Thân');
  const [zodiacFilter, setZodiacFilter] = useState('all');
  const [searchedBirthYear, setSearchedBirthYear] = useState('');
  const [inputBirthYear, setInputBirthYear] = useState('1992');
  const [compassLuckyIdx, setCompassLuckyIdx] = useState(0);
  const [isCompassSpinning, setIsCompassSpinning] = useState(false);
  const [countdownSec, setCountdownSec] = useState(null);
  const [isPodcastPlaying, setIsPodcastPlaying] = useState(false);
  const [podcastTime, setPodcastTime] = useState(0);
  const [podcastDuration, setPodcastDuration] = useState(0);
  const [autoSyncScroll, setAutoSyncScroll] = useState(true);
  const [fallbackTick, setFallbackTick] = useState(0);
  const [podcastChaptersMap, setPodcastChaptersMap] = useState(() => {
    try {
      const cached = localStorage.getItem(PODCAST_ANALYSIS_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object' && parsed[0]) {
          return parsed;
        }
      }
    } catch (e) {}
    return PODCAST_EPISODE_CHAPTERS;
  });
  const [isMp3SyncedFromAudio, setIsMp3SyncedFromAudio] = useState(() => {
    try {
      return Boolean(localStorage.getItem(PODCAST_ANALYSIS_STORAGE_KEY));
    } catch (e) {
      return false;
    }
  });
  const [mp3AnalysisState, setMp3AnalysisState] = useState({
    status: 'idle', // 'idle' | 'loading' | 'success' | 'error'
    message: '',
  });
  const [customAudioUrl, setCustomAudioUrl] = useState(PODCAST_MP3_URL);
  const [smartScaleMode, setSmartScaleMode] = useState('auto');
  const [smartFitMetrics, setSmartFitMetrics] = useState({
    viewportW: 1280,
    viewportH: 800,
    isCompactScreen: false,
    rodWidthPct: 4.2,
    stageScale: 1,
  });
  const [collapsedBlocks, setCollapsedBlocks] = useState({});
  const [allBlocksCollapsed, setAllBlocksCollapsed] = useState(false);
  const [pageTurnEffect, setPageTurnEffect] = useState(null);
  const [isDraggingRod, setIsDraggingRod] = useState(null);
  const [paperRipples, setPaperRipples] = useState([]);
  const [readingProgress, setReadingProgress] = useState(0);

  const universeRef = useRef(null);
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const scrollFrameRef = useRef(null);
  const scrollBodyRef = useRef(null);
  const leftRodRef = useRef(null);
  const rightRodRef = useRef(null);
  const baguaCoreVideoRef = useRef(null);
  const mp3FileInputRef = useRef(null);
  const autoAnalyzedOnceRef = useRef(false);

  const countdownTimerRef = useRef(null);
  const animFrameRef = useRef(null);
  const waterSplashTimerRef = useRef(null);
  const fallbackIntervalRef = useRef(null);
  const dragStateRef = useRef(null);
  const pageTurnTimerRef = useRef(null);
  const touchSwipeRef = useRef(null);
  const lastDragSoundTimeRef = useRef(0);
  const stateRef = useRef({
    openPercent,
    activeChapter,
    isScrollConfirmed,
    isPodcastPlaying,
    podcastTime,
    podcastDuration,
    autoSyncScroll,
    fallbackTick,
    countdownSec,
    podcastChaptersMap,
  });

  stateRef.current = {
    openPercent,
    activeChapter,
    isScrollConfirmed,
    isPodcastPlaying,
    podcastTime,
    podcastDuration,
    autoSyncScroll,
    fallbackTick,
    countdownSec,
    podcastChaptersMap,
  };

  const applyAnalyzedChapters = useCallback((analyzedData) => {
    if (!analyzedData || !Array.isArray(analyzedData.chapters) || analyzedData.chapters.length === 0) {
      return false;
    }
    const nextMap = { ...PODCAST_EPISODE_CHAPTERS };
    analyzedData.chapters.forEach((ch, idx) => {
      const chId =
        typeof ch.chapterId === 'number' && ch.chapterId >= 0 && ch.chapterId <= 5
          ? ch.chapterId
          : idx % 6;
      if (Array.isArray(ch.segments) && ch.segments.length > 0) {
        nextMap[chId] = {
          episodeTag: ch.episodeTag || nextMap[chId].episodeTag,
          headline: ch.headline || nextMap[chId].headline,
          intro: ch.intro || nextMap[chId].intro,
          startSec: Number.isFinite(ch.startSec) ? ch.startSec : ch.segments[0].startSec,
          endSec: Number.isFinite(ch.endSec)
            ? ch.endSec
            : ch.segments[ch.segments.length - 1].endSec,
          segments: ch.segments.map((seg, sIdx) => ({
            beat: seg.beat || String(sIdx + 1).padStart(2, '0'),
            cue: seg.cue || `Phân đoạn ${sIdx + 1}`,
            quote: seg.quote || '',
            script: seg.script || '',
            takeaway: seg.takeaway || '',
            startSec: Number.isFinite(seg.startSec) ? seg.startSec : undefined,
            endSec: Number.isFinite(seg.endSec) ? seg.endSec : undefined,
          })),
        };
      }
    });
    setPodcastChaptersMap(nextMap);
    setIsMp3SyncedFromAudio(true);
    try {
      localStorage.setItem(PODCAST_ANALYSIS_STORAGE_KEY, JSON.stringify(nextMap));
    } catch (e) {}
    return true;
  }, []);

  const runAnalyzeMp3FromUrl = useCallback(async () => {
    setMp3AnalysisState({
      status: 'loading',
      message: 'Đang tải luồng âm thanh MP3 từ máy chủ...',
    });
    try {
      const res = await fetch(customAudioUrl, { mode: 'cors' });
      if (!res.ok) {
        throw new Error(`Không thể tải MP3 (HTTP ${res.status})`);
      }
      const blob = await res.blob();
      const buffer = await blob.arrayBuffer();
      const base64Audio = arrayBufferToBase64(buffer);
      const dur = audioRef.current?.duration || stateRef.current.podcastDuration || 0;

      setMp3AnalysisState({
        status: 'loading',
        message: 'AI đang nghe & bóc tách lời bình từng phân đoạn...',
      });

      const parsed = await analyzeMp3WithGemini(base64Audio, blob.type || 'audio/mp3', dur);
      const ok = applyAnalyzedChapters(parsed);
      if (!ok) {
        throw new Error('Dữ liệu bóc tách chưa đầy đủ.');
      }
      setMp3AnalysisState({
        status: 'success',
        message: 'Đã cập nhật nội dung & mốc thời gian chính xác từ MP3!',
      });
    } catch (err) {
      setMp3AnalysisState({
        status: 'error',
        message:
          'Máy chủ MP3 chặn đọc trực tiếp từ trình duyệt (CORS). Bạn có thể bấm "Tải tệp MP3 lên" để AI bóc tách ngay.',
      });
    }
  }, [customAudioUrl, applyAnalyzedChapters]);

  const handleLocalMp3Upload = useCallback(
    async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      e.target.value = '';
      setMp3AnalysisState({
        status: 'loading',
        message: `Đang đọc tệp "${file.name}" & bóc tách nội dung...`,
      });
      try {
        const localUrl = URL.createObjectURL(file);
        setCustomAudioUrl(localUrl);
        if (audioRef.current) {
          audioRef.current.src = localUrl;
          audioRef.current.load();
        }
        const buffer = await file.arrayBuffer();
        const base64Audio = arrayBufferToBase64(buffer);
        const parsed = await analyzeMp3WithGemini(
          base64Audio,
          file.type || 'audio/mp3',
          audioRef.current?.duration || 0
        );
        const ok = applyAnalyzedChapters(parsed);
        if (!ok) {
          throw new Error('Không thể cấu trúc nội dung từ tệp này.');
        }
        setMp3AnalysisState({
          status: 'success',
          message: `Đã đồng bộ nội dung Podcast từ "${file.name}"!`,
        });
      } catch (err) {
        setMp3AnalysisState({
          status: 'error',
          message: 'Không thể phân tích tệp âm thanh này. Vui lòng thử lại với tệp MP3 hợp lệ.',
        });
      }
    },
    [applyAnalyzedChapters]
  );

  const resetPodcastToDefault = useCallback(() => {
    setPodcastChaptersMap(PODCAST_EPISODE_CHAPTERS);
    setIsMp3SyncedFromAudio(false);
    setMp3AnalysisState({ status: 'idle', message: '' });
    try {
      localStorage.removeItem(PODCAST_ANALYSIS_STORAGE_KEY);
    } catch (e) {}
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const toggleBlockCollapse = useCallback((key, e) => {
    if (e) e.stopPropagation();
    setCollapsedBlocks((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }, []);

  const toggleAllBlocksCollapse = useCallback(() => {
    setAllBlocksCollapsed((prev) => !prev);
  }, []);

  useEffect(() => {
    const updateSmartFit = () => {
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      let stageScale = 1;
      if (smartScaleMode === 'compact') {
        stageScale = 0.94;
      } else if (smartScaleMode === 'expanded') {
        stageScale = 1.03;
      }
      setSmartFitMetrics({
        viewportW: vw,
        viewportH: vh,
        isCompactScreen: false,
        rodWidthPct: 4.2,
        stageScale,
      });
    };
    updateSmartFit();
    window.addEventListener('resize', updateSmartFit);
    return () => window.removeEventListener('resize', updateSmartFit);
  }, [smartScaleMode]);

  useEffect(() => {
    if (
      contentMode === 'podcast' &&
      openPercent > 55 &&
      isScrollConfirmed &&
      !isMp3SyncedFromAudio &&
      !autoAnalyzedOnceRef.current &&
      mp3AnalysisState.status === 'idle'
    ) {
      autoAnalyzedOnceRef.current = true;
      runAnalyzeMp3FromUrl();
    }
  }, [
    contentMode,
    openPercent,
    isScrollConfirmed,
    isMp3SyncedFromAudio,
    mp3AnalysisState.status,
    runAnalyzeMp3FromUrl,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = null;
    let stars = [];
    const shootingStars = [];
    const pointerOffset = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const CONSTELLATIONS = [
      {
        color: 'rgba(240, 198, 116, 0.24)',
        lightColor: 'rgba(217, 119, 6, 0.34)',
        starColor: '#f0c674',
        lightStarColor: '#d97706',
        points: [
          { x: 0.14, y: 0.22, r: 2.2, label: 'Thiên Cơ' },
          { x: 0.21, y: 0.17, r: 2.0 },
          { x: 0.29, y: 0.21, r: 2.3, label: 'Thái Dương' },
          { x: 0.26, y: 0.31, r: 1.9 },
          { x: 0.17, y: 0.33, r: 2.0 },
        ],
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2],
        ],
      },
      {
        color: 'rgba(168, 251, 255, 0.24)',
        lightColor: 'rgba(29, 78, 216, 0.32)',
        starColor: '#a8fbff',
        lightStarColor: '#1d4ed8',
        points: [
          { x: 0.74, y: 0.19, r: 2.2, label: 'Hóa Khoa' },
          { x: 0.82, y: 0.15, r: 2.1 },
          { x: 0.88, y: 0.23, r: 2.3, label: 'Thiên Phủ' },
          { x: 0.83, y: 0.32, r: 2.0 },
          { x: 0.75, y: 0.29, r: 1.9 },
        ],
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2],
        ],
      },
      {
        color: 'rgba(125, 211, 252, 0.22)',
        lightColor: 'rgba(2, 132, 199, 0.32)',
        starColor: '#7dd3fc',
        lightStarColor: '#0284c7',
        points: [
          { x: 0.16, y: 0.76, r: 2.0 },
          { x: 0.22, y: 0.72, r: 1.8 },
          { x: 0.28, y: 0.78, r: 2.1 },
          { x: 0.34, y: 0.74, r: 1.9 },
        ],
        edges: [
          [0, 1], [1, 2], [2, 3],
        ],
      },
      {
        color: 'rgba(226, 232, 240, 0.22)',
        lightColor: 'rgba(180, 83, 9, 0.3)',
        starColor: '#e2e8f0',
        lightStarColor: '#b45309',
        points: [
          { x: 0.72, y: 0.77, r: 2.0 },
          { x: 0.78, y: 0.73, r: 2.2 },
          { x: 0.85, y: 0.79, r: 1.9 },
          { x: 0.80, y: 0.85, r: 1.8 },
        ],
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 0],
        ],
      },
    ];

    function buildStars() {
      const count = Math.min(220, Math.max(95, Math.floor((width * height) / 6800)));
      const palette = ['#ffffff', '#bae6fd', '#f0c674', '#a8fbff', '#fde68a'];
      const lightPalette = ['#d97706', '#1d4ed8', '#0284c7', '#b45309', '#4f46e5'];
      stars = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.75 + Math.random() * 1.75,
        alpha: 0.35 + Math.random() * 0.65,
        twinkleSpeed: 0.015 + Math.random() * 0.035,
        phase: Math.random() * Math.PI * 2,
        depth: 0.2 + Math.random() * 0.85,
        color: palette[idx % palette.length],
        lightColor: lightPalette[idx % lightPalette.length],
        isCrossFlare: idx % 13 === 0,
      }));
    }

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width || window.innerWidth));
      height = Math.max(1, Math.floor(rect.height || window.innerHeight));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
    }

    function spawnShootingStar() {
      const fromLeft = Math.random() > 0.35;
      shootingStars.push({
        x: fromLeft ? Math.random() * width * 0.7 : width * (0.4 + Math.random() * 0.55),
        y: Math.random() * height * 0.42,
        vx: (fromLeft ? 1 : -1) * (4.2 + Math.random() * 3.5),
        vy: 2.2 + Math.random() * 2.4,
        life: 0,
        maxLife: 42 + Math.floor(Math.random() * 22),
        length: 55 + Math.random() * 55,
      });
    }

    function drawFourPointStar(cx, cy, r, color, alpha, isDarkTheme) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.shadowColor = isDarkTheme ? color : 'rgba(217, 119, 6, 0.65)';
      ctx.shadowBlur = isDarkTheme ? r * 5 : r * 6.5;

      ctx.beginPath();
      ctx.arc(cx, cy, r * (isDarkTheme ? 0.75 : 0.9), 0, Math.PI * 2);
      ctx.fill();

      const spike = r * (isDarkTheme ? 3.4 : 4.1);
      const inner = r * 0.36;
      ctx.beginPath();
      ctx.moveTo(cx, cy - spike);
      ctx.quadraticCurveTo(cx, cy, cx + spike, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy + spike);
      ctx.quadraticCurveTo(cx, cy, cx - spike, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy - spike);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, inner, 0, Math.PI * 2);
      ctx.fillStyle = isDarkTheme ? '#ffffff' : '#fef3c7';
      ctx.fill();
      ctx.restore();
    }

    function drawStarfield(t, isDarkTheme) {
      const px = pointerOffset.x;
      const py = pointerOffset.y;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = 0.6 + 0.4 * Math.sin(t * (s.twinkleSpeed * 60) + s.phase);
        const alpha = Math.min(1, s.alpha * twinkle);
        const sx = (s.x + px * s.depth + width) % width;
        const sy = (s.y + py * s.depth + height) % height;

        if (s.isCrossFlare) {
          drawFourPointStar(sx, sy, s.radius, s.color, alpha, isDarkTheme);
        } else {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    function drawConstellations(t, isDarkTheme) {
      const px = pointerOffset.x * 0.45;
      const py = pointerOffset.y * 0.45;

      CONSTELLATIONS.forEach((con, cIdx) => {
        const pulse = 0.72 + 0.28 * Math.sin(t * 1.1 + cIdx * 1.7);

        ctx.save();
        ctx.strokeStyle = con.color;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.lineDashOffset = -t * 6;
        con.edges.forEach(([aIdx, bIdx]) => {
          const pA = con.points[aIdx];
          const pB = con.points[bIdx];
          ctx.beginPath();
          ctx.moveTo(pA.x * width + px, pA.y * height + py);
          ctx.lineTo(pB.x * width + px, pB.y * height + py);
          ctx.stroke();
        });
        ctx.restore();

        con.points.forEach((pt, pIdx) => {
          const cx = pt.x * width + px;
          const cy = pt.y * height + py;
          const starAlpha = Math.min(1, (0.74 + 0.26 * Math.sin(t * 2.2 + pIdx + cIdx)) * pulse);
          drawFourPointStar(cx, cy, pt.r, con.starColor, starAlpha, isDarkTheme);

          if (pt.label && width >= 640) {
            ctx.save();
            ctx.font = '700 11px Play, sans-serif';
            ctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
            ctx.fillText(pt.label, cx + 9, cy + 3.5);
            ctx.restore();
          }
        });
      });
    }

    function drawShootingStars() {
      if (Math.random() < 0.005) {
        spawnShootingStar();
      }
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life += 1;

        const progress = st.life / st.maxLife;
        const fade = Math.sin(progress * Math.PI);
        const mag = Math.hypot(st.vx, st.vy) || 1;
        const tailX = st.x - (st.vx / mag) * st.length;
        const tailY = st.y - (st.vy / mag) * st.length;

        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * fade})`);
        grad.addColorStop(0.35, `rgba(186, 230, 253, ${0.45 * fade})`);
        grad.addColorStop(1, 'rgba(186, 230, 253, 0)');

        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
        ctx.restore();

        if (st.life >= st.maxLife) {
          shootingStars.splice(i, 1);
        }
      }
    }

    function renderFrame(timeMs) {
      const t = timeMs * 0.001;
      pointerOffset.x += (pointerOffset.targetX - pointerOffset.x) * 0.05;
      pointerOffset.y += (pointerOffset.targetY - pointerOffset.y) * 0.05;

      ctx.clearRect(0, 0, width, height);
      const isDarkTheme = document.documentElement.classList.contains('dark');

      drawStarfield(t, isDarkTheme);
      drawConstellations(t, isDarkTheme);
      drawShootingStars(isDarkTheme);

      rafId = requestAnimationFrame(renderFrame);
    }

    const handlePointerMove = (e) => {
      if (!width || !height) return;
      pointerOffset.targetX = ((e.clientX / width) - 0.5) * -18;
      pointerOffset.targetY = ((e.clientY / height) - 0.5) * -18;
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointermove', handlePointerMove);
    resizeCanvas();
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  const stopAllNarration = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setCountdownSec(null);

    if (fallbackIntervalRef.current) {
      clearInterval(fallbackIntervalRef.current);
      fallbackIntervalRef.current = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPodcastPlaying(false);
  }, []);

  const startFallbackVietnameseSpeech = useCallback(() => {
    setIsPodcastPlaying(true);
    setFallbackTick(0);

    const speakSegmentLine = (chapterId, segIdx) => {
      if (!('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const ep = stateRef.current.podcastChaptersMap[chapterId] || PODCAST_EPISODE_CHAPTERS[0];
        const lines =
          ep?.segments?.map((s) => s.script).filter(Boolean) ||
          PODCAST_NARRATION_SCRIPTS[chapterId] ||
          PODCAST_NARRATION_SCRIPTS[0];
        const textToSpeak = lines[segIdx % lines.length] || lines[0];
        const utter = new SpeechSynthesisUtterance(textToSpeak);
        utter.lang = 'vi-VN';
        utter.rate = 1.02;
        window.speechSynthesis.speak(utter);
      } catch (e) {}
    };

    speakSegmentLine(stateRef.current.activeChapter, 0);

    if (fallbackIntervalRef.current) clearInterval(fallbackIntervalRef.current);
    fallbackIntervalRef.current = setInterval(() => {
      setFallbackTick((prevTick) => {
        const nextTick = prevTick + 1;
        const segIdx = nextTick % 6;
        let targetChapter = stateRef.current.activeChapter;
        if (stateRef.current.autoSyncScroll && segIdx === 0) {
          targetChapter = (targetChapter + 1) % SCROLL_CHAPTERS.length;
          if (targetChapter !== stateRef.current.activeChapter) {
            setActiveChapter(targetChapter);
          }
        }
        speakSegmentLine(targetChapter, segIdx);
        return nextTick;
      });
    }, 5200);
  }, []);

  const playPodcastAtRatio = useCallback(
    (targetRatio = null, exactSec = null) => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      setCountdownSec(null);

      const audio = audioRef.current;
      if (!audio) {
        startFallbackVietnameseSpeech();
        return;
      }

      if (
        typeof exactSec === 'number' &&
        Number.isFinite(exactSec) &&
        exactSec >= 0
      ) {
        const maxDur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration - 0.2 : exactSec;
        audio.currentTime = Math.max(0, Math.min(maxDur, exactSec));
        setPodcastTime(audio.currentTime);
      } else if (
        typeof targetRatio === 'number' &&
        Number.isFinite(audio.duration) &&
        audio.duration > 0
      ) {
        audio.currentTime = Math.max(
          0,
          Math.min(audio.duration - 0.2, targetRatio * audio.duration)
        );
        setPodcastTime(audio.currentTime);
      }

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            setIsPodcastPlaying(true);
          })
          .catch(() => {
            startFallbackVietnameseSpeech();
          });
      } else {
        setIsPodcastPlaying(true);
      }
    },
    [startFallbackVietnameseSpeech]
  );

  const startThreeSecondCountdown = useCallback(() => {
    stopAllNarration();
    if (audioRef.current) {
      audioRef.current.load();
    }

    let remaining = 3;
    setCountdownSec(3);

    countdownTimerRef.current = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        setCountdownSec(remaining);
      } else {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
        setCountdownSec(null);
        playPodcastAtRatio(null);
      }
    }, 1000);
  }, [stopAllNarration, playPodcastAtRatio]);

  const jumpToSegment = useCallback(
    (chapterId, segIdx) => {
      const selectedText = window.getSelection ? window.getSelection().toString() : '';
      if (selectedText && selectedText.trim().length > 0) {
        return;
      }
      const ch = SCROLL_CHAPTERS[chapterId] || SCROLL_CHAPTERS[0];
      const ep = stateRef.current.podcastChaptersMap[chapterId];
      const exactStart = ep?.segments?.[segIdx]?.startSec;
      const totalSegs = Math.max(1, ep?.segments?.length || 6);
      setActiveChapter(chapterId);
      const targetRatio =
        ch.startRatio + ((segIdx + 0.05) / totalSegs) * (ch.endRatio - ch.startRatio);
      playPodcastAtRatio(targetRatio, typeof exactStart === 'number' ? exactStart : null);
    },
    [playPodcastAtRatio]
  );

  const animateOpenPercent = useCallback((targetPercent, onDone) => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    const startVal = stateRef.current.openPercent;
    const duration = targetPercent > startVal ? 1150 : 680;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const nextPercent = startVal + (targetPercent - startVal) * eased;
      setOpenPercent(nextPercent);

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
        if (typeof onDone === 'function') onDone();
      }
    }
    animFrameRef.current = requestAnimationFrame(step);
  }, []);

  const triggerWaterSplashEffect = useCallback(() => {
    if (waterSplashTimerRef.current) {
      clearTimeout(waterSplashTimerRef.current);
    }
    setWaterSplashActive(true);
    waterSplashTimerRef.current = setTimeout(() => {
      setWaterSplashActive(false);
      waterSplashTimerRef.current = null;
    }, 1350);
  }, []);

  const openScrollFromBagua = useCallback(
    (requireNotice = true) => {
      if (stateRef.current.openPercent > 55) return;
      playScrollChime(true);
      playAncientScrollInteraction('unroll', 1.15);
      setIsAbsorbingIntoBagua(false);
      setIsRolledInCenter(false);
      setIsScrollConfirmed(!requireNotice);
      triggerWaterSplashEffect();
      animateOpenPercent(100);
    },
    [animateOpenPercent, triggerWaterSplashEffect]
  );

  const openScrollAtDestination = useCallback(
    ({ mode = 'silent', chapterId = 0, playAudio = false, startCountdown = false }) => {
      playScrollChime(true);
      playAncientScrollInteraction('unroll', 1.1);
      setIsAbsorbingIntoBagua(false);
      setIsRolledInCenter(false);
      setIsScrollConfirmed(true);
      setContentMode(mode);
      setActiveChapter(chapterId);
      if (scrollBodyRef.current) {
        scrollBodyRef.current.scrollTop = 0;
      }
      triggerWaterSplashEffect();
      animateOpenPercent(100, () => {
        if (startCountdown) {
          startThreeSecondCountdown();
        } else if (playAudio) {
          playPodcastAtRatio(SCROLL_CHAPTERS[chapterId]?.startRatio ?? 0);
        } else {
          stopAllNarration();
        }
      });
    },
    [animateOpenPercent, triggerWaterSplashEffect, startThreeSecondCountdown, playPodcastAtRatio, stopAllNarration]
  );

  const closeScrollByCord = useCallback(() => {
    playScrollChime(false);
    playAncientScrollInteraction('reroll', 1.15);
    stopAllNarration();
    setIsAbsorbingIntoBagua(true);
    setIsScrollConfirmed(false);
    setIsRolledInCenter(true);
    animateOpenPercent(0, () => {
      setIsRolledInCenter(true);
      setTimeout(() => {
        setIsAbsorbingIntoBagua(false);
      }, 360);
    });
  }, [stopAllNarration, animateOpenPercent]);

  const triggerPageTurnEffect = useCallback((dir) => {
    if (pageTurnTimerRef.current) {
      clearTimeout(pageTurnTimerRef.current);
    }
    playPageTurnRustle();
    setPageTurnEffect({ dir, id: Date.now() });
    pageTurnTimerRef.current = setTimeout(() => {
      setPageTurnEffect(null);
      pageTurnTimerRef.current = null;
    }, 680);
  }, []);

  const handleScrollFramePointerMove = useCallback((e) => {
    const el = scrollFrameRef.current;
    if (!el || stateRef.current.openPercent <= 55) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    el.style.setProperty('--cursor-x', `${(nx * 100).toFixed(1)}%`);
    el.style.setProperty('--cursor-y', `${(ny * 100).toFixed(1)}%`);
  }, []);

  const handleScrollFramePointerLeave = useCallback(() => {
    const el = scrollFrameRef.current;
    if (!el) return;
    el.style.setProperty('--cursor-x', '50%');
    el.style.setProperty('--cursor-y', '50%');
  }, []);

  const handleParchmentClick = useCallback((e) => {
    if (e.target && e.target.closest('button, input, a')) return;
    playAncientScrollInteraction('silk', 0.9);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now() + Math.random();
    setPaperRipples((prev) => [...prev.slice(-4), { id, x, y }]);
    setTimeout(() => {
      setPaperRipples((prev) => prev.filter((r) => r.id !== id));
    }, 760);
  }, []);

  const handleBodyScroll = useCallback((e) => {
    const el = e.currentTarget;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 4) {
      setReadingProgress(0);
      return;
    }
    const pct = Math.min(100, Math.max(0, (el.scrollTop / maxScroll) * 100));
    setReadingProgress(pct);
  }, []);

  const handleParchmentTouchStart = useCallback((e) => {
    if (!e.touches || e.touches.length !== 1) return;
    touchSwipeRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now(),
    };
  }, []);

  const goToScrollChapter = useCallback(
    (targetChapterId) => {
      if (stateRef.current.openPercent <= 55 || !stateRef.current.isScrollConfirmed) return;
      if (targetChapterId === stateRef.current.activeChapter) return;
      triggerPageTurnEffect(targetChapterId > stateRef.current.activeChapter ? 'next' : 'prev');
      setActiveChapter(targetChapterId);
      if (scrollBodyRef.current) {
        scrollBodyRef.current.scrollTop = 0;
      }
    },
    [triggerPageTurnEffect]
  );

  const turnScrollChapter = useCallback(
    (direction) => {
      if (stateRef.current.openPercent <= 55 || !stateRef.current.isScrollConfirmed) return;
      const availableChapters =
        contentMode === 'silent'
          ? SCROLL_CHAPTERS.filter((ch) => ch.id !== 5)
          : SCROLL_CHAPTERS;
      const currentIdx = Math.max(
        0,
        availableChapters.findIndex((ch) => ch.id === stateRef.current.activeChapter)
      );
      const nextChapter =
        availableChapters[(currentIdx + direction + availableChapters.length) % availableChapters.length];
      if (!nextChapter) return;
      triggerPageTurnEffect(direction >= 0 ? 'next' : 'prev');
      setActiveChapter(nextChapter.id);
      if (scrollBodyRef.current) {
        scrollBodyRef.current.scrollTop = 0;
      }
    },
    [contentMode, triggerPageTurnEffect]
  );

  const handleParchmentTouchEnd = useCallback(
    (e) => {
      const start = touchSwipeRef.current;
      touchSwipeRef.current = null;
      if (!start || !e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - start.x;
      const dy = e.changedTouches[0].clientY - start.y;
      const dt = Date.now() - start.time;
      if (dt < 550 && Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        turnScrollChapter(dx < 0 ? 1 : -1);
      }
    },
    [turnScrollChapter]
  );

  useEffect(() => {
    const handlePointerMove = (e) => {
      const dragState = dragStateRef.current;
      if (!dragState) return;
      const dx = e.clientX - dragState.startX;
      if (Math.abs(dx) > 6) dragState.moved = true;
      if (!dragState.moved) return;

      const deltaPct =
        ((dragState.side === 'right' ? dx : -dx) / (dragState.frameWidth * 0.44)) * 100;
      const nextPct = Math.max(0, Math.min(100, dragState.startPercent + deltaPct));
      setOpenPercent(nextPct);

      const nowMs = performance.now();
      if (nowMs - lastDragSoundTimeRef.current > 95) {
        lastDragSoundTimeRef.current = nowMs;
        const speedRatio = Math.min(1.5, Math.max(0.45, Math.abs(dx) / 48));
        playAncientScrollInteraction('drag', speedRatio);
      }
    };

    const handlePointerUp = () => {
      const dragState = dragStateRef.current;
      if (!dragState) return;
      dragStateRef.current = null;
      setIsDraggingRod(null);

      if (!dragState.moved) {
        if (stateRef.current.openPercent > 55 && stateRef.current.isScrollConfirmed) {
          turnScrollChapter(dragState.side === 'right' ? 1 : -1);
        }
        return;
      }

      const currentPct = stateRef.current.openPercent;
      if (currentPct < 42) {
        playScrollChime(false);
        playAncientScrollInteraction('reroll', 1.1);
        stopAllNarration();
        setIsAbsorbingIntoBagua(true);
        setIsScrollConfirmed(false);
        setIsRolledInCenter(true);
        animateOpenPercent(0, () => {
          setIsRolledInCenter(true);
          setTimeout(() => {
            setIsAbsorbingIntoBagua(false);
          }, 360);
        });
      } else {
        const shouldStartAudio = dragState.startPercent <= 55;
        playScrollChime(true);
        playAncientScrollInteraction('unroll', 1.05);
        setIsAbsorbingIntoBagua(false);
        setIsRolledInCenter(false);
        triggerWaterSplashEffect();
        animateOpenPercent(100, () => {
          if (shouldStartAudio && stateRef.current.isScrollConfirmed) {
            startThreeSecondCountdown();
          }
        });
      }
    };

    const handleKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.key === 'Escape' && stateRef.current.openPercent > 55) {
        closeScrollByCord();
      } else if (
        e.key === 'ArrowRight' &&
        stateRef.current.openPercent > 55 &&
        stateRef.current.isScrollConfirmed
      ) {
        turnScrollChapter(1);
      } else if (
        e.key === 'ArrowLeft' &&
        stateRef.current.openPercent > 55 &&
        stateRef.current.isScrollConfirmed
      ) {
        turnScrollChapter(-1);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('keydown', handleKeyDown);
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (waterSplashTimerRef.current) clearTimeout(waterSplashTimerRef.current);
      if (fallbackIntervalRef.current) clearInterval(fallbackIntervalRef.current);
      if (pageTurnTimerRef.current) clearTimeout(pageTurnTimerRef.current);
    };
  }, [turnScrollChapter, animateOpenPercent, startThreeSecondCountdown, closeScrollByCord]);

  const startRodPointer = (e, side) => {
    e.stopPropagation();
    playAncientScrollInteraction('silk', 1.0);
    const rect = scrollFrameRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    setIsDraggingRod(side);
    dragStateRef.current = {
      side,
      startX: e.clientX,
      startPercent: stateRef.current.openPercent,
      frameWidth: rect.width,
      moved: false,
    };
  };

  // Dựng trước các vòng SVG của La Bàn & Watermark
  const outer64SvgContent = useMemo(() => {
    const hexagrams = [];
    for (let idx = 0; idx < 64; idx++) {
      const angle = (idx * 360) / 64;
      const lines = [];
      for (let lineIdx = 0; lineIdx < 6; lineIdx++) {
        const isSolid = (idx >> lineIdx) & 1;
        const y = 10 + lineIdx * 2.6;
        if (isSolid) {
          lines.push(
            <line key={lineIdx} x1="244.5" y1={y} x2="255.5" y2={y} stroke="var(--luopan-ink)" strokeWidth="1.15" />
          );
        } else {
          lines.push(
            <g key={lineIdx}>
              <line x1="244.5" y1={y} x2="248.8" y2={y} stroke="var(--luopan-ink)" strokeWidth="1.15" />
              <line x1="251.2" y1={y} x2="255.5" y2={y} stroke="var(--luopan-ink)" strokeWidth="1.15" />
            </g>
          );
        }
      }
      hexagrams.push(
        <g key={idx} transform={`rotate(${angle} 250 250)`}>
          <line x1="250" y1="6" x2="250" y2="28" stroke="var(--luopan-ink-faint)" strokeWidth="0.6" />
          {lines}
        </g>
      );
    }

    const degrees = [];
    for (let deg = 0; deg < 360; deg += 10) {
      degrees.push(
        <g key={deg} transform={`rotate(${deg} 250 250)`}>
          <line x1="250" y1="28" x2="250" y2="34" stroke="var(--luopan-ink-mid)" strokeWidth="0.9" />
          <text x="250" y="43" textAnchor="middle" fill="var(--luopan-ink)" fontSize="6.8" fontWeight="700">
            {deg}
          </text>
        </g>
      );
    }

    return (
      <g className="spin-cw-luopan">
        <circle cx="250" cy="250" r="245" fill="none" stroke="var(--luopan-ink)" strokeWidth="1.8" />
        <circle cx="250" cy="250" r="222" fill="none" stroke="var(--luopan-ink-mid)" strokeWidth="1" />
        <circle cx="250" cy="250" r="201" fill="none" stroke="var(--luopan-ink-soft)" strokeWidth="0.9" />
        {hexagrams}
        {degrees}
      </g>
    );
  }, []);

  const mid24TermsSvgContent = useMemo(() => {
    const items = [];
    for (let idx = 0; idx < 24; idx++) {
      const angle = (idx * 360) / 24;
      items.push(
        <g key={idx} transform={`rotate(${angle} 250 250)`}>
          <line x1="250" y1="54" x2="250" y2="100" stroke="var(--luopan-ink-faint)" strokeWidth="0.7" />
          <text x="250" y="72" textAnchor="middle" fill="var(--luopan-ink)" fontSize="8.2" fontWeight="700">
            {TWENTY_FOUR_SOLAR_TERMS[idx]}
          </text>
          <text x="250" y="90" textAnchor="middle" fill="var(--luopan-ink-mid)" fontSize="7.4" fontWeight="700">
            {DIA_CHI[idx % 12]}
          </text>
        </g>
      );
    }
    return (
      <g className="spin-ccw-luopan">
        <circle cx="250" cy="250" r="196" fill="none" stroke="var(--luopan-ink)" strokeWidth="1.4" />
        <circle cx="250" cy="250" r="171" fill="none" stroke="var(--luopan-ink-faint)" strokeWidth="0.8" />
        <circle cx="250" cy="250" r="150" fill="none" stroke="var(--luopan-ink-mid)" strokeWidth="1" />
        {items}
      </g>
    );
  }, []);

  const inner24MountainsSvgContent = useMemo(() => {
    const mountains = [];
    for (let idx = 0; idx < 24; idx++) {
      const angle = (idx * 360) / 24;
      mountains.push(
        <g key={idx} transform={`rotate(${angle} 250 250)`}>
          <line x1="250" y1="102" x2="250" y2="142" stroke="var(--luopan-ink-faint)" strokeWidth="0.7" />
          <text x="250" y="123" textAnchor="middle" fill="var(--luopan-ink)" fontSize="11.5" fontWeight="700">
            {TWENTY_FOUR_MOUNTAINS[idx]}
          </text>
        </g>
      );
    }

    const trigrams = [];
    for (let idx = 0; idx < 8; idx++) {
      const angle = (idx * 360) / 8;
      const lines = BAGUA_TRIGRAM_LINES[idx].map((isSolid, lIdx) => {
        const y = 136 + lIdx * 4.2;
        if (isSolid) {
          return (
            <line key={lIdx} x1="241" y1={y} x2="259" y2={y} stroke="var(--luopan-ink)" strokeWidth="2.1" />
          );
        }
        return (
          <g key={lIdx}>
            <line x1="241" y1={y} x2="248" y2={y} stroke="var(--luopan-ink)" strokeWidth="2.1" />
            <line x1="252" y1={y} x2="259" y2={y} stroke="var(--luopan-ink)" strokeWidth="2.1" />
          </g>
        );
      });
      trigrams.push(
        <g key={idx} transform={`rotate(${angle} 250 250)`}>
          {lines}
        </g>
      );
    }

    return (
      <g className="spin-cw-luopan">
        <circle cx="250" cy="250" r="148" fill="none" stroke="var(--luopan-ink)" strokeWidth="1.5" />
        <circle cx="250" cy="250" r="108" fill="none" stroke="var(--luopan-ink-mid)" strokeWidth="1.1" />
        {mountains}
        {trigrams}
      </g>
    );
  }, []);

  const watermarkSvgContent = useMemo(() => {
    const trigrams = BAGUA_TRIGRAM_LINES.map((bars, idx) => {
      const angle = idx * 45;
      return (
        <g key={idx} transform={`rotate(${angle} 100 100)`}>
          {bars.map((isSolid, lIdx) => {
            const y = 16 + lIdx * 4.5;
            if (isSolid) {
              return (
                <line key={lIdx} x1="91" y1={y} x2="109" y2={y} stroke="var(--scroll-ink)" strokeWidth="2.4" />
              );
            }
            return (
              <g key={lIdx}>
                <line x1="91" y1={y} x2="98" y2={y} stroke="var(--scroll-ink)" strokeWidth="2.4" />
                <line x1="102" y1={y} x2="109" y2={y} stroke="var(--scroll-ink)" strokeWidth="2.4" />
              </g>
            );
          })}
        </g>
      );
    });

    return (
      <g>
        <circle cx="100" cy="100" r="92" fill="none" stroke="var(--scroll-ink)" strokeWidth="1.8" />
        <circle cx="100" cy="100" r="64" fill="none" stroke="var(--scroll-ink)" strokeWidth="1.2" />
        {trigrams}
        <circle cx="100" cy="100" r="36" fill="none" stroke="var(--scroll-ink)" strokeWidth="1.5" />
        <path d="M100 64 A36 36 0 0 1 100 136 A18 18 0 0 1 100 100 A18 18 0 0 0 100 64 Z" fill="var(--scroll-ink)" />
        <circle cx="100" cy="82" r="4.5" fill="var(--scroll-paper-bg)" />
        <circle cx="100" cy="118" r="4.5" fill="var(--scroll-ink)" />
      </g>
    );
  }, []);

  // Tính toán vị trí cuộn giấy và thanh trục
  const openRatio = Math.max(0, Math.min(1, openPercent / 100));
  const activeRodWidthPct = smartFitMetrics.rodWidthPct;
  const maxPaperWidth = 91;
  const paperWidthPct = openRatio * maxPaperWidth;
  const leftRollerLeftPct = 50 - paperWidthPct / 2;
  const rightRollerLeftPct = 50 + paperWidthPct / 2;
  const emergeRatio = Math.min(1, openPercent / 38);
  const isScrollOpen = openPercent > 55;
  const isSilentReadingMode = contentMode === 'silent';
  const showScrollHeaderFooter = isScrollOpen && isScrollConfirmed && contentMode !== 'podcast' && activeChapter !== 5;
  const showChapterPillsAndFooter = isScrollOpen && isScrollConfirmed && activeChapter !== 5;

  const currentChapter = SCROLL_CHAPTERS[activeChapter] || SCROLL_CHAPTERS[0];

  // Xác định đoạn thuyết minh đang đọc
  let activeSegIdx = -1;
  if (isPodcastPlaying) {
    if (Number.isFinite(podcastDuration) && podcastDuration > 0) {
      const ep = podcastChaptersMap[activeChapter];
      if (ep && Array.isArray(ep.segments)) {
        const segByExactSec = ep.segments.findIndex(
          (s) =>
            typeof s.startSec === 'number' &&
            typeof s.endSec === 'number' &&
            podcastTime >= s.startSec &&
            podcastTime < s.endSec
        );
        if (segByExactSec !== -1) {
          activeSegIdx = segByExactSec;
        }
      }
      if (activeSegIdx === -1) {
        const totalSegs = Math.max(1, ep?.segments?.length || 6);
        const pRatio = podcastTime / podcastDuration;
        const span = Math.max(0.01, currentChapter.endRatio - currentChapter.startRatio);
        const localRatio = Math.max(0, Math.min(0.999, (pRatio - currentChapter.startRatio) / span));
        activeSegIdx = Math.min(totalSegs - 1, Math.floor(localRatio * totalSegs));
      }
    } else {
      activeSegIdx = fallbackTick % 6;
    }
  }

  const currentPodcastChapter = podcastChaptersMap[activeChapter] || PODCAST_EPISODE_CHAPTERS[0];
  const currentPodcastSubtitle =
    isPodcastPlaying && activeSegIdx >= 0
      ? currentPodcastChapter?.segments?.[activeSegIdx]?.script ||
        (PODCAST_NARRATION_SCRIPTS[activeChapter] || PODCAST_NARRATION_SCRIPTS[0])[activeSegIdx] ||
        ''
      : '';

  const renderSpeakingBadge = (idx) => {
    if (idx !== activeSegIdx) return null;
    return (
      <div className="speaking-badge">
        <span className="speaking-pointer-hand" aria-hidden="true">
          <Pointer size={13} />
        </span>
        <span className="speaking-wave-bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>Đang thuyết minh</span>
      </div>
    );
  };

  const renderCollapseButton = (blockKey) => {
    const isCollapsed = allBlocksCollapsed ? collapsedBlocks[blockKey] !== false : Boolean(collapsedBlocks[blockKey]);
    return (
      <button
        type="button"
        className="smart-collapse-chip"
        title={isCollapsed ? 'Mở rộng nội dung thẻ' : 'Thu gọn nội dung thẻ'}
        onClick={(e) => toggleBlockCollapse(blockKey, e)}
      >
        {isCollapsed ? (
          <>
            <Plus size={11} />
            <span>Mở</span>
          </>
        ) : (
          <>
            <Minus size={11} />
            <span>Gọn</span>
          </>
        )}
      </button>
    );
  };

  const isBlockCollapsed = (blockKey) => {
    return allBlocksCollapsed ? collapsedBlocks[blockKey] !== false : Boolean(collapsedBlocks[blockKey]);
  };

  const renderChapterBody = () => {
    if (!isScrollConfirmed) {
      return (
        <div
          id="scrollConfirmNotice"
          className="scroll-sync-block intro-three-cards-shell scroll-content-reveal"
          style={{
            borderColor: 'var(--scroll-accent)',
            textAlign: 'center',
            margin: 'auto 0',
          }}
        >
          <div
            className="block-title"
            style={{
              fontSize: 16,
              marginBottom: 4,
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <ScrollText size={17} />
            <span>Chọn Lối Khai Mở Thiên Thư</span>
          </div>
          <p className="block-text" style={{ fontSize: 13.5, marginBottom: 12, textAlign: 'center' }}>
            Bản Đồ Tử Vi &amp; Phong Thủy Sự Nghiệp của{' '}
            <strong>Nguyễn Hùng Thái (Giáp Tý 1984 · Hải Trung Kim)</strong> đã sẵn sàng. Hãy chọn một trong 3 chế độ trải nghiệm bên dưới:
          </p>

          <div className="intro-three-cards-grid" style={{ textAlign: 'left' }}>
            {/* Card 1: Đọc Yên Lặng */}
            <div className="intro-choice-card">
              <div className="intro-choice-card-top">
                <span className="intro-choice-badge">Chế độ 01</span>
                <span className="intro-choice-icon" style={{ color: 'var(--scroll-accent)' }}>
                  <BookOpen size={20} />
                </span>
              </div>
              <div className="intro-choice-title">Đọc Yên Lặng</div>
              <p className="intro-choice-desc">
                Tự do lật mở 6 hồi Thiên Thư với toàn bộ dữ liệu Tứ Trụ, Lục Cung, Ngũ Hành và Ma trận nhân sự mà không bật âm thanh.
              </p>
              <button
                type="button"
                className="footer-btn intro-choice-btn"
                onClick={() => openScrollAtDestination({ mode: 'silent', chapterId: 0, playAudio: false })}
              >
                Mở Bản Đọc Yên Lặng
              </button>
            </div>

            {/* Card 2: Bản Podcast */}
            <div className="intro-choice-card is-podcast">
              <div className="intro-choice-card-top">
                <span className="intro-choice-badge">Chế độ 02 · Audio</span>
                <span className="intro-choice-icon" style={{ color: 'var(--scroll-accent)' }}>
                  <Mic size={20} />
                </span>
              </div>
              <div className="intro-choice-title">Bản Podcast</div>
              <p className="intro-choice-desc">
                Vừa đọc kịch bản phân đoạn vừa nghe giọng bình Podcast phân tích lá số, tự động đồng bộ từng hồi theo mạch âm thanh.
              </p>
              <button
                type="button"
                className="notice-primary-btn intro-choice-btn"
                onClick={() => openScrollAtDestination({ mode: 'podcast', chapterId: 0, playAudio: true })}
              >
                Nghe Bản Podcast Ngay
              </button>
            </div>

            {/* Card 3: Công Cụ Tra Cứu */}
            <div className="intro-choice-card is-compat">
              <div className="intro-choice-card-top">
                <span className="intro-choice-badge">Chế độ 03 · Tương Tác</span>
                <span className="intro-choice-icon" style={{ color: '#10b981' }}>
                  <Compass size={20} />
                </span>
              </div>
              <div className="intro-choice-title">Công Cụ Tra Cứu</div>
              <p className="intro-choice-desc">
                Mở thẳng ma trận 12 con giáp và nhập năm sinh bất kỳ để chấm điểm tương hợp công việc với Giáp Tý 1984.
              </p>
              <button
                type="button"
                className="footer-btn intro-choice-btn"
                style={{ borderColor: '#10b981', color: 'var(--scroll-heading)' }}
                onClick={() => openScrollAtDestination({ mode: 'silent', chapterId: 5, playAudio: false })}
              >
                Mở Công Cụ Tra Cứu
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (contentMode === 'podcast') {
      const ep = podcastChaptersMap[activeChapter] || PODCAST_EPISODE_CHAPTERS[0];
      return (
        <div className="podcast-edition-wrap">
          <div className="podcast-episode-banner">
            <div style={{ flex: 1, minWidth: 220 }}>
              <div className="podcast-episode-tag" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Radio size={14} />
                <span>{ep.episodeTag}</span>
                {isPodcastPlaying && <span className="podcast-live-dot">● Đang phát</span>}
                {isMp3SyncedFromAudio && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '1px 8px',
                      borderRadius: 999,
                      background: 'rgba(16, 185, 129, 0.16)',
                      border: '1px solid rgba(16, 185, 129, 0.45)',
                      color: isDark ? '#6ee7b7' : '#047857',
                      fontSize: 10.5,
                      textTransform: 'none',
                    }}
                  >
                    <CheckCircle2 size={11} />
                    <span>Đã đồng bộ từ MP3</span>
                  </span>
                )}
              </div>
              <div className="podcast-episode-headline">{ep.headline}</div>
              <p className="podcast-episode-intro">{ep.intro}</p>
            </div>
            <div className="podcast-episode-actions">
              <button
                type="button"
                className="notice-primary-btn"
                style={{ padding: '6px 12px', fontSize: 12 }}
                onClick={() => {
                  if (isPodcastPlaying) {
                    stopAllNarration();
                  } else {
                    playPodcastAtRatio(
                      currentChapter.startRatio,
                      typeof ep.startSec === 'number' ? ep.startSec : null
                    );
                  }
                }}
              >
                {isPodcastPlaying ? (
                  <>
                    <Pause size={13} />
                    <span>Tạm Dừng Tập</span>
                  </>
                ) : (
                  <>
                    <Play size={13} />
                    <span>Phát Tập Này</span>
                  </>
                )}
              </button>
              {isMp3SyncedFromAudio && (
                <button
                  type="button"
                  className="footer-btn"
                  title="Khôi phục kịch bản mặc định"
                  onClick={resetPodcastToDefault}
                >
                  <RotateCcw size={13} />
                  <span>Khôi Phục</span>
                </button>
              )}
            </div>
          </div>

          {mp3AnalysisState.status !== 'idle' && (
            <div
              className="scroll-sync-block"
              style={{
                marginBottom: 0,
                padding: '8px 12px',
                borderColor:
                  mp3AnalysisState.status === 'error'
                    ? 'rgba(245, 158, 11, 0.65)'
                    : mp3AnalysisState.status === 'success'
                    ? 'rgba(16, 185, 129, 0.65)'
                    : 'var(--scroll-accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                fontSize: 12.5,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {mp3AnalysisState.status === 'loading' && (
                  <RefreshCw size={14} className="spin-cw-luopan" style={{ flexShrink: 0 }} />
                )}
                {mp3AnalysisState.status === 'success' && (
                  <CheckCircle2 size={14} style={{ color: '#10b981', flexShrink: 0 }} />
                )}
                {mp3AnalysisState.status === 'error' && (
                  <AlertTriangle size={14} style={{ color: '#f59e0b', flexShrink: 0 }} />
                )}
                <span>{mp3AnalysisState.message}</span>
              </div>
              {mp3AnalysisState.status !== 'loading' && (
                <button
                  type="button"
                  className="footer-btn"
                  style={{ padding: '2px 8px', fontSize: 11 }}
                  onClick={() => setMp3AnalysisState({ status: 'idle', message: '' })}
                >
                  Đóng
                </button>
              )}
            </div>
          )}

          <div className="podcast-timeline-list">
            {ep.segments.map((seg, idx) => {
              const blockKey = `pod-${activeChapter}-${idx}`;
              const collapsed = isBlockCollapsed(blockKey);
              const isCurrent = idx === activeSegIdx;
              const hasTimeTag = typeof seg.startSec === 'number' && typeof seg.endSec === 'number';
              return (
                <div
                  key={blockKey}
                  className={`scroll-sync-block podcast-beat-card ${isCurrent ? 'is-speaking' : ''} ${
                    collapsed ? 'is-smart-collapsed' : ''
                  }`}
                  onClick={() => jumpToSegment(activeChapter, idx)}
                >
                  {renderCollapseButton(blockKey)}
                  <div className="podcast-beat-header">
                    <span className={`podcast-beat-num ${isCurrent ? 'is-active' : ''}`}>
                      Phân đoạn {seg.beat}
                    </span>
                    {hasTimeTag && (
                      <span
                        className="silent-mini-pill"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
                      >
                        <Clock size={10} />
                        <span>
                          {formatTime(seg.startSec)} - {formatTime(seg.endSec)}
                        </span>
                      </span>
                    )}
                    <span className="podcast-beat-cue">{seg.cue}</span>
                    {renderSpeakingBadge(idx)}
                  </div>
                  {!collapsed && (
                    <>
                      <div className="podcast-beat-quote">{seg.quote}</div>
                      <p className="block-text podcast-beat-script">“{seg.script}”</p>
                      <div className="podcast-beat-takeaway">
                        <span>Điểm nhấn thực chiến:</span> {seg.takeaway}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // CHẾ ĐỘ ĐỌC YÊN LẶNG: CẤU TRÚC 6 THẺ MỚI
    if (activeChapter === 0) {
      const selectedDir = COMPASS_LUCKY_DIRECTIONS[compassLuckyIdx] || COMPASS_LUCKY_DIRECTIONS[0];
      const profileCards = [
        {
          icon: Calendar,
          accent: '#f59e0b',
          label: 'Dương Lịch & Tứ Trụ',
          value: '22/06/1984 (17:00)',
          sub: 'Giáp Tý • Canh Ngọ • Quý Dậu',
        },
        {
          icon: Moon,
          accent: '#f59e0b',
          label: 'Âm Lịch & Cục Vận',
          value: '24/05/1984 • Giáp Tý',
          sub: 'Kim Tứ Cục • Tam Hợp Thân-Tý-Thìn',
        },
        {
          icon: Sparkles,
          accent: '#f59e0b',
          label: 'Bản Mệnh Ngũ Hành',
          value: 'Hải Trung Kim',
          sub: 'Nội lực sâu sắc • Bản lĩnh kín đáo',
        },
        {
          icon: Compass,
          accent: '#38bdf8',
          label: 'Cung Mệnh La Bàn',
          value: 'Đoài Kim (Hành Kim)',
          sub: 'Tây Tứ Mệnh • Hướng Tây Bắc',
        },
        {
          icon: Compass,
          accent: '#38bdf8',
          label: `Hướng Đại Cát (${selectedDir.direction})`,
          value: `${selectedDir.starName} • ${selectedDir.degree}°`,
          sub: `${selectedDir.elementBadge} (Bấm đổi 4 hướng)`,
          isCompassCard: true,
        },
        {
          icon: Award,
          accent: '#38bdf8',
          label: 'Triết Lý Hành Động',
          value: 'Chân Lý • Dữ Liệu • Thấu Cảm',
          sub: 'Lấy kết quả làm thước đo',
        },
      ];

      return (
        <div className="silent-view-stack is-single-screen-fit">
          {/* Tiêu đề mục */}
          <div className="silent-section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <User size={17} style={{ color: '#f59e0b' }} />
              <span className="silent-section-title" style={{ color: isDark ? '#fbbf24' : '#b45309' }}>
                01. Hồ Sơ Tử Vi &amp; Phong Thủy Cá Nhân
              </span>
            </div>
            <span className="silent-section-badge">Bản Mệnh Giáp Tý • Hải Trung Kim</span>
          </div>

          {/* 6 thẻ thông tin căn mệnh hiển thị trọn trong 1 khung màn hình */}
          <div className="scroll-sync-block silent-info-wrapper" style={{ marginBottom: 0 }}>
            <div className="silent-subcard-top">
              <span className="block-title" style={{ margin: 0, color: isDark ? '#fbbf24' : '#b45309' }}>
                Thông Tin Căn Mệnh &amp; Phong Thủy Sự Nghiệp
              </span>
              <span className="silent-mini-pill">Giáp Tý 1984 • Kim Tứ Cục</span>
            </div>

            <div className="silent-info-6grid">
              {profileCards.map((item, idx) => {
                const IconComp = item.icon;
                return (
                  <div
                    key={idx}
                    className={`silent-mini-info-card ${item.isCompassCard ? 'is-interactive-compass' : ''}`}
                    onClick={
                      item.isCompassCard
                        ? () => {
                            setIsCompassSpinning(true);
                            setCompassLuckyIdx((prev) => (prev + 1) % COMPASS_LUCKY_DIRECTIONS.length);
                            setTimeout(() => setIsCompassSpinning(false), 650);
                          }
                        : undefined
                    }
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <IconComp
                          size={14}
                          className={item.isCompassCard && isCompassSpinning ? 'spin-cw-luopan' : ''}
                          style={{ color: item.accent, flexShrink: 0 }}
                        />
                        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--scroll-muted)' }}>
                          {item.label}
                        </span>
                      </div>
                      {item.isCompassCard && (
                        <span className="silent-degree-chip">{selectedDir.degree}°</span>
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: 13.5,
                        fontWeight: 700,
                        color: item.isCompassCard ? (isDark ? '#7dd3fc' : '#0369a1') : 'var(--scroll-heading)',
                        marginTop: 4,
                      }}
                    >
                      {item.value}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--scroll-muted)', marginTop: 2 }}>
                      {item.sub}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    if (activeChapter === 1) {
      return (
        <div className="silent-view-stack is-single-screen-fit">
          <div className="silent-section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Briefcase size={17} style={{ color: '#0284c7' }} />
              <span className="silent-section-title" style={{ color: isDark ? '#38bdf8' : '#0369a1' }}>
                02. Tính Cách Công Việc &amp; Phong Cách Lãnh Đạo
              </span>
            </div>
            <span className="silent-section-badge">4 Trụ Cột Cốt Lõi</span>
          </div>

          <div className="silent-2x2-grid">
            {WORK_PERSONALITY_TRAITS_SILENT.map((trait, idx) => (
              <div
                key={trait.id}
                className="scroll-sync-block silent-pillar-card"
                style={{ marginBottom: 0 }}
              >
                <div>
                  <div className="silent-subcard-top">
                    <span className="block-title" style={{ margin: 0, color: isDark ? '#7dd3fc' : '#0369a1' }}>
                      {idx + 1}. {trait.title}
                    </span>
                    <span className="silent-mini-pill">{trait.tag}</span>
                  </div>
                  <div className="block-meta" style={{ fontWeight: 700, fontSize: 12.5, marginBottom: 4 }}>
                    {trait.subtitle}
                  </div>
                  <p className="block-text" style={{ textAlign: 'justify', fontSize: 13, lineHeight: 1.44 }}>
                    {trait.description}
                  </p>
                </div>

                <div className="silent-chips-footer">
                  {trait.highlights.map((h, hIdx) => (
                    <span key={hIdx} className="silent-check-chip">
                      <Check size={11} style={{ color: '#0284c7' }} />
                      <span>{h}</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeChapter === 2) {
      return (
        <div className="silent-view-stack is-single-screen-fit">
          <div className="silent-section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Layers size={17} style={{ color: '#10b981' }} />
              <span className="silent-section-title" style={{ color: isDark ? '#34d399' : '#047857' }}>
                03. Chân Dung Sự Nghiệp Qua 6 Cung Trọng Yếu
              </span>
            </div>
            <span className="silent-section-badge">Hệ Thống Lá Số Tử Vi Vận Hành</span>
          </div>

          <div className="silent-3col-grid">
            {SIX_CORE_PALACES_SILENT.map((palace) => (
              <div
                key={palace.id}
                className="scroll-sync-block silent-pillar-card"
                style={{ marginBottom: 0 }}
              >
                <div>
                  <div className="silent-subcard-top">
                    <span className="block-title" style={{ margin: 0, fontSize: 14, color: isDark ? '#6ee7b7' : '#047857' }}>
                      {palace.name}
                    </span>
                    <span className="silent-mini-pill">{palace.tag}</span>
                  </div>
                  <p className="block-text" style={{ fontSize: 12.5, lineHeight: 1.42, textAlign: 'justify' }}>
                    {palace.description}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                    {palace.stars.map((st, sIdx) => (
                      <span
                        key={sIdx}
                        className={`silent-star-chip ${st.main ? 'is-main' : ''}`}
                        style={{ padding: '1px 6px', fontSize: 10 }}
                      >
                        {st.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="silent-checkpoints-list" style={{ marginTop: 6, paddingTop: 5, gap: 2.5 }}>
                  {palace.checkpoints.map((cp, cIdx) => (
                    <div key={cIdx} className="silent-checkpoint-row" style={{ fontSize: 11.5 }}>
                      <CheckCircle2 size={12} style={{ color: '#10b981', flexShrink: 0 }} />
                      <span>{cp}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeChapter === 3) {
      return (
        <div className="silent-view-stack is-single-screen-fit">
          <div className="silent-section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={17} style={{ color: '#e11d48' }} />
              <span className="silent-section-title" style={{ color: isDark ? '#fb7185' : '#be123c' }}>
                04. Kỹ Năng Quản Trị Ngũ Hành Tương Sinh
              </span>
            </div>
            <span className="silent-section-badge">Kim • Thủy • Mộc • Hỏa • Thổ</span>
          </div>

          <div className="silent-3col-grid">
            {FIVE_ELEMENTS_GOVERNANCE_SILENT.map((el, idx) => {
              const ElIcon = el.icon;
              return (
                <div
                  key={idx}
                  className="scroll-sync-block silent-pillar-card"
                  style={{
                    marginBottom: 0,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 3,
                      background: el.accentBar,
                    }}
                  />
                  <div>
                    <div className="silent-subcard-top" style={{ paddingBottom: 5, marginBottom: 5 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span
                          style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: isDark ? el.darkAccentColor : el.accentColor,
                          }}
                        >
                          {el.hanzi}
                        </span>
                        <span className="silent-mini-pill" style={{ fontSize: 10 }}>
                          {el.palaceBadge}
                        </span>
                      </div>
                      <ElIcon size={15} style={{ color: isDark ? el.darkAccentColor : el.accentColor }} />
                    </div>
                    <div className="block-title" style={{ fontSize: 13.5, marginBottom: 3 }}>
                      {el.title}
                    </div>
                    <p className="block-text" style={{ fontSize: 12.2, lineHeight: 1.4, textAlign: 'justify' }}>
                      {el.desc}
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 6 }}>
                    <div className="silent-element-box" style={{ padding: '5px 8px' }}>
                      <div style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--scroll-muted)', letterSpacing: 0.3 }}>
                        {el.boxLabel}
                      </div>
                      <div style={{ fontSize: 11.2, fontWeight: 700, color: 'var(--scroll-heading)', marginTop: 1 }}>
                        {el.boxContent}
                      </div>
                    </div>
                    <div className="silent-element-footer-pill" style={{ padding: '2.5px 8px', fontSize: 10.5 }}>
                      {el.footer}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (activeChapter === 4) {
      return (
        <div className="silent-view-stack is-single-screen-fit">
          <div className="silent-section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Lightbulb size={17} style={{ color: '#d97706' }} />
              <span className="silent-section-title" style={{ color: isDark ? '#fbbf24' : '#b45309' }}>
                05. Kim Chỉ Nam Lãnh Đạo &amp; Triết Lý Hành Động
              </span>
            </div>
            <span className="silent-section-badge">Lấy Chân Lý Làm Gốc</span>
          </div>

          <div className="silent-3col-grid">
            {ACTION_PHILOSOPHY_CARDS_SILENT.map((card, idx) => {
              const CardIcon = card.icon;
              return (
                <div
                  key={idx}
                  className="scroll-sync-block silent-pillar-card"
                  style={{ marginBottom: 0 }}
                >
                  <div>
                    <div className="silent-subcard-top">
                      <span className="block-title" style={{ margin: 0, fontSize: 14, color: isDark ? '#fde68a' : '#b45309' }}>
                        {card.title}
                      </span>
                      <div className="silent-philosophy-icon" style={{ width: 26, height: 26 }}>
                        <CardIcon size={14} />
                      </div>
                    </div>
                    <p className="block-text" style={{ fontSize: 12.8, lineHeight: 1.46, textAlign: 'justify' }}>
                      {card.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // Mục 06: Công Cụ Tra Cứu
    const currentZodiacObj =
      ZODIAC_WORK_MATCHES_SILENT.find((z) => z.chi === selectedZodiacChi) ||
      ZODIAC_WORK_MATCHES_SILENT[0];
    const selectedEmoji =
      ZODIAC_TWELVE_ORDER.find((z) => z.chi === currentZodiacObj.chi)?.emoji || '🐀';
    const yearEval = searchedBirthYear ? evaluateWorkCompatibility(searchedBirthYear) : null;

    const executeYearSearch = () => {
      const parsed = parseInt(inputBirthYear, 10);
      if (!Number.isFinite(parsed)) return;
      const clamped = Math.max(1940, Math.min(2035, parsed));
      setInputBirthYear(String(clamped));
      setSearchedBirthYear(String(clamped));
      const evaluated = evaluateWorkCompatibility(clamped);
      setSelectedZodiacChi(evaluated.chi);
    };

    return (
      <div className="silent-view-stack is-single-screen-fit">
        <div className="grid-2-col" style={{ alignItems: 'stretch', flex: '1 1 auto', minHeight: 0 }}>
          {/* CỘT TRÁI: TRA CỨU TUỔI LÀM VIỆC CHUNG */}
          <div className="scroll-sync-block silent-pillar-card" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <div className="silent-subcard-top">
                <span className="block-title" style={{ margin: 0, color: isDark ? '#e9d5ff' : '#4f46e5' }}>
                  Tra Cứu Tuổi Làm Việc Chung
                </span>
                <span className="silent-mini-pill">Giáp Tý 1984 • Kim</span>
              </div>

              <div className="zodiac-search-bar" style={{ marginTop: 8 }}>
                <div className="zodiac-search-input-wrap">
                  <span className="zodiac-search-icon">
                    <Search size={14} />
                  </span>
                  <input
                    type="number"
                    min="1940"
                    max="2035"
                    className="zodiac-search-input"
                    value={inputBirthYear}
                    placeholder="Nhập năm (VD: 1992)"
                    onChange={(e) => setInputBirthYear(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        executeYearSearch();
                      }
                    }}
                  />
                </div>
                <button type="button" className="zodiac-search-btn" onClick={executeYearSearch}>
                  Tra Cứu
                </button>
              </div>

              <div style={{ marginTop: 12, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--scroll-muted)', marginBottom: 8 }}>
                  Hoặc Chọn Nhanh 12 Con Giáp:
                </div>
                <div className="silent-12zodiac-grid is-fill-card">
                  {ZODIAC_TWELVE_ORDER.map((z) => {
                    const isSel = currentZodiacObj.chi === z.chi;
                    return (
                      <button
                        key={z.id}
                        type="button"
                        className={`silent-zodiac-btn ${isSel ? 'is-selected' : ''}`}
                        onClick={() => {
                          setSelectedZodiacChi(z.chi);
                          setInputBirthYear(z.defaultYear);
                          setSearchedBirthYear('');
                        }}
                      >
                        <span className="silent-zodiac-emoji">{z.emoji}</span>
                        <span className="silent-zodiac-label">{z.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: 10,
                paddingTop: 8,
                borderTop: '1px solid var(--scroll-divider)',
                fontSize: 11.5,
                fontStyle: 'italic',
                color: 'var(--scroll-muted)',
                textAlign: 'center',
                flexShrink: 0,
              }}
            >
              Nhập vào một con giáp hoặc nhập năm sinh để phân tích chi tiết mức độ hòa hợp trong công việc.
            </div>
          </div>

          {/* CỘT PHẢI: KẾT QUẢ ĐỐI CHIẾU */}
          <div className="scroll-sync-block silent-pillar-card" style={{ marginBottom: 0 }}>
            <div>
              <div className="silent-subcard-top">
                <span className="block-title" style={{ margin: 0, color: isDark ? '#d8b4fe' : '#7e22ce' }}>
                  Kết Quả Đối Chiếu Với Giáp Tý 1984
                </span>
                <span className="silent-mini-pill">Mệnh Kim</span>
              </div>

              <div className="silent-match-hero">
                <div className="silent-match-emoji">{selectedEmoji}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--scroll-heading)' }}>
                    {yearEval
                      ? `${currentZodiacObj.name} (${yearEval.year} • ${yearEval.canChi})`
                      : `${currentZodiacObj.name} (${currentZodiacObj.yearDetail})`}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: isDark ? '#818cf8' : '#4f46e5', marginTop: 2 }}>
                    {yearEval
                      ? `Ngũ hành: ${yearEval.napAmName} (${yearEval.element}) · ${yearEval.elementTitle}`
                      : currentZodiacObj.nguHanh}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                    <span className="zodiac-relation-badge">
                      {yearEval ? `${yearEval.chiRelation} · ${yearEval.totalScore}%` : currentZodiacObj.badge}
                    </span>
                    <span className="silent-mini-pill">
                      {yearEval ? `Vai trò: ${yearEval.role}` : currentZodiacObj.role}
                    </span>
                  </div>
                </div>
              </div>

              <p className="block-text" style={{ marginTop: 9, textAlign: 'justify', fontSize: 13.5 }}>
                {yearEval ? `${yearEval.elementDesc} ${currentZodiacObj.summary}` : currentZodiacObj.summary}
              </p>

              <div className="grid-2-col" style={{ marginTop: 9 }}>
                <div className="zodiac-info-box">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 700, color: '#059669', marginBottom: 4 }}>
                    <CheckCircle2 size={14} />
                    <span>Điểm mạnh kết hợp</span>
                  </div>
                  <p className="block-text" style={{ fontSize: 12.5, textAlign: 'justify' }}>
                    {yearEval ? yearEval.strength : currentZodiacObj.pros}
                  </p>
                </div>

                <div className="zodiac-info-box">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 700, color: '#d97706', marginBottom: 4 }}>
                    <AlertTriangle size={14} />
                    <span>Điểm nghẽn chú ý</span>
                  </div>
                  <p className="block-text" style={{ fontSize: 12.5, textAlign: 'justify' }}>
                    {currentZodiacObj.cons}
                  </p>
                </div>
              </div>

              <div className="zodiac-advice-box" style={{ marginTop: 9 }}>
                <div className="zodiac-advice-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Sparkles size={13} />
                  <span>Gợi ý điều phối</span>
                </div>
                <p className="zodiac-advice-text">
                  {yearEval ? yearEval.advice : currentZodiacObj.advice}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative flex flex-col items-center justify-center p-0 m-0 w-full h-dvh overflow-hidden">
      <style>{`
        :root {
          --font-play: 'Play', sans-serif;
          --radius-global: 18px;
          --radius-main: 18px;
          --color-primary: #38bdf8;
          --text-primary: #eefcff;
          --text-heading: #ffffff;
          --text-secondary: #bae6fd;
          --text-link: #7dd3fc;
          --bg-card: rgba(10, 16, 28, 0.82);
          --border-card: rgba(168, 251, 255, 0.22);
          --bg-subcard: rgba(15, 23, 42, 0.72);
          --border-subcard: rgba(168, 251, 255, 0.2);
          --bg-input: rgba(9, 14, 24, 0.9);
          --border-input: rgba(240, 198, 116, 0.55);
          --bg-button-secondary: rgba(255, 255, 255, 0.07);
          --ums-main-bg: rgba(9, 14, 24, 0.78);
          --ums-main-backdrop: blur(20px);
          --ums-main-shadow: 0 28px 70px -12px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.14);
          --ums-section-bg: linear-gradient(160deg, rgba(13, 21, 36, 0.96) 0%, rgba(8, 13, 24, 0.98) 100%);
          --ums-section-border: rgba(240, 198, 116, 0.42);
          --ums-section-shadow: 0 26px 60px rgba(0, 0, 0, 0.85), 0 0 28px rgba(168, 251, 255, 0.14);
          --ums-section-backdrop: blur(18px);
          --ums-subcard-bg: rgba(17, 27, 45, 0.76);
          --ums-subcard-border: rgba(168, 251, 255, 0.18);
          --ums-button-bg: rgba(255, 255, 255, 0.06);
          --ums-button-border: rgba(255, 255, 255, 0.18);
          --page-bg: radial-gradient(circle at 50% 35%, #111c33 0%, #070b14 55%, #03050a 100%);
        }

        .horoscope-app-root,
        .horoscope-app-root * {
          box-sizing: border-box;
          font-family: var(--font-play);
        }

        .horoscope-app-root {
          position: relative;
          isolation: isolate;
          width: 100%;
          min-width: 0;
          height: 100%;
          min-height: 0;
          overflow: hidden;
          background:
            radial-gradient(circle at 20% 22%, rgba(56, 189, 248, 0.16) 0%, transparent 48%),
            radial-gradient(circle at 80% 76%, rgba(240, 198, 116, 0.13) 0%, transparent 52%),
            radial-gradient(circle at 50% 50%, rgba(30, 41, 59, 0.42) 0%, transparent 72%),
            var(--page-bg);
          color: var(--text-primary);
          transition: background 0.35s ease, color 0.35s ease;
        }
        html.dark .horoscope-app-root {
          background:
            radial-gradient(circle at 20% 22%, rgba(56, 189, 248, 0.16) 0%, transparent 48%),
            radial-gradient(circle at 80% 76%, rgba(240, 198, 116, 0.13) 0%, transparent 52%),
            radial-gradient(circle at 50% 50%, rgba(30, 41, 59, 0.42) 0%, transparent 72%),
            var(--page-bg);
        }

        .floating-theme-toggle {
          position: absolute;
          top: 12px;
          right: 14px;
          z-index: 40;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 999px;
          background: var(--bg-card);
          border: 1px solid var(--border-card);
          color: var(--text-heading);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: 0 8px 22px rgba(15, 23, 42, 0.16);
          transition: transform 0.2s ease, border-color 0.2s ease, background 0.25s ease;
        }
        .floating-theme-toggle:hover {
          transform: translateY(-1px);
          border-color: var(--scroll-accent, #f59e0b);
        }

        .floating-smart-toolbar {
          position: absolute;
          top: 12px;
          right: 14px;
          z-index: 40;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .floating-smart-toolbar .floating-theme-toggle {
          position: static;
        }
        .smart-scale-pill-group {
          display: inline-flex;
          align-items: center;
          padding: 3px;
          border-radius: 999px;
          background: var(--bg-card);
          border: 1px solid var(--border-card);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: 0 8px 22px rgba(15, 23, 42, 0.16);
          gap: 2px;
        }
        .smart-scale-btn {
          border: none;
          background: transparent;
          color: var(--text-secondary);
          font-size: 11px;
          font-weight: 700;
          padding: 4px 9px;
          border-radius: 999px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .smart-scale-btn:hover {
          color: var(--text-heading);
        }
        .smart-scale-btn.is-active {
          background: linear-gradient(135deg, #d97706, #f59e0b);
          color: #ffffff;
          box-shadow: 0 2px 8px rgba(217, 119, 6, 0.35);
        }
        html.dark .smart-scale-btn.is-active {
          background: linear-gradient(135deg, #0284c7, #0ea5e9);
          box-shadow: 0 2px 8px rgba(14, 165, 233, 0.35);
        }

        .smart-collapse-chip {
          position: absolute;
          top: 7px;
          right: 26px;
          z-index: 3;
          display: inline-flex;
          align-items: center;
          gap: 3px;
          padding: 2px 7px;
          border-radius: 999px;
          border: 1px solid var(--scroll-btn-border);
          background: var(--scroll-btn-bg);
          color: var(--scroll-muted);
          font-size: 10.5px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .smart-collapse-chip:hover {
          border-color: var(--scroll-accent);
          color: var(--scroll-heading);
        }
        .scroll-sync-block.is-smart-collapsed {
          padding-bottom: 7px;
          opacity: 0.92;
        }
        .scroll-sync-block.is-smart-collapsed .block-title {
          margin-bottom: 1px;
          padding-right: 76px;
        }

        .cosmos-stars {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 22% 24%, rgba(56, 189, 248, 0.12) 0%, transparent 48%),
            radial-gradient(ellipse at 78% 72%, rgba(240, 198, 116, 0.1) 0%, transparent 52%),
            radial-gradient(ellipse at 50% 50%, rgba(99, 102, 241, 0.08) 0%, transparent 65%);
          opacity: 1;
        }
        #celestialStarsCanvas {
          display: block;
          width: 100%;
          height: 100%;
        }

        .horoscope-cosmic-universe {
          --luopan-ink: #ffffff;
          --luopan-ink-mid: rgba(255, 255, 255, 0.78);
          --luopan-ink-soft: rgba(235, 248, 255, 0.68);
          --luopan-ink-faint: rgba(255, 255, 255, 0.34);
          --luopan-hover-glow: rgba(255, 255, 255, 0.45);

          --scroll-paper-bg: var(--ums-section-bg);
          --scroll-paper-border: var(--ums-section-border);
          --scroll-paper-shadow: var(--ums-section-shadow);
          --scroll-paper-backdrop: var(--ums-section-backdrop);
          --scroll-block-bg: var(--ums-subcard-bg);
          --scroll-block-border: var(--ums-subcard-border);
          --scroll-btn-bg: var(--ums-button-bg);
          --scroll-btn-border: var(--ums-button-border);
          --scroll-input-bg: var(--bg-input);
          --scroll-input-border: var(--border-input);
          --scroll-heading: #ffffff;
          --scroll-title: #f0c674;
          --scroll-meta: #a8fbff;
          --scroll-text: #eef8ff;
          --scroll-muted: #dceef8;
          --scroll-accent: #f0c674;
          --scroll-ornament: #f0c674;
          --scroll-divider: rgba(255, 255, 255, 0.22);
          --scroll-badge-bg: rgba(168, 251, 255, 0.14);
          --scroll-badge-border: rgba(168, 251, 255, 0.35);
          --scroll-speaking-bg: linear-gradient(90deg, rgba(240, 198, 116, 0.22) 0%, rgba(168, 251, 255, 0.14) 100%);
          --scroll-active-bg: linear-gradient(135deg, rgba(240, 198, 116, 0.24), rgba(168, 251, 255, 0.18));
          --scroll-active-text: #fff3cf;
          --scroll-rod-cap-bg: linear-gradient(90deg, #1e293b 0%, #cbd5e1 26%, #ffffff 42%, #475569 74%, #0f172a 100%);
          --scroll-rod-border: rgba(226, 232, 240, 0.82);
          --scroll-rod-shadow: 0 24px 48px rgba(0, 0, 0, 0.94), 0 0 32px rgba(186, 230, 253, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.45);
          --scroll-mist-glow: rgba(186, 230, 253, 0.34);
          --scroll-cloud-stroke: rgba(226, 232, 240, 0.78);
          --scroll-card-glass: rgba(9, 14, 24, 0.62);

          position: relative;
          width: 100%;
          flex: 1 1 0%;
          min-height: 0;
          border-radius: calc(var(--radius-global) - 4px);
          overflow-x: hidden;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 16px 10px 24px;
          color: var(--text-primary);
          text-align: left;
          background: transparent;
        }

        .horoscope-cosmic-universe .scroll-sync-block {
          background: linear-gradient(160deg, rgba(15, 23, 42, 0.78) 0%, rgba(9, 14, 24, 0.84) 100%);
          border: 1px solid var(--ums-subcard-border);
          box-shadow: 0 12px 30px -10px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.1);
        }
        .horoscope-cosmic-universe .scroll-sync-block:hover {
          background: linear-gradient(160deg, rgba(20, 32, 56, 0.86) 0%, rgba(11, 18, 32, 0.9) 100%);
          border-color: rgba(168, 251, 255, 0.42);
          box-shadow: 0 16px 36px -10px rgba(0, 0, 0, 0.82), 0 0 20px rgba(56, 189, 248, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.16);
        }
        .horoscope-cosmic-universe .scroll-sync-block.is-speaking {
          background: linear-gradient(135deg, rgba(240, 198, 116, 0.2) 0%, rgba(56, 189, 248, 0.16) 100%);
          border-color: #f0c674;
        }

        .scroll-stage {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 1060px;
          min-height: 0;
          height: 100%;
          flex: 1 1 0%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .luopan-scene {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          max-width: none;
          min-height: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          perspective: 1150px;
          transition: opacity 0.65s ease;
          z-index: 6;
        }
        .luopan-scene.is-hidden {
          opacity: 0.78;
          pointer-events: none;
          z-index: 2;
        }
        .luopan-scene.is-hidden,
        .luopan-scene.is-hidden * {
          pointer-events: none !important;
        }

        .luopan-camera-rig {
          position: relative;
          width: min(90%, 90dvh);
          height: min(90%, 90dvh);
          max-width: 100%;
          max-height: 100%;
          flex-shrink: 0;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          transform-style: preserve-3d;
          cursor: pointer;
          transition: filter 0.4s ease;
        }
        .luopan-camera-rig:hover {
          filter: drop-shadow(0 0 26px var(--luopan-hover-glow));
        }
        .luopan-camera-rig.is-absorbing {
          animation: horoscopeBaguaAbsorbPulse 0.85s ease-out;
        }

        @keyframes horoscopeBaguaAbsorbPulse {
          0% { transform: scale(0.84); filter: drop-shadow(0 0 42px #ffffff); }
          50% { transform: scale(1.06); filter: drop-shadow(0 0 55px #a8fbff); }
          100% { transform: scale(1); }
        }

        .luopan-layer {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          transform-style: preserve-3d;
          pointer-events: none;
        }

        .luopan-layer--core {
          z-index: 20;
          transform-style: preserve-3d;
          animation: horoscopeCoreSphere3DOrbit 20s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
        }

        .core-yinyang-3d-sphere {
          transform-origin: 250px 250px;
          animation: horoscopeYinYang3DPulse 6s ease-in-out infinite alternate;
        }

        @keyframes horoscopeCoreSphere3DOrbit {
          0%, 24% { transform: translateZ(48px) rotateX(0deg) rotateY(0deg); }
          38% { transform: translateZ(58px) rotateX(-16deg) rotateY(18deg); }
          50% { transform: translateZ(62px) rotateX(18deg) rotateY(-16deg); }
          62% { transform: translateZ(56px) rotateX(-14deg) rotateY(-18deg); }
          76%, 100% { transform: translateZ(48px) rotateX(0deg) rotateY(0deg); }
        }

        @keyframes horoscopeYinYang3DPulse {
          0% { transform: scale(0.985); }
          100% { transform: scale(1.025); }
        }

        .luopan-ring-surface {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          pointer-events: none;
          background: var(--ums-main-bg);
          backdrop-filter: var(--ums-main-backdrop);
          -webkit-backdrop-filter: var(--ums-main-backdrop);
          box-shadow: var(--ums-main-shadow);
        }
        .luopan-ring-surface--mid {
          width: 78.4%;
          height: 78.4%;
          -webkit-mask-image: radial-gradient(circle, transparent 0%, transparent 76.5%, #000 77.5%, #000 100%);
          mask-image: radial-gradient(circle, transparent 0%, transparent 76.5%, #000 77.5%, #000 100%);
        }
        .luopan-ring-surface--inner {
          width: 59.2%;
          height: 59.2%;
          -webkit-mask-image: radial-gradient(circle, transparent 0%, transparent 73%, #000 74%, #000 100%);
          mask-image: radial-gradient(circle, transparent 0%, transparent 73%, #000 74%, #000 100%);
        }

        .luopan-gyro-outer {
          z-index: 4;
          animation: horoscopeGyroOuterOrbit 20s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
        }
        .luopan-gyro-mid {
          z-index: 6;
          animation: horoscopeGyroMidOrbit 20s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
        }
        .luopan-gyro-inner {
          z-index: 8;
          animation: horoscopeGyroInnerOrbit 20s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
        }

        @keyframes horoscopeGyroOuterOrbit {
          0%, 24% { transform: translateZ(-26px) rotateX(0deg) rotateY(0deg) rotateZ(0deg); }
          38% { transform: translateZ(-26px) rotateX(34deg) rotateY(-18deg) rotateZ(85deg); }
          50% { transform: translateZ(-26px) rotateX(-32deg) rotateY(22deg) rotateZ(175deg); }
          62% { transform: translateZ(-26px) rotateX(30deg) rotateY(20deg) rotateZ(265deg); }
          76%, 100% { transform: translateZ(-26px) rotateX(0deg) rotateY(0deg) rotateZ(360deg); }
        }

        @keyframes horoscopeGyroMidOrbit {
          0%, 24% { transform: translateZ(-18px) rotateX(0deg) rotateY(0deg) rotateZ(0deg); }
          38% { transform: translateZ(-18px) rotateX(-30deg) rotateY(24deg) rotateZ(-95deg); }
          50% { transform: translateZ(-18px) rotateX(32deg) rotateY(-20deg) rotateZ(-190deg); }
          62% { transform: translateZ(-18px) rotateX(-28deg) rotateY(-22deg) rotateZ(-285deg); }
          76%, 100% { transform: translateZ(-18px) rotateX(0deg) rotateY(0deg) rotateZ(-360deg); }
        }

        @keyframes horoscopeGyroInnerOrbit {
          0%, 26% { transform: translateZ(-10px) rotateX(0deg) rotateY(0deg) rotateZ(0deg); }
          42% { transform: translateZ(-10px) rotateX(24deg) rotateY(24deg) rotateZ(120deg); }
          56% { transform: translateZ(-10px) rotateX(-24deg) rotateY(-22deg) rotateZ(240deg); }
          74%, 100% { transform: translateZ(-10px) rotateX(0deg) rotateY(0deg) rotateZ(360deg); }
        }

        .spin-cw-luopan {
          transform-origin: 250px 250px;
          animation: horoscopeSpinCWLuopan 48s linear infinite;
        }
        .spin-ccw-luopan {
          transform-origin: 250px 250px;
          animation: horoscopeSpinCCWLuopan 64s linear infinite;
        }
        .spin-core-yinyang {
          transform-origin: 250px 250px;
          animation: horoscopeSpinCWLuopan 18s linear infinite;
        }
        @keyframes horoscopeSpinCWLuopan { to { transform: rotate(360deg); } }
        @keyframes horoscopeSpinCCWLuopan { to { transform: rotate(-360deg); } }

        .bagua-core-video-circle {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          overflow: hidden;
          border: 2px solid rgba(224, 242, 254, 0.92);
          box-shadow:
            0 22px 46px rgba(0, 0, 0, 0.85),
            0 0 38px rgba(56, 189, 248, 0.55),
            inset 0 5px 16px rgba(255, 255, 255, 0.72),
            inset 0 -18px 32px rgba(2, 6, 23, 0.88),
            inset -12px -10px 26px rgba(14, 165, 233, 0.45);
          background: radial-gradient(circle at 32% 28%, #bae6fd 0%, #1e293b 48%, #090d16 78%, #020408 100%);
          pointer-events: auto;
          cursor: pointer;
          z-index: 22;
        }
        .bagua-core-video-circle::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 50%;
          pointer-events: none;
          z-index: 3;
          background:
            radial-gradient(ellipse 36% 22% at 32% 22%, rgba(255, 255, 255, 0.68) 0%, rgba(186, 230, 253, 0.16) 55%, transparent 100%),
            radial-gradient(circle at 50% 50%, transparent 56%, rgba(2, 6, 23, 0.58) 86%, rgba(2, 6, 23, 0.88) 100%),
            radial-gradient(ellipse 45% 24% at 68% 82%, rgba(56, 189, 248, 0.36) 0%, transparent 75%);
        }
        .bagua-core-video-circle::after {
          content: "";
          position: absolute;
          inset: 3px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.42);
          box-shadow: inset 0 0 12px rgba(255, 255, 255, 0.25);
          pointer-events: none;
          z-index: 4;
        }
        @keyframes crystalSphere3DFloat {
          0% {
            transform: translate(-50%, -50%) scale(0.99);
          }
          100% {
            transform: translate(-50%, -50%) scale(1.018);
          }
        }
        .bagua-core-video-circle video {
          position: relative;
          z-index: 1;
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transform: scale(1.09);
          filter: contrast(1.06) saturate(1.08);
        }

        /* Hiệu ứng sóng nước tỏa ra từ vòng tròn 2 con cá khi Thiên Thư trồi lên */
        .water-splash-overlay {
          position: absolute;
          top: 50%;
          left: 50%;
          width: min(56vw, 56dvh, 580px);
          height: min(56vw, 56dvh, 580px);
          transform: translate(-50%, -50%);
          pointer-events: none;
          z-index: 16;
        }
        .water-splash-ring {
          position: absolute;
          inset: 14%;
          border-radius: 50%;
          border: 2.5px solid rgba(56, 189, 248, 0.85);
          box-shadow:
            0 0 24px rgba(56, 189, 248, 0.55),
            inset 0 0 18px rgba(186, 230, 253, 0.45);
          animation: waterRippleExpandOut 1.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .water-splash-ring--2 {
          animation-delay: 0.16s;
          border-color: rgba(168, 251, 255, 0.78);
        }
        .water-splash-ring--3 {
          animation-delay: 0.32s;
          border-color: rgba(253, 230, 138, 0.72);
        }
        @keyframes waterRippleExpandOut {
          0% {
            transform: scale(0.45);
            opacity: 0.95;
          }
          65% {
            opacity: 0.52;
          }
          100% {
            transform: scale(1.85);
            opacity: 0;
          }
        }
        .water-splash-droplet {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 9px;
          height: 14px;
          margin-left: -4.5px;
          margin-top: -7px;
          border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
          background: radial-gradient(circle at 35% 30%, #ffffff 0%, #7dd3fc 52%, #0284c7 100%);
          box-shadow: 0 0 10px rgba(125, 211, 252, 0.85);
          animation: waterDropletBurst 1.15s cubic-bezier(0.2, 0.85, 0.32, 1) forwards;
        }
        @keyframes waterDropletBurst {
          0% {
            transform: rotate(var(--drop-angle)) translateY(0px) scale(0.55);
            opacity: 1;
          }
          70% {
            opacity: 0.85;
          }
          100% {
            transform: rotate(var(--drop-angle)) translateY(-235px) scale(0.95);
            opacity: 0;
          }
        }

        .scroll-frame-container {
          --cursor-x: 50%;
          --cursor-y: 50%;
          position: relative;
          z-index: 10;
          width: 100%;
          height: min(740px, 100%);
          max-height: 100%;
          min-height: 0;
          padding-top: 78px;
          padding-bottom: 52px;
          display: flex;
          align-items: center;
          justify-content: center;
          perspective: 1850px;
          transform-style: preserve-3d;
          transition: opacity 0.45s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .scroll-ink-smoke-aura {
          position: absolute;
          inset: 68px -2.5% 32px;
          width: 105%;
          height: calc(100% - 100px);
          pointer-events: none;
          z-index: 1;
          opacity: 0.98;
          transform: translateZ(-28px);
          animation: inkMistDrift 11s ease-in-out infinite alternate;
        }
        @keyframes inkMistDrift {
          0% { transform: translateZ(-28px) scale(0.985) translateY(1px); opacity: 0.84; }
          100% { transform: translateZ(-28px) scale(1.015) translateY(-3px); opacity: 1; }
        }
        .scroll-frame-container.is-closed {
          pointer-events: none;
          opacity: 0;
          transform: translateZ(-160px) rotateX(14deg) scale(0.22);
          position: absolute;
        }
        .scroll-frame-container.is-absorbing {
          pointer-events: none;
          transform: translateZ(-190px) scale(0.15) rotate(-6deg) rotateY(22deg);
          opacity: 0;
          transition: transform 0.65s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.6s ease;
        }

        .scroll-parchment {
          position: relative;
          height: 100%;
          max-height: 656px;
          min-height: 0;
          border-radius: 5px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transform-style: preserve-3d;
          transform: translateZ(8px) rotateX(1.2deg);
          transition: box-shadow 0.3s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
          background-color: rgba(9, 14, 24, 0.78);
          background-image:
            linear-gradient(180deg, rgba(8, 13, 24, 0.62) 0%, rgba(13, 21, 36, 0.68) 100%),
            url('${SCROLL_PAPER_BG_URL}');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          border-top: 2px solid var(--scroll-cloud-stroke);
          border-bottom: 2px solid var(--scroll-cloud-stroke);
          box-shadow:
            0 28px 64px -10px rgba(0, 0, 0, 0.9),
            0 10px 24px rgba(2, 6, 23, 0.75),
            0 0 42px var(--scroll-mist-glow),
            inset 0 2px 10px rgba(255, 255, 255, 0.22),
            inset 0 -3px 12px rgba(2, 6, 23, 0.55);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          color: var(--scroll-text);
          z-index: 3;
        }

        .scroll-cursor-spotlight {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 5;
          opacity: 0;
          background: radial-gradient(
            320px circle at var(--cursor-x) var(--cursor-y),
            rgba(186, 230, 253, 0.2) 0%,
            rgba(240, 198, 116, 0.08) 42%,
            transparent 72%
          );
          transition: opacity 0.3s ease;
        }
        .scroll-frame-container:hover .scroll-cursor-spotlight {
          opacity: 1;
        }

        .scroll-reading-progress-track {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: transparent;
          z-index: 8;
          pointer-events: none;
        }
        .scroll-reading-progress-bar {
          height: 100%;
          border-radius: 0 999px 999px 0;
          background: linear-gradient(90deg, #38bdf8, #a8fbff, #f0c674);
          box-shadow: 0 0 10px rgba(56, 189, 248, 0.7);
          transition: width 0.14s ease-out;
        }

        .scroll-touch-ripple {
          position: absolute;
          width: 24px;
          height: 24px;
          margin-left: -12px;
          margin-top: -12px;
          border-radius: 50%;
          border: 1.8px solid rgba(168, 251, 255, 0.78);
          background: radial-gradient(circle, rgba(168, 251, 255, 0.34) 0%, transparent 72%);
          pointer-events: none;
          z-index: 9;
          animation: scrollRippleExpand 0.74s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes scrollRippleExpand {
          0% {
            transform: scale(0.35);
            opacity: 0.92;
          }
          100% {
            transform: scale(5.6);
            opacity: 0;
          }
        }

        .scroll-drag-status-pill {
          position: absolute;
          top: 52px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 20;
          padding: 4px 12px;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.94);
          border: 1px solid rgba(168, 251, 255, 0.75);
          color: #eefcff;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.3px;
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.72);
          pointer-events: none;
          animation: noticeSlideDown 0.2s ease-out;
        }

        .scroll-roll-fold-shadow {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 4;
          background:
            radial-gradient(
              ellipse 85% 65% at 50% 50%,
              rgba(255, 255, 255, 0.06) 0%,
              rgba(15, 23, 42, 0.14) 72%,
              rgba(2, 6, 23, 0.45) 100%
            ),
            linear-gradient(
              90deg,
              rgba(2, 6, 23, 0.78) 0%,
              rgba(15, 23, 42, 0.38) 3.2%,
              rgba(255, 255, 255, 0.14) 6.8%,
              transparent 14%,
              transparent 86%,
              rgba(255, 255, 255, 0.14) 93.2%,
              rgba(15, 23, 42, 0.38) 96.8%,
              rgba(2, 6, 23, 0.78) 100%
            );
        }

        .scroll-cloud-frame-svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 4;
        }

        .scroll-calligraphy-plaque {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          padding: 9px 5px;
          border: 1.2px solid var(--scroll-cloud-stroke);
          box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.14), 0 4px 14px rgba(0, 0, 0, 0.35);
          background: color-mix(in srgb, var(--scroll-paper-bg) 78%, transparent);
          color: var(--scroll-heading);
          font-size: 12px;
          font-weight: 700;
          line-height: 1.25;
          pointer-events: none;
          z-index: 5;
          opacity: 0.92;
        }
        .scroll-calligraphy-plaque.left { left: 2.5%; }
        .scroll-calligraphy-plaque.right { right: 2.5%; }
        .scroll-red-seal {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 14px;
          height: 14px;
          margin-top: 3px;
          border: 1px solid #fca5a5;
          background: rgba(185, 28, 28, 0.92);
          color: #fef2f2;
          font-size: 8px;
          line-height: 1;
          border-radius: 1px;
        }

        .scroll-bagua-watermark {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 38%;
          height: 56%;
          transform: translate(-50%, -50%);
          pointer-events: none;
          opacity: 0.05;
          z-index: 1;
        }

        .scroll-inner-frame {
          position: relative;
          z-index: 12;
          flex: 1;
          min-height: 0;
          display: flex;
          flex-direction: column;
          padding: 2% 6% 1.8%;
        }

        .scroll-external-header {
          position: absolute;
          top: 8px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 15;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 6px 14px;
          border-radius: 12px;
          background: transparent;
          border-color: transparent;
          box-shadow: none;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
        }
        .scroll-page-sweep-overlay.is-ltr,
        .scroll-page-sweep-overlay.is-rtl {
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(186, 230, 253, 0.2) 46%,
            rgba(240, 198, 116, 0.28) 54%,
            transparent 100%
          );
          animation: parchmentSweepLTR 0.62s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .scroll-page-sweep-overlay.is-rtl {
          animation-name: parchmentSweepRTL;
        }

        .scroll-header-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding-bottom: 9px;
          border-bottom: 1px solid var(--scroll-divider);
          box-shadow: 0 1px 0 color-mix(in srgb, var(--scroll-ornament) 20%, transparent);
        }

        .scroll-content-reveal {
          animation: noticeSlideDown 0.4s ease-out;
        }
        @keyframes noticeSlideDown {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .notice-primary-btn {
          position: relative;
          z-index: 14;
          pointer-events: auto;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          background: linear-gradient(135deg, #f59e0b, #fbbf24);
          border: 1px solid #d97706;
          color: #0f172a;
          font-size: 13px;
          font-weight: 700;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
          transition: transform 0.2s ease, filter 0.2s ease;
        }
        .notice-primary-btn:hover {
          filter: brightness(1.06);
          transform: translateY(-1px);
        }

        .intro-three-cards-shell {
          padding: 12px 14px;
        }
        .intro-three-cards-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.2%;
          margin-top: 1.5%;
        }
        .intro-choice-card {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 8px;
          padding: 13px;
          border-radius: 14px;
          background: var(--ums-subcard-bg);
          border: 1px solid var(--ums-subcard-border);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          box-shadow: 0 10px 26px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.1);
          transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease, background 0.22s ease;
        }
        .intro-choice-card:hover {
          transform: translateY(-2px);
          border-color: rgba(168, 251, 255, 0.48);
          background: rgba(20, 32, 56, 0.86);
          box-shadow: 0 14px 32px rgba(0, 0, 0, 0.65), 0 0 22px rgba(56, 189, 248, 0.2);
        }
        .intro-choice-card.is-podcast {
          border-color: rgba(240, 198, 116, 0.42);
        }
        .intro-choice-card.is-compat {
          border-color: rgba(52, 211, 153, 0.42);
        }
        .intro-choice-card:hover {
          transform: translateY(-2px);
          border-color: var(--scroll-accent);
          box-shadow: 0 10px 24px color-mix(in srgb, var(--scroll-accent) 22%, transparent);
        }
        .intro-choice-card.is-podcast {
          border-color: color-mix(in srgb, var(--scroll-accent) 65%, var(--scroll-block-border));
        }
        .intro-choice-card.is-compat {
          border-color: rgba(16, 185, 129, 0.52);
        }
        .intro-choice-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
        }
        .intro-choice-badge {
          display: inline-flex;
          align-items: center;
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 10.5px;
          font-weight: 700;
          background: var(--scroll-badge-bg);
          border: 1px solid var(--scroll-badge-border);
          color: var(--scroll-title);
        }
        .intro-choice-icon {
          font-size: 18px;
          line-height: 1;
        }
        .intro-choice-title {
          font-size: 15px;
          font-weight: 700;
          color: var(--scroll-heading);
        }
        .intro-choice-desc {
          margin: 0;
          flex: 1;
          font-size: 12.5px;
          line-height: 1.48;
          color: var(--scroll-text);
        }
        .horoscope-cosmic-universe[data-theme-mode="light"] .intro-three-cards-shell .block-text,
        .horoscope-cosmic-universe[data-theme-mode="light"] .intro-choice-desc {
          color: #1e293b !important;
        }
        .horoscope-cosmic-universe[data-theme-mode="light"] .intro-choice-card {
          background: rgba(255, 255, 255, 0.88) !important;
          border-color: rgba(148, 163, 184, 0.42);
          color: #172033;
        }
        .horoscope-cosmic-universe[data-theme-mode="light"] .intro-choice-title {
          color: #172033 !important;
        }
        .horoscope-cosmic-universe[data-theme-mode="light"] .intro-choice-badge {
          color: #7c3f00;
          background: rgba(15, 23, 42, 0.06);
          border-color: rgba(100, 116, 139, 0.28);
        }
        .intro-choice-btn {
          width: 100%;
          text-align: center;
          padding: 8px 12px !important;
          font-size: 12.5px !important;
        }

        .scroll-chapter-heading {
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 0.8px;
          color: var(--scroll-heading);
        }
        .scroll-chapter-sub {
          font-size: 12px;
          color: var(--scroll-meta);
          margin-top: 2px;
        }

        .chapter-pills-row {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
        }
        .chapter-pill {
          background: var(--scroll-btn-bg);
          border: 1px solid var(--scroll-btn-border);
          color: var(--scroll-text);
          font-size: 11.5px;
          font-weight: 700;
          padding: 4px 8px;
          border-radius: 5px;
          cursor: pointer;
          transition: all 0.25s ease;
        }
        .chapter-pill:hover {
          border-color: var(--scroll-accent);
          color: var(--scroll-heading);
        }
        .chapter-pill.is-active {
          background: var(--scroll-active-bg);
          border-color: var(--scroll-accent);
          color: var(--scroll-active-text);
          box-shadow: 0 0 10px color-mix(in srgb, var(--scroll-accent) 28%, transparent);
        }

        .scroll-body-viewport {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          padding: 8px 4px 6px;
          display: flex;
          flex-direction: column;
          user-select: text;
          -webkit-user-select: text;
          cursor: text;
          scrollbar-width: thin;
          scrollbar-color: color-mix(in srgb, var(--scroll-accent) 55%, transparent) transparent;
        }
        .scroll-page-content-track {
          flex: 1 1 auto;
          min-height: 100%;
          display: flex;
          flex-direction: column;
          will-change: transform, opacity;
        }
        .silent-view-stack.is-single-screen-fit {
          flex: 1 1 auto;
          height: 100%;
          gap: 8px;
          padding: 0 2px 2px;
          justify-content: space-between;
        }
        .silent-view-stack.is-single-screen-fit .silent-section-header {
          padding: 6px 12px;
          border-radius: 10px;
          flex-shrink: 0;
        }
        .silent-view-stack.is-single-screen-fit .silent-info-wrapper {
          flex: 1 1 auto;
          min-height: 0;
          padding: 10px 12px;
        }
        .silent-view-stack.is-single-screen-fit .silent-info-6grid {
          gap: 7px;
          align-content: stretch;
        }
        .silent-view-stack.is-single-screen-fit .silent-mini-info-card {
          padding: 8px 10px;
          border-radius: 9px;
        }
        .silent-view-stack.is-single-screen-fit .silent-2x2-grid {
          flex: 1 1 auto;
          min-height: 0;
          gap: 8px;
          grid-template-rows: repeat(2, minmax(0, 1fr));
        }
        .silent-view-stack.is-single-screen-fit .silent-3col-grid {
          flex: 1 1 auto;
          min-height: 0;
          gap: 8px;
          grid-template-rows: repeat(2, minmax(0, 1fr));
        }
        .silent-view-stack.is-single-screen-fit .scroll-sync-block {
          padding: 9px 11px;
          border-radius: 10px;
          overflow: hidden;
        }
        .silent-view-stack.is-single-screen-fit .silent-chips-footer {
          margin-top: 6px;
          padding-top: 6px;
          gap: 4px;
        }
        .silent-view-stack.is-single-screen-fit .silent-check-chip {
          padding: 1.5px 7px;
          font-size: 10.5px;
        }
        .scroll-body-viewport * {
          user-select: text;
          -webkit-user-select: text;
        }
        .scroll-body-viewport button,
        .scroll-body-viewport .zodiac-grid-card,
        .scroll-body-viewport .zodiac-filter-tab {
          user-select: none;
          -webkit-user-select: none;
        }
        .scroll-body-viewport.is-confirm-only {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 12px 4px;
        }
        .scroll-body-viewport::-webkit-scrollbar {
          width: 5px;
        }
        .scroll-body-viewport::-webkit-scrollbar-thumb {
          background: color-mix(in srgb, var(--scroll-accent) 55%, transparent);
          border-radius: 999px;
        }

        .scroll-page-content-track {
          will-change: transform, opacity;
          transform-style: preserve-3d;
          backface-visibility: hidden;
        }
        .scroll-page-content-track.is-gliding-ltr {
          animation: scrollPageGlideLTR 0.62s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .scroll-page-content-track.is-gliding-rtl {
          animation: scrollPageGlideRTL 0.62s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes scrollPageGlideLTR {
          0% {
            opacity: 0.12;
            transform: translateX(-78px) translateZ(-36px) rotateY(14deg) scaleX(0.96);
            filter: blur(2px);
          }
          55% {
            opacity: 0.92;
            transform: translateX(6px) translateZ(10px) rotateY(-2deg) scaleX(1.005);
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: translateX(0) translateZ(0px) rotateY(0deg) scaleX(1);
            filter: blur(0px);
          }
        }
        @keyframes scrollPageGlideRTL {
          0% {
            opacity: 0.12;
            transform: translateX(78px) translateZ(-36px) rotateY(-14deg) scaleX(0.96);
            filter: blur(2px);
          }
          55% {
            opacity: 0.92;
            transform: translateX(-6px) translateZ(10px) rotateY(2deg) scaleX(1.005);
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: translateX(0) translateZ(0px) rotateY(0deg) scaleX(1);
            filter: blur(0px);
          }
        }
        @keyframes scrollPageGlideRTL {
          0% {
            opacity: 0.12;
            transform: translateX(78px) scaleX(0.96);
            filter: blur(2px);
          }
          55% {
            opacity: 0.92;
            transform: translateX(-6px) scaleX(1.005);
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: translateX(0) scaleX(1);
            filter: blur(0px);
          }
        }

        .scroll-page-sweep-overlay {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 6;
          opacity: 0;
        }
        .scroll-page-sweep-overlay.is-ltr {
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(253, 230, 138, 0.28) 45%,
            rgba(255, 255, 255, 0.42) 52%,
            transparent 100%
          );
          animation: parchmentSweepLTR 0.62s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .scroll-page-sweep-overlay.is-rtl {
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255, 255, 255, 0.42) 48%,
            rgba(253, 230, 138, 0.28) 55%,
            transparent 100%
          );
          animation: parchmentSweepRTL 0.62s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        html.dark .scroll-page-sweep-overlay.is-ltr,
        html.dark .scroll-page-sweep-overlay.is-rtl {
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(186, 230, 253, 0.2) 46%,
            rgba(240, 198, 116, 0.28) 54%,
            transparent 100%
          );
        }
        @keyframes parchmentSweepLTR {
          0% { opacity: 0; transform: translateX(-100%); }
          35% { opacity: 0.9; }
          100% { opacity: 0; transform: translateX(100%); }
        }
        @keyframes parchmentSweepRTL {
          0% { opacity: 0; transform: translateX(100%); }
          35% { opacity: 0.9; }
          100% { opacity: 0; transform: translateX(-100%); }
        }

        .scroll-sync-block {
          position: relative;
          background: var(--ums-subcard-bg);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid var(--ums-subcard-border);
          border-radius: 14px;
          padding: 12px 15px;
          margin-bottom: 10px;
          box-shadow:
            0 10px 26px -8px rgba(0, 0, 0, 0.65),
            inset 0 1px 0 rgba(255, 255, 255, 0.1);
          cursor: text;
          user-select: text;
          -webkit-user-select: text;
          transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.24s ease, box-shadow 0.24s ease, background 0.24s ease;
        }
        .scroll-sync-block::after {
          content: "☰";
          position: absolute;
          top: 9px;
          right: 12px;
          font-size: 11px;
          color: color-mix(in srgb, var(--scroll-text) 28%, transparent);
          pointer-events: none;
        }
        .scroll-sync-block:hover {
          transform: translateY(-1px);
          border-color: rgba(168, 251, 255, 0.42);
          box-shadow:
            0 14px 30px -8px rgba(0, 0, 0, 0.78),
            0 0 18px rgba(56, 189, 248, 0.14),
            inset 0 1px 0 rgba(255, 255, 255, 0.16);
        }
        .scroll-sync-block.is-speaking {
          background: var(--scroll-speaking-bg);
          border-color: var(--scroll-accent);
          transform: translateX(4px);
          box-shadow:
            0 8px 24px color-mix(in srgb, var(--scroll-accent) 28%, transparent),
            0 0 16px color-mix(in srgb, var(--scroll-accent) 26%, transparent);
        }
        .scroll-sync-block::after {
          content: "☰";
          position: absolute;
          top: 9px;
          right: 12px;
          font-size: 11px;
          color: color-mix(in srgb, var(--scroll-text) 28%, transparent);
          pointer-events: none;
        }
        .scroll-sync-block:hover {
          transform: translateY(-1px);
          border-color: color-mix(in srgb, var(--scroll-accent) 65%, var(--scroll-block-border));
          box-shadow:
            0 12px 28px -8px color-mix(in srgb, var(--scroll-accent) 22%, transparent),
            inset 0 1px 0 rgba(255, 255, 255, 0.45);
        }
        .scroll-sync-block.is-speaking {
          background: var(--scroll-speaking-bg);
          border-color: var(--scroll-accent);
          border-left: 5px solid var(--scroll-accent);
          transform: translateX(4px);
          box-shadow:
            0 6px 22px color-mix(in srgb, var(--scroll-accent) 32%, transparent),
            -4px 0 14px color-mix(in srgb, var(--scroll-accent) 35%, transparent);
        }
        .scroll-sync-block.is-speaking::before {
          content: "➤";
          position: absolute;
          left: -16px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 15px;
          font-weight: 700;
          color: var(--scroll-accent);
          text-shadow: 0 0 10px color-mix(in srgb, var(--scroll-accent) 65%, transparent);
          animation: speakingArrowNudge 0.85s ease-in-out infinite alternate;
          pointer-events: none;
        }
        .scroll-sync-block.is-speaking::after {
          content: "☯";
          color: var(--scroll-accent);
          font-size: 13px;
        }
        @keyframes speakingArrowNudge {
          0% { transform: translateY(-50%) translateX(-2px); opacity: 0.72; }
          100% { transform: translateY(-50%) translateX(3px); opacity: 1; }
        }

        .speaking-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: color-mix(in srgb, var(--scroll-accent) 22%, var(--scroll-block-bg));
          border: 1px solid var(--scroll-accent);
          color: var(--scroll-title);
          font-size: 11px;
          font-weight: 700;
          padding: 2px 9px;
          border-radius: 999px;
          margin-bottom: 6px;
          box-shadow: 0 2px 10px color-mix(in srgb, var(--scroll-accent) 25%, transparent);
        }
        .speaking-pointer-hand {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          animation: pointerFingerBounce 0.75s ease-in-out infinite alternate;
        }
        @keyframes pointerFingerBounce {
          0% { transform: translateX(-1.5px); }
          100% { transform: translateX(2.5px); }
        }
        .speaking-wave-bars {
          display: inline-flex;
          align-items: flex-end;
          gap: 2px;
          height: 11px;
        }
        .speaking-wave-bars i {
          display: block;
          width: 2px;
          height: 100%;
          border-radius: 2px;
          background: var(--scroll-accent);
          animation: podcastEqualizerBar 0.65s ease-in-out infinite alternate;
        }
        .speaking-wave-bars i:nth-child(2) {
          animation-delay: 0.2s;
        }
        .speaking-wave-bars i:nth-child(3) {
          animation-delay: 0.4s;
        }
        @keyframes podcastEqualizerBar {
          0% { height: 3px; }
          100% { height: 11px; }
        }

        .podcast-live-caption-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          margin-bottom: 8px;
          border-radius: 8px;
          background: var(--scroll-speaking-bg);
          border: 1px solid var(--scroll-accent);
          font-size: 12.5px;
          line-height: 1.45;
          color: var(--scroll-heading);
          box-shadow: 0 4px 14px color-mix(in srgb, var(--scroll-accent) 20%, transparent);
          animation: noticeSlideDown 0.3s ease-out;
        }

        .content-mode-switcher {
          display: inline-flex;
          align-items: center;
          padding: 2px;
          border-radius: 999px;
          background: var(--scroll-btn-bg);
          border: 1px solid var(--scroll-btn-border);
          gap: 2px;
          margin-right: 4px;
        }
        .content-mode-btn {
          border: none;
          background: transparent;
          color: var(--scroll-muted);
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11px;
          font-weight: 700;
          padding: 3.5px 9px;
          border-radius: 999px;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.22s ease;
        }
        .content-mode-btn:hover {
          color: var(--scroll-heading);
        }
        .content-mode-btn.is-active {
          background: linear-gradient(135deg, #0284c7, #38bdf8);
          color: #041322;
          box-shadow: 0 2px 10px rgba(56, 189, 248, 0.42);
        }

        .podcast-edition-wrap {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .podcast-episode-banner {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 12px 14px;
          border-radius: 10px;
          background: var(--scroll-speaking-bg);
          border: 1.5px solid var(--scroll-accent);
          box-shadow: 0 6px 20px color-mix(in srgb, var(--scroll-accent) 18%, transparent);
        }
        .podcast-episode-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 11.5px;
          font-weight: 700;
          color: var(--scroll-title);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .podcast-live-dot {
          padding: 1px 7px;
          border-radius: 999px;
          background: rgba(239, 68, 68, 0.24);
          border: 1px solid rgba(220, 38, 38, 0.55);
          color: #fca5a5;
          font-size: 10px;
          animation: speakingArrowNudge 0.9s ease-in-out infinite alternate;
        }
        html.dark .podcast-live-dot {
          color: #fca5a5;
          background: rgba(239, 68, 68, 0.24);
        }
        .podcast-episode-headline {
          font-size: 16.5px;
          font-weight: 700;
          color: var(--scroll-heading);
          margin-top: 3px;
        }
        .podcast-episode-intro {
          margin: 4px 0 0;
          font-size: 13px;
          line-height: 1.48;
          color: var(--scroll-muted);
        }
        .podcast-episode-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px;
        }
        .podcast-timeline-list {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 9px;
          padding-left: 12px;
          border-left: 2px dashed color-mix(in srgb, var(--scroll-accent) 45%, transparent);
        }
        .podcast-beat-card {
          margin-bottom: 0;
          cursor: pointer;
        }
        .podcast-beat-header {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 7px;
          margin-bottom: 5px;
          padding-right: 76px;
        }
        .podcast-beat-header .speaking-badge {
          margin-bottom: 0;
        }
        .podcast-beat-num {
          display: inline-flex;
          align-items: center;
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          background: var(--scroll-badge-bg);
          border: 1px solid var(--scroll-badge-border);
          color: var(--scroll-title);
        }
        .podcast-beat-num.is-active {
          background: var(--scroll-accent);
          color: #0f172a;
          border-color: var(--scroll-accent);
        }
        html.dark .podcast-beat-num.is-active {
          color: #0f172a;
        }
        .podcast-beat-cue {
          font-size: 14.5px;
          font-weight: 700;
          color: var(--scroll-heading);
        }
        .podcast-beat-quote {
          font-size: 12.5px;
          font-weight: 700;
          color: var(--scroll-meta);
          margin-bottom: 4px;
        }
        .podcast-beat-script {
          font-size: 14.5px;
          line-height: 1.58;
          font-style: italic;
        }
        .podcast-beat-takeaway {
          margin-top: 6px;
          padding: 5px 9px;
          border-radius: 6px;
          background: color-mix(in srgb, var(--scroll-badge-bg) 70%, transparent);
          border: 1px solid var(--scroll-badge-border);
          font-size: 12.5px;
          color: var(--scroll-text);
        }
        .podcast-beat-takeaway span {
          font-weight: 700;
          color: var(--scroll-title);
        }

        .grid-2-col {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.2%;
        }

        .block-title {
          font-size: 15.5px;
          font-weight: 700;
          color: var(--scroll-title);
          margin-bottom: 4px;
          letter-spacing: 0.3px;
        }
        .block-meta {
          font-size: 14px;
          line-height: 1.45;
          color: var(--scroll-meta);
          margin-bottom: 5px;
        }
        .block-text {
          font-size: 14.5px;
          line-height: 1.55;
          color: var(--scroll-text);
          margin: 0;
        }
        .bullet-list {
          margin: 6px 0 0;
          padding-left: 16px;
          font-size: 14px;
          line-height: 1.5;
          color: var(--scroll-muted);
        }

        .leadership-quotes-subgrid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1%;
        }
        .leadership-quote-subcard {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 5px;
          padding: 9px 11px;
          border-radius: 8px;
          background: rgba(15, 23, 42, 0.72);
          border: 1px solid var(--scroll-block-border);
          border-left: 3px solid var(--scroll-accent);
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
          transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        }
        html.dark .leadership-quote-subcard {
          background: rgba(15, 23, 42, 0.72);
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
        }
        .leadership-quote-subcard:hover {
          transform: translateY(-1.5px);
          border-color: var(--scroll-accent);
          box-shadow: 0 6px 16px color-mix(in srgb, var(--scroll-accent) 22%, transparent);
        }
        .leadership-quote-subcard-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
        }
        .leadership-quote-num {
          display: inline-flex;
          align-items: center;
          padding: 1.5px 8px;
          border-radius: 999px;
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.3px;
          background: var(--scroll-badge-bg);
          border: 1px solid var(--scroll-badge-border);
          color: var(--scroll-title);
        }
        .leadership-quote-seal {
          font-size: 11px;
          color: var(--scroll-accent);
          opacity: 0.85;
        }
        .leadership-quote-subcard-text {
          margin: 0;
          font-size: 13.5px;
          line-height: 1.52;
          font-style: italic;
          color: var(--scroll-text);
        }

        .scroll-external-footer {
          position: absolute;
          bottom: 4px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 15;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 7px 14px;
          border-radius: 12px;
          background: transparent;
          border-color: transparent;
          box-shadow: none;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
          font-size: 12.5px;
        }
        html.dark .scroll-external-footer {
          background: transparent;
          border-color: transparent;
          box-shadow: none;
        }

        .scroll-footer-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding-top: 8px;
          border-top: 1px solid var(--scroll-divider);
          font-size: 12.5px;
        }
        .footer-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 11px;
          border-radius: 5px;
          background: var(--scroll-btn-bg);
          border: 1px solid color-mix(in srgb, var(--scroll-accent) 62%, var(--scroll-btn-border));
          color: var(--scroll-heading);
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .footer-status-pill:hover {
          border-color: var(--scroll-accent);
        }
        .footer-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }
        .footer-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          background: var(--scroll-btn-bg);
          border: 1px solid var(--scroll-btn-border);
          color: var(--scroll-text);
          font-size: 12px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 5px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .footer-btn:hover {
          border-color: var(--scroll-accent);
          color: var(--scroll-title);
        }

        .scroll-rod {
          position: absolute;
          top: 62px;
          height: calc(100% - 102px);
          max-height: 668px;
          transform-style: preserve-3d;
          transform: translateX(-50%) translateZ(26px);
          border-radius: 16px;
          background-color: #070c16;
          background-image:
            linear-gradient(
              90deg,
              rgba(2, 4, 9, 0.92) 0%,
              rgba(15, 23, 42, 0.24) 16%,
              rgba(248, 250, 252, 0.46) 32%,
              rgba(255, 255, 255, 0.16) 44%,
              rgba(15, 23, 42, 0.35) 68%,
              rgba(2, 4, 10, 0.94) 100%
            ),
            repeating-linear-gradient(
              180deg,
              rgba(226, 232, 240, 0.11) 0px,
              rgba(226, 232, 240, 0.11) 2px,
              transparent 2px,
              transparent 14px
            ),
            url('${SCROLL_ROD_BG_URL}');
          background-size: 100% 100%, 100% 100%, cover;
          background-position: center, center, center;
          background-repeat: no-repeat, repeat-y, no-repeat;
          border: 1.5px solid var(--scroll-rod-border);
          box-shadow:
            10px 24px 44px rgba(0, 0, 0, 0.95),
            0 0 34px rgba(186, 230, 253, 0.38),
            inset 4px 0 8px rgba(255, 255, 255, 0.32),
            inset -6px 0 12px rgba(0, 0, 0, 0.92);
          z-index: 6;
          cursor: ew-resize;
          user-select: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 0;
          overflow: visible;
          transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .scroll-rod.left {
          transform: translateX(-50%) translateZ(28px) rotateY(14deg);
        }
        .scroll-rod.right {
          transform: translateX(-50%) translateZ(28px) rotateY(-14deg);
        }
        .scroll-rod:hover {
          border-color: #ffffff;
          box-shadow: 12px 26px 48px rgba(0, 0, 0, 0.96), 0 0 28px rgba(186, 230, 253, 0.62);
        }
        .scroll-rod.left:hover {
          transform: translateX(-50%) translateZ(34px) rotateY(18deg) scale(1.02);
        }
        .scroll-rod.right:hover {
          transform: translateX(-50%) translateZ(34px) rotateY(-18deg) scale(1.02);
        }
        .scroll-rod.is-dragging {
          border-color: #bae6fd;
          box-shadow: 14px 28px 52px rgba(0, 0, 0, 0.98), 0 0 36px rgba(56, 189, 248, 0.88);
        }
        .scroll-rod.left.is-dragging {
          transform: translateX(-50%) translateZ(36px) rotateY(16deg) scaleX(1.08);
        }
        .scroll-rod.right.is-dragging {
          transform: translateX(-50%) translateZ(36px) rotateY(-16deg) scaleX(1.08);
        }
        .scroll-rod:hover {
          border-color: #ffffff;
          box-shadow: var(--scroll-rod-shadow), 0 0 26px rgba(186, 230, 253, 0.58);
        }
        .scroll-rod.is-dragging {
          border-color: #bae6fd;
          box-shadow: var(--scroll-rod-shadow), 0 0 34px rgba(56, 189, 248, 0.85);
          transform: translateX(-50%) scaleX(1.07);
        }
        html.dark .scroll-rod:hover {
          box-shadow: var(--scroll-rod-shadow), 0 0 26px rgba(186, 230, 253, 0.58);
        }
        html.dark .scroll-rod.is-dragging {
          border-color: #bae6fd;
          box-shadow: var(--scroll-rod-shadow), 0 0 34px rgba(56, 189, 248, 0.85);
        }
        .scroll-rod.left::after,
        .scroll-rod.right::after {
          content: "";
          position: absolute;
          top: 24px;
          bottom: 24px;
          width: 4px;
          border-radius: 999px;
          background: linear-gradient(
            180deg,
            transparent 0%,
            rgba(226, 232, 240, 0.45) 25%,
            rgba(240, 198, 116, 0.55) 50%,
            rgba(226, 232, 240, 0.45) 75%,
            transparent 100%
          );
          pointer-events: none;
          opacity: 0.75;
        }
        .scroll-rod.left::after {
          right: 5px;
        }
        .scroll-rod.right::after {
          left: 5px;
        }

        .scroll-rod-spin-sheen {
          position: absolute;
          inset: 14px 1px;
          border-radius: 12px;
          overflow: hidden;
          pointer-events: none;
          z-index: 2;
          opacity: 0;
        }
        .scroll-rod-spin-sheen::before {
          content: "";
          position: absolute;
          inset: 0 -180%;
          background: repeating-linear-gradient(
            90deg,
            transparent 0px,
            rgba(186, 230, 253, 0.08) 8px,
            rgba(224, 242, 254, 0.55) 15px,
            rgba(15, 23, 42, 0.55) 22px,
            transparent 32px
          );
        }

        .scroll-rod.is-rolling-ltr {
          background-repeat: no-repeat, repeat-y, repeat-x;
          animation: rodTextureRollLTR 0.64s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .scroll-rod.is-rolling-ltr .scroll-rod-spin-sheen {
          animation: rodSheenFade 0.64s ease-out;
        }
        .scroll-rod.is-rolling-ltr .scroll-rod-spin-sheen::before {
          animation: rodCylinderSweepLTR 0.64s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .scroll-rod.is-rolling-rtl {
          background-repeat: no-repeat, repeat-y, repeat-x;
          animation: rodTextureRollRTL 0.64s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .scroll-rod.is-rolling-rtl .scroll-rod-spin-sheen {
          animation: rodSheenFade 0.64s ease-out;
        }
        .scroll-rod.is-rolling-rtl .scroll-rod-spin-sheen::before {
          animation: rodCylinderSweepRTL 0.64s cubic-bezier(0.22, 1, 0.36, 1);
        }

        @keyframes rodTextureRollLTR {
          0% {
            background-position: center, center, 0px center;
            transform: translateX(-50%) translateZ(28px) rotateY(14deg) scaleX(1);
          }
          45% {
            transform: translateX(-50%) translateZ(36px) rotateY(22deg) scaleX(1.07);
          }
          100% {
            background-position: center, center, 132px center;
            transform: translateX(-50%) translateZ(28px) rotateY(14deg) scaleX(1);
          }
        }
        @keyframes rodTextureRollRTL {
          0% {
            background-position: center, center, 0px center;
            transform: translateX(-50%) translateZ(28px) rotateY(-14deg) scaleX(1);
          }
          45% {
            transform: translateX(-50%) translateZ(36px) rotateY(-22deg) scaleX(1.07);
          }
          100% {
            background-position: center, center, -132px center;
            transform: translateX(-50%) translateZ(28px) rotateY(-14deg) scaleX(1);
          }
        }
        @keyframes rodTextureRollRTL {
          0% {
            background-position: center, center, 0px center;
            transform: translateX(-50%) scaleX(1);
          }
          45% {
            transform: translateX(-50%) scaleX(1.06);
          }
          100% {
            background-position: center, center, -132px center;
            transform: translateX(-50%) scaleX(1);
          }
        }
        @keyframes rodSheenFade {
          0% { opacity: 0; }
          20% { opacity: 0.95; }
          80% { opacity: 0.85; }
          100% { opacity: 0; }
        }
        @keyframes rodCylinderSweepLTR {
          0% { transform: translateX(-38%); }
          100% { transform: translateX(38%); }
        }
        @keyframes rodCylinderSweepRTL {
          0% { transform: translateX(38%); }
          100% { transform: translateX(-38%); }
        }

        .scroll-rod-nav-hint {
          position: absolute;
          top: 44px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 11px;
          font-weight: 700;
          color: #f8fafc;
          text-shadow: 0 1px 5px rgba(0, 0, 0, 0.95);
          opacity: 0.78;
          pointer-events: none;
          z-index: 4;
          transition: opacity 0.2s ease, transform 0.2s ease;
        }
        .scroll-rod:hover .scroll-rod-nav-hint {
          opacity: 1;
          transform: translateX(-50%) scale(1.18);
        }

        .scroll-rod-cap {
          position: relative;
          width: calc(100% + 12px);
          height: 22px;
          background: var(--scroll-rod-cap-bg);
          border: 1px solid var(--scroll-rod-border);
          box-shadow:
            0 6px 14px rgba(0, 0, 0, 0.75),
            inset 0 2px 2px rgba(255, 255, 255, 0.92),
            inset 0 -2px 4px rgba(2, 6, 23, 0.85);
          pointer-events: none;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: translateZ(6px);
          z-index: 3;
        }
        .scroll-rod-cap.top {
          margin-top: -6px;
          border-radius: 10px 10px 3px 3px;
        }
        .scroll-rod-cap.top::before {
          content: "";
          position: absolute;
          top: -8px;
          width: 22px;
          height: 8px;
          border-radius: 6px 6px 0 0;
          background: var(--scroll-rod-cap-bg);
          border: 1px solid var(--scroll-rod-border);
          border-bottom: none;
        }
        .scroll-rod-cap.bottom {
          margin-bottom: -6px;
          border-radius: 3px 3px 10px 10px;
        }

        .scroll-rod-pendant {
          position: absolute;
          top: calc(100% + 5px);
          left: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          pointer-events: none;
          z-index: 7;
          transform-origin: 50% 0%;
          filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.72));
          animation: pendantPendulumSway 3.4s cubic-bezier(0.42, 0.04, 0.58, 0.96) infinite alternate;
        }
        .pendant-medallion-bg {
          fill: rgba(15, 23, 42, 0.88);
          stroke: #e2e8f0;
        }
        .pendant-medallion-ring {
          stroke: #cbd5e1;
        }
        .pendant-medallion-motif {
          stroke: #f8fafc;
        }
        .pendant-tassel-cap {
          fill: #cbd5e1;
          stroke: #475569;
        }
        .scroll-rod-pendant .tassel-strand-1,
        .scroll-rod-pendant .tassel-strand-5 {
          stroke: #94a3b8;
        }
        .scroll-rod-pendant .tassel-strand-2 {
          stroke: #e2e8f0;
        }
        .scroll-rod-pendant .tassel-strand-3 {
          stroke: #f8fafc;
        }
        .scroll-rod-pendant .tassel-strand-4 {
          stroke: #cbd5e1;
        }
        .scroll-rod-pendant .tassel-strand-6 {
          stroke: #64748b;
        }
        .scroll-rod-pendant--right {
          animation-delay: -1.15s;
          animation-duration: 3.7s;
        }
        .scroll-rod:hover .scroll-rod-pendant {
          animation-duration: 1.85s;
        }
        @keyframes pendantPendulumSway {
          0% {
            transform: translateX(-50%) rotate(-7.5deg) translateY(0px);
          }
          35% {
            transform: translateX(-50%) rotate(2.8deg) translateY(0.8px);
          }
          68% {
            transform: translateX(-50%) rotate(-3.6deg) translateY(0.4px);
          }
          100% {
            transform: translateX(-50%) rotate(7.5deg) translateY(0px);
          }
        }
        .scroll-rod-pendant-chain {
          width: 3px;
          height: 8px;
          border-radius: 2px;
          background: linear-gradient(180deg, #f8fafc, #64748b);
        }
        .scroll-rod-pendant-medallion {
          width: 26px;
          height: 26px;
          display: block;
          transform-origin: 18px 2px;
          animation: medallionMicroSwing 2.6s ease-in-out infinite alternate;
        }
        @keyframes medallionMicroSwing {
          0% {
            transform: rotate(3.5deg) scale(0.99);
          }
          50% {
            transform: rotate(-1.5deg) scale(1.02);
          }
          100% {
            transform: rotate(-4deg) scale(0.99);
          }
        }
        .scroll-rod-pendant-tassel-svg {
          width: 32px;
          height: 44px;
          margin-top: -2px;
          overflow: visible;
          transform-origin: 18px 0px;
          animation: silverTasselSway 2.4s cubic-bezier(0.37, 0, 0.63, 1) infinite alternate;
        }
        .scroll-rod-pendant--right .scroll-rod-pendant-tassel-svg {
          animation-delay: -0.9s;
        }
        .tassel-strand {
          transform-origin: 18px 7px;
        }

        /* Cuốn trục cổ cuộn tròn nằm chính giữa tâm hình tròn 2 con cá Thái Cực sau khi bấm Cuộn Lại */
        .center-rolled-scroll-emblem {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 25;
          width: clamp(104px, 16.5vw, 146px);
          height: clamp(248px, 42dvh, 354px);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: auto;
          cursor: pointer;
          animation: rolledScrollAppearInCore 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          filter: drop-shadow(0 16px 32px rgba(2, 6, 23, 0.96)) drop-shadow(0 0 28px rgba(96, 165, 250, 0.62));
          transition: filter 0.3s ease;
        }
        .center-rolled-scroll-emblem:hover {
          filter: drop-shadow(0 20px 38px rgba(2, 6, 23, 0.98)) drop-shadow(0 0 38px rgba(147, 197, 253, 0.9));
        }
        @keyframes rolledScrollAppearInCore {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(1.22);
          }
          100% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
          }
        }
        @keyframes rolledScrollHoverFloat {
          0% {
            transform: translate(-50%, calc(-50% - 2px)) scale(1);
          }
          100% {
            transform: translate(-50%, calc(-50% + 3px)) scale(1.015);
          }
        }
        .rolled-scroll-mist-aura {
          position: absolute;
          inset: -26% -68%;
          width: 236%;
          height: 152%;
          pointer-events: none;
          z-index: 1;
          animation: inkMistDrift 7s ease-in-out infinite alternate;
        }
        .rolled-scroll-cylinder {
          position: relative;
          z-index: 2;
          width: 45%;
          height: 82%;
          border-radius: 12px;
          background-color: #070d19;
          background-image:
            linear-gradient(90deg, rgba(2, 5, 12, 0.88) 0%, rgba(15, 23, 42, 0.28) 22%, rgba(224, 242, 254, 0.34) 38%, rgba(30, 58, 138, 0.25) 56%, rgba(3, 7, 18, 0.9) 100%),
            url('${SCROLL_PAPER_BG_URL}');
          background-size: 100% 100%, cover;
          background-position: center, center;
          border-left: 1.4px solid rgba(186, 230, 253, 0.72);
          border-right: 1.4px solid rgba(148, 163, 184, 0.62);
          box-shadow: inset 0 0 14px rgba(2, 6, 23, 0.88), 0 0 24px rgba(59, 130, 246, 0.4);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
        }
        .rolled-scroll-finial {
          position: relative;
          width: calc(100% + 10px);
          height: 14px;
          background: linear-gradient(90deg, #0f172a 0%, #cbd5e1 28%, #ffffff 44%, #64748b 74%, #090d16 100%);
          border: 1px solid rgba(226, 232, 240, 0.85);
          box-shadow: 0 3px 8px rgba(0, 0, 0, 0.7);
        }
        .rolled-scroll-finial.top {
          margin-top: -8px;
          border-radius: 8px 8px 3px 3px;
        }
        .rolled-scroll-finial.top::before {
          content: "";
          position: absolute;
          top: -7px;
          left: 50%;
          transform: translateX(-50%);
          width: 14px;
          height: 7px;
          border-radius: 6px 6px 0 0;
          background: linear-gradient(90deg, #1e293b, #f8fafc, #334155);
          border: 1px solid rgba(226, 232, 240, 0.85);
          border-bottom: none;
        }
        .rolled-scroll-finial.bottom {
          margin-bottom: -8px;
          border-radius: 3px 3px 8px 8px;
        }
        .rolled-scroll-finial.bottom::after {
          content: "";
          position: absolute;
          bottom: -7px;
          left: 50%;
          transform: translateX(-50%);
          width: 14px;
          height: 7px;
          border-radius: 0 0 6px 6px;
          background: linear-gradient(90deg, #1e293b, #f8fafc, #334155);
          border: 1px solid rgba(226, 232, 240, 0.85);
          border-top: none;
        }
        .rolled-scroll-collar {
          width: calc(100% + 4px);
          height: 12px;
          background: linear-gradient(90deg, #1e293b 0%, #94a3b8 26%, #f8fafc 44%, #475569 74%, #0f172a 100%);
          border-top: 1px solid #e2e8f0;
          border-bottom: 1px solid #e2e8f0;
          opacity: 0.94;
        }
        .rolled-scroll-binding-center {
          position: absolute;
          top: 43%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 5;
          display: flex;
          flex-direction: column;
          align-items: center;
          pointer-events: none;
        }

        /* Nút cuộn lại kết hợp dây bện nhiều vòng, khánh chữ Thọ, hạt châu & tua rua lụa */
        .right-roller-cord-wrap {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 12;
          display: flex;
          flex-direction: column;
          align-items: center;
          pointer-events: none;
        }

        .right-roller-cord-btn {
          position: relative;
          pointer-events: auto;
          background: transparent;
          border: none;
          padding: 0;
          width: 78px;
          height: 62px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), filter 0.25s ease;
          filter: drop-shadow(0 8px 16px rgba(2, 6, 23, 0.88));
        }
        .right-roller-cord-btn:hover {
          transform: scale(1.08);
          filter: drop-shadow(0 10px 22px rgba(56, 189, 248, 0.65));
        }
        .right-roller-cord-btn:active {
          transform: scale(0.97);
        }

        .cord-braid-svg {
          width: 78px;
          height: 62px;
          display: block;
          overflow: visible;
        }

        .right-roller-cord-label {
          position: absolute;
          bottom: -14px;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(180deg, rgba(15, 23, 42, 0.94), rgba(30, 41, 59, 0.96));
          border: 1px solid rgba(226, 232, 240, 0.78);
          border-radius: 999px;
          padding: 2px 9px;
          color: #f8fafc;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
          letter-spacing: 0.4px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.75);
          z-index: 4;
        }

        .cord-hanging-tassel {
          margin-top: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          transform-origin: 50% 0%;
          animation: cordSilkTasselSway 3.4s cubic-bezier(0.37, 0, 0.63, 1) infinite alternate;
          filter: drop-shadow(0 10px 16px rgba(2, 6, 23, 0.85));
        }
        .right-roller-cord-wrap:hover .cord-hanging-tassel {
          animation-duration: 1.9s;
        }
        @keyframes cordSilkTasselSway {
          0% { transform: rotate(-6deg) skewX(-1.5deg); }
          50% { transform: rotate(2.5deg) skewX(0.8deg); }
          100% { transform: rotate(8deg) skewX(2.2deg); }
        }

        .zodiac-matrix-layout {
          display: grid;
          grid-template-columns: 51% 47.5%;
          gap: 1.5%;
          align-items: stretch;
        }

        .zodiac-matrix-left {
          display: flex;
          flex-direction: column;
          gap: 9px;
          padding: 10px;
          border-radius: 12px;
          background: var(--scroll-block-bg);
          border: 1px solid var(--scroll-block-border);
        }

        .zodiac-search-bar {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .zodiac-search-input-wrap {
          position: relative;
          flex: 1;
          display: flex;
          align-items: center;
        }

        .zodiac-search-icon {
          position: absolute;
          left: 11px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--scroll-muted);
          pointer-events: none;
        }

        .zodiac-search-input {
          width: 100%;
          padding: 7px 11px 7px 30px;
          border-radius: 999px;
          border: 1px solid var(--scroll-input-border);
          background: var(--scroll-input-bg);
          color: var(--scroll-heading);
          font-size: 12.5px;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .zodiac-search-input:focus {
          border-color: #10b981;
          box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
        }

        .zodiac-search-btn {
          padding: 7px 14px;
          border-radius: 999px;
          border: 1px solid #10b981;
          background: linear-gradient(135deg, #059669, #10b981);
          color: #ffffff;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          transition: filter 0.2s ease, transform 0.15s ease;
        }
        .zodiac-search-btn:hover {
          filter: brightness(1.08);
          transform: translateY(-1px);
        }

        .zodiac-filter-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
        }

        .zodiac-filter-tab {
          padding: 4px 10px;
          border-radius: 999px;
          border: 1px solid var(--scroll-btn-border);
          background: var(--scroll-btn-bg);
          color: var(--scroll-muted);
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .zodiac-filter-tab:hover {
          border-color: #10b981;
          color: var(--scroll-heading);
        }
        .zodiac-filter-tab.is-active {
          background: linear-gradient(135deg, #059669, #10b981);
          border-color: #34d399;
          color: #ffffff;
          box-shadow: 0 2px 10px rgba(16, 185, 129, 0.28);
        }

        .zodiac-cards-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 1.4%;
        }

        .zodiac-grid-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 8px 5px;
          border-radius: 10px;
          border: 1.5px solid var(--scroll-block-border);
          background: color-mix(in srgb, var(--scroll-paper-bg) 72%, var(--scroll-block-bg));
          cursor: pointer;
          transition: all 0.22s ease;
        }
        .zodiac-grid-card:hover {
          transform: translateY(-1.5px);
          border-color: rgba(52, 211, 153, 0.65);
        }
        .zodiac-grid-card.is-selected {
          border-color: #2dd4bf;
          background: linear-gradient(180deg, rgba(16, 185, 129, 0.16) 0%, rgba(13, 148, 136, 0.08) 100%);
          box-shadow: 0 0 14px rgba(45, 212, 191, 0.26), inset 0 0 0 1px rgba(45, 212, 191, 0.3);
        }
        .zodiac-grid-card.is-dimmed {
          opacity: 0.34;
        }

        .zodiac-card-emoji {
          font-size: 18px;
          line-height: 1.1;
          margin-bottom: 4px;
        }
        .zodiac-card-name {
          font-size: 11px;
          font-weight: 700;
          color: var(--scroll-heading);
          line-height: 1.25;
        }
        .zodiac-card-chi {
          font-size: 10px;
          color: var(--scroll-muted);
          margin-top: 1px;
          margin-bottom: 5px;
        }
        .zodiac-score-pill {
          display: inline-block;
          padding: 1.5px 9px;
          border-radius: 999px;
          font-size: 10.5px;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: 0.2px;
        }
        .zodiac-score-pill.tone-emerald { background: #059669; }
        .zodiac-score-pill.tone-purple { background: #9333ea; }
        .zodiac-score-pill.tone-blue { background: #0284c7; }
        .zodiac-score-pill.tone-orange { background: #ea580c; }

        .zodiac-detail-panel {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 9px;
          padding: 12px 13px;
          border-radius: 12px;
          background: var(--scroll-block-bg);
          border: 1px solid rgba(45, 212, 191, 0.34);
        }

        .zodiac-detail-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 8px;
        }

        .zodiac-detail-hero {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .zodiac-detail-avatar {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          background: rgba(16, 185, 129, 0.14);
          border: 1px solid rgba(45, 212, 191, 0.4);
          flex-shrink: 0;
        }

        .zodiac-detail-title {
          font-size: 14px;
          font-weight: 700;
          color: var(--scroll-heading);
          line-height: 1.3;
        }

        .zodiac-detail-years {
          font-size: 11.5px;
          color: var(--scroll-muted);
          margin-top: 3px;
        }

        .zodiac-relation-badge {
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 10.5px;
          font-weight: 700;
          white-space: nowrap;
          background: rgba(16, 185, 129, 0.18);
          border: 1px solid rgba(52, 211, 153, 0.55);
          color: #6ee7b7;
        }

        .zodiac-detail-subgrid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.5%;
        }

        .zodiac-info-box {
          padding: 9px 10px;
          border-radius: 9px;
          background: color-mix(in srgb, var(--scroll-paper-bg) 78%, var(--scroll-block-bg));
          border: 1px solid var(--scroll-block-border);
        }
        .zodiac-info-label {
          font-size: 11px;
          font-weight: 700;
          color: var(--scroll-meta);
          margin-bottom: 4px;
        }
        .zodiac-info-value {
          font-size: 12px;
          font-weight: 700;
          color: var(--scroll-heading);
          line-height: 1.45;
        }

        .zodiac-advice-box {
          padding: 9px 11px;
          border-radius: 9px;
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(45, 212, 191, 0.36);
        }
        .zodiac-advice-label {
          font-size: 11.5px;
          font-weight: 700;
          color: #6ee7b7;
          margin-bottom: 4px;
        }
        html.dark .zodiac-advice-label {
          color: #6ee7b7;
        }
        .zodiac-advice-text {
          font-size: 12px;
          line-height: 1.5;
          color: var(--scroll-text);
          margin: 0;
        }

        .zodiac-forecast-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 8px 12px;
          border-radius: 10px;
          background: rgba(16, 185, 129, 0.12);
          border: 1px solid rgba(45, 212, 191, 0.42);
        }

        .zodiac-forecast-score {
          padding: 5px 13px;
          border-radius: 999px;
          background: color-mix(in srgb, var(--scroll-paper-bg) 85%, #042f2e);
          border: 1px solid rgba(45, 212, 191, 0.45);
          font-size: 17px;
          font-weight: 700;
          color: #5eead4;
        }

        /* Styles cho Bản Đọc Yên Lặng 6 Thẻ Mới */
        .silent-view-stack {
          display: flex;
          flex-direction: column;
          gap: 13px;
          padding: 2px 2px 6px;
        }
        .silent-hero-banner {
          position: relative;
          width: 100%;
          min-height: 118px;
          border-radius: 12px;
          overflow: hidden;
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 10px;
          background: linear-gradient(135deg, #7c2d12 0%, #ea580c 50%, #0f172a 100%);
          border: 1px solid rgba(251, 191, 36, 0.45);
          box-shadow: 0 10px 24px rgba(15, 23, 42, 0.24);
        }
        .silent-hero-banner-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          pointer-events: none;
        }
        .silent-hero-banner-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(2, 6, 23, 0.74) 0%, rgba(2, 6, 23, 0.28) 52%, rgba(2, 6, 23, 0.62) 100%);
          pointer-events: none;
        }
        .silent-hero-banner-top,
        .silent-hero-banner-bottom {
          position: relative;
          z-index: 2;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .silent-hero-banner-title {
          font-size: 16px;
          font-weight: 700;
          color: #38bdf8;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.9);
        }
        .silent-hero-banner-quote {
          font-size: 14px;
          font-weight: 700;
          font-style: italic;
          color: #ffff18;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.92);
        }
        .silent-banner-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.24);
          color: #f8fafc;
          font-size: 11px;
          font-weight: 700;
          backdrop-filter: blur(8px);
        }
        .silent-pulse-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #fbbf24;
          animation: speakingArrowNudge 0.9s ease-in-out infinite alternate;
        }
        .silent-section-header {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 9px 14px;
          border-radius: 14px;
          background: var(--ums-main-bg);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid var(--ums-subcard-border);
          box-shadow: 0 8px 24px -6px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1);
        }
        .silent-section-title {
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 0.35px;
        }
        .silent-section-badge {
          padding: 3px 11px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          background: var(--scroll-badge-bg);
          border: 1px solid var(--scroll-badge-border);
          color: var(--scroll-title);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4);
        }
        .silent-section-title {
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 0.3px;
        }
        .silent-section-badge {
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          background: var(--scroll-badge-bg);
          border: 1px solid var(--scroll-badge-border);
          color: var(--scroll-title);
        }
        .silent-profile-grid {
          display: grid;
          grid-template-columns: 32% 66.5%;
          gap: 1.5%;
          align-items: stretch;
        }
        .silent-subcard-top {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          padding-bottom: 7px;
          margin-bottom: 7px;
          border-bottom: 1px solid var(--scroll-divider);
        }
        .silent-mini-pill {
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 10.5px;
          font-weight: 700;
          background: var(--scroll-badge-bg);
          border: 1px solid var(--scroll-badge-border);
          color: var(--scroll-title);
        }
        .silent-disc-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .silent-disc-card .silent-subcard-top {
          width: 100%;
          margin-bottom: 0;
        }
        .silent-disc-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 4px 0;
        }
        .silent-disc-dashed-ring {
          position: absolute;
          inset: -6px;
          border-radius: 50%;
          border: 2px dashed rgba(245, 158, 11, 0.85);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.35s ease;
        }
        .silent-disc-dashed-ring.is-spinning {
          opacity: 1;
          animation: horoscopeSpinCWLuopan 12s linear infinite;
        }
        .silent-disc-outer {
          width: 132px;
          height: 132px;
          border-radius: 50%;
          padding: 7px;
          background: linear-gradient(135deg, #fde68a, #f59e0b, #d97706);
          box-shadow: 0 8px 22px rgba(245, 158, 11, 0.32);
          cursor: pointer;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .silent-disc-outer:hover {
          transform: scale(1.04);
        }
        .silent-disc-outer.is-playing {
          box-shadow: 0 0 28px rgba(245, 158, 11, 0.68);
        }
        .silent-disc-inner {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          overflow: hidden;
          background: #0f172a;
          border: 2px solid #fcd34d;
        }
        .silent-disc-avatar {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top;
          animation: horoscopeSpinCWLuopan 10s linear infinite;
          animation-play-state: paused;
        }
        .silent-disc-avatar.is-spinning {
          animation-play-state: running;
        }
        .silent-disc-overlay {
          position: absolute;
          inset: 0;
          background: rgba(2, 6, 23, 0.28);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .silent-disc-play-btn {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.55);
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.2s ease, background 0.2s ease;
        }
        .silent-disc-play-btn.is-playing {
          background: #f59e0b;
          transform: scale(1.08);
        }
        .silent-disc-footer {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        .silent-eq-bars {
          display: flex;
          align-items: flex-end;
          gap: 4px;
          height: 14px;
        }
        .silent-eq-bars span {
          width: 3.5px;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.45);
          transition: height 0.25s ease, background 0.25s ease;
        }
        .silent-eq-bars span.is-active {
          background: #f59e0b;
          animation: podcastEqualizerBar 0.7s ease-in-out infinite alternate;
        }
        .silent-info-wrapper {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .silent-info-6grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.2%;
          flex: 1;
        }
        .silent-mini-info-card {
          padding: 11px 12px;
          border-radius: 12px;
          background: rgba(9, 14, 24, 0.66);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid var(--ums-subcard-border);
          box-shadow: 0 6px 18px -4px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transition: border-color 0.22s ease, transform 0.22s ease, box-shadow 0.22s ease, background 0.22s ease;
        }
        .silent-mini-info-card:hover {
          background: rgba(15, 23, 42, 0.82);
          border-color: rgba(168, 251, 255, 0.42);
          box-shadow: 0 10px 24px -6px rgba(0, 0, 0, 0.72), 0 0 16px rgba(56, 189, 248, 0.15);
        }
        .silent-mini-info-card:hover {
          border-color: color-mix(in srgb, var(--scroll-accent) 55%, var(--scroll-block-border));
          box-shadow: 0 8px 20px -6px color-mix(in srgb, var(--scroll-accent) 20%, transparent);
        }
        .silent-mini-info-card.is-interactive-compass {
          cursor: pointer;
        }
        .silent-mini-info-card.is-interactive-compass:hover {
          border-color: #38bdf8;
          transform: translateY(-2px);
        }
        .silent-mini-info-card.is-interactive-compass {
          cursor: pointer;
        }
        .silent-mini-info-card.is-interactive-compass:hover {
          border-color: #38bdf8;
          transform: translateY(-1px);
        }
        .silent-degree-chip {
          padding: 1px 6px;
          border-radius: 999px;
          font-size: 10px;
          font-weight: 700;
          background: rgba(14, 165, 233, 0.14);
          color: #0284c7;
          border: 1px solid rgba(14, 165, 233, 0.35);
        }
        html.dark .silent-degree-chip {
          color: #7dd3fc;
        }
        .silent-pillar-card {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .silent-chips-footer {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 10px;
          padding-top: 8px;
          border-top: 1px solid var(--scroll-divider);
        }
        .silent-check-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 2.5px 8px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          background: var(--scroll-badge-bg);
          border: 1px solid var(--scroll-badge-border);
          color: var(--scroll-heading);
        }
        .silent-3col-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.3%;
          align-items: stretch;
        }
        .silent-2x2-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.3%;
          align-items: stretch;
        }
        .silent-star-chip {
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          background: var(--scroll-btn-bg);
          border: 1px solid var(--scroll-btn-border);
          color: var(--scroll-text);
        }
        .silent-star-chip.is-main {
          background: rgba(245, 158, 11, 0.16);
          border-color: rgba(245, 158, 11, 0.42);
          color: #fcd34d;
        }
        .silent-checkpoints-list {
          margin-top: 9px;
          padding-top: 8px;
          border-top: 1px solid var(--scroll-divider);
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .silent-checkpoint-row {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12.5px;
          color: var(--scroll-text);
        }
        .silent-bento-6grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 1.2%;
        }
        .silent-span-2 {
          grid-column: span 2;
        }
        .silent-span-3 {
          grid-column: span 3;
        }
        .silent-element-box {
          padding: 8px 10px;
          border-radius: 10px;
          background: rgba(9, 14, 24, 0.68);
          border: 1px solid var(--ums-subcard-border);
        }
        .silent-element-footer-pill {
          padding: 4px 10px;
          border-radius: 9px;
          background: var(--ums-button-bg);
          border: 1px solid var(--ums-button-border);
          font-size: 11.5px;
          font-weight: 700;
          color: var(--scroll-heading);
        }
        .silent-philosophy-icon {
          width: 32px;
          height: 32px;
          border-radius: 9px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(245, 158, 11, 0.14);
          border: 1px solid rgba(245, 158, 11, 0.35);
          color: #fbbf24;
          flex-shrink: 0;
        }
        html.dark .silent-philosophy-icon {
          color: #fbbf24;
        }
        .silent-12zodiac-grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 1.2%;
        }
        .silent-12zodiac-grid.is-fill-card {
          flex: 1 1 auto;
          min-height: 0;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          grid-template-rows: repeat(3, minmax(0, 1fr));
          gap: 8px;
          align-content: stretch;
        }
        .silent-zodiac-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          padding: 7px 4px;
          border-radius: 10px;
          background: var(--scroll-btn-bg);
          border: 1px solid var(--scroll-btn-border);
          color: var(--scroll-heading);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .silent-12zodiac-grid.is-fill-card .silent-zodiac-btn {
          height: 100%;
          padding: 10px 6px;
          gap: 6px;
          border-radius: 12px;
        }
        .silent-zodiac-emoji {
          font-size: 18px;
          line-height: 1.1;
        }
        .silent-zodiac-label {
          font-size: 11.5px;
          font-weight: 700;
        }
        .silent-12zodiac-grid.is-fill-card .silent-zodiac-emoji {
          font-size: clamp(28px, 3.2vw, 38px);
          line-height: 1.05;
        }
        .silent-12zodiac-grid.is-fill-card .silent-zodiac-label {
          font-size: 13px;
          letter-spacing: 0.3px;
        }
        .silent-zodiac-btn:hover {
          border-color: var(--scroll-accent);
          transform: translateY(-1px);
        }
        .silent-zodiac-btn.is-selected {
          background: linear-gradient(135deg, #059669, #10b981);
          border-color: transparent;
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.32);
        }
        .silent-match-hero {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 11px 12px;
          border-radius: 12px;
          background: rgba(9, 14, 24, 0.68);
          border: 1px solid var(--ums-subcard-border);
        }
        .silent-match-emoji {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          background: rgba(147, 51, 234, 0.14);
          border: 1px solid rgba(147, 51, 234, 0.35);
          flex-shrink: 0;
        }
      `}</style>

      <div className="horoscope-app-root flex flex-col items-center justify-center p-0 m-0 overflow-hidden" onClickCapture={(e) => {
        const clickable = e.target && e.target.closest('button, [role="button"]');
        if (!clickable) return;
        if (clickable.closest('.scroll-rod, .right-roller-cord-wrap, .center-rolled-scroll-emblem, #luopanCameraRig')) return;
        playChineseClickSound('jade');
      }}>
        <div className="cosmos-stars" aria-hidden="true">
          <canvas id="celestialStarsCanvas" ref={canvasRef} />
        </div>

        <main className="relative z-10 w-full h-full min-h-0 flex flex-col">
          <div
            ref={universeRef}
            id="horoscopeUniverse"
            className="horoscope-cosmic-universe"
            data-theme-mode={isDark ? 'dark' : 'light'}
            style={{
              '--scroll-heading': isDark ? '#ffffff' : '#172033',
              '--scroll-title': isDark ? '#f0c674' : '#7c3f00',
              '--scroll-meta': isDark ? '#a8fbff' : '#075985',
              '--scroll-text': isDark ? '#eef8ff' : '#1e293b',
              '--scroll-muted': isDark ? '#dceef8' : '#334155',
              '--scroll-accent': isDark ? '#f0c674' : '#9a5b16',
              '--scroll-ornament': isDark ? '#f0c674' : '#9a5b16',
              '--scroll-badge-bg': isDark ? 'rgba(168, 251, 255, 0.14)' : 'rgba(15, 23, 42, 0.06)',
              '--scroll-badge-border': isDark ? 'rgba(168, 251, 255, 0.35)' : 'rgba(100, 116, 139, 0.28)',
              '--scroll-block-bg': isDark ? 'rgba(17, 27, 45, 0.76)' : 'rgba(255, 255, 255, 0.72)',
              '--scroll-block-border': isDark ? 'rgba(168, 251, 255, 0.18)' : 'rgba(203, 213, 225, 0.62)',
              '--scroll-btn-bg': isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.84)',
              '--scroll-btn-border': isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(148, 163, 184, 0.42)',
              '--scroll-active-text': isDark ? '#fff3cf' : '#422006',
              '--scroll-active-bg': isDark
                ? 'linear-gradient(135deg, rgba(240, 198, 116, 0.24), rgba(168, 251, 255, 0.18))'
                : 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(14, 165, 233, 0.12))',
            }}
          >
            <input
              ref={mp3FileInputRef}
              type="file"
              accept="audio/mp3,audio/mpeg,audio/*"
              style={{ display: 'none' }}
              onChange={handleLocalMp3Upload}
            />
            <audio
              ref={audioRef}
              id="podcastAudio"
              preload="auto"
              src={customAudioUrl}
              onLoadedMetadata={() => {
                if (audioRef.current) {
                  setPodcastDuration(audioRef.current.duration || 0);
                }
              }}
              onTimeUpdate={() => {
                const audio = audioRef.current;
                if (!audio) return;
                setPodcastTime(audio.currentTime);
                if (!stateRef.current.autoSyncScroll || audio.paused) return;
                if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;

                const chaptersMap = stateRef.current.podcastChaptersMap;
                const matchedBySec = SCROLL_CHAPTERS.find((ch) => {
                  const ep = chaptersMap[ch.id];
                  return (
                    ep &&
                    typeof ep.startSec === 'number' &&
                    typeof ep.endSec === 'number' &&
                    audio.currentTime >= ep.startSec &&
                    audio.currentTime < ep.endSec
                  );
                });

                if (matchedBySec) {
                  if (matchedBySec.id !== stateRef.current.activeChapter) {
                    setActiveChapter(matchedBySec.id);
                  }
                  return;
                }

                const pRatio = audio.currentTime / audio.duration;
                const matched =
                  SCROLL_CHAPTERS.find(
                    (ch) => pRatio >= ch.startRatio && pRatio < ch.endRatio
                  ) || SCROLL_CHAPTERS[SCROLL_CHAPTERS.length - 1];

                if (matched && matched.id !== stateRef.current.activeChapter) {
                  setActiveChapter(matched.id);
                }
              }}
              onEnded={() => {
                setIsPodcastPlaying(false);
              }}
              onError={() => {
                if (
                  stateRef.current.countdownSec === null &&
                  stateRef.current.openPercent > 55 &&
                  stateRef.current.isScrollConfirmed
                ) {
                  startFallbackVietnameseSpeech();
                }
              }}
            />

            <div
              className="scroll-stage"
              style={{
                transform:
                  smartFitMetrics.stageScale !== 1
                    ? `scale(${smartFitMetrics.stageScale})`
                    : undefined,
                transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* ================= 1. LA BÀN THIÊN CƠ BÁT QUÁI 3D ================= */}
              <div id="luopanScene" className={`luopan-scene ${isScrollOpen ? 'is-hidden' : ''}`}>
                <div
                  id="luopanCameraRig"
                  role="button"
                  tabIndex={0}
                  aria-label="Chạm vào La Bàn Bát Quái Thiên Cơ để mở cuộn giấy Tử Vi"
                  title="Chạm vào La Bàn Bát Quái Thiên Cơ để mở cuộn giấy Tử Vi"
                  className={`luopan-camera-rig ${isAbsorbingIntoBagua ? 'is-absorbing' : ''}`}
                  onClick={() => openScrollFromBagua(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openScrollFromBagua(true);
                    }
                  }}
                >
                  {/* Lớp 1: 64 Quẻ Dịch + 360 Độ */}
                  <div className="luopan-layer luopan-gyro-outer">
                    <svg
                      id="svgOuter64"
                      viewBox="0 0 500 500"
                      width="100%"
                      height="100%"
                      style={{ overflow: 'visible' }}
                      aria-hidden="true"
                    >
                      {outer64SvgContent}
                    </svg>
                  </div>

                  {/* Lớp 2: 24 Tiết Khí & Ngũ Hành */}
                  <div className="luopan-layer luopan-gyro-mid">
                    <div className="luopan-ring-surface luopan-ring-surface--mid" aria-hidden="true" />
                    <svg
                      id="svgMid24Terms"
                      className="relative z-[1]"
                      viewBox="0 0 500 500"
                      width="100%"
                      height="100%"
                      style={{ overflow: 'visible' }}
                      aria-hidden="true"
                    >
                      {mid24TermsSvgContent}
                    </svg>
                  </div>

                  {/* Lớp 3: 24 Sơn Hướng */}
                  <div className="luopan-layer luopan-gyro-inner">
                    <div className="luopan-ring-surface luopan-ring-surface--inner" aria-hidden="true" />
                    <svg
                      id="svgInner24Mountains"
                      className="relative z-[1]"
                      viewBox="0 0 500 500"
                      width="100%"
                      height="100%"
                      style={{ overflow: 'visible' }}
                      aria-hidden="true"
                    >
                      {inner24MountainsSvgContent}
                    </svg>
                  </div>

                  {/* Tâm La Bàn: vòng tròn chứa video MP4 nằm chính giữa hệ vòng bát quái */}
                  <div
                    className="luopan-layer luopan-layer--core"
                    style={{ width: '43%', height: '43%', margin: 'auto' }}
                  >
                    <div
                      className="bagua-core-video-circle"
                      title="Chạm vào tâm Thiên Cơ để mở cuộn giấy Tử Vi"
                      onClick={(e) => {
                        e.stopPropagation();
                        openScrollFromBagua(true);
                      }}
                    >
                      <video
                        ref={baguaCoreVideoRef}
                        id="baguaCoreVideo"
                        src={BAGUA_CORE_VIDEO_URL}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="auto"
                      />
                    </div>
                  </div>
                </div>

                {/* Cuốn trục thu gọn đứng cố định chính giữa tâm khi La Bàn xoay 3D */}
                {isRolledInCenter && (
                  <div
                    id="centerRolledScrollEmblem"
                    className="center-rolled-scroll-emblem"
                    title="Cuốn Thiên Thư đã cuộn lại · Chạm để mở ra"
                    onClick={(e) => {
                      e.stopPropagation();
                      openScrollFromBagua(true);
                    }}
                  >
                    <svg
                      className="rolled-scroll-mist-aura"
                      viewBox="0 0 220 340"
                      aria-hidden="true"
                    >
                      <defs>
                        <radialGradient id="rolledSmokeCoreGlow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor={isDark ? '#60a5fa' : '#fbbf24'} stopOpacity="0.48" />
                          <stop offset="55%" stopColor={isDark ? '#38bdf8' : '#f59e0b'} stopOpacity="0.22" />
                          <stop offset="100%" stopColor={isDark ? '#0f172a' : '#fffbeb'} stopOpacity="0" />
                        </radialGradient>
                        <linearGradient id="rolledSmokeSwirl" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor={isDark ? '#e0f2fe' : '#fef3c7'} stopOpacity="0.65" />
                          <stop offset="50%" stopColor={isDark ? '#60a5fa' : '#f59e0b'} stopOpacity="0.36" />
                          <stop offset="100%" stopColor={isDark ? '#1e3a8a' : '#b45309'} stopOpacity="0" />
                        </linearGradient>
                        <filter id="rolledSmokeBlur" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="5" />
                        </filter>
                      </defs>
                      <ellipse cx="110" cy="170" rx="86" ry="138" fill="url(#rolledSmokeCoreGlow)" />
                      <g filter="url(#rolledSmokeBlur)">
                        <path
                          d="M95 36 C42 54, 34 102, 86 124 C36 148, 28 202, 88 228 C44 256, 56 298, 118 310 C82 284, 78 242, 114 212 C72 186, 76 140, 112 114 C80 90, 84 58, 95 36 Z"
                          fill="url(#rolledSmokeSwirl)"
                        />
                        <path
                          d="M126 46 C178 66, 186 116, 134 142 C184 166, 188 218, 130 246 C172 272, 160 306, 106 316 C140 290, 144 250, 110 220 C150 194, 146 148, 112 122 C142 98, 138 68, 126 46 Z"
                          fill="url(#rolledSmokeSwirl)"
                        />
                      </g>
                    </svg>

                    {/* Thân cuốn trục thu gọn với 2 đầu nắp */}
                    <div className="rolled-scroll-cylinder">
                      <span className="rolled-scroll-finial top" />
                      <div className="rolled-scroll-collar" />
                      <div style={{ flex: 1 }} />
                      <div className="rolled-scroll-collar" />
                      <span className="rolled-scroll-finial bottom" />
                    </div>

                    <div className="rolled-scroll-binding-center">
                      <svg width="82" height="62" viewBox="0 0 88 68" aria-hidden="true">
                        <defs>
                          <linearGradient id="centerBraidRopeDark" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#050914" />
                            <stop offset="28%" stopColor="#1e3a5f" />
                            <stop offset="50%" stopColor="#60a5fa" />
                            <stop offset="74%" stopColor="#172554" />
                            <stop offset="100%" stopColor="#030712" />
                          </linearGradient>
                          <linearGradient id="centerSilverMedallionGrad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="45%" stopColor="#cbd5e1" />
                            <stop offset="100%" stopColor="#475569" />
                          </linearGradient>
                          <pattern id="centerRopeTwistPattern" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
                            <rect width="8" height="8" fill="#0f172a" />
                            <path d="M0 2 Q4 0 8 2 M0 6 Q4 4 8 6" stroke="#93c5fd" strokeWidth="1.35" fill="none" opacity="0.82" />
                            <path d="M0 4 Q4 6 8 4" stroke="#020617" strokeWidth="1.5" fill="none" />
                          </pattern>
                        </defs>
                        {[10, 20, 30, 40, 50].map((yPos, idx) => (
                          <g key={yPos}>
                            <rect
                              x="6"
                              y={yPos}
                              width="76"
                              height="9"
                              rx="4.5"
                              fill="url(#centerBraidRopeDark)"
                              stroke="#020617"
                              strokeWidth="1"
                            />
                            <rect
                              x="7"
                              y={yPos + 0.6}
                              width="74"
                              height="7.8"
                              rx="4"
                              fill="url(#centerRopeTwistPattern)"
                              opacity={idx === 2 ? 0.95 : 0.85}
                            />
                          </g>
                        ))}
                        <circle
                          cx="44"
                          cy="34"
                          r="17.5"
                          fill="#0b1120"
                          stroke="url(#centerSilverMedallionGrad)"
                          strokeWidth="2.8"
                        />
                        <circle
                          cx="44"
                          cy="34"
                          r="13.2"
                          fill="none"
                          stroke="#94a3b8"
                          strokeWidth="1.1"
                        />
                        <path
                          d="M44 21 V47 M31 34 H57 M36 26 H41 V31 H36 M52 26 H47 V31 H52 M36 42 H41 V37 H36 M52 42 H47 V37 H52"
                          fill="none"
                          stroke="url(#centerSilverMedallionGrad)"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                        />
                        <circle cx="44" cy="54" r="3" fill="none" stroke="#e2e8f0" strokeWidth="1.6" />
                      </svg>

                      <svg
                        className="cord-hanging-tassel"
                        style={{ marginTop: -2 }}
                        width="56"
                        height="94"
                        viewBox="0 0 54 92"
                        aria-hidden="true"
                      >
                        <defs>
                          <radialGradient id="centerJadePearlGrad" cx="35%" cy="30%" r="70%">
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="35%" stopColor="#bae6fd" />
                            <stop offset="75%" stopColor="#3b82f6" />
                            <stop offset="100%" stopColor="#1e3a8a" />
                          </radialGradient>
                          <linearGradient id="centerTasselCapSilver" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#334155" />
                            <stop offset="35%" stopColor="#fffbeb" />
                            <stop offset="70%" stopColor="#94a3b8" />
                            <stop offset="100%" stopColor="#1e293b" />
                          </linearGradient>
                          <linearGradient id="centerBlueSilkStrand" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#dbeafe" />
                            <stop offset="28%" stopColor="#60a5fa" />
                            <stop offset="72%" stopColor="#2563eb" />
                            <stop offset="100%" stopColor="#1e3a8a" />
                          </linearGradient>
                        </defs>
                        <line x1="27" y1="0" x2="27" y2="5" stroke="#e2e8f0" strokeWidth="1.6" />
                        <circle cx="27" cy="10" r="5" fill="url(#centerJadePearlGrad)" stroke="#e0f2fe" strokeWidth="0.9" />
                        <path
                          d="M22 16 Q27 14 32 16 L35 26 Q27 28 19 26 Z"
                          fill="url(#centerTasselCapSilver)"
                          stroke="#cbd5e1"
                          strokeWidth="0.9"
                        />
                        <path d="M21 21 H33 M23 18.5 H31" stroke="#1e293b" strokeWidth="0.9" />
                        <path d="M20 26 C19 46, 21 68, 25 86" fill="none" stroke="#1d4ed8" strokeWidth="1.6" />
                        <path d="M22 26 C21 47, 24 69, 30 88" fill="none" stroke="url(#centerBlueSilkStrand)" strokeWidth="1.8" />
                        <path d="M24 27 C24 48, 27 70, 34 89" fill="none" stroke="#93c5fd" strokeWidth="1.7" />
                        <path d="M27 27 C27 49, 31 71, 39 90" fill="none" stroke="#dbeafe" strokeWidth="1.8" />
                        <path d="M29 27 C30 48, 35 70, 44 88" fill="none" stroke="url(#centerBlueSilkStrand)" strokeWidth="1.8" />
                        <path d="M31 26 C33 47, 39 68, 48 85" fill="none" stroke="#60a5fa" strokeWidth="1.6" />
                        <path d="M33 26 C36 45, 42 65, 51 81" fill="none" stroke="#2563eb" strokeWidth="1.5" />
                      </svg>
                    </div>
                  </div>
                )}
              </div>

              {/* ================= 2. QUYỂN TRỤC THỦY MẶC HUYỀN BẠC ================= */}
              {waterSplashActive && (
                <div className="water-splash-overlay" aria-hidden="true">
                  <span className="water-splash-ring" />
                  <span className="water-splash-ring water-splash-ring--2" />
                  <span className="water-splash-ring water-splash-ring--3" />
                  {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                    <span
                      key={deg}
                      className="water-splash-droplet"
                      style={{ '--drop-angle': `${deg}deg` }}
                    />
                  ))}
                </div>
              )}

              <div
                ref={scrollFrameRef}
                id="scrollFrameContainer"
                className={`scroll-frame-container ${
                  openPercent <= 1 && !isAbsorbingIntoBagua ? 'is-closed' : ''
                } ${isAbsorbingIntoBagua ? 'is-absorbing' : ''}`}
                style={{
                  transform:
                    openPercent > 0 && openPercent < 100 && !isAbsorbingIntoBagua
                      ? `translateY(${((1 - emergeRatio) * 140).toFixed(1)}px) scale(${(
                          0.68 +
                          emergeRatio * 0.32
                        ).toFixed(3)})`
                      : undefined,
                }}
                onPointerMove={handleScrollFramePointerMove}
                onPointerLeave={handleScrollFramePointerLeave}
              >
                {isDraggingRod && (
                  <div className="scroll-drag-status-pill" role="status" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ScrollText size={14} />
                    <span>
                      {openPercent < 42
                        ? `Thả tay để thu cuộn vào Bát Quái (${Math.round(openPercent)}%)`
                        : `Đang căng quyển Thiên Thư: ${Math.round(openPercent)}%`}
                    </span>
                  </div>
                )}

                {/* Header nằm bên ngoài và phía trên trang giấy Thiên Thư (luôn hiển thị cụm nút chuyển tab Đọc Yên Lặng / Bản Podcast khi đã mở lá số) */}
                {showScrollHeaderFooter && (
                  <div
                    id="scrollHeaderBar"
                    className="scroll-external-header"
                    style={{
                      width: `${Math.min(96, paperWidthPct + activeRodWidthPct * 1.4)}%`,
                    }}
                  >
                    <div className="content-mode-switcher" role="group" aria-label="Chuyển đổi bản nội dung">
                      <button
                        type="button"
                        className={`content-mode-btn ${contentMode === 'silent' ? 'is-active' : ''}`}
                        onClick={() => {
                          setContentMode('silent');
                          if (activeChapter === 5) {
                            setActiveChapter(0);
                          }
                          stopAllNarration();
                        }}
                      >
                        <BookOpen size={13} />
                        <span>Đọc Yên Lặng</span>
                      </button>
                      <button
                        type="button"
                        className={`content-mode-btn ${contentMode === 'podcast' ? 'is-active' : ''}`}
                        onClick={() => {
                          setContentMode('podcast');
                          if (!isPodcastPlaying) {
                            playPodcastAtRatio(currentChapter.startRatio);
                          }
                        }}
                      >
                        <Mic size={13} />
                        <span>Bản Podcast</span>
                      </button>
                    </div>

                    {showChapterPillsAndFooter && (
                      <div id="chapterPillsRow" className="chapter-pills-row">
                        {(contentMode === 'silent'
                          ? SCROLL_CHAPTERS.filter((ch) => ch.id !== 5)
                          : SCROLL_CHAPTERS
                        ).map((ch) => (
                          <button
                            key={ch.id}
                            type="button"
                            className={`chapter-pill ${activeChapter === ch.id ? 'is-active' : ''}`}
                            onClick={() => goToScrollChapter(ch.id)}
                          >
                            {ch.shortTitle}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="chapter-pill"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                          title="Thu gọn hoặc mở rộng toàn bộ thẻ nội dung trong hồi"
                          onClick={toggleAllBlocksCollapse}
                        >
                          {allBlocksCollapsed ? (
                            <>
                              <Maximize2 size={12} />
                              <span>Mở Thẻ</span>
                            </>
                          ) : (
                            <>
                              <Minimize2 size={12} />
                              <span>Gọn Thẻ</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <svg
                  id="scrollInkSmokeSvg"
                  className="scroll-ink-smoke-aura"
                  viewBox="0 0 1200 680"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="smokeRibbonLeft" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={isDark ? '#bae6fd' : '#fde68a'} stopOpacity="0.45" />
                      <stop offset="50%" stopColor={isDark ? '#94a3b8' : '#f59e0b'} stopOpacity="0.22" />
                      <stop offset="100%" stopColor={isDark ? '#e2e8f0' : '#fffbeb'} stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="smokeRibbonRight" x1="1" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={isDark ? '#bae6fd' : '#fde68a'} stopOpacity="0.45" />
                      <stop offset="50%" stopColor={isDark ? '#94a3b8' : '#f59e0b'} stopOpacity="0.22" />
                      <stop offset="100%" stopColor={isDark ? '#e2e8f0' : '#fffbeb'} stopOpacity="0" />
                    </linearGradient>
                    <filter id="inkSmokeBlur" x="-15%" y="-15%" width="130%" height="130%">
                      <feGaussianBlur stdDeviation="7" />
                    </filter>
                  </defs>
                  <g filter="url(#inkSmokeBlur)">
                    <path
                      d="M90 120 C15 155, 8 235, 68 275 C15 310, 10 395, 85 435 C30 475, 45 545, 130 560 C85 510, 82 440, 120 390 C72 345, 78 270, 118 220 C82 180, 86 145, 90 120 Z"
                      fill="url(#smokeRibbonLeft)"
                    />
                    <path
                      d="M72 175 C28 210, 32 290, 84 335 C38 380, 44 455, 104 495"
                      fill="none"
                      stroke={isDark ? '#e2e8f0' : '#fbbf24'}
                      strokeWidth="5"
                      strokeOpacity="0.32"
                      strokeLinecap="round"
                    />
                    <path
                      d="M1110 120 C1185 155, 1192 235, 1132 275 C1185 310, 1190 395, 1115 435 C1170 475, 1155 545, 1070 560 C1115 510, 1118 440, 1080 390 C1128 345, 1122 270, 1082 220 C1118 180, 1114 145, 1110 120 Z"
                      fill="url(#smokeRibbonRight)"
                    />
                    <path
                      d="M1128 175 C1172 210, 1168 290, 1116 335 C1162 380, 1156 455, 1096 495"
                      fill="none"
                      stroke={isDark ? '#e2e8f0' : '#fbbf24'}
                      strokeWidth="5"
                      strokeOpacity="0.32"
                      strokeLinecap="round"
                    />
                    <path
                      d="M120 565 C280 615, 440 545, 600 585 C760 620, 920 550, 1080 570 C940 618, 760 638, 600 605 C430 572, 260 625, 120 565 Z"
                      fill="url(#smokeRibbonLeft)"
                    />
                  </g>
                </svg>

                <div
                  id="scrollParchment"
                  className="scroll-parchment"
                  style={{
                    width: `${paperWidthPct}%`,
                    opacity: Math.min(1, openPercent / 22),
                  }}
                  onClick={handleParchmentClick}
                  onTouchStart={handleParchmentTouchStart}
                  onTouchEnd={handleParchmentTouchEnd}
                >
                  <div className="scroll-reading-progress-track" aria-hidden="true">
                    <div
                      className="scroll-reading-progress-bar"
                      style={{ width: `${readingProgress}%` }}
                    />
                  </div>
                  <div className="scroll-cursor-spotlight" aria-hidden="true" />
                  {paperRipples.map((r) => (
                    <span
                      key={r.id}
                      className="scroll-touch-ripple"
                      style={{ left: r.x, top: r.y }}
                      aria-hidden="true"
                    />
                  ))}
                  <div className="scroll-roll-fold-shadow" aria-hidden="true" />
                  {pageTurnEffect && (
                    <div
                      key={`sweep-${pageTurnEffect.id}`}
                      className={`scroll-page-sweep-overlay ${
                        pageTurnEffect.dir === 'next' ? 'is-ltr' : 'is-rtl'
                      }`}
                      aria-hidden="true"
                    />
                  )}

                  <svg
                    className="scroll-cloud-frame-svg"
                    viewBox="0 0 1000 560"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <rect
                      x="14"
                      y="8"
                      width="972"
                      height="544"
                      fill="none"
                      stroke="var(--scroll-cloud-stroke)"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="20"
                      y="13"
                      width="960"
                      height="534"
                      fill="none"
                      stroke="var(--scroll-cloud-stroke)"
                      strokeWidth="0.8"
                      strokeDasharray="10 4"
                    />
                    <path d="M14 34 H36 V18 H26 V26 H31" fill="none" stroke="var(--scroll-cloud-stroke)" strokeWidth="1.3" />
                    <path d="M986 34 H964 V18 H974 V26 H969" fill="none" stroke="var(--scroll-cloud-stroke)" strokeWidth="1.3" />
                    <path d="M14 526 H36 V542 H26 V534 H31" fill="none" stroke="var(--scroll-cloud-stroke)" strokeWidth="1.3" />
                    <path d="M986 526 H964 V542 H974 V534 H969" fill="none" stroke="var(--scroll-cloud-stroke)" strokeWidth="1.3" />
                  </svg>

                  <svg
                    id="scrollWatermarkSvg"
                    className="scroll-bagua-watermark"
                    viewBox="0 0 200 200"
                    aria-hidden="true"
                  >
                    {watermarkSvgContent}
                  </svg>

                  <div className="scroll-calligraphy-plaque left" aria-hidden="true">
                    <span>道</span>
                    <span>法</span>
                    <span>自</span>
                    <span>然</span>
                    <span className="scroll-red-seal">印</span>
                  </div>
                  <div className="scroll-calligraphy-plaque right" aria-hidden="true">
                    <span>天</span>
                    <span>人</span>
                    <span>合</span>
                    <span>一</span>
                    <span className="scroll-red-seal">壽</span>
                  </div>

                  <div className="scroll-inner-frame">
                    {isScrollOpen && isScrollConfirmed && isPodcastPlaying && currentPodcastSubtitle && (
                      <div className="podcast-live-caption-bar" role="status" aria-live="polite">
                        <span className="speaking-pointer-hand" aria-hidden="true">
                          <Pointer size={14} />
                        </span>
                        <span className="speaking-wave-bars" aria-hidden="true">
                          <i /><i /><i />
                        </span>
                        <span style={{ fontWeight: 700, color: 'var(--scroll-title)', whiteSpace: 'nowrap' }}>
                          Lời bình:
                        </span>
                        <span style={{ flex: 1, minWidth: 0 }}>{currentPodcastSubtitle}</span>
                      </div>
                    )}
                    <div
                      ref={scrollBodyRef}
                      id="scrollBodyViewport"
                      className={`scroll-body-viewport ${!isScrollOpen ? 'hidden' : ''} ${
                        !isScrollConfirmed ? 'is-confirm-only' : ''
                      }`}
                      onScroll={handleBodyScroll}
                    >
                      <div
                        key={`chapter-track-${activeChapter}-${pageTurnEffect ? pageTurnEffect.id : 'idle'}`}
                        className={`scroll-page-content-track ${
                          pageTurnEffect
                            ? pageTurnEffect.dir === 'next'
                              ? 'is-gliding-ltr'
                              : 'is-gliding-rtl'
                            : ''
                        }`}
                      >
                        {renderChapterBody()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer chứa nghe luận giải nằm bên ngoài và phía dưới trang giấy Thiên Thư */}
                {showChapterPillsAndFooter && (
                  <div
                    id="scrollFooterBar"
                    className="scroll-external-footer"
                    style={{
                      width: `${Math.min(96, paperWidthPct + activeRodWidthPct * 1.4)}%`,
                    }}
                  >
                    {!isSilentReadingMode && (
                      <div
                        id="footerStatusPill"
                        className="footer-status-pill"
                        title="Bấm để phát ngay hoặc tạm dừng thuyết minh"
                        onClick={() => {
                          if (countdownSec !== null) {
                            setContentMode('podcast');
                            playPodcastAtRatio(null);
                          } else if (isPodcastPlaying) {
                            stopAllNarration();
                          } else {
                            setContentMode('podcast');
                            playPodcastAtRatio(null);
                          }
                        }}
                      >
                        {countdownSec !== null ? (
                          <>
                            <Hourglass size={14} />
                            <span>Luận giải sau {countdownSec}s... (Bấm phát ngay)</span>
                          </>
                        ) : isPodcastPlaying ? (
                          <>
                            <Volume2 size={14} />
                            <span>
                              Đang luận giải ({formatTime(podcastTime)} / {formatTime(podcastDuration)})
                            </span>
                          </>
                        ) : (
                          <>
                            <Play size={14} />
                            <span>Nghe luận giải lá số</span>
                          </>
                        )}
                      </div>
                    )}

                    <div className="footer-controls">
                      {contentMode !== 'silent' && (
                        <button
                          id="footerCompatBtn"
                          type="button"
                          className="footer-btn"
                          style={{ borderColor: 'var(--scroll-accent)', color: 'var(--scroll-title)' }}
                          onClick={() => goToScrollChapter(5)}
                        >
                          <Compass size={13} />
                          <span>Tra Cứu Hợp Tuổi</span>
                        </button>
                      )}
                      {!isSilentReadingMode && (
                        <button
                          id="footerAutoSyncBtn"
                          type="button"
                          className="footer-btn"
                          onClick={() => setAutoSyncScroll((prev) => !prev)}
                        >
                          <RefreshCw size={13} />
                          <span>{autoSyncScroll ? 'Tự Cuộn: Bật' : 'Tự Cuộn: Tắt'}</span>
                        </button>
                      )}
                      <button
                        id="footerPrevBtn"
                        type="button"
                        className="footer-btn"
                        onClick={() => turnScrollChapter(-1)}
                      >
                        <ChevronLeft size={14} />
                        <span>Hồi Trước</span>
                      </button>
                      <button
                        id="footerNextBtn"
                        type="button"
                        className="footer-btn"
                        onClick={() => turnScrollChapter(1)}
                      >
                        <span>Hồi Tiếp</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                )}

                {/* Trục cuộn trái */}
                <div
                  ref={leftRodRef}
                  id="leftScrollRod"
                  className={`scroll-rod left ${openPercent <= 1 ? 'hidden' : ''} ${
                    isDraggingRod === 'left' ? 'is-dragging' : ''
                  } ${
                    pageTurnEffect
                      ? pageTurnEffect.dir === 'next'
                        ? 'is-rolling-ltr'
                        : 'is-rolling-rtl'
                      : ''
                  }`}
                  style={{
                    left: `${leftRollerLeftPct}%`,
                    width: `${activeRodWidthPct}%`,
                    backgroundPosition:
                      isDraggingRod === 'left'
                        ? `center, center, ${(openPercent * 1.6).toFixed(1)}px center`
                        : undefined,
                  }}
                  title="Bấm vào trục trái để lùi trang (hoặc kéo để mở/cuộn)"
                  onPointerDown={(e) => startRodPointer(e, 'left')}
                >
                  <span className="scroll-rod-cap top" />
                  <div className="scroll-rod-spin-sheen" aria-hidden="true" />
                  <span className="scroll-rod-nav-hint" aria-hidden="true">
                    <ChevronLeft size={13} />
                  </span>
                  <span className="scroll-rod-cap bottom" />
                  <ScrollRodPendant side="left" />
                </div>

                {/* Trục cuộn phải */}
                <div
                  ref={rightRodRef}
                  id="rightScrollRod"
                  className={`scroll-rod right ${
                    openPercent <= 1 && !isAbsorbingIntoBagua ? 'hidden' : ''
                  } ${isDraggingRod === 'right' ? 'is-dragging' : ''} ${
                    pageTurnEffect
                      ? pageTurnEffect.dir === 'next'
                        ? 'is-rolling-rtl'
                        : 'is-rolling-ltr'
                      : ''
                  }`}
                  style={{
                    left: `${rightRollerLeftPct}%`,
                    width: `${activeRodWidthPct}%`,
                    backgroundPosition:
                      isDraggingRod === 'right'
                        ? `center, center, ${(-openPercent * 1.6).toFixed(1)}px center`
                        : undefined,
                  }}
                  title="Bấm vào trục phải để qua trang (hoặc kéo để mở/cuộn)"
                  onPointerDown={(e) => startRodPointer(e, 'right')}
                >
                  <span className="scroll-rod-cap top" />
                  <div className="scroll-rod-spin-sheen" aria-hidden="true" />
                  <span className="scroll-rod-nav-hint" aria-hidden="true">
                    <ChevronRight size={13} />
                  </span>

                  {/* Dây bện 5 vòng ôm trục + Khánh chữ Thọ + Hạt châu + Tua rua lụa ngay nút Cuộn Lại */}
                  <div className={`right-roller-cord-wrap ${!isScrollOpen ? 'hidden' : ''}`}>
                    <button
                      id="closeScrollCordBtn"
                      type="button"
                      className="right-roller-cord-btn"
                      title="Bấm vào dây cột để cuộn lại và thu vào vòng Bát Quái"
                      aria-label="Cuộn lại"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        closeScrollByCord();
                      }}
                    >
                      <svg className="cord-braid-svg" viewBox="0 0 88 68" aria-hidden="true">
                        <defs>
                          <linearGradient id="braidRopeDark" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#050914" />
                            <stop offset="28%" stopColor="#1e3a5f" />
                            <stop offset="50%" stopColor="#60a5fa" />
                            <stop offset="74%" stopColor="#172554" />
                            <stop offset="100%" stopColor="#030712" />
                          </linearGradient>
                          <linearGradient id="silverMedallionGrad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="45%" stopColor="#cbd5e1" />
                            <stop offset="100%" stopColor="#475569" />
                          </linearGradient>
                          <pattern id="ropeTwistPattern" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
                            <rect width="8" height="8" fill="#0f172a" />
                            <path d="M0 2 Q4 0 8 2 M0 6 Q4 4 8 6" stroke="#93c5fd" strokeWidth="1.35" fill="none" opacity="0.82" />
                            <path d="M0 4 Q4 6 8 4" stroke="#020617" strokeWidth="1.5" fill="none" />
                          </pattern>
                        </defs>

                        {/* 5 vòng dây thừng bện quấn quanh thân trục */}
                        {[10, 20, 30, 40, 50].map((yPos, idx) => (
                          <g key={yPos}>
                            <rect
                              x="4"
                              y={yPos}
                              width="80"
                              height="9"
                              rx="4.5"
                              fill="url(#braidRopeDark)"
                              stroke="#020617"
                              strokeWidth="1"
                            />
                            <rect
                              x="5"
                              y={yPos + 0.6}
                              width="78"
                              height="7.8"
                              rx="4"
                              fill="url(#ropeTwistPattern)"
                              opacity={idx === 2 ? 0.92 : 0.82}
                            />
                          </g>
                        ))}

                        {/* Khánh tròn chạm họa tiết chữ Thọ đối xứng ở chính giữa dây cột */}
                        <circle
                          cx="44"
                          cy="34"
                          r="17.5"
                          fill="#0b1120"
                          stroke="url(#silverMedallionGrad)"
                          strokeWidth="2.8"
                        />
                        <circle
                          cx="44"
                          cy="34"
                          r="13.2"
                          fill="none"
                          stroke="#94a3b8"
                          strokeWidth="1.1"
                        />
                        {/* Họa tiết chữ Thọ chạm nổi */}
                        <path
                          d="M44 21 V47 M31 34 H57 M36 26 H41 V31 H36 M52 26 H47 V31 H52 M36 42 H41 V37 H36 M52 42 H47 V37 H52"
                          fill="none"
                          stroke="url(#silverMedallionGrad)"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                        />
                        {/* Khoen nối dưới khánh */}
                        <circle cx="44" cy="54" r="3" fill="none" stroke="#e2e8f0" strokeWidth="1.6" />
                      </svg>

                      <span className="right-roller-cord-label">Cuộn Lại</span>
                    </button>

                    {/* Hạt châu xanh ngọc, chụp chuông chạm khắc & chùm tua rua lụa rủ mềm mại */}
                    <svg className="cord-hanging-tassel" width="54" height="92" viewBox="0 0 54 92" aria-hidden="true">
                      <defs>
                        <radialGradient id="jadePearlGrad" cx="35%" cy="30%" r="70%">
                          <stop offset="0%" stopColor="#ffffff" />
                          <stop offset="35%" stopColor="#bae6fd" />
                          <stop offset="75%" stopColor="#3b82f6" />
                          <stop offset="100%" stopColor="#1e3a8a" />
                        </radialGradient>
                        <linearGradient id="tasselCapSilver" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#334155" />
                          <stop offset="35%" stopColor="#fffbeb" />
                          <stop offset="70%" stopColor="#94a3b8" />
                          <stop offset="100%" stopColor="#1e293b" />
                        </linearGradient>
                        <linearGradient id="blueSilkStrand" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#dbeafe" />
                          <stop offset="28%" stopColor="#60a5fa" />
                          <stop offset="72%" stopColor="#2563eb" />
                          <stop offset="100%" stopColor="#1e3a8a" />
                        </linearGradient>
                      </defs>

                      {/* Khoen nối & Hạt châu xanh ngọc */}
                      <line x1="27" y1="0" x2="27" y2="5" stroke="#e2e8f0" strokeWidth="1.6" />
                      <circle cx="27" cy="10" r="5" fill="url(#jadePearlGrad)" stroke="#e0f2fe" strokeWidth="0.9" />

                      {/* Chụp chuông chạm khắc giữ chùm tua rua */}
                      <path
                        d="M22 16 Q27 14 32 16 L35 26 Q27 28 19 26 Z"
                        fill="url(#tasselCapSilver)"
                        stroke="#cbd5e1"
                        strokeWidth="0.9"
                      />
                      <path d="M21 21 H33 M23 18.5 H31" stroke="#1e293b" strokeWidth="0.9" />

                      {/* Chùm sợi lụa mềm mại uốn lượn */}
                      <path d="M20 26 C19 46, 21 68, 25 86" fill="none" stroke="#1d4ed8" strokeWidth="1.6" />
                      <path d="M22 26 C21 47, 24 69, 30 88" fill="none" stroke="url(#blueSilkStrand)" strokeWidth="1.8" />
                      <path d="M24 27 C24 48, 27 70, 34 89" fill="none" stroke="#93c5fd" strokeWidth="1.7" />
                      <path d="M27 27 C27 49, 31 71, 39 90" fill="none" stroke="#dbeafe" strokeWidth="1.8" />
                      <path d="M29 27 C30 48, 35 70, 44 88" fill="none" stroke="url(#blueSilkStrand)" strokeWidth="1.8" />
                      <path d="M31 26 C33 47, 39 68, 48 85" fill="none" stroke="#60a5fa" strokeWidth="1.6" />
                      <path d="M33 26 C36 45, 42 65, 51 81" fill="none" stroke="#2563eb" strokeWidth="1.5" />
                    </svg>
                  </div>

                  <span className="scroll-rod-cap bottom" />
                  <ScrollRodPendant side="right" />
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default HoroscopeScrollExperience;
