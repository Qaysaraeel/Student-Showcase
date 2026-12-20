// Pixel birds that fly across the school banner; place inside a `relative overflow-hidden` box.
import React from 'react';

const Bird: React.FC<{ x: number; y: number; delay: number }> = ({ x, y, delay }) => (
  <svg x={x} y={y} width="6" height="3" viewBox="0 0 6 3" overflow="visible">
    <g className="school-bird" style={{ animationDelay: `${delay}s` }}>
      <rect x="0" y="0" width="2" height="1" fill="#3a3f48" />
      <rect x="2" y="1" width="2" height="1" fill="#3a3f48" />
      <rect x="4" y="0" width="2" height="1" fill="#3a3f48" />
    </g>
  </svg>
);

// [top %, width vw, duration s, delay s] per flock
const FLOCKS = [
  [8, 4, 24, -6],
  [16, 2.6, 34, -22]
] as const;

export const SchoolBirds: React.FC = () => (
  <div className="absolute inset-0 pointer-events-none" aria-hidden>
    {FLOCKS.map(([top, w, dur, delay], i) => (
      <svg key={i} className="school-birds" style={{ top: `${top}%`, width: `${w}vw`, animationDuration: `${dur}s`, animationDelay: `${delay}s` }} viewBox="0 0 30 14" overflow="visible">
        <Bird x={0} y={4} delay={0} />
        <Bird x={9} y={0} delay={0.15} />
        <Bird x={18} y={6} delay={0.3} />
        <Bird x={24} y={2} delay={0.1} />
      </svg>
    ))}
  </div>
);
