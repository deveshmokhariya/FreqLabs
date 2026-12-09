import React, { useEffect, useRef } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { useTheme } from '../context/ThemeContext';

export default function AudioVisualizerCanvas({
  height = 32,
  barCount = 24,
  className = '',
}) {
  const canvasRef = useRef(null);
  const { audioDataRef, isPlaying } = usePlayer();
  const { mode } = useTheme();
  const modeRef = useRef(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const bins = audioDataRef.current.bins;
      const gap = 3;
      const barW = Math.max(2, (w - gap * (barCount - 1)) / barCount);
      const isLight = modeRef.current === 'light';

      for (let i = 0; i < barCount; i++) {
        const binIndex = Math.floor((i / barCount) * 44);
        const val = (bins[binIndex] || 0) / 255;
        const barH = Math.max(2.5, val * (h - 2) + (isPlaying ? 1.5 : 0));
        const x = i * (barW + gap);
        const y = (h - barH) / 2;

        ctx.fillStyle = isLight
          ? `rgba(29, 29, 31, ${isPlaying ? 0.25 + val * 0.65 : 0.16})`
          : `rgba(255, 255, 255, ${isPlaying ? 0.28 + val * 0.62 : 0.16})`;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, 2);
        ctx.fill();
      }
      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [audioDataRef, barCount, isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      style={{ height }}
      className={`block w-full ${className}`}
    />
  );
}
