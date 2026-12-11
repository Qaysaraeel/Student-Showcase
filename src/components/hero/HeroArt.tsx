// Hero: the student cut-out builds in from pixels over a code-drawn red panel with drifting pixels,
// floating pixel cards and a light cursor parallax.
import React, { useEffect, useRef, useState } from 'react';

const K = '#1b1d24';

type Grid = (string | null)[][];
const grid = (w: number, h: number): Grid => Array.from({ length: h }, () => Array<string | null>(w).fill(null));
const fill = (g: Grid, x: number, y: number, w: number, h: number, c: string) => {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && i >= 0 && i < g[j].length) g[j][i] = c;
};
const card = (w: number, h: number, bg: string) => { // ink-outlined rectangle
  const g = grid(w, h); fill(g, 0, 0, w, h, K); fill(g, 1, 1, w - 2, h - 2, bg); return g;
};

function codeCard() {
  const g = card(22, 16, '#1d2330');
  fill(g, 1, 1, 20, 3, '#2b3344');
  fill(g, 2, 2, 1, 1, '#e52535'); fill(g, 4, 2, 1, 1, '#facc15'); fill(g, 6, 2, 1, 1, '#22c55e');
  fill(g, 3, 6, 4, 1, '#a78bfa'); fill(g, 8, 6, 6, 1, '#3b82f6');
  fill(g, 5, 9, 3, 1, '#a78bfa'); fill(g, 9, 9, 8, 1, '#facc15');
  fill(g, 5, 12, 5, 1, '#22c55e'); fill(g, 11, 12, 1, 2, '#ffffff');
  return g;
}
function heartBubble() {
  const g = card(17, 14, '#ffffff');
  fill(g, 3, 13, 3, 1, K); fill(g, 3, 13, 1, 3, K); fill(g, 4, 13, 1, 1, '#ffffff'); fill(g, 4, 14, 1, 1, K);
  const H = ['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'];
  H.forEach((row, j) => [...row].forEach((ch, i) => ch === 'R' && fill(g, 5 + i, 3 + j, 1, 1, '#e52535')));
  fill(g, 6, 4, 1, 1, '#ff9ea2');
  return g;
}
function trophy() {
  const g = grid(16, 18);
  const cup = (c: string, o: number) => { fill(g, 3 - o, 1 - o, 10 + o * 2, 1 + o, c); fill(g, 3 - o, 1, 10 + o * 2, 7 + o, c); fill(g, 5 - o, 8, 6 + o * 2, 2 + o, c); };
  cup(K, 1); cup('#facc15', 0);
  fill(g, 0, 2, 3, 1, K); fill(g, 0, 2, 1, 4, K); fill(g, 0, 5, 3, 1, K); fill(g, 13, 2, 3, 1, K); fill(g, 15, 2, 1, 4, K); fill(g, 13, 5, 3, 1, K);
  fill(g, 9, 2, 3, 6, '#d69e0b'); fill(g, 4, 2, 1, 4, '#fff3a3');
  fill(g, 7, 10, 2, 3, K); fill(g, 4, 13, 8, 4, K); fill(g, 5, 14, 6, 2, '#e52535');
  fill(g, 7, 3, 2, 1, '#ffffff'); fill(g, 6, 4, 4, 1, '#ffffff'); fill(g, 7, 5, 2, 1, '#ffffff');
  return g;
}
function checkBadge() {
  const g = grid(15, 15), c = 7;
  for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) {
    const d = Math.hypot(x - c, y - c);
    if (d <= 7.2) g[y][x] = d > 6.2 ? K : y > 8 && d > 4 ? '#15803d' : '#22c55e';
  }
  [[3, 7], [4, 8], [5, 9], [6, 10], [7, 9], [8, 8], [9, 7], [10, 6], [11, 5]].forEach(([x, y]) => fill(g, x, y, 1, 2, '#ffffff'));
  return g;
}
function sparkle() {
  const g = grid(7, 7);
  fill(g, 3, 0, 1, 7, '#facc15'); fill(g, 0, 3, 7, 1, '#facc15'); fill(g, 2, 2, 3, 3, '#facc15'); fill(g, 3, 3, 1, 1, '#ffffff');
  return g;
}

function medal() {
  const g = grid(14, 20);
  fill(g, 2, 0, 3, 8, '#e52535'); fill(g, 9, 0, 3, 8, '#ffffff'); fill(g, 5, 3, 4, 5, K); fill(g, 2, 0, 1, 8, K); fill(g, 11, 0, 1, 8, K);
  const c = 7, cy = 13;
  for (let y = 6; y < 20; y++) for (let x = 0; x < 14; x++) {
    const d = Math.hypot(x - c + 0.5, y - cy);
    if (d <= 6.2) g[y][x] = d > 5.2 ? K : x + y > 21 ? '#d69e0b' : '#facc15';
  }
  fill(g, 6, 10, 2, 6, '#ffffff'); fill(g, 5, 11, 1, 1, '#ffffff'); fill(g, 5, 15, 4, 1, '#ffffff');
  return g;
}
function star() {
  const g = grid(11, 11);
  const S = ['.....K.....', '....KYK....', '....KYK....', 'KKKKYYYKKKK', 'KYYYYYYYYYK', '.KYYYWYYYK.', '..KYYYYYK..', '..KYYKYYK..', '.KYYK.KYYK.', '.KYK...KYK.', '.KK.....KK.'];
  S.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') g[j][i] = ch === 'K' ? K : ch === 'W' ? '#ffffff' : '#facc15'; }));
  return g;
}

const Sprite: React.FC<{ make: () => Grid; scale: number }> = ({ make, scale }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [size] = useState(() => { const g = make(); return { g, w: g[0].length, h: g.length }; });
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    size.g.forEach((row, y) => row.forEach((c, x) => { if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); } }));
  }, [size]);
  return <canvas ref={ref} width={size.w} height={size.h} aria-hidden style={{ width: size.w * scale, height: size.h * scale, imageRendering: 'pixelated' }} />;
};

// [make, left %, top %, scale px, parallax depth, bob delay s]
const CARDS: [() => Grid, number, number, number, number, number][] = [
  [codeCard, 4, 6, 4, 18, 0],
  [trophy, 84, 4, 4, 24, 0.8],
  [heartBubble, -2, 52, 4, 14, 1.6],
  [checkBadge, 88, 58, 4, 20, 0.4],
  [sparkle, 26, 2, 3, 30, 1.2],
  [sparkle, 76, 36, 3, 26, 2.1]
];
// pixels rising inside the panel: [left %, size px, color, duration s, delay s]
const RISERS: [number, number, string, number, number][] = [
  [6, 14, 'rgba(255,255,255,0.35)', 7, 0], [14, 10, 'rgba(27,29,36,0.3)', 9, 2.5], [24, 12, 'rgba(253,162,155,0.7)', 6, 4],
  [72, 16, 'rgba(255,255,255,0.3)', 8, 1], [82, 10, 'rgba(253,162,155,0.7)', 6.5, 3.2], [91, 12, 'rgba(27,29,36,0.3)', 9, 5]
];
// blinking loose pixels around the red panel: [left %, top %, size %, color, delay s]
const BLINKS: [number, number, number, string, number][] = [
  [1, 30, 2.4, '#e52535', 0], [93, 22, 2, '#1b1d24', 0.7], [6, 84, 2.2, '#fda29b', 1.3], [95, 74, 2.4, '#e52535', 1.9], [70, 2, 1.8, '#fda29b', 2.4]
];

export type Card = [() => Grid, number, number, number, number, number];
// Prestasi hero: awards instead of work.
// DTP hero: just two icons beside the character.
export const DTP_CARDS: Card[] = [
  [checkBadge, 88, 62, 4, 20, 0.4],
  [star, 2, 66, 4, 14, 1.6]
];
export const PRESTASI_CARDS: Card[] = [
  [medal, 2, 8, 4, 18, 0],
  [trophy, 86, 2, 4, 24, 0.8],
  [star, 0, 56, 4, 14, 1.6],
  [checkBadge, 90, 62, 4, 20, 0.4],
  [sparkle, 30, 0, 3, 30, 1.2],
  [sparkle, 70, 10, 3, 26, 2.1]
];

interface HeroArtProps {
  src?: string;
  alt?: string;
  ratio?: [number, number]; // cut-out pixel size
  height?: number; // cut-out height as % of the art box
  cards?: Card[];
  children?: React.ReactNode; // extra decor above the cut-out
}

export const HeroArt: React.FC<HeroArtProps> = ({
  src = '/assets/hero-siswi.webp',
  alt = 'Siswi SMK Telkom Sidoarjo berkarya, membawa tablet dan mengepalkan tangan',
  ratio = [988, 1484],
  height = 100,
  cards = CARDS,
  children
}) => {
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const veil = useRef<HTMLCanvasElement>(null);
  const [built, setBuilt] = useState(false);

  // One-time pixel build: the illustration resolves from coarse blocks to full detail.
  useEffect(() => {
    const el = img.current, cv = veil.current;
    if (!el || !cv) return;
    setBuilt(false);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setBuilt(true); return; }
    let timer = 0, cancelled = false;
    const run = () => {
      const ctx = cv.getContext('2d'), tiny = document.createElement('canvas'), tctx = tiny.getContext('2d');
      if (!ctx || !tctx || !el.naturalWidth) { setBuilt(true); return; }
      cv.width = Math.round(el.naturalWidth / 3); cv.height = Math.round(el.naturalHeight / 3);
      const steps = [8, 14, 24, 40, 70, 120];
      let i = 0;
      const step = () => {
        if (cancelled) return;
        if (i >= steps.length) { setBuilt(true); return; }
        const w = steps[i++], h = Math.max(1, Math.round((w * el.naturalHeight) / el.naturalWidth));
        tiny.width = w; tiny.height = h;
        tctx.drawImage(el, 0, 0, w, h);
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tiny, 0, 0, cv.width, cv.height);
        timer = window.setTimeout(step, 85);
      };
      step();
    };
    if (el.complete) run(); else el.addEventListener('load', run, { once: true });
    return () => { cancelled = true; clearTimeout(timer); el.removeEventListener('load', run); };
  }, [src]);

  // Cursor parallax: each card shifts by its own depth.
  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', String(Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))));
        el.style.setProperty('--my', String(Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))));
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener('pointermove', move); };
  }, []);

  const depth = (d: number): React.CSSProperties => ({ transform: `translate(calc(var(--mx, 0) * ${d}px), calc(var(--my, 0) * ${d}px))`, transition: 'transform 0.25s ease-out' });

  return (
    <div ref={box} className="relative w-full max-w-xl lg:max-w-2xl" style={{ aspectRatio: '1644 / 1472' }}>
      {/* panel and student share one layer so her feet always stay on the panel's bottom edge */}
      <div className="absolute inset-0" style={depth(5)}>
        <div className="hero-panel absolute left-[2%] right-[2%] top-[30%] bottom-0 rounded-[20px] overflow-hidden">
          <div className="hero-grid absolute inset-0" />
          {RISERS.map(([l, s, c, d, delay], i) => (
            <span key={i} className="hero-rise absolute bottom-0" style={{ left: `${l}%`, width: s, height: s, background: c, animationDuration: `${d}s`, animationDelay: `${delay}s` }} />
          ))}
          <div className="hero-shine absolute inset-0" />
        </div>
        <div className="absolute bottom-0 left-[48%] -translate-x-1/2" style={{ height: `${height}%`, aspectRatio: `${ratio[0]} / ${ratio[1]}` }}>
          <div className="hero-breathe relative h-full">
            <img ref={img} src={src} alt={alt} className="h-full w-auto select-none" style={{ opacity: built ? 1 : 0 }} />
            <canvas ref={veil} aria-hidden className="absolute inset-0 w-full h-full" style={{ imageRendering: 'pixelated', display: built ? 'none' : undefined }} />
          </div>
        </div>
      </div>
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        {BLINKS.map(([l, t, s, c, d], i) => (
          <span key={i} className="absolute hero-blink" style={{ left: `${l}%`, top: `${t}%`, width: `${s}%`, aspectRatio: '1', background: c, animationDelay: `${d}s` }} />
        ))}
        {cards.map(([make, l, t, s, d, delay], i) => (
          <div key={i} className="absolute" style={{ left: `${l}%`, top: `${t}%`, ...depth(d) }}>
            <div className={built ? 'hero-pop' : 'opacity-0'} style={{ animationDelay: `${0.1 + i * 0.12}s` }}>
              <div className="hero-bob drop-shadow-md" style={{ animationDelay: `${delay}s` }}>
                <Sprite make={make} scale={s} />
              </div>
            </div>
          </div>
        ))}
        {built && children}
      </div>
    </div>
  );
};
