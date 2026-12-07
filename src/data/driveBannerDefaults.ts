import type { BannerPageKey } from '@/utils/bannerVideoMatcher';
import {
  buildDriveDirectImageUrl,
  buildDriveDirectStreamUrl,
  buildDrivePreviewIframeUrl,
  type PickedDriveVideo,
} from '@/services/googleDriveBannerService';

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
  services: 'https://i.postimg.cc/zvFcZMBv/Dich-Vu.gif',
  projects: 'https://i.postimg.cc/rsNPXbmy/Du-an.gif',
  interface: 'https://i.postimg.cc/WzwHLK33/Giao-dien.gif',
  systems: 'https://i.postimg.cc/VsqTCSF7/He-thong.gif',
  wallpaper: 'https://i.postimg.cc/gcV5ZwKt/Hinh-nen.gif',
  education: 'https://i.postimg.cc/7P3c2CNR/Hoc-van.gif',
  experience: 'https://i.postimg.cc/WpGKkDnV/Kinh-nghiem.gif',
  memories: 'https://i.postimg.cc/gcV5ZwDP/Ky-niem.gif',
  horoscope: 'https://i.postimg.cc/DfrDXWg7/Tu-Vi.gif',
  contact: 'https://i.postimg.cc/KvmWrZq1/Dat-lich.gif',
} as const;

const isGifUrl = (url: string): boolean => /\.gif(\?|#|$)/i.test(url.trim());

/**
 * Danh sách ảnh động GIF nền banner card chính thức cho từng trang.
 */
const DRIVE_VIDEO_BANNER_SEED_LIST: RawDriveBannerLinkItem[] = [
  {
    pageKey: 'contact',
    fileName: 'Dat-lich.gif',
    fileId: BANNER_GIF_URLS.contact,
    matchedKeyword: 'Đặt lịch',
    previewUrl: BANNER_GIF_URLS.contact,
  },
  {
    pageKey: 'horoscope',
    fileName: 'Tu-Vi.gif',
    fileId: BANNER_GIF_URLS.horoscope,
    matchedKeyword: 'Tử Vi',
    previewUrl: BANNER_GIF_URLS.horoscope,
  },
  {
    pageKey: 'interface',
    fileName: 'Giao-dien.gif',
    fileId: BANNER_GIF_URLS.interface,
    matchedKeyword: 'Giao diện',
    previewUrl: BANNER_GIF_URLS.interface,
  },
  {
    pageKey: 'education',
    fileName: 'Hoc-van.gif',
    fileId: BANNER_GIF_URLS.education,
    matchedKeyword: 'Học vấn',
    previewUrl: BANNER_GIF_URLS.education,
  },
  {
    pageKey: 'wallpaper',
    fileName: 'Hinh-nen.gif',
    fileId: BANNER_GIF_URLS.wallpaper,
    matchedKeyword: 'Hình nền',
    previewUrl: BANNER_GIF_URLS.wallpaper,
  },
  {
    pageKey: 'memories',
    fileName: 'Ky-niem.gif',
    fileId: BANNER_GIF_URLS.memories,
    matchedKeyword: 'Kỷ niệm',
    previewUrl: BANNER_GIF_URLS.memories,
  },
  {
    pageKey: 'experience',
    fileName: 'Kinh-nghiem.gif',
    fileId: BANNER_GIF_URLS.experience,
    matchedKeyword: 'Kinh nghiệm',
    previewUrl: BANNER_GIF_URLS.experience,
  },
  {
    pageKey: 'systems',
    fileName: 'He-thong.gif',
    fileId: BANNER_GIF_URLS.systems,
    matchedKeyword: 'Hệ thống',
    previewUrl: BANNER_GIF_URLS.systems,
  },
  {
    pageKey: 'services',
    fileName: 'Dich-Vu.gif',
    fileId: BANNER_GIF_URLS.services,
    matchedKeyword: 'Dịch vụ',
    previewUrl: BANNER_GIF_URLS.services,
  },
  {
    pageKey: 'projects',
    fileName: 'Du-an.gif',
    fileId: BANNER_GIF_URLS.projects,
    matchedKeyword: 'Dự án',
    previewUrl: BANNER_GIF_URLS.projects,
  },
  {
    pageKey: 'skills',
    fileName: 'Hinh-nen.gif',
    fileId: BANNER_GIF_URLS.wallpaper,
    matchedKeyword: 'Kỹ năng',
    previewUrl: BANNER_GIF_URLS.wallpaper,
  },
];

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
    videoId: BANNER_GIF_URLS.experience,
    title: 'Banner Kinh nghiệm',
    previewUrl: BANNER_GIF_URLS.experience,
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
      folderId: '1rLLAhVL4kg6gboRMJN-OZK9x7fQte93k',
      folderName: 'Video Banner',
      folderPath: 'Website Hung Thai CV database / Video Banner',
      webViewLink: item.previewUrl,
      directStreamUrl: gif ? item.fileId : buildDriveDirectStreamUrl(item.fileId),
      previewIframeUrl: gif ? item.fileId : buildDrivePreviewIframeUrl(item.fileId),
      directImageUrl: gif ? item.fileId : buildDriveDirectImageUrl(item.fileId),
      permissionStatus: 'public',
      permissionMessage: gif
        ? 'Ảnh động GIF banner mặc định đã cấu hình sẵn'
        : 'Liên kết Google Drive mặc định đã cấu hình sẵn',
      assignedPage: item.pageKey,
      matchedKeyword: item.matchedKeyword,
      matchConfidence: 'auto',
      addedAt: DEFAULT_SEED_TIMESTAMP,
    };
    return acc;
  },
  {} as Partial<Record<BannerPageKey, DriveBannerDefaultEntry>>
);
