# Asisten Karier (Student AI Agent) — Design

Status: draft, awaiting approval. Builds on Peta Kompetensi (`2026-12-11-student-skill-mapping-design.md`).

## Intent

The competition (GDGoC IPB Tech League 2026, theme "Agentic Era: Human-AI Collaboration") requires an agentic AI. It must:

- analyse student data
- recommend, plan and carry out tasks: build a portfolio, evaluate projects, prepare for PKL
- be proactive and part of the site's main flows
- leave important decisions and approvals to the user

**Asisten Karier** is one personal agent per student. Its memory is the student's own data:

- the Peta Kompetensi skill profile (scores, interest, growth area, career target, PKL worries and regions)
- projects with teacher rubric scores
- prestasi
- CVs
- DTP data

It shows up where the work happens, not as a separate chatbot.

It replaces the earlier "Agen Dokumentasi" idea: documentation becomes one of its tasks. The hero flow (Siswa + agent → Guru validation → Hubin → HRD) is unchanged.

## Goals

The agent has 4 tasks. Each runs as a visible, multi-step agent run and ends in one **proposal**. The student can **Setujui**, **Ubah** or **Tolak** the proposal.

| # | Task | Where it appears | What approval does |
|---|---|---|---|
| 1 | **Rencana pengembangan**: a 4-week plan and one project idea for the growth area, aimed at the career target | Peta Kompetensi tab | Saves the plan; its steps become checkable to-dos shown in Peta Kompetensi |
| 2 | **Dokumentasi & evaluasi karya**: drafts the description and features from the student's short notes, and checks the draft against the teacher rubric (predicted score per criterion and fixes) | Project upload form (`ProjectSubmissionPage`) | Fills the form fields. The student still submits the project themselves |
| 3 | **Penyusun portofolio**: picks verified works and prestasi relevant to the career target, writes a headline and orders the skills | CV Saya | Creates a new CV "CV <target karier>" in the CV library (max 5 still applies) |
| 4 | **Persiapan PKL**: readiness score for the school route; for the self-search route, a recommended role and place type, a draft cover letter and an interview checklist | Peta Kompetensi tab (PKL section) | Saves the drafts. The cover letter can be copied or downloaded; nothing is sent |

**Proactive triggers.** These are checked on the client when the dashboard loads. Each trigger creates at most one proposal and runs the agent automatically once:

- questionnaire just completed: task 1
- a project marked `needs_revision` by a teacher: task 2, in revision mode
- an approved project newer than the main CV's `updatedAt`: task 3
- a completed profile with a career target and no readiness proposal yet: task 4

**New "Asisten Karier" dashboard tab:**

- An inbox of proposals: pending first, then approved and rejected.
- Each proposal shows the agent's steps (what it read and what it concluded) and the trigger that started it.
- A short intro: what the agent can see, what it cannot do, and that every change needs the student's approval.

## Non-goals

- Free-form chat. It is a later phase (approach C) and will reuse the same tools.
- MCP. The tools are plain Gemini function declarations, shaped so they can be wrapped in MCP later.
- Web search or real company names.
- Hubin and guru agents.
- Sending anything on the student's behalf.

## Anti-goals

- **The agent writes data without approval.** Every persisted change goes through a proposal.
- **Made-up facts.** The agent cites only data returned by its tools: real project titles, real scores.
- **Hidden reasoning.** The steps panel always shows which data was read.
- **A fake agent.** When Gemini is unavailable, show an honest error and a retry. Never show canned output that pretends to be AI.

## Architecture

**Server: `POST /api/agent` in `server.ts`**

Body: `{ task, contents }`, where `contents` is the Gemini conversation so far.

- Calls `ai.models.generateContent` with:
  - the model already used in `server.ts`
  - the persona system instruction
  - the tool declarations for that task
- Returns `{ functionCalls }` or `{ text }`.
- The server has no Firebase access and never runs tools.
- Simple per-IP rate limit.
- `apiKey` missing: return 503 with a clear message.

**Client: agent runner `src/lib/agent/runAgent.ts`**

- Loops: call `/api/agent`, run the returned read-only tool calls on the client against data already loaded in context, append the function responses, and call again.
- Hard limit: 6 steps.
- Each step is recorded as `{ tool, summary }` for the steps panel.
- The loop ends when the model calls the task's **propose tool**. Its arguments become the proposal payload.

**Tools.** All are read-only and run on the client with the signed-in student's data only:

- `getSkillProfile`
- `getMyProjects`, which includes rubric scores and teacher feedback
- `getMyPrestasi`
- `getMyCvs`
- `getDtpTrack(code)`, which returns skills to build and career prospects
- `getRubric`

Propose tools, one per task, each with a strict JSON schema:

- `proposeDevelopmentPlan`
- `proposeProjectDocumentation`
- `proposePortfolio`
- `proposePklPrep`

**Persona** (system instruction, Indonesian):

- A warm, concise career mentor for SMK students.
- Honest about evidence: says "belum ada bukti", never "lemah".
- Never decides for the student, and always explains why.
- Answers only from tool data.

**Storage:** a new private collection `agentProposals/{id}`:

```
{ uid, task: 1|2|3|4, trigger: string, triggerKey: string, status: 'pending'|'approved'|'rejected',
  steps: { tool: string; summary: string }[], payload: object, createdAt, decidedAt?,
  progress?: Record<string, boolean> }   // task 1 to-do checkboxes
```

- Rules:
  - Owner read and create.
  - The owner may update only `status`, `decidedAt` and `progress`.
  - Admin read.
  - No delete.
- `triggerKey`, for example `revision:<projectId>`, prevents duplicate proactive runs.
- Writes caused by approval use the existing paths and rules:
  - Task 3: the CV library via `saveProfile`.
  - Task 2: form state only.

## Constraints

- The stack stays as it is. Gemini goes through `@google/genai` (already installed), using `GEMINI_API_KEY` from `.env`.
- UI follows the dashboard style:
  - borderless white `rounded-panel` cards
  - `font-medium` headings
  - `zinc-900` for active states
  - brand red used sparingly
- Copy is in Indonesian.
- `npm run lint` must pass. Rules tests go in `scripts/test-rules.sh`. Pure logic (triggers, payload validation) gets assert-based self-checks.
- Demo safety: seed one pending proposal per task for sample student Rizky, so the demo works even if the API fails. Seeds are clearly sample data in emulator/dev only.

## Approaches considered

- **A. Chat-based widget.** Fastest, but reads as a generic chatbot and is weakly integrated. Rejected.
- **B. Contextual agent at each work point, plus an inbox tab.** Chosen. It best fits "integrated with the main flow" and the human-AI collaboration story for the UI/UX judges.
- **C. B plus a chat panel.** Deferred to a later phase; it reuses B's tools.
- **MCP server in front of Gemini.** Possible via `mcpToTool()`, but it adds a process and a transport with no benefit for a single web app. Deferred.

## Phasing (one plan per phase)

1. Agent runtime (`/api/agent`, runner, tools, persona), `agentProposals` with rules, inbox tab, and task 1 with its trigger.
2. Task 2 in the project form.
3. Task 3 in CV Saya.
4. Task 4.

## Left to the builder

- The exact prompt wording and JSON schemas per propose tool.
- The layout of the proposal card and the steps panel.
- The agent's display name stays "Asisten Karier" unless the user renames it.
