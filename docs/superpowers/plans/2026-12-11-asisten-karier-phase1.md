# Asisten Karier, Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the agent runtime: a `/api/agent` Gemini function-calling endpoint and a client tool loop, plus the private `agentProposals` store and an "Asisten Karier" inbox tab. The first task to use it is task 1, **Rencana pengembangan**, which is triggered proactively after the questionnaire, approved by the student and tracked as to-dos in Peta Kompetensi.

**Architecture:**

- The server only talks to Gemini; it has no data access and runs no tools.
- The client runs read-only tools on data it has already loaded, loops for at most 6 steps, and stops when the model calls the propose tool. That call becomes a pending proposal in Firestore.
- Approving a proposal changes only its status. For task 1, approval turns the plan into checkable to-dos (`progress`).

**Tech Stack:** Express (`server.ts`), `@google/genai` 2.32 (function calling, `FunctionCallingConfigMode.ANY`), React 19, TypeScript, Firestore, Tailwind 4.

**Spec:** `docs/superpowers/specs/2026-12-11-asisten-karier-design.md`

## Global Constraints

- No new dependencies. Gemini uses `GEMINI_API_KEY` and the model string already used in `server.ts` (`'gemini-3.8-flash'`).
- The agent never writes data. Only the student's approval writes, and only through `agentProposals` status and `progress`.
- Tools are read-only and see only the signed-in student's own data.
- The agent loop has at most 6 model calls. If it reaches the limit without a propose call, the run fails with a visible error.
- No canned fake output when Gemini fails: show the error and a "Coba lagi" button.
- UI copy is in Indonesian.
- Dashboard style: borderless white `rounded-panel`, `font-medium` headings, `zinc-900` for active states, brand red used sparingly.
- `npm run lint` passes. Pure logic gets assert-based self-checks run with `npx tsx`. Rules get checks in `scripts/test-rules.sh`.
- Commit only when the user asks. Plan commit steps are checkpoints.

## Review Focus

1. **Gemini returns plain text instead of a function call** (mode ANY should prevent it, but it can happen). The runner must fail cleanly with "Asisten tidak memberi usulan". Tested in Task 2.
2. **The model calls an unknown tool, or a tool with bad args.** The runner answers with a function response `{ error }` and continues, without crashing. Tested in Task 2.
3. **The propose payload is malformed** (missing weeks, empty tasks). `validatePlan` rejects it and the run fails visibly. Tested in Task 2.
4. **A dashboard reload while a proactive run is in flight, or a second tab open.** No duplicate pending proposal for the same `triggerKey`: the runner re-checks before it writes. Tested in Task 3 (`shouldRun`).
5. **The student rejects a proposal.** The same trigger must not re-run automatically. Tested in Task 3.

---

### Task 1: Server endpoint `/api/agent`

**Files:**
- Modify: `server.ts`. Add the route next to `/api/chat`.

**Interfaces:**
- Produces: `POST /api/agent`.
  - Body: `{ task: 1, contents: Content[] }`.
  - Response: `{ content: Content, functionCalls: { name: string; args: Record<string, unknown> }[] }`, or `{ error: string }` with status 4xx/5xx.
- Server-side registry `AGENT_TASKS: Record<number, { system: string; tools: FunctionDeclaration[] }>`. Phase 1 has only task 1.
- Persona system instruction (Indonesian), shared by all tasks:
  - Asisten Karier, a mentor for SMK Telkom Sidoarjo students.
  - Uses only data from tools, and cites real titles and scores.
  - Says "belum ada bukti", never "lemah".
  - Never decides for the student.
  - Must finish by calling the task's propose tool.
- Read tool declarations: `getSkillProfile`, `getMyProjects`, `getMyPrestasi`, `getDtpTrack { code: string }`, `getRubric`. All take no args except `getDtpTrack`.
- Propose tool `proposeDevelopmentPlan`, with a parameters schema:
  ```
  { summary: string,                       // 1-2 sentences, why this plan
    focusAxis: enum of the 7 SkillAxis keys,
    weeks: [{ week: 1..4, goal: string, tasks: string[] (2-4) }] (exactly 4),
    projectIdea: { title: string, description: string, skillsTrained: string[] },
    reasons: string[] (2-4, each citing data) }
  ```

- [ ] **Step 1: Implement the route.**
  - 400 if `task` is unknown or `contents` is not an array.
  - 503 with `{ error: 'Asisten belum aktif: GEMINI_API_KEY belum diatur.' }` when `apiKey` is empty.
  - Rate limit: a simple in-memory `Map<ip, number[]>`, 20 requests per 10 minutes. Return 429 when exceeded.
  - Call `ai.models.generateContent({ model, contents, config: { systemInstruction, temperature: 0.4, tools: [{ functionDeclarations }], toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.ANY } } } })`.
  - Return `{ content: response.candidates?.[0]?.content, functionCalls: response.functionCalls ?? [] }`.
  - On throw, return 502 `{ error: 'Asisten sedang tidak bisa dihubungi.' }` and log the error.
- [ ] **Step 2: Verify.**
  - Run `npm run lint`. Expected: no output.
  - With the dev server running, run `curl -s -X POST localhost:3000/api/agent -H 'Content-Type: application/json' -d '{"task":1,"contents":[{"role":"user","parts":[{"text":"Mulai."}]}]}'`.
  - Expected: JSON whose `functionCalls[0].name` is one of the read tools.

### Task 2: Client agent runner and task-1 validation

**Files:**
- Create: `src/lib/agent/runAgent.ts`
- Create: `src/lib/agent/tasks.ts`
- Create: `scripts/check-agent.ts`

**Interfaces:**
- Consumes: the `/api/agent` contract from Task 1.
- Produces, in `tasks.ts`:
  - `type AgentTask = 1`
  - `TASK_META: Record<AgentTask, { label: 'Rencana pengembangan'; proposeTool: 'proposeDevelopmentPlan'; kickoff: string }>`. `kickoff` is the first user message, in Indonesian.
  - `interface DevelopmentPlan`, matching the schema in Task 1.
  - `validatePlan(x: unknown): DevelopmentPlan | null`. Accepts only exactly 4 weeks, numbered 1–4, each with 1–5 non-empty tasks; a non-empty `summary`; and a valid `focusAxis`.
- Produces, in `runAgent.ts`:
  - `type ToolImpl = Record<string, (args: Record<string, unknown>) => unknown>`
  - `interface AgentStep { tool: string; summary: string }`
  - `runAgent(opts: { task: AgentTask; tools: ToolImpl; feedback?: string; onStep?: (s: AgentStep) => void; call?: (body: unknown) => Promise<unknown> }): Promise<{ payload: DevelopmentPlan; steps: AgentStep[] }>`
    - `call` defaults to a POST to `/api/agent`. Tests inject a fake.
    - `feedback` is appended to the kickoff as "Masukan siswa: …", for "Ubah".
    - Per step:
      - Append the model `content`.
      - For each function call:
        - If it is the propose tool: validate the payload. If invalid, throw `Error('Usulan asisten tidak valid.')`; otherwise return.
        - If it is a known read tool: run it and append `{ functionResponse: { name, response: { result } } }`.
        - If it is unknown: append `{ functionResponse: { name, response: { error: 'unknown tool' } } }`.
    - No function calls: throw `Error('Asisten tidak memberi usulan.')`.
    - More than 6 calls: throw `Error('Asisten butuh terlalu banyak langkah.')`.
    - Step summaries are human-readable, from a `STEP_LABEL` map. Example: `getSkillProfile` → "Membaca peta kompetensi".

- [ ] **Step 1: Write the failing self-check** `scripts/check-agent.ts`, using `node:assert/strict` and a fake `call` that replays scripted responses:
  - Read then propose (a valid plan): returns the payload, and `steps.map(s=>s.tool)` deep-equals `['getSkillProfile','proposeDevelopmentPlan']`.
  - The read tool's result appears in the second request's `contents` as a `functionResponse`.
  - An unknown tool, then propose: succeeds, and the unknown tool got `{ error: 'unknown tool' }`.
  - A text-only response (empty `functionCalls`): rejects with `/tidak memberi usulan/`. *(Review Focus 1)*
  - 7 read calls in a row: rejects with `/terlalu banyak langkah/`.
  - Propose with 3 weeks: rejects with `/tidak valid/`. `validatePlan` with an empty task string returns `null`. *(Review Focus 2, 3)*
  - Ends with `console.log('agent ok')`.
- [ ] **Step 2:** Run `npx tsx scripts/check-agent.ts`. Expected: it fails because the module is missing.
- [ ] **Step 3:** Implement `tasks.ts` and `runAgent.ts`.
- [ ] **Step 4:** Run `npx tsx scripts/check-agent.ts && npm run lint`. Expected: `agent ok`, then no lint output.

### Task 3: Proposals store: types, rules, hook, triggers and seed

**Files:**
- Modify: `src/types.ts`. Add `AgentProposal`.
- Modify: `firestore.rules` and `scripts/test-rules.sh`
- Create: `src/context/useAgentProposals.ts`
- Create: `src/lib/agent/triggers.ts`. Its self-check goes in `scripts/check-agent.ts`.
- Modify: `src/data/mockSeed.ts` and `scripts/seed-emulator.ts`

**Interfaces:**
- `AgentProposal`:
  ```
  { id: string; uid: string; task: 1; trigger: string; triggerKey: string;
    status: 'pending'|'approved'|'rejected'; steps: AgentStep[]; payload: DevelopmentPlan;
    createdAt: string; decidedAt?: string; progress?: Record<string, boolean>; revisedFrom?: string }
  ```
- `triggers.ts`:
  - `detectTriggers(p: SkillProfile | null, proposals: AgentProposal[]): { task: 1; trigger: string; triggerKey: string }[]`
    - Phase 1 has one trigger. When `p?.status === 'completed'`, it yields `{ task: 1, trigger: 'Kuesioner kompetensi selesai', triggerKey: 'skill:' + p.completedAt }`.
  - `shouldRun(triggerKey, proposals): boolean`. False if any proposal, in any status, already has that `triggerKey`. *(Review Focus 4, 5)*
- `useAgentProposals(uid)` returns:
  - `proposals`: newest first
  - `loading`
  - `create(p: Omit<AgentProposal,'id'>): Promise<string>`
  - `decide(id, status: 'approved'|'rejected'): Promise<void>`
  - `setProgress(id, key: string, done: boolean): Promise<void>`
  - Implementation notes:
    - Query is `where('uid','==',uid)`, then sort on the client.
    - `create` writes with `addDoc`, after re-checking `shouldRun` against the latest snapshot.
    - With `SHOW_SEED` and no docs, it returns seed proposals for that uid.
- Rules for `match /agentProposals/{id}`:
  - `read: if isAdmin() || (isSignedIn() && resource.data.uid == request.auth.uid)`
  - `create: if isSignedIn() && request.resource.data.uid == request.auth.uid && request.resource.data.status == 'pending' && request.resource.data.task in [1,2,3,4]`
  - `update: if isSignedIn() && resource.data.uid == request.auth.uid && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status','decidedAt','progress']) && request.resource.data.status in ['pending','approved','rejected']`
  - `delete: if false`
- Seed: `INITIAL_AGENT_PROPOSALS`, with 1 pending task-1 proposal for `siswa_muhammad_rizky`.
  - Its `triggerKey` matches Rizky's seed skill profile.
  - The plan is hand-written and plausible: focus `communication`, citing Rizky's real seed scores.
  - Steps list the 4 reads plus the propose call.
  - Seeded through `putDoc('agentProposals', id, …)`.

- [ ] **Step 1: Self-check for triggers** (extend `scripts/check-agent.ts`):
  - No profile: `[]`.
  - Completed profile: 1 trigger with key `skill:<completedAt>`.
  - `shouldRun` is false when a rejected proposal has that key, and true when none does.
- [ ] **Step 2:** Run `npx tsx scripts/check-agent.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `triggers.ts` and the types. Then run the self-check again. Expected: `agent ok`.
- [ ] **Step 4: Rules and rule checks.** Use the doc id of the seeded proposal `$AP`:
  - `"siswa read own proposal (200)"`
  - `"other siswa read proposal (403)"` (use `$S2`)
  - `"siswa approve own proposal (200)"`: PATCH `status=approved`
  - `"siswa edit proposal payload (403)"`: PATCH `trigger`
  - `"siswa set invalid proposal status (403)"`
- [ ] **Step 5: Run rules tests.** The running preview emulator does not reload rules, so restart the `showcase-local` preview first (it re-seeds). Then run `bash scripts/test-rules.sh`. Expected: every label's code matches.
- [ ] **Step 6:** Implement `useAgentProposals`, the seed, and the seed loop. Run `npm run lint`. Expected: no output.

### Task 4: UI: running an agent, proposal card, inbox tab and Peta Kompetensi plan

**Files:**
- Create: `src/lib/agent/tools.ts`. `buildTools(ctx)` maps tool names to closures over the student's data.
- Create: `src/components/agent/useRunAgent.ts`
- Create: `src/components/agent/ProposalCard.tsx`
- Create: `src/components/agent/AgentInboxTab.tsx`
- Modify: `src/components/skill/SkillMapTab.tsx` (plan section)
- Modify: `src/components/StudentWorkspace.tsx` (tab `'agent'` and the proactive trigger effect)

**Interfaces:**
- `buildTools({ user, skillProfile, projects, achievements }): ToolImpl`. Every tool returns trimmed JSON:
  - `getMyProjects`: own projects only, with `{ title, category, status, finalScore, rubricScores, competencyFeedback }`.
  - `getMyPrestasi`: own, approved prestasi only.
  - `getDtpTrack({code})`: from `MASTER_DTP_TRACKS`, returning titles only (no icons).
  - `getRubric`: from `RUBRIC`.
- `useRunAgent()` returns `{ running: boolean; steps: AgentStep[]; error: string | null; run(task, trigger, triggerKey, feedback?, revisedFrom?): Promise<void> }`. It calls `runAgent` and then `create`. If `revisedFrom` is given, it also calls `decide(revisedFrom, 'rejected')`.
- `ProposalCard: React.FC<{ proposal: AgentProposal; onApprove; onReject; onRevise: (feedback: string) => void; busy?: boolean }>`
  - Header: task label, trigger and date, and a status text with a dot.
  - Body: the plan summary, the 4 weeks (goal and tasks), the project idea, and "Kenapa ini?" with the reasons.
  - A collapsible "Langkah asisten" list of the steps.
  - Pending proposals show actions: **Setujui** (`PrimaryButton`), **Ubah** (opens a textarea "Apa yang ingin diubah?" and calls `onRevise`), and **Tolak**.
- `AgentInboxTab`:
  - Intro panel: what the agent reads, that it never changes data without approval, and the model name.
  - While a run is in progress: a live steps panel, with a spinner on the current step.
  - Sections: "Menunggu persetujuan", then "Riwayat".
  - Error: the message and "Coba lagi".
- `SkillMapTab` plan section, below the competency panel:
  - Approved task-1 proposal: "Rencana pengembangan", with weeks as checkbox lists bound to `progress` (key `w<week>-<i>`) and a progress count.
  - Pending one: a compact `ProposalCard`.
  - None: the button "Minta Asisten menyusun rencana", which runs task 1 with the trigger "Diminta siswa" and the key `manual:<timestamp>`.
- `StudentWorkspace`:
  - Add `'agent'` to `SidebarTab`, with the dock item `{ label: 'Asisten Karier', icon: Sparkles }`.
  - Add an effect: once proposals and the skill profile have loaded, run `detectTriggers`, and for each trigger where `shouldRun` is true, call `run(...)` once. Guard with a ref so it runs once per mount.

- [ ] **Step 1:** Implement `tools.ts` and `useRunAgent`. Run `npm run lint`. Expected: no output.
- [ ] **Step 2:** Implement `ProposalCard` and `AgentInboxTab`, and wire the tab. Run `npm run lint`.
- [ ] **Step 3:** Add the plan section in `SkillMapTab` and the proactive effect. Run `npm run lint`.
- [ ] **Step 4: Preview check, as Rizky.**
  - The Asisten Karier tab shows the seeded pending plan with its steps.
  - "Setujui" moves the plan to Riwayat, and Peta Kompetensi shows the to-do weeks. Ticking one persists after a reload.
  - "Minta Asisten menyusun rencana" runs live (steps appear one by one) and produces a new pending proposal. This needs Gemini: if `/api/agent` returns 503/502, the error and "Coba lagi" show instead.
  - "Ubah" with feedback creates a revised proposal, and the old one becomes rejected.
- [ ] **Step 5:** Commit checkpoint.
