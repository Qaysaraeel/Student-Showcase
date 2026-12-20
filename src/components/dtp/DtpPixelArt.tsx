// Canvas host for the animated DTP pixel scenes; runs only while on screen, freezes for reduced motion.
import React, { useEffect, useRef } from 'react';
import { HERO_TIME, SCENES, SCENE_LABEL } from './pixelScenes';

export const DtpPixelArt: React.FC<{ code: string }> = ({ code }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext('2d');
    const scene = SCENES[code];
    if (!cv || !g || !scene) return;
    let t = 0, last = 0, raf = 0, hover = false;
    const draw = (time: number) => {
      g.clearRect(0, 0, 96, 96);
      scene(g, time, hover);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(HERO_TIME[code] ?? 0);
      return;
    }
    const loop = (now: number) => {
      t += Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    io.observe(cv);
    const enter = () => (hover = true);
    const leave = () => (hover = false);
    cv.addEventListener('pointerenter', enter);
    cv.addEventListener('pointerleave', leave);
    draw(0);
    return () => {
      stop();
      io.disconnect();
      cv.removeEventListener('pointerenter', enter);
      cv.removeEventListener('pointerleave', leave);
    };
  }, [code]);

  return (
    <canvas
      ref={ref}
      width={96}
      height={96}
      role="img"
      aria-label={SCENE_LABEL[code] ?? `Ilustrasi ${code}`}
      className="w-full h-full select-none"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};
