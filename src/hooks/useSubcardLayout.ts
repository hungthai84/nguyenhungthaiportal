import { useState, useEffect, useCallback, useRef } from 'react';

export interface UseSubcardLayoutOptions<T extends string> {
  storageKey: string;
  defaultOrder: readonly T[];
}

function normalizeOrder<T extends string>(saved: unknown, defaultOrder: readonly T[]): T[] {
  if (!Array.isArray(saved)) return [...defaultOrder];
  const validSet = new Set<string>(defaultOrder);
  const filtered: T[] = [];
  for (const item of saved) {
    if (typeof item === 'string' && validSet.has(item) && !filtered.includes(item as T)) {
      filtered.push(item as T);
    }
  }
  for (const item of defaultOrder) {
    if (!filtered.includes(item)) {
      filtered.push(item);
    }
  }
  return filtered;
}

function readSavedOrder<T extends string>(storageKey: string, defaultOrder: readonly T[]): T[] {
  if (typeof window === 'undefined') return [...defaultOrder];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [...defaultOrder];
    const parsed = JSON.parse(raw);
    return normalizeOrder(parsed, defaultOrder);
  } catch {
    return [...defaultOrder];
  }
}

function arraysEqual<T extends string>(a: readonly T[], b: readonly T[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Reusable subcard drag-and-drop & step reordering hook with explicit Save & Reset
 * backed by localStorage. Designed for ServiceExpandedDetail and ExperienceView detail cards.
 */
export function useSubcardLayout<T extends string>({
  storageKey,
  defaultOrder,
}: UseSubcardLayoutOptions<T>) {
  const defaultOrderRef = useRef(defaultOrder);
  defaultOrderRef.current = defaultOrder;

  const [savedOrder, setSavedOrder] = useState<T[]>(() => readSavedOrder(storageKey, defaultOrder));
  const [order, setOrder] = useState<T[]>(() => readSavedOrder(storageKey, defaultOrder));
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [draggingId, setDraggingId] = useState<T | null>(null);
  const [dragOverId, setDragOverId] = useState<T | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  // Sync when switching between different services or job milestones
  useEffect(() => {
    const loaded = readSavedOrder(storageKey, defaultOrderRef.current);
    setSavedOrder(loaded);
    setOrder(loaded);
    setDraggingId(null);
    setDragOverId(null);
    setIsReorderMode(false);
  }, [storageKey]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const flashNotice = useCallback((msg: string) => {
    setSaveNotice(msg);
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setSaveNotice(null);
    }, 2400);
  }, []);

  const isDirty = !arraysEqual(order, savedOrder);
  const isCustomLayout = !arraysEqual(order, defaultOrder);

  const moveItem = useCallback((fromId: T, toId: T) => {
    if (fromId === toId) return;
    setOrder((prev) => {
      const fromIdx = prev.indexOf(fromId);
      const toIdx = prev.indexOf(toId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  }, []);

  const shiftItem = useCallback((id: T, delta: -1 | 1) => {
    setOrder((prev) => {
      const idx = prev.indexOf(id);
      if (idx === -1) return prev;
      const targetIdx = idx + delta;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return next;
    });
  }, []);

  const saveLayout = useCallback(
    (confirmMessage?: string) => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(order));
      } catch {
        // ignore quota errors
      }
      setSavedOrder([...order]);
      setIsReorderMode(false);
      setDraggingId(null);
      setDragOverId(null);
      if (confirmMessage) {
        flashNotice(confirmMessage);
      }
    },
    [flashNotice, order, storageKey]
  );

  const cancelReorder = useCallback(() => {
    setOrder([...savedOrder]);
    setIsReorderMode(false);
    setDraggingId(null);
    setDragOverId(null);
  }, [savedOrder]);

  const resetLayout = useCallback(
    (confirmMessage?: string) => {
      const fresh = [...defaultOrderRef.current];
      setOrder(fresh);
      setSavedOrder(fresh);
      setDraggingId(null);
      setDragOverId(null);
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
      if (confirmMessage) {
        flashNotice(confirmMessage);
      }
    },
    [flashNotice, storageKey]
  );

  const getDragProps = useCallback(
    (id: T) => ({
      draggable: isReorderMode,
      'data-reorder-mode': isReorderMode ? 'true' : undefined,
      'data-dragging': draggingId === id ? 'true' : undefined,
      'data-drag-over': dragOverId === id && draggingId !== id ? 'true' : undefined,
      onDragStart: (e: React.DragEvent) => {
        if (!isReorderMode) return;
        setDraggingId(id);
        e.dataTransfer.effectAllowed = 'move';
        try {
          e.dataTransfer.setData('text/plain', id);
        } catch {
          // ignore
        }
      },
      onDragOver: (e: React.DragEvent) => {
        if (!isReorderMode || !draggingId) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (dragOverId !== id) {
          setDragOverId(id);
        }
      },
      onDragLeave: () => {
        if (dragOverId === id) {
          setDragOverId(null);
        }
      },
      onDrop: (e: React.DragEvent) => {
        if (!isReorderMode) return;
        e.preventDefault();
        const sourceId = (draggingId || e.dataTransfer.getData('text/plain')) as T;
        if (sourceId && sourceId !== id) {
          moveItem(sourceId, id);
        }
        setDraggingId(null);
        setDragOverId(null);
      },
      onDragEnd: () => {
        setDraggingId(null);
        setDragOverId(null);
      },
    }),
    [dragOverId, draggingId, isReorderMode, moveItem]
  );

  return {
    order,
    isReorderMode,
    setIsReorderMode,
    draggingId,
    dragOverId,
    isDirty,
    isCustomLayout,
    saveNotice,
    moveItem,
    shiftItem,
    saveLayout,
    cancelReorder,
    resetLayout,
    getDragProps,
  };
}
