// Self-check for src/lib/skillScoring.ts. Run: npx tsx scripts/check-skill-scoring.ts
import assert from 'node:assert/strict';
import { ABILITY_ITEMS, AXES, INTEREST_ITEMS, DTP_CODES, DTP_PROFILES, SCENARIO_ITEMS } from '../src/data/skillQuestionnaire';
import { computeDtpFit, computeScores, completeProfile, computeValidation, isSectionComplete, rankOf, type Answers } from '../src/lib/skillScoring';
import type { Project } from '../src/types';

const fill = (ability: number, scenario: number): Answers => {
  const a: Answers = {};
  for (const it of ABILITY_ITEMS) a[it.id] = ability;
  for (const s of SCENARIO_ITEMS) a[s.id] = s.options.findIndex((o) => o.weight === scenario);
  return a;
};

// axis score = 0.7 x ability mean (1-5 -> 0-100) + 0.3 x scenario weight
for (const k of AXES.map((x) => x.key)) {
  assert.equal(computeScores(fill(5, 100))[k], 100);
  assert.equal(computeScores(fill(1, 0))[k], 0);
  assert.equal(computeScores(fill(3, 67))[k], Math.round(0.7 * 50 + 0.3 * 67));
}

const scores = computeScores(fill(4, 67));
const interest: Answers = { ...fill(4, 67), ...Object.fromEntries(INTEREST_ITEMS.map((i) => [i.id, 3])), i1: 5, i2: 5, i5: 2 };
const fit = computeDtpFit(interest, scores);
assert.equal(fit.length, 9);
assert.ok(fit.every((f, i) => i === 0 || fit[i - 1].score >= f.score));
assert.ok(fit.every((f) => (DTP_CODES as readonly string[]).includes(f.code) && f.reason.length > 0));
assert.equal(fit[0].code, 'VCD');
for (const c of DTP_CODES) assert.ok(Math.abs(Object.values(DTP_PROFILES[c]).reduce((s, w) => s + (w ?? 0), 0) - 1) < 1e-9, c);
assert.equal(rankOf(fit, fit[4].code), 5);

// no evidence: every axis neutral
const empty = computeValidation(scores, 'u1', [], []);
for (const k of AXES.map((x) => x.key)) assert.deepEqual(empty[k], { status: 'none', evidence: null, points: 0 });

const proj = (id: string, team: number): Project =>
  ({ id, authorId: 'u1', status: 'approved', assessment: { rubricScores: { planning: 80, technicalExecution: 80, innovation: 80, presentationDocumentation: 80, teamCollaboration: team } } }) as unknown as Project;
const hi = { ...scores, teamwork: 80 };
assert.equal(computeValidation(hi, 'u1', [proj('p1', 40), proj('p2', 50)], []).teamwork.status, 'check');
assert.equal(computeValidation(hi, 'u1', [proj('p1', 70), proj('p2', 80)], []).teamwork.status, 'confirmed');
// someone else's project is not evidence
assert.equal(computeValidation(hi, 'u2', [proj('p1', 40), proj('p2', 50)], []).teamwork.status, 'none');

assert.equal(isSectionComplete(4, { regions: ['Sidoarjo', 'Sidoarjo', 'Gresik'], placeTypes: ['UMKM'], careerTarget: 'x' }), false);
assert.equal(isSectionComplete(4, { regions: ['Sidoarjo', 'Gresik'], placeTypes: ['UMKM'], careerTarget: 'x' }), false);
assert.equal(isSectionComplete(4, { regions: ['Sidoarjo', 'Surabaya', 'Gresik'], placeTypes: ['UMKM'], careerTarget: 'x' }), true);
assert.equal(isSectionComplete(2, fill(3, 67)), true);
assert.equal(isSectionComplete(2, {}), false);

// submit: incomplete answers are rejected; a retake moves the previous result into history
const full: Answers = { ...interest, regions: ['Sidoarjo', 'Surabaya', 'Gresik'], placeTypes: ['UMKM'], careerTarget: 'x' };
assert.throws(() => completeProfile(null, 'u1', { ...full, a_tech1: undefined as unknown as number }, '2026-12-11'));
const first = completeProfile(null, 'u1', full, '2026-12-01');
assert.equal(first.status, 'completed');
assert.deepEqual(first.history, []);
const second = completeProfile({ ...first, draftAnswers: full }, 'u1', { ...full, i4: 5 }, '2026-12-11');
assert.deepEqual(second.history.at(-1)?.scores, first.scores);
assert.deepEqual(second.history.at(-1)?.topDtp, first.dtpFit!.slice(0, 3).map((f) => f.code));
assert.deepEqual(second.history.at(-1)?.regions, first.regions);
assert.equal(second.draftAnswers, undefined);
assert.equal(second.completedAt, '2026-12-11');

console.log('skill scoring ok');
