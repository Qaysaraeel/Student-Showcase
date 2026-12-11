// Lights up the background grid cells under the cursor; lit cells fade out, leaving a short pixel trail.
// Drop inside a `relative` section whose grid uses the same cell size and starts at the top-left corner.
import React, { useEffect, useRef } from 'react';

const FADE = 700; // ms

export const GridHover: React.FC<{ cell?: number; color?: string }> = ({ cell = 48, color = '255,255,255' }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current, host = cv?.parentElement, g = cv?.getContext('2d');
    if (!cv || !host || !g || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lit = new Map<string, number>(); // "col,row" -> time lit
    let raf = 0;
    const resize = () => {
      const dpr = devicePixelRatio || 1;
      cv.width = host.clientWidth * dpr; cv.height = host.clientHeight * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = (now: number) => {
      g.clearRect(0, 0, cv.width, cv.height);
      for (const [k, t] of lit) {
        const a = 1 - (now - t) / FADE;
        if (a <= 0) { lit.delete(k); continue; }
        const [c, r] = k.split(',').map(Number);
        g.fillStyle = `rgba(${color},${(a * 0.22).toFixed(3)})`;
        g.fillRect(c * cell + 1, r * cell + 1, cell - 1, cell - 1);
      }
      raf = lit.size ? requestAnimationFrame(draw) : 0;
    };
    const move = (e: PointerEvent) => {
      const b = host.getBoundingClientRect();
      const c = Math.floor((e.clientX - b.left) / cell), r = Math.floor((e.clientY - b.top) / cell);
      const now = performance.now();
      lit.set(`${c},${r}`, now);
      // a random neighbour flickers too, so the trail looks like scattered pixels, not a brush
      if (Math.random() < 0.35) lit.set(`${c + (Math.random() < 0.5 ? -1 : 1)},${r + (Math.random() < 0.5 ? -1 : 1)}`, now - FADE * 0.4);
      if (!raf) raf = requestAnimationFrame(draw);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    host.addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); host.removeEventListener('pointermove', move); };
  }, [cell, color]);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 w-full h-full pointer-events-none" />;
};
