# Skomdaverse Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A lazy-loaded "Skomdaverse" page where visitors explore a voxel SMK Telkom Sidoarjo campus (drone + walk camera) and tap registered students' avatars to open their profiles.

**Architecture:** React Three Fiber scene under `src/skomdaverse/`, code-split from the main bundle. Pure data/logic (voxel geometry, campus layout, resident placement) lives in plain TS modules with Vitest tests; React components only render them. Student data comes from the existing `useStudents()` and `useProjects()`/`useAchievements()`.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind, `three`, `@react-three/fiber`, `@react-three/drei`, Vitest (dev), Firebase Emulator for local data.

**Spec:** `docs/superpowers/specs/2026-12-01-skomdaverse-design.md`

## Global Constraints

- New runtime deps only: `three`, `@react-three/fiber`, `@react-three/drei`. Dev dep: `vitest`.
- three.js must not be in the main chunk (page is `React.lazy`).
- Style: full voxel pixel art; scene rendered at reduced resolution, upscaled with nearest-neighbour (`image-rendering: pixelated`).
- 1 voxel = 0.5 m. Target ≥ 30 fps mid-range Android, 60 fps laptop. Assets < ~5 MB.
- Only real registered students (role `siswa`); never show email/phone/NISN; no fake residents.
- Camera modes named exactly "Jelajah" and "Jalan kaki"; nav label "Skomdaverse"; visitor character "Pengunjung"; templates `'siswa' | 'siswi'`.
- Profile field: `avatarTemplate?: 'siswa' | 'siswi'` on `UserProfile`, editable by the owner.

## Review Focus

1. **Zero students** (fresh production DB) → empty campus still renders, no crash, short note "Belum ada siswa terdaftar". Test in Task 4.
2. **Hundreds of students** (e.g. 600) → placement stays inside zones without overlap, rendered with instancing. Test in Task 4.
3. **Student without DTP (kelas 10) or without avatar template** → placed in their jurusan group, neutral template. Test in Task 4.
4. **Device without WebGL** → friendly message with link back to Siswa directory instead of a blank page. Test in Task 1.
5. **Touch-only phone** → Jelajah pan/pinch and Jalan kaki joystick usable; no hover-only info. Manual check in Task 6.

---

### Task 1: Tech setup — dependencies, lazy page, nav entry, pixelated canvas

**Files:**
- Modify: `package.json` (deps + `"test": "vitest run"`)
- Create: `src/skomdaverse/SkomdaversePage.tsx`, `src/skomdaverse/webgl.ts`, `src/skomdaverse/webgl.test.ts`
- Modify: `src/App.tsx` (tab `skomdaverse`, `React.lazy` import), `src/components/Navbar.tsx` (`NavPageTab` + menu item)

**Interfaces:**
- Produces: `default export SkomdaversePage(props: { onBack: () => void; onOpenStudent: (uid: string) => void })`; `hasWebGL(): boolean`; `NavPageTab` includes `'skomdaverse'`.

- [ ] **Step 1:** `npm install three @react-three/fiber @react-three/drei` and `npm install -D vitest @types/three`; add `"test": "vitest run"`.
- [ ] **Step 2: Failing test** `webgl.test.ts`: `hasWebGL()` returns `false` when `document.createElement('canvas').getContext` returns `null` (stub), `true` when it returns an object.
- [ ] **Step 3:** Run `npx vitest run src/skomdaverse` → FAIL (module missing).
- [ ] **Step 4:** Implement `hasWebGL` (try `webgl2` then `webgl`, catch → false).
- [ ] **Step 5:** `SkomdaversePage`: full-screen `<Canvas>` with `dpr={0.5}` (pixel look), canvas style `image-rendering: pixelated`, orthographic camera at an isometric angle, ambient + directional light, a 120×120 m grass plane, drei `MapControls`; back button "Kembali ke Showcase". If `!hasWebGL()` render message "Perangkat ini belum mendukung Skomdaverse" + button to the Siswa directory.
- [ ] **Step 6:** App/Navbar: add "Skomdaverse" nav item; App renders `<Suspense>` + lazy page for tab `skomdaverse` (no Navbar/Footer on this tab).
- [ ] **Step 7: Verify:** `npm test` PASS; `npx vite build` then confirm `three` code is only in a separate chunk (grep `WebGLRenderer` appears in a non-`index-*.js` chunk); open `npm run dev:local`, click "Skomdaverse", see the pixelated grass plane, pan/zoom works.
- [ ] **Step 8: Commit** `feat(skomdaverse): lazy-loaded page with pixelated canvas`.

### Task 2: Voxel kit

**Files:** Create `src/skomdaverse/voxel.ts`, `src/skomdaverse/voxel.test.ts`, `src/skomdaverse/VoxelMesh.tsx`

**Interfaces:**
- Produces: `type Voxel = { x: number; y: number; z: number; color: string }`; `box(x, y, z, w, h, d, color): Voxel[]` (inclusive origin, sizes in voxels); `shell(...)` same args, only outer faces; `VOXEL = 0.5` (metres); `<VoxelMesh voxels={Voxel[]} />` rendering one `InstancedMesh` per colour.

- [ ] **Step 1: Failing tests:** `box(0,0,0,2,3,4,'#fff').length === 24`; `shell(0,0,0,3,3,3,'#fff').length === 26`; all voxels of `box` have unique `x,y,z`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** `VoxelMesh` groups by colour into instanced boxes of size `VOXEL`; render a test house on the page and check visually.
- [ ] **Step 6: Commit** `feat(skomdaverse): voxel helpers and instanced voxel mesh`.

### Task 3: Campus layout

**Files:** Create `src/skomdaverse/campus.ts`, `src/skomdaverse/campus.test.ts`, `src/skomdaverse/Campus.tsx`

**Interfaces:**
- Consumes: `box`, `shell`, `Voxel`, `VoxelMesh`.
- Produces: `type Rect = { x: number; z: number; w: number; d: number }` (voxels, top-down); `CAMPUS: { fence: Rect; buildings: { id: 'utama' | 'gedungB' | 'depan'; rect: Rect; floors: number }[]; courtyard: Rect; court: Rect; field: Rect; road: Rect }`; `RESIDENT_ZONES: Rect[]` (courtyard + field); `buildCampusVoxels(): Voxel[]`.

- [ ] **Step 1: Failing tests:** building rects do not overlap each other; every building, courtyard, court and field rect lies inside `fence`; `RESIDENT_ZONES` do not overlap buildings.
- [ ] **Step 2–4:** Run FAIL → implement layout from the spec's map (main building: 3 floors, white walls, red pillars every 4 voxels, glass tower with sign colour `#E52535` frame, red canopy, brown roof `#8B4A2B`; Gedung B: 3 floors, roof `#C8642F`; front building: 2 floors, grey `#6B7280`, flat roof; paving `#9CA3AF`; court `#B5543A`; field/grass `#4F9A3A`; red fence `#E52535`; road `#3F3F46`; one ring of simple houses outside the fence) → PASS.
- [ ] **Step 5:** `Campus` renders `buildCampusVoxels()` once (memoised); check on the page against the drone photos with the PO.
- [ ] **Step 6: Commit** `feat(skomdaverse): voxel campus layout`.

### Task 4: Residents placement and avatars

**Files:** Create `src/skomdaverse/residents.ts`, `src/skomdaverse/residents.test.ts`, `src/skomdaverse/Residents.tsx`, `src/skomdaverse/avatar.ts`

**Interfaces:**
- Consumes: `RESIDENT_ZONES`, `useStudents()` from `src/context/useStudents.ts`.
- Produces: `type Resident = { uid: string; name: string; group: string; template: 'siswa' | 'siswi' | 'netral'; x: number; z: number }`; `placeResidents(students: UserProfile[], zones: Rect[]): Resident[]` (deterministic, grouped by `specialization`, else `major`, else `'Lainnya'`); `avatarVoxels(template): Voxel[]`; `<Residents onSelect={(uid: string) => void} />`.

- [ ] **Step 1: Failing tests:** `placeResidents([], zones)` → `[]`; 600 generated students → 600 residents, all inside a zone, minimum distance ≥ 2 voxels; student without `specialization` grouped by `major`; same input → same output (deterministic); only `role === 'siswa'` included.
- [ ] **Step 2–4:** Run FAIL → implement (grid slots per group, groups laid out across zones) → PASS.
- [ ] **Step 5:** `Residents` renders avatars instanced per template, pointer/tap → `onSelect(uid)`; when there are no students show overlay text "Belum ada siswa terdaftar".
- [ ] **Step 6: Commit** `feat(skomdaverse): student residents on campus`.

### Task 5: Profile card and search

**Files:** Create `src/skomdaverse/ProfileCard.tsx`, `src/skomdaverse/Search.tsx`; Modify `SkomdaversePage.tsx`

**Interfaces:**
- Consumes: `Resident`, `useStudents()`, `useProjects()`, `useAchievements()`, `onOpenStudent(uid)`.
- Produces: camera `flyTo(x: number, z: number)` in the page.

- [ ] **Step 1:** Card shows photo (initial fallback), name, DTP, jurusan, angkatan, counts of approved projects (author or team member by uid) and approved achievements; button "Lihat profil lengkap" → `onOpenStudent(uid)`. No email/phone/NISN.
- [ ] **Step 2:** Search input "Cari siswa…" filters residents by name; choosing one calls `flyTo` and opens its card; instant move when `prefers-reduced-motion`.
- [ ] **Step 3: Verify** in `dev:local`: tap Anisa → card with 3 karya; search "Rizky" → camera moves, card opens; "Lihat profil lengkap" opens her/his profile page.
- [ ] **Step 4: Commit** `feat(skomdaverse): profile card and student search`.

### Task 6: Player character, Jalan kaki mode, template choice

**Files:** Create `src/skomdaverse/Player.tsx`, `src/skomdaverse/controls.ts`, `src/skomdaverse/controls.test.ts`, `src/skomdaverse/TemplatePicker.tsx`; Modify `src/types.ts`, `scripts/test-rules.sh`

**Interfaces:**
- Produces: `step(pos: {x,z}, input: {dx,dz}, dt: number, blocked: Rect[]): {x,z}` (speed 4 m/s, stops at building rects and the fence); `UserProfile.avatarTemplate`.

- [ ] **Step 1: Failing tests:** `step` moves 4 m/s; never ends inside a building rect; stays inside the fence.
- [ ] **Step 2–4:** Run FAIL → implement → PASS.
- [ ] **Step 5:** Mode switch "Jelajah" / "Jalan kaki"; walk with WASD/arrows and an on-screen joystick on touch devices; camera follows the player.
- [ ] **Step 6:** Logged-in student without `avatarTemplate` sees `TemplatePicker` (Siswa / Siswi) on first entry, saved with `updateDoc(users/uid, { avatarTemplate })`; visitors play "Pengunjung".
- [ ] **Step 7:** Add rules check "siswa set own avatarTemplate (200)"; run `npm run test:rules` → all pass.
- [ ] **Step 8: Verify** manually on a phone-sized viewport (375×812): pan, pinch, joystick all work.
- [ ] **Step 9: Commit** `feat(skomdaverse): player character, walk mode, template choice`.

### Task 7: HUD, loading, performance pass

**Files:** Modify `SkomdaversePage.tsx`; Create `src/skomdaverse/Hud.tsx`

- [ ] **Step 1:** HUD in Skomda style: mode switch, search, DTP legend, back button; loading screen with progress (drei `useProgress`).
- [ ] **Step 2:** Performance: drei `PerformanceMonitor` lowers `dpr` (min 0.35) when fps < 30; static campus merged once; check fps with 600 sample students on a 375×812 viewport.
- [ ] **Step 3: Verify:** `npm test`, `npx tsc --noEmit`, `npx vite build` pass; main chunk size unchanged (±5 %) vs. before Task 1.
- [ ] **Step 4: Commit** `feat(skomdaverse): HUD, loading and performance`.
