export type SiteTheme = 'liquid-glass' | 'dark-liquid-glass' | 'glassmorphism' | 'light-glassmorphism' | 'cowhide-leather' | 'dark-cowhide-leather' | 'light-cowhide-leather' | 'walnut-wood' | 'light-walnut-wood' | 'deep-ocean' | 'light-deep-ocean' | 'frost-ice-neu' | 'neumorphism-soft-ui' | 'dark-neumorphism-soft-ui' | 'flat-soft-ui' | 'dark-flat-soft-ui' | 'color-flat-soft-ui' | 'soft-elevated-ui' | 'dark-soft-elevated-ui' | 'mica-fluent' | 'dark-mica-fluent' | 'iridescent-liquid-glass' | 'dark-iridescent-liquid-glass' | string;

export interface MemoryPhoto {
  id: string | number;
  companyId?: string;
  category?: string;
  titleVi: string;
  year: string;
  locationVi: string;
  tagVi: string;
  imageUrl: string;
  descVi: string;
  quoteVi?: string;
  teamSize?: string;
  // Backward compatibility fields
  title?: string;
  company?: string;
  location?: string;
  team?: string;
  tag?: string;
  img?: string;
  desc?: string;
}

export interface WeatherPreset {
  temp: string;
  condition: string;
  conditionVi?: string;
  badge?: string;
  bgStyle?: string;
  location?: string;
  time?: string;
  dateLabel?: string;
}

export interface PageMeta {
  id: number;
  name?: string;
  shortTitle?: string;
  shortTitleEn?: string;
  icon?: string;
  path?: string;
}

export interface ProjectStarAction {
  step: string;
  title: string;
  desc: string;
}

export interface ProjectStarData {
  situation: string;
  approach: string;
  actions: ProjectStarAction[];
  results: string[];
}

export interface ProjectDetailedSpec {
  subtitleEn?: string;
  tagline?: string;
  overview: string[];
  context: {
    intro: string;
    challenges: string[];
    challengeTitles?: string[];
    conclusion: string;
  };
  objectives: {
    title: string;
    items: string[];
  }[];
  scopeItems: {
    code: string;
    title: string;
    intro: string;
    tasks: string[];
    note?: string;
    deliverable: string;
  }[];
  methodology: {
    intro: string;
    phases: {
      stage: string;
      title: string;
      desc: string;
    }[];
    outro: string;
  };
  metrics: {
    intro: string;
    table: {
      category: string;
      indicators: string;
    }[];
    outro: string;
  };
  pmRoles: {
    intro: string;
    items: {
      role: string;
      desc: string;
    }[];
  };
  expectedOutcomes: {
    intro: string;
    items: {
      dimension: string;
      desc: string;
    }[];
    outro: string;
  };
  philosophy: {
    paragraphs: string[];
    coreMessage: string;
  };
}

export interface ProjectData {
  id: string;
  code: string;
  number: string;
  title: string;
  subtitleEn?: string;
  tagline?: string;
  groupTitle: string;
  groupKey: string;
  description: string;
  phase: string;
  progressText: string;
  progressPercent: number;
  role: string;
  hashtags: string[];
  image: string;
  mindmap?: string;
  quote?: string;
  star: ProjectStarData;
  detailedSpec?: ProjectDetailedSpec;
}

export interface InterviewQuestion {
  stt: number;
  categoryKey: string;
  categoryVi: string;
  timestamp: string;
  startSec: number;
  endSec: number;
  askerVi: string;
  questionVi: string;
  answererVi: string;
  answerVi: string;
  keyTakeawayVi: string;
}

export interface EnterpriseSystem {
  id: string;
  code: string;
  name: string;
  category: string;
  url: string;
  badge: string;
  description: string;
  features: string[];
  metrics: string;
  status: 'active' | 'maintenance' | 'beta';
  bgVideoUrl?: string;
  bannerUrl?: string;
  iconName?: string;
  themeColor?: string;
  youtubeId?: string;
  abbr?: string;
  nameVi?: string;
  nameEn?: string;
  categoryVi?: string;
  categoryEn?: string;
  descriptionVi?: string;
  descriptionEn?: string;
  featuresVi?: string[];
  featuresEn?: string[];
  metricsVi?: string;
  metricsEn?: string;
  accentColor?: string;
  techStack?: string[];
  videoPoster?: string;
  videoWebm?: string;
  videoMp4?: string;
  [key: string]: any;
}

export type SystemData = EnterpriseSystem;
export type ServiceData = DomainData;

export interface DomainData {
  id: string;
  serviceCode?: string;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  statusBadge?: string;
  statusBadgeEn?: string;
  professionalMessage?: string;
  coreCompetency?: string;
  experienceAndScale?: string;
  operationalCapabilityLabel?: string;
  operationalCapability?: string;
  keyResultsSummary?: string;
  techAndSystemsSummary?: string;
  techStack?: string[];
  valueDelivered?: string;
  typicalRolesLine?: string;
  typicalEntitiesLabel?: string;
  typicalEntitiesLine?: string;
  tag: string;
  desc: string;
  descEn: string;
  color: string;
  icon: string;
  customIllustrationUrl?: string;
  metrics: { label: string; value: string }[];
  details?: string[];
  experienceItems?: string[];
  scaleAndScope?: { label: string; content: string; icon?: string }[];
  operationalChallenges?: string[];
  techSolutions?: { name: string; desc: string }[];
  operationalResults?: { indicator: string; outcome: string }[];
  summaryNote?: string;
  rolesHeld?: string[];
  ecosystemNote?: string;
  companies: string[];
  companyLogos?: { name: string; logo: string; fallbackLogo?: string; url?: string }[];
  tools: string[];
  badgeClass?: string;
  badgeText?: string;
  overview?: string;
  results?: { metric: string; label: string; detail?: string; desc?: string }[];
  focusAreas?: string[];
  toolsAndMethods?: string[];
  keyValue?: string;
  pillars?: { title: string; desc: string; metrics?: string[] }[];
  challengesAndSolutions?: { challenge: string; solution: string; result?: string }[];
}

