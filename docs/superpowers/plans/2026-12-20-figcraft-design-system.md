# Design System Student Showcase (FigCraft, hybrid) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengubah file FigCraft hasil capture (78 frame, skor audit 0) menjadi deliverable lomba: file yang tertata, dengan Design System yang terdokumentasi, layar yang memakai token dan komponen, prototype, dan bukti workflow AI. Perbaikan yang sama ikut disinkronkan ke kode website.

**Architecture:** Hybrid. Foundations dan Components dibangun bersih dari pola capture. Di layar, token di-bind ke semua elemen, tetapi instance hanya dipakai untuk elemen yang sederhana dan sering muncul. Elemen kompleks tetap capture dan hanya diberi nama. Sumber kebenaran token adalah `src/index.css`.

**Tech Stack:** FigCraft MCP (`run_command`, `batch`, `inspect_document`, `get_node`, `screenshot`, `compare_design`, `save_file`), React + Tailwind v4 (`src/`), `npm run lint`.

**Spec:** `docs/superpowers/specs/2026-12-20-figcraft-design-system-design.md`

## Global Constraints

- Tampilan dipertahankan. Tidak ada redesign layout, warna brand, atau fitur.
- Perubahan visual yang diizinkan hanya empat:
  - teks `#98A2B3` menjadi `#667085`;
  - ukuran font dibulatkan ke skala;
  - Arial/Inter menjadi Plus Jakarta Sans;
  - radius liar dibulatkan ke token (8/12/20/pill).
- `src/index.css` menang kalau Figma dan kode berbeda.
- File live: join `figcraft://join?host=192.168.100.226:47900&file=local&token=local-ec479bbfe37` dengan `collab.join`, lalu cek `collab.peers` sampai `status: "live"`.
- Snapshot sebelum tiap fase: `save_file` ke `/Users/qaesyaar/Documents/Traspac Competetion UIUX - Skomda Showcase/snapshots/<fase>-<YYYYMMDD>.figcraft`.
- Frame tidak pernah dihapus. State duplikat dipindah ke page `99 Arsip capture`.
- Penamaan frame: `<KODE>-<NN> <Nama layar>[ / <state>]`. Kode: `PUB`, `SIS`, `GUR`, `HUB`, `ADM`.
- Penamaan komponen: `Kategori/Nama`, dengan variant `Property=Value`.
- Toleransi instance: bergeser ≤2px; isi teks dan warna identik dengan capture. Kalau gagal, elemen kembali ke capture.
- Hemat token:
  - Baca dengan `outline` atau `fields` dan depth ≤3.
  - Output besar disimpan ke file dan disaring dengan `python3 -I`.
  - Screenshot memakai `maxSize` ≤1000, per frame.
- Sebelum mengubah suatu section, umumkan ke desainer section mana yang dikerjakan. Panggil `wait_for_changes` sebelum tiap batch.
- Setiap task diakhiri checkpoint persetujuan desainer. Commit kode hanya kalau desainer meminta.
- Cover: nama project + `Qaysar Aqeel Nugraha · SMK Telkom Sidoarjo · Product-Minded Designer`.
- Urutan pangkas kalau waktu mepet:
  1. Task 1–8 wajib.
  2. Task 9–11 berikutnya.
  3. Task 12 hanya flow 1–3.

## Review Focus

1. **Instance swap menimpa label.** Setiap salinan Button/Tab/Badge punya teks berbeda. Setelah swap, isi teks harus sama dengan sebelum swap. Cek di Task 8–10, langkah "verifikasi teks".
2. **Ikon dan state disabled ikut menggelap.** `#98A2B3` sah untuk ikon dan disabled. Hanya node `TEXT` yang diganti ke `text/tertiary`. Cek di Task 6.
3. **Teks merah brand di atas `#F8F9FA`** (48 temuan kontras). Teks ≥18px bold atau ≥24px dibiarkan. Teks merah yang lebih kecil memakai `brand/hover` `#CF1D2D`. Cek di Task 6 dan Task 13.
4. **Teks kecil yang di-scale** (pratinjau CV, pixel art, ukuran pecahan <10) tidak dinormalisasi ke skala. Cek di Task 6.
5. **Desainer mengedit di tengah batch.** `wait_for_changes` mengembalikan perubahan pada section yang sedang dikerjakan, sehingga batch berhenti dan dilaporkan. Cek di Task 8–10.

---

### Task 1: Snapshot dan baseline

**Files:**
- Create: `/Users/qaesyaar/Documents/Traspac Competetion UIUX - Skomda Showcase/snapshots/A-20261220.figcraft`
- Create: `/Users/qaesyaar/Documents/Traspac Competetion UIUX - Skomda Showcase/process/audit-log.md`

**Interfaces:**
- Produces: `audit-log.md` berisi tabel `| Fase | Tanggal | Skor | High | Medium | Low | Catatan |`. Task 7, 11, 13, dan 15 menambah baris.

- [ ] **Step 1:** `collab.join` ke link file live. Verifikasi: `collab.peers` → `status: "live"`, `fileName: "Traspac - Showcase Skomda"`.
- [ ] **Step 2:** `save_file` ke path snapshot. Verifikasi: file ada dan ukurannya >1 MB.
- [ ] **Step 3:** `design.audit {scope: "document", minSeverity: "low"}`. Simpan output ke file, lalu ringkas `score`, `counts`, dan `byRule`.
- [ ] **Step 4:** Tulis baris baseline ke `audit-log.md`. Nilai yang diharapkan sesuai audit 2026-12-20: skor 0, high 377 (contrast 306, clipped 49, gradient-text 22).
- [ ] **Step 5:** Checkpoint desainer.

### Task 2: Struktur page dan Cover

**Interfaces:**
- Produces: page dengan nama persis `00 Cover`, `01 Foundations`, `02 Components`, `03 Patterns`, `10 Publik`, `11 Siswa`, `12 Guru`, `13 Hubin`, `14 Admin`, `20 Prototype`, `30 AI Workflow`, `99 Arsip capture`.

- [ ] **Step 1:** `page.add` untuk setiap nama di atas, lalu `page.move` sesuai urutan. Page `Interface` tetap ada sampai Task 3 selesai.
- [ ] **Step 2:** Di `00 Cover`, buat frame `Cover` 1728×1080 dengan auto layout vertikal. Isinya:
  - judul "Student Showcase";
  - subjudul "SMK Telkom Sidoarjo · Design System & Prototype";
  - "Qaysar Aqeel Nugraha · SMK Telkom Sidoarjo · Product-Minded Designer";
  - "Versi 1.0 · Desember 2026";
  - placeholder "Prototype: (link setelah deploy)";
  - daftar isi page.

  Font Plus Jakarta Sans, aksen `#E52535`, dan motif pixel grid (meniru `.bg-pixel-grid-red` di `src/index.css`).
- [ ] **Step 3:** `page.setOpening` pada `00 Cover`. Verifikasi: `page.list` sesuai urutan, dan `screenshot` Cover dengan `maxSize` 1000 terbaca rapi.
- [ ] **Step 4:** Checkpoint desainer.

### Task 3: Penamaan frame, pemisahan state, dan pemindahan ke page peran

**Interfaces:**
- Consumes: page dari Task 2.
- Produces: setiap frame memakai nama `<KODE>-<NN> …`. Task 12 memakai nama-nama ini untuk prototype.

Pemetaan (id → nama). Bagian `<…>` diisi setelah `screenshot` frame itu (maxSize 600):

- **Publik → `10 Publik`:**
  - 4 `PUB-01 Beranda`; 1854 dan 4186 → `PUB-01 Beranda / <state>`
  - 6521 `PUB-02 Jelajah Karya`
  - 7670 `PUB-03 Direktori Siswa`
  - 8502 `PUB-04 Prestasi`
  - 9421, 10264, 11037, 11879, 12688, 13564, 14371, 15180, 15987 → `PUB-05 DTP / <peminatan>`
  - 16797 `PUB-06 Profil Siswa`; 20298 → `PUB-06 Profil Siswa / <state>`
  - 17401 `PUB-07 Detail Proyek`; 19170 → `PUB-07 Detail Proyek / <state>`
  - 18311 `PUB-08 Detail Prestasi`
  - 21095 `PUB-09 Masuk`
- **Siswa → `11 Siswa`:**
  - 21413 `SIS-01 Profil`; 21626 dan 22145 → `SIS-01 Profil / <state>`
  - 21831 `SIS-02 Sunting Profil`
  - 22553 `SIS-03 Proyek Saya`. Variannya: 22832 `/ edit`, 23919 `/ tambah`, 23463 `/ detail`, serta 23111, 28960, 29076, 29166 `/ <state>`
  - 22691 `SIS-04 Prestasi & Sertifikasi`. Variannya: 24146 `/ edit`, 24372 `/ tambah`, serta 29282, 29396, 29513 `/ <state>`
  - 25544 `SIS-05 CV Saya`; 24604 `/ CV Utama`; 25072 `/ CV salinan`
  - 25823 `SIS-06 Peta Kompetensi`. Kuesioner: 26211 `/ kuesioner-1 Persetujuan`, 26327 `/ kuesioner-2 Tujuan & PKL`, 26505 `/ kuesioner-3 Situasi kerja`, 26841 `/ kuesioner-4 Kemampuan diri`, 27567 `/ kuesioner-5 Minat bidang`
  - 28401 `SIS-07 Asisten Karier`; 28567, 28802, 29603 → `/ <state>`; 28030 `/ rencana proyek`
- **Guru → `12 Guru`:**
  - 32168 `GUR-01 Beranda`
  - 31309 `GUR-02 Validasi Proyek`; 32588, 33186, 33640 → `/ <state>`
  - 30891 `GUR-02 Validasi Proyek / <state>` (verifikasi dulu dengan screenshot)
  - 33987 `GUR-03 E-Rapor Kelas`
  - 30388 `GUR-04 Siswa DTP Saya`; 34420 → `/ <state>`
  - 29778 `GUR-05 Analitik`
  - 31721 `GUR-06 Sunting Profil`
- **Hubin → `13 Hubin`:**
  - 48752 `HUB-01 Penempatan PKL`; 49116 → `/ <state>`
  - 48281 `HUB-02 Detail Gelombang`
  - 47878 `HUB-03 Tempat PKL`; 49516 → `/ <state>`
  - 49976 dan 50351 → `HUB-04 Detail Siswa PKL / <nama>`
- **Admin → `14 Admin`:**
  - 42241 `ADM-01 Beranda`
  - 37947 `ADM-02 Pengguna`; 43003 dan 45441 → `/ <state>`
  - 35913 `ADM-03 Moderasi Konten`
  - 40295 `ADM-04 Analitik`
  - 34871 `ADM-05 Tampilan Publik`

Aturan state:
- Frame utama dan state yang ditautkan di prototype tetap di page peran.
- State yang identik secara visual (cek `compare_design` atau screenshot) dipindah ke `99 Arsip capture`.
- Layer level atas di tiap layar diberi nama `Navbar`, `Sidebar`, `Header`, `Content`, `Footer`, atau `Modal`.

- [ ] **Step 1:** Screenshot frame yang mengandung `<…>` (maxSize 600, satu per satu), lalu lengkapi nama.
- [ ] **Step 2:** `batch` berisi `node.set {ids, name}` untuk semua frame sekaligus.
- [ ] **Step 3:** `node.reparent` per section ke page peran. Susun frame dalam grid: satu baris per layar, state ke kanan, jarak 200px, label section di atas.
- [ ] **Step 4:** Ganti nama layer level atas, lalu pindahkan state identik ke `99 Arsip capture`.
- [ ] **Step 5:** Verifikasi:
  - `inspect_document {allPages: true, depth: 1, outline: true}` menunjukkan 0 frame bernama `Showcase - SMK Telkom Sidoarjo`;
  - total frame tetap 78;
  - page `Interface` kosong, lalu `page.delete` page itu.
- [ ] **Step 6:** Checkpoint desainer.

### Task 4: Skill proyek FigCraft

**Files:**
- Create: `/Users/qaesyaar/Documents/Student-Showcase/.claude/skills/figcraft-showcase/SKILL.md`

- [ ] **Step 1:** Pakai `anthropic-skills:skill-creator`. Isi skill:
  - langkah join (link, `collab.join`, cek `collab.peers`);
  - konvensi penamaan dari Global Constraints;
  - daftar command yang terbukti (`page.*`, `node.set`, `node.reparent`, `variable.*`, `style.*`, `selection.selectColor`, `selection.bindColorVariable`, `component.*`, `instance.*`, `proto.*`, `design.audit`);
  - pola hemat token (fields/outline, output besar disaring dengan python);
  - id page.
- [ ] **Step 2:** Verifikasi: skill terbaca dari sesi baru (`/figcraft-showcase` tampil di daftar skill).

### Task 5: Variables dan styles

**Interfaces:**
- Produces koleksi variable (nama persis):
  - `Primitives`: `red/50,200,500,600,700`, `gray/0,25,50,100,200,300,400,500,600,700,800,900,950`, `green/50,600,700`, `amber/50,700`, `purple/50,200,600`.
  - `Color` (mode `Light`):
    - `brand/default #E52535`, `brand/hover #CF1D2D`, `brand/pressed #B91C2C`, `brand/subtle #FEF3F2`, `brand/border #FECDCA`
    - `status/success #079455`, `status/success-text #067647`, `status/success-subtle #ECFDF3`
    - `status/warning #B54708`, `status/warning-subtle #FFFAEB`
    - `status/error #D92D20`, `status/error-subtle #FEF3F2`
    - `ai/default #6941C6`, `ai/subtle #F4F3FF`, `ai/border #D9D6FE`
    - `text/primary #101828`, `text/secondary #475467`, `text/tertiary #667085`, `text/on-brand #FFFFFF`
    - `icon/default #667085`, `icon/disabled #98A2B3`
    - `bg/canvas #F8F9FA`, `bg/surface #FFFFFF`, `bg/muted #F2F4F7`, `bg/inverse #101828`
    - `border/default #E4E7EC`, `border/strong #D0D5DD`
    - Semua di-alias ke Primitives.
  - `Radius`: `control 8`, `card 12`, `panel 20`, `pill 9999`.
  - `Spacing`: `1 4`, `2 8`, `3 12`, `4 16`, `5 20`, `6 24`, `8 32`, `10 40`, `12 48`, `16 64`.
- Produces text styles (Plus Jakarta Sans, line height 1.2 untuk heading dan 1.5 untuk body):

  | Style | Ukuran | Bobot | Ukuran capture yang dipetakan |
  |---|---|---|---|
  | `Display/XL` | 60 | 800 | 54–60 |
  | `Display/L` | 46 | 800 | 44–48 |
  | `Heading/H1` | 40 | 700 | 36–40 |
  | `Heading/H2` | 30 | 700 | 28–34 |
  | `Heading/H3` | 22 | 700 | 20–24 |
  | `Heading/H4` | 18 | 600 | 17–18 |
  | `Body/L` | 16 | 400/500 | 15–16 |
  | `Body/M` | 14 | 400/500/600 | 13–14 |
  | `Caption` | 12 | 400/500/600 | 12 |
  | `Overline` | 11 | 600, uppercase | 10–11 |
  | `Mono/Default` | JetBrains Mono 12 | | |

  Varian bobot memakai suffix: `Body/M/Medium`, `Body/M/Semibold`, dan seterusnya, hanya untuk kombinasi yang muncul di capture.
- Produces effect styles:
  - `Shadow/xs`, `Shadow/sm`, `Shadow/md`, `Shadow/lg` (nilai dari shadow Tailwind v4);
  - `Pixel/sm 2px 2px 0 #101828`, `Pixel/md 4px 4px 0 #101828`, `Pixel/lg 6px 6px 0 #101828`.

- [ ] **Step 1:** Telusuri warna di luar token di kode:

  ```bash
  grep -rniE "1B1D24|3A3F48|A8141F|FF8A8F|white/|black/" src --include=*.tsx | head -40
  ```

  Petakan tiap warna: jadikan token baru di `Color` (misalnya `bg/inverse-deep #1B1D24`, `brand/deep #A8141F`) atau petakan ke token yang sudah ada. Tulis keputusannya di `audit-log.md`.
- [ ] **Step 2:** `variable.createCollection` dan `variable.create` untuk semua variable, sebaiknya dengan `variable.import` dari satu JSON. Verifikasi: `variable.list` berisi Primitives ≥28, Color ≥28, Radius 4, Spacing 10.
- [ ] **Step 3:** `style.create` untuk text dan effect styles. Verifikasi: `style.list` berisi semua nama di atas.
- [ ] **Step 4:** Bangun page `01 Foundations`. Isinya:
  - swatch tiap variable Color, berkelompok, dengan nama dan hex;
  - spesimen tiap text style;
  - radius, spacing, shadow, dan pixel;
  - ikonografi: lucide dan PixelIcons, dengan aturan kapan memakai masing-masing.

  Semua swatch dan spesimen di-bind ke variable/style yang ditampilkannya.
- [ ] **Step 5:** Checkpoint desainer (screenshot Foundations, maxSize 1000).

### Task 6: Bind token ke layar dan perbaikan yang diizinkan

**Interfaces:**
- Consumes: variable dan style dari Task 5.

- [ ] **Step 1:** Snapshot `B-<YYYYMMDD>.figcraft`.
- [ ] **Step 2:** Per page peran, untuk tiap hex di tabel Task 5: `selection.selectColor`, lalu `selection.bindColorVariable` ke token yang sesuai. Pengecualian:
  - `#98A2B3` pada node `TEXT` di-bind ke `text/tertiary`;
  - `#98A2B3` pada vector/ikon di-bind ke `icon/disabled`.
- [ ] **Step 3:** Teks merah brand berukuran <18px (atau <24px non-bold) yang berada di atas `bg/canvas` di-bind ke `brand/hover`.
- [ ] **Step 4:** Terapkan text style per node `TEXT` sesuai tabel pemetaan, dengan pengecualian:
  - node yang ukurannya pecahan dan <10;
  - node di dalam frame pratinjau CV atau pixel art.
- [ ] **Step 5:** Ganti font Arial/Inter dengan Plus Jakarta Sans (lewat style yang sesuai). Cari sumbernya dengan `file.fontReport`.
- [ ] **Step 6:** Bulatkan radius 2/4/pecahan ke token terdekat, kecuali di pixel art.
- [ ] **Step 7:** Verifikasi:
  - `file.fontReport` hanya berisi Plus Jakarta Sans dan JetBrains Mono;
  - `paint.documentColors` tidak lagi menampilkan `98A2B3` pada teks;
  - `compare_design` atau screenshot sebelum/sesudah pada 5 layar sampel (`PUB-01`, `SIS-07`, `GUR-02`, `HUB-01`, `ADM-02`) tidak menunjukkan pergeseran layout >2px.
- [ ] **Step 8:** Checkpoint desainer.

### Task 7: Audit Fase B

- [ ] **Step 1:** `design.audit {scope: "document"}`, lalu ringkas dan tambahkan baris `B` ke `audit-log.md`. Target: `color.contrast` turun ≥80% dari 306.
- [ ] **Step 2:** Temuan `layout.clipped` dan `color.gradient-text` diperiksa satu per satu dengan screenshot. Artefak capture diperbaiki (`design.fix` hanya untuk yang fixable dan aman). Gradien yang memang ada di website dibiarkan dan dicatat.
- [ ] **Step 3:** Checkpoint desainer.

### Task 8: Komponen batch 1 (Button, Badge status, Tab, Input/Field/Textarea, Avatar, Icon)

**Interfaces:**
- Produces (nama dan variant persis):
  - `Button`: `Variant=Primary|Secondary|Ghost|Pixel`, `Size=Sm|Md|Lg` (tinggi 32/40/44, dipetakan dari h-7–h-8 / h-9–h-10 / h-11 di kode), `State=Default|Hover|Disabled`. Property: `Label` (text), `Icon left` (boolean + instanceSwap).
  - `Badge`: `Status=Success|Warning|Error|AI|Neutral|Brand`. Property: `Label`.
  - `Tab`: `State=Default|Active`. Property: `Label`, `Count` (boolean). `Tabs` adalah komponen container berisi instance `Tab`.
  - `Input`: `Type=Text|Textarea|Select`, `State=Default|Focus|Error|Disabled`. `Field` adalah komponen berisi label, `Input`, dan hint.
  - `Avatar`: `Size=Sm|Md|Lg`, `Type=Image|Initials`.
  - `Icon/<nama-lucide>`: satu komponen per ikon lucide yang muncul ≥3 kali di capture (dicari lewat nama layer `Icon` dan bentuknya), ukuran 16/20/24 sebagai variant `Size`.

Sumber contoh:
- Button: dari `Button - …` di `SIS-03` dan `PUB-01`.
- Tab: dari `HUB-01` dan `GUR-02`.
- Input: dari `SIS-03 / tambah` dan `SIS-02`.

Semua fill/stroke/radius di-bind ke variable, dan semua teks memakai text style.

- [ ] **Step 1:** Snapshot `C1-<YYYYMMDD>.figcraft`.
- [ ] **Step 2:** Untuk tiap komponen: duplikat contoh capture terbaik ke `02 Components`, rapikan auto layout, lalu `component.create`, bangun variant, `component.combineVariants`, dan `component.addProperty`.
- [ ] **Step 3:** Dokumentasikan di `02 Components`: anatomi, tabel variant, dan satu baris do/don't per komponen.
- [ ] **Step 4:** Swap layer capture yang cocok menjadi instance:
  - cari kandidat dengan `node.find` (nama `Button - *`, `Tab`, dan sejenisnya);
  - `instance.create` di posisi yang sama, lalu `instance.setProperties` untuk label;
  - pindahkan layer asli ke frame tersembunyi `_capture-replaced` di `99 Arsip capture`.

  Kerjakan per page. Panggil `wait_for_changes` sebelum tiap page.
- [ ] **Step 5 (verifikasi teks):** Untuk setiap page, bandingkan daftar `characters` node TEXT sebelum dan sesudah swap (dump lewat `get_node fields:["characters"]`, lalu diff dengan python). Hasil yang diharapkan: diff kosong.
- [ ] **Step 6:** `compare_design` atau screenshot pada 5 layar sampel menunjukkan pergeseran ≤2px. Elemen yang gagal: `component.detach`, kembalikan layer asli, lalu catat.
- [ ] **Step 7:** Checkpoint desainer.

### Task 9: Komponen batch 2 (Sidebar dashboard, Navbar publik, Footer, Page header, Stat card, Project card, Prestasi card)

**Interfaces:**
- Produces:
  - `Navigation/Sidebar` dengan `Role=Siswa|Guru|Hubin|Admin` dan `Active` (instanceSwap item);
  - `Navigation/Navbar` dengan `State=Guest|Signed-in`;
  - `Navigation/Footer`;
  - `Layout/Page header` dengan property `Title`, `Description`, dan `Actions` (boolean);
  - `Card/Stat`, `Card/Project`, `Card/Prestasi`, masing-masing memakai instance batch 1 di dalamnya.

Sumber contoh:
- `Sidebar - Navigasi dashboard` di `HUB-03` (id 48041) dan padanannya di role lain.
- Navbar dan Footer dari `PUB-01`.

- [ ] **Step 1–6:** Pola yang sama dengan Task 8 Step 1–6 (snapshot `C2-…`, termasuk verifikasi teks dan toleransi 2px).
- [ ] **Step 7:** Checkpoint desainer.

### Task 10: Komponen batch 3 (Table, Modal, Empty state, AI panel/chip, Tag DTP, Label verifikasi)

**Interfaces:**
- Produces:
  - `Table/Header`, `Table/Row` (`State=Default|Hover`), `Table/Cell` (`Type=Text|Badge|Avatar|Action`);
  - `Overlay/Modal` dengan `Size=Sm|Md|Lg`;
  - `Feedback/Empty state` dengan `Style=Pixel|Plain`;
  - `AI/Panel`, `AI/Chip`;
  - `Tag/DTP`;
  - `Badge/Verifikasi`.

Aturan hybrid:
- Komponen Table dibuat dan didokumentasikan, tapi swap ke instance hanya pada tabel sederhana (≤6 kolom, tanpa sel gabungan).
- Tabel lain tetap capture.

- [ ] **Step 1–6:** Pola yang sama dengan Task 8 (snapshot `C3-…`).
- [ ] **Step 7:** Bangun page `03 Patterns`: page header, filter bar, tabel data, form section, modal, empty state, dan stat row. Masing-masing disusun dari instance dengan satu kalimat kapan dipakai.
- [ ] **Step 8:** Checkpoint desainer.

### Task 11: Audit Fase C

- [ ] **Step 1:** `design.audit {scope: "document"}`, lalu tambahkan baris `C` ke `audit-log.md`, plus jumlah instance per komponen (`component.list`).
- [ ] **Step 2:** Checkpoint desainer.

### Task 12: Prototype flow unggulan

**Interfaces:**
- Consumes: nama frame dari Task 3.

Kandidat flow (desainer mengurutkan di Step 1; urutan pangkas: flow 1–3 dulu):
1. `PUB-01` → `PUB-02` → `PUB-07` → `PUB-06`
2. `SIS-03 / tambah` → `GUR-02` → `PUB-07`
3. `SIS-06 / kuesioner-1…5` → `SIS-06 Peta Kompetensi` → `HUB-01`
4. `SIS-07 Asisten Karier` dan state-nya
5. `HUB-01` → `HUB-02` → `HUB-04`

- [ ] **Step 1:** Minta desainer mengurutkan flow.
- [ ] **Step 2:** Per flow:
  - `proto.flow.add` di frame awal, dengan nama `Flow <n> – <judul>`;
  - `proto.interaction.add` (on click → navigate, smart animate 200ms) pada instance tombol atau tautan yang sesuai elemen aslinya di website.
- [ ] **Step 3:** Di page `20 Prototype`, buat diagram alur tiap flow dengan `mermaid_to_board`, lengkap dengan link ke frame awal.
- [ ] **Step 4:** Verifikasi: `proto.preview` per flow berjalan dari awal sampai akhir tanpa dead end (cek `proto.interaction` tiap frame dalam flow).
- [ ] **Step 5:** Checkpoint desainer.

### Task 13: Sinkron perbaikan ke kode

**Files:**
- Modify: komponen di `src/components/**` yang memakai `text-zinc-400` sebagai warna teks (113 kemunculan; file awal: `Navbar.tsx`, `SubmitPrestasiPage.tsx`, `LoginPage.tsx`, `AdminConsole.tsx`, `ContributorPodium.tsx`, `ProjectDetailPage.tsx`, `AIChatbotWidget.tsx`, `TeacherStudentsTab.tsx`, dll.)
- Modify: semua file dengan `text-[NNpx]` arbitrary
- Modify: komponen chart (`src/components/admin/AdminOverviewCharts.tsx`, `TeacherAnalyticsTab.tsx`, `skill/SkillRadar.tsx`, dan file recharts lain)

- [ ] **Step 1:** Ganti `text-zinc-400` → `text-zinc-500` **hanya** pada elemen teks. Ikon (`<Icon className=…>` lucide) dan state `disabled:` dibiarkan. Verifikasi:

  ```bash
  grep -rn "text-zinc-400" src --include=*.tsx
  ```

  Sisa hit harus ikon atau disabled saja.
- [ ] **Step 2:** Petakan ukuran arbitrary ke skala, mengikuti tabel Task 5:
  - `text-[11px]` dan `text-[10px]` → `text-[11px]` tetap untuk Overline, dengan `uppercase` dipertahankan;
  - `text-[13px]` → `text-sm`;
  - `text-[15px]` → `text-base`;
  - `text-[17px]` → `text-lg`;
  - `text-[28px]`, `text-[30px]`, `text-[34px]` → `text-3xl`;
  - `text-[44px]`, `text-[54px]` → `text-[46px]`;
  - `text-[60px]` tetap.

  Kecuali di pixel art/CV preview yang memang di-scale.
- [ ] **Step 3:** Teks merah brand kecil di atas canvas → `text-brand-hover`, mengikuti keputusan Task 6 Step 3.
- [ ] **Step 4:** Chart recharts: set `fontFamily: 'Plus Jakarta Sans'` pada `tick` dan `Legend` supaya Arial/Inter tidak bocor.
- [ ] **Step 5:** `npm run lint`. Hasil yang diharapkan: exit 0.
- [ ] **Step 6:** Jalankan `npm run dev`, lalu cek 5 layar sampel di `localhost:3000` lewat browser pane dan bandingkan dengan frame Figma yang bersesuaian. Yang diharapkan: sama secara visual.
- [ ] **Step 7:** Audit ulang file (karena kode dan desain kini sejalan), lalu tambahkan baris `E` ke `audit-log.md`.
- [ ] **Step 8:** Checkpoint desainer. Commit hanya kalau diminta.

### Task 14: Page AI Workflow dan finishing dokumentasi

- [ ] **Step 1:** Di `30 AI Workflow`, buat diagram pipeline dengan `mermaid_to_board`: Kode website (dibangun dengan Claude Code) → Capture (Figma extension) → FigCraft → Audit AI (`design.audit`) → Keputusan desainer → Eksekusi AI (MCP) → Verifikasi (audit, compare, screenshot) → Sinkron kode → Deploy.
- [ ] **Step 2:** Tabel skor dari `audit-log.md` per fase, dan grafik batang before/after per rule.
- [ ] **Step 3:** Dua kolom "Diputuskan desainer" vs "Dikerjakan AI", diisi contoh nyata dari log keputusan (hybrid, tampilan dipertahankan, urutan flow, pemetaan warna liar).
- [ ] **Step 4:** Lengkapi Cover (daftar isi final) dan cek konsistensi semua page dengan `design.audit` per page.
- [ ] **Step 5:** Checkpoint desainer.

### Task 15: Review akhir

- [ ] **Step 1:** `design.audit {scope: "document"}`, lalu tambahkan baris `Final` ke `audit-log.md`.
- [ ] **Step 2:** `inspect_document {allPages: true, depth: 1, outline: true}`. Yang diharapkan:
  - urutan page sesuai Task 2;
  - 0 frame bernama default;
  - komponen ≥25.
- [ ] **Step 3:** Snapshot `final-<YYYYMMDD>.figcraft` dan `file.saveVersion`.
- [ ] **Step 4:** Checkpoint desainer.
