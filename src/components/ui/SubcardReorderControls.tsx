import React from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';

interface SubcardReorderToolbarProps {
  isEn: boolean;
  isReorderMode: boolean;
  isDirty: boolean;
  isCustomLayout: boolean;
  saveNotice: string | null;
  onStartReorder: () => void;
  onSave: () => void;
  onCancel: () => void;
  onReset: () => void;
  className?: string;
}

export const SubcardReorderToolbar: React.FC<SubcardReorderToolbarProps> = ({
  isEn,
  isReorderMode,
  isDirty,
  isCustomLayout,
  saveNotice,
  onStartReorder,
  onSave,
  onCancel,
  onReset,
  className = '',
}) => {
  return (
    <div
      data-no-drag="true"
      className={`inline-flex flex-wrap items-center gap-1.5 pointer-events-auto ${className}`}
    >
      {saveNotice && (
        <span
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full typo-badge font-bold border shadow-md whitespace-nowrap"
          style={{
            background: 'var(--bg-button-primary, #059669)',
            color: 'var(--text-button-primary, #FFFFFF)',
            borderColor: 'var(--border-card, rgba(255,255,255,0.28))',
          }}
        >
          <WebIcon name="check" className="w-3.5 h-3.5 shrink-0" />
          <span>{saveNotice}</span>
        </span>
      )}

      {!isReorderMode ? (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              SoundEngine.playClick();
              onStartReorder();
            }}
            title={
              isEn
                ? 'Drag and reorder subcards, then save your custom layout'
                : 'Kéo thả di chuyển vị trí các sub-card và lưu lại bố cục'
            }
            className="subcard-reorder-btn ums-surface-btn banner-control-pill h-9 px-3 rounded-xl inline-flex items-center gap-1.5 border border-[var(--border-card,var(--border-subcard))] bg-[var(--bg-button-secondary,var(--bg-card))] text-[var(--text-primary)] typo-badge font-bold shadow-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <WebIcon name="move" className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? 'Move Subcards' : 'Dời sub-card'}</span>
          </button>

          {isCustomLayout && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                SoundEngine.playPop();
                onReset();
              }}
              title={isEn ? 'Restore default subcard order' : 'Khôi phục vị trí mặc định'}
              className="subcard-reorder-btn ums-surface-btn banner-control-pill h-9 px-2.5 rounded-xl inline-flex items-center gap-1 border border-[var(--border-card,var(--border-subcard))] bg-[var(--bg-button-secondary,var(--bg-card))] text-[var(--text-primary)] typo-badge font-bold shadow-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <WebIcon name="rotate-ccw" className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{isEn ? 'Reset' : 'Mặc định'}</span>
            </button>
          )}
        </>
      ) : (
        <div
          className="subcard-reorder-toolbar theme-popup inline-flex flex-wrap items-center gap-1.5 px-2 py-1 rounded-2xl border border-[var(--border-popup,var(--border-card))] bg-[var(--bg-popup,var(--bg-card))] text-[var(--text-primary)] shadow-xl"
        >
          <span
            className="hidden md:inline-flex items-center gap-1 px-1.5 typo-caption font-semibold whitespace-nowrap"
            style={{ color: 'var(--text-secondary, var(--text-primary))' }}
          >
            <WebIcon name="move" className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? 'Drag or use arrows' : 'Kéo thả hoặc bấm ◀ ▶'}</span>
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              SoundEngine.playSelect();
              onSave();
            }}
            data-active="true"
            className="subcard-reorder-btn banner-primary-cta h-8 px-3 rounded-xl inline-flex items-center gap-1.5 typo-badge font-bold border shadow-md transition-all cursor-pointer whitespace-nowrap"
            style={{
              background: 'var(--bg-button-primary, #059669)',
              color: 'var(--text-button-primary, #FFFFFF)',
              borderColor: isDirty
                ? 'var(--color-primary, rgba(255,255,255,0.45))'
                : 'transparent',
            }}
          >
            <WebIcon name="save" className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? 'Save Layout' : 'Lưu bố cục'}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              SoundEngine.playPop();
              onReset();
            }}
            className="subcard-reorder-btn ums-surface-btn h-8 px-2.5 rounded-xl inline-flex items-center gap-1 border border-[var(--border-subcard,var(--border-card))] bg-[var(--bg-button-secondary,var(--bg-subcard))] text-[var(--text-primary)] typo-badge font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <WebIcon name="rotate-ccw" className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? 'Reset' : 'Mặc định'}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              SoundEngine.playTap();
              onCancel();
            }}
            className="subcard-reorder-btn ums-surface-btn h-8 px-2.5 rounded-xl inline-flex items-center gap-1 border border-[var(--border-subcard,var(--border-card))] bg-[var(--bg-button-secondary,var(--bg-subcard))] text-[var(--text-secondary,var(--text-primary))] typo-badge font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{isEn ? 'Cancel' : 'Hủy'}</span>
          </button>
        </div>
      )}
    </div>
  );
};

interface SubcardDragHandleProps {
  isEn: boolean;
  index: number;
  total: number;
  onMovePrev: () => void;
  onMoveNext: () => void;
}

export const SubcardDragHandle: React.FC<SubcardDragHandleProps> = ({
  isEn,
  index,
  total,
  onMovePrev,
  onMoveNext,
}) => {
  return (
    <div
      data-no-drag="true"
      data-sub-card="true"
      onClick={(e) => e.stopPropagation()}
      className="subcard-drag-handle relative z-30 flex items-center justify-between gap-2 mb-2 px-2.5 py-1.5 rounded-xl border border-dashed border-[var(--color-primary,var(--border-card))] bg-[var(--bg-subcard,var(--bg-card))] text-[var(--text-primary)] select-none cursor-grab active:cursor-grabbing"
    >
      <span className="inline-flex items-center gap-1.5 typo-badge font-bold truncate">
        <WebIcon
          name="move"
          className="w-3.5 h-3.5 shrink-0"
          style={{ color: 'var(--text-link, var(--color-primary))' }}
        />
        <span>
          {isEn ? `Drag card #${index + 1}` : `Kéo dời thẻ #${index + 1}`}
        </span>
      </span>
      <div className="inline-flex items-center gap-1 shrink-0">
        <button
          type="button"
          disabled={index <= 0}
          onClick={(e) => {
            e.stopPropagation();
            SoundEngine.playTap();
            onMovePrev();
          }}
          aria-label={isEn ? 'Move card earlier' : 'Dời thẻ lên trước'}
          title={isEn ? 'Move earlier' : 'Dời lên trước'}
          className="subcard-reorder-btn ums-surface-btn w-6 h-6 rounded-lg inline-flex items-center justify-center border border-[var(--border-subcard,var(--border-card))] bg-[var(--bg-button-secondary,var(--bg-card))] text-[var(--text-primary)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <WebIcon name="chevron-left" className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={index >= total - 1}
          onClick={(e) => {
            e.stopPropagation();
            SoundEngine.playTap();
            onMoveNext();
          }}
          aria-label={isEn ? 'Move card later' : 'Dời thẻ ra sau'}
          title={isEn ? 'Move later' : 'Dời ra sau'}
          className="subcard-reorder-btn ums-surface-btn w-6 h-6 rounded-lg inline-flex items-center justify-center border border-[var(--border-subcard,var(--border-card))] bg-[var(--bg-button-secondary,var(--bg-card))] text-[var(--text-primary)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <WebIcon name="chevron-right" className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
