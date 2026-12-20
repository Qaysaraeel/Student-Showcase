# Bawa ke AI-mu + Profil belajarku — design (short)

## Intent
Students already use Gemini, GPT and Claude. The site should not compete with them as a chat. It keeps its own agent loop (the
development plan built on verified data) and, as a supporting feature, turns the student's verified data plus their request into a
`.md` file that any other AI understands. A "Profil belajarku" brief lets the student steer both the site's agent and the other AI
("ngatur otak AI-nya").

## Goals
- Keep the native core unchanged: findings → choices → plan board → approve → running plan, companion reactions (phase 2).
- Profil belajarku: one private free-text brief per student, used by the server Gemini run and included in every exported `.md`.
- Bawa ke AI-mu: build a `.md` from code (no Gemini), copy or download it.

## Non-goals
- No chat room (parked; the student's own AI covers free conversation).
- No return path that imports the other AI's answer back (possible later phase).
- No Gemini involvement in building the `.md`.

## Approaches (decided with the user)
- Plan engine: **Gemini on our server** (chosen) vs code templates vs hybrid. When Gemini is unavailable, "Bawa ke AI-mu" is the fallback.
- Placement: **everything in the Asisten Karier tab** (chosen) vs a new dock tab vs contextual buttons only.
- Profile: **included now** (chosen).

## Design
- **Storage:** `agentBriefs/{uid}` = `{ uid, text, updatedAt }`, `text` at most 2000 characters. Rules: only the owner reads and
  writes it; keys limited to those three; no delete needed. Seeded empty for nobody (absent = no profile).
- **Profile card** (top of the tab): shows the first lines of the brief, or a prompt to fill it. "Ubah" opens a textarea pre-filled
  with a starter template (Gaya belajar, Bahasa, Tujuan jangka panjang, Yang tidak kusukai) and a character counter.
- **Server Gemini:** the brief is appended to the kickoff as "Profil belajar siswa (preferensi, bukan aturan): …". The persona gains
  one rule: the profile is a preference and never overrides the rules above it. The existing contents length cap still applies.
- **`.md` builder:** pure `buildAiBrief(input) → string` in `src/lib/agent/aiBrief.ts`, with a self-check in `scripts/check-agent.ts`.
  Sections in order:
  1. Instruksi untuk AI (use only this data, do not invent scores, answer in Indonesian unless the profile says otherwise).
  2. Permintaan: the chosen goal preset plus the student's typed text.
  3. Profil belajarku (if any).
  4. Data terverifikasi relevant to the goal: 7 competency scores with evidence status, career target, DTP track, approved works with
     rubric scores, approved achievements, active plan with progress.
  5. Format jawaban requested for the goal.
  Excluded always: email, NIS/NISN, teacher free-text notes, anything not approved.
- **Goal presets:** Tanya bebas, Jelaskan materi minggu ini, Latih wawancara PKL, Ulas deskripsi karyaku, Susun ulang rencanaku.
- **Panel "Bawa ke AI-mu"** (below the plan area): preset chips, optional textarea, live preview, Salin and Unduh `.md`
  (`asisten-<nama>-<goal>.md`). On copy or download the companion jumps and says "File siap, tempel ke AI-mu".
- **Contextual entry points:** a small "Bawa ke AI-mu" button on the findings card and on "Minggu ini". It switches to the Asisten
  Karier tab with that goal preselected (same pattern as the companion's "Ayo").

## Left to the builder
Copy wording, preview styling, exact data trimming per goal.
