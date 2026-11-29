import { useCallback, useEffect, useRef, useState } from 'react';

const EXIT_DURATION = 280;

/**
 * Pointer Events cover mouse, touch and pen with one set of handlers.
 * The hook only reports an action; it never decides what that action means.
 */
export function useSwipe({ onSwipe, disabled = false, resetKey, threshold = 100 }) {
  const [dragX, setDragX] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [exiting, setExiting] = useState(null);

  const onSwipeRef = useRef(onSwipe);
  const disabledRef = useRef(disabled);
  const exitingRef = useRef(null);
  const pointerRef = useRef(null);
  const startRef = useRef({ x: 0, y: 0 });
  const timerRef = useRef(null);

  useEffect(() => {
    onSwipeRef.current = onSwipe;
  }, [onSwipe]);

  useEffect(() => {
    disabledRef.current = disabled;
  }, [disabled]);

  // Each profile gets a fresh, centred card.
  useEffect(() => {
    pointerRef.current = null;
    exitingRef.current = null;
    setDragX(0);
    setDragY(0);
    setIsDragging(false);
    setExiting(null);
  }, [resetKey]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const triggerSwipe = useCallback((action) => {
    if (disabledRef.current || exitingRef.current) return;

    exitingRef.current = action;
    setIsDragging(false);
    setExiting(action);

    // Fly far enough off screen that the card always leaves the viewport.
    const distance = (typeof window === 'undefined' ? 800 : window.innerWidth) * 1.2;
    setDragX(action === 'like' ? distance : -distance);
    setDragY(-40);

    timerRef.current = window.setTimeout(() => {
      onSwipeRef.current?.(action);
      exitingRef.current = null;
      setExiting(null);
      setDragX(0);
      setDragY(0);
    }, EXIT_DURATION);
  }, []);

  const handlePointerDown = useCallback((event) => {
    if (disabledRef.current || exitingRef.current) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    pointerRef.current = event.pointerId;
    startRef.current = { x: event.clientX, y: event.clientY };
    setIsDragging(true);

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Capture is a nice-to-have; drag still works while the pointer is over the card.
    }
  }, []);

  const handlePointerMove = useCallback((event) => {
    if (pointerRef.current !== event.pointerId || exitingRef.current) return;

    setDragX(event.clientX - startRef.current.x);
    setDragY((event.clientY - startRef.current.y) * 0.4);
  }, []);

  const handlePointerUp = useCallback(
    (event) => {
      if (pointerRef.current !== event.pointerId) return;

      pointerRef.current = null;
      setIsDragging(false);

      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore pointers that were never captured.
      }

      const dx = event.clientX - startRef.current.x;

      if (Math.abs(dx) >= threshold) {
        triggerSwipe(dx > 0 ? 'like' : 'pass');
      } else {
        setDragX(0);
        setDragY(0);
      }
    },
    [threshold, triggerSwipe],
  );

  const handlePointerCancel = useCallback(() => {
    pointerRef.current = null;
    setIsDragging(false);
    if (!exitingRef.current) {
      setDragX(0);
      setDragY(0);
    }
  }, []);

  return {
    dragX,
    dragY,
    isDragging,
    exiting,
    triggerSwipe,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
    },
  };
}
