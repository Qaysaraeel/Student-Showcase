// Animated pixel-art scenes for the 9 Digital Talent Program tracks, drawn on a 96x96 canvas.
// Each scene is a pure function of time (seconds) so it loops and can freeze on one frame.
type G = CanvasRenderingContext2D;
export type Scene = (g: G, t: number, hover: boolean) => void;

const K = '#1b1d24';
const C = {
  red: '#e52535', redD: '#a8141f', redL: '#ff6b70', white: '#ffffff', paper: '#fbfbfc', gray: '#e4e6eb', grayM: '#c3c8d1',
  grayD: '#8b93a1', screen: '#1d2330', bar: '#2b3344', yellow: '#facc15', yellowL: '#fff3a3', yellowD: '#d69e0b',
  green: '#22c55e', greenD: '#15803d', blue: '#3b82f6', blueL: '#93c5fd', purple: '#a78bfa', purpleD: '#7c3aed',
  pink: '#fda29b', wood: '#f3c98b', orange: '#fb923c', sky: '#dbeafe', metal: '#3a4253'
};

// ---------- primitives ----------
const R = (g: G, x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const P = (g: G, x: number, y: number, c: string) => R(g, x, y, 1, 1, c);
// Shape with a 1px ink outline: shape(dx, dy, ink|null) is drawn 4x offset in ink, then once in its own colors.
function outlined(shape: (dx: number, dy: number, c: string | null) => void) {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) shape(dx, dy, K);
  shape(0, 0, null);
}
function box(g: G, x: number, y: number, w: number, h: number, fill: string, hi?: string | null, sh?: string | null) {
  R(g, x, y, w, h, K); R(g, x + 1, y + 1, w - 2, h - 2, fill);
  if (hi) R(g, x + 1, y + 1, w - 2, 1, hi);
  if (sh) R(g, x + 1, y + h - 2, w - 2, 1, sh);
}
function disc(g: G, cx: number, cy: number, r: number, c: string) {
  for (let y = -r; y <= r; y++) { const h = Math.floor(Math.sqrt(r * r - y * y + r * 0.6)); R(g, cx - h, cy + y, 2 * h + 1, 1, c); }
}
function ball(g: G, cx: number, cy: number, r: number, fill: string, hi?: string) {
  disc(g, cx, cy, r + 1, K); disc(g, cx, cy, r, fill);
  if (hi) { P(g, cx - Math.ceil(r / 2), cy - Math.ceil(r / 2), hi); P(g, cx - Math.ceil(r / 2) + 1, cy - Math.ceil(r / 2), hi); }
}
function ringPx(g: G, cx: number, cy: number, r: number, c: string) {
  for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2; P(g, cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r), c); }
}
function line(g: G, x0: number, y0: number, x1: number, y1: number, c: string, dash = 0, phase = 0) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, i = 0;
  for (;;) {
    if (!dash || ((i + Math.floor(phase)) % dash) < dash / 2) P(g, x0, y0, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
    i++;
  }
}
type Pt = [number, number];
function along(pts: Pt[], k: number): Pt {
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let d = Math.max(0, Math.min(1, k)) * lens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) { const f = lens[i] ? d / lens[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; }
    d -= lens[i];
  }
  return pts[pts.length - 1];
}
function sprite(g: G, rows: string[], x: number, y: number, map: Record<string, string>, flip = false) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (map[ch]) P(g, x + (flip ? row.length - 1 - i : i), y + j, map[ch]); }));
}
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
const back = (t: number) => { if (t <= 0) return 0; if (t >= 1) return 1; const s = 2.2; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };
const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const FONT: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], O: ['111', '101', '101', '101', '111'],
  K: ['101', '110', '100', '110', '101'], '<': ['001', '010', '100', '010', '001'], '>': ['100', '010', '001', '010', '100'],
  '/': ['001', '001', '010', '100', '100'], $: ['011', '110', '010', '011', '110'], '!': ['1', '1', '1', '0', '1']
};
function text(g: G, s: string, x: number, y: number, c: string) {
  [...s].forEach((ch, i) => FONT[ch].forEach((row, r) => [...row].forEach((b, k) => b === '1' && P(g, x + i * 4 + k, y + r, c))));
}
const CURSOR = ['K.......', 'KK......', 'KWK.....', 'KWWK....', 'KWWWK...', 'KWWWWK..', 'KWWWWWK.', 'KWWWWWWK', 'KWWWKKKK', 'KWKWWK..', 'KK.KWK..', 'K...KWK.', '.....KK.'];
const cursor = (g: G, x: number, y: number, press: boolean) => sprite(g, CURSOR, Math.round(x), Math.round(y) + (press ? 1 : 0), { K, W: C.white });
function sparkle(g: G, x: number, y: number, k: number, c: string) {
  const s = Math.round(Math.sin(k * Math.PI) * 2); if (s <= 0) return;
  for (let i = -s; i <= s; i++) { P(g, x + i, y, c); P(g, x, y + i, c); }
}
function check(g: G, cx: number, cy: number, k: number) { // green badge that pops in with k 0..1
  const r = Math.round(7 * back(k)); if (r < 2) return;
  disc(g, cx, cy, r + 1, K); disc(g, cx, cy, r, C.green); disc(g, cx + 1, cy + 1, Math.max(0, r - 3), C.greenD); disc(g, cx, cy, Math.max(0, r - 3), C.green);
  if (k > 0.8) [[-3, 0], [-2, 1], [-1, 2], [0, 1], [1, 0], [2, -1], [3, -2]].forEach(([x, y]) => R(g, cx + x, cy + y, 1, 2, C.white));
}

// ---------- VCD: pencil sketches a bulb, cursor picks yellow, bulb lights up ----------
function pencil(g: G, x: number, y: number) {
  const col = (k: number) => (k < 2 ? K : k < 4 ? C.wood : k < 13 ? (k % 4 === 0 ? C.redD : C.red) : k < 14 ? C.grayM : C.pink);
  outlined((dx, dy, c) => { for (let k = 0; k < 17; k++) R(g, x + k + dx, y - k - 1 + dy, 2, 2, c || col(k)); });
  for (let k = 4; k < 13; k++) P(g, x + k, y - k - 1, C.redL);
}
const vcd: Scene = (g, t, hover) => {
  const u = t % 5;
  R(g, 13, 15, 74, 66, C.gray);
  box(g, 10, 12, 74, 66, C.paper);
  R(g, 11, 13, 72, 6, C.gray); R(g, 11, 19, 72, 1, C.grayM);
  R(g, 14, 15, 2, 2, C.red); R(g, 18, 15, 2, 2, C.yellow); R(g, 22, 15, 2, 2, C.green);
  for (let y = 24; y < 62; y += 6) for (let x = 15; x < 82; x += 6) P(g, x, y, C.gray);
  const cx = 46, cy = 37, r = 11;
  const draw = seg(u, 0.15, 1.5), fill = seg(u, 2.4, 2.65), fade = seg(u, 4.6, 5);
  if (fill > 0 && fade < 1) {
    if (hover || Math.sin(u * 6) > -0.4) disc(g, cx, cy, r + 4 + (hover ? 2 : 0), 'rgba(250,204,21,0.18)');
    disc(g, cx, cy, Math.round(r * back(fill)), C.yellow);
    disc(g, cx + 2, cy + 2, Math.round((r - 4) * back(fill)), C.yellowD);
    disc(g, cx, cy, Math.round((r - 3) * back(fill)), C.yellow);
    R(g, cx - 6, cy - 6, 3, 2, C.yellowL); R(g, cx - 7, cy - 4, 2, 3, C.yellowL);
    R(g, cx - 3, cy + 1, 1, 4, C.orange); R(g, cx + 3, cy + 1, 1, 4, C.orange); R(g, cx - 3, cy + 1, 7, 1, C.orange);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      if (!(Math.floor(u * 4 + i) % 2 === 0 || hover)) continue;
      for (let d = r + 4; d <= r + 7; d++) P(g, cx + Math.round(Math.cos(a) * d), cy + Math.round(Math.sin(a) * d), C.yellowD);
    }
  }
  if (fade < 1) {
    for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
      const d = Math.hypot(x, y); if (d < r - 0.2 || d > r + 0.8) continue;
      let a = Math.atan2(y, x) + Math.PI / 2; if (a < 0) a += Math.PI * 2;
      if (a / (Math.PI * 2) <= draw) P(g, cx + x, cy + y, K);
    }
    if (draw >= 1) { box(g, cx - 5, cy + r, 11, 7, C.grayM, C.white); R(g, cx - 4, cy + r + 3, 9, 1, C.grayD); R(g, cx - 2, cy + r + 7, 5, 2, K); }
  }
  [C.red, C.yellow, C.blue, K].forEach((c, i) => {
    const sx = 18 + i * 10, sy = 66 + (i === 1 && u > 1.75 && u < 1.95 ? 1 : 0);
    box(g, sx, sy, 8, 8, c);
    if (i === 1 && u > 1.75 && u < 2.4) { R(g, sx - 2, sy - 2, 12, 1, C.blue); R(g, sx - 2, sy + 9, 12, 1, C.blue); R(g, sx - 2, sy - 2, 1, 12, C.blue); R(g, sx + 9, sy - 2, 1, 12, C.blue); }
  });
  const a = draw * Math.PI * 2 - Math.PI / 2;
  let px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
  if (draw <= 0) { const k = ease(seg(u, 0, 0.15)); px = lerp(74, cx, k); py = lerp(30, cy - r, k); }
  const rest = ease(seg(u, 1.5, 2.0));
  px = lerp(px, 70, rest); py = lerp(py, 46, rest);
  if (fade > 0) { px = lerp(70, 74, fade); py = lerp(46, 30, fade); }
  pencil(g, Math.round(px), Math.round(py));
  const go = ease(seg(u, 0.9, 1.7)), carry = ease(seg(u, 1.95, 2.4)), leave = ease(seg(u, 2.8, 3.6));
  let kx = lerp(lerp(lerp(78, 31, go), cx + 2, carry), 78, leave), ky = lerp(lerp(lerp(84, 69, go), cy + 2, carry), 84, leave);
  if (carry > 0 && carry < 1) box(g, kx + 6, ky + 9, 4, 4, C.yellow);
  cursor(g, kx, ky, (u > 1.75 && u < 1.95) || (u > 2.35 && u < 2.55));
  if (u > 2.4 && u < 2.9) { const k = seg(u, 2.4, 2.9); ringPx(g, cx, cy, Math.round(r + 2 + k * 10), `rgba(250,204,21,${1 - k})`); }
  if (hover && fill > 0) [[20, 28, 0], [72, 26, 0.33], [24, 56, 0.66], [74, 58, 0.15]].forEach(([x, y, o]) => sparkle(g, x, y, (u * 1.6 + o) % 1, C.red));
};

// ---------- CS: bugs attack the shield, bounce off, padlock locks ----------
const BUG = [
  ['K.....K', '.K...K.', '..KKK..', 'KKGGGKK', '.KGgGK.', 'KKGGGKK', '..KKK..'],
  ['.K...K.', '.K...K.', '..KKK..', '.KGGGK.', 'KKGgGKK', '.KGGGK.', 'K.KKK.K']
];
function shieldShape(cx: number, top: number, W: number, H: number) {
  const rows: [number, number, number][] = [];
  for (let y = 0; y < H; y++) {
    const k = y / H;
    const half = k < 0.5 ? W / 2 - (y < 3 ? (3 - y) * 0.6 : 0) : (W / 2) * Math.pow(1 - (k - 0.5) / 0.5, 0.75);
    rows.push([Math.round(cx - half), top + y, Math.round(half * 2)]);
  }
  return rows;
}
const cs: Scene = (g, t, hover) => {
  const u = t % 4;
  for (let i = 0; i < 12; i++) {
    const x = 2 + i * 8, sp = 10 + (i * 7) % 9, off = (i * 37) % 100;
    for (let j = 0; j < 3; j++) text(g, (i + j) % 3 ? '1' : '0', x, Math.round(((t * sp + off + j * 34) % 110) - 10), j === 0 ? C.gray : '#eef0f3');
  }
  const cx = 48, top = 22, W = 40, H = 48, hitA = 1.2, hitB = 3.0;
  const flash = Math.max(0, 1 - Math.abs(u - hitA) * 4) + Math.max(0, 1 - Math.abs(u - hitB) * 4);
  for (const h of [hitA, hitB]) if (u > h && u < h + 0.6) {
    const k = seg(u, h, h + 0.6);
    ringPx(g, cx, top + 22, Math.round(26 + k * 14), `rgba(229,37,53,${0.7 * (1 - k)})`);
    ringPx(g, cx, top + 22, Math.round(25 + k * 14), `rgba(229,37,53,${0.35 * (1 - k)})`);
  }
  const rows = shieldShape(cx, top, W, H);
  R(g, cx - 18, top + H + 3, 37, 2, C.gray);
  outlined((dx, dy, c) => rows.forEach(([x, y, w]) => R(g, x + dx, y + dy, w, 1, c || C.red)));
  rows.forEach(([x, y, w]) => R(g, x + Math.floor(w / 2), y, Math.ceil(w / 2), 1, C.redD));
  rows.slice(2, 30).forEach(([x, y]) => P(g, x + 2, y, C.redL));
  shieldShape(cx, top + 4, W - 8, H - 9).forEach(([x, y, w]) => { P(g, x, y, '#ff8a8e'); P(g, x + w - 1, y, '#7d0f17'); });
  if (flash > 0.2) rows.forEach(([x, y, w], i) => i % 2 === 0 && R(g, x, y, w, 1, `rgba(255,255,255,${0.35 * flash})`));
  if (hover) { const s = ((t * 50) % 90) - 20; rows.forEach(([x, y, w]) => { const bx = Math.round(s + (y - top) * 0.6); if (bx >= x && bx < x + w - 2) R(g, bx, y, 3, 1, 'rgba(255,255,255,0.55)'); }); }
  // padlock: locks shortly after each hit, opens again before the next bug
  const locked = (u > hitA + 0.1 && u < 2.2) || u > hitB + 0.1;
  const lift = locked ? 0 : 4, ly = top + 22;
  outlined((dx, dy, c) => {
    const col = c || C.grayM;
    R(g, cx - 5 + dx, ly - 8 - lift + dy, 2, 9 + lift, col); // left leg stays in the body
    R(g, cx + 3 + dx, ly - 8 - lift + dy, 2, locked ? 9 : 5, col);
    R(g, cx - 4 + dx, ly - 10 - lift + dy, 8, 2, col);
  });
  box(g, cx - 7, ly - 1, 14, 12, C.white, null, C.gray);
  R(g, cx - 1, ly + 3, 2, 2, K); R(g, cx, ly + 5, 1, 3, K);
  const bugAt = (start: number, hit: number, fromLeft: boolean) => {
    if (u < start || u > hit + 0.9) return;
    const edge = fromLeft ? cx - W / 2 - 8 : cx + W / 2 + 1, from = fromLeft ? -8 : 97, y = fromLeft ? 58 : 44;
    let x: number, yy = y;
    if (u <= hit) { x = lerp(from, edge, seg(u, start, hit)); yy = y + (Math.floor(u * 8) % 2); }
    else { const k = seg(u, hit, hit + 0.9); x = edge + (fromLeft ? -1 : 1) * k * 26; yy = y - Math.sin(k * Math.PI) * 14; g.globalAlpha = 1 - k; }
    sprite(g, u <= hit ? BUG[Math.floor(u * 10) % 2] : BUG[0], Math.round(x), Math.round(yy), { K, G: C.green, g: C.greenD }, !fromLeft);
    if (u > hit && u < hit + 0.4) sparkle(g, Math.round(x) + 3, Math.round(yy) - 4, seg(u, hit, hit + 0.4), C.red);
    g.globalAlpha = 1;
  };
  bugAt(0.2, hitA, true);
  bugAt(2.0, hitB, false);
  if (hover) { bugAt(1.0, 2.0, false); bugAt(2.6, 3.6, true); }
};

// ---------- SD: code typed line by line, run, green check ----------
const LINES: [number, number, string][][] = [
  [[0, 4, C.purple], [5, 6, C.blue], [12, 1, C.grayM], [14, 3, C.orange]],
  [[3, 3, C.purple], [7, 8, C.yellow], [16, 1, C.grayM]],
  [[3, 5, C.blue], [9, 2, C.grayM], [12, 7, C.green]],
  [[6, 4, C.pink], [11, 9, C.yellow]],
  [[6, 3, C.purple], [10, 5, C.blue], [16, 2, C.grayM]],
  [[3, 1, C.grayM]],
  [[0, 1, C.grayM]]
];
const sd: Scene = (g, t, hover) => {
  const u = t % 5;
  R(g, 13, 19, 74, 62, C.gray);
  box(g, 10, 16, 74, 62, C.screen);
  R(g, 11, 17, 72, 6, C.bar);
  R(g, 14, 19, 2, 2, C.red); R(g, 18, 19, 2, 2, C.yellow); R(g, 22, 19, 2, 2, C.green);
  R(g, 28, 18, 18, 5, C.screen); R(g, 30, 20, 10, 1, C.grayD);
  box(g, 72, 17, 10, 6, u > 3.0 && u < 3.4 ? C.greenD : C.green);
  R(g, 76, 19, 2, 2, C.white); P(g, 78, 20, C.white);
  R(g, 11, 24, 6, 44, '#181d28');
  const total = LINES.reduce((n, l) => n + l[l.length - 1][0] + l[l.length - 1][1], 0);
  let budget = Math.floor(seg(u * (hover ? 1.8 : 1), 0.3, 2.8) * total);
  if (u > 4.6) budget = Math.floor((1 - seg(u, 4.6, 5)) * total);
  let cxp = 20, cyp = 27;
  LINES.forEach((ln, i) => {
    const y = 27 + i * 6;
    R(g, 13, y, 2, 2, i % 2 ? '#3a4356' : '#4a5468');
    for (const [x0, w, c] of ln) {
      if (budget <= 0) break;
      const n = Math.min(w, budget); budget -= w;
      R(g, 20 + x0 * 2, y, n * 2 - 1, 2, c);
      cxp = 20 + (x0 + n) * 2; cyp = y;
    }
    if (budget > 0) budget -= 1;
  });
  if (Math.floor(t * 3) % 2 === 0 && u < 3) R(g, cxp, cyp - 1, 1, 4, C.white);
  R(g, 11, 68, 72, 9, '#151a24'); R(g, 11, 68, 72, 1, C.bar);
  text(g, '$', 14, 70, C.grayD);
  if (u > 3.2 && u < 4.8) { const k = seg(u, 3.2, 3.6); R(g, 20, 72, Math.round(26 * k), 1, C.greenD); if (k >= 1) text(g, 'OK', 48, 70, C.green); }
  const by = Math.round(6 + Math.sin(t * 2.4) * 2);
  box(g, 2, by, 20, 11, C.red, C.redL, C.redD);
  text(g, '</>', 4, by + 3, C.white);
  if (u > 3.5 && u < 4.8) {
    const k = back(seg(u, 3.5, 3.8)), r = Math.round(9 * k);
    if (r > 1) {
      disc(g, 80, 72, r + 1, K); disc(g, 80, 72, r, C.green); disc(g, 81, 73, Math.max(0, r - 3), C.greenD); disc(g, 80, 72, Math.max(0, r - 3), C.green);
      if (k > 0.8) [[-4, 0], [-3, 1], [-2, 2], [-1, 3], [0, 2], [1, 1], [2, 0], [3, -1], [4, -2]].forEach(([x, y]) => R(g, 80 + x, 72 + y, 1, 2, C.white));
    }
    if (hover) [[68, 60, 0], [92, 62, 0.4], [88, 86, 0.7]].forEach(([x, y, o]) => sparkle(g, x, y, (u * 1.8 + o) % 1, C.yellowD));
  }
};

// ---------- DM: a post gets liked, hearts float up, reach chart climbs ----------
const HEART = ['.KK.KK.', 'KRRKRRK', 'KRRRRRK', '.KRRRK.', '..KRK..', '...K...'];
const MINI = ['.R.R.', 'RRRRR', '.RRR.', '..R..'];
const dm: Scene = (g, t, hover) => {
  const u = t % 5, reset = 1 - seg(u, 4.6, 5);
  // phone
  R(g, 21, 15, 34, 64, C.gray);
  box(g, 18, 12, 34, 64, '#2b2f3a');
  R(g, 21, 18, 28, 50, C.white); R(g, 31, 14, 8, 1, C.grayD); R(g, 33, 70, 4, 2, C.grayD);
  disc(g, 26, 23, 3, C.pink); P(g, 25, 22, C.white);
  R(g, 31, 21, 14, 2, C.grayM); R(g, 31, 24, 9, 1, C.gray);
  R(g, 22, 28, 26, 20, C.sky);
  disc(g, 42, 33, 3, C.yellow);
  for (let y = 0; y <= 9; y++) R(g, 30 - y, 38 + y, 2 * y + 1, 1, '#4ade80');
  for (let y = 0; y <= 12; y++) R(g, Math.max(22, 40 - y), 35 + y, Math.min(2 * y + 1, 48 - Math.max(22, 40 - y)), 1, C.greenD);
  const liked = u > 1.2 && reset > 0.5;
  const pop = liked ? back(seg(u, 1.2, 1.4)) : 1;
  sprite(g, HEART, 23, 51 - Math.round((pop - 1) * 2), { K, R: liked ? C.red : C.white });
  R(g, 32, 53, Math.round(lerp(4, 14, ease(seg(u, 1.2, 2.2))) * reset), 2, liked ? C.red : C.grayM);
  R(g, 23, 60, 24, 1, C.gray); R(g, 23, 63, 18, 1, C.gray);
  // floating hearts
  const n = hover ? 6 : 3;
  for (let i = 0; i < n; i++) {
    const s = 1.25 + i * (hover ? 0.18 : 0.3), k = seg(u, s, s + 1.4);
    if (k <= 0 || k >= 1) continue;
    g.globalAlpha = 1 - k;
    sprite(g, MINI, Math.round(25 + Math.sin(k * 6 + i) * 4 + i * 2), Math.round(48 - k * 40), { R: i % 2 ? C.red : C.redL });
    g.globalAlpha = 1;
  }
  // cursor taps the heart
  const go = ease(seg(u, 0.3, 1.1)), away = ease(seg(u, 1.6, 2.4));
  cursor(g, lerp(lerp(44, 26, go), 44, away), lerp(lerp(84, 54, go), 84, away), u > 1.1 && u < 1.3);
  // chart
  R(g, 58, 42, 1, 35, K); R(g, 58, 76, 30, 1, K);
  for (let y = 46; y < 76; y += 6) R(g, 60, y, 27, 1, C.gray);
  const H = [8, 13, 18, 27], tops: Pt[] = [];
  H.forEach((h, i) => {
    const hh = Math.round(h * ease(seg(u, 1.4 + i * 0.25, 1.8 + i * 0.25)) * reset), x = 61 + i * 7;
    if (hh >= 2) box(g, x, 76 - hh, 5, hh + 1, i === 3 ? C.red : C.pink, i === 3 ? C.redL : C.white);
    tops.push([x + 2, 70 - h]);
  });
  const tr = seg(u, 2.6, 3.2) * reset;
  if (tr > 0) {
    const [ex, ey] = along(tops, tr);
    for (let i = 0; i < tops.length - 1; i++) {
      const [ax, ay] = tops[i], [bx, by] = tops[i + 1], f = Math.min(1, Math.max(0, tr * 3 - i));
      if (f > 0) line(g, ax, ay, lerp(ax, bx, f), lerp(ay, by, f), C.greenD);
    }
    if (tr >= 1) { P(g, ex, ey - 1, C.greenD); R(g, ex - 1, ey, 3, 1, C.greenD); R(g, ex - 2, ey + 1, 5, 1, C.greenD); }
  }
  if (hover) sparkle(g, 86, 36, (u * 1.5) % 1, C.red);
};

// ---------- AI: signals pulse through a neural net, the assistant answers ----------
const LAYERS: Pt[][] = [
  [[14, 32], [14, 48], [14, 64]],
  [[34, 24], [34, 40], [34, 56], [34, 72]],
  [[54, 38], [54, 58]]
];
function star(g: G, x: number, y: number, s: number, c: string) {
  for (let i = -s; i <= s; i++) { P(g, x + i, y, c); P(g, x, y + i, c); }
  if (s > 2) { P(g, x - 1, y - 1, c); P(g, x + 1, y - 1, c); P(g, x - 1, y + 1, c); P(g, x + 1, y + 1, c); }
}
const ai: Scene = (g, t, hover) => {
  const u = (t * (hover ? 1.4 : 1)) % 5, reset = u < 4.6;
  for (let l = 0; l < 2; l++) for (const a of LAYERS[l]) for (const b of LAYERS[l + 1]) line(g, a[0], a[1], b[0], b[1], '#d4d8e0');
  for (let l = 0; l < 2; l++) {
    const k = seg(u, 0.4 + l * 0.8, 1.2 + l * 0.8);
    if (k > 0 && k < 1) for (const a of LAYERS[l]) for (const b of LAYERS[l + 1]) R(g, lerp(a[0], b[0], k) - 1, lerp(a[1], b[1], k) - 1, 2, 2, C.purpleD);
  }
  LAYERS.forEach((layer, l) => layer.forEach(([x, y], i) => {
    const on = reset && u > (l === 0 ? 0.2 + i * 0.08 : 0.4 + l * 0.8);
    ball(g, x, y, 4, on ? C.purple : C.white, on ? '#ede9fe' : C.gray);
    if (on && l === 2) P(g, x + 1, y + 1, C.purpleD);
  }));
  // answer bubble
  box(g, 62, 14, 30, 22, C.white, null, C.gray);
  R(g, 64, 36, 3, 1, K); R(g, 64, 37, 1, 3, K); P(g, 65, 37, C.white); P(g, 65, 38, K); P(g, 66, 37, K);
  if (u > 2.0 && u < 2.9) for (let i = 0; i < 3; i++) R(g, 69 + i * 6, 23 - (Math.floor(u * 8 + i) % 3 === 0 ? 1 : 0), 3, 3, C.grayD);
  if (u >= 2.9 && reset) {
    const k = ease(seg(u, 2.9, 3.6));
    R(g, 66, 19, Math.round(22 * k), 2, C.purpleD);
    R(g, 66, 24, Math.round(16 * seg(k, 0.3, 1)), 2, C.grayM);
    R(g, 66, 29, Math.round(19 * seg(k, 0.6, 1)), 2, C.grayM);
  }
  // sparkle stars
  const tw = (o: number) => Math.round(1 + Math.abs(Math.sin(t * 2.2 + o)) * 3);
  star(g, 76, 56, tw(0), C.purpleD); star(g, 86, 70, Math.max(1, tw(1.7) - 1), C.purple); star(g, 70, 76, 1, C.purple);
  if (hover) sparkle(g, 88, 50, (t * 1.7) % 1, C.purpleD);
};

// ---------- CE: files upload from servers into the cloud ----------
const DOC = ['KKKK..', 'KWWWK.', 'KWWWWK', 'KWBBWK', 'KWWWWK', 'KWBBWK', 'KWWWWK', 'KKKKKK'];
function cloudShape(dx: number, dy: number, c: string | null, g: G) {
  const f = c || C.white;
  disc(g, 36 + dx, 32 + dy, 9, f); disc(g, 50 + dx, 24 + dy, 13, f); disc(g, 64 + dx, 32 + dy, 9, f); R(g, 36 + dx, 30 + dy, 29, 11, f);
}
function server(g: G, x: number, t: number, seed: number) {
  box(g, x, 56, 24, 28, C.bar, '#3a4356');
  for (let i = 0; i < 3; i++) {
    const y = 59 + i * 8;
    R(g, x + 2, y, 20, 6, C.screen);
    R(g, x + 4, y + 2, 9, 1, '#3a4356'); R(g, x + 4, y + 4, 9, 1, '#3a4356');
    P(g, x + 17, y + 2, Math.floor(t * 5 + i * 2 + seed) % 3 ? C.green : C.greenD);
    P(g, x + 19, y + 2, Math.floor(t * 3 + i + seed) % 4 ? C.greenD : C.yellow);
  }
}
const ce: Scene = (g, t, hover) => {
  const u = t % 5, reset = 1 - seg(u, 4.6, 5);
  for (const sx of [30, 66]) line(g, sx, 54, 50, 42, C.grayM, 4, -t * 10);
  server(g, 18, t, 0); server(g, 54, t, 5);
  outlined((dx, dy, c) => cloudShape(dx, dy, c, g));
  R(g, 37, 39, 27, 2, '#e0ecff'); disc(g, 46, 18, 2, '#f4f8ff');
  const files = hover ? [0.3, 0.8, 1.3, 1.8, 2.3] : [0.4, 1.3, 2.2];
  let done = 0;
  files.forEach((s, i) => {
    const k = seg(u, s, s + 1.0);
    if (k >= 1) done++;
    if (k <= 0 || k >= 1) return;
    const fromX = i % 2 ? 64 : 28, e = ease(k);
    g.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1;
    sprite(g, DOC, Math.round(lerp(fromX, 47, e)), Math.round(lerp(50, 34, e) - Math.sin(k * Math.PI) * 6), { K, W: C.white, B: C.blueL });
    g.globalAlpha = 1;
  });
  const prog = (done / files.length) * reset;
  box(g, 36, 27, 28, 6, C.gray);
  if (prog > 0) R(g, 37, 28, Math.round(26 * prog), 4, C.blue);
  if (prog >= 1) check(g, 70, 18, seg(u, files[files.length - 1] + 1.0, files[files.length - 1] + 1.3));
};

// ---------- SA: a rack unit fails, gets fixed, gears keep turning ----------
function gear(g: G, cx: number, cy: number, r: number, a: number, fill: string) {
  outlined((dx, dy, c) => {
    disc(g, cx + dx, cy + dy, r, c || fill);
    for (let i = 0; i < 8; i++) {
      const ang = a + (i * Math.PI) / 4;
      R(g, cx + Math.round(Math.cos(ang) * (r + 1)) - 1 + dx, cy + Math.round(Math.sin(ang) * (r + 1)) - 1 + dy, 3, 3, c || fill);
    }
  });
  disc(g, cx, cy, Math.max(1, Math.round(r / 3)), K); P(g, cx - Math.round(r / 2), cy - Math.round(r / 2), C.white);
}
const sa: Scene = (g, t, hover) => {
  const u = t % 5, sp = hover ? 2.5 : 1;
  gear(g, 15, 60, 7, t * sp, C.grayM);
  gear(g, 22, 78, 5, -t * sp * 1.4 + 0.3, C.red);
  box(g, 34, 8, 40, 80, C.metal, '#4a5468');
  R(g, 36, 10, 1, 76, '#2a303d'); R(g, 71, 10, 1, 76, '#2a303d');
  const failing = u > 1.0 && u < 3.0;
  for (let i = 0; i < 6; i++) {
    const y = 12 + i * 12, bad = i === 2 && failing;
    box(g, 38, y, 32, 10, '#252b38', '#323a4a');
    R(g, 41, y + 3, 12, 1, '#3a4356'); R(g, 41, y + 6, 12, 1, '#3a4356');
    const blink = Math.floor(t * 6 + i * 3) % 3;
    P(g, 60, y + 4, bad ? (Math.floor(t * 8) % 2 ? C.red : C.redD) : blink ? C.green : C.greenD);
    P(g, 63, y + 4, bad ? C.red : Math.floor(t * 4 + i) % 5 ? C.green : C.yellow);
    P(g, 66, y + 4, bad ? C.redD : C.greenD);
  }
  const ux = 84, uy = 30;
  if (u > 1.0 && u < 1.9) { // warning sign
    const k = back(seg(u, 1.0, 1.25)), h = Math.round(12 * k);
    for (let y = 0; y < h; y++) R(g, ux - Math.floor(y / 2) - 1, uy - 6 + y, Math.floor(y / 2) * 2 + 2, 1, y === h - 1 ? K : C.yellow);
    for (let y = 0; y < h; y++) { P(g, ux - Math.floor(y / 2) - 2, uy - 6 + y, K); P(g, ux + Math.floor(y / 2) + 1, uy - 6 + y, K); }
    if (k > 0.9) { R(g, ux - 1, uy - 2, 2, 4, K); R(g, ux - 1, uy + 3, 2, 1, K); }
  } else if (u >= 1.9 && u < 3.0) { // fixing spinner
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, lead = Math.floor(t * 12) % 8;
      R(g, ux + Math.round(Math.cos(a) * 5) - 1, uy + Math.round(Math.sin(a) * 5) - 1, 2, 2, (i - lead + 8) % 8 < 3 ? C.blue : C.grayM);
    }
  } else if (u >= 3.0 && u < 4.4) check(g, ux, uy, seg(u, 3.0, 3.3));
  if (failing) R(g, 74, 41, 4, 1, C.red);
};

// ---------- IoT: board sends signals, lamp turns on, phone shows readings ----------
const iot: Scene = (g, t, hover) => {
  const u = t % 5, on = u > 1.6 && u < 4.6;
  // signal paths
  const toLamp: Pt[] = [[40, 44], [56, 30], [66, 28]], toPhone: Pt[] = [[42, 48], [52, 56], [60, 62]];
  for (const p of [toLamp, toPhone]) for (let i = 0; i < p.length - 1; i++) line(g, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], C.gray, 3);
  const sends: [Pt[], number][] = [[toLamp, 1.0], [toPhone, 2.0]];
  if (hover) sends.push([toLamp, 3.0], [toPhone, 3.6]);
  for (const [p, s] of sends) { const k = seg(u, s, s + 0.6); if (k > 0 && k < 1) { const [x, y] = along(p, k); box(g, x - 2, y - 2, 4, 4, C.blue); } }
  // board
  box(g, 6, 56, 38, 26, C.greenD, C.green, '#0f5a2b');
  for (let x = 9; x < 42; x += 3) P(g, x, 59, C.yellowD);
  box(g, 16, 63, 14, 13, K);
  R(g, 18, 65, 4, 1, '#3a4356');
  for (let i = 0; i < 4; i++) { R(g, 18 + i * 3, 61, 1, 2, C.grayM); R(g, 18 + i * 3, 76, 1, 2, C.grayM); }
  P(g, 37, 66, Math.floor(t * 4) % 2 ? C.red : C.redD); P(g, 37, 70, C.yellow);
  R(g, 33, 73, 7, 4, C.grayM); R(g, 34, 74, 5, 2, C.gray);
  R(g, 38, 46, 1, 10, K); disc(g, 38, 45, 1, C.red);
  // wifi arcs
  const lit = Math.floor(u * 4) % 4;
  for (let i = 0; i < 3; i++) {
    if (lit <= i) continue;
    const r = 4 + i * 3;
    for (let a = -2.4; a <= -0.7; a += 0.12) P(g, 38 + Math.round(Math.cos(a) * r), 45 + Math.round(Math.sin(a) * r), C.blue);
  }
  // lamp
  R(g, 74, 0, 1, 12, K);
  for (let y = 0; y < 8; y++) { const w = 6 + y * 2; R(g, 74 - w / 2 - 1, 12 + y, w + 2, 1, K); R(g, 74 - w / 2, 12 + y, w, 1, y < 2 ? C.redL : C.red); }
  if (on) for (let y = 0; y < 14; y++) R(g, 74 - 8 - y, 22 + y, 17 + y * 2, 1, `rgba(250,204,21,${0.22 - y * 0.012})`);
  ball(g, 74, 22, 3, on ? C.yellow : C.grayM, on ? C.yellowL : C.white);
  // phone
  R(g, 63, 55, 24, 34, C.gray);
  box(g, 60, 52, 24, 34, '#2b2f3a');
  R(g, 62, 56, 20, 26, C.white);
  const read = ease(seg(u, 2.6, 3.4)) * (u < 4.6 ? 1 : 0);
  R(g, 65, 59, 4, 18, K); R(g, 66, 60, 2, 16, C.gray);
  const th = Math.round(13 * read); R(g, 66, 76 - th, 2, th, C.red); disc(g, 67, 78, 2, C.red);
  const sw = u > 2.6 && u < 4.6;
  box(g, 72, 59, 8, 5, sw ? C.green : C.grayM); R(g, sw ? 76 : 73, 60, 3, 3, C.white);
  [5, 8, 4, 10].forEach((h, i) => R(g, 72 + i * 2, 78 - Math.round(h * read), 1, Math.round(h * read), C.blue));
};

// ---------- NI: packets travel between computers through the router ----------
const CABLES: Pt[][] = [
  [[14, 22], [14, 46], [34, 46]],
  [[82, 22], [82, 46], [62, 46]],
  [[14, 72], [14, 52], [34, 52]],
  [[82, 72], [82, 52], [62, 52]]
];
const MONITORS: Pt[] = [[6, 8], [74, 8], [6, 72], [74, 72]];
const PACKET = [C.red, C.yellow, C.green, C.blue];
const ni: Scene = (g, t, hover) => {
  const L = 4, u = t % L;
  CABLES.forEach((c) => { for (let i = 0; i < c.length - 1; i++) line(g, c[i][0], c[i][1], c[i + 1][0], c[i + 1][1], C.grayD); });
  let routerFlash = false;
  const arrive: boolean[] = [false, false, false, false];
  CABLES.forEach((c, i) => {
    const trips = hover ? [0, 0.5] : [0];
    for (const off of trips) {
      const s = (i * 1.0 + off) % L, k = seg(((u - s) % L + L) % L, 0, 0.9);
      if (k <= 0 || k >= 1) continue;
      const out = Math.floor((t + off) / L + i) % 2 === 0; // alternate direction each loop
      const [x, y] = along(out ? c : [...c].reverse(), k);
      box(g, x - 2, y - 2, 5, 5, PACKET[i]);
      if (k > 0.85) { if (out) routerFlash = true; else arrive[i] = true; }
    }
  });
  // router
  R(g, 37, 33, 1, 9, K); R(g, 58, 33, 1, 9, K); disc(g, 37, 32, 1, C.red); disc(g, 58, 32, 1, C.red);
  box(g, 32, 41, 32, 15, C.bar, '#3a4356', C.screen);
  for (let i = 0; i < 6; i++) P(g, 36 + i * 4, 48, routerFlash || Math.floor(t * 8 + i * 5) % 4 ? C.green : C.greenD);
  R(g, 36, 51, 22, 1, C.screen);
  // monitors
  MONITORS.forEach(([x, y], i) => {
    box(g, x, y, 16, 12, arrive[i] ? C.blueL : C.blue, C.blueL);
    R(g, x + 2, y + 4, 6, 1, '#1e40af'); R(g, x + 2, y + 6, 9, 1, '#1e40af');
    R(g, x + 6, y + 12, 4, 2, K); R(g, x + 4, y + 14, 8, 1, K);
  });
};

export const SCENES: Record<string, Scene> = { VCD: vcd, DM: dm, AI: ai, SD: sd, CE: ce, CS: cs, SA: sa, IoT: iot, NI: ni };
// Frame shown when the user prefers reduced motion: the moment that best tells each story.
export const HERO_TIME: Record<string, number> = { VCD: 3.2, DM: 3.6, AI: 3.4, SD: 4.0, CE: 3.6, CS: 1.6, SA: 3.2, IoT: 3.2, NI: 0.6 };
export const SCENE_LABEL: Record<string, string> = {
  VCD: 'Animasi pixel: pensil menggambar bohlam dan kursor mewarnainya hingga menyala',
  DM: 'Animasi pixel: unggahan di ponsel disukai, hati melayang, grafik jangkauan naik',
  AI: 'Animasi pixel: sinyal mengalir di jaringan saraf lalu asisten menjawab',
  SD: 'Animasi pixel: kode diketik, dijalankan, dan lolos dengan centang hijau',
  CE: 'Animasi pixel: file diunggah dari server ke cloud sampai selesai',
  CS: 'Animasi pixel: bug menyerang perisai, terpental, dan gembok mengunci',
  SA: 'Animasi pixel: satu unit server bermasalah, diperbaiki, roda gigi terus berputar',
  IoT: 'Animasi pixel: papan mikrokontroler mengirim sinyal, lampu menyala, ponsel menampilkan data sensor',
  NI: 'Animasi pixel: paket data berjalan antar komputer melalui router'
};
