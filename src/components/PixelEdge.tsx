import React from 'react';

// Telkom stepped-pixel divider, drawn in code instead of the old PNG strips.
// Each digit is one column's height in blocks (0–3); the strip tiles horizontally and scales with
// the element's height, so blocks stay square. Keep heights a multiple of 3px so blocks land on whole pixels. Colour comes from the text colour (default brand).
// On top of the base silhouette: coloured block caps that swap between two sets, columns that pop
// up one block, a shine that sweeps across, and loose pixels floating above the edge.
const HEIGHTS = '010210012101202100110220102101021001210120210110';
const ROWS = 3;
const N = HEIGHTS.length;
const H = [...HEIGHTS].map(Number);

// One path (not one rect per column) so adjacent blocks never show hairline seams when scaled.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${ROWS}" shape-rendering="crispEdges"><path d="${H
  .map((h, x) => (h ? `M${x} ${ROWS - h}h1v${h}h-1z` : ''))
  .join('')}"/></svg>`;
const url = (s: string) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
// The second layer is a solid 3px strip at the base, overlapped 2px into the adjoining section so
// no hairline gap shows between the blocks and the red section.
const MASK = `${url(svg)} left bottom / auto 100% repeat-x, linear-gradient(#000 0 0) left bottom / 100% 3px no-repeat`;

// Deterministic "random" so every render draws the same pattern.
const r01 = (i: number, seed: number) => Math.abs((Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) % 1);
type Cell = [number, number, string];
const cells = (rows: number, list: Cell[]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${rows}" shape-rendering="crispEdges">${list
    .map(([x, y, c]) => `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`)
    .join('')}</svg>`;
const CAP_COLORS = ['#a8141f', '#a8141f', '#ff6b70', '#fda29b', '#1b1d24', '#facc15'];
const caps = (seed: number): Cell[] =>
  H.flatMap((h, x) => (h && r01(x, seed) < 0.4 ? [[x, ROWS - h, CAP_COLORS[Math.floor(r01(x, seed + 1) * CAP_COLORS.length)]] as Cell] : []));
// A column grows one block; used as a mask so it takes the edge's own colour.
const rise = (seed: number): Cell[] => H.flatMap((h, x) => (h < ROWS && r01(x, seed) < 0.16 ? [[x, ROWS - h - 1, '#000'] as Cell] : []));
// Loose pixels in the two rows above the edge (5-row canvas, same block size).
const BIT_COLORS = ['#fda29b', '#facc15', '#1b1d24', '#e52535'];
const BITS: Cell[] = H.flatMap((h, x) => (r01(x, 9) < 0.13 ? [[x, Math.floor(r01(x, 10) * 2), BIT_COLORS[Math.floor(r01(x, 11) * 4)]] as Cell] : []));

const layer = (s: string) => `${url(s)} left bottom / auto 100% repeat-x`;
const CAPS_A = layer(cells(ROWS, caps(1)));
const CAPS_B = layer(cells(ROWS, caps(5)));
const RISE_A = layer(cells(ROWS, rise(3)));
const RISE_B = layer(cells(ROWS, rise(7)));
const BITS_BG = layer(cells(5, BITS));

interface PixelEdgeProps {
  className?: string; // height and colour, e.g. "h-12 text-brand"
  flip?: boolean; // hang down from a section above instead of standing on one below
}

export const PixelEdge: React.FC<PixelEdgeProps> = ({ className = 'h-12 sm:h-[60px] lg:h-[72px]', flip }) => (
  <div
    aria-hidden="true"
    className={`relative z-10 w-full ${/(^|\s)text-/.test(className) ? '' : 'text-brand'} ${flip ? '-mt-[2px]' : '-mb-[2px]'} ${className}`}
    style={{ transform: flip ? 'scaleY(-1)' : undefined }}
  >
    <div className="px-edge-bits absolute left-0 right-0 bottom-0 pointer-events-none" style={{ height: `${500 / 3}%`, background: BITS_BG }} />
    <div className="px-edge-a absolute inset-0 bg-current" style={{ mask: RISE_A, WebkitMask: RISE_A }} />
    <div className="px-edge-b absolute inset-0 bg-current" style={{ mask: RISE_B, WebkitMask: RISE_B }} />
    <div className="px-edge-shine absolute inset-0 bg-current" style={{ mask: MASK, WebkitMask: MASK }} />
    <div className="px-edge-a absolute inset-0" style={{ background: CAPS_A }} />
    <div className="px-edge-b absolute inset-0" style={{ background: CAPS_B }} />
  </div>
);
