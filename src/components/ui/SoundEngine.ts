import { AUDIO_PREF_EVENT, getSavedMutedPref } from '@/utils/audioPreference';
import { resolveTheme } from '@/config/ui/themeResolver';
import type { ThemeAcousticPreset } from '@/config/ui/themeEffects';

type ThemeAcousticProfile = ThemeAcousticPreset;

class SoundEngineClass {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastTapTime: number = 0;
  private lastFlipTime: number = 0;
  private lastBookSoundTime: number = 0;
  private activeThemeMode: string = 'liquid-glass';
  private activeAcousticProfile: ThemeAcousticProfile = resolveTheme('liquid-glass').acousticPreset;
  private globalMuted: boolean = getSavedMutedPref(false);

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

  playHeaderNavSound() {
    try {
      if (!this.canPlaySound()) return;
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.09, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {}
  }

  playFooterNavSound() {
    try {
      if (!this.canPlaySound()) return;
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(587.33, ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {}
  }

  playFooterUtilitySound() {
    try {
      if (!this.canPlaySound()) return;
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(784, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1046.5, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch {}
  }

  playContactNavSound() {
    try {
      if (!this.canPlaySound()) return;
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {}
  }

  playPinButtonSound() {
    try {
      if (!this.canPlaySound()) return;
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(392, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(523.25, ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.07);
    } catch {}
  }
}

export const SoundEngine = new SoundEngineClass();

