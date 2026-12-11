# Asisten Karier v2 (Kiki merancang rencana proyek) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the Asisten Karier tab into one flow. Kiki designs a project plan (4 milestones with checklists) from a short form. Each plan exports a `SKILL.md`, and each student gets one `<nama>.md`.

**Architecture:**

- Keep the Gemini function-calling loop:
  - the server is `agentServer.ts` at `/api/agent`
  - the client is `runAgent` in the browser, with read tools from `buildTools`
- Swap the old tasks (`1`, `replace`, chat) for two new ones:
  - `ideas`: returns 3 project ideas
  - `plan`: returns a `ProjectPlan`
- Plans are `agentProposals` docs with `kind: 'projectPlan'`, written by the browser and checked by Firestore rules.
- Both md files are built by pure functions from data. There is no extra AI call.

**Tech Stack:** React 19 + TypeScript + Vite + Tailwind 4, Firebase Firestore + rules, Express + `@google/genai`, `tsx` self-check scripts.

**Spec:** `docs/superpowers/specs/2026-12-11-rencana-proyek-kiki-design.md`

## Global Constraints

- **Model and calls:** model `gemini-3.8-flash`. The md files are built by code, with no Gemini call.
- **Private data never in either md file:**
  - email
  - NIS
  - teacher or revision notes
  - mentor names
  - unapproved karya or prestasi
- **Plan document shape:** `{ uid, kind: 'projectPlan', status: 'active' | 'done', steps, payload, createdAt, progress }`.
  - Keys of `progress` are `"<milestoneKey>-<taskIndex>"`.
- **Milestones:** exactly 4, in the order `riset`, `rancang`, `bangun`, `pamerkan`.
  - Each has 2–5 tasks; each task takes 0.5–10 hours.
- **Plan field limits:**
  - `stack`: 1–8 items
  - `skillsTrained`: 1–3 `SkillAxis` values
  - `reasons`: 1–4
  - `hoursPerWeek`: 2, 4 or 6
- **Ideas:** exactly 3, each `{ title, problem, fit }`. The student's own idea is max 300 characters.
- **Limits:**
  - max 10 plans per student
  - max 30 `/api/agent` runs per uid per day, held in memory
- **`SKILL.md`:**
  - filename `skill-<slug>.md`
  - frontmatter `name` (kebab, max 64 characters) and `description` (max 200 characters)
- **Student file:** filename is the first word of the display name that has more than 2 characters and does not end with `.`, lowercased, plus `.md`.
  - Plans go under "Rencana belajarku (dibuat siswa bersama Kiki)", separate from the verified data.
  - Self-assessment is labelled "Penilaian diri (kuesioner)".
- **UI copy:** Indonesian.
- **Style:** clean, with pixel accents only.
- **Typecheck:** `npm run lint` (`tsc --noEmit`) must pass after every task.
- **No commits:** the user commits manually.

## Review Focus

1. **A malformed AI response.** For example 3 milestones, a wrong key order, or 0 tasks. The run must fail with a readable error, and nothing is saved.
2. **The pop-up is closed while Kiki runs.** No plan is saved, and the next run is not blocked.
3. **Ticking the last task flips status to `done`; unticking flips it back to `active`.** A failed write must not leave the UI out of sync with the stored document.
4. **A student whose data has no approved karya, no prestasi and no questionnaire.** Both md builders must still produce a valid file, with no "undefined" text.
5. **An 11th plan, or a 31st run in a day.** It is blocked with a clear message.

Each of these gets a test in the task that owns the code: Tasks 1, 4, 5 and 2.

---

### Task 1: Plan types, validation and task metadata

**Files:**
- Modify: `src/lib/agent/tasks.ts` (replace `DevelopmentPlan`, `PlanTask`, `validatePlan`, `validateTask`, `AgentTask`, `TASK_META`)
- Modify: `src/types.ts:188-202` (`AgentProposal`)
- Modify: `src/lib/agent/runAgent.ts` (keep the loop; update `STEP_LABEL`; drop `choices` and `feedback`; add `input?: string`)
- Test: `scripts/check-agent.ts` (rewrite the plan and runner sections)

**Interfaces:**

- Produces in `tasks.ts`:
  - `MilestoneKey = 'riset'|'rancang'|'bangun'|'pamerkan'`
  - `MILESTONES: { key: MilestoneKey; label: string }[]` (labels Riset, Rancang, Bangun, Pamerkan)
  - `ProjectPlan` as in the spec
  - `ProjectIdea { title; problem; fit }`
  - `AgentTask = 'ideas' | 'plan'`
  - `PayloadOf<'ideas'> = ProjectIdea[]`, `PayloadOf<'plan'> = ProjectPlan`
  - `validateProjectPlan(x: unknown): ProjectPlan | null`
  - `validateIdeas(x: unknown): ProjectIdea[] | null`
  - `TASK_META[task] = { label, proposeTool, kickoff, validate }`
  - `planProgress(p: AgentProposal): { done: number; total: number; byMilestone: { key; done; total }[] }`
- Produces in `types.ts`:

  ```ts
  AgentProposal {
    id; uid; kind: 'projectPlan';
    status: 'active' | 'done';
    steps: { tool; summary }[];
    payload: ProjectPlan;
    createdAt: string;
    progress?: Record<string, boolean>;
  }
  ```

- Produces `runAgent({ task, tools, input?, profile?, onStep?, call })`. `input` is the form text appended to the kickoff.

- [ ] **Step 1: Write failing checks in `scripts/check-agent.ts`.** Base them on a valid `samplePlan` fixture (4 milestones, keys in order, 2 tasks each):
  - `validateProjectPlan(samplePlan)` deep-equals `samplePlan`, and unknown keys are dropped.
  - Each of these returns null:
    - 3 milestones
    - keys swapped
    - a milestone with 1 task
    - a task with `hours: 11`
    - `hoursPerWeek: 3`
    - `skillsTrained: ['flying']`
    - `stack: []`
  - `validateIdeas` accepts exactly 3 `{title, problem, fit}` and returns null for 2 ideas or for an idea with an empty `fit`.
  - `planProgress` on a plan with `progress: {'riset-0': true, 'bangun-1': true}` returns `{ done: 2, total: 8 }`, with `byMilestone[0].done === 1`.
  - `runAgent({ task: 'plan' })` with a fake `call` that answers one `getSkillProfile` call, then `proposeProjectPlan(samplePlan)`, returns the payload plus 2 steps.
  - The same fake answering `proposeProjectPlan` with 3 milestones rejects with `'Usulan asisten tidak valid.'` (Review Focus 1).
  - Remove the old checks for `validatePlan`, `replaceTaskAt`, `chatAgent`, `focusOptions`, `buildFindings` and `choicesText`.
- [ ] **Step 2: Run the checks and watch them fail.** Run `npx tsx scripts/check-agent.ts`. Expected: it fails to import `validateProjectPlan`.
- [ ] **Step 3: Implement the `tasks.ts`, `types.ts` and `runAgent.ts` changes above.**
  - `TASK_META.ideas.kickoff`: "Usulkan 3 ide proyek untuk siswa ini berdasarkan DTP, target karier, kompetensi dengan ruang tumbuh, dan waktu per minggunya."
  - `TASK_META.plan.kickoff`: "Rancang rencana proyek 4 milestone (Riset, Rancang, Bangun, Pamerkan) dari ide berikut, sesuai target karier dan waktu per minggu siswa."
  - `STEP_LABEL` adds `proposeProjectIdeas: 'Menyusun ide proyek'` and `proposeProjectPlan: 'Menyusun rencana proyek'`.
- [ ] **Step 4: Run the checks.** Run `npx tsx scripts/check-agent.ts`. Expected: it prints `check-agent: ok`. `npm run lint` will still fail in UI files until Task 6, which is expected. Note it in the ledger.
- [ ] **Step 5: Checkpoint.** Do not commit. The user commits manually, and the working tree holds other uncommitted work. Record the task result in the ledger.

### Task 2: Server tasks and daily limit

**Files:**
- Modify: `agentServer.ts`
  - `AGENT_TASKS`: drop `1`, `replace` and chat; add `ideas` and `plan`
  - drop the `proposeDevelopmentPlan` and `proposeTask` declarations and add `proposeProjectIdeas` and `proposeProjectPlan`
  - add the limit
- Delete: `src/lib/agent/chat.ts`, `src/lib/agent/planFlow.ts` (move `createRunGuard` into `src/lib/agent/runAgent.ts`)
- Test: `scripts/check-agent.ts`

**Interfaces:**

- Consumes: the `ProjectPlan` and `ProjectIdea` shapes from Task 1. The Gemini `parameters` schema mirrors their limits, with `minItems`/`maxItems` and `enum` for milestone keys and axes.
- Produces:
  - `agentRequestError(task, contents)`, unchanged signature, valid for `'ideas' | 'plan'`
  - `agentQuota(uid: string, now?: number): boolean`, which returns false after 30 calls in the last 24 hours for that uid
  - `/api/agent` answers 429 `{ error: 'Kiki sudah bekerja keras hari ini. Coba lagi besok.' }` when `agentQuota` is false
  - `createRunGuard` exported from `runAgent.ts`

- [ ] **Step 1: Write failing checks.**
  - `agentRequestError('plan', [{role:'user',parts:[{text:'x'}]}]) === null`
  - `agentRequestError(1, …)` returns `'Tugas asisten tidak dikenal.'`
  - `agentQuota` returns true for 30 calls of `'u1'` at `t0`, then false for the 31st (Review Focus 5)
  - `agentQuota('u2', t0)` still returns true
  - `agentQuota('u1', t0 + 86_400_001)` returns true again
- [ ] **Step 2: Run the checks and watch them fail.** Run `npx tsx scripts/check-agent.ts`. Expected: it fails because `agentQuota` is not exported.
- [ ] **Step 3: Implement the server change.**
  - Instructions name the tool that must end each task.
  - `plan` requires the milestone keys in order, tasks sized to `hoursPerWeek`, and reasons that cite real data.
  - `ideas` asks for problems a student can solve in 4 weeks.
  - Count against the quota only after `verifyUid` passes.
- [ ] **Step 4: Run the checks.** Run `npx tsx scripts/check-agent.ts`. Expected: it prints `check-agent: ok`.
- [ ] **Step 5: Checkpoint.** Do not commit. The user commits manually, and the working tree holds other uncommitted work. Record the task result in the ledger.

### Task 3: Firestore rules, seed and rules test

**Files:**
- Modify: `firestore.rules` (the `match /agentProposals/{id}` block)
- Modify: `src/data/mockSeed.ts` (`INITIAL_AGENT_PROPOSALS`: replace `ap_sample_rizky_plan` with a new-shape plan, keep the id; delete `SEED_REPLACEMENTS`)
- Modify: `scripts/test-rules.sh` (the agentProposals section)

**Interfaces:** Consumes the `AgentProposal` shape from Task 1.

**New rules:**

| Operation | Rule |
|---|---|
| read | `isAdmin() \|\| (isSignedIn() && resource.data.uid == request.auth.uid)` |
| create | Signed in, `uid == request.auth.uid`, `kind == 'projectPlan'`, `status == 'active'`, keys only `['uid','kind','status','steps','payload','createdAt','progress']`, `payload.milestones.size() == 4` |
| update | Owner; changed keys only `progress` and `status`; `status in ['active','done']` |
| delete | Owner (`resource.data.uid == request.auth.uid`) |

- [ ] **Step 1: Write the failing rules tests.** Replace the old agentProposals lines in `scripts/test-rules.sh` with:
  - siswa read own plan (200)
  - other siswa read (403)
  - siswa set `progress` (200)
  - siswa set status `done` (200)
  - siswa set status `pending` (403)
  - siswa change `payload` (403)
  - siswa change `kind` (403)
  - other siswa set progress (403)
  - siswa create plan with 3 milestones (403)
  - siswa create plan for another uid (403)
  - siswa delete own plan (200), run last
- [ ] **Step 2: Run the rules tests and watch them fail.** Run `npm run test:rules`. Expected: the new 200 cases for `done` and delete print 403.
- [ ] **Step 3: Implement the rules and the seed plan.** Seed Rizky's plan with:
  - title "Sortir Sampah AI Kantin"
  - careerTarget "AI Engineer", hoursPerWeek 4
  - stack `['Python','YOLO']`, skillsTrained `['creativity','technical']`
  - 4 milestones with 2–3 tasks each
  - progress `{'riset-0': true}`
- [ ] **Step 4: Run the rules tests.** Run `npm run test:rules`. Expected: every line shows its expected code. Also run `npx tsx scripts/check-agent.ts`, which must pass and checks that `validateProjectPlan(seedPlan.payload)` is not null.
- [ ] **Step 5: Checkpoint.** Do not commit. The user commits manually, and the working tree holds other uncommitted work. Record the task result in the ledger.

### Task 4: Markdown builders

**Files:**
- Create: `src/lib/agent/skillMd.ts`
- Modify: `src/lib/agent/aiBrief.ts`
  - becomes the student-file builder
  - remove `AI_GOALS`, `AiGoal` and the goal and request parts
- Test: `scripts/check-agent.ts`

**Interfaces:**

- Produces:
  - `buildSkillMd(plan: AgentProposal, user: UserProfile): string`
  - `skillMdFilename(plan: ProjectPlan): string` returns `skill-<slug>.md`
  - `slugify(s: string): string` (lowercase, ASCII, hyphens, max 64)
  - `firstName(displayName: string): string`. This is the rule from `StudentWorkspace` (`agentAvatar` default); move it here and import it there.
  - `buildStudentMd({ user, skillProfile, projects, achievements, plans, profileText }): string`
  - `studentMdFilename(user: UserProfile): string` returns `<firstName lowercased>.md`

- [ ] **Step 1: Write failing checks.** Use Rizky's seed data and the seed plan.

  `buildSkillMd`:
  - starts with `---\nname: sortir-sampah-ai-kantin\ndescription: Bantu Rizky mengerjakan proyek Sortir Sampah AI Kantin`
  - contains `- [x]` for `riset-0` and `- [ ]` for the other tasks
  - does not contain the user's email or `nis`

  `buildStudentMd`:
  - contains `Penilaian diri (kuesioner)` and `Rencana belajarku (dibuat siswa bersama Kiki)`
  - contains `Sortir Sampah AI Kantin`
  - never contains the user's email, `revisionNotes` text, or titles of non-approved projects. Assert against a fixture project with status `in_review`.

  Edge cases and names:
  - With `projects: []`, `achievements: []`, `skillProfile: null`, `plans: []`, the builder returns text containing `Belum ada` and no `undefined` (Review Focus 4).
  - `studentMdFilename({displayName:'M. Rizky Syahputra'}) === 'rizky.md'`
  - `skillMdFilename` of title "Sortir Sampah AI: Kantin!" returns `'skill-sortir-sampah-ai-kantin.md'`
- [ ] **Step 2: Run the checks and watch them fail.** Run `npx tsx scripts/check-agent.ts`. Expected: it fails to import from `skillMd`.
- [ ] **Step 3: Implement both builders.**
  - Reuse the existing verified-data sections and the prompt-injection guard line from `buildAiBrief`.
  - The `SKILL.md` body sections are:
    - Konteks
    - Proyek
    - Milestone & ceklis
    - Cara membantu: coach, do not do the work; simple Indonesian; follow the milestone order; ask before assuming
    - Batasan
- [ ] **Step 4: Run the checks.** Run `npx tsx scripts/check-agent.ts`. Expected: it prints `check-agent: ok`.
- [ ] **Step 5: Checkpoint.** Do not commit. The user commits manually, and the working tree holds other uncommitted work. Record the task result in the ledger.

### Task 5: Data hooks

**Files:**
- Modify: `src/context/useAgentProposals.ts`
  - `create` uses an auto id (`addDoc`) and no trigger dedupe
  - add `setProgress(id, key, value)` and `remove(id)`
  - `seedFor` and the listener keep only `kind === 'projectPlan'`
- Modify: `src/components/agent/useAsistenKarier.ts` (rewrite)
- Modify: `src/lib/agent/tools.ts`: `ToolContext.plan` becomes `plans: AgentProposal[]`, and `getActivePlan` becomes `getMyPlans` (title, progress per milestone)
- Modify: `src/lib/agent/triggers.ts`: keep only `detectTriggers(skillProfile, plans): boolean`, true when the questionnaire is completed and the student has no plans. Delete `shouldRun` and `proposalId`.
- Test: `scripts/check-agent.ts`

**Interfaces:**

- Produces `useAsistenKarier(ctx)` returning:
  - `plans` (newest first), `loading`, `running`, `steps`, `error`, `brief` (unchanged `useAgentBrief`)
  - `suggestIdeas(input: PlanInput): Promise<ProjectIdea[] | null>`
  - `createPlan(input: PlanInput & { idea: string }): Promise<string | null>`, which returns the new id
  - `cancel(): void`, which releases the guard so a late result is dropped (Review Focus 2)
  - `toggleTask(planId, key, done): Promise<void>`
  - `removePlan(planId): Promise<void>`
  - `canCreate: boolean`, false at 10 plans
- `PlanInput = { idea?: string; careerTarget: string; hoursPerWeek: 2 | 4 | 6 }`
- `nextStatus(plan, progress)` in `tasks.ts` returns `'done'` when every task key is true, else `'active'`.

- [ ] **Step 1: Write failing checks.**
  - `nextStatus(seedPlan, allTrue) === 'done'`; after unticking one, `nextStatus(...) === 'active'` (Review Focus 3).
  - `detectTriggers(completedProfile, []) === true`
  - `detectTriggers(completedProfile, [seedPlan]) === false`
  - `detectTriggers(null, []) === false`
  - `createRunGuard`: after `take()` and `cancel()`, a stale token check returns false. Add `token()`/`isCurrent(t)` to the guard if needed.
- [ ] **Step 2: Run the checks and watch them fail.** Run `npx tsx scripts/check-agent.ts`. Expected: it fails because `nextStatus` is not exported.
- [ ] **Step 3: Implement.**
  - `toggleTask` computes the new progress map and `nextStatus`, then writes `{ progress, status }` in one `updateDoc`. Update local state only after success. On failure, set `error` and keep the old state.
  - `createPlan` checks `canCreate`, runs the `plan` task with `input` text (idea, target and hours), and drops the result if the guard token changed. Otherwise it writes the document with `status: 'active'` and `progress: {}`.
  - Demo without a Gemini key: if `SHOW_SEED` is on and the error mentions `GEMINI_API_KEY`, `createPlan` writes a copy of the seed plan payload with the student's idea as the title, as the old hook did for replacements.
- [ ] **Step 4: Run the checks.** Run `npx tsx scripts/check-agent.ts`. Expected: it prints `check-agent: ok`.
- [ ] **Step 5: Checkpoint.** Do not commit. The user commits manually, and the working tree holds other uncommitted work. Record the task result in the ledger.

### Task 6: UI: Asisten Karier page, form, cards and detail

**Files:**
- Create: `src/components/agent/PlanForm.tsx`: the pop-up with the 3 fields, the idea cards step, and the live `StepList` with Kiki in the header
- Create: `src/components/agent/PlanDetail.tsx`: the detail pop-up
  - header with chips for stack and skills trained
  - vertical milestone stepper with checkboxes, the current milestone open
  - "Kenapa rencana ini" section
  - footer: Unduh SKILL.md and Salin; "Unggah ke Showcase" on Pamerkan
- Create: `src/components/agent/StudentMdCard.tsx`: actions Lihat (preview pop-up), Salin, Unduh, and Edit preferensi (textarea, `BRIEF_MAX`, `brief.save`)
- Modify: `src/components/agent/HistoryGrid.tsx`, renamed to `PlanGrid.tsx`
  - cover columns per milestone from `planProgress`
  - chips: Berjalan, Selesai
  - card menu: Unduh SKILL.md, Hapus with `confirm()`
  - a dashed "Buat rencana" card
  - opens `PlanDetail`
- Modify: `src/components/agent/AgentInboxTab.tsx`. The layout is:
  - the header with a "+ Buat rencana" button (disabled at 10 plans, with the hint "Hapus rencana lama dulu")
  - the `PlanGrid`, or the empty state
  - the `StudentMdCard`
  - the first-visit `AvatarPicker`, which stays
- Modify: `src/components/skill/SkillMapTab.tsx`. Replace `DevelopmentPlanSection` with a one-line link card: "Rencana aktifmu: <title> · x/y" with a Buka button, or "Buat rencana dengan Kiki".
- Modify: `src/components/agent/companion/CompanionMoments.tsx`. The nudge reads "Mau kurancang proyek pertamamu?" and is driven by `detectTriggers`; "Ayo" opens the form.
- Modify: `src/components/StudentWorkspace.tsx`
  - remove `bringToAi`, `AiGoal` and `planSessionRequested` / `aiRequest` plumbing
  - the `onAcceptPlan` nudge opens the form; pass `onUpload` to `AgentInboxTab`
- Delete:
  - `AgentChat.tsx`, `BringToAiPanel.tsx`, `ProfileCard.tsx`
  - `PlanSession.tsx`, `PlanBoard.tsx`, `ProposalCard.tsx` (move `StepList` into `PlanForm.tsx`)
  - `DevelopmentPlanSection.tsx`
  - `src/context/useAgentBrief.ts` stays; `src/lib/agent/planFlow.ts` is already gone

**Interfaces:** Consumes `useAsistenKarier` (Task 5), `buildSkillMd`/`skillMdFilename`/`buildStudentMd`/`studentMdFilename` (Task 4), and `MILESTONES`/`planProgress` (Task 1).

- [ ] **Step 1: Typecheck.** Run `npm run lint`. Expected: before the change, errors in the files listed above.
- [ ] **Step 2: Build the components and wiring above.**
  - All pop-ups use the pattern from `HistoryGrid`: overlay click to close, Esc to close, sticky header with X.
  - Closing `PlanForm` mid-run calls `cancel()`.
  - The idea step has "Ide lain", which calls `suggestIdeas` again.
  - Download uses `Blob` + `URL.createObjectURL`; copy uses `navigator.clipboard.writeText`, with a "Tersalin" state for 2 seconds.
- [ ] **Step 3: Typecheck again.** Run `npm run lint` and `npx tsx scripts/check-agent.ts`. Expected: both pass.
- [ ] **Step 4: Verify in the browser.**
  - Run `npm run dev:local` with `preview_start`.
  - Sign in as the sample siswa and open Asisten Karier. Check:
    - the seed plan card shows 1/n
    - opening it and ticking a task updates the card
    - Unduh SKILL.md downloads `skill-sortir-sampah-ai-kantin.md`
    - Lihat on `rizky.md` shows "Rencana belajarku"
    - "Buat rencana" with the idea empty shows 3 idea cards. With a key: real ideas. Without a key: the error text.
    - closing mid-run leaves no new card
  - Take one screenshot.
- [ ] **Step 5: Checkpoint.** Do not commit. The user commits manually, and the working tree holds other uncommitted work. Record the task result in the ledger.
