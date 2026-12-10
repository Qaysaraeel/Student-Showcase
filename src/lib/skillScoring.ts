// Pure scoring for the Student Skill Mapping questionnaire. Self-check: scripts/check-skill-scoring.ts
// The questionnaire alone sets the scores; website evidence only sets a validation status per axis.
import { ABILITY_ITEMS, AXES, DTP_CODES, DTP_PROFILES, INTEREST_ITEMS, PKL_REGIONS, QUESTIONNAIRE_VERSION, SCENARIO_ITEMS } from '../data/skillQuestionnaire';
import type { Project, RubricCriteria, SkillAxis, SkillProfile } from '../types';
import type { UnifiedAchievement } from '../context/AchievementContext';

export type Answers = Record<string, number | string | string[]>;
export type AxisStatus = 'confirmed' | 'none' | 'check';
export type AxisScores = Record<SkillAxis, number>;

const num = (v: unknown) => (typeof v === 'number' ? v : NaN);
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const toPct = (likert: number) => ((likert - 1) / 4) * 100; // 1-5 -> 0-100
const axisLabel = (k: SkillAxis) => AXES.find((a) => a.key === k)?.label ?? k;

export function computeScores(a: Answers): AxisScores {
  const out = {} as AxisScores;
  for (const { key } of AXES) {
    const ability = mean(ABILITY_ITEMS.filter((i) => i.axis === key).map((i) => toPct(num(a[i.id]))));
    const scen = SCENARIO_ITEMS.find((s) => s.axis === key)!;
    const weight = scen.options[num(a[scen.id])]?.weight ?? 0;
    out[key] = Math.round(0.7 * ability + 0.3 * weight);
  }
  return out;
}

// DTP fit = 0.6 x interest + 0.4 x competence fit against the DTP's axis profile.
export function computeDtpFit(a: Answers, scores: AxisScores): { code: string; score: number; reason: string }[] {
  return DTP_CODES.map((code) => {
    const items = INTEREST_ITEMS.filter((i) => i.dtp.includes(code));
    const interest = mean(items.map((i) => toPct(num(a[i.id]))));
    const profile = Object.entries(DTP_PROFILES[code]) as [SkillAxis, number][];
    const competence = profile.reduce((s, [k, w]) => s + w * scores[k], 0);
    const topItem = [...items].sort((x, y) => num(a[y.id]) - num(a[x.id]))[0];
    const [topAxis] = [...profile].sort(([k1, w1], [k2, w2]) => w2 * scores[k2] - w1 * scores[k1])[0];
    return {
      code,
      score: Math.round(0.6 * interest + 0.4 * competence),
      reason: `minat ${topItem.short} tinggi, ${axisLabel(topAxis)} ${scores[topAxis]}`
    };
  }).sort((x, y) => y.score - x.score);
}

export const rankOf = (fit: { code: string }[], code: string) => fit.findIndex((f) => f.code === code) + 1;

// Rubric criterion that backs each axis; learning has none (prestasi points only).
const RUBRIC_FOR: Partial<Record<SkillAxis, keyof RubricCriteria>> = {
  technical: 'technicalExecution',
  problemSolving: 'technicalExecution',
  creativity: 'innovation',
  communication: 'presentationDocumentation',
  teamwork: 'teamCollaboration',
  planning: 'planning'
};
const PRESTASI_AXES: SkillAxis[] = ['technical', 'problemSolving', 'creativity', 'learning'];

export function computeValidation(scores: AxisScores, uid: string, projects: Project[], achievements: UnifiedAchievement[]) {
  const mine = projects.filter(
    (p) => p.status === 'approved' && p.assessment?.rubricScores && (p.authorId === uid || p.teamMembers?.some((m) => m.id === uid))
  );
  const prestasi = achievements.filter((x) => x.status === 'approved' && x.authorId === uid).length;
  const out = {} as Record<SkillAxis, { status: AxisStatus; evidence: number | null; points: number }>;
  for (const { key } of AXES) {
    const crit = RUBRIC_FOR[key];
    const rubric = crit ? mine.map((p) => p.assessment!.rubricScores[crit]) : [];
    const points = rubric.length + (PRESTASI_AXES.includes(key) ? prestasi : 0);
    const evidence = rubric.length ? Math.round(mean(rubric)) : null;
    const status: AxisStatus = points < 2 ? 'none' : evidence === null || evidence >= scores[key] - 15 ? 'confirmed' : 'check';
    out[key] = { status, evidence, points };
  }
  return out;
}

const answered = (a: Answers, id: string) => Number.isFinite(num(a[id]));

export function isSectionComplete(section: 1 | 2 | 3 | 4, a: Answers): boolean {
  if (section === 1) return INTEREST_ITEMS.every((i) => answered(a, i.id));
  if (section === 2) return ABILITY_ITEMS.every((i) => answered(a, i.id));
  if (section === 3) return SCENARIO_ITEMS.every((i) => answered(a, i.id));
  const regions = Array.isArray(a.regions) ? a.regions : [];
  const types = Array.isArray(a.placeTypes) ? a.placeTypes : [];
  return (
    regions.length === 3 &&
    new Set(regions).size === 3 &&
    regions.every((r) => PKL_REGIONS.includes(r)) &&
    types.length > 0 &&
    typeof a.careerTarget === 'string' &&
    a.careerTarget.trim().length > 0
  );
}

// Submit: score a complete answer set. A previous completed result moves into history.
export function completeProfile(prev: SkillProfile | null, uid: string, answers: Answers, now: string): SkillProfile {
  if (!([1, 2, 3, 4] as const).every((s) => isSectionComplete(s, answers))) throw new Error('Kuesioner belum lengkap.');
  const scores = computeScores(answers);
  const history = prev?.status === 'completed' && prev.scores && prev.completedAt
    ? [...prev.history, { completedAt: prev.completedAt, scores: prev.scores, topDtp: (prev.dtpFit ?? []).slice(0, 3).map((f) => f.code), regions: prev.regions ?? [] }]
    : prev?.history ?? [];
  return {
    uid,
    questionnaireVersion: QUESTIONNAIRE_VERSION,
    consentAt: prev?.consentAt ?? now,
    status: 'completed',
    answers,
    scores,
    dtpFit: computeDtpFit(answers, scores),
    regions: answers.regions as string[],
    placeTypes: answers.placeTypes as string[],
    careerTarget: String(answers.careerTarget ?? ''),
    learnGoal: String(answers.learnGoal ?? ''),
    pklWorries: String(answers.pklWorries ?? ''),
    completedAt: now,
    history
  };
}
