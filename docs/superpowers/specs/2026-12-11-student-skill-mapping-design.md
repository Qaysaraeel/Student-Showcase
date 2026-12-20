# Student Skill Mapping (Peta Kompetensi) — Design

Status: draft, awaiting approval. Phase 1 = student side only.

## Intent

Every student gets a personal competency map, built mainly from a self-assessment questionnaire the student fills in. Website data (projects, prestasi, teacher rubric scores) only supports and validates it; it never changes the numbers.

The map serves three readers:

1. **The student** sees their strengths, development areas and the 3 DTP fields that suit them best.
2. **Hubin** (later phase) matches students to PKL places by competency and preferred region.
3. **The student's AI agent** (later phase) uses the map as a personal knowledge profile: abilities, interests, gaps and development needs.

**Why questionnaire-first:** not every student uploads strong projects or joins competitions. Activity on the platform says little about ability for those students. The student's own structured answers are the strongest data, and platform activity only confirms or questions them.

## Goals (phase 1)

- A questionnaire of about 45 items (about 12 minutes) in the student dashboard. Progress autosaves and the student can resume.
- Results:
  - a 7-axis spider chart (0–100 per axis)
  - a validation status per axis
  - the top 3 recommended DTP fields with a reason for each
  - 3 preferred PKL regions in priority order
- Results are stored so that a later Hubin view and the AI agent can read them without recomputing.
- The student can retake the questionnaire; earlier scores are kept as history.

## Non-goals (phase 1)

- Hubin role, Hubin pages and PKL matching.
- AI agent features.
- PKL partner or company data.
- Admin editing of questions; items live in code.

## Anti-goals

These make the feature a failure even if it works technically:

- **Website data lowers a student's score.** A student with no projects or prestasi must not look weak.
- **Answers become publicly readable.** The students are minors, and their answers include worries and self-ratings.
- **Recommendations read as orders.** "Rekomendasi bidang" is a mirror, not an instruction to switch DTP.

## The 7 axes

| Key | Axis (UI label) | Evidence from the website (validation only) |
|---|---|---|
| `technical` | Teknis bidang | rubric `technicalExecution`, approved projects in own DTP, prestasi |
| `problemSolving` | Pemecahan masalah | rubric `technicalExecution`, competition prestasi (indirect) |
| `creativity` | Kreativitas & inovasi | rubric `innovation`, prestasi |
| `communication` | Komunikasi & dokumentasi | rubric `presentationDocumentation` |
| `teamwork` | Kerja tim | rubric `teamCollaboration`, team projects |
| `planning` | Perencanaan & disiplin diri | rubric `planning` |
| `learning` | Kemauan belajar | score rise after revision (indirect) |

## Questionnaire

There are 4 sections. Section order is fixed, and each section is one screen or step.

1. **Minat bidang** (about 10 items)
   - Activity statements, e.g. "Saya senang merancang tampilan aplikasi", answered on a 1–5 liking scale.
   - Each item maps to one or more of the 9 DTPs.
2. **Kemampuan diri** (21 items)
   - 3 behavioural statements per axis, answered on a 1–5 agreement scale.
   - Statements describe behaviour, not a self-rating of skill. Write "Saya biasa memecah tugas besar jadi langkah kecil dan membuat jadwal", not "Seberapa jago kamu merencanakan?".
3. **Situasi kerja** (7 items)
   - 1 scenario per axis with 4 options; each option carries a weight of 0, 33, 67 or 100.
   - Example: "Anggota timmu tidak mengerjakan bagiannya H-2 tenggat. Apa yang kamu lakukan?"
4. **Tujuan & PKL** (about 6 items)
   - 3 preferred regions, ranked 1–3 and unique, chosen from a fixed list.
   - Preferred place type: startup, perusahaan besar, instansi or UMKM (multi-select).
   - Career target (short text).
   - What I want to learn (free text).
   - Worries about PKL (free text, optional).

Before section 1 there is a consent screen. It says what is stored and who can see it: the student and admin now, and Hubin in a later phase. The student must tick a box to continue.

**Region list (builder's call; Hubin edits it later):** Sidoarjo, Surabaya, Gresik, Mojokerto, Pasuruan, Malang, Jakarta, Bandung, Bali, Lainnya.

## Scoring

- **Axis score** = 0.7 × (mean of section 2 items, scaled from 1–5 to 0–100) + 0.3 × (section 3 scenario weight).
- **DTP fit** = 0.6 × interest + 0.4 × competence fit.
  - **Interest:** the mean of section 1 items mapped to that DTP, scaled to 0–100.
  - **Competence fit:** each DTP has an axis weight profile that sums to 1, stored in code. Fit = Σ(weight × axis score).
- **Top 3:** the 3 highest-fit DTPs, each with a generated reason. The reason names the highest-scoring interest and the highest weighted axis, e.g. "minat desain tinggi, Kreativitas 82".
- **The student's current DTP** is always shown with its rank, e.g. "DTP-mu sekarang: SD (peringkat 2 dari 9)".

### DTP axis profiles

The builder proposes these; the user reviews them. Starting emphasis:

- VCD and DM: creativity, communication
- SA, NI, CE and CS: technical, planning
- AI and SD: problemSolving, learning
- IoT: technical, problemSolving

### Validation status

This is computed on read, per axis, from the student's approved projects and approved prestasi:

| Status | Rule |
|---|---|
| `confirmed` ✓ | evidence exists and the evidence score is ≥ axis score − 15 |
| `none` · | fewer than 2 evidence data points; this status is neutral |
| `check` ⚠ | at least 2 data points and the evidence score is < axis score − 15 |

- Evidence score for an axis is the mean of the related rubric criterion across approved projects. Prestasi only count toward data points and toward `confirmed`.
- For the student, `check` is shown as a development suggestion, not a warning.
- The status never changes the axis score.

## Data

A new collection: `skillProfiles/{uid}`.

```
{
  uid, questionnaireVersion: 1,
  consentAt, status: 'draft' | 'completed',
  answers: { [itemId]: number | string | string[] },   // raw, autosaved
  scores: { technical, problemSolving, creativity, communication, teamwork, planning, learning }, // 0-100
  dtpFit: [{ code, score, reason }],   // all 9, sorted desc
  regions: [string, string, string],   // priority order
  placeTypes: string[], careerTarget, learnGoal, pklWorries,
  completedAt, updatedAt,
  history: [{ completedAt, scores, topDtp: string[] }]  // earlier completions
}
```

- Scores and DTP fit are computed on the client when the student submits, and stored with the answers.
- Validation status is not stored, because the evidence keeps changing.
- **Firestore rules:**
  - The owner can read and write their own document, but cannot write another student's.
  - Admin can read all documents.
  - Nobody else can read. Hubin and guru read access is added in a later phase.
- Item bank, weights, region list and DTP profiles live in `src/data/skillQuestionnaire.ts` with `QUESTIONNAIRE_VERSION`.

## UI

- **New dashboard tab: "Peta Kompetensi"**, added to `SidebarTab` in `StudentWorkspace.tsx` and to the dock nav.
  - Not completed: an intro card with "Mulai kuesioner". Starting from a draft resumes it.
  - Completed:
    - a radar chart (recharts `RadarChart`, one series, brand red, with a validation icon at each axis end and a legend for the icons)
    - a "Rekomendasi bidang" Top 3 list with fit bars and reasons, plus the current DTP's rank
    - "Wilayah PKL" chips in priority order
    - an "Isi ulang" button
    - the completion date
  - The radar must follow the dataviz rules:
    - single series, so no legend box
    - values shown in a tooltip and in a visible table or list below the chart
- **Questionnaire flow:** full-page steps inside the dashboard: consent, then sections 1–4, then a result.
  - A progress bar and Kembali/Lanjut buttons.
  - Answers autosave to the draft on every step change.
  - A section must be fully answered before moving on, except for optional free text.
- **Overview tab:** while the questionnaire is not completed, show a prompt card "Kenali kompetensimu" that links to the tab.
- **Style:** follow the existing dashboard style: white `rounded-panel` cards, `border-zinc-200`, brand red accents.

## Constraints

- The stack stays as it is: React 19, TypeScript, Tailwind 4, Firestore, recharts. No new dependency.
- Copy is in Indonesian.
- `npm run lint` (tsc) must pass.
- Firestore rules must get tests in the existing `npm run test:rules` suite.
- Seed (`src/data/mockSeed.ts`): add completed `skillProfiles` for a few sample students so the demo shows results.

## Approaches considered

- **A. A field on the `users` document.** Least code, but `users` is publicly readable (`allow read: if true`), so the answers would be public. Rejected.
- **B. A separate `skillProfiles/{uid}` collection with stored scores.** Chosen. Private rules, and Hubin can later query by score or region directly.
- **C. As B, but scores always recomputed from answers.** Cleanest data, but a later Hubin view could not query or filter without loading every answer set. Rejected.

## Calls made without asking (check these)

- **Retake:** answers start empty. The previous result moves into `history`. There is no time limit between retakes.
- **Region "Lainnya":** a plain option with no free-text field.
- **Weights:** 70/30 for axis scores, 60/40 for DTP fit, and 15 points as the validation threshold.

## Left to the builder

- Write the full item bank in Indonesian, following the rules and examples above. The user reviews the items before release.
- Map interest items to DTPs.
- Propose the DTP axis weight profiles.
- Exact layout of the questionnaire steps and the result tab.
- How history is shown is optional in phase 1. Storing it is required.
