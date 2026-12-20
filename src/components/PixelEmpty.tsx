// Empty state in the site's pixel style: an animated pixel sprite (a monitor typing code, or a trophy
// catching a shine) with loose blinking pixels around it and optional actions below. No card around it.
import React from 'react';

const Monitor = () => (
  <svg viewBox="0 0 32 28" className="w-28 h-auto" shapeRendering="crispEdges" aria-hidden>
    <rect x="1" y="1" width="30" height="20" fill="#1b1d24" />
    <rect x="3" y="3" width="26" height="16" fill="#1d2330" />
    <rect x="3" y="3" width="26" height="3" fill="#2b3344" />
    <rect x="4" y="4" width="1" height="1" fill="#e52535" /><rect x="6" y="4" width="1" height="1" fill="#facc15" /><rect x="8" y="4" width="1" height="1" fill="#22c55e" />
    <rect className="px-type" style={{ animationDelay: '0s' }} x="5" y="8" width="9" height="1" fill="#a78bfa" />
    <rect className="px-type" style={{ animationDelay: '0.5s' }} x="7" y="11" width="12" height="1" fill="#3b82f6" />
    <rect className="px-type" style={{ animationDelay: '1s' }} x="7" y="14" width="7" height="1" fill="#facc15" />
    <rect className="px-caret" x="15" y="14" width="1" height="2" fill="#fff" />
    <rect x="13" y="21" width="6" height="3" fill="#1b1d24" />
    <rect x="8" y="24" width="16" height="3" fill="#1b1d24" />
    <rect x="9" y="25" width="14" height="1" fill="#475467" />
  </svg>
);

const Trophy = () => (
  <svg viewBox="0 0 24 26" className="w-24 h-auto" shapeRendering="crispEdges" aria-hidden>
    <rect x="4" y="1" width="16" height="11" fill="#1b1d24" /><rect x="7" y="12" width="10" height="3" fill="#1b1d24" />
    <rect x="5" y="2" width="14" height="9" fill="#facc15" /><rect x="8" y="11" width="8" height="3" fill="#facc15" />
    <rect x="15" y="2" width="4" height="9" fill="#d69e0b" /><rect x="6" y="3" width="1" height="5" fill="#fff3a3" />
    <rect x="0" y="3" width="4" height="1" fill="#1b1d24" /><rect x="0" y="3" width="1" height="5" fill="#1b1d24" /><rect x="0" y="7" width="4" height="1" fill="#1b1d24" />
    <rect x="20" y="3" width="4" height="1" fill="#1b1d24" /><rect x="23" y="3" width="1" height="5" fill="#1b1d24" /><rect x="20" y="7" width="4" height="1" fill="#1b1d24" />
    <rect x="10" y="15" width="4" height="4" fill="#1b1d24" />
    <rect x="5" y="19" width="14" height="6" fill="#1b1d24" /><rect x="7" y="21" width="10" height="2" fill="#e52535" />
    <rect className="px-shine-bar" x="5" y="2" width="2" height="9" fill="#fff" />
  </svg>
);

interface PixelEmptyProps {
  kind: 'project' | 'prestasi';
  title: string;
  text: string;
  badge?: string;
  children?: React.ReactNode;
}

export const PixelEmpty: React.FC<PixelEmptyProps> = ({ kind, title, text, badge = 'Sedang dikerjakan', children }) => (
  <div className="relative px-6 py-12 sm:py-16 text-center">
    {([[8, 20, '#e52535', 0], [88, 16, '#fda29b', 0.8], [14, 74, '#1b1d24', 1.6], [84, 70, '#facc15', 2.2]] as const).map(([l, t, c, d]) => (
      <span key={l} aria-hidden className="hero-blink absolute w-3 h-3" style={{ left: `${l}%`, top: `${t}%`, background: c, animationDelay: `${d}s` }} />
    ))}
    <div className="relative flex flex-col items-center">
      <div className="hero-bob">{kind === 'project' ? <Monitor /> : <Trophy />}</div>
      {kind === 'project' && badge && (
        <span className="mt-4 inline-flex items-center gap-2 px-2.5 py-1 bg-zinc-900 text-white font-mono text-[11px] font-bold uppercase tracking-wider">
          <span className="w-2 h-2 bg-[#22c55e] hero-blink" aria-hidden /> {badge}
        </span>
      )}
      <h3 className="mt-4 text-lg font-bold text-zinc-900">{title}</h3>
      <p className="mt-1 text-sm text-zinc-500 max-w-md">{text}</p>
      {children && <div className="mt-5 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  </div>
);
