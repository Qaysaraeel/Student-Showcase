# Agen Pixel & Asisten Karier Interaktif — Design

Status: draft, awaiting approval. Builds on `2026-12-11-asisten-karier-design.md` (phase 1, done) and the approved spike `design/spike/agent-avatar/index.html`.

## Intent

Users found Asisten Karier phase 1 too plain and text-heavy. The agent hands over one long document, and the student can only approve or reject it. For the competition theme (human-AI collaboration), the student has to visibly take part. They should get there through a few quick choices, not by reading.

Two changes fix this:

1. **A personal pixel agent.** Each student gets a pixel character drawn in code, styled like the user's reference sprites: a red Telkom blazer and a chibi head. The student picks gender, hair and skin tone, and names the agent. The character lives in the student dashboard as a **moment-based companion**. It reacts with short bubbles and movement: walking, pointing, jumping, thinking.
2. **A co-created plan instead of a finished document.** The agent shows its findings as chips. The student makes 2–3 quick choices, and the agent builds a plan board. The student can replace, remove or edit single tasks before starting.

## Goals

### A. Avatar

- Port the spike's pixel engine to a React component `PixelAgent`. It renders an SVG or canvas, with each part outlined separately and palette swaps.
- Options (from the spike):
  - **Gender** picks the bottom garment: Laki-laki wears celana, Perempuan wears rok.
  - **Hair** depends on gender: Laki-laki gets Rapi or Jabrik; Perempuan gets Kuncir or Hijab.
  - **Skin tone**: 3 options.
- Poses: idle (breathing and blinking), walk (front-facing, mirrored for direction), jump, think, wave, point.
- **Setup:** the first time a student opens Asisten Karier, a picker shows a live preview of the character waving. The student names the agent (default "Asisten"). They can change it later from the Asisten Karier tab.
- **Storage:** a field `agentAvatar: { gender, hair, tone, name }` on `users/{uid}`. Owner updates to this field are already allowed: it is not a protected field. No rules change.

### B. Moment-based companion (student dashboard only)

- The character stands on a thin "floor" strip along the bottom of the dashboard viewport. For signed-in students it replaces the floating AI chatbot button while the dashboard is open. Public pages keep the chatbot.
- It moves only on meaningful moments:

| Moment | Character | Bubble (one line, at most 2 chip buttons) |
|---|---|---|
| Dashboard opened (once per session) | wave | "Halo, {nama}!" |
| Questionnaire just completed, no plan yet | walk to the Asisten Karier dock item, point | "Kuesioner selesai! Mau kususun rencana?" [Ayo] [Nanti] |
| Agent working | think | Live tool chips ("Membaca karya…") |
| Plan ready | point at the plan board | "Rencanamu siap, cek dulu ya" |
| A plan task checked | jump | "Mantap! {n} dari {total}" |
| A week completed | jump, then point | "Minggu {w} beres! Unggah sebagai bukti?" [Unggah karya] |

- Elements the companion can walk to carry `data-agent-anchor="<id>"`. The companion reads their position with `getBoundingClientRect`.
- Controls: a small button to hide the companion or bring it back, remembered in `localStorage`. With `prefers-reduced-motion` the companion never walks or jumps: it appears in place, idle, with no blinking.
- **Proactive behaviour changes from phase 1.** The questionnaire trigger no longer calls Gemini automatically. It becomes the companion nudge above, and Gemini runs only after the student says "Ayo". This saves quota and keeps the student in control. The `detectTriggers`/`shouldRun` logic stays and decides when to nudge.

### C. Co-created plan flow (Asisten Karier, task 1)

1. **Findings.**
   - One card with a mini radar and 3–4 chips built from data the client already has (no AI call):
     - the growth area with its score and evidence status
     - the career target
     - the number of verified works
     - the strongest axis
   - Clicking a chip shows the source value.
2. **Quick choices.** Chips only, no typing:
   - **Fokus:** the 3 lowest-scoring axes. The lowest is preselected, and each option shows a one-line reason.
   - **Waktu per minggu:** 2, 4 or 6 jam.
   - **Cara belajar:** Proyek, Kursus, or Lomba.

   The choices are added to the kickoff message. The agent must respect them.
3. **Agent run.**
   - The companion thinks while live tool chips animate in.
   - The propose schema gains per-task `hours` (number) and `kind` (`'belajar' | 'praktik' | 'bukti'`).
4. **Plan board.**
   - Four week columns of task cards. Each card has a kind icon, its hours, and the week's total against the chosen hours.
   - Per card:
     - **↻ Ganti**: one small agent call (new server task `replaceTask` with a propose tool returning one task). It replaces only that card.
     - **✕ Hapus**
     - **✎ edit inline**
   - "Kenapa?" reasons sit behind an info toggle.
   - **"Mulai rencana"** approves the plan. **"Buang"** rejects it.
5. **Running plan.**
   - Peta Kompetensi shows a progress ring, a "Minggu ini" card and checkboxes.
   - The radar draws the focus axis target (+10) as a dashed outline.

**Storage change.** The student must be able to edit a pending plan, so `agentProposals` rules let the owner update `payload` and a new `studentEdited: true` flag **only while `status == 'pending'`**. Status changes keep their existing limits. The card shows "Diubah olehmu" when `studentEdited` is set, so it is clear which parts the AI wrote.

## Non-goals

- Free-roam following of the scroll or cursor (approach B, rejected).
- Side-view walk sprites.
- The companion on public pages.
- The avatar on the public profile (later).
- Free chat.
- Tasks 2–4 of the agent (separate phases).
- Unlockable cosmetics or gamification.

## Anti-goals

- A companion that covers content or moves without a reason.
- Bubbles longer than one line.
- Animation that ignores reduced-motion.
- Any write without an explicit student action: Mulai, Hapus, Ganti, edit and checkbox are all explicit.

## Constraints

- No new dependencies.
- Dashboard style: borderless white `rounded-panel`, `font-medium` headings, `zinc-900` for active states, brand red used sparingly.
- Copy is in Indonesian.
- Every interactive control is a real `<button>` or `<input>` with a label, keyboard-reachable, with targets of at least 44px.
- The character canvas is decorative (`aria-hidden`); bubbles are an `aria-live="polite"` region.
- `npm run lint` passes.
- Pure logic gets assert self-checks: the pose function, findings, choice-to-kickoff text, week hour totals, and plan edit helpers. Rules changes get checks in `scripts/test-rules.sh`.
- Live Gemini is still unverified (no key in this environment). Seeds must make the full flow demoable without it: a seed findings state, the seed plan, and a canned **seed-only** replacement for "Ganti" that is clearly marked as sample data in dev and emulator mode.

## Approaches considered

- **Companion movement.** Moment-based (chosen) versus free-roam (rejected: distracting, covers content, much more animation).
- **Character assets.** Drawn in code (chosen: palette and part swaps, a few KB, sharp at any size, exports to SVG for Figma) versus image sprite sheets (rejected: every pose × every skin is a new drawing).
- **Plan editing.** Rejected: editing a local draft and writing only on "Mulai", because a reload loses the edits and the rules would need a create-as-approved path. Chosen: editing the pending proposal under a rule that allows payload changes only while pending.

## Left to the builder

- Canvas versus SVG output.
- Exact bubble timings.
- The board layout on mobile (columns stack).
- Prompt wording for the choices and for `replaceTask`.
- Where the hide-companion button sits.
