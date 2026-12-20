// "Dari ide kecil untuk perubahan besar." Animated red panel whose pixels break off its edges and drift out;
// grid cells light up under the cursor.
import React from 'react';
import { GridHover } from './GridHover';

// pixels breaking off the banner edge and drifting outward:
// [left %, top %, size px, colour, drift x px, drift y px, delay s]
const ESCAPE: [number, number, number, string, number, number, number][] = [
  [7, 0, 18, '#e52535', -10, -34, 0], [10, 0, 14, '#fda29b', 6, -24, 1.1], [5, 6, 16, '#fff', -26, -14, 2.2],
  [94, 0, 16, '#fda29b', 8, -30, 0.6], [97, 8, 18, '#1b1d24', 24, -12, 1.7],
  [99, 62, 14, '#e52535', 28, 6, 2.6], [96, 100, 16, '#fda29b', 10, 26, 0.3],
  [1, 70, 14, '#1b1d24', -26, 4, 1.4], [3, 100, 16, '#e52535', -14, 28, 2.9],
  [50, 100, 12, '#fda29b', 0, 24, 2], [40, 0, 12, '#e52535', -4, -26, 3.3]
];
// blinking pixel clusters: [left %, top %, [dx, dy, colour][]]
const CLUSTERS: [number, number, [number, number, string][]][] = [
  [6, 12, [[0, 0, '#fff'], [1, 1, '#1b1d24']]],
  [20, 26, [[0, 0, '#fff'], [1, 1, '#1b1d24']]],
  [82, 44, [[1, 0, '#1b1d24'], [0, 1, '#fff'], [1, 2, '#fda29b']]],
  [92, 16, [[0, 0, '#fda29b']]]
];

export const QuoteBanner: React.FC = () => (
  <div className="relative">
  {ESCAPE.map(([l, t, s, c, dx, dy, d], i) => (
    <span key={i} aria-hidden className="quote-escape absolute z-10" style={{ left: `${l}%`, top: `${t}%`, width: s, height: s, marginLeft: -s / 2, marginTop: -s / 2, background: c, '--dx': `${dx}px`, '--dy': `${dy}px`, animationDelay: `${d}s` } as React.CSSProperties} />
  ))}
  <figure className="hero-panel relative overflow-hidden rounded-panel px-6 py-14 sm:py-20 text-center">
    <div className="hero-grid absolute inset-0" aria-hidden />
    <GridHover cell={40} />
    {[8, 30, 55, 76, 90].map((l, i) => (
      <span key={l} aria-hidden className="hero-rise absolute bottom-0" style={{ left: `${l}%`, width: 10 + (i % 3) * 4, height: 10 + (i % 3) * 4, background: i % 2 ? 'rgba(27,29,36,0.3)' : 'rgba(255,255,255,0.35)', animationDelay: `${i * 1.3}s` }} />
    ))}
    {CLUSTERS.map(([l, t, px], i) => (
      <span key={i} aria-hidden className="hero-blink absolute" style={{ left: `${l}%`, top: `${t}%`, animationDelay: `${i * 0.7}s` }}>
        {px.map(([dx, dy, c], j) => <span key={j} className="absolute w-4 h-4 sm:w-5 sm:h-5" style={{ left: `${dx * 1.25}rem`, top: `${dy * 1.25}rem`, background: c }} />)}
      </span>
    ))}
    <div className="hero-shine absolute inset-0 pointer-events-none" aria-hidden />
    <blockquote className="relative text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-white">
      “Dari ide <span className="quote-small inline-block">kecil</span>
      <br />
      untuk perubahan <span className="quote-big inline-block">besar.</span>”
    </blockquote>
  </figure>
  </div>
);
