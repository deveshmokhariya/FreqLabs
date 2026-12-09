import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';

const CursorContext = createContext(null);

export function CursorProvider({ children }) {
  const cursorRef = useRef({
    targetX: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
    targetY: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
    nx: 0,
    ny: 0,
    vx: 0,
    vy: 0,
    speed: 0,
  });

  const [hoverState, setHoverState] = useState({ active: false, label: '', variant: 'default' });

  const setCursorHover = useCallback((active, label = '', variant = 'default') => {
    setHoverState({ active, label, variant });
  }, []);

  useEffect(() => {
    const handleMove = (e) => {
      cursorRef.current.targetX = e.clientX;
      cursorRef.current.targetY = e.clientY;
    };

    const handleLeave = () => {
      cursorRef.current.targetX = window.innerWidth / 2;
      cursorRef.current.targetY = window.innerHeight / 2;
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('mouseleave', handleLeave);

    let rafId;
    const root = document.documentElement;

    const tick = () => {
      const c = cursorRef.current;
      const prevX = c.x;
      const prevY = c.y;

      c.x += (c.targetX - c.x) * 0.16;
      c.y += (c.targetY - c.y) * 0.16;
      c.vx = c.x - prevX;
      c.vy = c.y - prevY;
      c.speed = Math.min(Math.hypot(c.vx, c.vy), 60);

      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      c.nx = (c.x / w) * 2 - 1;
      c.ny = (c.y / h) * 2 - 1;

      root.style.setProperty('--cursor-x', `${c.x.toFixed(1)}px`);
      root.style.setProperty('--cursor-y', `${c.y.toFixed(1)}px`);
      root.style.setProperty('--cursor-nx', c.nx.toFixed(4));
      root.style.setProperty('--cursor-ny', c.ny.toFixed(4));

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <CursorContext.Provider value={{ cursorRef, hoverState, setCursorHover }}>
      {children}
    </CursorContext.Provider>
  );
}

export function useCursor() {
  const ctx = useContext(CursorContext);
  if (!ctx) throw new Error('useCursor must be used inside CursorProvider');
  return ctx;
}
