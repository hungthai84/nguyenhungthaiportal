'use client';

import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';

/* ============================================================================
 * DỮ LIỆU BẢN ĐỒ TỬ VI & PHONG THỦY SỰ NGHIỆP – NGUYỄN HÙNG THÁI (GIÁP TÝ 1984)
 * ============================================================================ */
const PODCAST_MP3_URL =
  'https://cdn.scena.ai/project/9626/b40b848d5a2ad108760073e8c64bd80f963850ab7e79c19af228c82a83f6419d.mp3';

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

interface ScrollChapter {
  id: number;
  shortTitle: string;
  title: string;
  subtitle: string;
  startRatio: number;
  endRatio: number;
}

const SCROLL_CHAPTERS: ScrollChapter[] = [
  { id: 0, shortTitle: 'I. Bản Mệnh', title: '1. Hồ Sơ Bản Mệnh Nguyễn Hùng Thái', subtitle: 'Giáp Tý 1984 · Hải Trung Kim · Đoài Kim', startRatio: 0.0, endRatio: 0.18 },
  { id: 1, shortTitle: 'II. Quản Trị', title: '2. Phong Cách Quản Trị (4 Trụ Cột)', subtitle: 'Tam Hợp Thân - Tý - Thìn · Kim Tứ Cục', startRatio: 0.18, endRatio: 0.35 },
  { id: 2, shortTitle: 'III. 6 Cung', title: '3. Chân Dung Công Việc & Triết Lý Lãnh Đạo', subtitle: '6 Cung Cốt Lõi & 6 Kim Chỉ Nam Điều Hành', startRatio: 0.35, endRatio: 0.52 },
  { id: 3, shortTitle: 'IV. Ngũ Hành', title: '4. Kỹ Năng Ngũ Hành – Quản Trị Đa Chiều', subtitle: 'Kim · Thủy · Mộc · Hỏa · Thổ · Hợp Nhất', startRatio: 0.52, endRatio: 0.68 },
  { id: 4, shortTitle: 'V. Tương Hợp', title: '5. Ma Trận Tương Hợp Công Việc (Giáp Tý 1984)', subtitle: '12 Con Giáp & 4 Khối Phòng Ban Chức Năng', startRatio: 0.68, endRatio: 0.86 },
  { id: 5, shortTitle: 'VI. Tổng Luận', title: '6. Tổng Luận Lá Số Tử Vi Trong Sự Nghiệp', subtitle: 'Hải Trung Kim · Quan Lộc · Đòn Bẩy Công Nghệ', startRatio: 0.86, endRatio: 1.001 },
  { id: 6, shortTitle: 'VII. Tra Cứu', title: '7. Ma Trận Con Giáp & Tra Cứu Hợp Tuổi', subtitle: 'Đối Chiếu Trực Tiếp Với Giáp Tý 1984 (Hải Trung Kim)', startRatio: 1.01, endRatio: 1.02 },
];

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

const THIEN_CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'] as const;
const DIA_CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'] as const;
type DiaChiKey = (typeof DIA_CHI)[number];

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

const CHI_WORK_PROFILES: Record<
  DiaChiKey,
  {
    relation: string;
    scoreDelta: number;
    role: string;
    strength: string;
    advice: string;
    dept: string;
  }
> = {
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

function evaluateWorkCompatibility(rawYear: string | number) {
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

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function playScrollChime(isOpening: boolean) {
  try {
    const win = window as Window & { webkitAudioContext?: typeof AudioContext };
    const AudioCtx = window.AudioContext || win.webkitAudioContext;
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
  } catch {
    // Bỏ qua nếu trình duyệt chặn audio tự động
  }
}

function triggerRod3DExplosion(rodEl: HTMLDivElement | null, side: 'left' | 'right') {
  if (!rodEl) return;

  rodEl.classList.remove('is-exploding-3d');
  void rodEl.offsetWidth;
  rodEl.classList.add('is-exploding-3d');

  const oldBurst = rodEl.querySelector('.rod-3d-burst-layer');
  if (oldBurst) oldBurst.remove();

  const burstLayer = document.createElement('div');
  burstLayer.className = 'rod-3d-burst-layer';
  burstLayer.setAttribute('aria-hidden', 'true');

  const wave = document.createElement('div');
  wave.className = 'rod-3d-shockwave';
  burstLayer.appendChild(wave);

  const dirSign = side === 'left' ? -1 : 1;
  const shardCount = 18;
  for (let i = 0; i < shardCount; i++) {
    const shard = document.createElement('div');
    shard.className = 'rod-3d-shard';

    const angle = (Math.PI * 2 * i) / shardCount + (Math.random() - 0.5) * 0.45;
    const spread = 58 + Math.random() * 88;
    const tx = Math.cos(angle) * spread + dirSign * (24 + Math.random() * 34);
    const ty = Math.sin(angle) * spread + (Math.random() - 0.5) * 50;
    const tz = 75 + Math.random() * 125;
    const dur = (0.52 + Math.random() * 0.28).toFixed(2);
    const w = Math.floor(8 + Math.random() * 10);
    const h = Math.floor(4 + Math.random() * 6);

    shard.style.setProperty('--tx', `${tx.toFixed(1)}px`);
    shard.style.setProperty('--ty', `${ty.toFixed(1)}px`);
    shard.style.setProperty('--tz', `${tz.toFixed(1)}px`);
    shard.style.setProperty('--rx', `${Math.floor(140 + Math.random() * 320)}deg`);
    shard.style.setProperty('--ry', `${Math.floor(180 + Math.random() * 360)}deg`);
    shard.style.setProperty('--rz', `${Math.floor(90 + Math.random() * 270)}deg`);
    shard.style.setProperty('--shard-dur', `${dur}s`);
    shard.style.setProperty('--shard-w', `${w}px`);
    shard.style.setProperty('--shard-h', `${h}px`);

    burstLayer.appendChild(shard);
  }

  rodEl.appendChild(burstLayer);

  window.setTimeout(() => {
    if (burstLayer.parentNode === rodEl) {
      burstLayer.remove();
    }
    rodEl.classList.remove('is-exploding-3d');
  }, 740);
}

/* ============================================================================
 * COMPONENT PHỤ TRỢ: KHÁNH BẠC & TUA RUA CỦA TRỤC CUỘN
 * ============================================================================ */
function ScrollRodPendant() {
  return (
    <div className="scroll-rod-pendant" aria-hidden="true">
      <span className="scroll-rod-pendant-chain" />
      <svg className="scroll-rod-pendant-medallion" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="15" fill="rgba(15, 23, 42, 0.88)" stroke="#e2e8f0" strokeWidth="2.4" />
        <circle cx="18" cy="18" r="10.5" fill="none" stroke="#cbd5e1" strokeWidth="1.4" />
        <path d="M18 4 V32 M4 18 H32 M11 11 H25 V25 H11 Z" fill="none" stroke="#f8fafc" strokeWidth="1.6" />
      </svg>
      <svg className="scroll-rod-pendant-tassel-svg" viewBox="0 0 36 48">
        <path d="M13 0 H23 L25 7 H11 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="0.8" />
        <path d="M12 7 C11 22, 8 36, 4 46" fill="none" stroke="#94a3b8" strokeWidth="1.4" />
        <path d="M14 7 C13 22, 11 36, 8 47" fill="none" stroke="#e2e8f0" strokeWidth="1.4" />
        <path d="M17 7 C16 23, 14 37, 12 48" fill="none" stroke="#f8fafc" strokeWidth="1.5" />
        <path d="M19 7 C19 23, 18 37, 17 48" fill="none" stroke="#cbd5e1" strokeWidth="1.4" />
        <path d="M22 7 C22 22, 22 36, 22 47" fill="none" stroke="#94a3b8" strokeWidth="1.4" />
        <path d="M24 7 C25 22, 26 35, 27 45" fill="none" stroke="#64748b" strokeWidth="1.3" />
      </svg>
    </div>
  );
}

export interface HoroscopeScrollExperienceProps {
  isDark: boolean;
  isActiveSlide?: boolean;
}

/* ============================================================================
 * COMPONENT CHÍNH: TRẢI NGHIỆM LA BÀN & THIÊN THƯ (THẺ CHÍNH TỬ VI 1)
 * ============================================================================ */
export const HoroscopeScrollExperience: React.FC<HoroscopeScrollExperienceProps> = ({
  isDark,
  isActiveSlide = true,
}) => {
  const [openPercent, setOpenPercent] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [isAbsorbingIntoBagua, setIsAbsorbingIntoBagua] = useState(false);
  const [isScrollConfirmed, setIsScrollConfirmed] = useState(false);
  const [selectedZodiacChi, setSelectedZodiacChi] = useState('Thân');
  const [zodiacFilter, setZodiacFilter] = useState('all');
  const [searchedBirthYear, setSearchedBirthYear] = useState('');
  const [inputBirthYear, setInputBirthYear] = useState('');
  const [countdownSec, setCountdownSec] = useState<number | null>(null);
  const [isPodcastPlaying, setIsPodcastPlaying] = useState(false);
  const [podcastTime, setPodcastTime] = useState(0);
  const [podcastDuration, setPodcastDuration] = useState(0);
  const [autoSyncScroll, setAutoSyncScroll] = useState(true);
  const [fallbackTick, setFallbackTick] = useState(0);
  const [scrollScale, setScrollScale] = useState<number>(1);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrollFrameRef = useRef<HTMLDivElement | null>(null);
  const scrollParchmentRef = useRef<HTMLDivElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const leftRodRef = useRef<HTMLDivElement | null>(null);
  const rightRodRef = useRef<HTMLDivElement | null>(null);
  const baguaCoreVideoRef = useRef<HTMLVideoElement | null>(null);
  const baguaTwinFishVideoRef = useRef<HTMLVideoElement | null>(null);

  const countdownTimerRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const fallbackIntervalRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    side: 'left' | 'right';
    startX: number;
    startPercent: number;
    frameWidth: number;
    moved: boolean;
  } | null>(null);

  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  const isActiveSlideRef = useRef(isActiveSlide);
  isActiveSlideRef.current = isActiveSlide;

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
  };

  // Đảm bảo các video tại tâm La Bàn tự phát (autoplay) và lặp lại (loop) ổn định
  useEffect(() => {
    const cleanups: Array<() => void> = [];
    [baguaCoreVideoRef.current, baguaTwinFishVideoRef.current].forEach((vid) => {
      if (!vid) return;
      vid.autoplay = true;
      vid.loop = true;
      vid.muted = true;
      vid.playsInline = true;
      if (vid.src !== BAGUA_CORE_VIDEO_URL) {
        vid.src = BAGUA_CORE_VIDEO_URL;
      }
      const tryPlay = () => {
        const p = vid.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      };
      const onEnded = () => {
        vid.currentTime = 0;
        tryPlay();
      };
      vid.addEventListener('ended', onEnded);
      vid.addEventListener('canplay', tryPlay, { once: true });
      tryPlay();
      cleanups.push(() => {
        vid.removeEventListener('ended', onEnded);
        vid.removeEventListener('canplay', tryPlay);
      });
    });
    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  // Bầu trời tinh tú & chòm sao trên Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    interface Star {
      x: number;
      y: number;
      radius: number;
      alpha: number;
      twinkleSpeed: number;
      phase: number;
      depth: number;
      color: string;
      isCrossFlare: boolean;
    }
    interface ShootingStar {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      length: number;
    }
    let stars: Star[] = [];
    const shootingStars: ShootingStar[] = [];
    let rafId = 0;
    const pointerOffset = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const CONSTELLATIONS = [
      {
        color: 'rgba(186, 230, 253, 0.24)',
        starColor: '#bae6fd',
        points: [
          { x: 0.11, y: 0.16, r: 2.2, label: 'Thiên Xu' },
          { x: 0.15, y: 0.20, r: 2.0, label: 'Thiên Tuyền' },
          { x: 0.19, y: 0.24, r: 1.9, label: 'Thiên Cơ' },
          { x: 0.23, y: 0.27, r: 2.1, label: 'Thiên Quyền' },
          { x: 0.27, y: 0.22, r: 2.3, label: 'Ngọc Hành' },
          { x: 0.31, y: 0.17, r: 2.2, label: 'Khai Dương' },
          { x: 0.35, y: 0.21, r: 2.4, label: 'Dao Quang' },
        ],
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [3, 6],
        ],
      },
      {
        color: 'rgba(240, 198, 116, 0.24)',
        starColor: '#f0c674',
        points: [
          { x: 0.74, y: 0.18, r: 2.5, label: 'Tử Vi' },
          { x: 0.79, y: 0.15, r: 1.9 },
          { x: 0.84, y: 0.21, r: 2.0 },
          { x: 0.81, y: 0.27, r: 1.9 },
          { x: 0.75, y: 0.25, r: 1.8 },
        ],
        edges: [
          [0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2],
        ],
      },
      {
        color: 'rgba(125, 211, 252, 0.22)',
        starColor: '#7dd3fc',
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
        starColor: '#e2e8f0',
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
      const count = Math.min(220, Math.max(85, Math.floor((width * height) / 7200)));
      const palette = ['#ffffff', '#bae6fd', '#f0c674', '#a8fbff', '#fde68a'];
      stars = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.6 + Math.random() * 1.65,
        alpha: 0.25 + Math.random() * 0.72,
        twinkleSpeed: 0.015 + Math.random() * 0.035,
        phase: Math.random() * Math.PI * 2,
        depth: 0.2 + Math.random() * 0.85,
        color: palette[idx % palette.length],
        isCrossFlare: idx % 19 === 0,
      }));
    }

    function resizeCanvas() {
      if (!canvas || !ctx) return;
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

    function drawFourPointStar(cx: number, cy: number, r: number, color: string, alpha: number) {
      if (!ctx) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = r * 5;

      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.75, 0, Math.PI * 2);
      ctx.fill();

      const spike = r * 3.4;
      const inner = r * 0.32;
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
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();
    }

    function drawStarfield(t: number, isDarkTheme: boolean) {
      if (!ctx) return;
      const px = pointerOffset.x;
      const py = pointerOffset.y;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = 0.55 + 0.45 * Math.sin(t * (s.twinkleSpeed * 60) + s.phase);
        const alpha = Math.min(1, s.alpha * twinkle * (isDarkTheme ? 1 : 0.72));
        const sx = (s.x + px * s.depth + width) % width;
        const sy = (s.y + py * s.depth + height) % height;

        if (s.isCrossFlare) {
          drawFourPointStar(sx, sy, s.radius, isDarkTheme ? s.color : '#3b82f6', alpha);
        } else {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = isDarkTheme ? s.color : '#1e3a8a';
          ctx.beginPath();
          ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    function drawConstellations(t: number, isDarkTheme: boolean) {
      if (!ctx) return;
      const px = pointerOffset.x * 0.45;
      const py = pointerOffset.y * 0.45;

      CONSTELLATIONS.forEach((con, cIdx) => {
        const pulse = 0.65 + 0.35 * Math.sin(t * 1.1 + cIdx * 1.7);

        ctx.save();
        ctx.strokeStyle = isDarkTheme ? con.color : 'rgba(37, 99, 235, 0.28)';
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
          const starAlpha = Math.min(1, (0.68 + 0.32 * Math.sin(t * 2.2 + pIdx + cIdx)) * pulse);
          drawFourPointStar(
            cx,
            cy,
            pt.r,
            isDarkTheme ? con.starColor : '#2563eb',
            isDarkTheme ? starAlpha : starAlpha * 0.75
          );

          if ('label' in pt && pt.label && width >= 640) {
            ctx.save();
            ctx.font = '600 10.5px Play, sans-serif';
            ctx.fillStyle = isDarkTheme
              ? 'rgba(226, 232, 240, 0.58)'
              : 'rgba(30, 41, 59, 0.52)';
            ctx.fillText(pt.label, cx + 8, cy + 3);
            ctx.restore();
          }
        });
      });
    }

    function drawShootingStars() {
      if (!ctx) return;
      if (Math.random() < 0.0045) {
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

    function renderFrame(timeMs: number) {
      if (!ctx) return;
      const t = timeMs * 0.001;
      pointerOffset.x += (pointerOffset.targetX - pointerOffset.x) * 0.05;
      pointerOffset.y += (pointerOffset.targetY - pointerOffset.y) * 0.05;

      ctx.clearRect(0, 0, width, height);
      drawStarfield(t, isDarkRef.current);
      drawConstellations(t, isDarkRef.current);
      drawShootingStars();

      rafId = requestAnimationFrame(renderFrame);
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (!width || !height) return;
      pointerOffset.targetX = ((e.clientX / width) - 0.5) * -18;
      pointerOffset.targetY = ((e.clientY / height) - 0.5) * -18;
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resizeCanvas) : null;
    if (ro && rootRef.current) ro.observe(rootRef.current);
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    resizeCanvas();
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  const stopAllNarration = useCallback(() => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setCountdownSec(null);

    if (fallbackIntervalRef.current !== null) {
      window.clearInterval(fallbackIntervalRef.current);
      fallbackIntervalRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech synthesis errors
      }
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPodcastPlaying(false);
  }, []);

  useEffect(() => {
    if (!isActiveSlide) {
      stopAllNarration();
    }
  }, [isActiveSlide, stopAllNarration]);

  useEffect(() => {
    return () => {
      stopAllNarration();
    };
  }, [stopAllNarration]);

  const startFallbackVietnameseSpeech = useCallback(() => {
    setIsPodcastPlaying(true);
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
        // Ignore speech synthesis errors
      }
    }

    if (fallbackIntervalRef.current !== null) {
      window.clearInterval(fallbackIntervalRef.current);
    }
    fallbackIntervalRef.current = window.setInterval(() => {
      setFallbackTick((prevTick) => {
        const nextTick = prevTick + 1;
        const nextChapter = Math.floor(nextTick / 6) % SCROLL_CHAPTERS.length;
        if (stateRef.current.autoSyncScroll && nextChapter !== stateRef.current.activeChapter) {
          setActiveChapter(nextChapter);
        }
        return nextTick;
      });
    }, 3200);
  }, []);

  const playPodcastAtRatio = useCallback(
    (targetRatio: number | null = null) => {
      if (countdownTimerRef.current !== null) {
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
    if (audioRef.current) {
      audioRef.current.load();
    }

    let remaining = 3;
    setCountdownSec(3);

    countdownTimerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        setCountdownSec(remaining);
      } else {
        if (countdownTimerRef.current !== null) {
          window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setCountdownSec(null);
        playPodcastAtRatio(null);
      }
    }, 1000);
  }, [stopAllNarration, playPodcastAtRatio]);

  const jumpToSegment = useCallback(
    (chapterId: number, segIdx: number) => {
      const ch = SCROLL_CHAPTERS[chapterId] || SCROLL_CHAPTERS[0];
      setActiveChapter(chapterId);
      const targetRatio =
        ch.startRatio + ((segIdx + 0.05) / 6) * (ch.endRatio - ch.startRatio);
      playPodcastAtRatio(targetRatio);
    },
    [playPodcastAtRatio]
  );

  const animateOpenPercent = useCallback((targetPercent: number, onDone?: () => void) => {
    if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
    const startVal = stateRef.current.openPercent;
    const duration = 680;
    const startTime = performance.now();

    function step(now: number) {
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

  const openScrollFromBagua = useCallback(
    (requireNotice = true) => {
      if (stateRef.current.openPercent > 55) return;
      playScrollChime(true);
      setIsAbsorbingIntoBagua(false);
      setIsScrollConfirmed(!requireNotice);
      animateOpenPercent(100);
    },
    [animateOpenPercent]
  );

  const closeScrollByCord = useCallback(() => {
    playScrollChime(false);
    stopAllNarration();
    setIsAbsorbingIntoBagua(true);
    setIsScrollConfirmed(false);
    animateOpenPercent(0, () => {
      window.setTimeout(() => {
        setIsAbsorbingIntoBagua(false);
      }, 420);
    });
  }, [stopAllNarration, animateOpenPercent]);

  const turnScrollChapter = useCallback((direction: number) => {
    if (stateRef.current.openPercent <= 55 || !stateRef.current.isScrollConfirmed) return;
    const total = SCROLL_CHAPTERS.length;
    setActiveChapter((prev) => (prev + direction + total) % total);

    const activeRod = direction > 0 ? rightRodRef.current : leftRodRef.current;
    const parchmentEl = scrollParchmentRef.current;
    const animClass = direction > 0 ? 'is-page-next' : 'is-page-prev';

    triggerRod3DExplosion(activeRod, direction > 0 ? 'right' : 'left');

    if (activeRod) {
      activeRod.classList.remove('is-clicked');
      void activeRod.offsetWidth;
      activeRod.classList.add('is-clicked');
    }

    if (parchmentEl) {
      parchmentEl.classList.remove('is-page-next', 'is-page-prev');
      void parchmentEl.offsetWidth;
      parchmentEl.classList.add(animClass);
    }

    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, []);

  // Kéo / bấm hai trục cuộn & phím tắt bàn phím (Escape để cuộn lại khi đang mở Thiên Thư)
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const dragState = dragStateRef.current;
      if (!dragState) return;
      const dx = e.clientX - dragState.startX;
      if (Math.abs(dx) > 6) dragState.moved = true;
      if (!dragState.moved) return;

      const deltaPct =
        ((dragState.side === 'right' ? dx : -dx) / (dragState.frameWidth * 0.44)) * 100;
      setOpenPercent(Math.max(0, Math.min(100, dragState.startPercent + deltaPct)));
    };

    const handlePointerUp = () => {
      const currentDrag = dragStateRef.current;
      if (!currentDrag) return;
      dragStateRef.current = null;

      if (!currentDrag.moved) {
        if (stateRef.current.openPercent > 55) {
          turnScrollChapter(currentDrag.side === 'right' ? 1 : -1);
        }
        return;
      }

      if (stateRef.current.openPercent >= 42) {
        const wasClosed = currentDrag.startPercent < 30;
        animateOpenPercent(100);
        if (wasClosed && stateRef.current.isScrollConfirmed) {
          startThreeSecondCountdown();
        }
      } else {
        closeScrollByCord();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isActiveSlideRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      if (e.key === 'Escape' && stateRef.current.openPercent > 55) {
        e.stopPropagation();
        closeScrollByCord();
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('keydown', handleKeyDown);
      if (countdownTimerRef.current !== null) window.clearInterval(countdownTimerRef.current);
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
      if (fallbackIntervalRef.current !== null) window.clearInterval(fallbackIntervalRef.current);
    };
  }, [turnScrollChapter, animateOpenPercent, startThreeSecondCountdown, closeScrollByCord]);

  const startRodPointer = (e: React.PointerEvent<HTMLDivElement>, side: 'left' | 'right') => {
    e.stopPropagation();
    const rect = scrollFrameRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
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
    const hexagrams: React.ReactNode[] = [];
    for (let idx = 0; idx < 64; idx++) {
      const angle = (idx * 360) / 64;
      const lines: React.ReactNode[] = [];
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

    const degrees: React.ReactNode[] = [];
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
      <g className="spin-ccw-luopan">
        <circle cx="250" cy="250" r="244" fill="none" stroke="var(--luopan-ink-mid)" strokeWidth="1.2" />
        <circle cx="250" cy="250" r="222" fill="none" stroke="var(--luopan-ink-soft)" strokeWidth="0.9" />
        {hexagrams}
        <circle cx="250" cy="250" r="203" fill="none" stroke="var(--luopan-ink-soft)" strokeWidth="0.9" />
        {degrees}
      </g>
    );
  }, []);

  const mid24TermsSvgContent = useMemo(() => {
    const elements = ['水', '土', '木', '火', '金'];
    return (
      <g className="spin-cw-luopan">
        <circle cx="250" cy="250" r="196" fill="none" stroke="var(--luopan-ink-mid)" strokeWidth="1" />
        <circle cx="250" cy="250" r="174" fill="none" stroke="var(--luopan-ink-soft)" strokeWidth="0.8" />
        <circle cx="250" cy="250" r="152" fill="none" stroke="var(--luopan-ink-soft)" strokeWidth="0.8" />
        {TWENTY_FOUR_SOLAR_TERMS.map((term, idx) => {
          const angle = idx * 15;
          return (
            <g key={term} transform={`rotate(${angle} 250 250)`}>
              <line x1="250" y1="54" x2="250" y2="98" stroke="var(--luopan-ink-faint)" strokeWidth="0.7" />
              <text x="250" y="68" textAnchor="middle" fill="var(--luopan-ink)" fontSize="7.4" fontWeight="700">
                {elements[idx % 5]}
              </text>
              <text x="250" y="89" textAnchor="middle" fill="var(--luopan-ink-mid)" fontSize="5.4" fontWeight="700">
                {term}
              </text>
            </g>
          );
        })}
      </g>
    );
  }, []);

  const inner24MountainsSvgContent = useMemo(() => {
    return (
      <g className="spin-ccw-luopan">
        <circle cx="250" cy="250" r="148" fill="none" stroke="var(--luopan-ink)" strokeWidth="1.2" />
        <circle cx="250" cy="250" r="125" fill="none" stroke="var(--luopan-ink-mid)" strokeWidth="0.9" />
        <circle cx="250" cy="250" r="108" fill="none" stroke="var(--luopan-ink-soft)" strokeWidth="0.8" />
        {TWENTY_FOUR_MOUNTAINS.map((char, idx) => {
          const angle = idx * 15;
          return (
            <g key={`${char}-${idx}`} transform={`rotate(${angle} 250 250)`}>
              <line x1="250" y1="102" x2="250" y2="142" stroke="var(--luopan-ink-faint)" strokeWidth="0.75" />
              <text x="250" y="118" textAnchor="middle" fill="var(--luopan-ink)" fontSize="11" fontWeight="700">
                {char}
              </text>
              <text x="250" y="136" textAnchor="middle" fill="var(--luopan-ink-mid)" fontSize="6.2" fontWeight="700">
                {idx % 2 === 0 ? 'Dương' : 'Âm'}
              </text>
            </g>
          );
        })}
      </g>
    );
  }, []);

  const coreBaguaSvgContent = useMemo(() => {
    return (
      <>
        <defs>
          <filter id="luopanCoreGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle cx="250" cy="250" r="122" fill="rgba(3, 4, 6, 0.22)" stroke="#ffffff" strokeWidth="1.6" filter="url(#luopanCoreGlow)" />
        <circle cx="250" cy="250" r="90" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
        <g className="spin-ccw-luopan">
          {BAGUA_TRIGRAM_LINES.map((trigram, idx) => {
            const angle = idx * 45;
            return (
              <g key={idx} transform={`rotate(${angle} 250 250)`}>
                {trigram.map((solid, lIdx) => {
                  const y = 136 + lIdx * 5.6;
                  if (solid) {
                    return (
                      <line key={lIdx} x1="238" y1={y} x2="262" y2={y} stroke="#ffffff" strokeWidth="2.8" strokeLinecap="square" />
                    );
                  }
                  return (
                    <g key={lIdx}>
                      <line x1="238" y1={y} x2="248" y2={y} stroke="#ffffff" strokeWidth="2.8" strokeLinecap="square" />
                      <line x1="252" y1={y} x2="262" y2={y} stroke="#ffffff" strokeWidth="2.8" strokeLinecap="square" />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </g>
        <g className="spin-core-yinyang" filter="url(#luopanCoreGlow)" opacity="0.88">
          <circle cx="250" cy="250" r="84" fill="none" stroke="#ffffff" strokeWidth="2.2" />
          <path
            d="M250 166 A84 84 0 0 1 250 334 A42 42 0 0 1 250 250 A42 42 0 0 0 250 166 Z"
            fill="rgba(255, 255, 255, 0.24)"
          />
          <path
            d="M250 166 A84 84 0 0 0 250 334 A42 42 0 0 1 250 250 A42 42 0 0 0 250 166 Z"
            fill="rgba(5, 6, 8, 0.28)"
          />
          <circle cx="250" cy="208" r="12" fill="rgba(5, 6, 8, 0.78)" stroke="#ffffff" strokeWidth="1.2" />
          <circle cx="250" cy="292" r="12" fill="rgba(255, 255, 255, 0.92)" stroke="#090d16" strokeWidth="1.2" />
        </g>
      </>
    );
  }, []);

  const watermarkSvgContent = useMemo(() => {
    return (
      <g style={{ transformOrigin: '100px 100px', animation: 'horoscopeSpinCWLuopan 90s linear infinite' }}>
        <circle cx="100" cy="100" r="92" fill="none" stroke="var(--scroll-meta)" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="100" cy="100" r="76" fill="none" stroke="var(--scroll-ornament)" strokeWidth="0.9" />
        <circle cx="100" cy="100" r="56" fill="none" stroke="var(--scroll-meta)" strokeWidth="0.8" />
        {BAGUA_TRIGRAM_LINES.map((trigram, idx) => {
          const angle = idx * 45;
          return (
            <g key={idx} transform={`rotate(${angle} 100 100)`}>
              {trigram.map((solid, lIdx) => {
                const y = 30 + lIdx * 4.5;
                if (solid) {
                  return <line key={lIdx} x1="91" y1={y} x2="109" y2={y} stroke="var(--luopan-ink)" strokeWidth="2" />;
                }
                return (
                  <g key={lIdx}>
                    <line x1="91" y1={y} x2="98.5" y2={y} stroke="var(--luopan-ink)" strokeWidth="2" />
                    <line x1="101.5" y1={y} x2="109" y2={y} stroke="var(--luopan-ink)" strokeWidth="2" />
                  </g>
                );
              })}
            </g>
          );
        })}
        <circle cx="100" cy="100" r="34" fill="none" stroke="var(--luopan-ink)" strokeWidth="1.2" />
        <path d="M100 66 A34 34 0 0 1 100 134 A17 17 0 0 1 100 100 A17 17 0 0 0 100 66 Z" fill="var(--luopan-ink)" />
      </g>
    );
  }, []);

  // Tính toán kích thước hình học cuộn giấy & hai trục cuộn
  const isScrollOpen = openPercent > 55;
  const ratio = openPercent / 100;
  const halfSpanPct = 3.5 + ratio * 43.2;
  const leftRollerLeftPct = 50 - halfSpanPct;
  const rightRollerLeftPct = 50 + halfSpanPct;
  const paperWidthPct = Math.max(0, halfSpanPct * 2 - 2.2);

  const currentChapter = SCROLL_CHAPTERS[activeChapter] || SCROLL_CHAPTERS[0];

  const getActiveSegmentInChapter = (chapterObj: ScrollChapter) => {
    if (openPercent <= 55 || !isPodcastPlaying) return -1;
    if (podcastDuration > 0) {
      const pRatio = Math.min(0.999, Math.max(0, podcastTime / podcastDuration));
      const span = Math.max(0.01, chapterObj.endRatio - chapterObj.startRatio);
      const localRatio = Math.min(0.999, Math.max(0, (pRatio - chapterObj.startRatio) / span));
      return Math.floor(localRatio * 6);
    }
    return fallbackTick % 6;
  };

  const activeSeg = getActiveSegmentInChapter(currentChapter);

  const renderChapterBody = () => {
    if (!isScrollConfirmed) {
      return (
        <div
          className="scroll-sync-block scroll-content-reveal"
          style={{
            cursor: 'default',
            borderLeft: '4px solid var(--scroll-accent)',
            background: 'var(--scroll-speaking-bg)',
          }}
        >
          <div className="block-title">📜 Mục 0 · Xác Nhận Khai Mở Thiên Thư</div>
          <div className="block-meta">
            Bản đồ Tử Vi &amp; Phong Thủy Sự Nghiệp – Nguyễn Hùng Thái (Giáp Tý 1984 · Hải Trung Kim)
          </div>
          <p className="block-text" style={{ marginTop: 6 }}>
            Chào mừng bạn khai mở quyển trục <b>Thiên Thư</b>. Vui lòng chọn hình thức trải nghiệm bên dưới để mở khóa toàn bộ <b>7 hồi luận giải chi tiết</b> (Bản Mệnh, Quản Trị, 6 Cung Sự Nghiệp, Kỹ Năng Ngũ Hành, Ma Trận Tương Hợp &amp; Tra Cứu Hợp Tuổi):
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 14 }}>
            <button
              type="button"
              className="notice-primary-btn"
              onClick={(e) => {
                e.stopPropagation();
                setIsScrollConfirmed(true);
                setActiveChapter(0);
                startThreeSecondCountdown();
              }}
            >
              🔊 Xác Nhận &amp; Nghe Luận Giải (3s)
            </button>
            <button
              type="button"
              className="footer-btn"
              style={{ padding: '8px 14px', fontSize: 13 }}
              onClick={(e) => {
                e.stopPropagation();
                setIsScrollConfirmed(true);
                setActiveChapter(0);
                stopAllNarration();
              }}
            >
              🔇 Xác Nhận &amp; Đọc Yên Lặng
            </button>
          </div>
        </div>
      );
    }

    const segBadge = (idx: number) =>
      activeSeg === idx ? <span className="speaking-badge">🔊 Đang đọc</span> : null;
    const segCls = (idx: number) => `scroll-sync-block ${activeSeg === idx ? 'is-speaking' : ''}`;

    if (activeChapter === 0) {
      return (
        <>
          <div data-jump-seg="0" className={segCls(0)} onClick={() => jumpToSegment(0, 0)}>
            {segBadge(0)}
            <div className="block-title">Châm Ngôn Lãnh Đạo Cốt Lõi</div>
            <p className="block-text" style={{ color: 'var(--scroll-heading)', fontWeight: 700 }}>
              {HERO_MOTTO}
            </p>
          </div>

          <div className="grid-2-col">
            {CORE_PROFILE_ITEMS.slice(0, 3).map((item, idx) => (
              <div
                key={item.label}
                data-jump-seg={idx + 1}
                className={segCls(idx + 1)}
                onClick={() => jumpToSegment(0, idx + 1)}
              >
                {segBadge(idx + 1)}
                <div className="block-title">{item.label}</div>
                <div className="block-meta">{item.value}</div>
                <p className="block-text">{item.meaning}</p>
              </div>
            ))}
          </div>

          <div data-jump-seg="4" className={segCls(4)} onClick={() => jumpToSegment(0, 4)}>
            {segBadge(4)}
            <div className="block-title">Nạp Âm &amp; La Bàn Bát Quái – 4 Hướng Cát Khí (Tây Tứ Mệnh)</div>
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
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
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

          <div data-jump-seg="5" className={segCls(5)} onClick={() => jumpToSegment(0, 5)}>
            {segBadge(5)}
            <div className="block-title">6 Câu Châm Ngôn Tổng Hợp Từ Triết Lý Lãnh Đạo</div>
            <ul className="bullet-list" style={{ listStyle: 'none', paddingLeft: 0 }}>
              {LEADERSHIP_QUOTES.map((q) => (
                <li key={q} style={{ marginBottom: 4 }}>
                  {q}
                </li>
              ))}
            </ul>
          </div>
        </>
      );
    }

    if (activeChapter === 1) {
      return (
        <div className="grid-2-col">
          {MANAGEMENT_PILLARS.map((pillar, idx) => (
            <div
              key={pillar.code}
              data-jump-seg={idx}
              className={segCls(idx)}
              onClick={() => jumpToSegment(1, idx)}
            >
              {segBadge(idx)}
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
      );
    }

    if (activeChapter === 2) {
      return (
        <>
          <div className="block-title" style={{ marginBottom: 6 }}>
            A. 6 Cung Cốt Lõi Vận Hành Sự Nghiệp (Tử Vi Thực Chiến)
          </div>
          <div className="grid-2-col">
            {SIX_CAREER_PALACES.map((palace, idx) => (
              <div
                key={palace.name}
                data-jump-seg={idx}
                className={segCls(idx)}
                onClick={() => jumpToSegment(2, idx)}
              >
                {segBadge(idx)}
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
              B. 6 Trụ Cột Triết Lý Lãnh Đạo &amp; Hành Động (Kim Chỉ Nam Điều Hành)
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
      );
    }

    if (activeChapter === 3) {
      return (
        <div className="grid-2-col">
          {FIVE_ELEMENTS_SKILLS.map((el, idx) => {
            const titleColor = isDark ? el.darkAccent : el.accent;
            return (
              <div
                key={el.element}
                data-jump-seg={idx}
                className={segCls(idx)}
                onClick={() => jumpToSegment(3, idx)}
              >
                {segBadge(idx)}
                <div className="block-title" style={{ color: titleColor }}>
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
            );
          })}
        </div>
      );
    }

    if (activeChapter === 4) {
      return (
        <>
          <div className="block-title" style={{ marginBottom: 6 }}>
            A. Tương Hợp 12 Con Giáp (Tam Hợp · Lục Hợp · Bình Hòa · Điều Phối)
          </div>
          <div className="grid-2-col">
            {ZODIAC_HIGH_COMPATIBILITY.map((z, idx) => (
              <div
                key={z.name}
                data-jump-seg={idx}
                className={segCls(idx)}
                onClick={() => jumpToSegment(4, idx)}
              >
                {segBadge(idx)}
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
              data-jump-seg={idx + 3}
              className={segCls(idx + 3)}
              onClick={() => jumpToSegment(4, idx + 3)}
            >
              {segBadge(idx + 3)}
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
            id="jumpToCompatCard"
            className="scroll-sync-block"
            style={{
              marginTop: 6,
              borderColor: 'var(--scroll-accent)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
            onClick={() => {
              setActiveChapter(6);
              if (scrollBodyRef.current) scrollBodyRef.current.scrollTop = 0;
            }}
          >
            <div>
              <div className="block-title">🔮 Ma Trận 12 Con Giáp &amp; Tra Cứu Hợp Tuổi</div>
              <div className="block-text">
                Đối chiếu trực tiếp 12 con giáp hoặc nhập năm sinh bất kỳ với tuổi Giáp Tý 1984 (Hải Trung Kim).
              </div>
            </div>
            <button
              type="button"
              className="footer-btn"
              style={{ borderColor: 'var(--scroll-accent)', color: 'var(--scroll-title)' }}
            >
              Sang Mục Tra Cứu ▶
            </button>
          </div>
        </>
      );
    }

    if (activeChapter === 5) {
      return (
        <>
          <div data-jump-seg="0" className={segCls(0)} onClick={() => jumpToSegment(5, 0)}>
            {segBadge(0)}
            <div className="block-title">
              Tổng Hợp Thế Cục Hải Trung Kim · Kim Tứ Cục · Tam Hợp Thân - Tý - Thìn
            </div>
            <p className="block-text">
              Bản mệnh <b>Hải Trung Kim</b> (Vàng dưới đáy biển) kết hợp cùng cục số{' '}
              <b>Kim Tứ Cục</b> và bộ <b>Tam Hợp Thân - Tý - Thìn</b> tạo nên mẫu hình nhà quản trị có nội lực thâm hậu, tư duy kiến trúc hệ thống sắc bén và khả năng giữ vững sự điềm tĩnh trước áp lực vận hành quy mô lớn.
            </p>
          </div>

          <div className="grid-2-col">
            <div data-jump-seg="2" className={segCls(2)} onClick={() => jumpToSegment(5, 2)}>
              {segBadge(2)}
              <div className="block-title">Mệnh Kim &amp; Quan Lộc (Thế Mạnh Cốt Lõi)</div>
              <p className="block-text">
                Kỷ luật quy trình, tối ưu chi phí, quản trị dữ liệu, giữ vững chuẩn mực SLA/QA và lãnh đạo thấu cảm.
              </p>
            </div>
            <div data-jump-seg="4" className={segCls(4)} onClick={() => jumpToSegment(5, 4)}>
              {segBadge(4)}
              <div className="block-title">Đòn Bẩy Công Nghệ (Vận Hội Phát Triển)</div>
              <p className="block-text">
                Hợp Thủy sinh khí — ứng dụng chuyển đổi số CSKH, CRM, AI tự động hóa đa kênh và dữ liệu vào nâng tầm trải nghiệm khách hàng (CX).
              </p>
            </div>
          </div>

          <div data-jump-seg="5" className={segCls(5)} onClick={() => jumpToSegment(5, 5)}>
            {segBadge(5)}
            <div className="block-meta" style={{ textAlign: 'center', fontStyle: 'italic' }}>
              Tài liệu được xuất từ hệ thống Bản Đồ Tử Vi &amp; Phong Thủy – Nguyễn Hùng Thái (Giáp Tý 1984).
            </div>
          </div>
        </>
      );
    }

    // Hồi VII: Ma trận 12 Con Giáp & Tra Cứu Hợp Tuổi
    const selectedItem =
      ZODIAC_MATRIX_DATA.find((z) => z.chi === selectedZodiacChi) || ZODIAC_MATRIX_DATA[0];

    const parsedYear = parseInt(searchedBirthYear, 10);
    const hasValidYear =
      !Number.isNaN(parsedYear) && parsedYear >= 1940 && parsedYear <= 2035;
    const yearEval = hasValidYear ? evaluateWorkCompatibility(parsedYear) : null;

    const detailTitle = yearEval
      ? `Tuổi ${yearEval.canChi} (${yearEval.year}) • ${selectedItem.headline}`
      : `Tuổi ${selectedItem.chi} (${selectedItem.animal}) (${selectedItem.chi}) • ${selectedItem.headline}`;
    const detailBadge = yearEval
      ? `${yearEval.napAmName} (${yearEval.element})`
      : selectedItem.relationTag;
    const detailYears = yearEval
      ? `📅 Năm tra cứu: ${yearEval.year} · Mệnh ${yearEval.napAmName} · ${yearEval.canTitle}`
      : `📅 Năm sinh tiêu biểu: ${selectedItem.years}`;
    const detailEnv = yearEval ? yearEval.dept : selectedItem.environment;
    const detailAdvice = yearEval
      ? `${yearEval.elementDesc} ${yearEval.advice}`
      : selectedItem.advice;
    const detailScore = yearEval ? yearEval.totalScore : selectedItem.score;

    const filterButtons = [
      { key: 'all', label: 'Tất cả 12 Giáp' },
      { key: 'tam_hop', label: 'Tam Hợp / Lục Hợp' },
      { key: 'tuong_tro', label: 'Tương Trợ' },
      { key: 'tranh_xung', label: 'Cần tránh xung' },
    ];

    const executeYearSearch = () => {
      const rawVal = inputBirthYear.trim();
      const yr = parseInt(rawVal, 10);
      if (!Number.isNaN(yr) && yr >= 1940 && yr <= 2035) {
        setSearchedBirthYear(rawVal);
        const offset = (((yr - 4) % 12) + 12) % 12;
        setSelectedZodiacChi(DIA_CHI[offset]);
        setZodiacFilter('all');
      } else {
        setSearchedBirthYear('');
      }
    };

    return (
      <div className="zodiac-matrix-layout">
        <div className="zodiac-matrix-left">
          <div className="zodiac-search-bar">
            <div className="zodiac-search-input-wrap">
              <span className="zodiac-search-icon">🔍</span>
              <input
                type="number"
                min="1940"
                max="2035"
                className="zodiac-search-input"
                value={inputBirthYear}
                placeholder="Nhập năm sinh tra cứu (vd: 1992, 1988, 1976)..."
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
              Tra cứu
            </button>
          </div>

          <div className="zodiac-filter-tabs">
            {filterButtons.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`zodiac-filter-tab ${zodiacFilter === f.key ? 'is-active' : ''}`}
                onClick={() => setZodiacFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="zodiac-cards-grid">
            {ZODIAC_MATRIX_DATA.map((z) => {
              const isSelected = z.chi === selectedItem.chi;
              const isDimmed = zodiacFilter !== 'all' && z.category !== zodiacFilter;
              return (
                <button
                  key={z.chi}
                  type="button"
                  className={`zodiac-grid-card ${isSelected ? 'is-selected' : ''} ${
                    isDimmed ? 'is-dimmed' : ''
                  }`}
                  onClick={() => {
                    setSelectedZodiacChi(z.chi);
                    setSearchedBirthYear('');
                  }}
                >
                  <span className="zodiac-card-emoji">{z.emoji}</span>
                  <span className="zodiac-card-name">
                    Tuổi {z.chi} ({z.animal})
                  </span>
                  <span className="zodiac-card-chi">({z.chi})</span>
                  <span className={`zodiac-score-pill tone-${z.tone}`}>{z.score}%</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="zodiac-detail-panel">
          <div>
            <div className="zodiac-detail-header">
              <div className="zodiac-detail-hero">
                <div className="zodiac-detail-avatar">{selectedItem.emoji}</div>
                <div>
                  <div className="zodiac-detail-title">{detailTitle}</div>
                  <div className="zodiac-detail-years">{detailYears}</div>
                </div>
              </div>
              <span className="zodiac-relation-badge">{detailBadge}</span>
            </div>

            <div className="zodiac-detail-subgrid" style={{ marginTop: 10 }}>
              <div className="zodiac-info-box">
                <div className="zodiac-info-label">📘 Môi trường hợp nhất:</div>
                <div className="zodiac-info-value">{detailEnv}</div>
              </div>
              <div className="zodiac-info-box">
                <div className="zodiac-info-label">🧭 Hướng bàn tương thích:</div>
                <div className="zodiac-info-value">{selectedItem.deskDirection}</div>
              </div>
            </div>

            <div className="zodiac-advice-box" style={{ marginTop: 9 }}>
              <div className="zodiac-advice-label">💡 Đánh giá tương hợp &amp; Lời khuyên phối hợp:</div>
              <p className="zodiac-advice-text">{detailAdvice}</p>
            </div>
          </div>

          <div className="zodiac-forecast-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: '#10b981',
                  color: '#ffffff',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                ✦
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--scroll-heading)' }}>
                Dự báo tương hợp &amp; Cơ hội hợp tác thành công
              </span>
            </div>
            <span className="zodiac-forecast-score">{detailScore}%</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        'horoscope-app-root horoscope-cosmic-universe relative flex flex-col items-center justify-center m-0 w-full h-full min-h-0 overflow-hidden select-none',
        isDark && 'horoscope-is-dark'
      )}
    >
      <style>{`
        .horoscope-app-root {
          --hs-text-primary: var(--text-primary, #0f172a);
          --hs-text-heading: var(--text-heading, var(--text-primary, #0f172a));
          --hs-text-secondary: var(--text-secondary, #475569);
          --hs-text-link: var(--color-primary, #1d4ed8);
          --hs-bg-card: var(--bg-card, rgba(255, 255, 255, 0.88));
          --hs-bg-input: var(--bg-input, #ffffff);
          --hs-border-input: var(--border-input, rgba(15, 23, 42, 0.22));
          --hs-main-bg: var(--bg-card, rgba(255, 255, 255, 0.86));
          --hs-main-backdrop: blur(18px);
          --hs-main-shadow: 0 24px 60px -15px rgba(15, 23, 42, 0.18);
          --hs-section-bg: var(--bg-card, rgba(255, 255, 255, 0.96));
          --hs-section-border: var(--border-subcard, rgba(183, 121, 31, 0.35));
          --hs-section-shadow: 0 22px 48px -12px rgba(15, 23, 42, 0.24);
          --hs-section-backdrop: blur(16px);
          --hs-subcard-bg: var(--bg-subcard, rgba(248, 250, 252, 0.94));
          --hs-subcard-border: var(--border-subcard, rgba(15, 23, 42, 0.12));
          --hs-button-bg: var(--bg-subcard, rgba(15, 23, 42, 0.05));
          --hs-button-border: var(--border-subcard, rgba(15, 23, 42, 0.15));
          --hs-accent-blue: var(--color-primary, #2563eb);

          position: relative;
          width: 100%;
          height: 100%;
          min-height: 0;
          overflow: hidden;
          padding: 8px 8px 12px;
          border-radius: calc(var(--radius-global, 14px) - 2px);
          background: radial-gradient(circle at 50% 24%, color-mix(in srgb, var(--color-primary, #2563eb) 10%, transparent) 0%, color-mix(in srgb, var(--bg-subcard, rgba(226, 232, 240, 0.45)) 55%, transparent) 60%, transparent 100%);
          color: var(--hs-text-primary);
          transition: background 0.35s ease, color 0.35s ease;
        }

        .horoscope-app-root.horoscope-is-dark {
          --hs-accent-blue: var(--color-primary, #38bdf8);
          --hs-text-primary: var(--text-primary, #eefcff);
          --hs-text-heading: var(--text-heading, #ffffff);
          --hs-text-secondary: var(--text-secondary, #bae6fd);
          --hs-text-link: var(--color-primary, #7dd3fc);
          --hs-bg-card: var(--bg-card, rgba(10, 16, 28, 0.82));
          --hs-bg-input: var(--bg-input, rgba(9, 14, 24, 0.9));
          --hs-border-input: var(--border-input, rgba(240, 198, 116, 0.55));
          --hs-main-bg: var(--bg-card, rgba(9, 14, 24, 0.78));
          --hs-main-backdrop: blur(20px);
          --hs-main-shadow: 0 28px 70px -12px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.14);
          --hs-section-bg: var(--bg-card, linear-gradient(160deg, rgba(13, 21, 36, 0.96) 0%, rgba(8, 13, 24, 0.98) 100%));
          --hs-section-border: var(--border-subcard, rgba(240, 198, 116, 0.42));
          --hs-section-shadow: 0 26px 60px rgba(0, 0, 0, 0.85), 0 0 28px rgba(168, 251, 255, 0.14);
          --hs-section-backdrop: blur(18px);
          --hs-subcard-bg: var(--bg-subcard, rgba(17, 27, 45, 0.76));
          --hs-subcard-border: var(--border-subcard, rgba(168, 251, 255, 0.18));
          --hs-button-bg: var(--bg-subcard, rgba(255, 255, 255, 0.06));
          --hs-button-border: var(--border-subcard, rgba(255, 255, 255, 0.18));
          background: radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--color-primary, #38bdf8) 12%, rgba(17, 28, 51, 0.72)) 0%, rgba(7, 11, 20, 0.78) 65%, rgba(3, 5, 10, 0.84) 100%);
        }

        .horoscope-app-root,
        .horoscope-app-root * {
          box-sizing: border-box;
          font-family: var(--font-play, 'Play', sans-serif);
        }

        .horoscope-app-root .cosmos-stars {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
          border-radius: inherit;
          background:
            radial-gradient(ellipse at 22% 24%, rgba(56, 189, 248, 0.12) 0%, transparent 48%),
            radial-gradient(ellipse at 78% 72%, rgba(240, 198, 116, 0.1) 0%, transparent 52%),
            radial-gradient(ellipse at 50% 50%, rgba(99, 102, 241, 0.08) 0%, transparent 65%);
          opacity: 0.48;
          transition: opacity 0.4s ease;
        }
        .horoscope-app-root.horoscope-is-dark .cosmos-stars {
          opacity: 1;
        }
        #celestialStarsCanvas {
          display: block;
          width: 100%;
          height: 100%;
        }

        .horoscope-cosmic-universe {
          --luopan-ink: var(--hs-text-primary, #1e293b);
          --luopan-ink-mid: color-mix(in srgb, var(--hs-text-primary, #1e293b) 72%, transparent);
          --luopan-ink-soft: color-mix(in srgb, var(--hs-text-primary, #1e293b) 56%, transparent);
          --luopan-ink-faint: color-mix(in srgb, var(--hs-text-primary, #1e293b) 32%, transparent);
          --luopan-hover-glow: color-mix(in srgb, var(--hs-accent-blue, #2563eb) 36%, transparent);

          --scroll-paper-bg: var(--hs-section-bg);
          --scroll-paper-border: var(--hs-section-border);
          --scroll-paper-shadow: var(--hs-section-shadow);
          --scroll-paper-backdrop: var(--hs-section-backdrop);
          --scroll-block-bg: var(--hs-subcard-bg);
          --scroll-block-border: var(--hs-subcard-border);
          --scroll-btn-bg: var(--hs-button-bg);
          --scroll-btn-border: var(--hs-button-border);
          --scroll-input-bg: var(--hs-bg-input);
          --scroll-input-border: var(--hs-border-input);
          --scroll-heading: var(--hs-text-heading);
          --scroll-title: #9a5a14;
          --scroll-meta: var(--hs-text-link);
          --scroll-text: var(--hs-text-primary);
          --scroll-muted: var(--hs-text-secondary);
          --scroll-accent: #b7791f;
          --scroll-ornament: #b7791f;
          --scroll-divider: color-mix(in srgb, var(--hs-text-primary) 16%, transparent);
          --scroll-badge-bg: color-mix(in srgb, var(--hs-accent-blue) 10%, var(--scroll-block-bg));
          --scroll-badge-border: color-mix(in srgb, var(--hs-accent-blue) 32%, var(--scroll-block-border));
          --scroll-speaking-bg: color-mix(in srgb, #f0c674 22%, var(--scroll-block-bg));
          --scroll-active-bg: color-mix(in srgb, var(--hs-accent-blue) 14%, var(--scroll-btn-bg));
          --scroll-active-text: var(--hs-text-heading);
          --scroll-rod-cap-bg: linear-gradient(90deg, #334155 0%, #cbd5e1 26%, #ffffff 42%, #64748b 74%, #1e293b 100%);
          --scroll-rod-border: rgba(226, 232, 240, 0.82);
          --scroll-rod-shadow: 0 20px 40px rgba(2, 6, 23, 0.6), 0 0 26px rgba(148, 163, 184, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.5);
          --scroll-mist-glow: rgba(148, 163, 184, 0.42);
          --scroll-cloud-stroke: rgba(148, 163, 184, 0.78);
          --scroll-card-glass: rgba(255, 255, 255, 0.78);

          text-align: left;
        }

        .horoscope-app-root.horoscope-is-dark.horoscope-cosmic-universe {
          --luopan-ink: #ffffff;
          --luopan-ink-mid: rgba(255, 255, 255, 0.78);
          --luopan-ink-soft: rgba(235, 248, 255, 0.68);
          --luopan-ink-faint: rgba(255, 255, 255, 0.34);
          --luopan-hover-glow: rgba(255, 255, 255, 0.45);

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
        }

        .horoscope-app-root:not(.horoscope-is-dark).horoscope-cosmic-universe .scroll-sync-block {
          background: var(--bg-subcard, rgba(255, 255, 255, 0.86));
          border-color: var(--border-subcard, rgba(15, 23, 42, 0.14));
          box-shadow: 0 6px 18px rgba(15, 23, 42, 0.06);
        }
        .horoscope-app-root:not(.horoscope-is-dark).horoscope-cosmic-universe .scroll-sync-block.is-speaking {
          background: color-mix(in srgb, var(--color-primary, #d97706) 14%, var(--bg-subcard, #ffffff));
          border-color: var(--color-primary, #d97706);
        }
        .horoscope-app-root:not(.horoscope-is-dark).horoscope-cosmic-universe .block-title {
          color: var(--color-primary, #92400e);
        }
        .horoscope-app-root:not(.horoscope-is-dark).horoscope-cosmic-universe .block-meta {
          color: var(--color-primary, #1d4ed8);
        }
        .horoscope-app-root:not(.horoscope-is-dark).horoscope-cosmic-universe .block-text {
          color: var(--text-primary, #0f172a);
        }
        .horoscope-app-root:not(.horoscope-is-dark).horoscope-cosmic-universe .bullet-list {
          color: var(--text-secondary, #334155);
        }

        .horoscope-app-root.horoscope-is-dark.horoscope-cosmic-universe .scroll-sync-block {
          background: rgba(9, 14, 24, 0.68);
          border-color: rgba(168, 251, 255, 0.18);
        }
        .horoscope-app-root.horoscope-is-dark.horoscope-cosmic-universe .scroll-sync-block.is-speaking {
          background: linear-gradient(90deg, rgba(240, 198, 116, 0.24) 0%, rgba(168, 251, 255, 0.15) 100%);
          border-color: #f0c674;
        }

        .horoscope-app-root .scroll-stage {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 1080px;
          min-height: 0;
          height: 100%;
          flex: 1 1 0%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .horoscope-app-root .luopan-scene {
          position: relative;
          width: 100%;
          min-height: 0;
          height: 100%;
          container-type: size;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          perspective: 1150px;
          transition: opacity 0.65s ease, transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .horoscope-app-root .luopan-scene.is-hidden {
          opacity: 0.12;
          transform: scale(0.86);
          pointer-events: none;
          position: absolute;
        }

        .horoscope-app-root .luopan-camera-rig {
          position: relative;
          width: min(92cqw, 92cqh, 660px);
          height: min(92cqw, 92cqh, 660px);
          display: flex;
          align-items: center;
          justify-content: center;
          transform-style: preserve-3d;
          cursor: pointer;
          transition: filter 0.4s ease;
        }
        .horoscope-app-root .luopan-camera-rig:hover {
          filter: drop-shadow(0 0 26px var(--luopan-hover-glow));
        }
        .horoscope-app-root .luopan-camera-rig.is-absorbing {
          animation: horoscopeBaguaAbsorbPulse 0.85s ease-out;
        }

        @keyframes horoscopeBaguaAbsorbPulse {
          0% { transform: scale(0.75); filter: drop-shadow(0 0 42px #ffffff); }
          50% { transform: scale(1.1); filter: drop-shadow(0 0 55px #a8fbff); }
          100% { transform: scale(1); }
        }

        .horoscope-app-root .luopan-layer {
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

        .horoscope-app-root .luopan-layer--core {
          z-index: 20;
          transform: translateZ(48px);
        }

        .horoscope-app-root .luopan-ring-surface {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          pointer-events: none;
          background: var(--hs-main-bg);
          backdrop-filter: var(--hs-main-backdrop);
          -webkit-backdrop-filter: var(--hs-main-backdrop);
          box-shadow: var(--hs-main-shadow);
        }
        .horoscope-app-root .luopan-ring-surface--mid {
          width: 78.4%;
          height: 78.4%;
          -webkit-mask-image: radial-gradient(circle, transparent 0%, transparent 76.5%, #000 77.5%, #000 100%);
          mask-image: radial-gradient(circle, transparent 0%, transparent 76.5%, #000 77.5%, #000 100%);
        }
        .horoscope-app-root .luopan-ring-surface--inner {
          width: 59.2%;
          height: 59.2%;
          -webkit-mask-image: radial-gradient(circle, transparent 0%, transparent 73%, #000 74%, #000 100%);
          mask-image: radial-gradient(circle, transparent 0%, transparent 73%, #000 74%, #000 100%);
        }

        .horoscope-app-root .luopan-gyro-outer {
          z-index: 4;
          animation: horoscopeGyroOuterOrbit 20s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
        }
        .horoscope-app-root .luopan-gyro-mid {
          z-index: 6;
          animation: horoscopeGyroMidOrbit 20s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
        }
        .horoscope-app-root .luopan-gyro-inner {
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

        .horoscope-app-root .spin-cw-luopan {
          transform-origin: 250px 250px;
          animation: horoscopeSpinCWLuopan 48s linear infinite;
        }
        .horoscope-app-root .spin-ccw-luopan {
          transform-origin: 250px 250px;
          animation: horoscopeSpinCCWLuopan 64s linear infinite;
        }
        .horoscope-app-root .spin-core-yinyang {
          transform-origin: 250px 250px;
          animation: horoscopeSpinCWLuopan 18s linear infinite;
        }
        @keyframes horoscopeSpinCWLuopan { to { transform: rotate(360deg); } }
        @keyframes horoscopeSpinCCWLuopan { to { transform: rotate(-360deg); } }

        .horoscope-app-root .bagua-core-video-circle {
          position: absolute;
          width: 48.8%;
          height: 48.8%;
          border-radius: 50%;
          overflow: hidden;
          border: 1.6px solid rgba(255, 255, 255, 0.9);
          box-shadow: 0 0 24px rgba(168, 251, 255, 0.45), inset 0 0 18px rgba(0, 0, 0, 0.65);
          background: radial-gradient(circle at 35% 35%, #1e293b 0%, #090d16 65%, #020408 100%);
          pointer-events: none;
          z-index: 2;
        }
        .horoscope-app-root .bagua-core-video-circle video {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transform: scale(1.06);
        }

        .horoscope-app-root .bagua-twin-fish-video-layer {
          position: absolute;
          width: 33.6%;
          height: 33.6%;
          border-radius: 50%;
          overflow: hidden;
          z-index: 4;
          pointer-events: none;
          animation: horoscopeSpinCWLuopan 18s linear infinite;
          filter: drop-shadow(0 0 10px rgba(168, 251, 255, 0.45));
        }
        .horoscope-app-root .bagua-twin-fish-svg {
          width: 100%;
          height: 100%;
          display: block;
        }

        .horoscope-app-root .scroll-frame-container {
          position: relative;
          width: 100%;
          height: 100%;
          max-height: 100%;
          min-height: 0;
          padding-bottom: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          perspective: 1450px;
          transform-style: preserve-3d;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.55s ease;
        }

        .horoscope-app-root .scroll-ink-smoke-aura {
          position: absolute;
          inset: -12px -2% 10px;
          width: 104%;
          height: calc(100% - 4px);
          pointer-events: none;
          z-index: 1;
          opacity: 0.98;
          animation: horoscopeInkMistDrift 11s ease-in-out infinite alternate;
        }
        @keyframes horoscopeInkMistDrift {
          0% { transform: scale(0.985) translateY(1px); opacity: 0.84; }
          100% { transform: scale(1.015) translateY(-3px); opacity: 1; }
        }
        .horoscope-app-root .scroll-frame-container.is-closed {
          pointer-events: none;
          opacity: 0;
          transform: scale(0.22);
          position: absolute;
        }
        .horoscope-app-root .scroll-frame-container.is-absorbing {
          pointer-events: none;
          transform: scale(0.15) rotate(-6deg);
          opacity: 0;
          transition: transform 0.65s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.6s ease;
        }

        .horoscope-app-root .scroll-parchment {
          position: relative;
          height: calc(100% - 14px);
          max-height: 556px;
          min-height: 0;
          border-radius: 3px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          background-color: var(--hs-bg-card);
          background-image:
            linear-gradient(180deg, rgba(255, 255, 255, 0.72) 0%, rgba(248, 250, 252, 0.76) 100%),
            url('${SCROLL_PAPER_BG_URL}');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          border-top: 2px solid var(--scroll-cloud-stroke);
          border-bottom: 2px solid var(--scroll-cloud-stroke);
          box-shadow:
            var(--scroll-paper-shadow),
            0 0 38px var(--scroll-mist-glow),
            inset 0 2px 10px rgba(255, 255, 255, 0.18),
            inset 0 -2px 10px rgba(15, 23, 42, 0.35);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          color: var(--scroll-text);
          z-index: 3;
        }
        .horoscope-app-root.horoscope-is-dark .scroll-parchment {
          background-image:
            linear-gradient(180deg, rgba(8, 13, 24, 0.62) 0%, rgba(13, 21, 36, 0.68) 100%),
            url('${SCROLL_PAPER_BG_URL}');
        }

        .horoscope-app-root .scroll-roll-fold-shadow {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 4;
          background: linear-gradient(
            90deg,
            rgba(2, 6, 23, 0.72) 0%,
            rgba(15, 23, 42, 0.34) 3.2%,
            rgba(255, 255, 255, 0.08) 6.5%,
            transparent 13%,
            transparent 87%,
            rgba(255, 255, 255, 0.08) 93.5%,
            rgba(15, 23, 42, 0.34) 96.8%,
            rgba(2, 6, 23, 0.72) 100%
          );
        }

        .horoscope-app-root .scroll-cloud-frame-svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 4;
        }

        .horoscope-app-root .scroll-calligraphy-plaque {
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
        .horoscope-app-root .scroll-calligraphy-plaque.left { left: 26px; }
        .horoscope-app-root .scroll-calligraphy-plaque.right { right: 26px; }
        .horoscope-app-root .scroll-red-seal {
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
        @media (max-width: 920px) {
          .horoscope-app-root .scroll-calligraphy-plaque {
            display: none;
          }
        }

        .horoscope-app-root .scroll-bagua-watermark {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 360px;
          height: 360px;
          transform: translate(-50%, -50%);
          pointer-events: none;
          opacity: 0.05;
          z-index: 1;
        }

        .horoscope-app-root .scroll-inner-frame {
          position: relative;
          z-index: 3;
          flex: 1;
          min-height: 0;
          display: flex;
          flex-direction: column;
          padding: 16px 56px 14px;
        }

        .horoscope-app-root .scroll-header-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding-bottom: 9px;
          border-bottom: 1px solid var(--scroll-divider);
          box-shadow: 0 1px 0 color-mix(in srgb, var(--scroll-ornament) 20%, transparent);
        }

        .horoscope-app-root .scroll-content-reveal {
          animation: horoscopeNoticeSlideDown 0.4s ease-out;
        }
        @keyframes horoscopeNoticeSlideDown {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .horoscope-app-root .notice-primary-btn {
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
        .horoscope-app-root .notice-primary-btn:hover {
          filter: brightness(1.06);
          transform: translateY(-1px);
        }
        .horoscope-app-root .scroll-chapter-heading {
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 0.8px;
          color: var(--scroll-heading);
        }
        .horoscope-app-root .scroll-chapter-sub {
          font-size: 12px;
          color: var(--scroll-meta);
          margin-top: 2px;
        }

        .horoscope-app-root .chapter-pills-row {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
        }
        .horoscope-app-root .chapter-pill {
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
        .horoscope-app-root .chapter-pill:hover {
          border-color: var(--scroll-accent);
          color: var(--scroll-heading);
        }
        .horoscope-app-root .chapter-pill.is-active {
          background: var(--scroll-active-bg);
          border-color: var(--scroll-accent);
          color: var(--scroll-active-text);
          box-shadow: 0 0 10px color-mix(in srgb, var(--scroll-accent) 28%, transparent);
        }

        .horoscope-app-root .scroll-body-viewport {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          padding: 10px 4px 8px;
          scrollbar-width: thin;
          scrollbar-color: color-mix(in srgb, var(--scroll-accent) 55%, transparent) transparent;
        }
        .horoscope-app-root .scroll-body-viewport::-webkit-scrollbar {
          width: 5px;
        }
        .horoscope-app-root .scroll-body-viewport::-webkit-scrollbar-thumb {
          background: color-mix(in srgb, var(--scroll-accent) 55%, transparent);
          border-radius: 999px;
        }

        .horoscope-app-root .scroll-sync-block {
          position: relative;
          background: var(--scroll-card-glass);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1px solid var(--scroll-block-border);
          border-left: 3px solid color-mix(in srgb, var(--scroll-meta) 72%, var(--scroll-block-border));
          border-radius: 6px;
          padding: 10px 13px;
          margin-bottom: 9px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .horoscope-app-root .scroll-sync-block::after {
          content: "☰";
          position: absolute;
          top: 7px;
          right: 10px;
          font-size: 11px;
          color: color-mix(in srgb, var(--scroll-text) 24%, transparent);
          pointer-events: none;
        }
        .horoscope-app-root .scroll-sync-block:hover {
          border-color: var(--scroll-meta);
        }
        .horoscope-app-root .scroll-sync-block.is-speaking {
          background: var(--scroll-speaking-bg);
          border-color: var(--scroll-accent);
          border-left: 4px solid var(--scroll-accent);
          box-shadow: 0 0 18px color-mix(in srgb, var(--scroll-accent) 26%, transparent);
        }
        .horoscope-app-root .scroll-sync-block.is-speaking::after {
          content: "☯";
          color: var(--scroll-accent);
          font-size: 13px;
        }

        .horoscope-app-root .speaking-badge {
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

        .horoscope-app-root .grid-2-col {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 9px;
        }

        .horoscope-app-root .block-title {
          font-size: 15px;
          font-weight: 700;
          color: var(--scroll-title);
          margin-bottom: 4px;
          letter-spacing: 0.3px;
        }
        .horoscope-app-root .block-meta {
          font-size: 13.5px;
          line-height: 1.45;
          color: var(--scroll-meta);
          margin-bottom: 5px;
        }
        .horoscope-app-root .block-text {
          font-size: 14px;
          line-height: 1.55;
          color: var(--scroll-text);
          margin: 0;
        }
        .horoscope-app-root .bullet-list {
          margin: 6px 0 0;
          padding-left: 16px;
          font-size: 13.5px;
          line-height: 1.5;
          color: var(--scroll-muted);
        }

        .horoscope-app-root .scroll-footer-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding-top: 8px;
          border-top: 1px solid var(--scroll-divider);
          font-size: 12.5px;
        }
        .horoscope-app-root .footer-status-pill {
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
        .horoscope-app-root .footer-status-pill:hover {
          border-color: var(--scroll-accent);
        }
        .horoscope-app-root .footer-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px;
        }
        .horoscope-app-root .footer-btn {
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
        .horoscope-app-root .footer-btn:hover {
          border-color: var(--scroll-accent);
          color: var(--scroll-title);
        }

        .horoscope-app-root .scroll-rod {
          position: absolute;
          top: 6px;
          height: calc(100% - 46px);
          max-height: 562px;
          transform: translateX(-50%);
          border-radius: 14px;
          background-color: #090e18;
          background-image:
            linear-gradient(90deg, rgba(2, 4, 8, 0.72) 0%, rgba(16, 24, 39, 0.25) 18%, rgba(255, 255, 255, 0.22) 32%, rgba(24, 34, 52, 0.18) 50%, rgba(9, 14, 24, 0.55) 78%, rgba(1, 2, 5, 0.82) 100%),
            url('${SCROLL_ROD_BG_URL}');
          background-size: 100% 100%, cover;
          background-position: center, center;
          background-repeat: no-repeat, no-repeat;
          border: 1.5px solid var(--scroll-rod-border);
          box-shadow: var(--scroll-rod-shadow);
          z-index: 6;
          cursor: ew-resize;
          user-select: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 0;
          overflow: visible;
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .horoscope-app-root .scroll-rod:hover {
          border-color: #ffffff;
          box-shadow: var(--scroll-rod-shadow), 0 0 24px rgba(186, 230, 253, 0.5);
        }
        .horoscope-app-root .scroll-rod.is-clicked {
          animation: horoscopeRodTurnPulse 0.42s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .horoscope-app-root .scroll-rod.is-exploding-3d {
          animation: horoscopeRod3DExplosionShake 0.68s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes horoscopeRodTurnPulse {
          0% { transform: translateX(-50%) scale(1); filter: brightness(1); }
          40% { transform: translateX(-50%) scale(1.06); filter: brightness(1.3); box-shadow: 0 0 30px rgba(240, 198, 116, 0.78); }
          100% { transform: translateX(-50%) scale(1); filter: brightness(1); }
        }
        @keyframes horoscopeRod3DExplosionShake {
          0% { transform: translateX(-50%) translateZ(0px) rotateY(0deg) scale(1); filter: brightness(1); }
          18% { transform: translateX(-50%) translateZ(95px) rotateY(28deg) rotateX(8deg) scale(1.24); filter: brightness(1.9) drop-shadow(0 0 28px rgba(186, 230, 253, 0.95)); }
          45% { transform: translateX(-50%) translateZ(65px) rotateY(-18deg) rotateX(-6deg) scale(1.12); filter: brightness(1.45) drop-shadow(0 0 22px rgba(240, 198, 116, 0.85)); }
          75% { transform: translateX(-50%) translateZ(20px) rotateY(6deg) scale(1.03); filter: brightness(1.12); }
          100% { transform: translateX(-50%) translateZ(0px) rotateY(0deg) rotateX(0deg) scale(1); filter: brightness(1); }
        }

        .horoscope-app-root .rod-3d-burst-layer {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 220px;
          height: 220px;
          transform: translate(-50%, -50%) translateZ(60px);
          transform-style: preserve-3d;
          pointer-events: none;
          z-index: 25;
        }
        .horoscope-app-root .rod-3d-shockwave {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 44px;
          height: 44px;
          margin-left: -22px;
          margin-top: -22px;
          border-radius: 50%;
          border: 2.5px solid #e0f2fe;
          box-shadow: 0 0 24px rgba(186, 230, 253, 0.95), inset 0 0 16px rgba(240, 198, 116, 0.65);
          opacity: 0;
          animation: horoscopeRodShockwaveExpand3D 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes horoscopeRodShockwaveExpand3D {
          0% { opacity: 1; transform: translateZ(10px) scale(0.35); }
          65% { opacity: 0.78; border-color: #fde68a; }
          100% { opacity: 0; transform: translateZ(140px) scale(3.4); }
        }
        .horoscope-app-root .rod-3d-shard {
          position: absolute;
          top: 50%;
          left: 50%;
          width: var(--shard-w, 12px);
          height: var(--shard-h, 6px);
          margin-left: calc(var(--shard-w, 12px) * -0.5);
          margin-top: calc(var(--shard-h, 6px) * -0.5);
          border-radius: 2px;
          background: linear-gradient(135deg, #ffffff 0%, #bae6fd 45%, #f0c674 100%);
          box-shadow: 0 0 12px rgba(186, 230, 253, 0.9);
          opacity: 0;
          animation: horoscopeRodShardBlast3D var(--shard-dur, 0.68s) cubic-bezier(0.14, 0.88, 0.28, 1) forwards;
        }
        @keyframes horoscopeRodShardBlast3D {
          0% { opacity: 1; transform: translate3d(0px, 0px, 20px) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1.2); }
          70% { opacity: 0.9; }
          100% { opacity: 0; transform: translate3d(var(--tx, 80px), var(--ty, -60px), var(--tz, 130px)) rotateX(var(--rx, 240deg)) rotateY(var(--ry, 320deg)) rotateZ(var(--rz, 190deg)) scale(0.15); }
        }

        .horoscope-app-root .scroll-parchment.is-page-next {
          animation: horoscopeScrollPageFlipNext 0.38s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .horoscope-app-root .scroll-parchment.is-page-prev {
          animation: horoscopeScrollPageFlipPrev 0.38s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @keyframes horoscopeScrollPageFlipNext {
          0% { transform: scaleX(0.96); filter: brightness(0.92); }
          50% { transform: scaleX(0.985); filter: brightness(1.06); }
          100% { transform: scaleX(1); filter: brightness(1); }
        }
        @keyframes horoscopeScrollPageFlipPrev {
          0% { transform: scaleX(0.96); filter: brightness(0.92); }
          50% { transform: scaleX(0.985); filter: brightness(1.06); }
          100% { transform: scaleX(1); filter: brightness(1); }
        }

        .horoscope-app-root .scroll-rod-nav-hint {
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
        .horoscope-app-root .scroll-rod:hover .scroll-rod-nav-hint {
          opacity: 1;
          transform: translateX(-50%) scale(1.18);
        }

        .horoscope-app-root .scroll-rod-cap {
          position: relative;
          width: calc(100% + 10px);
          height: 20px;
          background: var(--scroll-rod-cap-bg);
          border: 1px solid var(--scroll-rod-border);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55), inset 0 1.5px 0 rgba(255, 255, 255, 0.9);
          pointer-events: none;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 3;
        }
        .horoscope-app-root .scroll-rod-cap.top {
          margin-top: -6px;
          border-radius: 10px 10px 3px 3px;
        }
        .horoscope-app-root .scroll-rod-cap.top::before {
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
        .horoscope-app-root .scroll-rod-cap.bottom {
          margin-bottom: -6px;
          border-radius: 3px 3px 10px 10px;
        }

        .horoscope-app-root .scroll-rod-fretwork {
          width: 100%;
          height: 18px;
          background: linear-gradient(90deg, #1e293b 0%, #94a3b8 24%, #f8fafc 42%, #64748b 72%, #0f172a 100%);
          border-top: 1.2px solid #e2e8f0;
          border-bottom: 1.2px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          pointer-events: none;
          box-shadow: inset 0 0 6px rgba(15, 23, 42, 0.65);
        }

        .horoscope-app-root .scroll-rod-pendant {
          position: absolute;
          top: calc(100% + 5px);
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          pointer-events: none;
          z-index: 7;
          filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.72));
        }
        .horoscope-app-root .scroll-rod-pendant-chain {
          width: 3px;
          height: 8px;
          border-radius: 2px;
          background: linear-gradient(180deg, #f8fafc, #64748b);
        }
        .horoscope-app-root .scroll-rod-pendant-medallion {
          width: 26px;
          height: 26px;
          display: block;
        }
        .horoscope-app-root .scroll-rod-pendant-tassel-svg {
          width: 32px;
          height: 44px;
          margin-top: -2px;
          transform-origin: 16px 0px;
          animation: horoscopeSilverTasselSway 3.8s ease-in-out infinite alternate;
        }
        @keyframes horoscopeSilverTasselSway {
          from { transform: rotate(-3.5deg); }
          to { transform: rotate(3.5deg); }
        }

        .horoscope-app-root .right-roller-cord-btn {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 10;
          background: linear-gradient(180deg, rgba(15, 23, 42, 0.94), rgba(30, 41, 59, 0.96));
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1.5px solid #e2e8f0;
          border-radius: 999px;
          padding: 7px 11px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 5px;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.65), 0 0 14px rgba(186, 230, 253, 0.35);
          transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .horoscope-app-root .right-roller-cord-btn:hover {
          transform: translate(-50%, -50%) scale(1.07);
          border-color: #ffffff;
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.78), 0 0 18px rgba(186, 230, 253, 0.55);
        }

        .horoscope-app-root .right-roller-cord-icon {
          font-size: 12px;
          line-height: 1;
          color: #bae6fd;
        }

        .horoscope-app-root .right-roller-cord-label {
          color: #f8fafc;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
          letter-spacing: 0.4px;
        }

        .horoscope-app-root .zodiac-matrix-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.06fr) minmax(0, 1fr);
          gap: 12px;
          align-items: stretch;
        }
        @media (max-width: 820px) {
          .horoscope-app-root .zodiac-matrix-layout {
            grid-template-columns: 1fr;
          }
        }

        .horoscope-app-root .zodiac-matrix-left {
          display: flex;
          flex-direction: column;
          gap: 9px;
          padding: 10px;
          border-radius: 12px;
          background: var(--scroll-block-bg);
          border: 1px solid var(--scroll-block-border);
        }

        .horoscope-app-root .zodiac-search-bar {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .horoscope-app-root .zodiac-search-input-wrap {
          position: relative;
          flex: 1;
          display: flex;
          align-items: center;
        }

        .horoscope-app-root .zodiac-search-icon {
          position: absolute;
          left: 11px;
          font-size: 12.5px;
          color: var(--scroll-muted);
          pointer-events: none;
        }

        .horoscope-app-root .zodiac-search-input {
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
        .horoscope-app-root .zodiac-search-input:focus {
          border-color: #10b981;
          box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
        }

        .horoscope-app-root .zodiac-search-btn {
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
        .horoscope-app-root .zodiac-search-btn:hover {
          filter: brightness(1.08);
          transform: translateY(-1px);
        }

        .horoscope-app-root .zodiac-filter-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
        }

        .horoscope-app-root .zodiac-filter-tab {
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
        .horoscope-app-root .zodiac-filter-tab:hover {
          border-color: #10b981;
          color: var(--scroll-heading);
        }
        .horoscope-app-root .zodiac-filter-tab.is-active {
          background: linear-gradient(135deg, #059669, #10b981);
          border-color: #34d399;
          color: #ffffff;
          box-shadow: 0 2px 10px rgba(16, 185, 129, 0.28);
        }

        .horoscope-app-root .zodiac-cards-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 7px;
        }
        @media (max-width: 480px) {
          .horoscope-app-root .zodiac-cards-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        .horoscope-app-root .zodiac-grid-card {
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
        .horoscope-app-root .zodiac-grid-card:hover {
          transform: translateY(-1.5px);
          border-color: rgba(52, 211, 153, 0.65);
        }
        .horoscope-app-root .zodiac-grid-card.is-selected {
          border-color: #2dd4bf;
          background: linear-gradient(180deg, rgba(16, 185, 129, 0.16) 0%, rgba(13, 148, 136, 0.08) 100%);
          box-shadow: 0 0 14px rgba(45, 212, 191, 0.26), inset 0 0 0 1px rgba(45, 212, 191, 0.3);
        }
        .horoscope-app-root .zodiac-grid-card.is-dimmed {
          opacity: 0.34;
        }

        .horoscope-app-root .zodiac-card-emoji {
          font-size: 18px;
          line-height: 1.1;
          margin-bottom: 4px;
        }
        .horoscope-app-root .zodiac-card-name {
          font-size: 11px;
          font-weight: 700;
          color: var(--scroll-heading);
          line-height: 1.25;
        }
        .horoscope-app-root .zodiac-card-chi {
          font-size: 10px;
          color: var(--scroll-muted);
          margin-top: 1px;
          margin-bottom: 5px;
        }
        .horoscope-app-root .zodiac-score-pill {
          display: inline-block;
          padding: 1.5px 9px;
          border-radius: 999px;
          font-size: 10.5px;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: 0.2px;
        }
        .horoscope-app-root .zodiac-score-pill.tone-emerald { background: #059669; }
        .horoscope-app-root .zodiac-score-pill.tone-purple { background: #9333ea; }
        .horoscope-app-root .zodiac-score-pill.tone-blue { background: #0284c7; }
        .horoscope-app-root .zodiac-score-pill.tone-orange { background: #ea580c; }

        .horoscope-app-root .zodiac-detail-panel {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 9px;
          padding: 12px 13px;
          border-radius: 12px;
          background: var(--scroll-block-bg);
          border: 1px solid rgba(45, 212, 191, 0.34);
        }

        .horoscope-app-root .zodiac-detail-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 8px;
        }

        .horoscope-app-root .zodiac-detail-hero {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .horoscope-app-root .zodiac-detail-avatar {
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

        .horoscope-app-root .zodiac-detail-title {
          font-size: 14px;
          font-weight: 700;
          color: var(--scroll-heading);
          line-height: 1.3;
        }

        .horoscope-app-root .zodiac-detail-years {
          font-size: 11.5px;
          color: var(--scroll-muted);
          margin-top: 3px;
        }

        .horoscope-app-root .zodiac-relation-badge {
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 10.5px;
          font-weight: 700;
          white-space: nowrap;
          background: rgba(16, 185, 129, 0.18);
          border: 1px solid rgba(52, 211, 153, 0.55);
          color: #10b981;
        }
        .horoscope-app-root.horoscope-is-dark .zodiac-relation-badge {
          color: #6ee7b7;
        }

        .horoscope-app-root .zodiac-detail-subgrid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        @media (max-width: 520px) {
          .horoscope-app-root .zodiac-detail-subgrid {
            grid-template-columns: 1fr;
          }
        }

        .horoscope-app-root .zodiac-info-box {
          padding: 9px 10px;
          border-radius: 9px;
          background: color-mix(in srgb, var(--scroll-paper-bg) 78%, var(--scroll-block-bg));
          border: 1px solid var(--scroll-block-border);
        }
        .horoscope-app-root .zodiac-info-label {
          font-size: 11px;
          font-weight: 700;
          color: var(--scroll-meta);
          margin-bottom: 4px;
        }
        .horoscope-app-root .zodiac-info-value {
          font-size: 12px;
          font-weight: 700;
          color: var(--scroll-heading);
          line-height: 1.45;
        }

        .horoscope-app-root .zodiac-advice-box {
          padding: 9px 11px;
          border-radius: 9px;
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(45, 212, 191, 0.36);
        }
        .horoscope-app-root .zodiac-advice-label {
          font-size: 11.5px;
          font-weight: 700;
          color: #059669;
          margin-bottom: 4px;
        }
        .horoscope-app-root.horoscope-is-dark .zodiac-advice-label {
          color: #6ee7b7;
        }
        .horoscope-app-root .zodiac-advice-text {
          font-size: 12px;
          line-height: 1.5;
          color: var(--scroll-text);
          margin: 0;
        }

        .horoscope-app-root .zodiac-forecast-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 8px 12px;
          border-radius: 10px;
          background: rgba(16, 185, 129, 0.12);
          border: 1px solid rgba(45, 212, 191, 0.42);
        }

        .horoscope-app-root .zodiac-forecast-score {
          padding: 5px 13px;
          border-radius: 999px;
          background: color-mix(in srgb, var(--scroll-paper-bg) 85%, #042f2e);
          border: 1px solid rgba(45, 212, 191, 0.45);
          font-size: 17px;
          font-weight: 700;
          color: #10b981;
        }
        .horoscope-app-root.horoscope-is-dark .zodiac-forecast-score {
          color: #5eead4;
        }

        @media (max-width: 640px) {
          .horoscope-app-root .scroll-inner-frame {
            padding: 14px 26px 12px;
          }
          .horoscope-app-root .scroll-parchment {
            height: calc(100% - 14px);
            max-height: 540px;
          }
          .horoscope-app-root .scroll-rod {
            top: 6px;
            width: 38px;
            height: calc(100% - 44px);
            max-height: 550px;
          }
        }
      `}</style>

      <div className="cosmos-stars" aria-hidden="true">
        <canvas id="celestialStarsCanvas" ref={canvasRef} />
      </div>

      <audio
        ref={audioRef}
        id="podcastAudio"
        preload="auto"
        src={PODCAST_MP3_URL}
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

      <div className="scroll-stage">
            {/* ================= 1. LA BÀN THIÊN CƠ BÁT QUÁI 3D ================= */}
            <div
              id="luopanScene"
              className={`luopan-scene ${isScrollOpen ? 'is-hidden' : ''}`}
            >
              <div
                id="luopanCameraRig"
                role="button"
                tabIndex={0}
                aria-label="Chạm vào La Bàn Bát Quái Thiên Cơ để mở cuộn giấy Tử Vi"
                title="Chạm vào La Bàn Bát Quái Thiên Cơ để mở cuộn giấy Tử Vi"
                className={`luopan-camera-rig ${isAbsorbingIntoBagua ? 'is-absorbing' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  openScrollFromBagua(true);
                }}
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

                {/* Lớp 4: Tâm Bát Quái Tiên Thiên & Thái Cực Âm Dương */}
                <div className="luopan-layer luopan-layer--core">
                  <div className="bagua-core-video-circle" aria-hidden="true">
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

                  <div className="bagua-twin-fish-video-layer" aria-hidden="true">
                    <svg className="bagua-twin-fish-svg" viewBox="0 0 168 168" width="100%" height="100%">
                      <circle cx="84" cy="84" r="84" fill="url(#baguaTwinFishGrad)" opacity="0.9" />
                      <defs>
                        <linearGradient id="baguaTwinFishGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#4f46e5" />
                          <stop offset="50%" stopColor="#06b6d4" />
                          <stop offset="100%" stopColor="#ec4899" />
                        </linearGradient>
                      </defs>
                      <circle cx="84" cy="84" r="83" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.85" />
                    </svg>
                  </div>

                  <svg
                    id="svgCoreBagua"
                    viewBox="0 0 500 500"
                    width="100%"
                    height="100%"
                    aria-hidden="true"
                  >
                    {coreBaguaSvgContent}
                  </svg>
                </div>
              </div>
            </div>

            {/* ================= 2. QUYỂN TRỤC THỦY MẶC HUYỀN BẠC ================= */}
            <div
              ref={scrollFrameRef}
              id="scrollFrameContainer"
              className={`scroll-frame-container ${
                openPercent <= 1 && !isAbsorbingIntoBagua ? 'is-closed' : ''
              } ${isAbsorbingIntoBagua ? 'is-absorbing' : ''}`}
            >
              <svg
                id="scrollInkSmokeSvg"
                className="scroll-ink-smoke-aura"
                viewBox="0 0 1200 680"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="smokeRibbonLeft" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.42" />
                    <stop offset="50%" stopColor="#94a3b8" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="smokeRibbonRight" x1="1" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.42" />
                    <stop offset="50%" stopColor="#94a3b8" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0" />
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
                    stroke="#e2e8f0"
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
                    stroke="#e2e8f0"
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
                ref={scrollParchmentRef}
                id="scrollParchment"
                className="scroll-parchment"
                style={{
                  width: `${paperWidthPct}%`,
                  opacity: Math.min(1, openPercent / 22),
                }}
              >
                <div className="scroll-roll-fold-shadow" aria-hidden="true" />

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
                  <div
                    id="scrollHeaderBar"
                    className={`scroll-header-bar ${!isScrollOpen ? 'hidden' : ''}`}
                  >
                    <div>
                      <div id="chapterHeading" className="scroll-chapter-heading">
                        {!isScrollConfirmed
                          ? '0. Xác Nhận Khai Mở Thiên Thư'
                          : currentChapter.title}
                      </div>
                      <div id="chapterSub" className="scroll-chapter-sub">
                        {!isScrollConfirmed
                          ? 'Hồ sơ: Nguyễn Hùng Thái (Giáp Tý 1984) · Bước khởi đầu luận giải'
                          : `Hồ sơ: Nguyễn Hùng Thái (Giáp Tý 1984) · ${currentChapter.subtitle}`}
                      </div>
                    </div>

                    <div id="chapterPillsRow" className="chapter-pills-row">
                      {!isScrollConfirmed ? (
                        <button type="button" className="chapter-pill is-active">
                          0. Khai Mở
                        </button>
                      ) : (
                        SCROLL_CHAPTERS.map((ch) => (
                          <button
                            key={ch.id}
                            type="button"
                            className={`chapter-pill ${activeChapter === ch.id ? 'is-active' : ''}`}
                            onClick={() => {
                              setActiveChapter(ch.id);
                              if (scrollBodyRef.current) scrollBodyRef.current.scrollTop = 0;
                            }}
                          >
                            {ch.shortTitle}
                          </button>
                        ))
                      )}
                    </div>

                    {/* Smart Scaling / Zoom Controls */}
                    <div className="flex items-center gap-1 mt-1 px-1">
                      <span className="text-[10px] font-mono opacity-75">Co giãn:</span>
                      <button
                        type="button"
                        onClick={() => setScrollScale((prev) => Math.max(0.75, prev - 0.1))}
                        className="px-2 py-0.5 rounded bg-black/15 dark:bg-white/15 text-[11px] font-bold cursor-pointer hover:opacity-100"
                        title="Thu nhỏ nội dung cuộn giấy"
                      >
                        -
                      </button>
                      <button
                        type="button"
                        onClick={() => setScrollScale(1)}
                        className="px-2 py-0.5 rounded bg-black/15 dark:bg-white/15 text-[11px] font-mono cursor-pointer hover:opacity-100"
                        title="Đặt lại tỷ lệ 100%"
                      >
                        {Math.round(scrollScale * 100)}%
                      </button>
                      <button
                        type="button"
                        onClick={() => setScrollScale((prev) => Math.min(1.35, prev + 0.1))}
                        className="px-2 py-0.5 rounded bg-black/15 dark:bg-white/15 text-[11px] font-bold cursor-pointer hover:opacity-100"
                        title="Phóng to nội dung cuộn giấy"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div
                    ref={scrollBodyRef}
                    id="scrollBodyViewport"
                    className={`scroll-body-viewport ${!isScrollOpen ? 'hidden' : ''}`}
                    style={{
                      transform: `scale(${scrollScale})`,
                      transformOrigin: 'top center',
                      transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    {renderChapterBody()}
                  </div>

                  <div
                    id="scrollFooterBar"
                    className={`scroll-footer-bar ${
                      !(isScrollOpen && isScrollConfirmed) ? 'hidden' : ''
                    }`}
                  >
                    <div
                      id="footerStatusPill"
                      className="footer-status-pill"
                      title="Bấm để phát ngay hoặc tạm dừng thuyết minh"
                      onClick={() => {
                        if (countdownSec !== null) {
                          playPodcastAtRatio(null);
                        } else if (isPodcastPlaying) {
                          stopAllNarration();
                        } else {
                          playPodcastAtRatio(null);
                        }
                      }}
                    >
                      {countdownSec !== null ? (
                        <span>⏳ Luận giải sau {countdownSec}s... (Bấm phát ngay)</span>
                      ) : isPodcastPlaying ? (
                        <span>
                          🔊 Đang luận giải ({formatTime(podcastTime)} / {formatTime(podcastDuration)})
                        </span>
                      ) : (
                        <span>▶ Nghe luận giải lá số</span>
                      )}
                    </div>

                    <div className="footer-controls">
                      <button
                        id="footerCompatBtn"
                        type="button"
                        className="footer-btn"
                        style={{ borderColor: 'var(--scroll-accent)', color: 'var(--scroll-title)' }}
                        onClick={() => {
                          setActiveChapter(6);
                          if (scrollBodyRef.current) scrollBodyRef.current.scrollTop = 0;
                        }}
                      >
                        🔮 Tra Cứu Hợp Tuổi
                      </button>
                      <button
                        id="footerOpenCard2Btn"
                        type="button"
                        className="footer-btn"
                        style={{ borderColor: 'var(--scroll-accent)', color: 'var(--scroll-title)' }}
                        onClick={() => {
                          window.dispatchEvent(
                            new CustomEvent('app:set-slide', { detail: { tabIndex: 10, slide: 1 } })
                          );
                        }}
                      >
                        🧩 Ma Trận 12 Con Giáp ▶
                      </button>
                      <button
                        id="footerAutoSyncBtn"
                        type="button"
                        className="footer-btn"
                        onClick={() => setAutoSyncScroll((prev) => !prev)}
                      >
                        {autoSyncScroll ? '⟳ Tự Cuộn: Bật' : '⟳ Tự Cuộn: Tắt'}
                      </button>
                      <button
                        id="footerPrevBtn"
                        type="button"
                        className="footer-btn"
                        onClick={() => turnScrollChapter(-1)}
                      >
                        ◀ Hồi Trước
                      </button>
                      <button
                        id="footerNextBtn"
                        type="button"
                        className="footer-btn"
                        onClick={() => turnScrollChapter(1)}
                      >
                        Hồi Tiếp ▶
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trục cuộn trái */}
              <div
                ref={leftRodRef}
                id="leftScrollRod"
                className={`scroll-rod left ${openPercent <= 1 ? 'hidden' : ''}`}
                style={{ left: `${leftRollerLeftPct}%`, width: 52 }}
                title="Bấm vào trục trái để nổ 3D & lùi trang (hoặc kéo để mở/cuộn)"
                onPointerDown={(e) => startRodPointer(e, 'left')}
              >
                <span className="scroll-rod-cap top" />
                <div className="scroll-rod-fretwork" aria-hidden="true" />
                <span className="scroll-rod-nav-hint" aria-hidden="true">
                  ◀
                </span>
                <div className="scroll-rod-fretwork" aria-hidden="true" />
                <span className="scroll-rod-cap bottom" />
                <ScrollRodPendant />
              </div>

              {/* Trục cuộn phải */}
              <div
                ref={rightRodRef}
                id="rightScrollRod"
                className={`scroll-rod right ${
                  openPercent <= 1 && !isAbsorbingIntoBagua ? 'hidden' : ''
                }`}
                style={{ left: `${rightRollerLeftPct}%`, width: 52 }}
                title="Bấm vào trục phải để qua trang (hoặc kéo để mở/cuộn)"
                onPointerDown={(e) => startRodPointer(e, 'right')}
              >
                <span className="scroll-rod-cap top" />
                <div className="scroll-rod-fretwork" aria-hidden="true" />
                <span className="scroll-rod-nav-hint" aria-hidden="true">
                  ▶
                </span>

                <button
                  id="closeScrollCordBtn"
                  type="button"
                  className={`right-roller-cord-btn ${!isScrollOpen ? 'hidden' : ''}`}
                  title="Bấm để cuộn lại và thu vào vòng Bát Quái"
                  aria-label="Cuộn lại"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    closeScrollByCord();
                  }}
                >
                  <span className="right-roller-cord-icon">☯</span>
                  <span className="right-roller-cord-label">Cuộn Lại</span>
                </button>

                <div className="scroll-rod-fretwork" aria-hidden="true" />
                <span className="scroll-rod-cap bottom" />
                <ScrollRodPendant />
              </div>
            </div>
          </div>
        </div>
  );
};

export default HoroscopeScrollExperience;
