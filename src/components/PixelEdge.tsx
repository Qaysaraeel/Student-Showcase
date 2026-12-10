import React from 'react';

// Telkom stepped-pixel divider, drawn in code instead of the old PNG strips.
// Each digit is one column's height in blocks (0–3); the strip tiles horizontally and scales with
// the element's height, so blocks stay square. Keep heights a multiple of 3px so blocks land on whole pixels. Colour comes from the text colour (default brand).
const HEIGHTS = '010210012101202100110220102101021001210120210110';
const ROWS = 3;

// One path (not one rect per column) so adjacent blocks never show hairline seams when scaled.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${HEIGHTS.length} ${ROWS}" shape-rendering="crispEdges"><path d="${[...HEIGHTS]
  .map((h, x) => (+h ? `M${x} ${ROWS - +h}h1v${h}h-1z` : ''))
  .join('')}"/></svg>`;
// The second layer is a solid 3px strip at the base, overlapped 2px into the adjoining section so
// no hairline gap shows between the blocks and the red section.
const MASK = `url("data:image/svg+xml,${encodeURIComponent(svg)}") left bottom / auto 100% repeat-x, linear-gradient(#000 0 0) left bottom / 100% 3px no-repeat`;

interface PixelEdgeProps {
  className?: string; // height and colour, e.g. "h-12 text-brand"
  flip?: boolean; // hang down from a section above instead of standing on one below
}

export const PixelEdge: React.FC<PixelEdgeProps> = ({ className = 'h-12 sm:h-[60px] lg:h-[72px]', flip }) => (
  <div
    aria-hidden="true"
    className={`relative z-10 w-full bg-current ${/(^|\s)text-/.test(className) ? '' : 'text-brand'} ${flip ? '-mt-[2px]' : '-mb-[2px]'} ${className}`}
    style={{ mask: MASK, WebkitMask: MASK, transform: flip ? 'scaleY(-1)' : undefined }}
  />
);
