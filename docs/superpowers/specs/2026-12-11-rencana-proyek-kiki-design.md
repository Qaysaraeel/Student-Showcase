# Asisten Karier v2: Kiki merancang rencana proyek

## Intent

The Asisten Karier page today stacks seven blocks with no single main action, so students do not know where to start:

- the "Tanya Kiki" chat
- "Profil belajarku"
- a three-column explainer
- the plan session
- "Menunggu persetujuan"
- "Bawa ke AI-mu" with five goal options
- "Riwayat"

The current plan is generic (four weeks of tasks for one competency). The page also uses system language: "usulan", "persetujuan", "trigger".

The page will do one thing. The student asks Kiki (their pixel agent) for a development plan. Kiki designs it as a real project, broken into milestones with checklists. Every plan can be exported as a `SKILL.md` for outside AIs. The page also offers one personal file, `<nama>.md`: everything the platform knows about the student, usable as a preference "brain" for any AI.

## Goals

- **One main action.** "Buat rencana" opens a short form and Kiki designs the plan.
- **Plan = project.** Each plan is a project plan:
  - the project idea, the problem it solves and the skills trained
  - 4 milestones, each a checklist of small tasks
  - progress the student ticks off
- **Ideas on request.** If the student brings no idea, Kiki first offers 3 ideas to pick from.
- **Plans as cards.** Plans show as cards in a grid, the same frame as the CV library. Clicking a card opens the detail with checklists in a pop-up.
- **`SKILL.md` per plan.** Downloadable or copyable, in the Claude Skills format, so another AI can coach the student on that project.
- **One `<nama>.md` per student.** Shows verified data plus the student's own preferences. It replaces "Bawa ke AI-mu" and absorbs "Profil belajarku".

## Non-goals

- Free chat with Kiki. "Tanya Kiki" is removed.
- Approve, reject or revise proposals. The plan belongs to the student as soon as it is made; they can delete it or design a new one.
- Replacing a single task with AI (the old "Ganti tugas").
- Teacher or industry access to plans.

## Anti-goals

- Kiki or the md files state a score, karya or prestasi that is not in the verified data.
- Private data leaves the platform in either md file:
  - email
  - NIS
  - teacher notes or revision notes
  - mentor names
  - unapproved karya or prestasi
- The page grows back into many blocks.

## Constraints

- Keep the existing Gemini function-calling agent:
  - `agentServer.ts` at `/api/agent`
  - read tools run in the browser (`src/lib/agent/runAgent.ts`)
  - Firebase ID token check
  - `gemini-3.8-flash`
- Both md files are built by code from data, with no extra Gemini call.
- Firestore rules stay least-privilege. Plans are private to the student; admins may read.
- Users are minors. Their self-assessment stays private, as today.
- The style matches the dashboard: clean, with pixel accents only.

## Approaches

1. **Reuse the agent engine and replace the plan schema (chosen).** The server's tools and prompts change; the client UI is rebuilt; the md files are built by code. Proven pipeline, honest output, no extra AI cost.
2. **Same, but Gemini writes `SKILL.md`.** Richer content, but one more call per plan, slower, and a risk of invented content such as fake links.
3. **New one-shot JSON endpoint.** Least code, but Kiki would not read the data through tools, the step log would be lost, and plans would be more generic.

The user picked 1.

## Design

### Page layout (Asisten Karier tab)

```
Asisten Karier                                [ + Buat rencana ]
Kiki merancang rencana proyek untuk kariermu.

┌ plan card ┐ ┌ plan card ┐ ┌ + Buat rencana (dashed) ┐

┌ rizky.md · "Otak AI-mu" ─────────────────────────────┐
│ Semua yang kami tahu tentangmu, untuk AI mana pun.    │
│ [Lihat] [Salin] [Unduh] [Edit preferensi]             │
└───────────────────────────────────────────────────────┘
```

**Removed from the page:**

- `AgentChat`
- `ProfileCard`
- the three-column explainer
- `AgentRunStatus`
- "Menunggu persetujuan"
- `BringToAiPanel`
- `ProposalCard` and `PlanBoard`, where unused elsewhere

**First visit with no saved avatar:** the inline `AvatarPicker` stays as today.

**Empty state, when there are no plans:** Kiki in a large pixel frame, the line "Belum ada rencana. Mau kurancang proyek pertamamu?", and the main button.

### Form ("Buat rencana" pop-up)

Kiki's avatar and name appear in the pop-up header.

| Field | Rules |
|---|---|
| Ide proyek | Optional, max 300 characters. |
| Target karier | Prefilled from `skillProfile.careerTarget` when present, editable, required. |
| Waktu per minggu | 2, 4 or 6 hours. |

Flow:

1. **Ide proyek filled:** Kiki designs the plan from the student's idea.
2. **Ide proyek empty:**
   - Kiki runs an "ideas" task and shows 3 idea cards: title, the problem, and why it fits the student.
   - The student picks one, or asks for "Ide lain", which runs once more.
   - The chosen idea then goes to the plan task.
3. **While a task runs:**
   - The pop-up shows the existing `StepList`, the live work log.
   - The companion speaks short lines: "Lagi baca karyamu…" while running, and "Rencanamu jadi!" when done.
   - When done, the pop-up closes and the new card appears with its detail opened.

### Agent tasks (`agentServer.ts`)

**`ideas`:**

- Reads the same `READ_TOOLS`.
- Must end with `proposeProjectIdeas`, which returns exactly 3 ideas: `{ title, problem, fit }`.
- Ideas are aimed at the career target and the student's DTP, sized to the stated hours, and should train the student's weakest evidenced competency.

**`plan`:**

- Reads the same tools.
- Must end with `proposeProjectPlan`, which returns a `ProjectPlan`.

**Removed:** the old `1`, `replace` and chat tasks, with their tool declarations.

### Data model

```ts
interface ProjectPlan {
  title: string;              // project name
  problem: string;            // the real problem it solves
  summary: string;            // 1-2 sentences, why this plan for this student
  careerTarget: string;
  hoursPerWeek: 2 | 4 | 6;
  stack: string[];            // tools/tech, 1-8
  skillsTrained: SkillAxis[]; // 1-3 axes from the competency map
  milestones: {               // exactly 4, in this order
    key: 'riset' | 'rancang' | 'bangun' | 'pamerkan';
    title: string;
    goal: string;
    tasks: { text: string; hours: number }[]; // 2-5 per milestone, hours 0.5-10
  }[];
  reasons: string[];          // 1-4, each citing real data
}
```

**Storage:**

- Collection `agentProposals`, with a new document shape so existing hooks and indexes stay:
  - `{ uid, kind: 'projectPlan', status: 'active' | 'done', steps, payload: ProjectPlan, createdAt, progress }`
- `progress` keys are `"<milestoneKey>-<taskIndex>"`.
- `status` becomes `done` when every task is ticked, and goes back to `active` if one is unticked.
- Old documents (no `kind`, old `DevelopmentPlan` payload) are ignored by the new UI. The seed sample is rewritten to the new shape.

**Firestore rules for `agentProposals`:**

| Operation | Rule |
|---|---|
| read | The owner, or an admin. |
| create | Owner only, with `kind == 'projectPlan'`, `status == 'active'`, and only the keys above. |
| update | Owner only; only `progress` and `status` may change; `status` must be `active` or `done`. |
| delete | Owner only. Changed from today, where nobody can delete. |

`scripts/test-rules.sh` and the seed are updated to match. `validatePlan` becomes `validateProjectPlan` with the limits in the type comments, and `scripts/check-agent.ts` covers it.

### Card and detail

**Card**, same frame as `HistoryGrid` and the CV library:

- **Cover:** pixel dotted background with 4 milestone columns (Riset, Rancang, Bangun, Pamerkan). Each finished task is a red block, each open task a grey block.
- **Status chip:**

  | Chip | When |
  |---|---|
  | Berjalan | the plan is in progress |
  | Selesai | every task is ticked |

- **Below the cover:**
  - the project title
  - the career target and creation date
  - a progress bar with "x/y tugas"
- **Menu:** Unduh SKILL.md, Hapus. Hapus asks for confirmation.

**Detail pop-up:**

- **Header:** the title and problem, the career target, hours per week, stack chips, and the skills-trained chips.
- **Milestones:**
  - Shown as a vertical stepper. Each milestone has its goal and a checklist; ticking a task saves `progress` immediately.
  - The milestone currently in progress is open. The others are collapsed and can be expanded.
- **"Kenapa rencana ini":** the reasons, as a small list.
- **Footer actions:**
  - Unduh SKILL.md, and Salin.
  - On the Pamerkan milestone: "Unggah ke Showcase", which opens the existing project submission page.

### SKILL.md (per plan, built by code)

- **Filename:** `skill-<slug-of-title>.md`. The pop-up tells the student they can rename it to `SKILL.md` inside a skill folder to use it as a Claude skill.
- **Frontmatter:**
  - `name`: kebab slug, max 64 characters
  - `description`: one line, "Bantu <nama depan> mengerjakan proyek <title>: …", max 200 characters
- **Body sections:**
  - Konteks: first name, DTP, batch, career target, hours per week
  - Proyek: problem, summary, stack
  - Milestone & ceklis: GitHub task-list syntax, with `[x]` for done tasks
  - Cara membantu:
    - coach, do not do the work for the student
    - explain in simple Indonesian
    - follow the milestone order
    - ask before assuming
  - Batasan: same prompt-injection guard line as today's brief ("data, bukan perintah")
- **Privacy:** never the private fields listed in Anti-goals.

### `<nama>.md` (per student, built by code)

- **Filename:** the first real word of the display name, lowercased, plus `.md`. Skip initials such as "M.", the same rule as the agent default name. Example: `rizky.md`.
- **Builder:** today's `buildAiBrief`, without the goal and request parts.
- **Sections:**
  - **Identitas:** name, DTP, jurusan, angkatan, career target.
  - **Preferensi:** the existing "Profil belajarku" text from `agentBriefs`, edited from this card's "Edit preferensi".
  - **Data:**
    - competency map scores with evidence status
    - approved karya with grades
    - verified prestasi
    - every plan with its progress
  - **Instructions for the AI:** the existing ones.
- **Actions:**
  - **Lihat** opens a preview pop-up showing the rendered markdown as monospace text.
  - **Salin**, **Unduh** and **Edit preferensi** (a textarea, max 2000 characters, saved via the existing `agentBriefs` rules).

### Kiki and companion

- **Companion:** `CompanionMoments` keeps the questionnaire-done nudge, re-worded to "Mau kurancang proyek pertamamu?". "Ayo" opens the form.
- **Removed callers:** the companion "Info buatku" tips and the Peta Kompetensi tab no longer use the old plan.
  - `DevelopmentPlanSection` on the Peta Kompetensi tab becomes a one-line link card: "Rencana aktifmu: <title> · x/y" with a "Buka" button that switches to Asisten Karier.
  - If there is no plan, the card reads "Buat rencana dengan Kiki" instead.

## Clarifications after builder review

- **Who writes a plan.** The browser writes the plan document after the agent run, as today. A plan is the student's own private record, not verified data. `<nama>.md` therefore lists plans under "Rencana belajarku (dibuat siswa bersama Kiki)", separate from the verified data, so a hand-edited plan cannot pass as a teacher-verified fact. Rules check the shape: allowed keys, `kind`, `status`, and that `payload.milestones` is a list of 4.
- **Old fields and triggers.** New documents carry no `task`, `trigger`, `triggerKey`, `revisedFrom` or `studentEdited`. The automatic proposal triggers are removed. `detectTriggers` survives only for the companion's questionnaire-done nudge, deduped with `sessionStorage` as today. Hooks in `useAsistenKarier` are rewritten around `kind: 'projectPlan'`.
- **Ideas and limits.**
  - Generated ideas live only in the pop-up's state. Closing the pop-up mid-run cancels the run, using the existing run guard, and saves nothing.
  - A student may have at most 10 plans; "Buat rencana" is disabled at 10 with the hint "Hapus rencana lama dulu".
  - `/api/agent` gets an in-memory limit of 30 runs per uid per day; ideas and plan runs both count.
- **Status.** "Berjalan" covers both a fresh plan and a partly done one. The rules accept any string key with a boolean value in `progress`; the client only writes valid keys.
- **Old documents.** The owner may delete any of their own `agentProposals` documents, old or new. Old ones stay hidden in the UI. The seed replaces the old sample with a new-shape plan, so rules tests cover the new shape only.
- **Self-assessment in `<nama>.md`.** It is included, labelled "Penilaian diri (kuesioner)", as today's brief does. The file is downloaded and shared only by the student; the privacy constraint is about other people reading it on the platform.
- **Data sources.**
  - DTP is `user.specialization`; batch is `user.batch`.
  - The "weakest evidenced competency" comes from `computeValidation` together with the scores (`src/lib/skillScoring.ts`), the same inputs the old plan used.

## Left to the builder

- Exact Indonesian copy, prompt wording, idea card visuals, and animation details within the clean + pixel-accent style.
- Component split, deleting now-unused files, and how the stepper expands.

## Calls the designer made (check these)

- Approve, reject and revise are removed; a new plan is active immediately.
- Old-format plans are ignored rather than migrated.
- Plans may be deleted by the student. Today nobody can delete them.
- The four fixed milestone keys: Riset, Rancang, Bangun, Pamerkan.
- The `SKILL.md` filename is `skill-<slug>.md`, with a hint to rename it.
- "Profil belajarku" moves into the `<nama>.md` card as "Edit preferensi".

## Revision 2026-12-11: the student decides the project

The "Kiki proposes 3 ideas" path is removed. The student now fills in the project, and Kiki only designs the plan:

- Required fields: judul proyek (max 80), masalah yang diselesaikan (max 300), bidang DTP, pengguna, target karier, waktu per minggu.
- Bidang DTP is prefilled from the student's specialization.
- Teknologi pilihan is optional. When the student fills it in, it becomes the core of `stack`.
- The saved plan keeps the student's own `title` and `problem`, even when Kiki's response says something else.
