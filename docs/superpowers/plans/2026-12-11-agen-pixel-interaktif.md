# Agen Pixel & Asisten Karier Interaktif — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build three things:
- a code-drawn pixel avatar for each student
- a moment-based companion in the student dashboard
- a co-created plan flow (findings → quick choices → editable plan board) for Asisten Karier task 1

**Architecture:**
- Port the spike engine (`design/spike/agent-avatar/index.html`) to pure TS: `engine.ts` holds the parts, compose and pose functions, rendered by a small canvas component.
- A `CompanionProvider` context in the student dashboard exposes `say`, `goTo` and `act`. Features call it on their moments.
- The plan flow stays on the phase-1 runtime (`/api/agent`, `runAgent`, `agentProposals`). Additions:
  - choices in the kickoff text
  - per-task `hours` and `kind`
  - a `replaceTask` server task
  - a rule that lets the owner edit `payload` while a proposal is pending

**Tech Stack:** React 19, TypeScript, Tailwind 4, Firestore, Express + `@google/genai` 2.32. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-11-agen-pixel-interaktif-design.md`

## Global Constraints

- No new dependencies.
- Dashboard style: borderless white `rounded-panel`, `font-medium` headings, `zinc-900` for active states, brand red used sparingly.
- UI copy is in Indonesian.
- Every control is a real `<button>` or `<input>` with an accessible name, at least 44px, and keyboard-reachable.
- The character canvas is `aria-hidden`. Bubbles live in an `aria-live="polite"` region.
- `prefers-reduced-motion`: the companion never walks or jumps, and stays idle without blinking.
- No write without an explicit student action.
- Gemini is only called after a student action ("Ayo", "Susun rencana", "Ganti").
- Seeds keep the whole flow demoable without `GEMINI_API_KEY`. The seed-only "Ganti" replacement runs only when `SHOW_SEED` is true and `/api/agent` answers 503.
- `npm run lint` passes. Self-checks run with `npx tsx`. Rules checks go in `scripts/test-rules.sh` and run against a freshly seeded emulator: restart the `showcase-local` preview first.
- Commit only when the user asks.

## Review Focus

1. **Persona or avatar switch while the companion is mid-walk.** The walk target must be cancelled, and the companion must not point at an anchor that is gone. Pinned in Task 3 by `useCompanion.goTo` resolving to a no-op when the anchor is missing.
2. **Student edits a proposal after it is approved.** The rules must deny `payload` changes once status is not `pending`. Pinned in Task 5 rules checks.
3. **Gemini returns a plan that ignores the chosen hours.** Week totals over the budget are shown in amber, not silently accepted. Pinned in Task 5 by `weekHours`, with the board marking overflow.
4. **"Ganti" while another agent run is in progress.** The second action is ignored (the runner is busy) and the button shows as disabled. Pinned in Task 4 by the busy guard test.
5. **Reduced motion.** `pose(state, t, { reduced: true })` always returns the idle rest pose. Pinned in Task 1.

---

### Task 1: Pixel engine and `PixelAgent`

**Files:**
- Create: `src/components/agent/pixel/engine.ts` (pure, no DOM)
- Create: `src/components/agent/pixel/PixelAgent.tsx`
- Create: `scripts/check-pixel.ts`

**Interfaces:**
- `type AgentGender = 'm' | 'f'`
- `type AgentHair = 'neat' | 'spiky' | 'ponytail' | 'hijab'`
- `interface AgentAvatar { gender: AgentGender; hair: AgentHair; tone: 0 | 1 | 2; name: string }`
- `HAIRS: Record<AgentGender, { id: AgentHair; label: string }[]>`
  - m → Rapi, Jabrik
  - f → Kuncir, Hijab
- `DEFAULT_AVATAR: AgentAvatar`: m, neat, tone 0, name `'Asisten'`.
- `normalizeAvatar(x: unknown): AgentAvatar`. It falls back to defaults field by field, and forces the hair to belong to the gender (otherwise the gender's first hair). It trims the name to 1–20 characters; an empty name becomes `'Asisten'`.
- `type AgentPose = 'idle' | 'walk' | 'jump' | 'think' | 'wave' | 'point'`
- `pose(state: AgentPose, t: number, opts?: { reduced?: boolean }): PoseFrame`, ported from the spike.
- `compose(avatar: AgentAvatar, frame: PoseFrame): { width: number; height: number; cells: (string | null)[] }`
  - Cells hold palette keys.
  - The bottom garment comes from `gender` (m → pants, f → skirt).
- `paletteFor(tone): Record<string, string>`
- `PixelAgent: React.FC<{ avatar: AgentAvatar; pose: AgentPose; scale?: number; flip?: boolean; className?: string }>`
  - Draws `compose(...)` on a `<canvas aria-hidden>` every animation frame while mounted.
  - With reduced motion it draws once.

- [ ] **Step 1: Write the failing self-check `scripts/check-pixel.ts`** (node:assert):
  - `compose(DEFAULT_AVATAR, pose('idle', 0))` has `width === 44`, and has non-null cells with key `'K'` and key `'R'`.
  - Pants versus skirt:
    - Gender m: some cell in the leg rows has two separate `W` runs, i.e. a leg gap.
    - Gender f: the same row is one continuous run.
    - Assert via a helper `runsInRow(grid, y)`.
  - `pose('walk', t)` over t = 0, 0.125, 0.25, 0.375 gives `liftL` values `[2, 0, 0, 0]` and `liftR` values `[0, 0, 2, 0]`.
  - `pose('jump', 0.3).lift > 0`.
  - `pose(anyState, anyT, { reduced: true })` deep-equals `pose('idle', 0, { reduced: true })`, and `blink` is false. *(Review Focus 5)*
  - `normalizeAvatar({ gender: 'f', hair: 'neat' }).hair === 'ponytail'`.
  - `normalizeAvatar({ name: '   ' }).name === 'Asisten'`.
  - `normalizeAvatar(null)` deep-equals `DEFAULT_AVATAR`.
  - Ends with `console.log('pixel ok')`.
- [ ] **Step 2:** Run `npx tsx scripts/check-pixel.ts`. Expected: it fails because the module is missing.
- [ ] **Step 3:** Port the engine from the spike to `engine.ts`. The drawing state lives in a per-call context object, not module globals. Keep the spike's coordinates, `stretch`, `strand` and palettes. Then write `PixelAgent.tsx`.
- [ ] **Step 4:** Run `npx tsx scripts/check-pixel.ts && npm run lint`. Expected: `pixel ok`, then no lint output.

### Task 2: Avatar storage and picker

**Files:**
- Modify: `src/types.ts` (`UserProfile.agentAvatar?: AgentAvatar`)
- Create: `src/components/agent/AvatarPicker.tsx`
- Modify: `src/components/agent/AgentInboxTab.tsx` (setup gate and a "Ubah avatar" action)
- Modify: `src/components/StudentWorkspace.tsx` (pass `avatar` and `onSaveAvatar`)
- Modify: `src/data/mockSeed.ts` (Rizky gets `agentAvatar: { gender: 'm', hair: 'neat', tone: 0, name: 'Kiki' }`)

**Interfaces:**
- `AvatarPicker: React.FC<{ initial: AgentAvatar; onSave: (a: AgentAvatar) => Promise<void>; onCancel?: () => void }>`
  - Left side: a large live `PixelAgent` in pose `wave`.
  - Right side: chip groups for Gender, Rambut (from `HAIRS[gender]`), and Warna kulit (3 labelled swatches), a name `<input>` (maxLength 20), and a "Simpan" `PrimaryButton`.
- In the workspace, `avatar = normalizeAvatar(activePersona.agentAvatar)`, and `onSaveAvatar = (a) => saveProfile(uid, { agentAvatar: a })` (the existing AuthContext API).
- `AgentInboxTab` gains the props `avatar`, `hasAvatar: boolean` and `onSaveAvatar`.
  - When `!hasAvatar`, it renders `AvatarPicker` with the intro "Kenalan dulu dengan agenmu".
  - Otherwise the header shows a small `PixelAgent` with the agent's name and a "Ubah avatar" button that opens the picker.

- [ ] **Step 1:** Implement the type, the seed field, `AvatarPicker` and the wiring. Run `npm run lint`. Expected: no output.
- [ ] **Step 2: Rules check.** Add `t "siswa set own agentAvatar name (200)" users/siswa_muhammad_rizky agentAvatar "$S" x` to `scripts/test-rules.sh`. It patches a string, which is fine for the rule. Restart the preview, then run `bash scripts/test-rules.sh`. Expected: every label matches.

### Task 3: Companion

**Files:**
- Create: `src/components/agent/companion/CompanionContext.tsx`
- Create: `src/components/agent/companion/AgentCompanion.tsx`
- Modify: `src/components/StudentWorkspace.tsx` (wrap in the provider, mount the companion, add anchors)
- Modify: `src/App.tsx` (hide `AIChatbotWidget` while the student dashboard is shown to a signed-in siswa)

**Interfaces:**
- `useCompanion(): { say(text: string, chips?: { label: string; onClick: () => void }[], ms?: number): void; act(p: AgentPose, ms?: number): void; goTo(anchor: string): Promise<boolean>; visible: boolean; setVisible(v: boolean): void }`
  - `goTo` walks to the horizontal centre of `[data-agent-anchor="<anchor>"]`.
  - It resolves `false` immediately when the anchor is missing or `visible` is false, and the companion stays put. *(Review Focus 1)*
  - Starting a new `goTo` cancels the previous one.
  - With reduced motion, `goTo` teleports and `act` is ignored.
- `AgentCompanion`:
  - Fixed to the bottom of the dashboard main area: an 8px floor line plus a `PixelAgent` at scale 2.
  - A bubble with an `aria-live="polite"` region and at most 2 chip `<button>`s.
  - A hide toggle: an icon button "Sembunyikan agen" / "Tampilkan agen", persisted in `localStorage` under the key `agentCompanionHidden`.
- Anchors:
  - The dock item for Asisten Karier gets `data-agent-anchor="dock-agent"`.
  - The plan board gets `"plan-board"`.
  - The first pending proposal gets `"proposal"`.
- Moments wired in this task:
  - **Dashboard mount**, once per `sessionStorage` key `agentHello`: `act('wave', 1800)` and `say('Halo, {name}!')`.
  - **The phase-1 proactive effect is replaced.** Instead of `agent.run`, the first trigger from `detectTriggers` that has not been dismissed calls `goTo('dock-agent')`, then `act('point')`, then `say('Kuesioner selesai! Mau kususun rencana?', [Ayo → open the agent tab with flow step "choices", Nanti → dismiss])`.
  - "Nanti" stores the dismissed triggerKey in `sessionStorage`.

- [ ] **Step 1:** Implement the context and the companion. Run `npm run lint`.
- [ ] **Step 2:** Wire the moments, the anchors and the chatbot hiding. Run `npm run lint`.
- [ ] **Step 3: Preview check, as Rizky.**
  - The wave greeting appears once per session.
  - Hiding persists after a reload.
  - The chatbot button is gone in the dashboard and still present on the beranda.

### Task 4: Findings, quick choices, schema and `replaceTask`

**Files:**
- Create: `src/lib/agent/planFlow.ts` (pure)
- Modify: `src/lib/agent/tasks.ts`, `src/lib/agent/runAgent.ts` and `agentServer.ts`
- Extend: `scripts/check-agent.ts`

**Interfaces:**
- `DevelopmentPlan.weeks[].tasks` changes from `string[]` to `PlanTask[]`, where `interface PlanTask { text: string; hours: number; kind: 'belajar' | 'praktik' | 'bukti' }`.
  - `validatePlan` accepts `hours` from 0.5 to 10 and only those three kinds.
  - It returns a **clean rebuilt object** (fixes phase-1 minor #9).
  - Update the seed plan in `mockSeed.ts` and the phase-1 UI that reads `tasks` (`ProposalCard`, `DevelopmentPlanSection`) to `task.text`.
- `interface Findings { growth: { axis: SkillAxis; label: string; score: number; status: AxisStatus }; strongest: { label: string; score: number }; careerTarget?: string; verifiedWorks: number }`
- `buildFindings(profile: SkillProfile, validation, projects: Project[], uid: string): Findings`
- `focusOptions(profile, validation): { axis: SkillAxis; label: string; score: number; reason: string }[]`. Returns the 3 lowest axes, lowest first. Ties are broken by evidence status (none, then check, then confirmed), then by `AXES` order.
- `interface PlanChoices { focus: SkillAxis; hoursPerWeek: 2 | 4 | 6; style: 'proyek' | 'kursus' | 'lomba' }`
- `choicesText(c: PlanChoices): string`. Indonesian sentences appended to the kickoff, for example: "Pilihan siswa: fokus Kreativitas & inovasi; waktu 4 jam per minggu; cara belajar lewat proyek. Patuhi pilihan ini."
- `runAgent` gains `opts.choices?: PlanChoices` (appended after the kickoff) and a generic task:
  - `TASK_META` gains `replace: { label: 'Ganti tugas', proposeTool: 'proposeTask', kickoff, validate: validateTask }`.
  - `AgentTask` becomes `1 | 'replace'`.
  - `runAgent` validates with `TASK_META[task].validate`.
- `replace` kickoff: `opts.context` (JSON of the current plan, the week, and the task being replaced). Result payload: `PlanTask`.
- Server: `AGENT_TASKS.replace` uses the same read tools plus `proposeTask { text, hours, kind, reason }`. The instruction is to suggest one different task for that week that fits the choices. `agentRequestError` accepts `'replace'`.
- `proposeDevelopmentPlan` schema: tasks become objects `{ text, hours, kind }`.

- [ ] **Step 1: Failing checks** in `scripts/check-agent.ts`:
  - `validatePlan` rejects `hours: 0`, `hours: 11` and `kind: 'x'`, and strips extra keys (`'extra' in result === false`).
  - `focusOptions` on Rizky's seed: 3 items, every score ≤ the 4th lowest, and ties ordered by status.
  - `buildFindings(...).verifiedWorks` equals the count of Rizky's approved projects.
  - `choicesText` contains `'4 jam'` and `'proyek'`.
  - A `runAgent` replace run returns a `PlanTask`.
  - A second `run` started while the first is pending is ignored: in `useAsistenKarier`, a pure `busy` guard extracted as `createRunGuard()` returns false the second time. *(Review Focus 4)*
- [ ] **Step 2:** Run `npx tsx scripts/check-agent.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `planFlow.ts`, then the `tasks.ts`/`runAgent.ts` changes, then the server task, the seed update and the UI `task.text` updates.
- [ ] **Step 4:** Run `npx tsx scripts/check-agent.ts && npm run lint`. Expected: `agent ok`, then no lint output.

### Task 5: Session flow, plan board and pending-edit rule

**Files:**
- Modify: `src/lib/agent/planFlow.ts` (edit helpers) and `scripts/check-agent.ts`
- Modify: `firestore.rules` and `scripts/test-rules.sh`
- Modify: `src/context/useAgentProposals.ts` (`updatePayload`)
- Modify: `src/types.ts` (`AgentProposal.studentEdited?: boolean`)
- Create: `src/components/agent/PlanSession.tsx` (findings → choices → running → board)
- Create: `src/components/agent/PlanBoard.tsx`
- Modify: `src/components/agent/AgentInboxTab.tsx` (a pending task-1 proposal renders as `PlanBoard`; the "Susun rencana" entry opens `PlanSession`)
- Modify: `src/components/agent/useAsistenKarier.ts` (`replaceTask(proposalId, week, index)` with the seed fallback)

**Interfaces:**
- Edit helpers, pure and returning new plans:
  - `replaceTaskAt(plan, week, i, task)`
  - `removeTaskAt(plan, week, i)`. A week keeps at least 1 task: removing the last one returns the plan unchanged.
  - `editTaskAt(plan, week, i, text)`. Trims the text and returns the plan unchanged for empty text.
  - `weekHours(plan): number[]`
- `updatePayload(id, payload)` writes `{ payload, studentEdited: true }`.
- Rule `agentProposals` update becomes:
  - `affectedKeys().hasOnly(['status','decidedAt','progress','payload','studentEdited'])`
  - `&& (!affectedKeys().hasAny(['payload','studentEdited']) || resource.data.status == 'pending')`
  - plus the existing status checks.
  - The create allowlist adds `studentEdited`.
- `PlanSession` steps:
  1. **Findings card:** mini radar (reuse recharts with `focusAxis` highlighted) and 4 chips.
  2. **Choices:** three chip groups with "Susun rencana" (`PrimaryButton`).
  3. **Running:** `act('think')`, with live step chips from `agent.steps`.
  4. **Done:** `goTo('plan-board')`, `act('point')`, and the bubble "Rencanamu siap, cek dulu ya".
- `PlanBoard`, for a pending proposal:
  - 4 columns. Each shows "Minggu n", the goal, and a `x/y jam` total, amber when over `hoursPerWeek`. *(Review Focus 3; the proposal stores `choices` in its payload as `payload.choices`.)*
  - Task cards: kind icon (BookOpen / Wrench / Upload), text, hours. Actions: Ganti (icon button, disabled while `agent.running`), Hapus, and Edit (inline input, Enter saves, Esc cancels).
  - "Kenapa rencana ini?" sits behind an info toggle.
  - Footer: "Mulai rencana" (approve) and "Buang" (reject).
  - "Diubah olehmu" shows when `studentEdited` is set.
- Seed-only fallback for "Ganti": when `/api/agent` returns 503 and `SHOW_SEED` is true, take the next unused task from `SEED_REPLACEMENTS: PlanTask[]` (4 items in `mockSeed.ts`, commented as sample data).

- [ ] **Step 1: Failing checks:**
  - `removeTaskAt` on a week with a single task returns the same plan.
  - `editTaskAt(..., '  ')` returns the same plan.
  - `replaceTaskAt` swaps only the target task.
  - `weekHours` sums each week.
- [ ] **Step 2:** Run the checks. Expected: FAIL. Implement the helpers. Expected: `agent ok`.
- [ ] **Step 3: Rules and rule checks** (append to `test-rules.sh`; the seeded `$AP` is pending):
  - `"siswa edit pending proposal payload (200)"`: PATCH `studentEdited` set to true. Use a boolean PATCH like the existing `mustChangePassword` line.
  - Then `"siswa approve own proposal (200)"`. This one already exists; keep its order after the edit check.
  - `"siswa edit approved proposal payload (403)"`: PATCH `studentEdited` after approval. *(Review Focus 2)*

  Restart the preview, then run `bash scripts/test-rules.sh`. Expected: every label matches.
- [ ] **Step 4:** Implement `updatePayload`, `PlanSession`, `PlanBoard`, `replaceTask` and the inbox wiring. Run `npm run lint`.

### Task 6: Running plan and companion reactions

**Files:**
- Modify: `src/components/agent/DevelopmentPlanSection.tsx`
- Modify: `src/components/skill/SkillMapTab.tsx` (radar target)

**Interfaces:**
- Active plan view:
  - A progress ring: an SVG circle showing done/total.
  - A "Minggu ini" card for the first week that has unchecked tasks. It lists that week's tasks as checkboxes with kind icons and hours.
  - The other weeks are collapsed rows with mini progress.
- When a task is checked: `act('jump', 900)` and `say('Mantap! {done} dari {total}')`.
- When the last task of a week is checked: `act('jump')`, then `say('Minggu {w} beres! Unggah sebagai bukti?', [Unggah karya → opens the existing project submission form])`.
- Radar: when an approved task-1 plan exists, add a second `<Radar>` with `strokeDasharray="4 4"` and no fill. Its data equals the scores, except `focusAxis` gets `min(100, score + 10)`. A legend line reads "Target rencana".

- [ ] **Step 1:** Implement both. Run `npm run lint`.
- [ ] **Step 2: Preview check, as Rizky** (fresh seed: the plan is pending).
  - The inbox shows the setup picker only if no avatar is stored; Rizky has one.
  - "Susun rencana" goes through findings and choices, then shows the error state (no key), because the session would call Gemini.
  - The seeded pending plan renders as a board:
    - Hapus and Edit work and persist after a reload, with "Diubah olehmu" shown.
    - Ganti uses the seed replacement.
  - "Mulai rencana" approves. In Peta Kompetensi:
    - the ring and "Minggu ini" show
    - checking a task makes the companion jump with a bubble
    - completing week 1 shows the "Unggah karya" chip
    - the radar shows the dashed target
- [ ] **Step 3:** Run `npx tsx scripts/check-pixel.ts && npx tsx scripts/check-agent.ts && npm run lint`. Commit checkpoint, only if the user asks.
