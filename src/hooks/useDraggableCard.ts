import { useState, useEffect, useRef, useCallback } from 'react';

export interface CardPosition {
  x: number;
  y: number;
}

export function useDraggableCard(storageKey: string, defaultPosition: CardPosition = { x: 0, y: 0 }) {
  const [position, setPosition] = useState<CardPosition>(() => {
    if (typeof window === 'undefined') return defaultPosition;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return parsed;
        }
      }
    } catch {
      // fallback
    }
    return defaultPosition;
  });

  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; initialX: number; initialY: number }>({
    startX: 0,
    startY: 0,
    initialX: 0,
    initialY: 0,
  });

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, select, textarea, [data-no-drag="true"]')) return;
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, [position]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPosition({
      x: dragRef.current.initialX + dx,
      y: dragRef.current.initialY + dy,
    });
  }, [isDragging]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      localStorage.setItem(storageKey, JSON.stringify(position));
    } catch {
      // ignore
    }
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  }, [isDragging, position, storageKey]);

  const savePosition = useCallback(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(position));
    } catch {
      // ignore
    }
  }, [position, storageKey]);

  const resetPosition = useCallback(() => {
    setPosition(defaultPosition);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  }, [defaultPosition, storageKey]);

  return {
    position,
    isDragging,
    dragHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
    },
    savePosition,
    resetPosition,
  };
}
