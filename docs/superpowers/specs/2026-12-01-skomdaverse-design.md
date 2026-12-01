# Skomdaverse — Design (Phase 1)

Status: draft, awaiting Product Owner approval · 2026-12-01

## 1. Intent

Skomdaverse is a page on Showcase Skomda where anyone can explore a voxel (pixel-art 3D) version of the SMK Telkom Sidoarjo campus and meet the registered students. Every student on the website appears in the world as an avatar; tapping an avatar opens that student's profile. It turns the student directory into a place you walk around in, which serves both students (a fun reason to complete their profile) and the school (a memorable showcase for visitors, HRD and prospective students).

Genre reference for camera and feel only: an explorable 3D city seen from a drone (simulasiindonesia.com). We take the explore-and-tap idea, not its UI, economy, chat, or art.

## 2. Goals (phase 1)

1. A voxel campus that people who know SMK Telkom Sidoarjo recognise at a glance (main building, building B, front building, courtyard, basketball court, field, fence and gate, road).
2. Two camera modes: **Jelajah** (free drone camera: pan, zoom, rotate) and **Jalan kaki** (third-person camera following the player's character).
3. Every eligible registered student is present as a voxel avatar; tap/click shows a profile card with a link to the full profile.
4. Logged-in students pick one of two template characters (siswa / siswi); visitors without an account play as a default "Pengunjung" character.
5. Runs acceptably on a mid-range Android phone in the browser.

## 3. Non-goals (phase 1)

- Real-time multiplayer, seeing other players move, chat, emotes.
- Economy, levels, XP, quests, inventory, skins shop (skins come later).
- Building interiors (labs per DTP, classrooms). Exterior only.
- Exact 1:1 survey accuracy of the campus.

## 4. Anti-goals (would be a failure even if it works)

- Showing private data in the world: no email, phone, NISN; students whose profile is set to "hanya lewat link" must not appear.
- A page that is unusable on school phones (stutters below ~30 fps, or takes more than ~10 s to show something).
- Copying another game's interface or assets.
- Invented content: avatars must map to real registered students; no fake students to make the world look busy.

## 5. Constraints

- Stack stays as decided: React 19 + TypeScript + Vite + Tailwind, Firebase (Firestore) for data. New dependencies for this page: `three`, `@react-three/fiber`, `@react-three/drei` (only these).
- Student data comes from the existing `useStudents()` (Firestore `users`, role `siswa`) and approved projects/achievements already loaded by the app. No new collections in phase 1.
- Privacy rules from the product decisions apply (contact and sensitive data never public).
- Local development uses the Firebase Emulator with sample students (`npm run dev:local`).
- The 3D page must be lazy-loaded so the rest of the site does not download three.js.

## 6. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **A. Three.js voxel world + pixelated render, React Three Fiber** | Matches the vision and the PO's three.js experience; campus must be modelled in blocks; needs care for phone performance | **Chosen** |
| B. 2D pixel tile map (top-down RPG) | Lightest, easy sprites; not 3D, no drone camera | Rejected: not the vision |
| C. Static isometric illustration with clickable hotspots | Fastest; cannot be explored | Rejected: no exploring |

Style: **full voxel pixel art** (PO choice over low-poly). Rendering: scene rendered at a reduced resolution and upscaled with nearest-neighbour filtering for crisp pixels (also improves performance).
Library: **React Three Fiber** (my call: profile card, auth and data reuse existing React components); plain three.js concepts carry over.

## 7. The world

Layout from the PO's drone photos (road at the front-left):

```
 houses (orange roofs) ··············································
 ·  ┌─────────── MAIN BUILDING (3 floors) ────────────┐   houses
 ·  │ white + red pillars · brown tiled hip roof      │
 ·  │      [glass tower "SMK Telkom Sidoarjo"]        │
 ·  └──────────────[red canopy]──────────────────────┘
 ┌ BUILDING B (3 fl,┐
 │ orange roof,     │  ▒▒▒ COURTYARD (paving, flagpole, palms) ▒▒▒  ░ field ░
 │ red banner)      │
 ├ FRONT BUILDING ──┤  ▓▓ BASKETBALL COURT (brick red) ▓▓
 │ (2 fl, grey,     │
 │ flat roof)       │  motorcycle parking
 └──────────────────┘
 ═[red gate]══ red fence ═════════════════════════════════════
 ░░░░░░░░░░░░░ MAIN ROAD ░░░░░░░░░░░░░   telecom tower
```

- Inside the fence: detailed voxels (buildings with window grids, red pillars, glass tower and sign, canopy, flagpole, palms, court lines, parked motorbikes as simple props).
- Outside the fence: road and one ring of simplified houses as backdrop; beyond that, fog.
- Scale: 1 voxel ≈ 0.5 m. Exact sizes are estimated from photos and adjusted with the PO (satellite image/denah would improve accuracy).

## 8. People

- **Players:** template character siswa or siswi, chosen once by a logged-in student (stored on their profile as `avatarTemplate: 'siswa' | 'siswi'`; default asked on first entry). Visitors use "Pengunjung". Characters are voxel, ~2 m tall, idle and walk animation.
- **Residents:** one avatar per eligible student (role `siswa`, not link-only once that setting exists). Placed by the system in groups per DTP across the courtyard and field (kelas 10 without DTP in their own group by jurusan). Avatar uses the student's chosen template; until a student picks one, a neutral template. A floating name tag appears when near or hovered.
- **Tap/click a resident:** profile card (photo, name, DTP, jurusan, angkatan, number of verified projects and achievements) with "Lihat profil lengkap" opening the existing profile page.

## 9. Controls & UI

- Desktop: drag to pan / rotate, wheel to zoom (Jelajah); WASD/arrow keys to walk (Jalan kaki); click to select.
- Mobile: one-finger drag pan, pinch zoom, two-finger rotate (Jelajah); on-screen joystick (Jalan kaki); tap to select.
- HUD in Skomda style (not the reference game's): mode switch Jelajah / Jalan kaki, button back to the website, student search (type a name → camera flies to that avatar), small legend of DTP groups.
- Loading screen with progress; reduced-motion users get instant camera moves.

## 10. Performance budget

- Target 30+ fps on a mid-range Android, 60 fps on laptops.
- Static campus voxels merged into a few meshes; residents rendered with instancing; render resolution scaled down (pixel effect) and adjusted if fps drops.
- Page code-split and lazy-loaded; assets < ~5 MB total for phase 1.

## 11. Entry point

New navbar item "Skomdaverse" (and a teaser block on the home page later). Route on the existing tab system as `skomdaverse`; when URL routing lands (P0), it becomes `/skomdaverse`.

## 12. Decided vs. left to the builder

Decided by the PO: explore the campus with drone camera; students as tappable avatars opening their profile; template characters siswa/siswi chosen by students, skins later; full voxel pixel style; reference = the PO's drone photos.

Builder/Claude calls (PO may override): React Three Fiber; visitors allowed as "Pengunjung"; residents are persistent avatars, not live players; exterior only; grouping by DTP; scale 1 voxel ≈ 0.5 m; `avatarTemplate` field on the user profile; nav entry name "Skomdaverse".

Left to the builder: voxel modelling approach (code-generated boxes vs. imported .vox), exact colours sampled from the photos, animation details, camera limits.

## 13. Open items

- Exact campus dimensions: a satellite screenshot or denah from the school would improve accuracy.
- "Hanya lewat link" profile setting does not exist yet in the data model (P2); until then all registered students are shown.
