import { BlurUpImage } from '@/components/ui/BlurUpImage';
import { useDraggableCard } from '@/hooks/useDraggableCard';
import { useDraggableCard } from '@/hooks/useDraggableCard';

const Activity = createAnimatedIcon('activity');
const Award = createAnimatedIcon('award');
const BookOpen = createAnimatedIcon('book-open');
const Briefcase = createAnimatedIcon('briefcase');
const Building2 = createAnimatedIcon('building-2');
const Compass = createAnimatedIcon('compass');
const ExternalLink = createAnimatedIcon('external-link');
const X = createAnimatedIcon('x');
const Zap = createAnimatedIcon('zap');

export type ServiceInteractionState = 'idle' | 'hovered' | 'expanding' | 'expanded' | 'closing';

export type DomainIconKey =
  | 'smartphone'
  | 'shopping-bag'
  | 'shield-check'
  | 'gamepad-2'
  | 'wallet'
  | 'cpu';

export type KpiIconKey =
  | 'users'
  | 'zap'
  | 'clock'
  | 'smile'
  | 'trending-up'
  | 'activity'
  | 'layers'
  | 'award'
  | 'heart-handshake'
  | 'rotate-ccw'
  | 'shield-check';

export interface DomainUiMeta {
  shortTitle: string;
  shortTitleEn: string;
  iconKey: DomainIconKey;
  accentLight: string;
  accentDark: string;
  cardGradient: string;
  tintBg: string;
  isLightCard?: boolean;
  illustrationSrc: string;
  fallbackIllustration: string;
  detailKpis: {
    icon: KpiIconKey;
    value: string;
    valueEn?: string;
    label: string;
    labelEn: string;
  }[];
  tags: string[];
  tagsEn: string[];
}

export const formatFourWordSentenceCase = (rawText: string): string => {
  const words = rawText
    .replace(/[&/–—\-:.,()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4);
  if (words.length === 0) return '';
  const joined = words.join(' ').toLocaleLowerCase('vi-VN');
  return joined.charAt(0).toLocaleUpperCase('vi-VN') + joined.slice(1);
};

type BentoTileId =
  | 'hero'
  | 'partners'
  | 'capability'
  | 'experience'
  | 'kpis'
  | 'tools'
  | 'focus'
  | 'tech';

export interface ServiceScaleOrigin {
  originX: string;
  originY: string;
  initialScale: number;
  offsetX: number;
  offsetY: number;
  clipTopPct?: number;
  clipRightPct?: number;
  clipBottomPct?: number;
  clipLeftPct?: number;
  isMobile?: boolean;
  cardBgCss?: string;
  isDarkTextCard?: boolean;
}

interface ExpandedBentoTileProps {
  tileId: BentoTileId;
  tileBgCss: string;
  col?: string;
  row?: string;
  useStudioPastel?: boolean;
  fxMode?: 'spotlight-3d' | 'float-shadow' | 'neon' | 'minimal';
  prefersReducedMotion?: boolean;
  className?: string;
  children: React.ReactNode;
}

const ExpandedBentoTile: React.FC<ExpandedBentoTileProps> = ({
  tileId,
  tileBgCss,
  col,
  row,
  useStudioPastel = false,
  fxMode = 'spotlight-3d',
  prefersReducedMotion = false,
  className = '',
  children,
}) => {
  const tileRef = useRef<HTMLDivElement | null>(null);
  const [isScaleClicked, setIsScaleClicked] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const clickTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const el = tileRef.current;
    if (!el) return;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (clickTimerRef.current) {
        window.clearTimeout(clickTimerRef.current);
      }
    };
  }, [prefersReducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = tileRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x.toFixed(1)}px`);
    el.style.setProperty('--my', `${y.toFixed(1)}px`);
    if (fxMode === 'spotlight-3d' && !prefersReducedMotion && rect.width > 0 && rect.height > 0) {
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      el.style.setProperty('--rx', `${(((y - cy) / cy) * -3).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(((x - cx) / cx) * 3).toFixed(2)}deg`);
    }
  };

  const handleMouseLeave = () => {
    const el = tileRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input')) return;
    const el = tileRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.3;
    const ripple = document.createElement('span');
    ripple.className = 'bento-card-ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;
    el.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 680);
  };

  const handleTileClick = () => {
    setIsScaleClicked(true);
    if (clickTimerRef.current) {
      window.clearTimeout(clickTimerRef.current);
    }
    clickTimerRef.current = window.setTimeout(() => {
      setIsScaleClicked(false);
    }, 340);
  };

  return (
    <div
      ref={tileRef}
      data-subcard="true"
      data-section-card="true"
      data-card-level="2"
      data-multicolor-bento={useStudioPastel ? 'true' : undefined}
      data-bento-styled={useStudioPastel ? 'true' : undefined}
      data-bento-tile-id={tileId}
      data-fx-mode={fxMode}
      data-scale-clicked={isScaleClicked ? 'true' : 'false'}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onClick={handleTileClick}
      style={
        {
          ...(useStudioPastel ? { ['--bento-tile-bg' as string]: tileBgCss } : {}),
          ...(col ? { ['--col' as string]: col } : {}),
          ...(row ? { ['--row' as string]: row } : {}),
        } as React.CSSProperties
      }
      className={`u420-t bento-item service-bento-tile service-bento-studio-card bento-studio-card bento-card bento-border card-reveal ${
        isVisible ? 'is-visible' : ''
      } relative overflow-hidden flex flex-col ${
        useStudioPastel ? 'text-slate-900' : 'text-[var(--text-primary)]'
      } cursor-pointer ${className}`}
    >
      {children}
    </div>
  );
};

interface ServiceExpandedDetailProps {
  expandedDomain: DomainData;
  expandedMeta: DomainUiMeta;
  allDomains: DomainData[];
  serviceAssignments: ServiceAssignmentsMap;
  interactionState: ServiceInteractionState;
  scaleOrigin?: ServiceScaleOrigin;
  minHeightPx?: number;
  prefersReducedMotion: boolean;
  isEn: boolean;
  isDarkMode?: boolean;
  isFlatSoftLight?: boolean;
  themeId?: string;
  themeFamilyId?: string;
  surfaceKind?: string;
  expandedCardRef?: React.RefObject<HTMLDivElement | null>;
  expandedBodyRef?: React.RefObject<HTMLDivElement | null>;
  closeButtonRef?: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onExpandComplete?: () => void;
  onSwitchDomain: (domId: ServiceDomainKey) => void;
  renderDomainIcon: (key: DomainIconKey, className?: string, color?: string) => React.ReactNode;
  renderKpiIcon: (key: KpiIconKey, className?: string) => React.ReactNode;
}

const TIMELINE_DOT_STYLES = [
  { dot: 'bg-blue-400 ring-blue-400/20', line: 'from-blue-400 to-blue-400/20' },
  { dot: 'bg-purple-400 ring-purple-400/20', line: 'from-purple-400 to-purple-400/20' },
  { dot: 'bg-pink-400 ring-pink-400/20', line: 'from-pink-400 to-pink-400/20' },
  { dot: 'bg-emerald-400 ring-emerald-400/20', line: 'from-emerald-400 to-emerald-400/20' },
];

const KPI_PROGRESS_WIDTHS = ['96%', '92%', '88%', '94%'];

export const ServiceExpandedDetail: React.FC<ServiceExpandedDetailProps> = ({
  expandedDomain,
  expandedMeta,
  allDomains: _allDomains,
  serviceAssignments,
  interactionState,
  scaleOrigin,
  minHeightPx,
  prefersReducedMotion,
  isEn,
  isDarkMode = false,
  isFlatSoftLight = false,
  themeId,
  themeFamilyId,
  surfaceKind,
  expandedCardRef,
  expandedBodyRef,
  closeButtonRef,
  onClose,
  onExpandComplete,
  onSwitchDomain: _onSwitchDomain,
  renderDomainIcon,
  renderKpiIcon,
}) => {
  const useStudioPastel = Boolean(isFlatSoftLight);
  const showGlassOrbs = useStudioPastel || surfaceKind === 'glass';
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const { position, isDragging, dragHandlers, savePosition, resetPosition } = useDraggableCard(`service-detail-pos-${expandedDomain.id}`);

  const { position, isDragging, dragHandlers, savePosition, resetPosition } = useDraggableCard(`service-detail-pos-${expandedDomain.id}`);