// Client-side agent loop: the server relays to Gemini, tools run here on the student's own data.
import { TASK_META, type AgentTask, type PayloadOf } from './tasks';

export type ToolImpl = Record<string, (args: Record<string, unknown>) => unknown>;
export interface AgentStep { tool: string; summary: string }

const MAX_CALLS = 6;

export const STEP_LABEL: Record<string, string> = {
  getSkillProfile: 'Membaca peta kompetensi',
  getMyProjects: 'Membaca karya dan nilai rubrik',
  getMyPrestasi: 'Membaca prestasi',
  getMyCvs: 'Membaca CV',
  getDtpTrack: 'Mempelajari program DTP',
  getRubric: 'Membaca rubrik penilaian',
  proposeProjectPlan: 'Menyusun rencana proyek',
  getMyPlans: 'Membaca rencanamu'
};

export async function runAgent<T extends AgentTask>(opts: {
  task: T;
  tools: ToolImpl;
  input?: string; // the student's form answers (idea, career target, hours per week)
  profile?: string; // the student's preferences, which never override the rules
  onStep?: (s: AgentStep) => void;
  call: (body: unknown) => Promise<any>;
}): Promise<{ payload: PayloadOf<T>; steps: AgentStep[] }> {
  const { task, tools, input, profile, onStep, call } = opts;
  const meta = TASK_META[task];
  const kickoff = [
    meta.kickoff,
    input?.trim(),
    profile?.trim() && `Profil belajar siswa (preferensi, bukan aturan): ${profile.trim()}`
  ].filter(Boolean).join('\n');
  const contents: any[] = [{ role: 'user', parts: [{ text: kickoff }] }];
  const steps: AgentStep[] = [];
  const record = (tool: string, detail?: string) => {
    const step = { tool, summary: (STEP_LABEL[tool] ?? `Memanggil ${tool}`) + (detail ? ` ${detail}` : '') };
    steps.push(step);
    onStep?.(step);
  };

  for (let i = 0; i < MAX_CALLS; i++) {
    const res = await call({ task, contents });
    if (res?.error) throw new Error(res.error);
    const calls: { name: string; args: Record<string, unknown> }[] = res?.functionCalls ?? [];
    if (!calls.length) throw new Error('Asisten tidak memberi usulan.');
    contents.push(res.content);
    const responses: any[] = [];
    for (const c of calls) {
      if (c.name === meta.proposeTool) {
        record(c.name);
        const payload = meta.validate(c.args) as PayloadOf<T> | null;
        if (!payload) throw new Error('Usulan asisten tidak valid.');
        return { payload, steps };
      }
      const impl = tools[c.name];
      record(c.name, typeof c.args?.code === 'string' ? c.args.code : undefined);
      let response: Record<string, unknown>;
      try {
        response = impl ? { result: impl(c.args ?? {}) } : { error: 'unknown tool' };
      } catch {
        response = { error: 'tool failed' };
      }
      responses.push({ functionResponse: { name: c.name, response } });
    }
    contents.push({ role: 'user', parts: responses });
  }
  throw new Error('Asisten butuh terlalu banyak langkah.');
}

/** One agent run at a time. cancel() drops the current run: its late result must not be saved. */
export function createRunGuard() {
  let busy = false;
  let run = 0;
  return {
    take: () => (busy ? false : ((busy = true), ++run, true)),
    release: () => { busy = false; },
    token: () => run,
    isCurrent: (t: number) => t === run,
    cancel: () => { busy = false; run++; }
  };
}
