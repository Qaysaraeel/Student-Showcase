// Self-check for the pixel agent engine. Run: npx tsx scripts/check-pixel.ts
import assert from 'node:assert/strict';
import { compose, DEFAULT_AVATAR, normalizeAvatar, OUTFITS, pose, type AgentPose } from '../src/components/agent/pixel/engine';

const grid = compose(DEFAULT_AVATAR, pose('idle', 0));
assert.equal(grid.width, 44);
assert.ok(grid.cells.includes('K') && grid.cells.includes('R'));

// count horizontal runs of white (W/w) cells in a row
const runsInRow = (g: ReturnType<typeof compose>, y: number) => {
  let runs = 0, inRun = false;
  for (let x = 0; x < g.width; x++) {
    const c = g.cells[y * g.width + x];
    const white = c === 'P' || c === 'p'; // bottom garment
    if (white && !inRun) runs++;
    inRun = white;
  }
  return runs;
};
const legRow = (g: ReturnType<typeof compose>) => {
  for (let y = g.height - 1; y >= 0; y--) if (runsInRow(g, y) > 0) return y - 3; // just above the cuffs/hem
  return -1;
};
const boy = compose({ ...DEFAULT_AVATAR, gender: 'm' }, pose('idle', 0));
const girl = compose(normalizeAvatar({ gender: 'f' }), pose('idle', 0));
assert.equal(runsInRow(boy, legRow(boy)), 2, 'pants have a leg gap');
assert.equal(runsInRow(girl, legRow(girl)), 1, 'skirt is one piece');

const walk = [0, 0.125, 0.25, 0.375].map((t) => pose('walk', t));
assert.deepEqual(walk.map((p) => p.liftL), [2, 0, 0, 0]);
assert.deepEqual(walk.map((p) => p.liftR), [0, 0, 2, 0]);
assert.ok(pose('jump', 0.3).lift > 0);

const still = pose('idle', 0, { reduced: true });
for (const s of ['idle', 'walk', 'jump', 'think', 'wave', 'point'] as AgentPose[])
  for (const t of [0, 0.3, 1.7, 3.21]) assert.deepEqual(pose(s, t, { reduced: true }), still);
assert.equal(still.blink, false);

assert.equal(normalizeAvatar({ gender: 'f', hair: 'neat' }).hair, 'ponytail');
assert.equal(normalizeAvatar({ name: '   ' }).name, 'Asisten');
assert.equal(normalizeAvatar({ name: 'x'.repeat(30) }).name.length, 20);
assert.deepEqual(normalizeAvatar(null), DEFAULT_AVATAR);
assert.equal(normalizeAvatar({ tone: 7 }).tone, 0);

// outfits: each draws its own cloth; boys get short sleeves on the new ones, girls keep long sleeves
assert.deepEqual(OUTFITS.map((o) => o.id), ['blazer', 'pramuka', 'rompi', 'batik']);
assert.equal(normalizeAvatar({ outfit: 'jas' }).outfit, 'blazer');
const skin = (g: ReturnType<typeof compose>) => g.cells.filter((c) => c === 'S').length;
const boyBlazer = compose(DEFAULT_AVATAR, pose('idle', 0));
assert.ok(!boyBlazer.cells.includes('O'));
assert.ok(compose({ ...DEFAULT_AVATAR, outfit: 'pramuka' }, pose('idle', 0)).cells.includes('O'));
assert.ok(compose({ ...DEFAULT_AVATAR, outfit: 'rompi' }, pose('idle', 0)).cells.includes('U'));
assert.ok(!compose({ ...DEFAULT_AVATAR, outfit: 'batik' }, pose('idle', 0)).cells.includes('X'), 'batik pattern resolved');
for (const outfit of ['pramuka', 'rompi', 'batik'] as const) {
  const boy = compose({ ...DEFAULT_AVATAR, outfit }, pose('idle', 0));
  const girl = compose(normalizeAvatar({ gender: 'f', outfit }), pose('idle', 0));
  assert.ok(skin(boy) > skin(boyBlazer), `${outfit}: boy sleeves are short`);
  assert.ok(skin(girl) < skin(boy), `${outfit}: girl sleeves are long`);
  for (const s of ['wave', 'point'] as AgentPose[]) compose({ ...DEFAULT_AVATAR, outfit }, pose(s, 0.1));
}

console.log('pixel ok');
