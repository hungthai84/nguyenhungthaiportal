import React, { memo } from 'react';

export interface WebIconProps {
  id?: string;
  name: string;
  size?: number | string;
  color?: string;
  fill?: string;
  className?: string;
  style?: React.CSSProperties;
  strokeWidth?: number;
  sparkle?: boolean;
  animated?: boolean;
  isActive?: boolean;
  isHovered?: boolean;
  duration?: number;
  hoverTrigger?: boolean;
  disableAncestorTrigger?: boolean;
  'aria-hidden'?: boolean | 'true' | 'false';
  'aria-label'?: string;
  title?: string;
}

/**
 * Verified Font Awesome 6.7.2 Free icon dictionary covering every icon alias
 * across navigation, banners, cards, modals, data configs, and legacy names.
 */
export const FA_ICON_ALIAS_MAP: Record<string, string> = {
  // Navigation & General
  home: 'fa-solid fa-house',
  house: 'fa-solid fa-house',
  'fa-house-chimney': 'fa-solid fa-house-chimney',
  grid: 'fa-solid fa-table-cells-large',
  'layout-grid': 'fa-solid fa-table-cells-large',
  layout: 'fa-solid fa-table-columns',
  sparkles: 'fa-solid fa-wand-magic-sparkles',
  'chevron-left': 'fa-solid fa-chevron-left',
  'chevron-right': 'fa-solid fa-chevron-right',
  'chevron-down': 'fa-solid fa-chevron-down',
  'chevron-up': 'fa-solid fa-chevron-up',
  'chevrons-up-down': 'fa-solid fa-up-down',
  'arrow-left': 'fa-solid fa-arrow-left',
  'arrow-right': 'fa-solid fa-arrow-right',
  'arrow-up': 'fa-solid fa-arrow-up',
  'arrow-down': 'fa-solid fa-arrow-down',
  'arrow-up-right': 'fa-solid fa-arrow-up-right-from-square',
  'arrow-left-right': 'fa-solid fa-left-right',
  'corner-down-left': 'fa-solid fa-reply',
  pause: 'fa-solid fa-pause',
  play: 'fa-solid fa-play',
  stop: 'fa-solid fa-stop',
  square: 'fa-solid fa-square',
  backward: 'fa-solid fa-backward-step',
  'skip-back': 'fa-solid fa-backward-step',
  forward: 'fa-solid fa-forward-step',
  'skip-forward': 'fa-solid fa-forward-step',
  'fast-forward': 'fa-solid fa-forward-fast',

  // Location & Maps
  location: 'fa-solid fa-location-dot',
  'map-pin': 'fa-solid fa-location-dot',
  mappin: 'fa-solid fa-location-dot',
  map: 'fa-solid fa-map',
  route: 'fa-solid fa-route',
  navigation: 'fa-solid fa-location-arrow',
  compass: 'fa-solid fa-compass',
  'fa-compass': 'fa-solid fa-compass',
  globe: 'fa-solid fa-globe',

  // Contact & Communication
  mail: 'fa-solid fa-envelope',
  envelope: 'fa-solid fa-envelope',
  'mail-open': 'fa-solid fa-envelope-open-text',
  'fa-envelope-open-text': 'fa-solid fa-envelope-open-text',
  'fa-envelope': 'fa-solid fa-envelope',
  phone: 'fa-solid fa-phone',
  'phone-call': 'fa-solid fa-phone-volume',
  call: 'fa-solid fa-phone',
  'fa-phone': 'fa-solid fa-phone',
  send: 'fa-solid fa-paper-plane',
  chat: 'fa-solid fa-comment-dots',
  'message-square': 'fa-solid fa-comment-dots',
  'messages-square': 'fa-solid fa-comments',
  'fa-comment-dots': 'fa-solid fa-comment-dots',
  mic: 'fa-solid fa-microphone-lines',
  'fa-microphone-lines': 'fa-solid fa-microphone-lines',
  headphones: 'fa-solid fa-headset',
  headset: 'fa-solid fa-headset',
  'fa-headset': 'fa-solid fa-headset',

  // Audio & Media
  volume: 'fa-solid fa-volume-high',
  volume1: 'fa-solid fa-volume-low',
  'volume-1': 'fa-solid fa-volume-low',
  volume2: 'fa-solid fa-volume-high',
  'volume-2': 'fa-solid fa-volume-high',
  'volume-high': 'fa-solid fa-volume-high',
  mute: 'fa-solid fa-volume-xmark',
  volumex: 'fa-solid fa-volume-xmark',
  'volume-x': 'fa-solid fa-volume-xmark',
  'volume-off': 'fa-solid fa-volume-xmark',
  image: 'fa-solid fa-image',
  images: 'fa-solid fa-images',
  'fa-image': 'fa-solid fa-image',
  camera: 'fa-solid fa-camera',
  'camera-retro': 'fa-solid fa-camera-retro',
  'fa-camera-retro': 'fa-solid fa-camera-retro',
  video: 'fa-solid fa-video',

  // Actions & Window Controls
  cancel: 'fa-solid fa-xmark',
  x: 'fa-solid fa-xmark',
  close: 'fa-solid fa-xmark',
  check: 'fa-solid fa-check',
  'check-circle': 'fa-solid fa-circle-check',
  'check-circle-02': 'fa-solid fa-circle-check',
  'check-circle-2': 'fa-solid fa-circle-check',
  'check-square': 'fa-solid fa-square-check',
  plus: 'fa-solid fa-plus',
  minus: 'fa-solid fa-minus',
  copy: 'fa-solid fa-copy',
  save: 'fa-solid fa-floppy-disk',
  download: 'fa-solid fa-download',
  upload: 'fa-solid fa-upload',
  share: 'fa-solid fa-share-nodes',
  'share-2': 'fa-solid fa-share-nodes',
  link: 'fa-solid fa-link',
  'external-link': 'fa-solid fa-arrow-up-right-from-square',
  search: 'fa-solid fa-magnifying-glass',
  'zoom-in': 'fa-solid fa-magnifying-glass-plus',
  maximize: 'fa-solid fa-expand',
  'maximize-2': 'fa-solid fa-expand',
  minimize: 'fa-solid fa-compress',
  'minimize-2': 'fa-solid fa-compress',
  move: 'fa-solid fa-up-down-left-right',
  edit: 'fa-solid fa-pen-to-square',
  'edit-3': 'fa-solid fa-pen-to-square',
  pencil: 'fa-solid fa-pen',
  'trash-2': 'fa-solid fa-trash-can',
  archive: 'fa-solid fa-box-archive',
  'rotate-ccw': 'fa-solid fa-rotate-left',
  'rotate-cw': 'fa-solid fa-rotate-right',
  refresh: 'fa-solid fa-arrows-rotate',
  'refresh-cw': 'fa-solid fa-arrows-rotate',
  'fa-arrows-rotate': 'fa-solid fa-arrows-rotate',
  'log-in': 'fa-solid fa-right-to-bracket',
  'log-out': 'fa-solid fa-right-from-bracket',
  menu: 'fa-solid fa-bars',
  'more-horizontal': 'fa-solid fa-ellipsis',
  pin: 'fa-solid fa-thumbtack',
  'pin-off': 'fa-solid fa-thumbtack-slash',
  eye: 'fa-solid fa-eye',
  'eye-off': 'fa-solid fa-eye-slash',
  'mouse-pointer': 'fa-solid fa-arrow-pointer',

  // People & Users
  user: 'fa-solid fa-user',
  person: 'fa-solid fa-user',
  'user-round': 'fa-solid fa-user',
  'user-check': 'fa-solid fa-user-check',
  'user-cog': 'fa-solid fa-user-gear',
  'user-plus': 'fa-solid fa-user-plus',
  users: 'fa-solid fa-users',
  'users-round': 'fa-solid fa-users',
  'user-group': 'fa-solid fa-user-group',
  contact: 'fa-solid fa-address-book',
  contact2: 'fa-solid fa-address-book',
  'contact-2': 'fa-solid fa-address-book',
  'contact-round': 'fa-solid fa-address-book',
  'fa-address-book': 'fa-solid fa-address-book',
  'id-card': 'fa-solid fa-id-card',
  'fa-address-card': 'fa-solid fa-address-card',
  smile: 'fa-solid fa-face-smile',

  // Analytics & Charts
  chart: 'fa-solid fa-chart-column',
  barchart3: 'fa-solid fa-chart-column',
  'bar-chart': 'fa-solid fa-chart-column',
  'bar-chart-3': 'fa-solid fa-chart-column',
  'line-chart': 'fa-solid fa-chart-line',
  'pie-chart': 'fa-solid fa-chart-pie',
  'fa-chart-pie': 'fa-solid fa-chart-pie',
  'chart-no-axes-combined': 'fa-solid fa-chart-line',
  trending: 'fa-solid fa-arrow-trend-up',
  'trending-up': 'fa-solid fa-arrow-trend-up',
  'trending-down': 'fa-solid fa-arrow-trend-down',
  'trend-down': 'fa-solid fa-arrow-trend-down',
  activity: 'fa-solid fa-wave-square',
  signal: 'fa-solid fa-signal',
  gauge: 'fa-solid fa-gauge-high',

  // Business, Leadership & Education
  target: 'fa-solid fa-bullseye',
  briefcase: 'fa-solid fa-briefcase',
  'briefcase-business': 'fa-solid fa-business-time',
  'fa-business-time': 'fa-solid fa-business-time',
  building: 'fa-solid fa-building',
  building2: 'fa-solid fa-building',
  'building-2': 'fa-solid fa-building',
  landmark: 'fa-solid fa-landmark',
  graduation: 'fa-solid fa-graduation-cap',
  'graduation-cap': 'fa-solid fa-graduation-cap',
  'fa-graduation-cap': 'fa-solid fa-graduation-cap',
  presentation: 'fa-solid fa-chalkboard-user',
  slides: 'fa-solid fa-chalkboard-user',
  'fa-chalkboard-user': 'fa-solid fa-chalkboard-user',
  award: 'fa-solid fa-award',
  trophy: 'fa-solid fa-trophy',
  crown: 'fa-solid fa-crown',
  'fa-crown': 'fa-solid fa-crown',
  gem: 'fa-solid fa-gem',
  star: 'fa-solid fa-star',
  heart: 'fa-solid fa-heart',
  handshake: 'fa-solid fa-handshake',
  'heart-handshake': 'fa-solid fa-hand-holding-heart',
  'customer-support': 'fa-solid fa-hand-holding-heart',
  'fa-hand-holding-heart': 'fa-solid fa-hand-holding-heart',
  scale: 'fa-solid fa-scale-balanced',
  'fa-scale-balanced': 'fa-solid fa-scale-balanced',
  flag: 'fa-solid fa-flag',
  lightbulb: 'fa-solid fa-lightbulb',
  rocket: 'fa-solid fa-rocket',
  anchor: 'fa-solid fa-anchor',
  quote: 'fa-solid fa-quote-left',
  languages: 'fa-solid fa-language',
  'fa-language': 'fa-solid fa-language',

  // Commerce & Finance
  wallet: 'fa-solid fa-wallet',
  'credit-card': 'fa-solid fa-credit-card',
  coins: 'fa-solid fa-coins',
  'dollar-sign': 'fa-solid fa-dollar-sign',
  'shopping-bag': 'fa-solid fa-bag-shopping',
  'shopping-cart': 'fa-solid fa-cart-shopping',
  gift: 'fa-solid fa-gift',
  tag: 'fa-solid fa-tag',
  car: 'fa-solid fa-car',

  // Time & Calendar
  clock: 'fa-solid fa-clock',
  timer: 'fa-solid fa-stopwatch',
  history: 'fa-solid fa-clock-rotate-left',
  'alarm-clock': 'fa-solid fa-stopwatch',
  calendar: 'fa-solid fa-calendar',
  'calendar-days': 'fa-solid fa-calendar-days',
  'calendar-check': 'fa-solid fa-calendar-check',
  'fa-calendar-check': 'fa-solid fa-calendar-check',

  // Technology, AI & Systems
  bot: 'fa-solid fa-robot',
  robot: 'fa-solid fa-robot',
  'fa-robot': 'fa-solid fa-robot',
  brain: 'fa-solid fa-brain',
  'fa-brain': 'fa-solid fa-brain',
  cpu: 'fa-solid fa-microchip',
  'fa-microchip': 'fa-solid fa-microchip',
  database: 'fa-solid fa-database',
  server: 'fa-solid fa-server',
  'fa-server': 'fa-solid fa-server',
  code: 'fa-solid fa-code',
  'code-2': 'fa-solid fa-code',
  terminal: 'fa-solid fa-terminal',
  network: 'fa-solid fa-network-wired',
  'fa-network-wired': 'fa-solid fa-network-wired',
  workflow: 'fa-solid fa-sitemap',
  'git-branch': 'fa-solid fa-code-branch',
  'git-merge': 'fa-solid fa-code-merge',
  boxes: 'fa-solid fa-boxes-stacked',
  layers: 'fa-solid fa-layer-group',
  cloud: 'fa-solid fa-cloud',
  wifi: 'fa-solid fa-wifi',
  bluetooth: 'fa-brands fa-bluetooth-b',
  tower: 'fa-solid fa-tower-broadcast',
  'radio-tower': 'fa-solid fa-tower-broadcast',
  radio: 'fa-solid fa-tower-cell',
  smartphone: 'fa-solid fa-mobile-screen-button',
  monitor: 'fa-solid fa-desktop',
  laptop: 'fa-solid fa-laptop',
  tv: 'fa-solid fa-tv',
  game: 'fa-solid fa-gamepad',
  'gamepad-2': 'fa-solid fa-gamepad',
  'qr-code': 'fa-solid fa-qrcode',
  settings: 'fa-solid fa-gear',
  'settings-2': 'fa-solid fa-gears',
  cog: 'fa-solid fa-gear',
  sliders: 'fa-solid fa-sliders',
  wrench: 'fa-solid fa-wrench',
  palette: 'fa-solid fa-palette',
  'fa-palette': 'fa-solid fa-palette',

  // Documents & Lists
  file: 'fa-solid fa-file',
  'file-text': 'fa-solid fa-file-lines',
  'fa-file-text': 'fa-solid fa-file-lines',
  'fa-file-lines': 'fa-solid fa-file-lines',
  folder: 'fa-solid fa-folder',
  'folder-kanban': 'fa-solid fa-diagram-project',
  kanban: 'fa-solid fa-diagram-project',
  'fa-diagram-project': 'fa-solid fa-diagram-project',
  book: 'fa-solid fa-book',
  'book-open': 'fa-solid fa-book-open',
  bookmark: 'fa-solid fa-bookmark',
  clipboard: 'fa-solid fa-clipboard',
  list: 'fa-solid fa-list',
  'list-checks': 'fa-solid fa-list-check',
  'list-filter': 'fa-solid fa-arrow-down-wide-short',
  filter: 'fa-solid fa-filter',
  table: 'fa-solid fa-table',
  hash: 'fa-solid fa-hashtag',

  // Security & Status
  shield: 'fa-solid fa-shield',
  'shield-check': 'fa-solid fa-shield-halved',
  'shield-alert': 'fa-solid fa-triangle-exclamation',
  'fa-shield-exclamation': 'fa-solid fa-triangle-exclamation',
  lock: 'fa-solid fa-lock',
  unlock: 'fa-solid fa-lock-open',
  'key-round': 'fa-solid fa-key',
  'alert-circle': 'fa-solid fa-circle-exclamation',
  'alert-triangle': 'fa-solid fa-triangle-exclamation',
  alert: 'fa-solid fa-triangle-exclamation',
  info: 'fa-solid fa-circle-info',
  'circle-help': 'fa-solid fa-circle-question',
  help: 'fa-solid fa-circle-question',
  bell: 'fa-solid fa-bell',
  'bell-ring': 'fa-solid fa-bell',

  // Nature & Weather / Elements
  sun: 'fa-solid fa-sun',
  moon: 'fa-solid fa-moon',
  leaf: 'fa-solid fa-leaf',
  sprout: 'fa-solid fa-seedling',
  droplet: 'fa-solid fa-droplet',
  waves: 'fa-solid fa-water',
  snowflake: 'fa-solid fa-snowflake',
  flame: 'fa-solid fa-fire',
  zap: 'fa-solid fa-bolt',
  bolt: 'fa-solid fa-bolt',

  // Brands
  linkedin: 'fa-brands fa-linkedin-in',
  'fa-linkedin-in': 'fa-brands fa-linkedin-in',
  github: 'fa-brands fa-github',
  facebook: 'fa-brands fa-facebook-f',
  youtube: 'fa-brands fa-youtube',
  instagram: 'fa-brands fa-instagram',
  tiktok: 'fa-brands fa-tiktok',
  telegram: 'fa-brands fa-telegram',
};

const REGULAR_OUTLINE_SUPPORTED = new Set([
  'fa-star',
  'fa-heart',
  'fa-bookmark',
  'fa-circle-check',
  'fa-bell',
  'fa-clock',
  'fa-calendar',
  'fa-copy',
  'fa-envelope',
  'fa-eye',
  'fa-file',
  'fa-file-lines',
  'fa-folder',
  'fa-image',
  'fa-lightbulb',
  'fa-moon',
  'fa-sun',
  'fa-user',
]);

function toKebab(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase();
}

export function resolveFontAwesomeClass(name: string, fill?: string): string {
  const raw = (name || '').trim();
  if (!raw) return 'fa-solid fa-wand-magic-sparkles';

  const lower = raw.toLowerCase();

  // Direct full Font Awesome class passthrough (e.g. "fa-brands fa-github", "fa-regular fa-star")
  if (/^(fa-solid|fa-regular|fa-brands|fas|far|fab)\s+fa-[a-z0-9-]+$/i.test(lower)) {
    const glyphPart = lower.split(/\s+/)[1];
    if (FA_ICON_ALIAS_MAP[glyphPart]) {
      return FA_ICON_ALIAS_MAP[glyphPart];
    }
    return lower;
  }

  let resolved = FA_ICON_ALIAS_MAP[lower];

  if (!resolved) {
    const stripped = lower
      .replace(/^(fa-solid|fa-regular|fa-brands|fas|far|fab)\s+/, '')
      .replace(/^fa-/, '');
    const kebab = toKebab(raw).replace(/^fa-/, '');

    resolved =
      FA_ICON_ALIAS_MAP[stripped] ||
      FA_ICON_ALIAS_MAP[kebab] ||
      FA_ICON_ALIAS_MAP[`fa-${stripped}`] ||
      (lower.startsWith('fa-') ? `fa-solid ${lower}` : 'fa-solid fa-wand-magic-sparkles');
  }

  // Respect explicit Lucide-style outline toggle fill="none" on icons that have a crisp fa-regular glyph
  if (fill === 'none' && resolved.startsWith('fa-solid ')) {
    const glyph = resolved.slice('fa-solid '.length);
    if (REGULAR_OUTLINE_SUPPORTED.has(glyph)) {
      return `fa-regular ${glyph}`;
    }
  }

  return resolved;
}

function resolveInlineBoxStyle(
  size: number | string | undefined,
  color: string | undefined,
  className: string,
  style: React.CSSProperties | undefined
): React.CSSProperties | undefined {
  const nextStyle: React.CSSProperties = {};
  let hasComputed = false;

  if (size !== undefined && size !== null && size !== '') {
    if (typeof size === 'number') {
      nextStyle.width = size;
      nextStyle.height = size;
      nextStyle.fontSize = Math.max(8, Math.round(size * 0.88 * 10) / 10);
    } else {
      nextStyle.width = size;
      nextStyle.height = size;
      nextStyle.fontSize = `calc(${size} * 0.88)`;
    }
    hasComputed = true;
  } else if (className && !/(?:sm|md|lg|xl|2xl):w-\[/.test(className)) {
    const arbMatch = className.match(/(?:^|\s)w-\[([0-9.]+)px\]/);
    if (arbMatch) {
      const px = parseFloat(arbMatch[1]);
      if (Number.isFinite(px) && px > 0) {
        nextStyle.fontSize = `${Math.max(8, Math.round(px * 0.88 * 10) / 10)}px`;
        hasComputed = true;
      }
    }
  }

  if (color) {
    nextStyle.color = color;
    hasComputed = true;
  }

  if (!hasComputed) return style;
  return style ? { ...nextStyle, ...style } : nextStyle;
}

const WebIconInner: React.FC<WebIconProps> = ({
  id,
  name,
  size,
  color,
  fill,
  className = 'w-4 h-4',
  style,
  isActive = false,
  isHovered = false,
  'aria-hidden': ariaHidden = true,
  'aria-label': ariaLabel,
  title,
}) => {
  const faClass = resolveFontAwesomeClass(name, fill);
  const safeClass = className || 'w-4 h-4';
  const mergedClassName = `${faClass} web-icon web-icon-fa ${safeClass}${isActive ? ' web-icon--active' : ''}${isHovered ? ' web-icon--hovered' : ''}`;
  const mergedStyle = resolveInlineBoxStyle(size, color, safeClass, style);

  return (
    <i
      id={id}
      className={mergedClassName}
      style={mergedStyle}
      aria-hidden={ariaLabel ? undefined : ariaHidden}
      aria-label={ariaLabel}
      role={ariaLabel ? 'img' : undefined}
      title={title}
    />
  );
};

export const WebIcon = memo(WebIconInner);
WebIcon.displayName = 'WebIcon';

/**
 * Factory producing drop-in Font Awesome 6.7.2 React components compatible with
 * standard icon component props (className, size, color, strokeWidth, fill, style).
 */
export function createFaIcon(iconName: string): React.FC<Omit<WebIconProps, 'name'>> {
  const Component: React.FC<Omit<WebIconProps, 'name'>> = memo((props) => (
    <WebIcon {...props} name={iconName} />
  ));
  Component.displayName = `FaIcon(${iconName})`;
  return Component;
}

export default WebIcon;
