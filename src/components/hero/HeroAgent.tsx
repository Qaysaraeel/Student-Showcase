// Pixel student agent that strolls along the top of the hero headline, jumps and greets visitors.
import React, { useEffect, useRef, useState } from 'react';
import { PixelAgent } from '../agent/pixel/PixelAgent';
import { GW, type AgentAvatar, type AgentPose } from '../agent/pixel/engine';

const AVATAR: AgentAvatar = { gender: 'f', hair: 'ponytail', tone: 0, outfit: 'batik', name: 'Sasa' };
const SPEED = 42; // px per second
const H = 128; // rendered height; the grid's top half is jump headroom, so the body fills the lower half
const W = Math.round((GW / 82) * H);

export const HeroAgent: React.FC<{ approvedCount: number }> = ({ approvedCount }) => {
  const lane = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLButtonElement>(null);
  const [pose, setPose] = useState<AgentPose>('idle');
  const [flip, setFlip] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const greet = useRef<() => void>(() => {});

  useEffect(() => {
    const el = lane.current, me = body.current;
    if (!el || !me) return;
    const lines = [
      'Halo, selamat datang!',
      'Ayo unggah karyamu!',
      approvedCount > 0 ? `${approvedCount} proyek sudah terverifikasi` : 'Karya terbaik siswa ada di sini',
      'Cek Digital Talent Program, yuk!'
    ];
    let x = 0, target = 0, until = 0, mode: AgentPose = 'idle', raf = 0, last = performance.now(), line = 0;
    const place = () => (me.style.transform = `translateX(${Math.round(x)}px)`);
    const maxX = () => Math.max(0, el.clientWidth - W);
    const set = (m: AgentPose, secs: number, say?: string) => {
      mode = m; until = performance.now() + secs * 1000;
      setPose(m);
      setBubble(say ?? null);
    };
    greet.current = () => { set('jump', 1.1); setTimeout(() => set('wave', 2.2, `Hai! Aku ${AVATAR.name}`), 1100); };
    place();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const next = () => {
      const r = Math.random();
      if (r < 0.5) { target = Math.random() * maxX(); setFlip(target < x); set('walk', 99); }
      else if (r < 0.7) set('jump', 1.1);
      else if (r < 0.9) set('wave', 2.4, lines[line++ % lines.length]);
      else set('idle', 1.6);
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (mode === 'walk') {
        const dir = Math.sign(target - x);
        x += dir * SPEED * dt;
        if (dir === 0 || Math.sign(target - x) !== dir) { x = target; set('idle', 0.8 + Math.random()); }
        place();
      } else if (now > until) next();
      raf = requestAnimationFrame(tick);
    };
    set('wave', 2.4, lines[line++]);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [approvedCount]);

  return (
    <div ref={lane} className="absolute left-0 right-0 pointer-events-none hidden sm:block" style={{ height: H, bottom: "calc(100% - 10px)" }}>
      <button
        ref={body}
        type="button"
        onClick={() => greet.current()}
        aria-label={`Sapa ${AVATAR.name}, agen pixel`}
        className="absolute bottom-0 left-0 pointer-events-auto cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900 rounded-sm"
      >
        {bubble && (
          <span className="absolute left-1/2 bottom-[64%] -translate-x-1/2 mb-1 whitespace-nowrap rounded-xl bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white">
            {bubble}
          </span>
        )}
        <PixelAgent avatar={AVATAR} pose={pose} scale={2} flip={flip} className="block" style={{ width: W, height: H }} />
      </button>
    </div>
  );
};
