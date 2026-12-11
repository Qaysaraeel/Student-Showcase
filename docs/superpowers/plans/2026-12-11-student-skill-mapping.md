# Student Skill Mapping (Peta Kompetensi) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Students fill in a self-assessment questionnaire in their dashboard. They get back:

- a 7-axis spider chart
- a per-axis validation status from website data
- their top 3 DTP fields
- their 3 preferred PKL regions

Everything is stored privately in `skillProfiles/{uid}`.

**Architecture:**

- **Content:** a pure-data module holds the item bank, the weights, the DTP axis profiles and the region list.
- **Scoring:** a pure scoring module turns answers into scores, DTP fit and validation status. An assert-based self-check script verifies it.
- **Data hook:** `useSkillProfile` reads and writes the Firestore document.
- **UI:** a new dashboard tab "Peta Kompetensi" hosts a step-by-step questionnaire and a results view. The results view uses the recharts `RadarChart`.

**Tech Stack:** React 19, TypeScript, Tailwind 4, Firestore, recharts (already installed), tsx for scripts.

**Spec:** `docs/superpowers/specs/2026-12-11-student-skill-mapping-design.md`

## Global Constraints

- No new dependencies.
- UI copy is in Indonesian.
- `npm run lint` (tsc) must pass after every task.
- Website evidence never changes an axis score; it only sets the validation status.
- `skillProfiles` documents are readable only by the owner and admin.
- Axis score = 0.7 × section-2 mean (scaled from 1–5 to 0–100) + 0.3 × section-3 scenario weight (0, 33, 67 or 100).
- DTP fit = 0.6 × interest + 0.4 × competence fit. Each DTP's axis profile sums to 1.
- Validation status, per axis:
  - `none` if there are fewer than 2 evidence points.
  - Otherwise `confirmed` if evidence score ≥ axis score − 15.
  - Otherwise `check`.
- Regions: exactly 3, unique, ranked. Choices are Sidoarjo, Surabaya, Gresik, Mojokerto, Pasuruan, Malang, Jakarta, Bandung, Bali, Lainnya.
- DTP codes, in this order: VCD, DM, AI, SD, CE, CS, SA, IoT, NI.
- Follow the dashboard style: white `rounded-panel` cards, `border-zinc-200`, brand red accents.
- Commit only when the user asks. The "Commit" steps below are checkpoints: stage the files, but run `git commit` only with the user's go-ahead.

## Review Focus

1. **A student with zero approved projects and zero prestasi.** All 7 axes must be `none`, the chart must show the scores, and nothing may read as "lemah". Tested in Task 2.
2. **Resuming a half-finished draft.** The student must land on the first unanswered section, with earlier answers still in place. Tested in Task 4 by a manual check.
3. **Picking the same region twice, or fewer than 3.** "Lanjut" stays disabled. Tested in Task 4.
4. **A student whose own DTP is outside the top 3.** The current DTP's rank must still show, e.g. "peringkat 5 dari 9". Tested in Task 2 (`rankOf`).
5. **Retaking the questionnaire.** The previous result moves into `history`, answers start empty, and the old scores are not lost. Tested in Task 3 (`startRetake`).

---

### Task 1: Questionnaire content module

**Files:**
- Create: `src/data/skillQuestionnaire.ts`
- Modify: `src/types.ts` (add types)

**Interfaces:**
- Produces, in `src/types.ts`:
  - `type SkillAxis = 'technical' | 'problemSolving' | 'creativity' | 'communication' | 'teamwork' | 'planning' | 'learning'`
  - `interface SkillProfile`, with the fields exactly as in the spec "Data" section. `status` is `'draft' | 'completed'`. `scores` is `Record<SkillAxis, number>`. `dtpFit` is `{ code: string; score: number; reason: string }[]`. `history` is `{ completedAt: string; scores: Record<SkillAxis, number>; topDtp: string[] }[]`.
- Produces, in `src/data/skillQuestionnaire.ts`:
  - `QUESTIONNAIRE_VERSION = 1`
  - `AXES: { key: SkillAxis; label: string }[]`, using the 7 UI labels from the spec table, in table order.
  - `DTP_CODES = ['VCD','DM','AI','SD','CE','CS','SA','IoT','NI'] as const`
  - `INTEREST_ITEMS: { id: string; text: string; dtp: string[] }[]`: 10–12 items, and every DTP code covered by at least one item.
  - `ABILITY_ITEMS: { id: string; axis: SkillAxis; text: string }[]`: exactly 3 per axis (21 items).
  - `SCENARIO_ITEMS: { id: string; axis: SkillAxis; text: string; options: { text: string; weight: 0 | 33 | 67 | 100 }[] }[]`: exactly 1 per axis. Each item has 4 options, and the weights are a permutation of 0, 33, 67, 100.
  - `DTP_PROFILES: Record<string, Partial<Record<SkillAxis, number>>>`: the emphasis from the spec. Weights sum to 1 per DTP.
  - `PKL_REGIONS`: the 10 regions above.
  - `PLACE_TYPES = ['Startup','Perusahaan besar','Instansi','UMKM']`

- [ ] **Step 1:** Add the types to `src/types.ts`.
- [ ] **Step 2:** Write the content module.
  - Ability statements describe behaviour, not self-rating. Example: "Saya biasa memecah tugas besar jadi langkah kecil dan membuat jadwal."
  - The spec has an example scenario ("Anggota timmu tidak mengerjakan bagiannya H-2 tenggat…").
  - Mark the file header: `// Draft item bank — reviewed by the user before release.`
- [ ] **Step 3:** Run `npm run lint`. Expected: no output.

### Task 2: Scoring and validation (pure) and self-check

**Files:**
- Create: `src/lib/skillScoring.ts`
- Create: `scripts/check-skill-scoring.ts`

**Interfaces:**
- Consumes: everything Task 1 produces.
- Produces:
  - `type Answers = Record<string, number | string | string[]>`
  - `computeScores(a: Answers): Record<SkillAxis, number>`, rounded to integers.
  - `computeDtpFit(a: Answers, scores: Record<SkillAxis, number>): { code: string; score: number; reason: string }[]`. Returns all 9, sorted descending, with integer scores.
    - The reason has the form `"minat <short interest phrase> tinggi, <AxisLabel> <score>"`.
    - Use the top interest item mapped to that DTP, and the axis with the largest weight × score.
  - `rankOf(fit: { code: string }[], code: string): number`, 1-based.
  - `type AxisStatus = 'confirmed' | 'none' | 'check'`
  - `computeValidation(scores, uid: string, projects: Project[], achievements: UnifiedAchievement[]): Record<SkillAxis, { status: AxisStatus; evidence: number | null; points: number }>`
    - Uses only approved items where the student is the author or a team member.
    - Evidence per axis comes from approved projects' `assessment` rubric:
      - `technical` and `problemSolving`: `technicalExecution`
      - `creativity`: `innovation`
      - `communication`: `presentationDocumentation`
      - `teamwork`: `teamCollaboration`
      - `planning`: `planning`
      - `learning`: no rubric criterion, so evidence comes only from prestasi points
    - Each approved prestasi adds 1 point to `technical`, `problemSolving`, `creativity` and `learning`, but no score.
    - Prestasi alone (no rubric score) gives `confirmed` when `points >= 2`.
  - `isSectionComplete(section: 1 | 2 | 3 | 4, a: Answers): boolean`
    - Section 4 needs `regions` as 3 unique values from `PKL_REGIONS`, at least 1 `placeTypes` entry, and a non-empty `careerTarget`.
    - `learnGoal` and `pklWorries` are optional.

- [ ] **Step 1: Write the failing self-check** `scripts/check-skill-scoring.ts`, using `node:assert/strict`. Cases:
  - All ability = 5 and scenario = 100: every score is 100. All ability = 1 and scenario = 0: every score is 0.
  - Ability mean 3 and scenario 67: score = round(0.7 × 50 + 0.3 × 67) = 55.
  - `computeDtpFit` returns 9 entries, sorted descending, and every code is in `DTP_CODES`.
  - `Object.values(DTP_PROFILES[c]).reduce(+)` is within 1e-9 of 1 for every code.
  - `rankOf(fit, fit[4].code) === 5`
  - `computeValidation` with `[]`, `[]`: every axis is `{ status: 'none', evidence: null, points: 0 }`. *(Review Focus 1)*
  - Two approved projects with `teamCollaboration` 40 and 50, and a teamwork score of 80: `teamwork.status === 'check'`. With scores 70 and 80: `confirmed`.
  - `isSectionComplete(4, { regions: ['Sidoarjo','Sidoarjo','Gresik'], placeTypes: ['UMKM'], careerTarget: 'x' }) === false`. Also `false` with 2 regions. *(Review Focus 3)*
  - The script ends with `console.log('skill scoring ok')`.
- [ ] **Step 2:** Run `npx tsx scripts/check-skill-scoring.ts`. Expected: it fails because the module is missing.
- [ ] **Step 3:** Implement `src/lib/skillScoring.ts` with the signatures above.
- [ ] **Step 4:** Run `npx tsx scripts/check-skill-scoring.ts && npm run lint`. Expected: `skill scoring ok`, then no lint output.
- [ ] **Step 5:** Commit checkpoint.

### Task 3: Firestore rules, data hook and seed

**Files:**
- Modify: `firestore.rules` (new `match /skillProfiles/{uid}`, next to `users`)
- Modify: `scripts/test-rules.sh` (append checks)
- Create: `src/context/useSkillProfile.ts`
- Modify: `src/data/mockSeed.ts` (add `INITIAL_SKILL_PROFILES`)
- Modify: `scripts/seed-emulator.ts` (seed the collection)

**Interfaces:**
- Consumes: `SkillProfile` and the Task 2 functions.
- Produces `useSkillProfile(uid: string | undefined)`, which returns:
  ```
  {
    profile: SkillProfile | null;
    loading: boolean;
    saveDraft(answers: Answers): Promise<void>;   // merge; status stays 'draft'; sets consentAt on first save
    submit(answers: Answers): Promise<SkillProfile>; // computes scores + dtpFit, copies regions/placeTypes/careerTarget/learnGoal/pklWorries, status 'completed', completedAt
    startRetake(): Promise<void>;  // pushes {completedAt, scores, topDtp: dtpFit.slice(0,3).map(f=>f.code)} onto history, clears answers/scores/dtpFit, status 'draft'
  }
  ```
- Produces `INITIAL_SKILL_PROFILES: SkillProfile[]`: completed profiles for 3 sample students, including `siswa_muhammad_rizky`. Build them by running `computeScores` and `computeDtpFit` on hand-written answers. Do not hard-code the scores.

- [ ] **Step 1: Rules.**
  - `allow read: if isOwner(uid) || isAdmin();`
  - `allow create, update: if isOwner(uid) && request.resource.data.uid == uid;`
  - `allow delete: if isAdmin();`
- [ ] **Step 2: Append rule checks** to `test-rules.sh`. Use `curl` GET or PATCH against `skillProfiles/siswa_muhammad_rizky` and print the code, in the file's existing style:
  - `"siswa read own skillProfile (200)"`
  - `"anon read skillProfile (403)"`
  - `"guru read skillProfile (403)"` (use `$G`)
  - `"other siswa write skillProfile (403)"`: a second student's token PATCHes Rizky's doc.
  - `"siswa write own skillProfile with other uid field (403)"`
- [ ] **Step 3: Seed.** Add `INITIAL_SKILL_PROFILES` and a seed loop: `for (const s of INITIAL_SKILL_PROFILES) await putDoc('skillProfiles', s.uid, s)`.
- [ ] **Step 4:** Run `npm run test:rules`. Expected: every new line prints the code in its label.
- [ ] **Step 5: Implement `useSkillProfile`**, following the `getDoc`/`setDoc` and `handleFirestoreError` pattern in `src/context/AuthContext.tsx`.
  - When `SHOW_SEED` is true and the doc is missing, return the seed profile for that uid, if one exists.
  - *(Review Focus 5)* Extend the Task 2 self-check with a pure helper:
    - `retakeOf(p: SkillProfile): SkillProfile`, exported from `skillScoring.ts`. `startRetake` uses it.
    - Assert that `retakeOf(p).history.at(-1).scores` deep-equals `p.scores`, that `answers` is `{}`, and that `status` is `'draft'`.
- [ ] **Step 6:** Run `npx tsx scripts/check-skill-scoring.ts && npm run lint`. Expected: it passes.
- [ ] **Step 7:** Commit checkpoint.

### Task 4: Questionnaire flow UI

**Files:**
- Create: `src/components/skill/SkillQuestionnaire.tsx`

**Interfaces:**
- Consumes: the `useSkillProfile` return value, plus Task 1 content and `isSectionComplete`.
- Produces: `SkillQuestionnaire: React.FC<{ initial: Answers; onSaveDraft: (a: Answers) => Promise<void>; onSubmit: (a: Answers) => Promise<void>; onCancel: () => void }>`

- [ ] **Step 1: Build the steps.**
  - Steps:
    - 0: consent. Text: what is stored, and who sees it (siswa and admin now, Hubin in a later phase). A checkbox is required.
    - 1–4: the sections.
    - Then submit.
  - Show a progress bar and "Kembali" / "Lanjut" buttons.
  - "Lanjut" is disabled until `isSectionComplete(step, answers)`.
  - Call `onSaveDraft` on every step change.
  - The 1–5 scales are radio groups with labels at both ends.
  - Scenario items are radio lists.
  - Regions: three `select`s labelled "Prioritas 1/2/3". A region already chosen in one select is disabled in the others.
- [ ] **Step 2: Resume.** The initial step is the first section where `isSectionComplete` is false. If consent was already given, skip step 0. *(Review Focus 2)*
- [ ] **Step 3:** Run `npm run lint`. Expected: no output.

### Task 5: Results view and dashboard wiring

**Files:**
- Create: `src/components/skill/SkillMapTab.tsx`
- Modify: `src/components/StudentWorkspace.tsx` (`SidebarTab` at line 74, the tab list near line 786, the render switch near line 1292, and the overview prompt card)

**Interfaces:**
- Consumes: `useSkillProfile`, `computeValidation`, `rankOf`, `AXES`, `SkillQuestionnaire`, and the projects and achievements already in scope in `StudentWorkspace`.
- Produces: `SkillMapTab: React.FC<{ user: UserProfile; projects: Project[]; achievements: UnifiedAchievement[] }>`

- [ ] **Step 1: Build `SkillMapTab`.**
  - No profile, or status `draft` and not started: show an intro card with "Mulai kuesioner", or "Lanjutkan" when a draft exists. The button opens `SkillQuestionnaire`.
  - Completed:
    - A `RadarChart`: one series, brand red stroke 2px, fill at 15% opacity, grid `zinc-200`, domain 0–100.
      - Each axis tick shows the label plus an icon: ✓ `confirmed`, · `none`, ⚠ `check`.
      - A small legend under the chart explains the icons.
      - The tooltip shows the score.
    - A list under the chart with each axis, its score and its status text:
      - "Terkonfirmasi"
      - "Belum ada bukti"
      - "Saran: perkuat dengan karya". Use this neutral wording for `check`.
    - "Rekomendasi bidang": the top 3, with fit bars, scores and reasons, plus the line "DTP-mu sekarang: {code} (peringkat {n} dari 9)". *(Review Focus 4)*
    - "Wilayah PKL": 3 chips in priority order.
    - The completion date, and an "Isi ulang" button that calls `startRetake` after a `confirm()`.
- [ ] **Step 2: Wire the tab.**
  - Add `'skill'` to `SidebarTab` and a tab entry `{ id: 'skill', label: 'Peta Kompetensi', icon: Radar }` (lucide).
  - Render `<SkillMapTab …/>` when `activeTab === 'skill'`.
  - On the overview, while the profile is not `completed`, show a card "Kenali kompetensimu" with a button that sets the tab to `'skill'`.
- [ ] **Step 3:** Run `npm run lint`. Expected: no output.
- [ ] **Step 4: Preview check.**
  - Log in as the seeded student Rizky, open "Peta Kompetensi", and confirm that the radar, top 3, current DTP rank and region chips render.
  - Click "Isi ulang", step through all sections, and submit. The new result appears.
- [ ] **Step 5:** Commit checkpoint.
