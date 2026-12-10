export const BENTO_CARD_COLOR_KEYS = [
  'purple',
  'indigo',
  'gray',
  'green',
  'emerald',
  'yellow',
  'orange',
  'pink',
  'blue',
  'cyan',
  'teal',
  'rose',
  'lime',
  'red',
] as const;

export type BentoCardColorKey = (typeof BENTO_CARD_COLOR_KEYS)[number];

const DARK_INK_COLORS = new Set<BentoCardColorKey>(['yellow', 'orange', 'lime']);

/**
 * Unified selector covering all Level 2 content cards and Level 3 / Level 4 sub-cards.
 */
export const BENTO_COLOR_TARGET_SELECTOR = [
  '[data-section-card="true"]',
  '[data-element-type="card"]',
  '[data-ui="card"]',
  '.bento-card',
  '.bento-item',
  '.bento-studio-card',
  '.glass-card',
  '.service-card',
  '.service-bento-tile',
  '.domain-card',
  '.project-card',
  '.project-detail-section-card',
  '.education-card',
  '.education-course-card',
  '.exp-section-card',
  '.exp-bento-surface-card',
  '.exp-detail-card',
  '.exp-story-card',
  '#experience-job-detail-card',
  '.sys-bento-tile',
  '.edu-bento-tile',
  '.system-card-tile',
  '.drmario-v2-card',
  '.swot-quadrant-card',
  '.theme-preset-card',
  '.material-preset-card',
  '.wallpaper-grid-card',
  '.memory-flip-card-front',
  '.memory-flip-card-back',
  '.home-hero-card',
  '#home-intro-card',
  '#interview-questions-card',
  '#interview-answers-card',
  '#horoscope-page-shell .horoscope-bento-studio-card',
  '.horoscope-cosmic-universe .scroll-parchment',
  '.nht-bento-item',
  '.nht-timeline-container',
  '#letter-career-journey-card',
  '#letter-profile-capability-card',
  '[data-element-page="letter"] div[data-section-card="true"]',
  '[data-element-page="letter"] .bento-card',
  '[data-element-page="letter"] .sub-card',
  '#wallpaper-json-panel',
  '#ai-assistant-chat-container',
  '.theme-modal-card',
  // Sub-cards & mini-cards
  '[data-subcard="true"]',
  '[data-sub-card="true"]',
  '.sub-card',
  '.nested-card',
  '.subcard-drag-handle',
  '[data-mini-card="true"]',
  '.mini-card',
  '.metric-mini-card',
  '.exp-bento-item-card',
  '.exp-detail-subcard',
  '.exp-inner-tile',
  '.exp-task-item',
  '.exp-quote-box',
  '.education-subcard',
  '.project-detail-subcard',
  '.system-card-sub',
  '.sys-bento-subtile',
  '.edu-bento-subtile',
  '.service-bento-subtile',
  '.about-stack-card',
  '.about-info-chip',
  '.about-triplet-item',
  '[data-letter-pillar]',
  '.nht-timeline-item',
  '.skill-swot-subcard',
  '.theme-modal-subcard',
  '.horoscope-cosmic-universe .scroll-sync-block:not(.is-speaking)',
  '.horoscope-cosmic-universe .compat-input-row',
  '.horoscope-cosmic-universe .compat-score-circle',
  '#horoscope-empty-state-card',
  '#horoscope-empty-state-card-1',
  '#horoscope-empty-state-card-2',
].join(',');

const EXCLUDED_SHELL_SELECTOR = [
  '.page-main-card',
  '[data-main-card="true"]',
  '[data-shell-surface="header"]',
  '[data-shell-surface="main"]',
  '[data-shell-surface="footer"]',
  '#app-header',
  '#app-footer',
  '#pdf-page-container',
  '#card-main-letter-content',
  '#services-expanded-card',
  '#about-intro-card-1',
  '#about-intro-card-2',
  '#about-intro-grid-2',
  '#horoscope-card-1',
  '#horoscope-card-2',
  '.hero-banner',
  '.banner-card',
  '[data-element-type="banner-card"]',
  '[id$="-hero-banner"]',
  '#project-detail-banner',
  '#contact-hero-banner',
  '[data-media-card="video"]',
  '.video-stage-surface',
  '#home-video-card',
  '#intro-video-card',
  '#experience-2026-video-card',
  '#bento-letter-video',
  '#systems-intro-video-stage',
  '.memories-flip-article',
  '.memory-flip-card-front',
  '.bento-card-skeleton',
  '.service-card-cta-pill',
].join(',');

function shouldExcludeFromBentoColor(el: HTMLElement): boolean {
  if (el.matches(EXCLUDED_SHELL_SELECTOR)) return true;

  const tag = el.tagName;
  if (tag === 'KBD' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }

  // Exclude small inline text badges inside ServiceExpandedDetail that share `.service-bento-subtile`
  if (
    el.classList.contains('service-bento-subtile') &&
    (tag === 'SPAN' ||
      el.classList.contains('service-light-emerald') ||
      el.classList.contains('service-light-purple'))
  ) {
    return true;
  }

  // Exclude header/footer nav buttons if any class overlaps
  if (el.closest('#app-header, #app-footer, #mobile-floating-page-nav')) {
    return true;
  }

  return false;
}

function getRandomUnit(): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] / 4294967296;
  }
  return Math.random();
}

function createShuffledDeck(): BentoCardColorKey[] {
  const deck = [...BENTO_CARD_COLOR_KEYS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(getRandomUnit() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}

let activeDeck: BentoCardColorKey[] = createShuffledDeck();

function pickRandomBentoColor(avoidColors: Array<string | null | undefined>): BentoCardColorKey {
  const blocked = new Set(avoidColors.filter(Boolean) as string[]);
  if (activeDeck.length === 0) {
    activeDeck = createShuffledDeck();
  }

  let matchIdx = activeDeck.findIndex((c) => !blocked.has(c));
  if (matchIdx === -1) {
    activeDeck = createShuffledDeck();
    matchIdx = activeDeck.findIndex((c) => !blocked.has(c));
  }
  if (matchIdx === -1) {
    matchIdx = 0;
  }

  const [picked] = activeDeck.splice(matchIdx, 1);
  return picked;
}

function findPrevSiblingBentoColor(el: HTMLElement): string | null {
  let prev = el.previousElementSibling as HTMLElement | null;
  while (prev) {
    const ownColor = prev.getAttribute('data-bento-color');
    if (ownColor) return ownColor;
    // Also check first colored card inside a wrapper slot (e.g. .service-card-grid-slot > .service-card)
    const nested = prev.querySelector<HTMLElement>('[data-bento-color]');
    if (nested) return nested.getAttribute('data-bento-color');
    prev = prev.previousElementSibling as HTMLElement | null;
  }
  return null;
}

function findParentBentoColor(el: HTMLElement): string | null {
  const parent = el.parentElement?.closest<HTMLElement>('[data-bento-color]');
  return parent ? parent.getAttribute('data-bento-color') : null;
}

/**
 * Applies random 14-color gradient attributes (`data-bento-color`, `data-bento-ink`)
 * to all cards and sub-cards when Bento Sắc Màu is active.
 */
export function syncBentoRandomColors(options?: { forceReshuffle?: boolean }): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const isBentoActive =
    root.getAttribute('data-ums') === 'active' &&
    root.getAttribute('data-material-id') === 'bento';

  if (!isBentoActive) {
    clearBentoRandomColors();
    return;
  }

  const forceReshuffle = Boolean(options?.forceReshuffle);
  if (forceReshuffle) {
    activeDeck = createShuffledDeck();
    document.querySelectorAll<HTMLElement>('[data-bento-color]').forEach((el) => {
      el.removeAttribute('data-bento-color');
      el.removeAttribute('data-bento-ink');
    });
  }

  const candidates = document.querySelectorAll<HTMLElement>(BENTO_COLOR_TARGET_SELECTOR);
  candidates.forEach((el) => {
    if (shouldExcludeFromBentoColor(el)) {
      if (el.hasAttribute('data-bento-color')) {
        el.removeAttribute('data-bento-color');
        el.removeAttribute('data-bento-ink');
      }
      return;
    }

    if (!forceReshuffle && el.hasAttribute('data-bento-color')) {
      return;
    }

    const parentColor = findParentBentoColor(el);
    const prevSiblingColor = findPrevSiblingBentoColor(el);
    const chosen = pickRandomBentoColor([parentColor, prevSiblingColor]);

    el.setAttribute('data-bento-color', chosen);
    el.setAttribute('data-bento-ink', DARK_INK_COLORS.has(chosen) ? 'dark' : 'light');
  });
}

export function clearBentoRandomColors(): void {
  if (typeof document === 'undefined') return;
  document.querySelectorAll<HTMLElement>('[data-bento-color], [data-bento-ink]').forEach((el) => {
    el.removeAttribute('data-bento-color');
    el.removeAttribute('data-bento-ink');
  });
}

let observerInstance: MutationObserver | null = null;
let rafScheduleId: number | null = null;

export function startBentoRandomColorObserver(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  stopBentoRandomColorObserver();

  const scheduleSync = () => {
    if (rafScheduleId !== null) return;
    rafScheduleId = window.requestAnimationFrame(() => {
      rafScheduleId = null;
      syncBentoRandomColors({ forceReshuffle: false });
    });
  };

  if (typeof MutationObserver !== 'undefined' && document.body) {
    observerInstance = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'childList' && m.addedNodes.length > 0) {
          scheduleSync();
          break;
        }
      }
    });
    observerInstance.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  return stopBentoRandomColorObserver;
}

export function stopBentoRandomColorObserver(): void {
  if (rafScheduleId !== null && typeof window !== 'undefined') {
    window.cancelAnimationFrame(rafScheduleId);
    rafScheduleId = null;
  }
  if (observerInstance) {
    observerInstance.disconnect();
    observerInstance = null;
  }
}
