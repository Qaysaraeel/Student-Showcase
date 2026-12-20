// Code-drawn pixel student agent (ported from design/spike/agent-avatar). Pure: no DOM.
// Each body part is drawn into its own grid, outlined, then composited, like hand-made sprites.

export type AgentGender = 'm' | 'f';
export type AgentHair = 'neat' | 'spiky' | 'ponytail' | 'hijab';
export type AgentOutfit = 'blazer' | 'pramuka' | 'rompi' | 'batik';
export interface AgentAvatar { gender: AgentGender; hair: AgentHair; tone: 0 | 1 | 2; outfit: AgentOutfit; name: string }
export type AgentPose = 'idle' | 'walk' | 'jump' | 'think' | 'wave' | 'point';
type ArmPose = 'down' | 'wave' | 'point';
export interface PoseFrame {
  hy: number; by: number; liftL: number; liftR: number; armL: ArmPose; armR: ArmPose;
  swingL: number; swingR: number; eyes: 'open' | 'up' | 'closed' | 'happy'; blink: boolean; waveX: number; shadow: number; lift: number;
}

export const HAIRS: Record<AgentGender, { id: AgentHair; label: string }[]> = {
  m: [{ id: 'neat', label: 'Rapi' }, { id: 'spiky', label: 'Jabrik' }],
  f: [{ id: 'ponytail', label: 'Kuncir' }, { id: 'hijab', label: 'Hijab' }]
};
export const TONE_SWATCHES = ['#f7d3b2', '#e2b48a', '#b97d55'] as const;
export const OUTFITS: { id: AgentOutfit; label: string }[] = [
  { id: 'blazer', label: 'Blazer' },
  { id: 'pramuka', label: 'Pramuka' },
  { id: 'rompi', label: 'Rompi' },
  { id: 'batik', label: 'Batik' }
];
export const DEFAULT_AVATAR: AgentAvatar = { gender: 'm', hair: 'neat', tone: 0, outfit: 'blazer', name: 'Asisten' };

export function normalizeAvatar(x: unknown): AgentAvatar {
  const a = (x && typeof x === 'object' ? x : {}) as Partial<AgentAvatar>;
  const gender: AgentGender = a.gender === 'f' ? 'f' : a.gender === 'm' ? 'm' : DEFAULT_AVATAR.gender;
  const hair = HAIRS[gender].some((h) => h.id === a.hair) ? (a.hair as AgentHair) : HAIRS[gender][0].id;
  const tone = a.tone === 1 || a.tone === 2 ? a.tone : 0;
  const name = typeof a.name === 'string' && a.name.trim() ? a.name.trim().slice(0, 20) : DEFAULT_AVATAR.name;
  const outfit = OUTFITS.some((o) => o.id === a.outfit) ? (a.outfit as AgentOutfit) : 'blazer';
  return { gender, hair, tone, outfit, name };
}

export const GW = 44, GH = 82;
const OX = 3, OY = 16; // logical body is 38 wide, centred on x = 18.5

const TONES = [
  { S: '#f7d3b2', s: '#e8b28c' },
  { S: '#e2b48a', s: '#c9966c' },
  { S: '#b97d55', s: '#9a6442' }
];
const BASE: Record<string, string> = {
  K: '#1c1517', B: '#f2a097', E: '#141414', M: '#7a3030',
  H: '#25252b', h: '#3a3a44', l: '#62626e',
  R: '#c3262d', r: '#8d171d', q: '#dd4a50',
  W: '#f7f5f5', w: '#d7d2d9', T: '#1d1d22', G: '#e6a650', g: '#b9772f',
  N: '#232327', n: '#4a4a52', C: '#efe4cd', A: '#c9c5cd', Z: '#d1323a', z: '#931b22',
  O: '#c9a06a', o: '#9c7546', Q: '#ddbb88', U: '#6f93c8', u: '#4d6fa3'
};
// Bottom garment (P main, p fold) per outfit.
const BOTTOMS: Record<AgentOutfit, { P: string; p: string }> = {
  blazer: { P: '#f7f5f5', p: '#d7d2d9' },
  pramuka: { P: '#4a3426', p: '#33231a' },
  rompi: { P: '#9db4d8', p: '#7b94bd' },
  batik: { P: '#2b2b30', p: '#18181c' }
};
export const paletteFor = (tone: number, outfit: AgentOutfit = 'blazer'): Record<string, string> => ({ ...BASE, ...TONES[tone], ...BOTTOMS[outfit] });

type Cell = string | null;
let cur: Cell[] = [], cdx = 0, cdy = 0, flip = false; // drawing state, reset by begin() for every part
const blank = (): Cell[] => new Array(GW * GH).fill(null);
function begin(dx = 0, dy = 0, mirror = false) { cur = blank(); cdx = dx; cdy = dy; flip = mirror; return cur; }
// Body rows below the neck are stretched ~1.35x (rows repeated) for the reference's taller proportions.
const stretch = (y: number) => (y <= 30 ? y : y + Math.floor((y - 30) * 0.35));
function px(x: number, y: number, c: string) {
  if (flip) x = 37 - x;
  x = Math.round(x + cdx + OX); y = Math.round(y);
  if (x < 0 || x >= GW) return;
  for (let Y = stretch(y); Y < stretch(y + 1); Y++) {
    const yy = Y + Math.round(cdy) + OY;
    if (yy >= 0 && yy < GH) cur[yy * GW + x] = c;
  }
}
function rect(x0: number, y0: number, x1: number, y1: number, c: string) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, c); }
function ell(cx: number, cy: number, rx: number, ry: number, c: string, keep?: (x: number, y: number) => boolean) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && (!keep || keep(x, y))) px(x, y, c);
}
// A hair clump: tapers from width w at y0 to a point at y1, leaning by `slant` px per row.
function strand(cx: number, y0: number, y1: number, w: number, slant: number, c: string) {
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / Math.max(1, y1 - y0), half = w * Math.pow(1 - t, 0.8), mid = cx + slant * (y - y0);
    rect(Math.round(mid - half), y, Math.round(mid + half), y, c);
  }
}
const inEll = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
function outline(g: Cell[]) {
  const o = g.slice();
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    if (g[y * GW + x]) continue;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + a, Y = y + b;
      if (X >= 0 && Y >= 0 && X < GW && Y < GH && g[Y * GW + X]) { o[y * GW + x] = 'K'; break; }
    }
  }
  return o;
}

type Sleeve = { m: string; d: string; l: string; cuff: string; cuffD: string; short: boolean };
type Cfg = { hair: AgentHair; bottom: 'pants' | 'skirt'; outfit: AgentOutfit; sleeve: Sleeve };
const SLEEVES: Record<AgentOutfit, Omit<Sleeve, 'short'>> = {
  blazer: { m: 'R', d: 'r', l: 'q', cuff: 'W', cuffD: 'w' },
  pramuka: { m: 'O', d: 'o', l: 'Q', cuff: 'O', cuffD: 'o' },
  rompi: { m: 'W', d: 'w', l: 'W', cuff: 'W', cuffD: 'w' },
  batik: { m: 'X', d: 'X', l: 'X', cuff: 'X', cuffD: 'X' } // X = batik cloth, patterned in compose()
};
// Batik motif, tiled over every X cell by grid position.
const BATIK = ['WWZWWW', 'WZUZWW', 'WWZWWW', 'WWWWNW', 'WWWNUN', 'WWWWNW'];

// ---- body parts (logical coordinates, left side; mirror=true draws the right side) ----
function legs(cfg: Cfg, p: PoseFrame) {
  const parts: Cell[][] = [];
  if (cfg.bottom === 'pants') {
    const g = begin(0, p.by);
    rect(12, 38, 25, 40, 'P'); px(18, 40, 'p'); px(19, 40, 'p'); rect(12, 38, 25, 38, 'p');
    for (const [x0, lift] of [[12, p.liftL], [20, p.liftR]]) {
      rect(x0, 41 - lift, x0 + 5, 45 - lift, 'P');
      rect(x0 === 12 ? 17 : 20, 41 - lift, x0 === 12 ? 17 : 20, 45 - lift, 'p');
      rect(x0, 46 - lift, x0 + 5, 46 - lift, 'K');
      rect(x0, 47 - lift, x0 + 5, 47 - lift, 'P');
    }
    parts.push(g);
  } else {
    const g = begin(0, p.by);
    for (let y = 38; y <= 47; y++) {
      const half = 7 + (y - 38) / 3, L = Math.ceil(18.5 - half), Rt = Math.floor(18.5 + half);
      rect(L, y, Rt, y, 'P');
      px(Rt, y, 'p');
      if (y >= 40) for (const f of [0.25, 0.5, 0.75]) px(Math.round(L + f * (Rt - L)), y, 'p');
    }
    parts.push(g);
  }
  for (const [mirror, lift] of [[false, p.liftL], [true, p.liftR]] as const) {
    const s = begin(0, p.by - lift, mirror);
    rect(12, 48, 17, 48, 'N'); rect(11, 49, 17, 49, 'N'); rect(11, 50, 17, 50, 'C');
    px(13, 48, 'n'); px(14, 48, 'n'); px(12, 49, 'n');
    parts.push(s);
  }
  return parts;
}

function torso(outfit: AgentOutfit, p: PoseFrame) {
  const g = begin(0, p.by);
  if (outfit === 'blazer') {
    rect(11, 26, 26, 26, 'R'); rect(10, 27, 27, 37, 'R');
    rect(26, 28, 27, 36, 'r'); rect(11, 28, 11, 34, 'q'); rect(12, 27, 13, 27, 'q');
    rect(16, 26, 21, 29, 'W'); px(16, 28, 'w'); px(21, 28, 'w');
    rect(18, 27, 19, 31, 'T'); rect(17, 32, 20, 32, 'T'); rect(18, 33, 19, 33, 'T'); px(18, 27, 'n');
    // lapels: dark wedges from the collar down to the top button
    for (const [y, a, b] of [[26, 14, 15], [27, 14, 15], [28, 15, 16], [29, 15, 16], [30, 16, 17], [31, 16, 17], [32, 17, 17]]) {
      rect(a, y, b, y, 'r'); rect(37 - b, y, 37 - a, y, 'r');
    }
    for (const y of [33, 35]) { rect(20, y, 21, y, 'G'); px(21, y, 'g'); }
    rect(22, 28, 24, 30, 'W'); px(23, 29, 'Z'); px(22, 30, 'w'); px(24, 30, 'w'); px(23, 31, 'W');
    for (const x0 of [12, 22]) rect(x0, 34, x0 + 4, 34, 'r');
    rect(10, 37, 27, 37, 'r');
    return g;
  }
  if (outfit === 'pramuka') {
    rect(11, 26, 26, 26, 'O'); rect(10, 27, 27, 36, 'O');
    rect(26, 28, 27, 36, 'o'); rect(11, 28, 11, 34, 'Q');
    rect(17, 26, 20, 26, 'S'); // open neck
    for (const [y, a, b] of [[26, 13, 16], [27, 14, 16], [28, 15, 16]]) { rect(a, y, b, y, 'Q'); rect(37 - b, y, 37 - a, y, 'Q'); }
    // red-white scarf: a striped V hanging from the collar, gold woggle on top
    for (let y = 27; y <= 35; y++) {
      const half = Math.max(0.5, 3 - (y - 27) * 0.35);
      rect(Math.round(18.5 - half), y, Math.round(18.5 + half), y, (y + 1) % 3 ? 'Z' : 'W');
    }
    rect(18, 29, 19, 30, 'G'); px(19, 30, 'g');
    for (const x0 of [12, 22]) { rect(x0, 32, x0 + 3, 32, 'o'); px(x0, 33, 'o'); px(x0 + 3, 33, 'o'); } // pocket flaps
    rect(11, 28, 12, 28, 'Z'); rect(11, 29, 12, 29, 'W'); // flag patch
    rect(10, 37, 27, 37, 'N'); rect(18, 37, 19, 37, 'G');
    return g;
  }
  if (outfit === 'rompi') {
    rect(11, 26, 26, 26, 'R'); rect(10, 27, 27, 36, 'R');
    rect(26, 28, 27, 35, 'r'); rect(11, 28, 11, 34, 'q');
    // V-neck shows the white shirt and blue tie
    for (let y = 26; y <= 31; y++) {
      const half = 3.5 - (y - 26) * 0.7, L = Math.ceil(18.5 - half), Rt = Math.floor(18.5 + half);
      if (Rt >= L) rect(L, y, Rt, y, 'W');
      px(L - 1, y, 'r'); px(Rt + 1, y, 'r');
    }
    rect(15, 26, 16, 26, 'w'); rect(21, 26, 22, 26, 'w');
    rect(18, 27, 19, 30, 'U'); px(18, 27, 'u'); px(19, 30, 'u');
    for (let x = 10; x <= 27; x++) px(x, 36, x % 2 ? 'r' : 'R'); // ribbed hem
    px(23, 29, 'W'); px(22, 30, 'W'); px(24, 30, 'W'); // school crest
    rect(10, 37, 27, 37, 'N'); rect(18, 37, 19, 37, 'A');
    return g;
  }
  // batik
  rect(11, 26, 26, 26, 'X'); rect(10, 27, 27, 36, 'X');
  rect(17, 26, 20, 26, 'S');
  for (const [y, a, b] of [[26, 14, 16], [27, 15, 16]]) { rect(a, y, b, y, 'W'); rect(37 - b, y, 37 - a, y, 'W'); }
  px(15, 27, 'Z'); px(22, 27, 'Z');
  rect(18, 27, 18, 36, 'w'); // placket
  rect(10, 37, 27, 37, 'N'); rect(18, 37, 19, 37, 'G');
  return g;
}

function arm(mirror: boolean, pose: ArmPose, p: PoseFrame, swing: number, sl: Sleeve) {
  const g = begin(0, p.by + (pose === 'down' ? swing : 0), mirror);
  const bare = (c: string) => (sl.short ? 'S' : c); // short sleeves leave the forearm bare
  if (pose === 'down') {
    // slight A-pose like the reference: sleeves angle outward
    for (const [y, x0, x1] of [[27, 8, 10], [28, 7, 10], [29, 7, 10], [30, 6, 9], [31, 6, 9], [32, 5, 8], [33, 5, 8]]) {
      if (sl.short && y >= 31) { rect(x0, y, x1, y, 'S'); px(x1, y, 's'); continue; }
      rect(x0, y, x1, y, sl.m); px(x1, y, sl.d); if (y < 31) px(x0, y, sl.l);
    }
    if (sl.short) for (const x of [6, 7, 8, 9]) px(x, 30, sl.d); // sleeve hem
    rect(4, 34, 7, 34, bare(sl.cuff)); rect(4, 35, 7, 35, bare(sl.cuffD));
    rect(4, 36, 7, 37, 'S'); rect(5, 38, 6, 38, 'S'); px(7, 37, 's');
  } else if (pose === 'wave') {
    const wx = p.waveX;
    rect(8, 27, 10, 27, sl.m); rect(7, 25, 9, 26, sl.m); rect(5 + wx, 20, 8, 24, bare(sl.m)); rect(7, 21, 8, 24, bare(sl.d));
    rect(5 + wx, 18, 8 + wx, 19, bare(sl.cuff)); rect(5 + wx, 19, 8 + wx, 19, bare(sl.cuffD));
    rect(5 + wx, 14, 8 + wx, 17, 'S'); px(4 + wx, 15, 'S'); px(8 + wx, 16, 's');
  } else if (pose === 'point') {
    rect(4, 28, 11, 31, bare(sl.m)); rect(8, 28, 11, 31, sl.m); rect(4, 31, 11, 31, bare(sl.d)); rect(8, 31, 11, 31, sl.d); rect(5, 28, 9, 28, bare(sl.l));
    rect(2, 28, 3, 31, bare(sl.cuff)); rect(2, 31, 3, 31, bare(sl.cuffD));
    rect(-1, 29, 1, 31, 'S'); rect(-4, 29, -2, 29, 'S'); px(0, 31, 's');
  }
  return g;
}

function eyes(p: PoseFrame) {
  for (const x of [13, 22]) {
    if (p.eyes === 'closed' || p.blink) { rect(x, 18, x + 1, 18, 'E'); continue; }
    if (p.eyes === 'happy') { px(x - 1, 18, 'E'); rect(x, 17, x + 1, 17, 'E'); px(x + 2, 18, 'E'); continue; }
    const y = p.eyes === 'up' ? 15 : 16;
    rect(x, y, x + 1, y + 3, 'E');
  }
  rect(10, 20, 12, 21, 'B'); rect(25, 20, 27, 21, 'B');
  px(18, 21, 'M'); if (p.eyes === 'happy') px(19, 21, 'M');
}

function neatHair() {
  // dome + rounded tufts on top, then clumps swooping toward the viewer's left
  ell(18.5, 10.5, 13, 9, 'H', (x, y) => y <= 11 || ((x <= 9 || x >= 28) && y <= 15));
  ell(15, 5, 7, 2.6, 'H'); ell(23, 5.5, 6.5, 2.6, 'H'); ell(29, 9, 3, 3, 'H'); ell(8, 9, 2.5, 3, 'H');
  // bangs stop above the eyes (eyes start at row 16)
  for (const [cx, y1] of [[10, 16], [13, 14], [16, 13], [19, 14], [22, 12], [25, 13], [28, 15]]) strand(cx, 9, y1, 2.4, -0.35, 'H');
  strand(8.5, 10, 17, 2, 0, 'H'); strand(29, 10, 17, 1.8, 0, 'H');
  // mid tone under each tuft, light arcs on top
  for (const [x, y] of [[11, 9], [12, 9], [15, 10], [16, 10], [20, 10], [21, 10], [24, 9], [25, 9], [9, 13], [27, 12]]) px(x, y, 'h');
  for (const [x, y] of [[11, 5], [12, 4], [13, 4], [14, 3], [15, 3], [20, 3], [21, 3], [22, 3], [23, 4], [26, 6], [27, 6], [10, 8], [18, 7], [19, 7], [13, 11], [22, 11]]) px(x, y, 'l');
}

function head(cfg: Cfg, p: PoseFrame) {
  const parts: Cell[][] = [];
  if (cfg.hair === 'ponytail') {
    begin(0, p.hy);
    ell(31, 8, 4, 5, 'H'); ell(32.5, 14, 3.5, 5, 'H'); ell(31.5, 19.5, 2.5, 3, 'H');
    for (const [x, y] of [[31, 6], [32, 7], [33, 12], [33, 13], [32, 18]]) px(x, y, 'l');
    for (const [x, y] of [[30, 9], [31, 15], [33, 16]]) px(x, y, 'h');
    parts.push(cur);
  }
  const g = begin(0, p.hy);
  if (cfg.hair === 'hijab') {
    ell(18.5, 16, 12.5, 12, 'W');
    for (let y = 24; y <= 31; y++) { const half = 9.5 + (y - 24) * 0.4; rect(Math.ceil(18.5 - half), y, Math.floor(18.5 + half), y, 'W'); }
    ell(18.5, 16, 12.5, 12, 'w', (x, y) => x > 27 || y > 25);
    for (const [x, y] of [[11, 26], [12, 27], [13, 28], [24, 28], [25, 27], [26, 26], [15, 29], [22, 29], [10, 29], [27, 29]]) px(x, y, 'w');
    ell(18.5, 17, 9.5, 8.5, 'w', (x, y) => !inEll(x, y, 18.5, 17, 8.5, 7.5));
    ell(18.5, 17, 8.5, 7.5, 'S');
  } else {
    ell(18.5, 16, 10.5, 9.5, 'S');
    ell(18.5, 16, 10.5, 9.5, 's', (x, y) => !inEll(x, y, 18, 15.5, 10, 9.2));
    rect(7, 16, 7, 18, 'S'); rect(30, 16, 30, 18, 'S'); px(7, 17, 's'); px(30, 17, 's');
    if (cfg.hair === 'neat') {
      neatHair();
    } else if (cfg.hair === 'spiky') {
      const jag = [3, 4, 3, 1, 0, 2, 3, 2, 0, 1, 3, 4, 2, 0, 1, 2, 3, 2];
      ell(18.5, 11, 12.5, 10, 'H', (x, y) => {
        if (x <= 8 || x >= 29) return y <= 15;
        if (x === 9 || x === 28) return y <= 18;
        return y < 11 + jag[x - 10];
      });
      // clumped shading: darker band low, light tips on top
      ell(18.5, 11, 12.5, 10, 'h', (x, y) => y >= 9 && y <= 10 && (x % 4) !== 0 && x > 8 && x < 29);
      for (const [x, y] of [[11, 3], [12, 3], [15, 2], [16, 2], [16, 3], [20, 3], [21, 2], [22, 3], [25, 4], [26, 4], [27, 5]]) px(x, y, 'H');
      for (const [x, y] of [[13, 6], [14, 6], [14, 7], [19, 5], [20, 5], [20, 6], [24, 7], [25, 8], [11, 10], [16, 9]]) px(x, y, 'l');
      for (const [x, y] of [[12, 8], [17, 7], [22, 6], [26, 10], [10, 12], [23, 10], [18, 11]]) px(x, y, 'h');
    } else {
      ell(18.5, 10.5, 12, 9.5, 'H', (x, y) => y <= 11 || x <= 9 || x >= 28);
      for (const [cx, y1] of [[11, 18], [14, 16], [17, 14], [20, 13], [23, 13], [26, 15]]) strand(cx, 9, y1, 2.6, -0.45, 'H');
      strand(8.5, 10, 23, 2.2, -0.1, 'H'); strand(28.5, 10, 21, 2, 0.1, 'H');
      for (const [x, y] of [[12, 6], [13, 5], [14, 5], [15, 4], [20, 4], [21, 4], [22, 5], [10, 10], [11, 11], [16, 10], [22, 10], [8, 16], [8, 17]]) px(x, y, 'l');
      for (const [x, y] of [[17, 6], [24, 7], [12, 13], [15, 12], [19, 11], [25, 11], [9, 20], [28, 16]]) px(x, y, 'h');
      ell(27, 5, 1.8, 1.6, 'Z'); px(28, 5, 'z'); px(27, 6, 'z');
    }
  }
  eyes(p);
  parts.push(g);
  return parts;
}

export function compose(avatar: AgentAvatar, p: PoseFrame): { width: number; height: number; cells: Cell[] } {
  const outfit = avatar.outfit ?? 'blazer';
  // The blazer is long-sleeved for everyone; other outfits are short-sleeved for boys, long for girls.
  const sleeve = { ...SLEEVES[outfit], short: outfit !== 'blazer' && avatar.gender === 'm' };
  const cfg: Cfg = { hair: avatar.hair, bottom: avatar.gender === 'f' ? 'skirt' : 'pants', outfit, sleeve };
  const comp = blank();
  begin(0, 0); ell(18.5, 52, 12 * p.shadow, 1.5, 'A');
  cur.forEach((c, i) => { if (c) comp[i] = c; });
  const order = [...legs(cfg, p), torso(outfit, p), ...head(cfg, p), arm(false, p.armL, p, p.swingL, sleeve), arm(true, p.armR, p, p.swingR, sleeve)];
  for (const part of order) outline(part).forEach((c, i) => { if (c) comp[i] = c === 'X' ? BATIK[Math.floor(i / GW) % 6][(i % GW) % 6] : c; });
  return { width: GW, height: GH, cells: comp };
}

const rest = (): PoseFrame => ({ hy: 0, by: 0, liftL: 0, liftR: 0, armL: 'down', armR: 'down', swingL: 0, swingR: 0, eyes: 'open', blink: false, waveX: 0, shadow: 1, lift: 0 });

/** Body offsets for a pose at time t (seconds). Reduced motion always gets the still rest pose. */
export function pose(state: AgentPose, t: number, opts: { reduced?: boolean } = {}): PoseFrame {
  const p = rest();
  if (opts.reduced) return p;
  const f = Math.floor(t * 8);
  p.blink = t % 3.2 < 0.12;
  if (state === 'idle') { p.by = Math.floor(t / 0.6) % 2; p.hy = Math.floor((t - 0.1) / 0.6) % 2; }
  if (state === 'walk') {
    const k = f % 4;
    p.liftL = k === 0 ? 2 : 0; p.liftR = k === 2 ? 2 : 0;
    p.by = p.hy = k === 0 || k === 2 ? -1 : 0;
    p.swingL = k === 0 ? -1 : k === 2 ? 1 : 0; p.swingR = -p.swingL;
  }
  if (state === 'jump') {
    const c = t % 1.1;
    if (c < 0.12 || (c > 0.62 && c < 0.78)) { p.by = 1; p.hy = 2; }
    else if (c < 0.62) {
      const u = (c - 0.12) / 0.5;
      p.lift = Math.round(Math.sin(u * Math.PI) * 14); p.eyes = 'happy'; p.armL = p.armR = 'wave'; p.liftL = p.liftR = 1; p.shadow = 1 - p.lift / 30;
    }
  }
  if (state === 'think') { p.eyes = 'up'; p.hy = Math.floor(t / 0.9) % 2; p.blink = false; }
  if (state === 'wave') { p.armR = 'wave'; p.waveX = Math.floor(t * 4) % 2; p.eyes = 'happy'; p.by = p.hy = Math.floor(t / 0.6) % 2; }
  if (state === 'point') { p.armR = 'point'; p.by = p.hy = Math.floor(t / 0.6) % 2; }
  // airborne: shift the whole body up, the shadow stays on the floor
  if (p.lift) { p.by -= p.lift; p.hy -= p.lift; }
  return p;
}
