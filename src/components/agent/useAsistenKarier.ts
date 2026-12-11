import { useEffect, useRef, useState } from 'react';
import { INITIAL_AGENT_PROPOSALS, SHOW_SEED } from '../../data/mockSeed';
import { useAgentProposals } from '../../context/useAgentProposals';
import { useAgentBrief } from '../../context/useAgentBrief';
import { createRunGuard, runAgent, type AgentStep } from '../../lib/agent/runAgent';
import { nextStatus, planRequestText, taskKey, type AgentTask, type MilestoneKey, type PayloadOf, type PlanInput } from '../../lib/agent/tasks';
import { buildTools, type ToolContext } from '../../lib/agent/tools';
import { auth } from '../../firebase';

const postAgent = async (body: unknown) => {
  const token = await auth.currentUser?.getIdToken();
  const res = await fetch('/api/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body)
  });
  return res.json().catch(() => ({ error: 'Kiki sedang tidak bisa dihubungi. Coba lagi.' }));
};

export type { PlanInput };
export const MAX_PLANS = 10;

// Demo without a Gemini key (dev/emulator only, never real AI output): the sample plan.
const noKey = (err: unknown) => SHOW_SEED && err instanceof Error && err.message.includes('GEMINI_API_KEY');
const SEED = INITIAL_AGENT_PROPOSALS[0];

/** Kiki designs project plans: one run at a time; closing the form cancels the run and saves nothing. */
export function useAsistenKarier(ctx: Omit<ToolContext, 'plans'>) {
  const store = useAgentProposals(ctx.user.uid);
  const brief = useAgentBrief(ctx.user.uid);
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [error, setError] = useState<string | null>(null);
  const guard = useRef(createRunGuard()).current;
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;
  const plansRef = useRef(store.plans);
  plansRef.current = store.plans;

  const canCreate = store.plans.length < MAX_PLANS;

  /**
   * One agent task. null = cancelled or failed (error set); 'demo' = no Gemini key in a dev/emulator demo.
   * hold: keep the run busy after success so the caller can save first; the caller then calls finish(token).
   */
  const runTask = async <T extends AgentTask>(task: T, input: PlanInput, hold = false): Promise<{ payload: PayloadOf<T>; steps: AgentStep[]; token: number } | 'demo' | null> => {
    if (!guard.take()) return null;
    const token = guard.token();
    let ok = false;
    setRunning(true);
    setSteps([]);
    setError(null);
    try {
      const r = await runAgent({
        task,
        tools: buildTools({ ...ctxRef.current, plans: plansRef.current }),
        input: planRequestText(input),
        profile: brief.text,
        onStep: (s) => guard.isCurrent(token) && setSteps((x) => [...x, s]),
        call: postAgent
      });
      ok = guard.isCurrent(token);
      return ok ? { ...r, token } : null;
    } catch (err) {
      if (!guard.isCurrent(token)) return null;
      if (noKey(err)) return 'demo';
      setError(err instanceof Error ? err.message : 'Kiki gagal merancang. Coba lagi.');
      return null;
    } finally {
      if (!(hold && ok)) finish(token);
    }
  };
  const finish = (token: number) => {
    if (!guard.isCurrent(token)) return;
    guard.release();
    setRunning(false);
  };

  const createPlan = async (input: PlanInput): Promise<string | null> => {
    if (!canCreate) {
      setError(`Kamu sudah punya ${MAX_PLANS} rencana. Hapus rencana lama dulu.`);
      return null;
    }
    const uid = ctxRef.current.user.uid; // a persona switch mid-run cancels it; never save under another student
    const r = await runTask('plan', input, true);
    if (!r) return null;
    const { payload: base, steps } = r === 'demo' ? { payload: SEED.payload, steps: SEED.steps } : r;
    // The project stays the student's own words; Kiki only adds the plan around it.
    const payload = { ...base, title: input.title.trim(), problem: input.problem.trim(), careerTarget: input.careerTarget.trim(), hoursPerWeek: input.hoursPerWeek };
    if (r !== 'demo' && !guard.isCurrent(r.token)) return null;
    try {
      return await store.create({ uid, kind: 'projectPlan', status: 'active', steps, payload, createdAt: new Date().toISOString(), progress: {} });
    } catch {
      setError('Rencana gagal disimpan. Coba lagi.');
      return null;
    } finally {
      if (r !== 'demo') finish(r.token);
    }
  };

  const toggleTask = async (planId: string, milestone: MilestoneKey, index: number, done: boolean) => {
    const plan = store.get(planId);
    if (!plan) return;
    const progress = { ...plan.progress, [taskKey(milestone, index)]: done };
    try {
      await store.update(planId, { progress, status: nextStatus(plan.payload, progress) });
    } catch {
      setError('Centang gagal disimpan. Coba lagi.');
    }
  };

  const removePlan = async (planId: string) => {
    try {
      await store.remove(planId);
    } catch {
      setError('Rencana gagal dihapus. Coba lagi.');
    }
  };

  const cancel = () => {
    guard.cancel();
    setRunning(false);
    setSteps([]);
  };
  // Another student (persona switch, sign-out) must never receive this run's result.
  useEffect(() => cancel, [ctx.user.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    plans: store.plans,
    loading: store.loading,
    ctx,
    brief,
    running,
    steps,
    error,
    clearError: () => setError(null),
    canCreate,
    createPlan,
    toggleTask,
    removePlan,
    cancel
  };
}

export type AsistenKarier = ReturnType<typeof useAsistenKarier>;
