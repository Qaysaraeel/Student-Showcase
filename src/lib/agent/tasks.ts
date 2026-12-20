// Asisten Karier task metadata and payload validation (client side).
import type { AgentProposal, SkillAxis } from '../../types';

export type MilestoneKey = 'riset' | 'rancang' | 'bangun' | 'pamerkan';
export const MILESTONES: { key: MilestoneKey; label: string }[] = [
  { key: 'riset', label: 'Riset' },
  { key: 'rancang', label: 'Rancang' },
  { key: 'bangun', label: 'Bangun' },
  { key: 'pamerkan', label: 'Pamerkan' }
];

export interface PlanTask { text: string; hours: number }
export interface Milestone { key: MilestoneKey; title: string; goal: string; tasks: PlanTask[] }
export interface ProjectPlan {
  title: string;
  problem: string;
  summary: string;
  careerTarget: string;
  hoursPerWeek: 2 | 4 | 6;
  stack: string[];
  skillsTrained: SkillAxis[];
  milestones: Milestone[];
  reasons: string[];
}
export type AgentTask = 'plan';
export type PayloadOf<T extends AgentTask> = T extends 'plan' ? ProjectPlan : never;

/** What the student decides before Kiki plans: the project is theirs, Kiki only designs the steps. */
export interface PlanInput {
  title: string;
  problem: string;
  dtp: string;
  users: string;
  tools?: string;
  careerTarget: string;
  hoursPerWeek: 2 | 4 | 6;
}
export const PLAN_LIMITS = { title: 80, problem: 300, users: 120, tools: 120 } as const;

export const planRequestText = (i: PlanInput) =>
  [
    `Judul proyek: ${i.title.trim().slice(0, PLAN_LIMITS.title)}`,
    `Masalah yang diselesaikan: ${i.problem.trim().slice(0, PLAN_LIMITS.problem)}`,
    `Bidang DTP: ${i.dtp.trim()}`,
    `Pengguna: ${i.users.trim().slice(0, PLAN_LIMITS.users)}`,
    i.tools?.trim() && `Teknologi pilihan siswa: ${i.tools.trim().slice(0, PLAN_LIMITS.tools)}`,
    `Target karier: ${i.careerTarget.trim()}`,
    `Waktu per minggu: ${i.hoursPerWeek} jam`
  ]
    .filter(Boolean)
    .join('\n');

export const AXIS_KEYS: SkillAxis[] = ['technical', 'problemSolving', 'creativity', 'communication', 'teamwork', 'planning', 'learning'];
const HOURS = [2, 4, 6];
const text = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const texts = (x: unknown, min: number, max: number): x is string[] =>
  Array.isArray(x) && x.length >= min && x.length <= max && x.every(text);

/** Returns a clean copy (unknown keys dropped, text trimmed) or null. */
export function validateProjectPlan(x: unknown): ProjectPlan | null {
  const p = x as ProjectPlan | null;
  if (!p || ![p.title, p.problem, p.summary, p.careerTarget].every(text)) return null;
  if (!HOURS.includes(p.hoursPerWeek) || !texts(p.stack, 1, 8) || !texts(p.reasons, 1, 4)) return null;
  if (!Array.isArray(p.skillsTrained) || p.skillsTrained.length < 1 || p.skillsTrained.length > 3 || !p.skillsTrained.every((a) => AXIS_KEYS.includes(a))) return null;
  if (!Array.isArray(p.milestones) || p.milestones.length !== 4) return null;
  const milestones: Milestone[] = [];
  for (const [i, m] of p.milestones.entries()) {
    if (m?.key !== MILESTONES[i].key || !text(m.title) || !text(m.goal) || !Array.isArray(m.tasks) || m.tasks.length < 2 || m.tasks.length > 5) return null;
    if (!m.tasks.every((t) => text(t?.text) && typeof t.hours === 'number' && t.hours >= 0.5 && t.hours <= 10)) return null;
    milestones.push({ key: m.key, title: m.title.trim(), goal: m.goal.trim(), tasks: m.tasks.map((t) => ({ text: t.text.trim(), hours: t.hours })) });
  }
  return {
    title: p.title.trim(),
    problem: p.problem.trim(),
    summary: p.summary.trim(),
    careerTarget: p.careerTarget.trim(),
    hoursPerWeek: p.hoursPerWeek,
    stack: p.stack.map((s) => s.trim()),
    skillsTrained: [...p.skillsTrained],
    milestones,
    reasons: p.reasons.map((r) => r.trim())
  };
}

export const taskKey = (m: MilestoneKey, i: number) => `${m}-${i}`;

export function planProgress(p: Pick<AgentProposal, 'payload' | 'progress'>) {
  const byMilestone = p.payload.milestones.map((m) => ({
    key: m.key,
    total: m.tasks.length,
    done: m.tasks.filter((_, i) => p.progress?.[taskKey(m.key, i)]).length
  }));
  return { byMilestone, done: byMilestone.reduce((s, m) => s + m.done, 0), total: byMilestone.reduce((s, m) => s + m.total, 0) };
}

/** 'done' once every task is ticked; unticking one goes back to 'active'. */
export function nextStatus(plan: ProjectPlan, progress: Record<string, boolean>): 'active' | 'done' {
  return plan.milestones.every((m) => m.tasks.every((_, i) => progress[taskKey(m.key, i)])) ? 'done' : 'active';
}

export const TASK_META: { [T in AgentTask]: { label: string; proposeTool: string; kickoff: string; validate: (x: unknown) => PayloadOf<T> | null } } = {
  plan: {
    label: 'Rencana proyek',
    proposeTool: 'proposeProjectPlan',
    kickoff: 'Rancang rencana proyek 4 milestone (Riset, Rancang, Bangun, Pamerkan) untuk proyek yang sudah ditentukan siswa berikut. Jangan mengganti ide, masalah, atau bidangnya.',
    validate: validateProjectPlan
  }
};
