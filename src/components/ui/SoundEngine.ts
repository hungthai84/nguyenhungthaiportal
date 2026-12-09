import { AUDIO_PREF_EVENT, getSavedMutedPref } from '@/utils/audioPreference';
import { resolveTheme } from '@/config/ui/themeResolver';
import type { ThemeAcousticPreset } from '@/config/ui/themeEffects';

type ThemeAcousticProfile = ThemeAcousticPreset;

export type NavSoundGroupId =
  | 'headerNav'
  | 'footerPagination'
  | 'footerUtility'
  | 'contactMenu'
  | 'pinToggle'
  | 'mobileAndPopup';

export type NavSoundPresetId =
  | 'marimba'
  | 'glide'
  | 'crystal'
  | 'harp'
  | 'latch'
  | 'velvet'
  | 'bamboo'
  | 'off';

export type NavSoundPrefsMap = Record<NavSoundGroupId, NavSoundPresetId>;

export const NAV_SOUND_PREFS_STORAGE_KEY = 'hungthai_nav_sound_prefs_v1';
export const NAV_SOUND_PREFS_EVENT = 'hungthai:nav-sound-prefs-changed';

export const DEFAULT_NAV_SOUND_PREFS: NavSoundPrefsMap = {
  headerNav: 'marimba',
  footerPagination: 'glide',
  footerUtility: 'crystal',
  contactMenu: 'harp',
  pinToggle: 'latch',
  mobileAndPopup: 'velvet',
};

export interface NavSoundGroupMeta {
  id: NavSoundGroupId;
  icon: string;
  labelVi: string;
  labelEn: string;
  descVi: string;
  descEn: string;
  defaultPreset: NavSoundPresetId;
}

export interface NavSoundPresetMeta {
  id: NavSoundPresetId;
  labelVi: string;
  labelEn: string;
}

export const NAV_SOUND_GROUPS: ReadonlyArray<NavSoundGroupMeta> = [
  {
    id: 'headerNav',
    icon: 'compass',
    labelVi: 'Menu điều hướng đầu trang',
    labelEn: 'Header Main Navigation',
    descVi: 'Các nút chuyển mục trên thanh Header & danh sách trang',
    descEn: 'Top header page tabs and drawer page links',
    defaultPreset: 'marimba',
  },
  {
    id: 'footerPagination',
    icon: 'arrow-left-right',
    labelVi: 'Nút chuyển trang Trước / Sau',
    labelEn: 'Prev / Next Page Buttons',
    descVi: 'Nút lùi/tiến trang ở Footer và cụm nổi trên di động',
    descEn: 'Footer pagination arrows and mobile floating page nav',
    defaultPreset: 'glide',
  },
  {
    id: 'footerUtility',
    icon: 'sliders',
    labelVi: 'Nhóm tiện ích Footer',
    labelEn: 'Footer Utility Bar',
    descVi: 'Nút Ngôn ngữ, Giao diện, Hình nền, Tải PDF và Trợ lý AI',
    descEn: 'Language, Appearance, Wallpaper, PDF export, and AI tools',
    defaultPreset: 'crystal',
  },
  {
    id: 'contactMenu',
    icon: 'phone',
    labelVi: 'Nút Liên hệ & Danh sách kênh',
    labelEn: 'Contact & Radial Channels',
    descVi: 'Nút Liên hệ, vòng xoay kênh kết nối và sao chép nhanh',
    descEn: 'Contact pill, radial channel menu, and quick copy',
    defaultPreset: 'harp',
  },
  {
    id: 'pinToggle',
    icon: 'pin',
    labelVi: 'Nút Ghim / Tự ẩn Header',
    labelEn: 'Header Pin / Auto-hide',
    descVi: 'Khóa ghim thanh tiêu đề hoặc chuyển sang tự động ẩn',
    descEn: 'Locking or unlocking the sticky top header bar',
    defaultPreset: 'latch',
  },
  {
    id: 'mobileAndPopup',
    icon: 'menu',
    labelVi: 'Menu mở rộng & Bảng chọn nhanh',
    labelEn: 'Menu Drawer & Quick Popups',
    descVi: 'Mở/đóng menu di động và xác nhận mục trong popup',
    descEn: 'Mobile drawer open/close and quick popup selections',
    defaultPreset: 'velvet',
  },
];

export const NAV_SOUND_PRESETS: ReadonlyArray<NavSoundPresetMeta> = [
  { id: 'marimba', labelVi: 'Marimba Ngũ Cung', labelEn: 'Pentatonic Marimba' },
  { id: 'glide', labelVi: 'Lướt Sóng Điều Hướng', labelEn: 'Directional Glide' },
  { id: 'crystal', labelVi: 'Pha Lê Ngân', labelEn: 'Crystal Shimmer' },
  { id: 'harp', labelVi: 'Đàn Hạc Gảy', labelEn: 'Plucked Harp' },
  { id: 'latch', labelVi: 'Chốt Cơ Học', labelEn: 'Mechanical Latch' },
  { id: 'velvet', labelVi: 'Nhung Lụa Êm', labelEn: 'Velvet Air' },
  { id: 'bamboo', labelVi: 'Trúc Gõ Mộc', labelEn: 'Bamboo Woodblock' },
  { id: 'off', labelVi: 'Tắt nhóm này', labelEn: 'Mute Group' },
];

const VALID_NAV_PRESETS = new Set<NavSoundPresetId>(NAV_SOUND_PRESETS.map((p) => p.id));

function readStoredNavSoundPrefs(): NavSoundPrefsMap {
  if (typeof window === 'undefined') return { ...DEFAULT_NAV_SOUND_PREFS };
  try {
    const raw = window.localStorage.getItem(NAV_SOUND_PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_NAV_SOUND_PREFS };
    const parsed = JSON.parse(raw) as Partial<Record<NavSoundGroupId, string>>;
    const next: NavSoundPrefsMap = { ...DEFAULT_NAV_SOUND_PREFS };
    (Object.keys(DEFAULT_NAV_SOUND_PREFS) as NavSoundGroupId[]).forEach((groupId) => {
      const candidate = parsed?.[groupId] as NavSoundPresetId | undefined;
      if (candidate && VALID_NAV_PRESETS.has(candidate)) {
        next[groupId] = candidate;
      }
    });
    return next;
  } catch {
    return { ...DEFAULT_NAV_SOUND_PREFS };
  }
}

class SoundEngineClass {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastTapTime: number = 0;
  private lastFlipTime: number = 0;
  private lastBookSoundTime: number = 0;
  private activeThemeMode: string = 'liquid-glass';
  private activeAcousticProfile: ThemeAcousticProfile = resolveTheme('liquid-glass').acousticPreset;
  private globalMuted: boolean = getSavedMutedPref(false);
  private navSoundPrefs: NavSoundPrefsMap = readStoredNavSoundPrefs();

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener(AUDIO_PREF_EVENT, (evt: Event) => {
        const detail = (evt as CustomEvent<{ muted?: boolean }>).detail;
        const nextMuted =
          typeof detail?.muted === 'boolean' ? detail.muted : getSavedMutedPref(false);
        this.setGlobalMuted(nextMuted);
      });
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && this.ctx && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      });
    }
  }

  setGlobalMuted(muted: boolean) {
    this.globalMuted = Boolean(muted);
    if (this.globalMuted && this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  private canPlaySound(): boolean {
    if (typeof document !== 'undefined' && document.hidden) return false;
    return !this.globalMuted;
  }

  setThemeSoundMode(mode: string) {
    const resolved = resolveTheme(mode);
    this.activeThemeMode = resolved.id;
    this.activeAcousticProfile = resolved.acousticPreset;
  }

  private getActiveAcousticProfile(): ThemeAcousticProfile {
    return this.activeAcousticProfile || resolveTheme(this.activeThemeMode).acousticPreset;
  }

  private getVolumeGain(base: number): number {
    if (!this.canPlaySound()) return 0;
    return base;
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined' || !this.canPlaySound()) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const durationSec = 0.6;
    const length = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Warm pink-tinted noise (Paul Kellet's refined filter) for natural paper texture
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      data[i] = Math.max(-1, Math.min(1, pink * 0.14));
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  playPop() {
    try {
      const vol = this.getVolumeGain(0.12);
      if (vol <= 0) return;
      const ctx = this.getContext();
      if (!ctx) return;
      const profile = this.getActiveAcousticProfile();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = profile.oscType;
      osc.frequency.setValueAtTime(profile.popStartFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(profile.popEndFreq, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch {}
  }

  playTap() {
    try {
      if (!this.canPlaySound()) return;
      const now = Date.now();
      if (now - this.lastTapTime < 45) return;
      this.lastTapTime = now;
      const ctx = this.getContext();
      if (!ctx) return;
      const profile = this.getActiveAcousticProfile();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = profile.oscType;
      osc.frequency.setValueAtTime(profile.tapStartFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(profile.tapEndFreq, ctx.currentTime + profile.tapDur);
      gain.gain.setValueAtTime(0.11, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + profile.tapDur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + profile.tapDur);
    } catch {}
  }

  /**
   * Crisp tactile mouse click sound
   */
  playClick() {
    try {
      if (!this.canPlaySound()) return;
      const now = Date.now();
      if (now - this.lastTapTime < 35) return;
      this.lastTapTime = now;
      const ctx = this.getContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      const profile = this.getActiveAcousticProfile();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = profile.oscType;
      osc.frequency.setValueAtTime(profile.tapStartFreq * 1.05, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(120, profile.tapEndFreq * 0.85), t + 0.042);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.048);
    } catch {}
  }

  /**
   * Distinct dual-note harmonic chime when selecting an item, tab, card, or option
   */
  playSelect() {
    try {
      if (!this.canPlaySound()) return;
      const ctx = this.getContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      const profile = this.getActiveAcousticProfile();
      const notes = [profile.popStartFreq, profile.popEndFreq * 0.92];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = profile.oscType;
        const start = t + idx * 0.032;
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.12, start + 0.065);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.095, start + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.075);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.08);
      });
    } catch {}
  }

  playGlassChime() {
    try {
      if (!this.canPlaySound()) return;
      const ctx = this.getContext();
      if (!ctx) return;
      const profile = this.getActiveAcousticProfile();
      profile.chimeNotes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = profile.oscType;
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.04);
        gain.gain.setValueAtTime(0.06, ctx.currentTime + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.04 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.04);
        osc.stop(ctx.currentTime + i * 0.04 + 0.2);
      });
    } catch {}
  }

  playPageFlip() {
    try {
      if (!this.canPlaySound()) return;
      const now = Date.now();
      if (now - this.lastFlipTime < 80) return;
      this.lastFlipTime = now;
      const ctx = this.getContext();
      if (!ctx) return;
      const profile = this.getActiveAcousticProfile();
      profile.flipNotes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = profile.oscType;
        const start = ctx.currentTime + i * 0.045;
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.18, start + 0.09);
        gain.gain.setValueAtTime(0.085, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.11);
      });
    } catch {}
  }

  /**
   * Realistic tactile book cover opening sound (warm spine lift + airy paper sweep + soft settle)
   */
  playBookOpen() {
    try {
      if (!this.canPlaySound()) return;
      const now = Date.now();
      if (now - this.lastBookSoundTime < 90) return;
      this.lastBookSoundTime = now;
      const ctx = this.getContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      const noiseBuf = this.getNoiseBuffer(ctx);

      // 1. Soft hardcover/spine creak & air lift
      const liftSrc = ctx.createBufferSource();
      liftSrc.buffer = noiseBuf;
      const liftFilter = ctx.createBiquadFilter();
      liftFilter.type = 'bandpass';
      liftFilter.Q.setValueAtTime(1.1, t);
      liftFilter.frequency.setValueAtTime(420, t);
      liftFilter.frequency.exponentialRampToValueAtTime(1250, t + 0.14);
      liftFilter.frequency.exponentialRampToValueAtTime(680, t + 0.30);
      const liftGain = ctx.createGain();
      liftGain.gain.setValueAtTime(0.001, t);
      liftGain.gain.linearRampToValueAtTime(0.22, t + 0.04);
      liftGain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      liftSrc.connect(liftFilter);
      liftFilter.connect(liftGain);
      liftGain.connect(ctx.destination);
      liftSrc.start(t);
      liftSrc.stop(t + 0.34);

      // 2. Crisp paper edge shimmer
      const crispSrc = ctx.createBufferSource();
      crispSrc.buffer = noiseBuf;
      const crispFilter = ctx.createBiquadFilter();
      crispFilter.type = 'highpass';
      crispFilter.frequency.setValueAtTime(1900, t + 0.04);
      const crispGain = ctx.createGain();
      crispGain.gain.setValueAtTime(0.001, t + 0.04);
      crispGain.gain.linearRampToValueAtTime(0.11, t + 0.09);
      crispGain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      crispSrc.connect(crispFilter);
      crispFilter.connect(crispGain);
      crispGain.connect(ctx.destination);
      crispSrc.start(t + 0.04, 0.08);
      crispSrc.stop(t + 0.27);

      // 3. Soft open-book settle thump
      const thudOsc = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thudOsc.type = 'sine';
      thudOsc.frequency.setValueAtTime(135, t + 0.15);
      thudOsc.frequency.exponentialRampToValueAtTime(58, t + 0.27);
      thudGain.gain.setValueAtTime(0.001, t + 0.15);
      thudGain.gain.linearRampToValueAtTime(0.07, t + 0.165);
      thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      thudOsc.connect(thudGain);
      thudGain.connect(ctx.destination);
      thudOsc.start(t + 0.15);
      thudOsc.stop(t + 0.29);
    } catch {}
  }

  /**
   * Realistic paper page flip rustle synced to forward (+1) or backward (-1) page turns
   */
  playBookPageTurn(dir: 1 | -1 = 1) {
    try {
      if (!this.canPlaySound()) return;
      const now = Date.now();
      if (now - this.lastBookSoundTime < 75) return;
      this.lastBookSoundTime = now;
      const ctx = this.getContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      const noiseBuf = this.getNoiseBuffer(ctx);

      // 1. Initial finger brush / paper edge lift
      const edgeSrc = ctx.createBufferSource();
      edgeSrc.buffer = noiseBuf;
      const edgeFilter = ctx.createBiquadFilter();
      edgeFilter.type = 'bandpass';
      edgeFilter.Q.setValueAtTime(1.6, t);
      edgeFilter.frequency.setValueAtTime(dir === 1 ? 2300 : 1950, t);
      const edgeGain = ctx.createGain();
      edgeGain.gain.setValueAtTime(0.001, t);
      edgeGain.gain.linearRampToValueAtTime(0.14, t + 0.018);
      edgeGain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      edgeSrc.connect(edgeFilter);
      edgeFilter.connect(edgeGain);
      edgeGain.connect(ctx.destination);
      edgeSrc.start(t, 0.02);
      edgeSrc.stop(t + 0.095);

      // 2. Main paper arc swoosh across the spine
      const sweepSrc = ctx.createBufferSource();
      sweepSrc.buffer = noiseBuf;
      const sweepFilter = ctx.createBiquadFilter();
      sweepFilter.type = 'bandpass';
      sweepFilter.Q.setValueAtTime(1.25, t);
      if (dir === 1) {
        sweepFilter.frequency.setValueAtTime(880, t + 0.02);
        sweepFilter.frequency.exponentialRampToValueAtTime(2200, t + 0.13);
        sweepFilter.frequency.exponentialRampToValueAtTime(920, t + 0.24);
      } else {
        sweepFilter.frequency.setValueAtTime(1950, t + 0.02);
        sweepFilter.frequency.exponentialRampToValueAtTime(1050, t + 0.14);
        sweepFilter.frequency.exponentialRampToValueAtTime(760, t + 0.24);
      }
      const sweepGain = ctx.createGain();
      sweepGain.gain.setValueAtTime(0.001, t + 0.02);
      sweepGain.gain.linearRampToValueAtTime(0.24, t + 0.075);
      sweepGain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      sweepSrc.connect(sweepFilter);
      sweepFilter.connect(sweepGain);
      sweepGain.connect(ctx.destination);
      sweepSrc.start(t + 0.02, 0.14);
      sweepSrc.stop(t + 0.26);

      // 3. Gentle paper settle against opposite page
      const settleSrc = ctx.createBufferSource();
      settleSrc.buffer = noiseBuf;
      const settleFilter = ctx.createBiquadFilter();
      settleFilter.type = 'lowpass';
      settleFilter.frequency.setValueAtTime(720, t + 0.18);
      const settleGain = ctx.createGain();
      settleGain.gain.setValueAtTime(0.001, t + 0.18);
      settleGain.gain.linearRampToValueAtTime(0.11, t + 0.205);
      settleGain.gain.exponentialRampToValueAtTime(0.001, t + 0.27);
      settleSrc.connect(settleFilter);
      settleFilter.connect(settleGain);
      settleGain.connect(ctx.destination);
      settleSrc.start(t + 0.18, 0.28);
      settleSrc.stop(t + 0.28);
    } catch {}
  }

  /**
   * Soft muted book-closing sound when shutting cover or exiting book view
   */
  playBookClose() {
    try {
      if (!this.canPlaySound()) return;
      const now = Date.now();
      if (now - this.lastBookSoundTime < 75) return;
      this.lastBookSoundTime = now;
      const ctx = this.getContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      const noiseBuf = this.getNoiseBuffer(ctx);

      const puffSrc = ctx.createBufferSource();
      puffSrc.buffer = noiseBuf;
      const puffFilter = ctx.createBiquadFilter();
      puffFilter.type = 'lowpass';
      puffFilter.frequency.setValueAtTime(920, t);
      puffFilter.frequency.exponentialRampToValueAtTime(320, t + 0.16);
      const puffGain = ctx.createGain();
      puffGain.gain.setValueAtTime(0.001, t);
      puffGain.gain.linearRampToValueAtTime(0.18, t + 0.025);
      puffGain.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      puffSrc.connect(puffFilter);
      puffFilter.connect(puffGain);
      puffGain.connect(ctx.destination);
      puffSrc.start(t, 0.22);
      puffSrc.stop(t + 0.18);

      const thudOsc = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thudOsc.type = 'sine';
      thudOsc.frequency.setValueAtTime(115, t + 0.03);
      thudOsc.frequency.exponentialRampToValueAtTime(48, t + 0.15);
      thudGain.gain.setValueAtTime(0.001, t + 0.03);
      thudGain.gain.linearRampToValueAtTime(0.085, t + 0.045);
      thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      thudOsc.connect(thudGain);
      thudGain.connect(ctx.destination);
      thudOsc.start(t + 0.03);
      thudOsc.stop(t + 0.17);
    } catch {}
  }

  /**
   * Tactile paper-slide + subtle shelf-lift thud when pulling a book off the bookshelf
   */
  playBookPullOut() {
    try {
      if (!this.canPlaySound()) return;
      const now = Date.now();
      if (now - this.lastBookSoundTime < 85) return;
      this.lastBookSoundTime = now;

      const ctx = this.getContext();
      if (!ctx) return;

      const volScale = 1;

      const t = ctx.currentTime;
      const noiseBuf = this.getNoiseBuffer(ctx);

      // 1. Subtle low wooden shelf thud / tactile grip impulse
      const thudOsc = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thudOsc.type = 'triangle';
      thudOsc.frequency.setValueAtTime(148, t);
      thudOsc.frequency.exponentialRampToValueAtTime(62, t + 0.075);
      thudGain.gain.setValueAtTime(0.001, t);
      thudGain.gain.linearRampToValueAtTime(0.11 * volScale, t + 0.01);
      thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      thudOsc.connect(thudGain);
      thudGain.connect(ctx.destination);
      thudOsc.start(t);
      thudOsc.stop(t + 0.095);

      // 2. Crisp paper-slide / cloth-spine friction sweep along neighboring books
      const slideSrc = ctx.createBufferSource();
      slideSrc.buffer = noiseBuf;
      const slideFilter = ctx.createBiquadFilter();
      slideFilter.type = 'bandpass';
      slideFilter.Q.setValueAtTime(1.35, t);
      slideFilter.frequency.setValueAtTime(640, t + 0.012);
      slideFilter.frequency.exponentialRampToValueAtTime(1880, t + 0.11);
      slideFilter.frequency.exponentialRampToValueAtTime(860, t + 0.25);

      const slideGain = ctx.createGain();
      slideGain.gain.setValueAtTime(0.001, t + 0.01);
      slideGain.gain.linearRampToValueAtTime(0.24 * volScale, t + 0.055);
      slideGain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);

      slideSrc.connect(slideFilter);
      slideFilter.connect(slideGain);
      slideGain.connect(ctx.destination);
      slideSrc.start(t + 0.01, 0.04);
      slideSrc.stop(t + 0.27);

      // 3. Soft airy release brush as book clears the shelf edge
      const airSrc = ctx.createBufferSource();
      airSrc.buffer = noiseBuf;
      const airFilter = ctx.createBiquadFilter();
      airFilter.type = 'highpass';
      airFilter.frequency.setValueAtTime(2100, t + 0.06);
      const airGain = ctx.createGain();
      airGain.gain.setValueAtTime(0.001, t + 0.06);
      airGain.gain.linearRampToValueAtTime(0.085 * volScale, t + 0.11);
      airGain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);

      airSrc.connect(airFilter);
      airFilter.connect(airGain);
      airGain.connect(ctx.destination);
      airSrc.start(t + 0.06, 0.16);
      airSrc.stop(t + 0.25);
    } catch {}
  }

  /**
   * Gentle reverse paper-slide + wooden shelf settle thud when returning a book to its slot
   */
  playBookReturnThud() {
    try {
      if (!this.canPlaySound()) return;
      const now = Date.now();
      if (now - this.lastBookSoundTime < 85) return;
      this.lastBookSoundTime = now;

      const ctx = this.getContext();
      if (!ctx) return;

      const volScale = 1;

      const t = ctx.currentTime;
      const noiseBuf = this.getNoiseBuffer(ctx);

      // 1. Soft reverse slide into shelf gap
      const slideSrc = ctx.createBufferSource();
      slideSrc.buffer = noiseBuf;
      const slideFilter = ctx.createBiquadFilter();
      slideFilter.type = 'bandpass';
      slideFilter.Q.setValueAtTime(1.2, t);
      slideFilter.frequency.setValueAtTime(1450, t);
      slideFilter.frequency.exponentialRampToValueAtTime(520, t + 0.17);
      const slideGain = ctx.createGain();
      slideGain.gain.setValueAtTime(0.001, t);
      slideGain.gain.linearRampToValueAtTime(0.16 * volScale, t + 0.04);
      slideGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      slideSrc.connect(slideFilter);
      slideFilter.connect(slideGain);
      slideGain.connect(ctx.destination);
      slideSrc.start(t, 0.12);
      slideSrc.stop(t + 0.19);

      // 2. Warm wooden shelf settle thud
      const thudOsc = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thudOsc.type = 'sine';
      thudOsc.frequency.setValueAtTime(125, t + 0.11);
      thudOsc.frequency.exponentialRampToValueAtTime(50, t + 0.22);
      thudGain.gain.setValueAtTime(0.001, t + 0.11);
      thudGain.gain.linearRampToValueAtTime(0.11 * volScale, t + 0.125);
      thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.23);
      thudOsc.connect(thudGain);
      thudGain.connect(ctx.destination);
      thudOsc.start(t + 0.11);
      thudOsc.stop(t + 0.24);
    } catch {}
  }

  private lastShelfLandTime: number = 0;

  /**
   * Soft tactile wooden tap + subtle paper settle synced with each book landing on the bookshelf plank
   */
  playBookShelfLand(variationIdx = 0) {
    try {
      if (!this.canPlaySound()) return;
      const now = Date.now();
      if (now - this.lastShelfLandTime < 28) return;
      this.lastShelfLandTime = now;

      const ctx = this.getContext();
      if (!ctx) return;

      const t = ctx.currentTime;
      const noiseBuf = this.getNoiseBuffer(ctx);
      // Subtle organic pitch variation per book slot (5-step wooden plank resonance)
      const pitchFactors = [1, 1.07, 0.94, 1.12, 0.97];
      const factor = pitchFactors[Math.abs(variationIdx) % pitchFactors.length];

      // 1. Hollow wooden plank tap
      const woodOsc = ctx.createOscillator();
      const woodGain = ctx.createGain();
      woodOsc.type = 'triangle';
      woodOsc.frequency.setValueAtTime(245 * factor, t);
      woodOsc.frequency.exponentialRampToValueAtTime(92 * factor, t + 0.042);
      woodGain.gain.setValueAtTime(0.001, t);
      woodGain.gain.linearRampToValueAtTime(0.068, t + 0.004);
      woodGain.gain.exponentialRampToValueAtTime(0.001, t + 0.048);
      woodOsc.connect(woodGain);
      woodGain.connect(ctx.destination);
      woodOsc.start(t);
      woodOsc.stop(t + 0.052);

      // 2. Crisp tactile wood-edge clack transient
      const clickSrc = ctx.createBufferSource();
      clickSrc.buffer = noiseBuf;
      const clickFilter = ctx.createBiquadFilter();
      clickFilter.type = 'bandpass';
      clickFilter.Q.setValueAtTime(2.4, t);
      clickFilter.frequency.setValueAtTime(1280 * factor, t);
      const clickGain = ctx.createGain();
      clickGain.gain.setValueAtTime(0.001, t);
      clickGain.gain.linearRampToValueAtTime(0.082, t + 0.003);
      clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.028);
      clickSrc.connect(clickFilter);
      clickFilter.connect(clickGain);
      clickGain.connect(ctx.destination);
      clickSrc.start(t, (variationIdx % 4) * 0.08);
      clickSrc.stop(t + 0.032);
    } catch {}
  }

  playCardFlip() {
    this.playPageFlip();
  }

  playTechChimeExpand() {
    this.playGlassChime();
  }

  playTechChimeCollapse() {
    this.playPop();
  }

  playClockTick() {
    this.playTap();
  }

  playRainDrop() {
    this.playPop();
  }

  playWeatherFeedback(cond?: string) {
    this.playGlassChime();
  }

  playPageSpecificSound(pageId: number) {
    try {
      if (!this.canPlaySound()) return;
      const vol = this.getVolumeGain(0.08);
      if (vol <= 0) return;
      const now = Date.now();
      if (now - this.lastTapTime < 50) return;
      this.lastTapTime = now;
      const ctx = this.getContext();
      if (!ctx) return;

      const frequencies: Record<number, number> = {
        0: 523.25, // C5
        1: 587.33, // D5
        2: 659.25, // E5 (Giới thiệu)
        3: 698.46, // F5 (Học vấn)
        4: 783.99, // G5 (Dịch vụ)
        5: 880.00, // A5 (Kinh nghiệm)
        6: 987.77, // B5 (Kỹ năng)
        7: 1046.50, // C6 (Dự án)
        8: 1174.66, // D6 (Hệ thống)
        9: 1318.51, // E6 (Phỏng vấn)
        10: 1396.91, // F6 (Tử vi)
        11: 1567.98, // G6 (Kỷ niệm)
        12: 1760.00, // A6 (Liên hệ)
        13: 1975.53, // B6 (AI Assistant)
        14: 2093.00, // C7
        15: 2349.32, // D7
        16: 2637.02, // E7
      };

      const profile = this.getActiveAcousticProfile();
      const baseFreq = (frequencies[pageId] || 784) * profile.pitchScale;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = profile.oscType;
      osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {}
  }

  getNavSoundPrefs(): NavSoundPrefsMap {
    return { ...this.navSoundPrefs };
  }

  setNavGroupSoundPreset(group: NavSoundGroupId, preset: NavSoundPresetId): NavSoundPrefsMap {
    if (!VALID_NAV_PRESETS.has(preset)) return this.getNavSoundPrefs();
    this.navSoundPrefs = {
      ...this.navSoundPrefs,
      [group]: preset,
    };
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          NAV_SOUND_PREFS_STORAGE_KEY,
          JSON.stringify(this.navSoundPrefs)
        );
      } catch {}
      window.dispatchEvent(
        new CustomEvent(NAV_SOUND_PREFS_EVENT, { detail: { ...this.navSoundPrefs } })
      );
    }
    return this.getNavSoundPrefs();
  }

  resetNavSoundPrefs(): NavSoundPrefsMap {
    this.navSoundPrefs = { ...DEFAULT_NAV_SOUND_PREFS };
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(NAV_SOUND_PREFS_STORAGE_KEY);
      } catch {}
      window.dispatchEvent(
        new CustomEvent(NAV_SOUND_PREFS_EVENT, { detail: { ...this.navSoundPrefs } })
      );
    }
    return this.getNavSoundPrefs();
  }

  playNavGroupPreview(group: NavSoundGroupId, overridePreset?: NavSoundPresetId) {
    const preset = overridePreset ?? this.navSoundPrefs[group] ?? DEFAULT_NAV_SOUND_PREFS[group];
    if (preset === 'off') return;
    switch (group) {
      case 'headerNav':
        this.playNavPresetEngine(preset, { variantIndex: 2, direction: 'up' });
        break;
      case 'footerPagination':
        this.playNavPresetEngine(preset, { variantIndex: 1, direction: 'up' });
        break;
      case 'footerUtility':
        this.playNavPresetEngine(preset, { variantIndex: 1, direction: 'up' });
        break;
      case 'contactMenu':
        this.playNavPresetEngine(preset, { variantIndex: 0, direction: 'up' });
        break;
      case 'pinToggle':
        this.playNavPresetEngine(preset, { variantIndex: 0, direction: 'up' });
        break;
      case 'mobileAndPopup':
        this.playNavPresetEngine(preset, { variantIndex: 2, direction: 'up' });
        break;
    }
  }

  private playNavPresetEngine(
    preset: NavSoundPresetId,
    options: { variantIndex?: number; direction?: 'up' | 'down' } = {}
  ) {
    try {
      if (preset === 'off' || !this.canPlaySound()) return;
      const ctx = this.getContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      const scale = this.getActiveAcousticProfile().pitchScale;
      const variant = Math.abs(options.variantIndex ?? 0);
      const isUp = options.direction !== 'down';

      if (preset === 'marimba') {
        const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
        const baseFreq = pentatonic[variant % pentatonic.length] * scale;

        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(baseFreq, t);
        osc1.frequency.exponentialRampToValueAtTime(
          isUp ? baseFreq * 1.06 : Math.max(140, baseFreq * 0.94),
          t + 0.085
        );
        gain1.gain.setValueAtTime(0.001, t);
        gain1.gain.linearRampToValueAtTime(0.095, t + 0.006);
        gain1.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(t);
        osc1.stop(t + 0.1);

        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(baseFreq * 1.5, t + 0.015);
        gain2.gain.setValueAtTime(0.001, t + 0.015);
        gain2.gain.linearRampToValueAtTime(0.04, t + 0.024);
        gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(t + 0.015);
        osc2.stop(t + 0.1);
        return;
      }

      if (preset === 'glide') {
        const pitchShift = 1 + (variant % 4) * 0.04;
        const notes = isUp
          ? [420 * scale * pitchShift, 590 * scale * pitchShift]
          : [560 * scale * pitchShift, 380 * scale * pitchShift];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          const start = t + idx * 0.036;
          osc.frequency.setValueAtTime(freq, start);
          osc.frequency.exponentialRampToValueAtTime(
            isUp ? freq * 1.12 : Math.max(120, freq * 0.9),
            start + 0.065
          );
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.09, start + 0.007);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.075);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.08);
        });
        return;
      }

      if (preset === 'crystal') {
        const palettes: Array<{ type: OscillatorType; notes: number[]; step: number; dur: number; vol: number }> = [
          { type: 'sine', notes: [698.46, 880.0], step: 0.034, dur: 0.095, vol: 0.08 },
          { type: 'triangle', notes: [523.25, 659.25, 783.99], step: 0.028, dur: 0.11, vol: 0.075 },
          { type: 'sine', notes: [587.33, 880.0, 1174.66], step: 0.032, dur: 0.12, vol: 0.07 },
          { type: 'triangle', notes: [493.88, 392.0], step: 0.03, dur: 0.085, vol: 0.085 },
          { type: 'sine', notes: [739.99, 1108.73, 1479.98], step: 0.03, dur: 0.13, vol: 0.068 },
        ];
        const cfg = palettes[variant % palettes.length];
        const orderedNotes = isUp ? cfg.notes : [...cfg.notes].reverse();
        orderedNotes.forEach((rawFreq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = t + i * cfg.step;
          osc.type = cfg.type;
          osc.frequency.setValueAtTime(rawFreq * scale, start);
          osc.frequency.exponentialRampToValueAtTime(rawFreq * scale * 1.04, start + cfg.dur);
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(cfg.vol, start + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.001, start + cfg.dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + cfg.dur + 0.01);
        });
        return;
      }

      if (preset === 'harp') {
        const basePool = [523.25, 587.33, 659.25, 783.99, 880.0];
        const root = basePool[variant % basePool.length] * scale;
        const chord = isUp ? [root, root * 1.25, root * 1.5] : [root * 1.5, root * 1.25, root];
        chord.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = t + idx * 0.026;
          osc.type = idx === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(idx === 0 ? 0.085 : 0.055, start + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.15);
        });
        return;
      }

      if (preset === 'latch') {
        const pitchShift = 1 + (variant % 3) * 0.05;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime((isUp ? 310 : 520) * scale * pitchShift, t);
        osc.frequency.exponentialRampToValueAtTime((isUp ? 590 : 280) * scale * pitchShift, t + 0.065);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.08);

        const tick = ctx.createOscillator();
        const tickGain = ctx.createGain();
        tick.type = 'sine';
        tick.frequency.setValueAtTime((isUp ? 1180 : 820) * scale * pitchShift, t + 0.032);
        tickGain.gain.setValueAtTime(0.001, t + 0.032);
        tickGain.gain.linearRampToValueAtTime(0.055, t + 0.038);
        tickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.078);
        tick.connect(tickGain);
        tickGain.connect(ctx.destination);
        tick.start(t + 0.032);
        tick.stop(t + 0.085);
        return;
      }

      if (preset === 'velvet') {
        const pitchShift = 1 + (variant % 4) * 0.045;
        const notes = isUp
          ? [440 * scale * pitchShift, 659.25 * scale * pitchShift]
          : [587.33 * scale * pitchShift, 392.0 * scale * pitchShift];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = t + idx * 0.03;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.08, start + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.09);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.1);
        });
        return;
      }

      if (preset === 'bamboo') {
        const bambooScale = [392.0, 440.0, 523.25, 587.33, 659.25];
        const base = bambooScale[variant % bambooScale.length] * scale * (isUp ? 1.06 : 0.92);

        const body = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(base * 1.25, t);
        body.frequency.exponentialRampToValueAtTime(base * 0.72, t + 0.048);
        bodyGain.gain.setValueAtTime(0.001, t);
        bodyGain.gain.linearRampToValueAtTime(0.115, t + 0.004);
        bodyGain.gain.exponentialRampToValueAtTime(0.001, t + 0.056);
        body.connect(bodyGain);
        bodyGain.connect(ctx.destination);
        body.start(t);
        body.stop(t + 0.062);

        const knock = ctx.createOscillator();
        const knockGain = ctx.createGain();
        knock.type = 'sine';
        knock.frequency.setValueAtTime(base * 2.15, t + 0.012);
        knockGain.gain.setValueAtTime(0.001, t + 0.012);
        knockGain.gain.linearRampToValueAtTime(0.045, t + 0.016);
        knockGain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
        knock.connect(knockGain);
        knockGain.connect(ctx.destination);
        knock.start(t + 0.012);
        knock.stop(t + 0.072);
      }
    } catch {}
  }

  /**
   * Group 1: Header main navigation buttons (default: Pentatonic Marimba)
   */
  playHeaderNavSound(pageId?: number) {
    const now = Date.now();
    if (now - this.lastTapTime < 40) return;
    this.lastTapTime = now;
    this.playNavPresetEngine(this.navSoundPrefs.headerNav, {
      variantIndex: typeof pageId === 'number' ? pageId : 2,
      direction: 'up',
    });
  }

  /**
   * Group 2: Footer & Mobile pagination prev/next buttons (default: Directional Glide)
   */
  playFooterNavSound(direction: 'prev' | 'next' = 'next') {
    const now = Date.now();
    if (now - this.lastFlipTime < 45) return;
    this.lastFlipTime = now;
    this.playNavPresetEngine(this.navSoundPrefs.footerPagination, {
      variantIndex: direction === 'next' ? 1 : 0,
      direction: direction === 'next' ? 'up' : 'down',
    });
  }

  /**
   * Group 3: Footer utility buttons (default: Crystal Shimmer with per-tool voicing)
   */
  playFooterUtilitySound(
    kind: 'lang' | 'appearance' | 'wallpaper' | 'pdf' | 'ai' = 'appearance'
  ) {
    const now = Date.now();
    if (now - this.lastTapTime < 40) return;
    this.lastTapTime = now;
    const kindIndexMap: Record<'lang' | 'appearance' | 'wallpaper' | 'pdf' | 'ai', number> = {
      lang: 0,
      appearance: 1,
      wallpaper: 2,
      pdf: 3,
      ai: 4,
    };
    this.playNavPresetEngine(this.navSoundPrefs.footerUtility, {
      variantIndex: kindIndexMap[kind] ?? 1,
      direction: 'up',
    });
  }

  /**
   * Group 4: Contact & Radial Contact Menu buttons (default: Plucked Harp)
   */
  playContactNavSound(itemIndex?: number) {
    this.playNavPresetEngine(this.navSoundPrefs.contactMenu, {
      variantIndex: typeof itemIndex === 'number' ? itemIndex : 0,
      direction: 'up',
    });
  }

  /**
   * Group 5: Header Pin / Auto-hide toggle button (default: Mechanical Latch)
   */
  playPinButtonSound(willPin?: boolean) {
    this.playNavPresetEngine(this.navSoundPrefs.pinToggle, {
      variantIndex: willPin === false ? 1 : 0,
      direction: willPin === false ? 'down' : 'up',
    });
  }

  /**
   * Group 6: Mobile menu drawer / trigger button (default: Velvet Air)
   */
  playMobileMenuSound(willOpen: boolean = true) {
    this.playNavPresetEngine(this.navSoundPrefs.mobileAndPopup, {
      variantIndex: willOpen ? 1 : 0,
      direction: willOpen ? 'up' : 'down',
    });
  }

  /**
   * Group 6b: Theme / Language popup option confirmation (uses mobileAndPopup group preset)
   */
  playPopupOptionSound() {
    this.playNavPresetEngine(this.navSoundPrefs.mobileAndPopup, {
      variantIndex: 3,
      direction: 'up',
    });
  }

  /**
   * Small brass bell chime when pulling the vertical signboard cord to switch theme/material
   */
  playBrassBellRing() {
    try {
      if (!this.canPlaySound()) return;
      const ctx = this.getContext();
      if (!ctx) return;
      const t = ctx.currentTime;

      // Metallic bell partials (fundamental + minor 10th + 2nd octave + bright shimmer)
      const partials = [
        { freq: 1567.98, gain: 0.085, dur: 0.72 },
        { freq: 2349.32, gain: 0.048, dur: 0.56 },
        { freq: 3135.96, gain: 0.032, dur: 0.42 },
        { freq: 4434.92, gain: 0.018, dur: 0.28 },
      ];

      partials.forEach((p, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(p.freq, t);
        osc.frequency.exponentialRampToValueAtTime(p.freq * 0.996, t + p.dur);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(p.gain, t + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + p.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + p.dur + 0.02);
      });
    } catch {}
  }

  /**
   * Crisp mechanical pull-chain lamp switch click when toggling Light (off) <-> Dark (on)
   */
  playPullChainClick(turningBulbOn: boolean) {
    try {
      if (!this.canPlaySound()) return;
      const ctx = this.getContext();
      if (!ctx) return;
      const t = ctx.currentTime;

      // Stage 1: Mechanical pull tick
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(turningBulbOn ? 1120 : 880, t);
      osc1.frequency.exponentialRampToValueAtTime(340, t + 0.022);
      gain1.gain.setValueAtTime(0.001, t);
      gain1.gain.linearRampToValueAtTime(0.11, t + 0.003);
      gain1.gain.exponentialRampToValueAtTime(0.001, t + 0.026);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(t);
      osc1.stop(t + 0.03);

      // Stage 2: Spring switch snap (higher crisp ping when bulb turns ON, softer settle when OFF)
      const snapStart = t + 0.052;
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(turningBulbOn ? 1480 : 620, snapStart);
      osc2.frequency.exponentialRampToValueAtTime(turningBulbOn ? 980 : 380, snapStart + 0.045);
      gain2.gain.setValueAtTime(0.001, snapStart);
      gain2.gain.linearRampToValueAtTime(0.095, snapStart + 0.004);
      gain2.gain.exponentialRampToValueAtTime(0.001, snapStart + 0.052);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(snapStart);
      osc2.stop(snapStart + 0.06);
    } catch {}
  }
}

export const SoundEngine = new SoundEngineClass();

