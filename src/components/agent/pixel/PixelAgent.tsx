import React, { useEffect, useRef } from 'react';
import { compose, paletteFor, pose as poseAt, type AgentAvatar, type AgentPose } from './engine';

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Decorative pixel agent drawn on a canvas; animates while mounted unless reduced motion is on. */
export const PixelAgent: React.FC<{ avatar: AgentAvatar; pose: AgentPose; scale?: number; flip?: boolean; className?: string; style?: React.CSSProperties }> = ({
  avatar,
  pose,
  scale = 3,
  flip,
  className,
  style
}) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const pal = paletteFor(avatar.tone, avatar.outfit);
    const reduced = reducedMotion();
    const t0 = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      const g = compose(avatar, poseAt(pose, (now - t0) / 1000, { reduced }));
      canvas.width = g.width * scale;
      canvas.height = g.height * scale;
      g.cells.forEach((c, i) => {
        if (!c) return;
        ctx.fillStyle = pal[c];
        ctx.fillRect((i % g.width) * scale, Math.floor(i / g.width) * scale, scale, scale);
      });
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [avatar.gender, avatar.hair, avatar.tone, avatar.outfit, pose, scale]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={className}
      style={{ imageRendering: 'pixelated', transform: flip ? 'scaleX(-1)' : undefined, ...style }}
    />
  );
};
