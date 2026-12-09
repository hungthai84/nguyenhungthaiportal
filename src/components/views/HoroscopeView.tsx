'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BentoCard } from '@/components/ui/BentoCard';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { AudioHeadphoneNoticeModal } from '@/components/ui/AudioHeadphoneNoticeModal';
import {
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  normalizePlayableMp4Src,
  resetVideoElement,
  restartBgVideoLoop,
  tryRecoverMp4VideoError,
} from '@/utils/videoPlayback';

export interface HoroscopeViewProps {
  currentTheme?: string;
}

/* ============================================================================
 * DỮ LIỆU BẢN ĐỒ TỬ VI & PHONG THỦY SỰ NGHIỆP – NGUYỄN HÙNG THÁI (GIÁP TÝ 1984)
 * ============================================================================ */
const PODCAST_MP3_URL =
  'https://cdn.scena.ai/project/9626/b40b848d5a2ad108760073e8c64bd80f963850ab7e79c19af228c82a83f6419d.mp3';

const BAGUA_CORE_VIDEO_URL =
  'https://cdn.scena.ai/project/10223/50fa79ad5c25c7dec42334262fa1ddf347fc3ac37045824740e75234fd4c724b.mp4';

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

const LEADERSHIP_QUOTES = [
  '1. “Tư duy chiến lược, dẫn dắt bằng dữ liệu, thấu cảm bằng trái tim — lấy chân lý làm gốc, hành động làm đường, kết quả làm thước đo.”',
  '2. “Mệnh Kim rèn chuẩn mực, dữ liệu soi đường quyết định, sự thấu cảm giữ trọn niềm tin ở từng điểm chạm dịch vụ.”',
  '3. “Điều hành vững vàng đặt chân lý và số liệu minh bạch làm gốc, lấy thực thi kỷ luật làm đòn bẩy bứt phá.”',
  '4. “Hành động nhất quán mỗi ngày biến chiến lược thành hiệu quả thực chất; trải nghiệm hài lòng của khách hàng là thước đo giá trị.”',
  '5. “Quản trị sắc bén bằng dữ liệu thực chứng, kết nối con người bằng lắng nghe đa chiều và trách nhiệm rõ ràng.”',
  '6. “Chân lý giữ vững bản lĩnh, hành động tạo đà chuyển hóa, kết quả bền vững khẳng định năng lực vận hành.”',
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
    analysis:
      'Chủ về trí phân tích, sự điềm đạm và chữ tín; giúp giữ nhịp điều hành ổn định và đánh giá vấn đề khách quan.',
    focus: 'Tư duy phân tích & điềm tĩnh; Trọng chữ tín & nguyên tắc.',
  },
  {
    name: '2. Cung Quan Lộc (Thìn) — Trọng Tâm Sự Nghiệp',
    stars: '★ Thái Âm · ★ Văn Xương · ★ Thiên Khôi',
    analysis:
      'Vượng khi vận hành hệ thống quy mô, chuẩn hóa dịch vụ và ứng dụng công nghệ để nâng cao năng lực tổ chức.',
    focus: 'Vận hành dịch vụ & quy trình; Chuyển đổi số CRM & AI.',
  },
  {
    name: '3. Cung Tài Bạch (Thân) — Hiệu Quả Nguồn Lực',
    stars: '★ Thiên Đồng · ★ Lộc Tồn · ★ Hóa Lộc',
    analysis:
      'Tài lộc gắn với kỷ luật ngân sách và tối ưu chi phí vận hành, tạo giá trị thặng dư thực chất thay vì chạy theo rủi ro ngắn hạn.',
    focus: 'Tối ưu chi phí phục vụ; Quản trị ngân sách minh bạch.',
  },
  {
    name: '4. Cung Thiên Di (Ngọ) — Thích Ứng & Đối Ngoại',
    stars: '★ Thất Sát · ★ Thiên Mã · ★ Quý Nhân',
    analysis:
      'Dễ hòa nhập môi trường đa chức năng, làm việc với đối tác/công nghệ mới và chuyển hóa áp lực thị trường thành cơ hội.',
    focus: 'Thích ứng nhanh mô hình mới; Kết nối đối tác & đa kênh.',
  },
  {
    name: '5. Cung Nô Bộc (Tỵ) — Đội Ngũ & Cộng Sự',
    stars: '★ Tả Phù · ★ Hữu Bật · ★ Thiên Đức',
    analysis:
      'Phát huy sức mạnh tập thể khi có cơ chế phân quyền rõ, huấn luyện thực chiến và nuôi dưỡng nhân sự kế thừa.',
    focus: 'Huấn luyện & trao quyền; Xây dựng đội ngũ kế thừa.',
  },
  {
    name: '6. Cung Phúc Đức (Dần) — Nền Tảng Đạo Nghề',
    stars: '★ Thiên Phúc · ★ Thiên Quan · ★ Long Trì',
    analysis:
      'Giữ vững chuẩn mực đạo đức nghề nghiệp và sự công bằng nội bộ, giúp tập thể bền bỉ qua các giai đoạn chuyển tiếp.',
    focus: 'Minh bạch & công bằng; Bền bỉ qua giai đoạn chuyển giao.',
  },
];

const SIX_ACTION_PRINCIPLES = [
  {
    title: '1. Tư Duy Bằng Chiến Lược',
    desc: 'Định hình bài toán dài hạn và cấu trúc vận hành trước khi mở rộng quy mô thực thi.',
  },
  {
    title: '2. Dẫn Dắt Bằng Dữ Liệu',
    desc: 'Chốt phương án và đánh giá hiệu quả dựa trên số liệu thực chứng, hạn chế cảm tính.',
  },
  {
    title: '3. Thấu Cảm Bằng Trái Tim',
    desc: 'Hiểu áp lực thực tế của khách hàng và tuyến đầu để thiết kế giải pháp khả thi, nhân văn.',
  },
  {
    title: '4. Lấy Chân Lý Làm Gốc',
    desc: 'Báo cáo trung thực, đối diện đúng vấn đề và giữ chuẩn mực nghề nghiệp nhất quán.',
  },
  {
    title: '5. Lấy Hành Động Làm Đường',
    desc: 'Triển khai từng bước rõ ràng, kiểm thử và cải tiến liên tục thay vì trì hoãn vì hoàn hảo.',
  },
  {
    title: '6. Lấy Kết Quả Làm Thước Đo',
    desc: 'Đo bằng chất lượng dịch vụ, hiệu quả chi phí vận hành và năng lực tự chủ của đội ngũ.',
  },
];

const FIVE_ELEMENTS_SKILLS = [
  {
    element: '金 Kim',
    palace: 'Cung Quan Lộc',
    title: 'Chuẩn Hóa & Kỷ Luật',
    desc: 'Thiết lập khung quy trình, phân quyền rõ ràng và kiểm soát chất lượng đồng nhất.',
    apps: 'SOP, SLA, QA & chuẩn hóa vận hành',
    core: 'Kỷ luật & chính xác',
    accent: '#f0c674',
  },
  {
    element: '水 Thủy',
    palace: 'Cung Thiên Di',
    title: 'Công Nghệ & Dòng Chảy',
    desc: 'Tự động hóa điểm chạm, kết nối dữ liệu đa kênh và rút ngắn thời gian xử lý.',
    apps: 'CRM, AI hỗ trợ, Omnichannel & BI',
    core: 'Nhanh nhạy & tinh gọn',
    accent: '#6be8f5',
  },
  {
    element: '木 Mộc',
    palace: 'Cung Nô Bộc',
    title: 'Con Người & Kế Thừa',
    desc: 'Đào tạo thực chiến, coaching đúng điểm nghẽn và phát triển năng lực tự chủ cho nhân sự.',
    apps: 'Coaching, onboarding & lộ trình nghề',
    core: 'Thấu cảm & phát triển',
    accent: '#7ce39c',
  },
  {
    element: '火 Hỏa',
    palace: 'Cung Mệnh',
    title: 'Trải Nghiệm & Xử Lý',
    desc: 'Tăng tốc phản hồi các tình huống nóng, giải quyết dứt điểm ngay lần chạm đầu tiên.',
    apps: 'Xử lý điểm nóng, FCR & trải nghiệm CX',
    core: 'Quyết đoán & tận tâm',
    accent: '#ff8a7a',
  },
  {
    element: '土 Thổ',
    palace: 'Tài Bạch • Phúc Đức',
    title: 'Chi Phí & Nền Tảng',
    desc: 'Cân đối ngân sách, kiểm soát rủi ro vận hành và duy trì tính liên tục của hệ thống.',
    apps: 'Tối ưu chi phí, quản trị rủi ro & BCP',
    core: 'Ổn định & bền vững',
    accent: '#e5c17b',
  },
  {
    element: '合 Hợp Nhất',
    palace: 'Ngũ Hành Vận Hành',
    title: 'Vận Hành Cân Bằng',
    desc: 'Kim giữ chuẩn mực, Thủy tăng tốc độ, Mộc nuôi con người, Hỏa giữ nhịp trải nghiệm, Thổ bảo toàn nền tảng.',
    apps: 'Đồng bộ quy trình – công nghệ – con người',
    core: 'Hiệu quả toàn diện',
    accent: '#a8fbff',
  },
];

const ZODIAC_HIGH_COMPATIBILITY = [
  {
    name: 'Tuổi Sửu (Lục Hợp · Trụ cột vận hành)',
    role: 'Đối tác chiến lược - Thực thi',
    strength:
      'Giáp Tý định hướng và thiết kế mô hình; Sửu đảm bảo tuân thủ, bám sát deadline và giữ vững vận hành.',
    note: 'Sửu ưa quy trình ổn định, cần thời gian thích nghi khi đổi mới công nghệ nhanh.',
    advice:
      'Phân vai rõ ràng: một bên mở đường đổi mới, một bên giữ nhịp và bảo vệ chất lượng chuẩn mực.',
  },
  {
    name: 'Tuổi Thìn (Tam Hợp · Kiến tạo tầm nhìn)',
    role: 'Mở rộng quy mô & Dẫn dắt',
    strength:
      'Thìn định hướng thị trường và tạo động lực; Tý thiết lập bộ máy quy trình và công nghệ vận hành chuẩn xác.',
    note: 'Cần kiểm soát chi tiết nguồn lực tài chính để tránh mở rộng quá đà.',
    advice:
      'Cùng xây dựng Roadmap dài hạn, tổ chức review định kỳ để kiểm soát ngân sách và tiến độ.',
  },
  {
    name: 'Tuổi Thân (Tam Hợp · Đổi mới & Trí tuệ)',
    role: 'Công nghệ & Giải pháp thông minh',
    strength:
      'Sự sáng tạo linh hoạt của Thân kết hợp với tư duy bài bản của Tý giúp biến ý tưởng công nghệ (CRM, AI) thành hệ thống vận hành thực tế.',
    note: 'Thân thích sự mới mẻ, đôi khi giảm hứng thú với các công việc duy trì lặp đi lặp lại.',
    advice:
      'Giao Thân phụ trách dự án đổi mới, cải tiến mô hình; Tý hỗ trợ chuẩn hóa quy trình chuyển giao.',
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
    resonance:
      'Dễ chuyển hóa yêu cầu vận hành thành bài toán hệ thống, luồng dữ liệu và tiêu chí nghiệm thu rõ ràng cho đội kỹ thuật.',
    strength:
      'Tăng tốc tự động hóa quy trình, giảm thao tác thủ công và nâng độ tin cậy hệ thống.',
    balance:
      'Làm rõ tiêu chí đầu vào/đầu ra và phạm vi thay đổi để tránh phát sinh chỉnh sửa giữa chừng.',
    kpis: 'Uptime hệ thống, Tỷ lệ tự động hóa, Thời gian xử lý sự cố.',
  },
  {
    name: '2. Vận Hành & Đảm Bảo Chất Lượng (Operations / QA)',
    score: 94,
    badge: 'Hỗ Trợ Cao · Thổ Sinh Kim',
    element: 'Hành Thổ & Kim · Quy chuẩn & Ổn định (土 / 金)',
    resonance:
      'Phối hợp nhịp nhàng trong chuẩn hóa SOP, đánh giá chất lượng theo dữ liệu và cải tiến quy trình theo chu kỳ.',
    strength:
      'Quy trình chặt chẽ, dễ đo lường hiệu suất và kiểm soát chi phí vận hành hiệu quả.',
    balance:
      'Tránh cứng nhắc theo thủ tục khi gặp ngoại lệ thực tế đòi hỏi xử lý linh hoạt.',
    kpis: 'Điểm chuẩn QA, Tỷ lệ tuân thủ SLA, Chi phí trên mỗi lượt phục vụ.',
  },
  {
    name: '3. Chăm Sóc Khách Hàng & Trải Nghiệm (CSKH & CX)',
    score: 92,
    badge: 'Hỗ Trợ Cao · Dễ Đồng Thuận',
    element: 'Hành Mộc & Thủy · Thấu cảm & Kết nối (木 / 水)',
    resonance:
      'Phù hợp để chuẩn hóa quy trình xử lý đa kênh, trao quyền giải quyết nhanh tại tuyến đầu và giảm tải áp lực ca trực.',
    strength:
      'Dễ đồng bộ chuẩn phục vụ, giữ nhịp gắn kết đội ngũ và nâng mức độ hài lòng khách hàng.',
    balance:
      'Kiểm soát quá tải cảm xúc ở các ca khiếu nại kéo dài và phân ca nghỉ hợp lý.',
    kpis: 'CSAT / NPS, FCR (Xử lý lần đầu), Tỷ lệ giữ chân nhân sự.',
  },
  {
    name: '4. Kinh Doanh & Phát Triển (Sales & BizDev)',
    score: 88,
    badge: 'Bổ Trợ Tốt · Cần Đồng Bộ Cam Kết',
    element: 'Hành Hỏa & Kim · Mục tiêu & Tốc độ (火 / 金)',
    resonance:
      'Giữ sự cân bằng giữa tốc độ chốt mở rộng và năng lực đáp ứng thực tế của vận hành để bảo vệ uy tín dài hạn.',
    strength:
      'Tăng khả năng giữ chân khách hàng sau bán và tạo hiệu ứng giới thiệu từ trải nghiệm tốt.',
    balance:
      'Dễ lệch kỳ vọng nếu cam kết chào bán vượt năng lực hoặc quy trình tiếp nhận chưa đồng bộ.',
    kpis: 'Tỷ lệ duy trì khách hàng, Tỷ lệ gia hạn / tái sử dụng, Đúng cam kết bàn giao.',
  },
];

const SCROLL_CHAPTERS = [
  {
    id: 0,
    shortTitle: 'I. Bản Mệnh',
    title: '1. Hồ Sơ Bản Mệnh Nguyễn Hùng Thái',
    subtitle: 'Giáp Tý 1984 · Hải Trung Kim · Đoài Kim',
    startRatio: 0.0,
    endRatio: 0.18,
  },
  {
    id: 1,
    shortTitle: 'II. Quản Trị',
    title: '2. Phong Cách Quản Trị (4 Trụ Cột)',
    subtitle: 'Tam Hợp Thân - Tý - Thìn · Kim Tứ Cục',
    startRatio: 0.18,
    endRatio: 0.35,
  },
  {
    id: 2,
    shortTitle: 'III. 6 Cung',
    title: '3. Chân Dung Công Việc & Triết Lý Lãnh Đạo',
    subtitle: '6 Cung Cốt Lõi & 6 Kim Chỉ Nam Điều Hành',
    startRatio: 0.35,
    endRatio: 0.52,
  },
  {
    id: 3,
    shortTitle: 'IV. Ngũ Hành',
    title: '4. Kỹ Năng Ngũ Hành – Quản Trị Đa Chiều',
    subtitle: 'Kim · Thủy · Mộc · Hỏa · Thổ · Hợp Nhất',
    startRatio: 0.52,
    endRatio: 0.68,
  },
  {
    id: 4,
    shortTitle: 'V. Tương Hợp',
    title: '5. Ma Trận Tương Hợp Công Việc (Giáp Tý 1984)',
    subtitle: '12 Con Giáp & 4 Khối Phòng Ban Chức Năng',
    startRatio: 0.68,
    endRatio: 0.86,
  },
  {
    id: 5,
    shortTitle: 'VI. Tổng Luận',
    title: '6. Tổng Luận Lá Số Tử Vi Trong Sự Nghiệp',
    subtitle: 'Hải Trung Kim · Quan Lộc · Đòn Bẩy Công Nghệ',
    startRatio: 0.86,
    endRatio: 1.001,
  },
  {
    id: 6,
    shortTitle: 'VII. Tra Cứu',
    title: '7. Công Cụ Tra Cứu Năm Sinh Hợp Công Việc',
    subtitle: 'Đối Chiếu Trực Tiếp Với Giáp Tý 1984 (Hải Trung Kim)',
    startRatio: 1.01,
    endRatio: 1.02,
  },
];

/* ============================================================================
 * BỘ DỮ LIỆU & THUẬT TOÁN TRA CỨU TƯƠNG HỢP CÔNG VIỆC VỚI GIÁP TÝ (1984)
 * ============================================================================ */
const THIEN_CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'] as const;
const DIA_CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'] as const;
type DiaChiKey = (typeof DIA_CHI)[number];

const TWENTY_FOUR_MOUNTAINS = [
  '子', '癸', '丑', '艮', '寅', '甲', '卯', '乙', '辰', '巽', '巳', '丙',
  '午', '丁', '未', '坤', '申', '庚', '酉', '辛', '戌', '乾', '亥', '壬',
] as const;

const TWENTY_FOUR_SOLAR_TERMS = [
  'Đông Chí', 'Tiểu Hàn', 'Đại Hàn', 'Lập Xuân', 'Vũ Thủy', 'Kinh Trập',
  'Xuân Phân', 'Thanh Minh', 'Cốc Vũ', 'Lập Hạ', 'Tiểu Mãn', 'Mang Chủng',
  'Hạ Chí', 'Tiểu Thử', 'Đại Thử', 'Lập Thu', 'Xử Thử', 'Bạch Lộ',
  'Thu Phân', 'Hàn Lộ', 'Sương Giáng', 'Lập Đông', 'Tiểu Tuyết', 'Đại Tuyết',
] as const;

const BAGUA_TRIGRAM_LINES: readonly (readonly [number, number, number])[] = [
  [1, 1, 1], // Càn ☰
  [0, 1, 1], // Đoài ☱
  [1, 0, 1], // Ly ☲
  [0, 0, 1], // Chấn ☳
  [1, 1, 0], // Tốn ☴
  [0, 1, 0], // Khảm ☵
  [1, 0, 0], // Cấn ☶
  [0, 0, 0], // Khôn ☷
];

const SIXTY_FOUR_HEXAGRAMS = Array.from({ length: 64 }, (_, idx) => [
  (idx >> 0) & 1,
  (idx >> 1) & 1,
  (idx >> 2) & 1,
  (idx >> 3) & 1,
  (idx >> 4) & 1,
  (idx >> 5) & 1,
]);

const DEGREE_TICKS = Array.from({ length: 36 }, (_, idx) => idx * 10);

const LUC_THAP_NAP_AM = [
  { name: 'Hải Trung Kim', element: 'Kim' },
  { name: 'Lư Trung Hỏa', element: 'Hỏa' },
  { name: 'Đại Lâm Mộc', element: 'Mộc' },
  { name: 'Lộ Bàng Thổ', element: 'Thổ' },
  { name: 'Kiếm Phong Kim', element: 'Kim' },
  { name: 'Sơn Đầu Hỏa', element: 'Hỏa' },
  { name: 'Giản Hạ Thủy', element: 'Thủy' },
  { name: 'Thành Đầu Thổ', element: 'Thổ' },
  { name: 'Bạch Lạp Kim', element: 'Kim' },
  { name: 'Dương Liễu Mộc', element: 'Mộc' },
  { name: 'Tuyền Trung Thủy', element: 'Thủy' },
  { name: 'Ốc Thượng Thổ', element: 'Thổ' },
  { name: 'Tích Lịch Hỏa', element: 'Hỏa' },
  { name: 'Tùng Bách Mộc', element: 'Mộc' },
  { name: 'Trường Lưu Thủy', element: 'Thủy' },
  { name: 'Sa Trung Kim', element: 'Kim' },
  { name: 'Sơn Hạ Hỏa', element: 'Hỏa' },
  { name: 'Bình Địa Mộc', element: 'Mộc' },
  { name: 'Bích Thượng Thổ', element: 'Thổ' },
  { name: 'Kim Bạch Kim', element: 'Kim' },
  { name: 'Phú Đăng Hỏa', element: 'Hỏa' },
  { name: 'Thiên Hà Thủy', element: 'Thủy' },
  { name: 'Đại Trạch Thổ', element: 'Thổ' },
  { name: 'Thoa Xuyến Kim', element: 'Kim' },
  { name: 'Tang Đố Mộc', element: 'Mộc' },
  { name: 'Đại Khê Thủy', element: 'Thủy' },
  { name: 'Sa Trung Thổ', element: 'Thổ' },
  { name: 'Thiên Thượng Hỏa', element: 'Hỏa' },
  { name: 'Thạch Lựu Mộc', element: 'Mộc' },
  { name: 'Đại Hải Thủy', element: 'Thủy' },
] as const;

interface ChiWorkProfile {
  relation: string;
  scoreDelta: number;
  role: string;
  strength: string;
  advice: string;
  dept: string;
}

const CHI_WORK_PROFILES: Record<DiaChiKey, ChiWorkProfile> = {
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

function evaluateWorkCompatibility(rawYear: number | string) {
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
  if (totalScore >= 90) {
    verdict = 'Đại Cát Tương Hợp · Cộng Hưởng Rất Cao';
  } else if (totalScore >= 82) {
    verdict = 'Tương Hợp Cao · Bổ Trợ Vững Vàng';
  } else if (totalScore < 75) {
    verdict = 'Bổ Khuyết Tương Phản · Cần Rõ Quy Trình';
  }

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

export const HoroscopeView: React.FC<HoroscopeViewProps> = () => {
  const [openPercent, setOpenPercent] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [isAbsorbingIntoBagua, setIsAbsorbingIntoBagua] = useState(false);
  const [isAudioNoticeOpen, setIsAudioNoticeOpen] = useState(false);

  const [inputBirthYear, setInputBirthYear] = useState('1988');
  const compatToolRef = useRef<HTMLDivElement | null>(null);

  const [countdownSec, setCountdownSec] = useState<number | null>(null);
  const [isPodcastPlaying, setIsPodcastPlaying] = useState(false);
  const [podcastTime, setPodcastTime] = useState(0);
  const [podcastDuration, setPodcastDuration] = useState(0);
  const [autoSyncScroll, setAutoSyncScroll] = useState(true);
  const [fallbackTick, setFallbackTick] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const baguaVideoRef = useRef<HTMLVideoElement | null>(null);
  const [baguaVideoSrc, setBaguaVideoSrc] = useState<string>(() =>
    normalizePlayableMp4Src(BAGUA_CORE_VIDEO_URL)
  );
  const countdownTimerRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const fallbackIntervalRef = useRef<number | null>(null);
  const isChapterTransitioningRef = useRef(false);
  const dragStateRef = useRef<{
    side: 'left' | 'right';
    startX: number;
    startPercent: number;
    frameWidth: number;
  } | null>(null);
  const scrollFrameRef = useRef<HTMLDivElement | null>(null);

  const isScrollOpen = openPercent > 55;

  const stopAllNarration = useCallback(() => {
    if (countdownTimerRef.current) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setCountdownSec(null);

    if (fallbackIntervalRef.current) {
      window.clearInterval(fallbackIntervalRef.current);
      fallbackIntervalRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Bỏ qua nếu không hỗ trợ
      }
    }

    const audio = audioRef.current;
    if (audio) {
      audio.pause();
    }
    setIsPodcastPlaying(false);
  }, []);

  const startFallbackVietnameseSpeech = useCallback(() => {
    setIsPodcastPlaying(true);
    let tick = 0;
    setFallbackTick(0);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const summaryScript =
          'Bản đồ Tử Vi và Phong Thủy sự nghiệp của Nguyễn Hùng Thái, sinh ngày 22 tháng 6 năm 1984, giờ Quý Dậu, bản mệnh Hải Trung Kim, cung mệnh Đoài Kim, Kim Tứ Cục. Tư duy chiến lược, dẫn dắt bằng dữ liệu, thấu cảm bằng trái tim, lấy chân lý làm gốc, hành động làm đường, kết quả làm thước đo.';
        const utter = new SpeechSynthesisUtterance(summaryScript);
        utter.lang = 'vi-VN';
        utter.rate = 0.98;
        window.speechSynthesis.speak(utter);
      } catch {
        // Tiếp tục chạy nhịp đọc tự động
      }
    }

    if (fallbackIntervalRef.current) window.clearInterval(fallbackIntervalRef.current);
    fallbackIntervalRef.current = window.setInterval(() => {
      tick += 1;
      setFallbackTick(tick);
      const nextChapter = Math.floor(tick / 6) % SCROLL_CHAPTERS.length;
      setActiveChapter(nextChapter);
    }, 3200);
  }, []);

  const playPodcastAtRatio = useCallback(
    (targetRatio: number | null = null) => {
      if (countdownTimerRef.current) {
        window.clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      setCountdownSec(null);

      const audio = audioRef.current;
      if (!audio) {
        startFallbackVietnameseSpeech();
        return;
      }

      if (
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
    const audio = audioRef.current;
    if (audio) {
      audio.load();
    }

    let remaining = 3;
    setCountdownSec(3);

    countdownTimerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        setCountdownSec(remaining);
      } else {
        if (countdownTimerRef.current) {
          window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setCountdownSec(null);
        playPodcastAtRatio(null);
      }
    }, 1000);
  }, [playPodcastAtRatio, stopAllNarration]);

  const animateOpenPercent = useCallback(
    (targetPercent: number, onDone?: () => void) => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      const startVal = openPercent;
      const duration = 680;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = startVal + (targetPercent - startVal) * eased;
        setOpenPercent(current);

        if (t < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
          if (onDone) onDone();
        }
      };
      animFrameRef.current = requestAnimationFrame(step);
    },
    [openPercent]
  );

  const handleOpenScrollFromBagua = useCallback(() => {
    if (isScrollOpen) return;
    SoundEngine.playBookOpen();
    setIsAbsorbingIntoBagua(false);
    animateOpenPercent(100, () => {
      window.setTimeout(() => {
        setIsAudioNoticeOpen(true);
      }, 120);
    });
  }, [isScrollOpen, animateOpenPercent]);

  const handleConfirmOpenScrollWithAudio = useCallback(() => {
    setIsAudioNoticeOpen(false);
    startThreeSecondCountdown();
  }, [startThreeSecondCountdown]);

  const handleConfirmOpenScrollMuted = useCallback(() => {
    setIsAudioNoticeOpen(false);
    stopAllNarration();
  }, [stopAllNarration]);

  const handleCloseScrollByCord = useCallback(
    (e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      SoundEngine.playBookClose();
      stopAllNarration();
      setIsAbsorbingIntoBagua(true);
      animateOpenPercent(0, () => {
        window.setTimeout(() => {
          setIsAbsorbingIntoBagua(false);
        }, 420);
      });
    },
    [animateOpenPercent, stopAllNarration]
  );

  const handleRollerPointerDown = (e: React.PointerEvent, side: 'left' | 'right') => {
    e.stopPropagation();
    const frameRect = scrollFrameRef.current?.getBoundingClientRect();
    if (!frameRect) return;
    dragStateRef.current = {
      side,
      startX: e.clientX,
      startPercent: openPercent,
      frameWidth: frameRect.width,
    };
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag) return;
      const dx = e.clientX - drag.startX;
      const deltaPct =
        ((drag.side === 'right' ? dx : -dx) / (drag.frameWidth * 0.44)) * 100;
      const next = Math.max(0, Math.min(100, drag.startPercent + deltaPct));
      setOpenPercent(next);
    };

    const onPointerUp = () => {
      const drag = dragStateRef.current;
      if (!drag) return;
      dragStateRef.current = null;
      if (openPercent >= 42) {
        const wasClosed = drag.startPercent < 30;
        animateOpenPercent(100);
        if (wasClosed) {
          startThreeSecondCountdown();
        }
      } else {
        handleCloseScrollByCord();
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [
    animateOpenPercent,
    handleCloseScrollByCord,
    openPercent,
    startThreeSecondCountdown,
  ]);

  const handleAudioTimeUpdate = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setPodcastTime(audio.currentTime);

    if (!autoSyncScroll || audio.paused) return;
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;

    const ratio = audio.currentTime / audio.duration;
    const matched =
      SCROLL_CHAPTERS.find(
        (ch) => ratio >= ch.startRatio && ratio < ch.endRatio
      ) || SCROLL_CHAPTERS[SCROLL_CHAPTERS.length - 1];

    if (
      matched &&
      matched.id !== activeChapter &&
      !isChapterTransitioningRef.current
    ) {
      isChapterTransitioningRef.current = true;
      setActiveChapter(matched.id);
      window.setTimeout(() => {
        isChapterTransitioningRef.current = false;
      }, 450);
    }
  }, [activeChapter, autoSyncScroll]);

  const currentChapterObj =
    SCROLL_CHAPTERS[activeChapter] || SCROLL_CHAPTERS[0];

  const activeSegmentInChapter = (() => {
    if (!isScrollOpen || !isPodcastPlaying) return -1;
    if (podcastDuration > 0) {
      const ratio = Math.min(0.999, Math.max(0, podcastTime / podcastDuration));
      const span = Math.max(
        0.01,
        currentChapterObj.endRatio - currentChapterObj.startRatio
      );
      const localRatio = Math.min(
        0.999,
        Math.max(0, (ratio - currentChapterObj.startRatio) / span)
      );
      return Math.floor(localRatio * 6);
    }
    return fallbackTick % 6;
  })();

  useEffect(() => {
    if (!isScrollOpen || !isPodcastPlaying || activeSegmentInChapter < 0) return;
    const el = document.querySelector(
      `[data-podcast-seg="${activeChapter}-${activeSegmentInChapter}"]`
    );
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeChapter, activeSegmentInChapter, isPodcastPlaying, isScrollOpen]);

  const handleJumpToSegment = useCallback(
    (chapterId: number, segIdx: number) => {
      const ch = SCROLL_CHAPTERS[chapterId] || SCROLL_CHAPTERS[0];
      setActiveChapter(chapterId);
      const targetRatio =
        ch.startRatio + ((segIdx + 0.05) / 6) * (ch.endRatio - ch.startRatio);
      playPodcastAtRatio(targetRatio);
    },
    [playPodcastAtRatio]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isScrollOpen) {
          handleCloseScrollByCord();
        }
      } else if (e.key === 'ArrowRight' && isScrollOpen) {
        setActiveChapter((prev) => Math.min(SCROLL_CHAPTERS.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft' && isScrollOpen) {
        setActiveChapter((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleCloseScrollByCord, isScrollOpen]);

  const handleOpenInlineCompatTool = useCallback(() => {
    SoundEngine.playBookOpen();
    setActiveChapter(6);
    if (!isScrollOpen) {
      setIsAbsorbingIntoBagua(false);
      animateOpenPercent(100);
    }
    window.setTimeout(() => {
      if (compatToolRef.current && typeof compatToolRef.current.scrollIntoView === 'function') {
        compatToolRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
  }, [animateOpenPercent, isScrollOpen]);

  useEffect(() => {
    const vid = baguaVideoRef.current;
    if (vid) {
      enforceBgVideoAttributes(vid);
      ensureBgVideoPlaying(vid);
    }
    return () => {
      resetVideoElement(vid);
    };
  }, [baguaVideoSrc]);

  useEffect(() => {
    return () => {
      stopAllNarration();
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [stopAllNarration]);

  const parsedYearNum = parseInt(inputBirthYear, 10);
  const isValidYear =
    !Number.isNaN(parsedYearNum) && parsedYearNum >= 1940 && parsedYearNum <= 2035;
  const compatResult = evaluateWorkCompatibility(
    isValidYear ? parsedYearNum : 1988
  );

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const ratio = openPercent / 100;
  const halfSpanPct = 3.5 + ratio * 44.7;
  const leftRollerLeftPct = 50 - halfSpanPct;
  const rightRollerLeftPct = 50 + halfSpanPct;
  const paperWidthPct = Math.max(0, halfSpanPct * 2 - 1.5);
  const leftRollerWidth = 34;
  const rightRollerWidth = 34;

  const segClass = (segIdx: number) =>
    `scroll-sync-block ${
      activeSegmentInChapter === segIdx ? 'is-speaking' : ''
    }`;

  return (
    <>
      <div
        id="horoscope-page-container"
        data-element-name="Trang Tử Vi & Bát Quái"
        data-element-type="container"
        data-element-page="horoscope"
        data-element-parent="global-content-viewport"
        className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-start p-0 gap-[15px] overflow-visible no-scrollbar font-play select-none text-left rounded-none box-border"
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
            className="page-main-card floating-glass-surface floating-surface--main relative mx-auto flex h-full min-h-0 max-h-full w-[var(--home-main-card-w,min(calc(100vw_-_32px),var(--main-card-target-w,1200px)))] max-w-full shrink-0 flex-col justify-start gap-0 overflow-hidden p-0 text-left font-play"
          >
            <div className={`horoscope-cosmic-universe ${isScrollOpen ? 'is-scroll-mode' : 'is-intro-mode'}`}>
              <style>{`
                .horoscope-cosmic-universe,
                .horoscope-cosmic-universe * {
                  box-sizing: border-box;
                  font-family: var(--font-play, 'Play', sans-serif);
                }

                .horoscope-cosmic-universe {
                  --luopan-ink: var(--text-primary, #1e293b);
                  --luopan-ink-mid: color-mix(in srgb, var(--text-primary, #1e293b) 72%, transparent);
                  --luopan-ink-soft: color-mix(in srgb, var(--text-primary, #1e293b) 56%, transparent);
                  --luopan-ink-faint: color-mix(in srgb, var(--text-primary, #1e293b) 32%, transparent);
                  --luopan-hover-glow: color-mix(in srgb, var(--color-primary, #2563eb) 36%, transparent);
                  --luopan-caption-title: var(--text-heading, var(--text-primary, #0f172a));
                  --luopan-caption-sub: var(--text-secondary, var(--color-primary, #1d4ed8));
                  --luopan-caption-shadow: none;

                  /* Quyển trục đồng bộ chất liệu & chế độ Sáng/Tối */
                  --scroll-paper-bg: var(--ums-section-bg, var(--surface-secondary-bg, var(--bg-card, #ffffff)));
                  --scroll-paper-border: var(--ums-section-border, var(--border-card, rgba(15, 23, 42, 0.16)));
                  --scroll-paper-shadow: var(--ums-section-shadow, 0 20px 44px -10px rgba(15, 23, 42, 0.22));
                  --scroll-paper-backdrop: var(--ums-section-backdrop, none);
                  --scroll-block-bg: var(--ums-subcard-bg, var(--surface-tertiary-bg, var(--bg-subcard, #f8fafc)));
                  --scroll-block-border: var(--ums-subcard-border, var(--border-subcard, rgba(15, 23, 42, 0.12)));
                  --scroll-block-shadow: var(--ums-subcard-shadow, none);
                  --scroll-btn-bg: var(--ums-button-bg, var(--bg-button-secondary, rgba(15, 23, 42, 0.06)));
                  --scroll-btn-border: var(--ums-button-border, var(--border-subcard, rgba(15, 23, 42, 0.16)));
                  --scroll-btn-shadow: var(--ums-button-shadow, none);
                  --scroll-input-bg: var(--ums-input-bg, var(--bg-input, #ffffff));
                  --scroll-input-border: var(--ums-input-border, var(--border-input, rgba(15, 23, 42, 0.2)));
                  --scroll-heading: var(--text-heading, var(--text-primary, #0f172a));
                  --scroll-title: #9a5a14;
                  --scroll-meta: var(--text-link, var(--color-primary, #1d4ed8));
                  --scroll-text: var(--text-primary, #1e293b);
                  --scroll-muted: var(--text-secondary, #475569);
                  --scroll-accent: #b7791f;
                  --scroll-ornament: #b7791f;
                  --scroll-script-ink: color-mix(in srgb, var(--text-primary, #0f172a) 6%, transparent);
                  --scroll-divider: color-mix(in srgb, var(--text-primary, #0f172a) 16%, transparent);
                  --scroll-badge-bg: color-mix(in srgb, var(--color-primary, #2563eb) 10%, var(--scroll-block-bg));
                  --scroll-badge-border: color-mix(in srgb, var(--color-primary, #2563eb) 32%, var(--scroll-block-border));
                  --scroll-speaking-bg: color-mix(in srgb, #f0c674 22%, var(--scroll-block-bg));
                  --scroll-active-bg: color-mix(in srgb, var(--color-primary, #2563eb) 14%, var(--scroll-btn-bg));
                  --scroll-active-text: var(--text-heading, #0f172a);
                  --scroll-rod-bg: linear-gradient(90deg, #94a3b8 0%, #e2e8f0 22%, #ffffff 42%, #cbd5e1 68%, #f8fafc 86%, #64748b 100%);
                  --scroll-rod-cap-bg: linear-gradient(90deg, #64748b 0%, #e2e8f0 32%, #ffffff 50%, #94a3b8 78%, #475569 100%);
                  --scroll-rod-border: rgba(15, 23, 42, 0.24);
                  --scroll-rod-shadow: 0 12px 28px rgba(15, 23, 42, 0.26);

                  position: relative;
                  width: 100%;
                  flex: 1 1 0%;
                  min-height: 0;
                  border-radius: calc(var(--radius-global, var(--radius-main, 14px)) - 4px);
                  overflow-x: hidden;
                  overflow-y: auto;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  justify-content: center;
                  padding: 16px 10px 24px;
                  color: var(--text-primary, #eefcff);
                  text-align: left;
                  background: transparent;
                }

                html:is(.dark, [data-material-appearance="dark"], [data-theme-mode="dark"]) .horoscope-cosmic-universe {
                  --luopan-ink: #ffffff;
                  --luopan-ink-mid: rgba(255, 255, 255, 0.78);
                  --luopan-ink-soft: rgba(235, 248, 255, 0.68);
                  --luopan-ink-faint: rgba(255, 255, 255, 0.34);
                  --luopan-hover-glow: rgba(255, 255, 255, 0.45);
                  --luopan-caption-title: var(--text-heading, #f4f8ff);
                  --luopan-caption-sub: var(--text-secondary, #a8fbff);
                  --luopan-caption-shadow: 0 0 14px rgba(255, 255, 255, 0.45);

                  --scroll-heading: var(--text-heading, #ffffff);
                  --scroll-title: #f0c674;
                  --scroll-meta: #a8fbff;
                  --scroll-text: var(--text-primary, #eef8ff);
                  --scroll-muted: var(--text-secondary, #dceef8);
                  --scroll-accent: #f0c674;
                  --scroll-ornament: #f0c674;
                  --scroll-script-ink: rgba(168, 251, 255, 0.06);
                  --scroll-divider: rgba(255, 255, 255, 0.22);
                  --scroll-badge-bg: rgba(168, 251, 255, 0.14);
                  --scroll-badge-border: rgba(168, 251, 255, 0.35);
                  --scroll-speaking-bg: linear-gradient(90deg, rgba(240, 198, 116, 0.22) 0%, rgba(168, 251, 255, 0.14) 100%);
                  --scroll-active-bg: linear-gradient(135deg, rgba(240, 198, 116, 0.24), rgba(168, 251, 255, 0.18));
                  --scroll-active-text: #fff3cf;
                  --scroll-rod-bg: linear-gradient(90deg, #262e3a 0%, #9aa8ba 16%, #ffffff 36%, #5c6878 64%, #dce6f2 86%, #1e242e 100%);
                  --scroll-rod-cap-bg: linear-gradient(90deg, #1d232c 0%, #d4dfec 30%, #ffffff 50%, #5b6778 78%, #181d26 100%);
                  --scroll-rod-border: rgba(255, 255, 255, 0.85);
                  --scroll-rod-shadow: 0 12px 30px rgba(0, 0, 0, 0.72), 0 0 18px rgba(168, 251, 255, 0.22);
                }

                /* Trục cuộn đồng bộ sắc thái chất liệu ấm (Da bò / Gỗ óc chó) */
                html:is([data-material-id="cowhide-leather"], [data-material-id="walnut-wood"], [data-card-style="cowhide-leather"], [data-card-style="light-cowhide-leather"], [data-card-style="walnut-wood"], [data-card-style="light-walnut-wood"]) .horoscope-cosmic-universe {
                  --scroll-rod-bg: linear-gradient(90deg, #4b2d15 0%, #c69252 22%, #f8dfb4 42%, #8e5b2b 68%, #e2b87c 86%, #3d230f 100%);
                  --scroll-rod-cap-bg: linear-gradient(90deg, #3c220e 0%, #d9aa6c 30%, #fff0d0 50%, #7d4e24 78%, #2e190a 100%);
                  --scroll-rod-border: rgba(245, 222, 179, 0.65);
                }

                /* ================= HIỆU ỨNG LA BÀN THIÊN CƠ BÁT QUÁI 3D ================= */
                .horoscope-cosmic-universe .luopan-cosmos-backdrop {
                  position: absolute;
                  inset: 0;
                  border-radius: inherit;
                  pointer-events: none;
                  z-index: 0;
                  background: transparent;
                }

                .horoscope-cosmic-universe .scroll-stage {
                  position: relative;
                  z-index: 2;
                  width: 100%;
                  max-width: 1040px;
                  min-height: 0;
                  height: 100%;
                  flex: 1 1 0%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                }

                .horoscope-cosmic-universe .luopan-scene {
                  position: relative;
                  width: 100%;
                  max-width: 960px;
                  min-height: 0;
                  height: 100%;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  justify-content: center;
                  perspective: 1150px;
                  transition: opacity 0.65s ease, transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
                }
                .horoscope-cosmic-universe .luopan-scene.is-hidden {
                  opacity: 0.14;
                  transform: scale(0.86);
                  pointer-events: none;
                  position: absolute;
                }

                /* Nhịp thu phóng toàn cảnh La Kinh */
                .horoscope-cosmic-universe .luopan-camera-rig {
                  position: relative;
                  width: min(460px, 82vw, 56dvh);
                  height: min(460px, 82vw, 56dvh);
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  transform-style: preserve-3d;
                  cursor: pointer;
                  animation: horoscopeLuopanCameraZoom 20s ease-in-out infinite;
                  transition: filter 0.4s ease;
                }
                .horoscope-cosmic-universe .luopan-camera-rig:hover {
                  filter: drop-shadow(0 0 24px var(--luopan-hover-glow));
                }
                .horoscope-cosmic-universe .luopan-camera-rig.is-absorbing {
                  animation: horoscopeBaguaAbsorbPulse 0.85s ease-out;
                }

                @keyframes horoscopeLuopanCameraZoom {
                  0%, 100% {
                    transform: scale(1);
                  }
                }

                @keyframes horoscopeBaguaAbsorbPulse {
                  0% { transform: scale(0.75); filter: drop-shadow(0 0 42px #ffffff); }
                  50% { transform: scale(1.1); filter: drop-shadow(0 0 55px #a8fbff); }
                  100% { transform: scale(1); }
                }

                .horoscope-cosmic-universe .luopan-layer {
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

                .horoscope-cosmic-universe .luopan-layer--core {
                  z-index: 20;
                  transform: translateZ(48px);
                }

                /* Đĩa nền vòng xoay thứ 2 & thứ 3 dạng vành khăn khoét rỗng tâm để luôn thấy hình tròn 1 bên trong */
                .horoscope-cosmic-universe .luopan-ring-surface {
                  position: absolute;
                  top: 50%;
                  left: 50%;
                  transform: translate(-50%, -50%);
                  border-radius: 50%;
                  pointer-events: none;
                  background: var(--ums-main-bg, var(--shell-surface-bg, var(--tc-card-bg, var(--bg-card))));
                  backdrop-filter: var(--ums-main-backdrop, var(--tc-card-backdrop, none));
                  -webkit-backdrop-filter: var(--ums-main-backdrop, var(--tc-card-backdrop, none));
                  box-shadow: var(--ums-main-shadow, var(--shell-surface-shadow, var(--tc-card-shadow, none)));
                  border: none !important;
                  outline: none !important;
                }
                .horoscope-cosmic-universe .luopan-ring-surface--mid {
                  width: 78.4%;
                  height: 78.4%;
                  -webkit-mask-image: radial-gradient(circle, transparent 0%, transparent 76.5%, #000 77.5%, #000 100%);
                  mask-image: radial-gradient(circle, transparent 0%, transparent 76.5%, #000 77.5%, #000 100%);
                }
                .horoscope-cosmic-universe .luopan-ring-surface--inner {
                  width: 59.2%;
                  height: 59.2%;
                  -webkit-mask-image: radial-gradient(circle, transparent 0%, transparent 73%, #000 74%, #000 100%);
                  mask-image: radial-gradient(circle, transparent 0%, transparent 73%, #000 74%, #000 100%);
                }

                /* Vành 4, 3, 2 xoay quỹ đạo 3D mềm mại quanh tâm mà luôn giữ hình tròn 1 ở phía trước rõ nét */
                .horoscope-cosmic-universe .luopan-gyro-outer {
                  z-index: 4;
                  animation: horoscopeGyroOuterOrbit 20s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
                }
                .horoscope-cosmic-universe .luopan-gyro-mid {
                  z-index: 6;
                  animation: horoscopeGyroMidOrbit 20s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
                }
                .horoscope-cosmic-universe .luopan-gyro-inner {
                  z-index: 8;
                  animation: horoscopeGyroInnerOrbit 20s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
                }

                @keyframes horoscopeGyroOuterOrbit {
                  0%, 24% {
                    transform: translateZ(-26px) rotateX(0deg) rotateY(0deg) rotateZ(0deg);
                  }
                  38% {
                    transform: translateZ(-26px) rotateX(34deg) rotateY(-18deg) rotateZ(85deg);
                  }
                  50% {
                    transform: translateZ(-26px) rotateX(-32deg) rotateY(22deg) rotateZ(175deg);
                  }
                  62% {
                    transform: translateZ(-26px) rotateX(30deg) rotateY(20deg) rotateZ(265deg);
                  }
                  76%, 100% {
                    transform: translateZ(-26px) rotateX(0deg) rotateY(0deg) rotateZ(360deg);
                  }
                }

                @keyframes horoscopeGyroMidOrbit {
                  0%, 24% {
                    transform: translateZ(-18px) rotateX(0deg) rotateY(0deg) rotateZ(0deg);
                  }
                  38% {
                    transform: translateZ(-18px) rotateX(-30deg) rotateY(24deg) rotateZ(-95deg);
                  }
                  50% {
                    transform: translateZ(-18px) rotateX(32deg) rotateY(-20deg) rotateZ(-190deg);
                  }
                  62% {
                    transform: translateZ(-18px) rotateX(-28deg) rotateY(-22deg) rotateZ(-285deg);
                  }
                  76%, 100% {
                    transform: translateZ(-18px) rotateX(0deg) rotateY(0deg) rotateZ(-360deg);
                  }
                }

                @keyframes horoscopeGyroInnerOrbit {
                  0%, 26% {
                    transform: translateZ(-10px) rotateX(0deg) rotateY(0deg) rotateZ(0deg);
                  }
                  42% {
                    transform: translateZ(-10px) rotateX(24deg) rotateY(24deg) rotateZ(120deg);
                  }
                  56% {
                    transform: translateZ(-10px) rotateX(-24deg) rotateY(-22deg) rotateZ(240deg);
                  }
                  74%, 100% {
                    transform: translateZ(-10px) rotateX(0deg) rotateY(0deg) rotateZ(360deg);
                  }
                }

                .horoscope-cosmic-universe .spin-cw-luopan {
                  transform-origin: 250px 250px;
                  animation: horoscopeSpinCWLuopan 48s linear infinite;
                }
                .horoscope-cosmic-universe .spin-ccw-luopan {
                  transform-origin: 250px 250px;
                  animation: horoscopeSpinCCWLuopan 64s linear infinite;
                }
                .horoscope-cosmic-universe .spin-core-yinyang {
                  transform-origin: 250px 250px;
                  animation: horoscopeSpinCWLuopan 18s linear infinite;
                }
                @keyframes horoscopeSpinCWLuopan { to { transform: rotate(360deg); } }
                @keyframes horoscopeSpinCCWLuopan { to { transform: rotate(-360deg); } }

                /* Video nền động bên trong hình tròn Bát Quái */
                .horoscope-cosmic-universe .bagua-core-video-circle {
                  position: absolute;
                  width: 48.8%;
                  height: 48.8%;
                  border-radius: 50%;
                  overflow: hidden;
                  border: 1.6px solid rgba(255, 255, 255, 0.9);
                  box-shadow:
                    0 0 24px rgba(168, 251, 255, 0.45),
                    inset 0 0 18px rgba(0, 0, 0, 0.65);
                  background: #030406;
                  pointer-events: none;
                }
                .horoscope-cosmic-universe .bagua-core-video-circle video {
                  width: 100%;
                  height: 100%;
                  object-fit: cover;
                  display: block;
                  transform: scale(1.06);
                }

                .horoscope-cosmic-universe .luopan-caption-bar {
                  position: relative;
                  z-index: 4;
                  margin-top: 12px;
                  text-align: center;
                  pointer-events: none;
                }
                .horoscope-cosmic-universe .luopan-caption-title {
                  font-size: clamp(14px, 1.8vw, 18px);
                  font-weight: 700;
                  letter-spacing: 3px;
                  text-transform: uppercase;
                  color: var(--luopan-caption-title);
                  text-shadow: var(--luopan-caption-shadow);
                }
                .horoscope-cosmic-universe .luopan-caption-sub {
                  margin-top: 4px;
                  font-size: 12.5px;
                  letter-spacing: 1px;
                  color: var(--luopan-caption-sub);
                }

                /* ================= KHUNG QUYỂN TRỤC THIÊN THƯ HUYỀN NGỌC (ĐỒNG BỘ BÁT QUÁI 3D) ================= */
                .horoscope-cosmic-universe .scroll-frame-container {
                  position: relative;
                  width: 100%;
                  height: min(560px, 100%);
                  max-height: 100%;
                  min-height: 0;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.55s ease;
                }
                .horoscope-cosmic-universe .scroll-frame-container.is-closed {
                  pointer-events: none;
                  opacity: 0;
                  transform: scale(0.22);
                  position: absolute;
                }
                .horoscope-cosmic-universe .scroll-frame-container.is-absorbing {
                  pointer-events: none;
                  transform: scale(0.15) rotate(-6deg);
                  opacity: 0;
                  transition: transform 0.65s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.6s ease;
                }

                /* Chất liệu Quyển Trục đồng bộ theo Material & Theme đang chọn */
                .horoscope-cosmic-universe .scroll-parchment {
                  position: relative;
                  height: calc(100% - 46px);
                  max-height: 514px;
                  min-height: 0;
                  border-radius: 6px;
                  overflow: hidden;
                  display: flex;
                  flex-direction: column;
                  background: var(--scroll-paper-bg);
                  border-top: 2px solid var(--scroll-paper-border);
                  border-bottom: 2px solid var(--scroll-paper-border);
                  box-shadow: var(--scroll-paper-shadow);
                  backdrop-filter: var(--scroll-paper-backdrop);
                  -webkit-backdrop-filter: var(--scroll-paper-backdrop);
                  color: var(--scroll-text);
                  z-index: 3;
                }

                /* Đường chỉ vàng kim tuyến song song mép trên & dưới như thước khắc La Kinh */
                .horoscope-cosmic-universe .scroll-parchment::after {
                  content: "";
                  position: absolute;
                  inset: 5px 18px;
                  border-top: 1px solid color-mix(in srgb, var(--scroll-ornament) 46%, transparent);
                  border-bottom: 1px solid color-mix(in srgb, var(--scroll-ornament) 46%, transparent);
                  pointer-events: none;
                  z-index: 3;
                }

                /* Lớp cổ văn 64 quẻ & thiên can ẩn chìm trên mặt giấy quyển trục */
                .horoscope-cosmic-universe .scroll-parchment::before {
                  content: "☰ ☱ ☲ ☳ ☴ ☵ ☶ ☷ · 甲 子 海 中 金 · 乾 坤 震 巽 坎 離 艮 兌 · 天 機 秘 錄 · 陰 陽 五 行 · ☰ ☱ ☲ ☳ ☴ ☵ ☶ ☷";
                  position: absolute;
                  inset: 18px 32px;
                  font-size: 15px;
                  line-height: 2.3;
                  letter-spacing: 10px;
                  color: var(--scroll-script-ink);
                  pointer-events: none;
                  overflow: hidden;
                  z-index: 0;
                }

                /* Ấn triện La Bàn Bát Quái xoay chậm làm hình nền chìm (Watermark) */
                .horoscope-cosmic-universe .scroll-bagua-watermark {
                  position: absolute;
                  top: 50%;
                  left: 50%;
                  width: 390px;
                  height: 390px;
                  transform: translate(-50%, -50%);
                  pointer-events: none;
                  opacity: 0.08;
                  z-index: 1;
                }

                /* Hoa văn góc hình học Bát Quái & Tứ Tượng */
                .horoscope-cosmic-universe .silk-corner-ornament {
                  position: absolute;
                  width: 48px;
                  height: 48px;
                  z-index: 4;
                  pointer-events: none;
                  opacity: 0.88;
                  filter: drop-shadow(0 0 5px color-mix(in srgb, var(--scroll-ornament) 45%, transparent));
                }
                .horoscope-cosmic-universe .silk-corner-ornament.tl { top: 8px; left: 20px; }
                .horoscope-cosmic-universe .silk-corner-ornament.tr { top: 8px; right: 20px; transform: scaleX(-1); }
                .horoscope-cosmic-universe .silk-corner-ornament.bl { bottom: 8px; left: 20px; transform: scaleY(-1); }
                .horoscope-cosmic-universe .silk-corner-ornament.br { bottom: 8px; right: 20px; transform: scale(-1, -1); }

                .horoscope-cosmic-universe .scroll-inner-frame {
                  position: relative;
                  z-index: 2;
                  flex: 1;
                  min-height: 0;
                  display: flex;
                  flex-direction: column;
                  padding: 15px 30px 13px;
                }

                /* Thanh tiêu đề & chuyển nhanh 7 hồi */
                .horoscope-cosmic-universe .scroll-header-bar {
                  display: flex;
                  flex-wrap: wrap;
                  align-items: center;
                  justify-content: space-between;
                  gap: 8px;
                  padding-bottom: 9px;
                  border-bottom: 1px solid var(--scroll-divider);
                  box-shadow: 0 1px 0 color-mix(in srgb, var(--scroll-ornament) 20%, transparent);
                }
                .horoscope-cosmic-universe .scroll-chapter-heading {
                  font-size: 16px;
                  font-weight: 700;
                  letter-spacing: 0.8px;
                  color: var(--scroll-heading);
                }
                .horoscope-cosmic-universe .scroll-chapter-sub {
                  font-size: 12px;
                  color: var(--scroll-meta);
                  margin-top: 2px;
                }

                .horoscope-cosmic-universe .chapter-pills-row {
                  display: flex;
                  flex-wrap: wrap;
                  gap: 4px;
                }
                .horoscope-cosmic-universe .chapter-pill {
                  background: var(--scroll-btn-bg);
                  border: 1px solid var(--scroll-btn-border);
                  box-shadow: var(--scroll-btn-shadow);
                  color: var(--scroll-text);
                  font-size: 11.5px;
                  font-weight: 700;
                  padding: 4px 8px;
                  border-radius: 5px;
                  cursor: pointer;
                  transition: all 0.25s ease;
                }
                .horoscope-cosmic-universe .chapter-pill:hover {
                  border-color: var(--ums-hover-border, var(--scroll-accent));
                  color: var(--scroll-heading);
                }
                .horoscope-cosmic-universe .chapter-pill.is-active {
                  background: var(--scroll-active-bg);
                  border-color: var(--scroll-accent);
                  color: var(--scroll-active-text);
                  box-shadow: 0 0 10px color-mix(in srgb, var(--scroll-accent) 28%, transparent);
                }

                /* Vùng cuộn nội dung chính trên mặt giấy quyển trục */
                .horoscope-cosmic-universe .scroll-body-viewport {
                  flex: 1;
                  min-height: 0;
                  overflow-y: auto;
                  padding: 10px 4px 8px;
                  scrollbar-width: thin;
                  scrollbar-color: color-mix(in srgb, var(--scroll-accent) 55%, transparent) transparent;
                }
                .horoscope-cosmic-universe .scroll-body-viewport::-webkit-scrollbar {
                  width: 5px;
                }
                .horoscope-cosmic-universe .scroll-body-viewport::-webkit-scrollbar-thumb {
                  background: color-mix(in srgb, var(--scroll-accent) 55%, transparent);
                  border-radius: 999px;
                }

                /* Thẻ Quẻ Bài đồng bộ bề mặt sub-card của chất liệu */
                .horoscope-cosmic-universe .scroll-sync-block {
                  position: relative;
                  background: var(--scroll-block-bg);
                  border: 1px solid var(--scroll-block-border);
                  border-left: 3px solid color-mix(in srgb, var(--scroll-meta) 72%, var(--scroll-block-border));
                  border-radius: 6px;
                  padding: 10px 13px;
                  margin-bottom: 9px;
                  cursor: pointer;
                  transition: all 0.3s ease;
                  box-shadow: var(--scroll-block-shadow);
                }
                /* Dấu hào Bát Quái trang trí góc phải mỗi thẻ quẻ */
                .horoscope-cosmic-universe .scroll-sync-block::after {
                  content: "☰";
                  position: absolute;
                  top: 7px;
                  right: 10px;
                  font-size: 11px;
                  color: color-mix(in srgb, var(--scroll-text) 24%, transparent);
                  pointer-events: none;
                }
                .horoscope-cosmic-universe .scroll-sync-block:hover {
                  border-color: var(--ums-hover-border, var(--scroll-meta));
                  box-shadow: var(--ums-section-shadow-hover, var(--scroll-block-shadow));
                }
                .horoscope-cosmic-universe .scroll-sync-block.is-speaking {
                  background: var(--scroll-speaking-bg);
                  border-color: var(--scroll-accent);
                  border-left: 4px solid var(--scroll-accent);
                  box-shadow: 0 0 18px color-mix(in srgb, var(--scroll-accent) 26%, transparent);
                }
                .horoscope-cosmic-universe .scroll-sync-block.is-speaking::after {
                  content: "☯";
                  color: var(--scroll-accent);
                  font-size: 13px;
                }

                .horoscope-cosmic-universe .speaking-badge {
                  display: inline-flex;
                  align-items: center;
                  gap: 5px;
                  background: color-mix(in srgb, var(--scroll-accent) 20%, var(--scroll-block-bg));
                  border: 1px solid var(--scroll-accent);
                  color: var(--scroll-title);
                  font-size: 11px;
                  font-weight: 700;
                  padding: 2px 8px;
                  border-radius: 4px;
                  margin-bottom: 6px;
                }

                .horoscope-cosmic-universe .grid-2-col {
                  display: grid;
                  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
                  gap: 9px;
                }

                .horoscope-cosmic-universe .block-title {
                  font-size: var(--fs-h5, 16px);
                  font-weight: 700;
                  color: var(--scroll-title);
                  margin-bottom: 4px;
                  letter-spacing: 0.3px;
                }
                .horoscope-cosmic-universe .block-meta {
                  font-size: var(--fs-body, 15px);
                  line-height: 1.45;
                  color: var(--scroll-meta);
                  margin-bottom: 5px;
                }
                .horoscope-cosmic-universe .block-text {
                  font-size: var(--fs-body, 15px);
                  line-height: var(--lh-body, 1.55);
                  color: var(--scroll-text);
                  margin: 0;
                }
                .horoscope-cosmic-universe .bullet-list {
                  margin: 6px 0 0;
                  padding-left: 16px;
                  font-size: var(--fs-body, 15px);
                  line-height: 1.5;
                  color: var(--scroll-muted);
                }

                /* Thanh điều khiển chân trang & trạng thái đếm ngược 3s */
                .horoscope-cosmic-universe .scroll-footer-bar {
                  display: flex;
                  flex-wrap: wrap;
                  align-items: center;
                  justify-content: space-between;
                  gap: 8px;
                  padding-top: 8px;
                  border-top: 1px solid var(--scroll-divider);
                  font-size: 12.5px;
                }
                .horoscope-cosmic-universe .footer-status-pill {
                  display: inline-flex;
                  align-items: center;
                  gap: 6px;
                  padding: 4px 11px;
                  border-radius: 5px;
                  background: var(--scroll-btn-bg);
                  border: 1px solid color-mix(in srgb, var(--scroll-accent) 62%, var(--scroll-btn-border));
                  box-shadow: var(--scroll-btn-shadow);
                  color: var(--scroll-heading);
                  font-weight: 700;
                  cursor: pointer;
                  transition: all 0.2s ease;
                }
                .horoscope-cosmic-universe .footer-status-pill:hover {
                  border-color: var(--scroll-accent);
                }
                .horoscope-cosmic-universe .footer-controls {
                  display: flex;
                  flex-wrap: wrap;
                  align-items: center;
                  gap: 6px;
                }
                .horoscope-cosmic-universe .footer-btn {
                  background: var(--scroll-btn-bg);
                  border: 1px solid var(--scroll-btn-border);
                  box-shadow: var(--scroll-btn-shadow);
                  color: var(--scroll-text);
                  font-size: 12px;
                  font-weight: 700;
                  padding: 4px 10px;
                  border-radius: 5px;
                  cursor: pointer;
                  transition: all 0.2s ease;
                }
                .horoscope-cosmic-universe .footer-btn:hover {
                  border-color: var(--scroll-accent);
                  color: var(--scroll-title);
                }

                /* ================= HAI TRỤC CUỘN CHẠM RỒNG ĐỒNG BỘ CHẤT LIỆU ================= */
                .horoscope-cosmic-universe .scroll-rod {
                  position: absolute;
                  top: 10px;
                  height: calc(100% - 20px);
                  max-height: 540px;
                  transform: translateX(-50%);
                  border-radius: 8px;
                  background: var(--scroll-rod-bg);
                  border: 1px solid var(--scroll-rod-border);
                  box-shadow: var(--scroll-rod-shadow);
                  z-index: 6;
                  cursor: ew-resize;
                  user-select: none;
                }

                .horoscope-cosmic-universe .scroll-rod-cap {
                  position: absolute;
                  left: -5px;
                  right: -5px;
                  height: 24px;
                  background: var(--scroll-rod-cap-bg);
                  border: 1px solid var(--scroll-rod-border);
                  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.38), 0 0 8px color-mix(in srgb, var(--scroll-accent) 30%, transparent);
                }
                .horoscope-cosmic-universe .scroll-rod-cap.top {
                  top: -11px;
                  border-radius: 7px 7px 2px 2px;
                }
                .horoscope-cosmic-universe .scroll-rod-cap.bottom {
                  bottom: -11px;
                  border-radius: 2px 2px 7px 7px;
                }

                .horoscope-cosmic-universe .scroll-rod .ring,
                .horoscope-cosmic-universe .scroll-rod .ring-bottom {
                  position: absolute;
                  left: -2px;
                  right: -2px;
                  height: 10px;
                  background: linear-gradient(90deg, #3b4554, #ffffff, #f0c674, #4c5768);
                  border-top: 1px solid #161b24;
                  border-bottom: 1px solid #161b24;
                }
                .horoscope-cosmic-universe .scroll-rod .ring { top: 38px; }
                .horoscope-cosmic-universe .scroll-rod .ring-bottom { bottom: 38px; }

                .horoscope-cosmic-universe .silver-dragon-relief {
                  position: absolute;
                  top: 52px;
                  bottom: 52px;
                  left: 1px;
                  width: calc(100% - 2px);
                  height: calc(100% - 104px);
                  pointer-events: none;
                  opacity: 0.92;
                }

                /* ================= SỢI DÂY LỤA KHÓA NGỌC TRÊN TRỤC PHẢI ================= */
                .horoscope-cosmic-universe .right-roller-cord-btn {
                  position: absolute;
                  top: 50%;
                  left: 50%;
                  transform: translate(-50%, -50%);
                  z-index: 10;
                  background: transparent;
                  border: none;
                  padding: 0;
                  cursor: pointer;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.9));
                  transition: transform 0.25s ease;
                }
                .horoscope-cosmic-universe .right-roller-cord-btn:hover {
                  transform: translate(-50%, -50%) scale(1.08);
                }

                .horoscope-cosmic-universe .right-roller-cord-band {
                  width: 44px;
                  height: 16px;
                  border-radius: 4px;
                  background: linear-gradient(90deg, #5e0d0d, #c92222, #ff5454, #7a1111);
                  border: 1.5px solid #f0c674;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  box-shadow: 0 0 14px rgba(240, 198, 116, 0.5);
                }

                .horoscope-cosmic-universe .right-roller-cord-knot {
                  width: 14px;
                  height: 14px;
                  border-radius: 50%;
                  background: radial-gradient(circle at 35% 35%, #ffffff, #a8fbff 55%, #0d4a5c 100%);
                  border: 1.5px solid #f0c674;
                  box-shadow: 0 0 10px #a8fbff;
                }

                .horoscope-cosmic-universe .right-roller-cord-tassels {
                  display: flex;
                  gap: 5px;
                  margin-top: -1px;
                }
                .horoscope-cosmic-universe .right-roller-cord-strand {
                  width: 4px;
                  height: 54px;
                  border-radius: 0 0 4px 4px;
                  background: linear-gradient(180deg, #c92222 0%, #ff5e5e 55%, #f0c674 100%);
                  animation: horoscopeTasselSway 3.2s ease-in-out infinite alternate;
                }
                .horoscope-cosmic-universe .right-roller-cord-strand.short {
                  height: 44px;
                  animation-delay: -1.4s;
                }
                @keyframes horoscopeTasselSway {
                  from { transform: rotate(-4deg); }
                  to { transform: rotate(4deg); }
                }

                .horoscope-cosmic-universe .right-roller-cord-label {
                  margin-top: 5px;
                  padding: 3px 9px;
                  border-radius: 3px;
                  background: rgba(12, 18, 28, 0.94);
                  border: 1px solid #f0c674;
                  color: #fff3cf;
                  font-size: 11px;
                  font-weight: 700;
                  white-space: nowrap;
                  letter-spacing: 0.6px;
                }

                /* ================= CÔNG CỤ TRA CỨU NĂM SINH HỢP CÔNG VIỆC ================= */
                .horoscope-cosmic-universe .compat-inline-panel {
                  padding: 4px 2px 8px;
                  color: var(--scroll-text);
                }

                .horoscope-cosmic-universe .compat-input-row {
                  display: flex;
                  flex-wrap: wrap;
                  align-items: center;
                  gap: 10px;
                  margin: 12px 0 10px;
                  padding: 10px 12px;
                  border-radius: 6px;
                  background: var(--scroll-block-bg);
                  border: 1px solid var(--scroll-block-border);
                  box-shadow: var(--scroll-block-shadow);
                }

                .horoscope-cosmic-universe .compat-year-input {
                  width: 126px;
                  padding: 7px 12px;
                  border-radius: 5px;
                  border: 1.5px solid var(--scroll-accent);
                  background: var(--scroll-input-bg);
                  color: var(--scroll-heading);
                  font-size: 16px;
                  font-weight: 700;
                  text-align: center;
                  outline: none;
                }
                .horoscope-cosmic-universe .compat-year-input:focus {
                  box-shadow: 0 0 12px color-mix(in srgb, var(--scroll-accent) 45%, transparent);
                }

                .horoscope-cosmic-universe .compat-preset-chip {
                  padding: 4px 9px;
                  border-radius: 5px;
                  background: var(--scroll-btn-bg);
                  border: 1px solid var(--scroll-btn-border);
                  color: var(--scroll-text);
                  font-size: 11.5px;
                  font-weight: 700;
                  cursor: pointer;
                  transition: all 0.2s ease;
                }
                .horoscope-cosmic-universe .compat-preset-chip:hover,
                .horoscope-cosmic-universe .compat-preset-chip.is-selected {
                  background: var(--scroll-active-bg);
                  border-color: var(--scroll-accent);
                  color: var(--scroll-active-text);
                }

                .horoscope-cosmic-universe .compat-score-banner {
                  display: flex;
                  flex-wrap: wrap;
                  align-items: center;
                  justify-content: space-between;
                  gap: 10px;
                  padding: 12px 14px;
                  border-radius: 6px;
                  background: var(--scroll-speaking-bg);
                  border: 1px solid var(--scroll-accent);
                  margin-bottom: 10px;
                }

                .horoscope-cosmic-universe .compat-score-circle {
                  min-width: 68px;
                  height: 68px;
                  border-radius: 50%;
                  border: 2px solid var(--scroll-accent);
                  background: var(--scroll-block-bg);
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  justify-content: center;
                  box-shadow: 0 0 14px color-mix(in srgb, var(--scroll-accent) 30%, transparent);
                }

                @media (max-width: 640px) {
                  .horoscope-cosmic-universe .scroll-inner-frame {
                    padding: 12px 16px 10px;
                  }
                  .horoscope-cosmic-universe .scroll-parchment {
                    height: calc(100% - 42px);
                    max-height: 530px;
                  }
                  .horoscope-cosmic-universe .scroll-rod {
                    height: calc(100% - 18px);
                    max-height: 552px;
                  }
                }

                @media (prefers-reduced-motion: reduce) {
                  .horoscope-cosmic-universe .luopan-camera-rig,
                  .horoscope-cosmic-universe .luopan-gyro-outer,
                  .horoscope-cosmic-universe .luopan-gyro-mid,
                  .horoscope-cosmic-universe .luopan-gyro-inner,
                  .horoscope-cosmic-universe .spin-cw-luopan,
                  .horoscope-cosmic-universe .spin-ccw-luopan,
                  .horoscope-cosmic-universe .spin-core-yinyang {
                    animation: none !important;
                  }
                }
              `}</style>

              <div className="luopan-cosmos-backdrop" aria-hidden="true" />

              <audio
                ref={audioRef}
                src={PODCAST_MP3_URL}
                preload="auto"
                onLoadedMetadata={(e) => setPodcastDuration(e.currentTarget.duration || 0)}
                onTimeUpdate={handleAudioTimeUpdate}
                onEnded={() => setIsPodcastPlaying(false)}
                onError={() => {
                  if (countdownSec === null && isScrollOpen) {
                    startFallbackVietnameseSpeech();
                  }
                }}
              />

              <div className="scroll-stage">
                {/* ================= LA BÀN THIÊN CƠ BÁT QUÁI 3D (CHẠM VÀO TÂM ĐỂ MỞ SÁCH) ================= */}
                <div className={`luopan-scene ${isScrollOpen ? 'is-hidden' : ''}`}>
                  <div
                    role="button"
                    tabIndex={isScrollOpen ? -1 : 0}
                    aria-label="Chạm vào La Bàn Bát Quái Thiên Cơ để mở cuộn giấy Tử Vi"
                    className={`luopan-camera-rig ${
                      isAbsorbingIntoBagua ? 'is-absorbing' : ''
                    }`}
                    onClick={handleOpenScrollFromBagua}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleOpenScrollFromBagua();
                      }
                    }}
                    title="Chạm vào La Bàn Bát Quái Thiên Cơ để mở cuộn giấy Tử Vi"
                  >
                    {/* LỚP 1: Vành ngoài cùng 64 Quẻ Dịch + Thước 360 Độ (Xoay & Nghiêng quỹ đạo 3D) */}
                    <div className="luopan-layer luopan-gyro-outer">
                      <svg
                        className="no-theme-sync"
                        data-preserve-color="true"
                        viewBox="0 0 500 500"
                        width="100%"
                        height="100%"
                        style={{ overflow: 'visible' }}
                        aria-hidden="true"
                      >
                        <g className="spin-ccw-luopan">
                          <circle cx="250" cy="250" r="244" fill="none" stroke="var(--luopan-ink-mid)" strokeWidth="1.2" />
                          <circle cx="250" cy="250" r="222" fill="none" stroke="var(--luopan-ink-soft)" strokeWidth="0.9" />
                          {SIXTY_FOUR_HEXAGRAMS.map((lines, idx) => {
                            const angle = (idx * 360) / 64;
                            return (
                              <g key={idx} transform={`rotate(${angle} 250 250)`}>
                                <line
                                  x1="250"
                                  y1="6"
                                  x2="250"
                                  y2="28"
                                  stroke="var(--luopan-ink-faint)"
                                  strokeWidth="0.6"
                                />
                                {lines.map((isSolid, lineIdx) => {
                                  const y = 10 + lineIdx * 2.6;
                                  return isSolid ? (
                                    <line
                                      key={lineIdx}
                                      x1="244.5"
                                      y1={y}
                                      x2="255.5"
                                      y2={y}
                                      stroke="var(--luopan-ink)"
                                      strokeWidth="1.15"
                                    />
                                  ) : (
                                    <g key={lineIdx} stroke="var(--luopan-ink)" strokeWidth="1.15">
                                      <line x1="244.5" y1={y} x2="248.8" y2={y} />
                                      <line x1="251.2" y1={y} x2="255.5" y2={y} />
                                    </g>
                                  );
                                })}
                              </g>
                            );
                          })}

                          <circle cx="250" cy="250" r="203" fill="none" stroke="var(--luopan-ink-soft)" strokeWidth="0.9" />
                          {DEGREE_TICKS.map((deg) => (
                            <g key={deg} transform={`rotate(${deg} 250 250)`}>
                              <line
                                x1="250"
                                y1="28"
                                x2="250"
                                y2="34"
                                stroke="var(--luopan-ink-mid)"
                                strokeWidth="0.9"
                              />
                              <text
                                x="250"
                                y="43"
                                textAnchor="middle"
                                fill="var(--luopan-ink)"
                                fontSize="6.8"
                                fontWeight="700"
                              >
                                {deg}
                              </text>
                            </g>
                          ))}
                        </g>
                      </svg>
                    </div>

                    {/* LỚP 2: Vành trung tâm Lục Thập Hoa Giáp, Ngũ Hành & 24 Tiết Khí */}
                    <div className="luopan-layer luopan-gyro-mid">
                      <div className="luopan-ring-surface luopan-ring-surface--mid" aria-hidden="true" />
                      <svg
                        className="no-theme-sync relative z-[1]"
                        data-preserve-color="true"
                        viewBox="0 0 500 500"
                        width="100%"
                        height="100%"
                        style={{ overflow: 'visible' }}
                        aria-hidden="true"
                      >
                        <g className="spin-cw-luopan">
                          <circle cx="250" cy="250" r="196" fill="none" stroke="var(--luopan-ink-mid)" strokeWidth="1" />
                          <circle cx="250" cy="250" r="174" fill="none" stroke="var(--luopan-ink-soft)" strokeWidth="0.8" />
                          <circle cx="250" cy="250" r="152" fill="none" stroke="var(--luopan-ink-soft)" strokeWidth="0.8" />

                          {TWENTY_FOUR_SOLAR_TERMS.map((term, idx) => {
                            const angle = idx * 15;
                            const elementSymbol = ['水', '土', '木', '火', '金'][idx % 5];
                            return (
                              <g key={term} transform={`rotate(${angle} 250 250)`}>
                                <line
                                  x1="250"
                                  y1="54"
                                  x2="250"
                                  y2="98"
                                  stroke="var(--luopan-ink-faint)"
                                  strokeWidth="0.7"
                                />
                                <text
                                  x="250"
                                  y="68"
                                  textAnchor="middle"
                                  fill="var(--luopan-ink)"
                                  fontSize="7.4"
                                  fontWeight="700"
                                >
                                  {elementSymbol}
                                </text>
                                <text
                                  x="250"
                                  y="89"
                                  textAnchor="middle"
                                  fill="var(--luopan-ink-mid)"
                                  fontSize="5.4"
                                  fontWeight="700"
                                >
                                  {term}
                                </text>
                              </g>
                            );
                          })}
                        </g>
                      </svg>
                    </div>

                    {/* LỚP 3: Vành Nhị Thập Tứ Sơn (24 Sơn Hướng la bàn phong thủy) */}
                    <div className="luopan-layer luopan-gyro-inner">
                      <div className="luopan-ring-surface luopan-ring-surface--inner" aria-hidden="true" />
                      <svg
                        className="no-theme-sync relative z-[1]"
                        data-preserve-color="true"
                        viewBox="0 0 500 500"
                        width="100%"
                        height="100%"
                        style={{ overflow: 'visible' }}
                        aria-hidden="true"
                      >
                        <g className="spin-ccw-luopan">
                          <circle cx="250" cy="250" r="148" fill="none" stroke="var(--luopan-ink)" strokeWidth="1.2" />
                          <circle cx="250" cy="250" r="125" fill="none" stroke="var(--luopan-ink-mid)" strokeWidth="0.9" />
                          <circle cx="250" cy="250" r="108" fill="none" stroke="var(--luopan-ink-soft)" strokeWidth="0.8" />

                          {TWENTY_FOUR_MOUNTAINS.map((char, idx) => {
                            const angle = idx * 15;
                            return (
                              <g key={`${char}-${idx}`} transform={`rotate(${angle} 250 250)`}>
                                <line
                                  x1="250"
                                  y1="102"
                                  x2="250"
                                  y2="142"
                                  stroke="var(--luopan-ink-faint)"
                                  strokeWidth="0.75"
                                />
                                <text
                                  x="250"
                                  y="118"
                                  textAnchor="middle"
                                  fill="var(--luopan-ink)"
                                  fontSize="11"
                                  fontWeight="700"
                                >
                                  {char}
                                </text>
                                <text
                                  x="250"
                                  y="136"
                                  textAnchor="middle"
                                  fill="var(--luopan-ink-mid)"
                                  fontSize="6.2"
                                  fontWeight="700"
                                >
                                  {idx % 2 === 0 ? 'Dương' : 'Âm'}
                                </text>
                              </g>
                            );
                          })}
                        </g>
                      </svg>
                    </div>

                    {/* LỚP 4: Tâm Bát Quái Tiên Thiên & Thái Cực Âm Dương luôn hướng diện phát sáng */}
                    <div className="luopan-layer luopan-layer--core">
                      {/* Video MP4 nền động bên trong hình tròn Bát Quái */}
                      <div className="bagua-core-video-circle" aria-hidden="true">
                        <video
                          ref={baguaVideoRef}
                          src={baguaVideoSrc}
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="auto"
                          onEnded={(e) => restartBgVideoLoop(e.currentTarget)}
                          onError={(e) => {
                            tryRecoverMp4VideoError(e.currentTarget, BAGUA_CORE_VIDEO_URL, {
                              onFallbackSrc: setBaguaVideoSrc,
                            });
                          }}
                        />
                      </div>

                      <svg
                        className="no-theme-sync"
                        data-preserve-color="true"
                        viewBox="0 0 500 500"
                        width="100%"
                        height="100%"
                        aria-hidden="true"
                      >
                        <defs>
                          <filter id="luopanCoreGlow" x="-30%" y="-30%" width="160%" height="160%">
                            <feGaussianBlur stdDeviation="4" result="blur" />
                            <feMerge>
                              <feMergeNode in="blur" />
                              <feMergeNode in="SourceGraphic" />
                            </feMerge>
                          </filter>
                        </defs>

                        {/* Viền phát sáng trung tâm chứa 8 quẻ Bát Quái trắng phát sáng trên nền video */}
                        <circle
                          cx="250"
                          cy="250"
                          r="122"
                          fill="rgba(3, 4, 6, 0.22)"
                          stroke="#ffffff"
                          strokeWidth="1.6"
                          filter="url(#luopanCoreGlow)"
                        />
                        <circle
                          cx="250"
                          cy="250"
                          r="90"
                          fill="none"
                          stroke="rgba(255,255,255,0.65)"
                          strokeWidth="1"
                        />

                        {/* Vòng 8 Quẻ Bát Quái xoay chậm quanh Thái Cực */}
                        <g className="spin-ccw-luopan">
                          {BAGUA_TRIGRAM_LINES.map((trigram, idx) => {
                            const angle = idx * 45;
                            return (
                              <g key={idx} transform={`rotate(${angle} 250 250)`}>
                                {trigram.map((solid, lIdx) => {
                                  const y = 136 + lIdx * 5.6;
                                  return solid ? (
                                    <line
                                      key={lIdx}
                                      x1="238"
                                      y1={y}
                                      x2="262"
                                      y2={y}
                                      stroke="#ffffff"
                                      strokeWidth="2.8"
                                      strokeLinecap="square"
                                    />
                                  ) : (
                                    <g key={lIdx} stroke="#ffffff" strokeWidth="2.8" strokeLinecap="square">
                                      <line x1="238" y1={y} x2="248" y2={y} />
                                      <line x1="252" y1={y} x2="262" y2={y} />
                                    </g>
                                  );
                                })}
                              </g>
                            );
                          })}
                        </g>

                        {/* Biểu tượng Thái Cực Âm Dương trắng-đen bán trong suốt hòa quyện cùng video nền */}
                        <g className="spin-core-yinyang" filter="url(#luopanCoreGlow)" opacity="0.72">
                          <circle cx="250" cy="250" r="84" fill="rgba(5, 6, 8, 0.35)" stroke="#ffffff" strokeWidth="2.2" />
                          <path
                            d="M250 166 A84 84 0 0 1 250 334 A42 42 0 0 1 250 250 A42 42 0 0 0 250 166 Z"
                            fill="rgba(255, 255, 255, 0.85)"
                          />
                          <path
                            d="M250 166 A84 84 0 0 0 250 334 A42 42 0 0 1 250 250 A42 42 0 0 0 250 166 Z"
                            fill="rgba(5, 6, 8, 0.55)"
                          />
                          <circle cx="250" cy="208" r="12" fill="rgba(5, 6, 8, 0.75)" />
                          <circle cx="250" cy="292" r="12" fill="rgba(255, 255, 255, 0.9)" />
                        </g>
                      </svg>
                    </div>
                  </div>

                  <div className="luopan-caption-bar">
                    <h1 className="luopan-caption-title m-0">LA BÀN THIÊN CƠ BÁT QUÁI</h1>
                    <div className="luopan-caption-sub">
                      Chạm vào tâm Thái Cực để khai mở Thiên Thư &amp; nghe luận giải (3s)
                    </div>
                  </div>
                </div>

                {/* ================= QUYỂN TRỤC THIÊN THƯ HUYỀN NGỌC ================= */}
                <div
                  ref={scrollFrameRef}
                  className={`scroll-frame-container ${
                    openPercent <= 1 && !isAbsorbingIntoBagua ? 'is-closed' : ''
                  } ${isAbsorbingIntoBagua ? 'is-absorbing' : ''}`}
                >
                  {openPercent > 1 && (
                    <div
                      className="scroll-parchment"
                      style={{
                        width: `${paperWidthPct}%`,
                        opacity: Math.min(1, openPercent / 22),
                      }}
                    >
                      {/* Ấn triện La Bàn Bát Quái chìm xoay chậm ở tâm giấy */}
                      <svg
                        className="scroll-bagua-watermark no-theme-sync"
                        data-preserve-color="true"
                        viewBox="0 0 200 200"
                        aria-hidden="true"
                      >
                        <g style={{ transformOrigin: '100px 100px', animation: 'horoscopeSpinCWLuopan 90s linear infinite' }}>
                          <circle cx="100" cy="100" r="92" fill="none" stroke="var(--scroll-meta)" strokeWidth="1" strokeDasharray="3 3" />
                          <circle cx="100" cy="100" r="76" fill="none" stroke="var(--scroll-ornament)" strokeWidth="0.9" />
                          <circle cx="100" cy="100" r="56" fill="none" stroke="var(--scroll-meta)" strokeWidth="0.8" />
                          {BAGUA_TRIGRAM_LINES.map((trigram, idx) => (
                            <g key={idx} transform={`rotate(${idx * 45} 100 100)`}>
                              {trigram.map((solid, lIdx) => {
                                const y = 30 + lIdx * 4.5;
                                return solid ? (
                                  <line key={lIdx} x1="91" y1={y} x2="109" y2={y} stroke="var(--luopan-ink)" strokeWidth="2" />
                                ) : (
                                  <g key={lIdx} stroke="var(--luopan-ink)" strokeWidth="2">
                                    <line x1="91" y1={y} x2="98.5" y2={y} />
                                    <line x1="101.5" y1={y} x2="109" y2={y} />
                                  </g>
                                );
                              })}
                            </g>
                          ))}
                          <circle cx="100" cy="100" r="34" fill="none" stroke="var(--luopan-ink)" strokeWidth="1.2" />
                          <path
                            d="M100 66 A34 34 0 0 1 100 134 A17 17 0 0 1 100 100 A17 17 0 0 0 100 66 Z"
                            fill="var(--luopan-ink)"
                          />
                        </g>
                      </svg>

                      {/* Hoa văn góc hình học Bát Quái & Kim Tuyến 4 góc */}
                      {(['tl', 'tr', 'bl', 'br'] as const).map((corner) => (
                        <svg
                          key={corner}
                          className={`silk-corner-ornament ${corner} no-theme-sync`}
                          data-preserve-color="true"
                          viewBox="0 0 48 48"
                          aria-hidden="true"
                        >
                          <path
                            d="M4 26 L4 4 L26 4 M4 14 L14 14 L14 4 M10 26 L10 10 L26 10 M18 18 L24 18 L24 24 L18 24 Z"
                            fill="none"
                            stroke="var(--scroll-ornament)"
                            strokeWidth="1.5"
                            strokeLinecap="square"
                          />
                        </svg>
                      ))}

                      <div className="scroll-inner-frame">
                        <div className="scroll-header-bar">
                          <div>
                            <div className="scroll-chapter-heading">
                              {currentChapterObj.title}
                            </div>
                            <div className="scroll-chapter-sub">
                              Hồ sơ: Nguyễn Hùng Thái (Giáp Tý 1984) · {currentChapterObj.subtitle}
                            </div>
                          </div>

                          <div className="chapter-pills-row">
                            {SCROLL_CHAPTERS.map((ch) => (
                              <button
                                key={ch.id}
                                type="button"
                                className={`chapter-pill no-theme-btn ${
                                  activeChapter === ch.id ? 'is-active' : ''
                                }`}
                                onClick={() => setActiveChapter(ch.id)}
                              >
                                {ch.shortTitle}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="scroll-body-viewport">
                          {activeChapter === 0 && (
                            <>
                              <div
                                data-podcast-seg="0-0"
                                className={segClass(0)}
                                onClick={() => handleJumpToSegment(0, 0)}
                              >
                                {activeSegmentInChapter === 0 && (
                                  <span className="speaking-badge">🔊 Đang đọc</span>
                                )}
                                <div className="block-title">Châm Ngôn Lãnh Đạo Cốt Lõi</div>
                                <p className="block-text" style={{ color: 'var(--scroll-heading)', fontWeight: 700 }}>
                                  {HERO_MOTTO}
                                </p>
                              </div>

                              <div className="grid-2-col">
                                {CORE_PROFILE_ITEMS.slice(0, 3).map((item, idx) => (
                                  <div
                                    key={item.label}
                                    data-podcast-seg={`0-${idx + 1}`}
                                    className={segClass(idx + 1)}
                                    onClick={() => handleJumpToSegment(0, idx + 1)}
                                  >
                                    {activeSegmentInChapter === idx + 1 && (
                                      <span className="speaking-badge">🔊 Đang đọc</span>
                                    )}
                                    <div className="block-title">{item.label}</div>
                                    <div className="block-meta">{item.value}</div>
                                    <p className="block-text">{item.meaning}</p>
                                  </div>
                                ))}
                              </div>

                              <div
                                data-podcast-seg="0-4"
                                className={segClass(4)}
                                onClick={() => handleJumpToSegment(0, 4)}
                              >
                                {activeSegmentInChapter === 4 && (
                                  <span className="speaking-badge">🔊 Đang đọc</span>
                                )}
                                <div className="block-title">
                                  Nạp Âm & La Bàn Bát Quái – 4 Hướng Cát Khí (Tây Tứ Mệnh)
                                </div>
                                <div className="grid-2-col" style={{ marginTop: 6 }}>
                                  {CORE_PROFILE_ITEMS.slice(3).map((item) => (
                                    <div key={item.label}>
                                      <span className="block-meta" style={{ fontWeight: 700 }}>
                                        {item.label}:{' '}
                                      </span>
                                      <span className="block-text">
                                        <b>{item.value}</b> — {item.meaning}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                                <div
                                  style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 8,
                                    marginTop: 8,
                                  }}
                                >
                                  {BAGUA_DIRECTIONS.map((d) => (
                                    <span
                                      key={d.dir}
                                      style={{
                                        padding: '3px 8px',
                                        borderRadius: 4,
                                        background: 'var(--scroll-badge-bg)',
                                        border: '1px solid var(--scroll-badge-border)',
                                        fontSize: 12.5,
                                      }}
                                    >
                                      <b>{d.dir}:</b> {d.star} (<i>{d.rank}</i>)
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <div
                                data-podcast-seg="0-5"
                                className={segClass(5)}
                                onClick={() => handleJumpToSegment(0, 5)}
                              >
                                {activeSegmentInChapter === 5 && (
                                  <span className="speaking-badge">🔊 Đang đọc</span>
                                )}
                                <div className="block-title">
                                  6 Câu Châm Ngôn Tổng Hợp Từ Triết Lý Lãnh Đạo
                                </div>
                                <ul className="bullet-list" style={{ listStyle: 'none', paddingLeft: 0 }}>
                                  {LEADERSHIP_QUOTES.map((q) => (
                                    <li key={q} style={{ marginBottom: 4 }}>
                                      {q}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </>
                          )}

                          {activeChapter === 1 && (
                            <div className="grid-2-col">
                              {MANAGEMENT_PILLARS.map((pillar, idx) => (
                                <div
                                  key={pillar.code}
                                  data-podcast-seg={`1-${idx}`}
                                  className={segClass(idx)}
                                  onClick={() => handleJumpToSegment(1, idx)}
                                >
                                  {activeSegmentInChapter === idx && (
                                    <span className="speaking-badge">🔊 Đang đọc</span>
                                  )}
                                  <div className="block-title">
                                    {pillar.code}. {pillar.title}
                                  </div>
                                  <div className="block-meta">
                                    Cơ sở: {pillar.basis} | Nhãn: <b>{pillar.tag}</b>
                                  </div>
                                  <p className="block-text">{pillar.desc}</p>
                                  <ul className="bullet-list">
                                    {pillar.highlights.map((h) => (
                                      <li key={h}>{h}</li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          )}

                          {activeChapter === 2 && (
                            <>
                              <div className="block-title" style={{ marginBottom: 6 }}>
                                A. 6 Cung Cốt Lõi Vận Hành Sự Nghiệp (Tử Vi Thực Chiến)
                              </div>
                              <div className="grid-2-col">
                                {SIX_CAREER_PALACES.map((palace, idx) => (
                                  <div
                                    key={palace.name}
                                    data-podcast-seg={`2-${idx}`}
                                    className={segClass(idx)}
                                    onClick={() => handleJumpToSegment(2, idx)}
                                  >
                                    {activeSegmentInChapter === idx && (
                                      <span className="speaking-badge">🔊 Đang đọc</span>
                                    )}
                                    <div className="block-title">{palace.name}</div>
                                    <div className="block-meta">{palace.stars}</div>
                                    <p className="block-text">{palace.analysis}</p>
                                    <p className="block-meta" style={{ marginTop: 4 }}>
                                      <b>Trọng tâm:</b> {palace.focus}
                                    </p>
                                  </div>
                                ))}
                              </div>

                              <div className="scroll-sync-block" style={{ marginTop: 6 }}>
                                <div className="block-title">
                                  B. 6 Trụ Cột Triết Lý Lãnh Đạo & Hành Động (Kim Chỉ Nam Điều Hành)
                                </div>
                                <div className="grid-2-col" style={{ marginTop: 6 }}>
                                  {SIX_ACTION_PRINCIPLES.map((p) => (
                                    <div key={p.title}>
                                      <div className="block-meta" style={{ fontWeight: 700 }}>
                                        {p.title}
                                      </div>
                                      <p className="block-text">{p.desc}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </>
                          )}

                          {activeChapter === 3 && (
                            <div className="grid-2-col">
                              {FIVE_ELEMENTS_SKILLS.map((el, idx) => (
                                <div
                                  key={el.element}
                                  data-podcast-seg={`3-${idx}`}
                                  className={segClass(idx)}
                                  onClick={() => handleJumpToSegment(3, idx)}
                                >
                                  {activeSegmentInChapter === idx && (
                                    <span className="speaking-badge">🔊 Đang đọc</span>
                                  )}
                                  <div className="block-title" style={{ color: el.accent }}>
                                    {el.element} · {el.title}
                                  </div>
                                  <div className="block-meta">
                                    Cung tương ứng: <b>{el.palace}</b>
                                  </div>
                                  <p className="block-text">{el.desc}</p>
                                  <p className="block-meta" style={{ marginTop: 5 }}>
                                    <b>Ứng dụng:</b> {el.apps} · <b>Giá trị:</b> {el.core}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}

                          {activeChapter === 4 && (
                            <>
                              <div className="block-title" style={{ marginBottom: 6 }}>
                                A. Tương Hợp 12 Con Giáp (Tam Hợp · Lục Hợp · Bình Hòa · Điều Phối)
                              </div>
                              <div className="grid-2-col">
                                {ZODIAC_HIGH_COMPATIBILITY.map((z, idx) => (
                                  <div
                                    key={z.name}
                                    data-podcast-seg={`4-${idx}`}
                                    className={segClass(idx)}
                                    onClick={() => handleJumpToSegment(4, idx)}
                                  >
                                    {activeSegmentInChapter === idx && (
                                      <span className="speaking-badge">🔊 Đang đọc</span>
                                    )}
                                    <div className="block-title">{z.name}</div>
                                    <div className="block-meta">Vai trò: {z.role}</div>
                                    <p className="block-text">
                                      <b>Điểm mạnh:</b> {z.strength}
                                    </p>
                                    <p className="block-text" style={{ marginTop: 3 }}>
                                      <b>Lưu ý:</b> {z.note}
                                    </p>
                                    <p className="block-meta" style={{ marginTop: 3 }}>
                                      <b>Điều phối:</b> {z.advice}
                                    </p>
                                  </div>
                                ))}
                              </div>

                              {ZODIAC_OTHER_GROUPS.map((grp, idx) => (
                                <div
                                  key={grp.group}
                                  data-podcast-seg={`4-${idx + 3}`}
                                  className={segClass(idx + 3)}
                                  onClick={() => handleJumpToSegment(4, idx + 3)}
                                >
                                  {activeSegmentInChapter === idx + 3 && (
                                    <span className="speaking-badge">🔊 Đang đọc</span>
                                  )}
                                  <div className="block-title">{grp.group}</div>
                                  <ul className="bullet-list">
                                    {grp.items.map((line) => (
                                      <li key={line}>{line}</li>
                                    ))}
                                  </ul>
                                </div>
                              ))}

                              <div className="block-title" style={{ margin: '8px 0 6px' }}>
                                B. Tương Hợp 4 Khối Phòng Ban Chức Năng
                              </div>
                              <div className="grid-2-col">
                                {DEPARTMENT_SYNERGY.map((dept) => (
                                  <div key={dept.name} className="scroll-sync-block">
                                    <div className="block-title">
                                      {dept.name} — {dept.score}%
                                    </div>
                                    <div className="block-meta">
                                      {dept.badge} | {dept.element}
                                    </div>
                                    <p className="block-text">
                                      <b>Cộng hưởng:</b> {dept.resonance}
                                    </p>
                                    <p className="block-text" style={{ marginTop: 3 }}>
                                      <b>Ưu thế:</b> {dept.strength}
                                    </p>
                                    <p className="block-text" style={{ marginTop: 3 }}>
                                      <b>Cần cân bằng:</b> {dept.balance}
                                    </p>
                                    <p className="block-meta" style={{ marginTop: 3 }}>
                                      <b>KPIs:</b> {dept.kpis}
                                    </p>
                                  </div>
                                ))}
                              </div>

                              <div
                                className="scroll-sync-block"
                                style={{
                                  marginTop: 6,
                                  borderColor: '#f0c674',
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: 8,
                                }}
                                onClick={handleOpenInlineCompatTool}
                              >
                                <div>
                                  <div className="block-title">
                                    🔮 Công Cụ Nhập Năm Sinh Tra Cứu Hợp Công Việc
                                  </div>
                                  <div className="block-text">
                                    Nhập năm sinh đồng nghiệp/đối tác bất kỳ để đối chiếu trực tiếp với tuổi Giáp Tý 1984 (Hải Trung Kim).
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="footer-btn no-theme-btn"
                                  style={{ borderColor: 'var(--scroll-accent)', color: 'var(--scroll-title)' }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenInlineCompatTool();
                                  }}
                                >
                                  Sang Mục Tra Cứu ▶
                                </button>
                              </div>
                            </>
                          )}

                          {activeChapter === 5 && (
                            <>
                              <div
                                data-podcast-seg="5-0"
                                className={segClass(0)}
                                onClick={() => handleJumpToSegment(5, 0)}
                              >
                                {activeSegmentInChapter === 0 && (
                                  <span className="speaking-badge">🔊 Đang đọc</span>
                                )}
                                <div className="block-title">
                                  Tổng Hợp Thế Cục Hải Trung Kim · Kim Tứ Cục · Tam Hợp Thân - Tý - Thìn
                                </div>
                                <p className="block-text">
                                  Bản mệnh <b>Hải Trung Kim</b> (Vàng dưới đáy biển) kết hợp cùng cục số{' '}
                                  <b>Kim Tứ Cục</b> và bộ <b>Tam Hợp Thân - Tý - Thìn</b> tạo nên mẫu hình nhà quản trị có nội lực thâm hậu, tư duy kiến trúc hệ thống sắc bén và khả năng giữ vững sự điềm tĩnh trước áp lực vận hành quy mô lớn.
                                </p>
                              </div>

                              <div className="grid-2-col">
                                <div
                                  data-podcast-seg="5-2"
                                  className={segClass(2)}
                                  onClick={() => handleJumpToSegment(5, 2)}
                                >
                                  {activeSegmentInChapter === 2 && (
                                    <span className="speaking-badge">🔊 Đang đọc</span>
                                  )}
                                  <div className="block-title">
                                    Mệnh Kim & Quan Lộc (Thế Mạnh Cốt Lõi)
                                  </div>
                                  <p className="block-text">
                                    Kỷ luật quy trình, tối ưu chi phí, quản trị dữ liệu, giữ vững chuẩn mực SLA/QA và lãnh đạo thấu cảm.
                                  </p>
                                </div>

                                <div
                                  data-podcast-seg="5-4"
                                  className={segClass(4)}
                                  onClick={() => handleJumpToSegment(5, 4)}
                                >
                                  {activeSegmentInChapter === 4 && (
                                    <span className="speaking-badge">🔊 Đang đọc</span>
                                  )}
                                  <div className="block-title">
                                    Đòn Bẩy Công Nghệ (Vận Hội Phát Triển)
                                  </div>
                                  <p className="block-text">
                                    Hợp Thủy sinh khí — ứng dụng chuyển đổi số CSKH, CRM, AI tự động hóa đa kênh và dữ liệu vào nâng tầm trải nghiệm khách hàng (CX).
                                  </p>
                                </div>
                              </div>

                              <div
                                data-podcast-seg="5-5"
                                className={segClass(5)}
                                onClick={() => handleJumpToSegment(5, 5)}
                              >
                                {activeSegmentInChapter === 5 && (
                                  <span className="speaking-badge">🔊 Đang đọc</span>
                                )}
                                <div className="block-meta" style={{ textAlign: 'center', fontStyle: 'italic' }}>
                                  Tài liệu được xuất từ hệ thống Bản Đồ Tử Vi & Phong Thủy – Nguyễn Hùng Thái (Giáp Tý 1984).
                                </div>
                              </div>
                            </>
                          )}

                          {activeChapter === 6 && (
                            <div
                              ref={compatToolRef}
                              className="compat-inline-panel"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="compat-input-row" style={{ marginTop: 0 }}>
                                <label
                                  htmlFor="birthYearInput"
                                  style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--scroll-title)' }}
                                >
                                  🔮 Nhập năm sinh cần xem:
                                </label>
                                <input
                                  id="birthYearInput"
                                  type="number"
                                  min="1940"
                                  max="2035"
                                  className="compat-year-input"
                                  value={inputBirthYear}
                                  onChange={(e) => setInputBirthYear(e.target.value)}
                                  placeholder="VD: 1990"
                                />
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, flex: 1 }}>
                                  {[
                                    { y: '1985', tag: '1985 Sửu' },
                                    { y: '1988', tag: '1988 Thìn' },
                                    { y: '1990', tag: '1990 Ngọ' },
                                    { y: '1992', tag: '1992 Thân' },
                                    { y: '1995', tag: '1995 Hợi' },
                                    { y: '1998', tag: '1998 Dần' },
                                  ].map((preset) => (
                                    <button
                                      key={preset.y}
                                      type="button"
                                      className={`compat-preset-chip no-theme-btn ${
                                        inputBirthYear === preset.y ? 'is-selected' : ''
                                      }`}
                                      onClick={() => setInputBirthYear(preset.y)}
                                    >
                                      {preset.tag}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {!isValidYear ? (
                                <div
                                  className="scroll-sync-block"
                                  style={{ textAlign: 'center', color: 'var(--scroll-title)', cursor: 'default' }}
                                >
                                  Vui lòng nhập năm sinh dương lịch hợp lệ từ <b>1940</b> đến <b>2035</b> để luận giải.
                                </div>
                              ) : (
                                <>
                                  <div className="compat-score-banner">
                                    <div style={{ flex: 1, minWidth: 210 }}>
                                      <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--scroll-heading)' }}>
                                        Năm {compatResult.year} · Tuổi {compatResult.canChi}
                                      </div>
                                      <div style={{ fontSize: 12.5, color: 'var(--scroll-meta)', marginTop: 3 }}>
                                        Bản mệnh: <b>{compatResult.napAmName}</b> (Hành {compatResult.element}) · Đối chiếu: <b>Giáp Tý 1984 (Hải Trung Kim)</b>
                                      </div>
                                      <div
                                        style={{
                                          display: 'inline-block',
                                          marginTop: 6,
                                          padding: '3px 9px',
                                          borderRadius: 999,
                                          background: 'var(--scroll-badge-bg)',
                                          border: '1px solid var(--scroll-accent)',
                                          color: 'var(--scroll-title)',
                                          fontSize: 12,
                                          fontWeight: 700,
                                        }}
                                      >
                                        ✦ {compatResult.verdict}
                                      </div>
                                    </div>

                                    <div className="compat-score-circle">
                                      <span
                                        style={{
                                          fontSize: 19,
                                          fontWeight: 700,
                                          color: 'var(--scroll-title)',
                                          lineHeight: 1,
                                        }}
                                      >
                                        {compatResult.totalScore}%
                                      </span>
                                      <span style={{ fontSize: 10, color: 'var(--scroll-meta)', marginTop: 2 }}>
                                        Độ Hợp
                                      </span>
                                    </div>
                                  </div>

                                  <div className="grid-2-col">
                                    <div className="scroll-sync-block" style={{ cursor: 'default' }}>
                                      <div className="block-title">1. Địa Chi & Thiên Can</div>
                                      <div className="block-meta">{compatResult.chiRelation}</div>
                                      <p className="block-text">{compatResult.canTitle}.</p>
                                    </div>

                                    <div className="scroll-sync-block" style={{ cursor: 'default' }}>
                                      <div className="block-title">2. Ngũ Hành Đối Chiếu Mệnh Kim</div>
                                      <div className="block-meta">{compatResult.elementTitle}</div>
                                      <p className="block-text">{compatResult.elementDesc}</p>
                                    </div>
                                  </div>

                                  <div className="scroll-sync-block" style={{ cursor: 'default' }}>
                                    <div className="block-title">
                                      3. Vai Trò & Gợi Ý Điều Phối Trong Công Việc
                                    </div>
                                    <div className="block-meta">
                                      Vị trí phù hợp: <b>{compatResult.role}</b> · Khối đề xuất:{' '}
                                      <b>{compatResult.dept}</b>
                                    </div>
                                    <p className="block-text">
                                      <b>Điểm mạnh cộng hưởng:</b> {compatResult.strength}
                                    </p>
                                    <p className="block-text" style={{ marginTop: 5, color: 'var(--scroll-title)' }}>
                                      <b>Kim chỉ nam phối hợp:</b> {compatResult.advice}
                                    </p>
                                  </div>
                                </>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="scroll-footer-bar">
                          <div
                            className="footer-status-pill"
                            onClick={() => {
                              if (countdownSec !== null) {
                                playPodcastAtRatio(null);
                              } else if (isPodcastPlaying) {
                                stopAllNarration();
                              } else {
                                playPodcastAtRatio(null);
                              }
                            }}
                            title="Bấm để phát ngay hoặc tạm dừng thuyết minh"
                          >
                            {countdownSec !== null ? (
                              <span>⏳ Luận giải sau {countdownSec}s... (Bấm phát ngay)</span>
                            ) : isPodcastPlaying ? (
                              <span>
                                🔊 Đang luận giải ({formatTime(podcastTime)} /{' '}
                                {formatTime(podcastDuration)})
                              </span>
                            ) : (
                              <span>▶ Nghe luận giải lá số</span>
                            )}
                          </div>

                          <div className="footer-controls">
                            <button
                              type="button"
                              className="footer-btn no-theme-btn"
                              style={{ borderColor: 'var(--scroll-accent)', color: 'var(--scroll-title)' }}
                              onClick={handleOpenInlineCompatTool}
                            >
                              🔮 Tra Cứu Hợp Tuổi
                            </button>
                            <button
                              type="button"
                              className="footer-btn no-theme-btn"
                              onClick={() => setAutoSyncScroll((prev) => !prev)}
                            >
                              {autoSyncScroll ? '⟳ Tự Cuộn: Bật' : '⟳ Tự Cuộn: Tắt'}
                            </button>
                            <button
                              type="button"
                              className="footer-btn no-theme-btn"
                              onClick={() =>
                                setActiveChapter((prev) => Math.max(0, prev - 1))
                              }
                            >
                              ◀ Hồi Trước
                            </button>
                            <button
                              type="button"
                              className="footer-btn no-theme-btn"
                              onClick={() =>
                                setActiveChapter((prev) =>
                                  Math.min(SCROLL_CHAPTERS.length - 1, prev + 1)
                                )
                              }
                            >
                              Hồi Tiếp ▶
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {openPercent > 1 && (
                    <div
                      className="scroll-rod left"
                      style={{
                        left: `${leftRollerLeftPct}%`,
                        width: `${leftRollerWidth}px`,
                      }}
                      onPointerDown={(e) => handleRollerPointerDown(e, 'left')}
                      title="Kéo trục bạc để mở hoặc cuộn quyển trục"
                    >
                      <span className="scroll-rod-cap top" />
                      <span className="ring" />
                      <svg
                        className="silver-dragon-relief no-theme-sync"
                        data-preserve-color="true"
                        viewBox="0 0 36 400"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M18 12 C6 36, 30 62, 16 88 C4 114, 32 142, 18 170 C6 196, 30 226, 16 254 C4 282, 32 310, 18 338 C8 358, 26 376, 18 390"
                          fill="none"
                          stroke="#28313e"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M18 12 C6 36, 30 62, 16 88 C4 114, 32 142, 18 170 C6 196, 30 226, 16 254 C4 282, 32 310, 18 338 C8 358, 26 376, 18 390"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="2"
                          strokeDasharray="6 4"
                          strokeLinecap="round"
                        />
                        <circle cx="16" cy="52" r="5" fill="none" stroke="#28313e" strokeWidth="1.8" />
                        <circle cx="20" cy="142" r="6" fill="none" stroke="#28313e" strokeWidth="1.8" />
                        <circle cx="15" cy="248" r="5.5" fill="none" stroke="#28313e" strokeWidth="1.8" />
                        <circle cx="20" cy="336" r="5" fill="none" stroke="#28313e" strokeWidth="1.8" />
                      </svg>
                      <span className="ring-bottom" />
                      <span className="scroll-rod-cap bottom" />
                    </div>
                  )}

                  {(openPercent > 1 || isAbsorbingIntoBagua) && (
                    <div
                      className="scroll-rod right"
                      style={{
                        left: `${rightRollerLeftPct}%`,
                        width: `${rightRollerWidth}px`,
                      }}
                      onPointerDown={(e) => handleRollerPointerDown(e, 'right')}
                      title="Kéo trục bạc để mở hoặc cuộn quyển trục"
                    >
                      <span className="scroll-rod-cap top" />
                      <span className="ring" />
                      <svg
                        className="silver-dragon-relief no-theme-sync"
                        data-preserve-color="true"
                        viewBox="0 0 36 400"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M18 12 C30 36, 6 62, 20 88 C32 114, 4 142, 18 170 C30 196, 6 226, 20 254 C32 282, 4 310, 18 338 C28 358, 10 376, 18 390"
                          fill="none"
                          stroke="#28313e"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M18 12 C30 36, 6 62, 20 88 C32 114, 4 142, 18 170 C30 196, 6 226, 20 254 C32 282, 4 310, 18 338 C28 358, 10 376, 18 390"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="2"
                          strokeDasharray="6 4"
                          strokeLinecap="round"
                        />
                        <circle cx="20" cy="52" r="5" fill="none" stroke="#28313e" strokeWidth="1.8" />
                        <circle cx="16" cy="142" r="6" fill="none" stroke="#28313e" strokeWidth="1.8" />
                        <circle cx="21" cy="248" r="5.5" fill="none" stroke="#28313e" strokeWidth="1.8" />
                        <circle cx="16" cy="336" r="5" fill="none" stroke="#28313e" strokeWidth="1.8" />
                      </svg>
                      {isScrollOpen && (
                        <button
                          type="button"
                          className="right-roller-cord-btn no-theme-btn"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={handleCloseScrollByCord}
                          title="Bấm vào dây lụa để cuộn lại và thu vào vòng Bát Quái"
                          aria-label="Cuộn lại"
                        >
                          <span className="right-roller-cord-band">
                            <span className="right-roller-cord-knot" />
                          </span>
                          <span className="right-roller-cord-tassels">
                            <span className="right-roller-cord-strand" />
                            <span className="right-roller-cord-strand short" />
                          </span>
                          <span className="right-roller-cord-label">Cuộn Lại</span>
                        </button>
                      )}
                      <span className="ring-bottom" />
                      <span className="scroll-rod-cap bottom" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </BentoCard>
      </div>

      <AudioHeadphoneNoticeModal
        isOpen={isAudioNoticeOpen}
        context="horoscope"
        onConfirmWithAudio={handleConfirmOpenScrollWithAudio}
        onConfirmMuted={handleConfirmOpenScrollMuted}
        onCancel={() => setIsAudioNoticeOpen(false)}
      />
    </>
  );
};

export default HoroscopeView;
