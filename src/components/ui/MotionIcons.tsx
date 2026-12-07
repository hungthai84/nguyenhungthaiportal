import React, { memo } from 'react';
import { WebIcon } from './WebIcon';

export interface MotionIconProps {
  id?: string;
  name: string;
  size?: number | string;
  color?: string;
  fill?: string;
  className?: string;
  style?: React.CSSProperties;
  strokeWidth?: number;
  isActive?: boolean;
  isHovered?: boolean;
  duration?: number;
  hoverTrigger?: boolean;
  disableAncestorTrigger?: boolean;
  'aria-hidden'?: boolean;
}

export const SUPPORTED_MOTION_ICONS = [
  'activity',
  'alarm-clock',
  'alert-circle',
  'alert-triangle',
  'anchor',
  'archive',
  'arrow-down',
  'arrow-left',
  'arrow-left-right',
  'arrow-right',
  'arrow-up',
  'arrow-up-right',
  'award',
  'bar-chart-3',
  'bell',
  'bell-ring',
  'bluetooth',
  'book',
  'book-open',
  'bookmark',
  'bot',
  'boxes',
  'brain',
  'briefcase',
  'briefcase-business',
  'building-2',
  'calendar',
  'calendar-check',
  'calendar-days',
  'camera',
  'car',
  'chart-no-axes-combined',
  'check',
  'check-circle',
  'chevron-down',
  'chevron-left',
  'chevron-right',
  'chevron-up',
  'chevrons-up-down',
  'circle-help',
  'clipboard',
  'clock',
  'cloud',
  'code',
  'coins',
  'compass',
  'contact',
  'contact-2',
  'contact-round',
  'copy',
  'corner-down-left',
  'cpu',
  'credit-card',
  'crown',
  'database',
  'dollar-sign',
  'download',
  'droplet',
  'edit-3',
  'external-link',
  'eye',
  'eye-off',
  'file',
  'file-text',
  'filter',
  'flag',
  'flame',
  'folder',
  'folder-kanban',
  'gamepad-2',
  'gauge',
  'gem',
  'gift',
  'git-branch',
  'git-merge',
  'globe',
  'graduation-cap',
  'grid',
  'hash',
  'headphones',
  'heart',
  'heart-handshake',
  'history',
  'home',
  'id-card',
  'image',
  'images',
  'key-round',
  'landmark',
  'languages',
  'laptop',
  'layers',
  'layout',
  'leaf',
  'lightbulb',
  'line-chart',
  'link',
  'linkedin',
  'list',
  'list-checks',
  'list-filter',
  'lock',
  'log-in',
  'log-out',
  'mail',
  'map',
  'map-pin',
  'maximize-2',
  'menu',
  'message-square',
  'messages-square',
  'mic',
  'minimize-2',
  'minus',
  'monitor',
  'moon',
  'more-horizontal',
  'move',
  'navigation',
  'network',
  'palette',
  'pause',
  'phone',
  'phone-call',
  'pie-chart',
  'pin',
  'pin-off',
  'play',
  'plus',
  'presentation',
  'qr-code',
  'quote',
  'radio-tower',
  'refresh-cw',
  'rocket',
  'rotate-ccw',
  'rotate-cw',
  'route',
  'save',
  'scale',
  'search',
  'send',
  'server',
  'settings',
  'settings-2',
  'share-2',
  'shield',
  'shield-alert',
  'shield-check',
  'shopping-bag',
  'shopping-cart',
  'signal',
  'skip-back',
  'skip-forward',
  'sliders',
  'smartphone',
  'smile',
  'snowflake',
  'sparkles',
  'sprout',
  'square',
  'star',
  'sun',
  'table',
  'tag',
  'target',
  'terminal',
  'timer',
  'trash-2',
  'trending-down',
  'trending-up',
  'trophy',
  'tv',
  'unlock',
  'upload',
  'user',
  'user-check',
  'user-cog',
  'user-plus',
  'user-round',
  'users',
  'users-round',
  'video',
  'volume-2',
  'volume-x',
  'wallet',
  'wifi',
  'workflow',
  'wrench',
  'x',
  'zap',
  'zoom-in',
] as const;

export type SupportedMotionIconName = (typeof SUPPORTED_MOTION_ICONS)[number];

const SUPPORTED_SET = new Set<string>(SUPPORTED_MOTION_ICONS);

export function resolveMotionIconKey(name: string): SupportedMotionIconName | null {
  const norm = (name || '').toLowerCase().trim();
  return SUPPORTED_SET.has(norm) ? (norm as SupportedMotionIconName) : null;
}

const MotionIconInner: React.FC<MotionIconProps> = ({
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
}) => (
  <WebIcon
    id={id}
    name={name}
    size={size}
    color={color}
    fill={fill}
    className={className}
    style={style}
    isActive={isActive}
    isHovered={isHovered}
    aria-hidden={ariaHidden}
  />
);

export const MotionIcon = memo(MotionIconInner);
MotionIcon.displayName = 'MotionIcon';

export const AnimatedIcon = MotionIcon;

export function createAnimatedIcon(
  iconName: SupportedMotionIconName | string
): React.FC<Omit<MotionIconProps, 'name'>> {
  const Component: React.FC<Omit<MotionIconProps, 'name'>> = memo((props) => (
    <MotionIcon {...props} name={iconName} />
  ));
  Component.displayName = `Animated(${iconName})`;
  return Component;
}

export const AnimatedBell = createAnimatedIcon('bell');
export const AnimatedHeart = createAnimatedIcon('heart');
export const AnimatedSearch = createAnimatedIcon('search');
export const AnimatedDownload = createAnimatedIcon('download');
export const AnimatedUpload = createAnimatedIcon('upload');
export const AnimatedCheck = createAnimatedIcon('check');
export const AnimatedCheckCircle = createAnimatedIcon('check-circle');
export const AnimatedArrowLeft = createAnimatedIcon('arrow-left');
export const AnimatedArrowRight = createAnimatedIcon('arrow-right');
export const AnimatedArrowUp = createAnimatedIcon('arrow-up');
export const AnimatedArrowDown = createAnimatedIcon('arrow-down');
export const AnimatedArrowUpRight = createAnimatedIcon('arrow-up-right');
export const AnimatedRefreshCw = createAnimatedIcon('refresh-cw');
export const AnimatedSettings = createAnimatedIcon('settings');
export const AnimatedMail = createAnimatedIcon('mail');
export const AnimatedCalendar = createAnimatedIcon('calendar');
export const AnimatedActivity = createAnimatedIcon('activity');
export const AnimatedRocket = createAnimatedIcon('rocket');
export const AnimatedStar = createAnimatedIcon('star');
export const AnimatedSparkles = createAnimatedIcon('sparkles');

export default MotionIcon;
