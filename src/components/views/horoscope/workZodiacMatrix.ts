export type ZodiacId =
  | 'than'
  | 'thin'
  | 'suu'
  | 'hoi'
  | 'tuat'
  | 'dau'
  | 'ty'
  | 'mui'
  | 'dan'
  | 'mao'
  | 'ty_ran'
  | 'ngo';

export type ZodiacFilterGroup = 'all' | 'harmony' | 'support' | 'avoid';

export type NguHanhElement = 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ';

export interface WorkZodiacEntry {
  id: ZodiacId;
  chi: string;
  animalVi: string;
  displayName: string;
  emoji: string;
  score: number;
  filterGroup: Exclude<ZodiacFilterGroup, 'all'>;
  tier: 'high' | 'medium' | 'caution';
  verdictLabel: string;
  headlineTag: string;
  relationBadge: string;
  sampleYears: string;
  workEnvironment: string;
  deskDirection: string;
  advice: string;
}

export interface BirthYearWorkProfile {
  year: number;
  can: string;
  chi: string;
  canChi: string;
  napAm: string;
  element: NguHanhElement;
  zodiac: WorkZodiacEntry;
  adjustedScore: number;
  elementVerdict: string;
  canVerdict: string;
  workFitSummary: string;
  isRecommendedToWorkTogether: boolean;
}

export const HOST_PROFILE = {
  fullName: 'Nguyễn Hùng Thái',
  birthYear: 1984,
  canChi: 'Giáp Tý',
  napAm: 'Hải Trung Kim',
  element: 'Kim' as NguHanhElement,
  can: 'Giáp',
  chi: 'Tý',
};

export const WORK_ZODIAC_FILTER_OPTIONS: ReadonlyArray<{
  id: ZodiacFilterGroup;
  label: string;
}> = [
  { id: 'all', label: 'Tất cả 12 Giáp' },
  { id: 'harmony', label: 'Tam Hợp / Lục Hợp' },
  { id: 'support', label: 'Tương Trợ' },
  { id: 'avoid', label: 'Cần tránh xung' },
];

export const WORK_ZODIAC_MATRIX: ReadonlyArray<WorkZodiacEntry> = [
  {
    id: 'than',
    chi: 'Thân',
    animalVi: 'Khỉ',
    displayName: 'Tuổi Thân (Khỉ)',
    emoji: '🐒',
    score: 98,
    filterGroup: 'harmony',
    tier: 'high',
    verdictLabel: 'Rất hợp làm việc',
    headlineTag: 'Đồng chí hướng & Tương trợ hoàn hảo',
    relationBadge: 'Tam Hợp (Thân - Tý - Thìn)',
    sampleYears: '1968, 1980, 1992, 2004, 2016',
    workEnvironment: 'Đổi mới công nghệ, Chiến lược sản phẩm, Xử lý tình huống linh hoạt',
    deskDirection: 'Hướng Tây Nam hoặc Tây',
    advice:
      'Người tuổi Thân nhanh nhẹn, sáng tạo, phối hợp ăn ý với tính cẩn trọng và chiến lược của Giáp Tý, tạo nên bộ đôi bứt phá ngoạn mục.',
  },
  {
    id: 'thin',
    chi: 'Thìn',
    animalVi: 'Rồng',
    displayName: 'Tuổi Thìn (Rồng)',
    emoji: '🐉',
    score: 96,
    filterGroup: 'harmony',
    tier: 'high',
    verdictLabel: 'Rất hợp làm việc',
    headlineTag: 'Tầm nhìn lớn & Cộng hưởng bứt phá',
    relationBadge: 'Tam Hợp (Thân - Tý - Thìn)',
    sampleYears: '1964, 1976, 1988, 2000, 2012',
    workEnvironment: 'Quản trị dự án quy mô lớn, Chuyển đổi số, Khởi tạo hệ sinh thái',
    deskDirection: 'Hướng Đông Nam hoặc Tây Bắc',
    advice:
      'Tuổi Thìn mang khí chất quyết đoán và tầm nhìn bao quát, kết hợp cùng sự tỉ mỉ hệ thống của Giáp Tý giúp mở rộng quy mô bền vững.',
  },
  {
    id: 'suu',
    chi: 'Sửu',
    animalVi: 'Trâu',
    displayName: 'Tuổi Sửu (Trâu)',
    emoji: '🐃',
    score: 95,
    filterGroup: 'harmony',
    tier: 'high',
    verdictLabel: 'Rất hợp làm việc',
    headlineTag: 'Bền bỉ kỷ luật & Điểm tựa tin cậy',
    relationBadge: 'Lục Hợp (Tý - Sửu)',
    sampleYears: '1961, 1973, 1985, 1997, 2009',
    workEnvironment: 'Vận hành doanh nghiệp, Tài chính quản trị, Kiểm soát chất lượng',
    deskDirection: 'Hướng Đông Bắc hoặc Chính Bắc',
    advice:
      'Lục Hợp Tý – Sửu tạo nền tảng thực thi cực kỳ vững chắc. Tuổi Sửu kiên định giữ nhịp độ ổn định và bảo đảm kỷ luật cho kế hoạch dài hạn.',
  },
  {
    id: 'hoi',
    chi: 'Hợi',
    animalVi: 'Heo',
    displayName: 'Tuổi Hợi (Heo)',
    emoji: '🐖',
    score: 88,
    filterGroup: 'support',
    tier: 'medium',
    verdictLabel: 'Hợp tác thuận lợi',
    headlineTag: 'Chân thành thấu cảm & Kết nối thuận hòa',
    relationBadge: 'Tam Hội Thủy (Hợi - Tý - Sửu)',
    sampleYears: '1971, 1983, 1995, 2007, 2019',
    workEnvironment: 'Quan hệ đối tác, Phát triển con người, Thiết kế trải nghiệm dịch vụ',
    deskDirection: 'Hướng Tây Bắc hoặc Chính Bắc',
    advice:
      'Cùng thuộc Tam Hội phương Bắc, tuổi Hợi giúp cân bằng áp lực, duy trì tinh thần hợp tác cởi mở và giữ gìn uy tín chung trong tập thể.',
  },
  {
    id: 'tuat',
    chi: 'Tuất',
    animalVi: 'Chó',
    displayName: 'Tuổi Tuất (Chó)',
    emoji: '🐕',
    score: 85,
    filterGroup: 'support',
    tier: 'medium',
    verdictLabel: 'Hợp tác thuận lợi',
    headlineTag: 'Trách nhiệm cao & Bảo chứng tin cậy',
    relationBadge: 'Bình Hòa Trung Tín (Tý - Tuất)',
    sampleYears: '1970, 1982, 1994, 2006, 2018',
    workEnvironment: 'Kiểm toán hệ thống, Quản trị rủi ro, Điều phối vận hành chuẩn mực',
    deskDirection: 'Hướng Tây Bắc hoặc Chính Nam',
    advice:
      'Sự thẳng thắn và tinh thần trách nhiệm của tuổi Tuất giúp rà soát điểm mù, đảm bảo mọi cam kết dự án được thực thi đúng hạn.',
  },
  {
    id: 'dau',
    chi: 'Dậu',
    animalVi: 'Gà',
    displayName: 'Tuổi Dậu (Gà)',
    emoji: '🐓',
    score: 84,
    filterGroup: 'support',
    tier: 'medium',
    verdictLabel: 'Hợp tác thuận lợi',
    headlineTag: 'Tỉ mỉ chuẩn xác & Tối ưu quy trình',
    relationBadge: 'Kim Thủy Tương Sinh (Dậu - Tý)',
    sampleYears: '1969, 1981, 1993, 2005, 2017',
    workEnvironment: 'Thiết kế giao diện, Tinh gọn quy trình, Nghiên cứu dữ liệu chuyên sâu',
    deskDirection: 'Hướng Chính Tây hoặc Đông Nam',
    advice:
      'Tuổi Dậu sắc sảo trong từng chi tiết kỹ thuật và tiêu chuẩn thẩm mỹ; khi phân công rõ khâu kiểm duyệt sẽ nâng cao chất lượng đầu ra.',
  },
  {
    id: 'ty',
    chi: 'Tý',
    animalVi: 'Chuột',
    displayName: 'Tuổi Tý (Chuột)',
    emoji: '🐁',
    score: 82,
    filterGroup: 'support',
    tier: 'medium',
    verdictLabel: 'Hợp tác thuận lợi',
    headlineTag: 'Đồng điệu tư duy & Nhạy bén cơ hội',
    relationBadge: 'Đồng Khí Bình Hòa (Tý - Tý)',
    sampleYears: '1960, 1972, 1984, 1996, 2008',
    workEnvironment: 'Phân tích chiến lược, Tư duy sản phẩm, Tối ưu tài nguyên thông minh',
    deskDirection: 'Hướng Chính Bắc hoặc Đông Nam',
    advice:
      'Hai bộ óc nhanh nhạy dễ hiểu ý nhau tức thì; nên phân tách rõ người ra quyết định cuối và người phụ trách thực thi để tránh trùng vai.',
  },
  {
    id: 'mui',
    chi: 'Mùi',
    animalVi: 'Dê',
    displayName: 'Tuổi Mùi (Dê)',
    emoji: '🐐',
    score: 70,
    filterGroup: 'avoid',
    tier: 'caution',
    verdictLabel: 'Cần phân vai rõ',
    headlineTag: 'Khác biệt nhịp độ & Cần thống nhất kỳ vọng',
    relationBadge: 'Tương Hại (Tý - Mùi)',
    sampleYears: '1967, 1979, 1991, 2003, 2015',
    workEnvironment: 'Sáng tạo nội dung, Tư vấn chuyên môn độc lập, Thiết kế mỹ thuật',
    deskDirection: 'Hướng Tây Nam hoặc Chính Đông',
    advice:
      'Tý – Mùi dễ phát sinh hiểu lầm về tiến độ và tiêu chí nghiệm thu. Cần văn bản hóa KPI, mốc bàn giao và giao tiếp minh bạch ngay từ đầu.',
  },
  {
    id: 'dan',
    chi: 'Dần',
    animalVi: 'Hổ',
    displayName: 'Tuổi Dần (Hổ)',
    emoji: '🐅',
    score: 78,
    filterGroup: 'support',
    tier: 'medium',
    verdictLabel: 'Phối hợp ổn định',
    headlineTag: 'Tiên phong bứt phá & Mở đường thị trường',
    relationBadge: 'Thủy Sinh Mộc (Tý - Dần)',
    sampleYears: '1962, 1974, 1986, 1998, 2010',
    workEnvironment: 'Phát triển kinh doanh, Dẫn dắt đội ngũ mới, Đột phá tăng trưởng',
    deskDirection: 'Hướng Đông Bắc hoặc Chính Đông',
    advice:
      'Tuổi Dần mạnh về tiên phong và quyết liệt, rất hợp để Giáp Tý hậu thuẫn kiến trúc hạ tầng và chiến lược hậu cần phía sau.',
  },
  {
    id: 'mao',
    chi: 'Mão',
    animalVi: 'Mèo',
    displayName: 'Tuổi Mão (Mèo)',
    emoji: '🐈',
    score: 72,
    filterGroup: 'avoid',
    tier: 'caution',
    verdictLabel: 'Cần lưu ý giao tiếp',
    headlineTag: 'Nhạy cảm góc nhìn & Cần rõ ranh giới',
    relationBadge: 'Tương Hình (Tý - Mão)',
    sampleYears: '1963, 1975, 1987, 1999, 2011',
    workEnvironment: 'Chăm sóc khách hàng cao cấp, Biên tập truyền thông, Thiết kế chi tiết',
    deskDirection: 'Hướng Chính Đông hoặc Tây Bắc',
    advice:
      'Tý – Mão thuộc diện Tương Hình trong góp ý trực diện. Nên ưu tiên phản hồi dựa trên số liệu khách quan và phân tách rõ quyền hạn.',
  },
  {
    id: 'ty_ran',
    chi: 'Tỵ',
    animalVi: 'Rắn',
    displayName: 'Tuổi Tỵ (Rắn)',
    emoji: '🐍',
    score: 80,
    filterGroup: 'support',
    tier: 'medium',
    verdictLabel: 'Phối hợp ổn định',
    headlineTag: 'Thầm hợp chiến lược & Điềm tĩnh xử lý',
    relationBadge: 'Thầm Hợp (Tý - Tỵ)',
    sampleYears: '1965, 1977, 1989, 2001, 2013',
    workEnvironment: 'Hoạch định dài hạn, Kiến trúc giải pháp, Đàm phán hợp đồng lớn',
    deskDirection: 'Hướng Đông Nam hoặc Chính Tây',
    advice:
      'Sự điềm tĩnh và tính toán kín kẽ của tuổi Tỵ giúp Giáp Tý kiểm chứng kỹ các phương án rủi ro trước khi triển khai trên diện rộng.',
  },
  {
    id: 'ngo',
    chi: 'Ngọ',
    animalVi: 'Ngựa',
    displayName: 'Tuổi Ngọ (Ngựa)',
    emoji: '🐎',
    score: 65,
    filterGroup: 'avoid',
    tier: 'caution',
    verdictLabel: 'Không hợp làm chung sát',
    headlineTag: 'Đối lập phong cách & Cần cầu nối trung gian',
    relationBadge: 'Lục Xung (Tý - Ngọ)',
    sampleYears: '1966, 1978, 1990, 2002, 2014',
    workEnvironment: 'Triển khai thực địa độc lập, Sự kiện năng động, Truyền cảm hứng',
    deskDirection: 'Hướng Chính Nam hoặc Đông Bắc',
    advice:
      'Tý – Ngọ thuộc cặp Lục Xung nên dễ tranh luận gay gắt khi chung một quy trình. Hiệu quả nhất là giao mảng độc lập theo mục tiêu đầu ra.',
  },
];

const CAN_LIST = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'] as const;
const CHI_LIST = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'] as const;
const ZODIAC_ID_BY_MOD12: ReadonlyArray<ZodiacId> = [
  'than',
  'dau',
  'tuat',
  'hoi',
  'ty',
  'suu',
  'dan',
  'mao',
  'thin',
  'ty_ran',
  'ngo',
  'mui',
];

const NAP_AM_PAIRS: ReadonlyArray<{ name: string; element: NguHanhElement }> = [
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
];

export function getZodiacEntryById(id: ZodiacId): WorkZodiacEntry {
  return WORK_ZODIAC_MATRIX.find((item) => item.id === id) ?? WORK_ZODIAC_MATRIX[0];
}

export function resolveBirthYearProfile(year: number): BirthYearWorkProfile | null {
  if (!Number.isInteger(year) || year < 1920 || year > 2050) {
    return null;
  }

  const can = CAN_LIST[((year % 10) + 10) % 10];
  const mod12 = ((year % 12) + 12) % 12;
  const chi = CHI_LIST[mod12];
  const zodiacId = ZODIAC_ID_BY_MOD12[mod12];
  const zodiac = getZodiacEntryById(zodiacId);

  const cycleIdx = (((year - 1984) % 60) + 60) % 60;
  const pairIdx = Math.floor(cycleIdx / 2);
  const napAmInfo = NAP_AM_PAIRS[pairIdx] ?? NAP_AM_PAIRS[0];

  let elementDelta = 0;
  let elementVerdict = 'Bình hòa Nạp Âm';
  if (napAmInfo.element === 'Thổ') {
    elementDelta = 2;
    elementVerdict = 'Thổ sinh Kim (Rất có lợi khi hợp tác)';
  } else if (napAmInfo.element === 'Thủy') {
    elementDelta = 1;
    elementVerdict = 'Kim sinh Thủy (Bổ trợ dòng chảy ý tưởng)';
  } else if (napAmInfo.element === 'Kim') {
    elementDelta = 1;
    elementVerdict = 'Lưỡng Kim Bình Hòa (Đồng điệu tiêu chuẩn)';
  } else if (napAmInfo.element === 'Mộc') {
    elementDelta = -2;
    elementVerdict = 'Kim khắc Mộc (Cần phân ranh giới quyền hạn)';
  } else if (napAmInfo.element === 'Hỏa') {
    elementDelta = -4;
    elementVerdict = 'Hỏa khắc Kim (Cần tiết chế áp lực tiến độ)';
  }

  let canDelta = 0;
  let canVerdict = 'Thiên Can bình hòa';
  if (can === 'Kỷ') {
    canDelta = 2;
    canVerdict = 'Giáp – Kỷ Nhị Hợp (Ăn ý về định hướng)';
  } else if (can === 'Nhâm' || can === 'Quý') {
    canDelta = 1;
    canVerdict = `${can} Thủy sinh Giáp Mộc (Hỗ trợ thực thi)`;
  } else if (can === 'Canh') {
    canDelta = -2;
    canVerdict = 'Canh – Giáp tương xung (Dễ phản biện gắt)';
  } else if (can === 'Mậu') {
    canDelta = -1;
    canVerdict = 'Giáp – Mậu cần thống nhất tiêu chuẩn trước';
  }

  const adjustedScore = Math.max(58, Math.min(99, zodiac.score + elementDelta + canDelta));
  const isRecommendedToWorkTogether = adjustedScore >= 76 && zodiac.filterGroup !== 'avoid';

  const workFitSummary = isRecommendedToWorkTogether
    ? adjustedScore >= 90
      ? 'Hợp tác rất tốt — Nên ưu tiên đồng hành dự án trọng điểm'
      : 'Hợp tác thuận lợi — Phối hợp nhịp nhàng khi rõ mục tiêu'
    : 'Ít hợp làm chung sát — Nên tách mảng độc lập & chốt KPI rõ';

  return {
    year,
    can,
    chi,
    canChi: `${can} ${chi}`,
    napAm: napAmInfo.name,
    element: napAmInfo.element,
    zodiac,
    adjustedScore,
    elementVerdict,
    canVerdict,
    workFitSummary,
    isRecommendedToWorkTogether,
  };
}
