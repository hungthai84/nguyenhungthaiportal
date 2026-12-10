import type { BannerPageKey } from '@/utils/bannerVideoMatcher';
import type { PickedDriveVideo } from '@/services/googleDriveBannerService';

export interface DriveBannerDefaultEntry extends PickedDriveVideo {
  assignedPage: BannerPageKey;
  matchedKeyword: string;
  matchConfidence: 'auto';
  addedAt: number;
}

interface RawDriveBannerLinkItem {
  pageKey: BannerPageKey;
  fileName: string;
  fileId: string;
  matchedKeyword: string;
  previewUrl: string;
}

export const BANNER_GIF_URLS = {
  services: '',
  projects: '',
  interface: '',
  systems: '',
  wallpaper: '',
  education: '',
  experience: '',
  memories: '',
  horoscope: '',
  contact: '',
} as const;

const isGifUrl = (url: string): boolean => /\.gif(\?|#|$)/i.test(url.trim());

/**
 * Đã xóa toàn bộ nền GIF trên các Banner Card theo yêu cầu.
 */
const DRIVE_VIDEO_BANNER_SEED_LIST: RawDriveBannerLinkItem[] = [];

export const VIDEO_BANNER_CONFIG: Record<
  | 'contact'
  | 'horoscope'
  | 'interface'
  | 'education'
  | 'wallpaper'
  | 'memories'
  | 'experience'
  | 'systems'
  | 'services'
  | 'projects'
  | 'skills'
  | 'aiAssistant',
  { videoId: string; title: string; previewUrl: string }
> = {
  contact: {
    videoId: BANNER_GIF_URLS.contact,
    title: 'Banner Đặt lịch',
    previewUrl: BANNER_GIF_URLS.contact,
  },
  horoscope: {
    videoId: BANNER_GIF_URLS.horoscope,
    title: 'Banner Tử Vi',
    previewUrl: BANNER_GIF_URLS.horoscope,
  },
  interface: {
    videoId: BANNER_GIF_URLS.interface,
    title: 'Banner Giao diện',
    previewUrl: BANNER_GIF_URLS.interface,
  },
  education: {
    videoId: BANNER_GIF_URLS.education,
    title: 'Banner Học vấn',
    previewUrl: BANNER_GIF_URLS.education,
  },
  wallpaper: {
    videoId: BANNER_GIF_URLS.wallpaper,
    title: 'Banner Hình nền',
    previewUrl: BANNER_GIF_URLS.wallpaper,
  },
  memories: {
    videoId: BANNER_GIF_URLS.memories,
    title: 'Banner Kỷ niệm',
    previewUrl: BANNER_GIF_URLS.memories,
  },
  experience: {
    videoId: 'https://i.postimg.cc/W1CqbcTg/Hinh-nen-trang-Kinh-nghiem.png',
    title: 'Banner Kinh nghiệm',
    previewUrl: 'https://i.postimg.cc/W1CqbcTg/Hinh-nen-trang-Kinh-nghiem.png',
  },
  systems: {
    videoId: BANNER_GIF_URLS.systems,
    title: 'Banner Hệ thống',
    previewUrl: BANNER_GIF_URLS.systems,
  },
  services: {
    videoId: BANNER_GIF_URLS.services,
    title: 'Banner Dịch vụ',
    previewUrl: BANNER_GIF_URLS.services,
  },
  projects: {
    videoId: BANNER_GIF_URLS.projects,
    title: 'Banner Dự án',
    previewUrl: BANNER_GIF_URLS.projects,
  },
  skills: {
    videoId: BANNER_GIF_URLS.wallpaper,
    title: 'Banner Kỹ năng',
    previewUrl: BANNER_GIF_URLS.wallpaper,
  },
  aiAssistant: {
    videoId: 'https://cdn.scena.ai/project/10223/c81ba72750f77882cc06ff84414c9117c0705d99efc1e6e0ad519af88a4fc731.mp4',
    title: 'Video Banner AI hỗ trợ',
    previewUrl: 'https://cdn.scena.ai/project/10223/c81ba72750f77882cc06ff84414c9117c0705d99efc1e6e0ad519af88a4fc731.mp4',
  },
};

export type ManagedVideoBannerKey = keyof typeof VIDEO_BANNER_CONFIG;

export const getDefaultBannerVideoConfig = (pageKey: ManagedVideoBannerKey) =>
  VIDEO_BANNER_CONFIG[pageKey];

const DEFAULT_SEED_TIMESTAMP = 1795204136000;

export const DEFAULT_DRIVE_BANNER_ASSIGNMENTS: Partial<
  Record<BannerPageKey, DriveBannerDefaultEntry>
> = DRIVE_VIDEO_BANNER_SEED_LIST.reduce(
  (acc, item) => {
    const gif = isGifUrl(item.fileId);
    acc[item.pageKey] = {
      fileId: item.fileId,
      fileName: item.fileName,
      mimeType: gif ? 'image/gif' : 'video/mp4',
      mediaKind: gif ? 'image' : 'video',
      folderId: 'local-banners',
      folderName: 'Banner Media',
      folderPath: 'Banner Media',
      webViewLink: item.previewUrl,
      directStreamUrl: item.fileId,
      previewIframeUrl: item.fileId,
      directImageUrl: item.fileId,
      permissionStatus: 'public',
      permissionMessage: gif
        ? 'Ảnh động GIF banner mặc định đã cấu hình sẵn'
        : 'Liên kết media mặc định đã cấu hình sẵn',
      assignedPage: item.pageKey,
      matchedKeyword: item.matchedKeyword,
      matchConfidence: 'auto',
      addedAt: DEFAULT_SEED_TIMESTAMP,
    };
    return acc;
  },
  {} as Partial<Record<BannerPageKey, DriveBannerDefaultEntry>>
);
