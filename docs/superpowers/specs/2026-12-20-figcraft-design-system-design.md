# Design System Student Showcase di FigCraft (pendekatan hybrid)

Tanggal: 2026-12-20
Status: draft, menunggu persetujuan

## 1. Intent dan alasan

Student Showcase (SMK Telkom Sidoarjo) diikutkan ke Traspac UI/UX Design Competition 2027. Yang ingin ditonjolkan ke juri:

1. **Inovasi produk**: Asisten Karier AI (Sira), Peta Kompetensi, Digital Talent Program, alur PKL Hubin, validasi karya oleh guru.
2. **Flow UX** lintas peran: Publik, Siswa, Guru, Hubin, Admin.
3. **Prototype yang benar-benar jalan**: website di `localhost:3000` (kode di repo ini), bukan sekadar mockup.
4. **Workflow berbasis AI, tetapi tidak sepenuhnya AI**: AI mengaudit, mengekstrak, dan mengeksekusi. Keputusan desain tetap di tangan desainer.

File FigCraft **ikut dinilai juri**, jadi harus rapi dan terdokumentasi seperti deliverable.

## 2. Kondisi awal (baseline, diaudit 2026-12-20)

File live: `Traspac - Showcase Skomda`, di-join lewat `figcraft://join?host=192.168.100.226:47900&file=local&token=local-ec479bbfe37`.

- 1 page `Interface`, 5 section: Publik (21 frame), Dashboard Siswa (32), Dashboard Guru (11), Dashboard Admin (7), Dashboard Hubin (7). Total 78 frame dan 50.856 node.
- Lebar frame 1728px (viewport capture MacBook).
- Semua frame bernama `Showcase - SMK Telkom Sidoarjo`. Layer bernama dari HTML (`Container`, `Text:margin`). Banyak juga yang bernama dari aria-label (`Button - Ke beranda`, `Sidebar - Navigasi dashboard`).
- Capture **sudah memakai auto layout**.
- 0 komponen, 0 style, 0 variable.
- Pola yang berulang: `Button` 990, `Table Cell` 2.096, `Icon` 2.210, `Tab` 138, `List Item` 532.
- 17.428 vector. Ikon lucide dan pixel art masih berupa path; ikon Sira saja terdiri dari 210 kotak.
- `design.audit` (preset recommended): **skor 0, 377 temuan high**.
  - `color.contrast` 306. Rinciannya: 174 teks `#98A2B3` di atas putih (2,58:1) dan 48 kasus merah brand di atas `#F8F9FA`.
  - `layout.clipped` 49.
  - `color.gradient-text` 22.
  - 1.517 layer tidak sempat dicek `layout.clipped` karena batas pengukuran.
- Warna dominan: `E52535`, `667085`, `F2F4F7`, `101828`, `FFFFFF`, `1B1D24`, `344054`, `475467`, `A8141F`, `E4E7EC`, `98A2B3`, `3A3F48`, `FF8A8F`, `D0D5DD`, `1D2939`, `067647`, `F8F9FA`.
- Tipografi:
  - 44 ukuran font. Yang dominan: 14 (3.863), 12 (2.965), 13, 16, 18, 11, 22, 10, 40, 46. Sebagian bernilai pecahan karena elemen di-scale (pratinjau CV, pixel art).
  - Font: Plus Jakarta Sans 7.797, JetBrains Mono 416, **Arial 337, Inter 254** (bocor dari chart/fallback).
- Radius: pill, 12, 20, 8 (sesuai token kode), ditambah sisa 2, 4, dan nilai pecahan.

Frame duplikat yang merupakan state:
- Publik: beranda ×3, DTP ×9 (satu per peminatan), detail proyek/prestasi/profil.
- Siswa: kuesioner Peta Kompetensi 5 langkah, Asisten Karier ×4, Prestasi ×3, Proyek Saya ×5.
- Guru: Validasi Proyek ×4.
- Admin: Pengguna ×3.
- Hubin: Penempatan ×2, Tempat ×2.

## 3. Goals

1. File tertata sebagai deliverable: Cover, Foundations, Components, Patterns, Screens per peran, Prototype, AI Workflow.
2. Token di FigCraft identik dengan `src/index.css` (sumber kebenaran).
3. Komponen inti dengan variant dan property, diambil dari pola yang benar-benar ada di website.
4. Layar capture memakai token dan, untuk elemen yang aman, memakai instance komponen.
5. Prototype yang bisa diklik di FigCraft untuk flow unggulan, sesuai alur website.
6. Skor `design.audit` naik secara terukur. Before/after dicatat di halaman AI Workflow sebagai bukti proses.
7. Perbaikan kecil di Figma ikut diterapkan ke kode, supaya website dan desain tetap sama.

## 4. Non-goals

- Redesign tampilan atau layout.
- Mengubah konsep, fitur, atau alur produk.
- Desain mobile/responsive baru. Capture desktop 1728px tetap jadi basis.
- Proposal lomba (tahap berikutnya).

## 5. Anti-goals (gagal walaupun "jalan")

- Layar Figma tidak lagi sama dengan website.
- Identitas visual hilang (merah Telkom, aksen pixel, gaya Sira/DTP).
- File terlihat dibuat AI: nama generik, komponen setengah jadi, gradien asal-asalan, dokumentasi kosong.
- Perubahan massal tanpa persetujuan per fase.

## 6. Constraints

- **Tampilan dipertahankan.** Satu-satunya perubahan visual yang diizinkan adalah perbaikan konsistensi dan aksesibilitas yang tidak mengubah identitas:
  - warna teks `#98A2B3` menjadi `#667085`;
  - ukuran font dibulatkan ke skala;
  - Arial/Inter diganti Plus Jakarta Sans;
  - radius liar dibulatkan ke token.
- Sumber kebenaran token adalah `src/index.css`. Kalau Figma dan kode berbeda, kode yang menang. Kalau perlu diperbaiki, keduanya diubah bersama.
- Kerja lewat FigCraft MCP. Sesi saat ini headless dan join sebagai guest, tetapi edit tersinkron ke window desainer.
- Hemat token:
  - Baca dengan `outline` atau `fields` terbatas dan depth dangkal.
  - Pakai command massal (`batch`, `selection.selectColor`, `selection.bindColorVariable`, `design.fix`).
  - Screenshot hanya per frame dengan `maxSize` kecil.
  - Output besar disaring dengan skrip.
- Setiap fase selesai dengan checkpoint persetujuan desainer.

## 7. Approaches yang dipertimbangkan

| Pendekatan | Isi | Trade-off |
|---|---|---|
| 1. Retrofit penuh | Semua salinan di 78 frame diganti instance, semua properti di-bind | Paling "benar", tapi paling lama dan berisiko: tabel, chart, dan pixel art mudah bergeser |
| 2. Rakit ulang layar | Layar disusun dari instance di atas acuan capture | File paling bersih, tapi lambat dan rawan berbeda dari website. Sudah ditolak desainer. |
| **3. Hybrid (dipilih)** | Design System bersih. Di layar: token di-bind ke semua elemen, instance hanya untuk elemen sederhana yang sering muncul. Elemen kompleks tetap capture tapi diberi nama. | Sistem terlihat lengkap dan dipakai, risiko pergeseran rendah, cakupan instance bisa ditambah bertahap |

Desainer memilih **3. Hybrid**, karena juri bisa melihat sistem yang lengkap tanpa mengorbankan kesamaan dengan website.

## 8. Desain (yang sudah diputuskan)

### 8.1 Struktur page

```
00 Cover                 nama project, "Qaysar Aqeel Nugraha · SMK Telkom Sidoarjo · Product-Minded Designer", versi, link prototype (diisi setelah deploy), daftar isi
01 Foundations           Color, Typography, Radius, Spacing, Shadow/Effect, Pixel motif, Iconography
02 Components            Core · Pixel/Expressive · AI, tiap komponen dengan anatomi + variant + do/don't singkat
03 Patterns              Page header, filter bar, tabel data, form section, modal, empty state, stat row
10 Publik                layar unik + state, diberi nama
11 Siswa
12 Guru
13 Hubin
14 Admin
20 Prototype             flow unggulan yang terhubung (atau prototype langsung di page 10–14)
30 AI Workflow           pipeline kerja, peran AI vs manusia, skor audit before/after per fase
99 Arsip capture         frame asli yang tidak dipakai (state duplikat), tidak dihapus
```

### 8.2 Penamaan

- Frame: `<KODE>-<NN> <Nama layar>[ / <state>]`. Kode: `PUB`, `SIS`, `GUR`, `HUB`, `ADM`. Contoh: `SIS-06 Asisten Karier / chat aktif`, `PUB-04 DTP / Cyber Security`.
- Layer level atas di tiap layar: `Navbar`, `Sidebar`, `Header`, `Content`, `Footer`, `Modal`. Layer dalam tetap seperti hasil capture.
- Komponen: `Kategori/Nama`, variant `Property=Value`. Contoh: `Button`, dengan `Variant=Primary|Secondary|Ghost|Pixel`, `Size=Sm|Md|Lg`, `State=Default|Hover|Disabled`.

### 8.3 Foundations

Variables, dibuat dari `src/index.css`:
- `Primitives`: red, gray (skala zinc yang sudah dipetakan ke gray), green, amber, purple.
- `Color` (semantik, mode Light):
  - `brand/default|hover|pressed|subtle|border`
  - `status/success|warning|error(+subtle,text)`
  - `ai/default|subtle|border`
  - `text/primary|secondary|tertiary|on-brand`
  - `icon/disabled`
  - `bg/canvas|surface|muted|inverse`
  - `border/default|strong`
- `Radius`: control 8, card 12, panel 20, pill.
- `Spacing`: skala 4px.

Warna capture di luar token (`1B1D24`, `3A3F48`, `A8141F`, `FF8A8F`) ditelusuri asalnya di kode. Hasilnya bisa jadi token baru (misalnya `bg/inverse-deep` untuk footer), atau dipetakan ke token yang sudah ada kalau ternyata itu penyimpangan.

Text styles: skala 8–9 langkah dari ukuran yang dominan, yaitu Display, H1, H2, H3, H4, Body L 16, Body 14, Caption 12, Overline 11, ditambah Mono. Ukuran liar dipetakan ke langkah terdekat.

Effect styles:
- Shadow xs/sm/md/lg.
- Pixel sm/md/lg (hard offset `#101828`).

### 8.4 Komponen (prioritas berdasarkan frekuensi)

- **Batch 1:** Button (termasuk varian pixel), Badge status, Tab/StatusTabs, Input/Field/Textarea, Avatar, Icon (set lucide yang dipakai).
- **Batch 2:** Sidebar dashboard/DockNav, Navbar publik, Footer, Page header, Stat card, Project card, Prestasi card.
- **Batch 3:** Table header/row/cell, Modal, Empty state (pixel), AI panel/chip, Tag DTP, Label verifikasi.

Setiap komponen diekstrak dari contoh capture terbaik, dijadikan component, lalu variant digabung dengan `component.combineVariants` dan property ditambahkan. Dokumentasinya ada di page 02.

### 8.5 Penerapan ke layar (hybrid)

1. **Bind token ke semua layar:** warna (lewat select-by-color, lalu bind variable) dan text style.
2. **Ganti dengan instance hanya untuk elemen sederhana:** Button, Badge, Tab, Input, Avatar, Icon, Sidebar, Navbar, Footer.
3. **Tetap capture:** tabel kompleks, chart, pixel art/diorama hero, pratinjau CV. Cukup diberi nama yang rapi.
4. **State duplikat:** frame terbaik tetap di page peran, sisanya dipindah ke `99 Arsip capture` atau dirangkai sebagai state dalam prototype.

### 8.6 Prototype

Kandidat flow unggulan (diurutkan oleh desainer saat Fase D):
1. Publik: beranda → jelajah karya → detail proyek → profil siswa.
2. Siswa: tambah proyek → (Guru) validasi → tampil publik.
3. Siswa: kuesioner Peta Kompetensi → hasil → rekomendasi PKL.
4. Siswa: Asisten Karier (Sira).
5. Hubin: penempatan PKL → detail gelombang.

Link prototype dibuat di FigCraft. Website tetap jadi prototype utama yang bisa diakses juri.

### 8.7 Sinkron ke kode

Setiap perbaikan yang lolos ke Figma (kontras, skala font, font bocor, radius) ikut diterapkan ke komponen React terkait. Verifikasinya: `npm run lint` dan cek visual di `localhost:3000`.

### 8.8 AI Workflow (bukti proses)

Page 30 berisi:
- **Diagram pipeline:** kode → capture → audit AI → keputusan manusia → eksekusi AI → verifikasi → sinkron kode.
- **Tabel skor `design.audit` per fase** (baseline 0 / 377 high).
- **Contoh keputusan:** mana yang diputuskan manusia, mana yang dikerjakan AI.

### 8.9 Fase dan checkpoint

| Fase | Isi | Checkpoint |
|---|---|---|
| A | Struktur page, penamaan frame, pemisahan state, Cover | Desainer cek struktur |
| B | Variables, text/effect styles, bind token ke layar, perbaikan kontras/font | Skor audit dan cek visual sampel layar |
| C | Komponen batch 1–3 dan penggantian instance | Tiap batch disetujui |
| D | Urutan flow unggulan dan prototype | Desainer pilih flow |
| E | Sinkron perbaikan ke kode | Lint dan cek visual website |
| F | Page AI Workflow dan finishing dokumentasi | Review akhir |

Setelah Fase A, resep kerja FigCraft untuk file ini dijadikan skill proyek (lewat `skill-creator`) supaya sesi berikutnya hemat token.

### 8.10 Keamanan file dan verifikasi

- **Capture sesuai kode saat ini.** Commit terakhir di `src/` tanggal 2026-12-11, sedangkan capture dibuat 2026-12-12. Masalah kontras memang ada di kode: `text-zinc-400` dipakai 113 kali sebagai warna teks, melanggar komentar token di `index.css:33`. Jadi baseline audit valid, dan Fase B/E memperbaiki Figma dan kode bersama.
- **Snapshot sebelum tiap fase** *(keputusan builder)*: ekspor file ke `Traspac Competetion UIUX - Skomda Showcase/snapshots/<fase>-<tanggal>.figcraft` sebelum perubahan massal. Pemindahan ke arsip tidak pernah menghapus frame.
- **Toleransi "sama dengan website"** *(keputusan builder)*: penggantian instance boleh bergeser maksimal 2px dan tidak boleh mengubah isi teks atau warna. Cek dengan `compare_design`/screenshot sebelum dan sesudah di sampel layar per batch. Elemen yang gagal kembali ke capture.
- **Kerja bersamaan** *(keputusan builder)*: AI mengumumkan section yang sedang dikerjakan. Desainer tidak mengedit section itu sampai checkpoint. Sebelum tiap batch, AI mengecek `wait_for_changes`.

## 9. Diserahkan ke builder

- Langkah teknis per command FigCraft.
- Nilai persis langkah skala tipografi (dari distribusi ukuran di atas dan `index.css`).
- Contoh capture mana yang dipilih sebagai sumber tiap komponen.
- Tata letak visual halaman Foundations, Components, dan Cover, mengikuti identitas Student Showcase (Plus Jakarta Sans, merah Telkom, motif pixel).

## 10. Keputusan tambahan

- **Lomba individu.** Tidak ada nama tim atau peran. Cover memuat nama project dan *Qaysar Aqeel Nugraha, SMK Telkom Sidoarjo, Product-Minded Designer*.
- **Deadline: secepatnya.** Prioritas pangkas kalau waktu mepet *(keputusan builder)*:
  1. Fase A, B, dan komponen batch 1–2 wajib.
  2. Batch 3 dan flow prototype 1–3 berikutnya.
  3. Flow prototype 4–5 dan perluasan instance hanya kalau waktu masih ada.
- **Deploy.** Website akan di-deploy sementara untuk presentasi. Deploy di luar plan ini dan dikerjakan terpisah menjelang presentasi. Link-nya dimasukkan ke Cover.
- Urutan flow unggulan diputuskan desainer di Fase D.
