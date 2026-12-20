# Tim Hubin: Dashboard v2 — Design

Tanggal: 2026-12-11 · Status: disetujui user (2026-12-11)
Melanjutkan: `2026-12-11-hubin-pkl-design.md` (v1, sudah dibangun)

## Intent

V1 membuka Hubin langsung ke tabel penempatan. Tim Hubin butuh gambaran per gelombang dulu, lalu, saat diskusi dengan siswa, melihat kompetensi siswa secara utuh (spider chart, CV, karya, prestasi) untuk menimbang tempat yang cocok. Saran tempat harus lebih tajam dari sekadar wilayah, dan data per gelombang harus bisa diekspor untuk laporan.

## Goals

- Sebutan "guru Hubin" menjadi **Tim Hubin**: satu akun bersama, semua fitur.
- Halaman pertama Hubin = **kartu gelombang PKL** (tanpa Beranda terpisah).
- Detail siswa menampilkan spider chart, DTP cocok, preferensi PKL, ringkasan karya dan prestasi, serta tombol Lihat CV dan Profil publik.
- **Saran tempat** berperingkat dengan alasan (wilayah + jenis + bidang DTP).
- **Ekspor CSV** per gelombang.

## Non-goals

- Tidak ada ketua/anggota, pembagian siswa, atau jejak "diubah oleh" (satu akun bersama, jadi tidak bermakna).
- Tidak ada ekspor CV/PDF ke perusahaan; profil dilihat di layar saja.
- Tidak ada kontak siswa baru dan tidak ada kuota per tempat.

## Anti-goals

- Tidak menduplikasi spider chart atau CV; pakai ulang yang ada.
- Saran tempat tidak memutuskan apa pun; Hubin tetap memilih.

## Approaches (saran tempat)

| | Pendekatan | Trade-off |
|---|---|---|
| **A (dipilih)** | Field opsional `dtp: string[]` (kode DTP) di `PklPlace`; skor = wilayah + jenis + DTP | Saran tajam dan beralasan; Hubin mengisi bidang sekali per tempat. Tempat tanpa bidang tetap ikut, tanpa poin DTP. |
| B | Wilayah + jenis saja | Tanpa input baru, tapi dua tempat di kota yang sama dinilai sama. |

## Design

### 1. Tim Hubin (satu akun)

- `specialization` tetap `'Hubin'` (rules `isHubin()` tidak berubah).
- Teks UI: "Tim Hubin" di dock (subtitle), opsi admin ("Tim Hubin (penempatan PKL)"), tombol dev "masuk sebagai".
- Seed: `guru_hubin_sri` "Sri Wahyuni, S.Pd." diganti `hubin_tim` "Tim Hubin", email tetap `hubin.demo@…` (dipakai `test-rules.sh`). `updatedBy` tetap disimpan, tidak ditampilkan.

### 2. Halaman pertama: kartu gelombang

Tab **Penempatan PKL** punya tiga tingkat: kartu gelombang → daftar siswa satu gelombang (tabel v1) → detail siswa. Tombol kembali di tiap tingkat.

```
Penempatan PKL                                    [+ Gelombang baru]
┌ Angkatan 8 · TJAT ─────────────── Mulai 24 hari lagi ┐
│ 4 Jan – 28 Mei 2027 · 9 siswa                         │
│ ███████░░░░░░  5 ditempatkan · 2 menunggu · 2 belum   │
│ 4 siswa belum punya tempat         [Ubah] [Buka →]    │
└───────────────────────────────────────────────────────┘
┌ Angkatan 7 · SIJA ──────────────── Berjalan · bln 6/9 ┐
│ …                                                     │
└───────────────────────────────────────────────────────┘
Gelombang nonaktif (n) ▾
```

- Label waktu dari tanggal: "Mulai N hari lagi" / "Berjalan · bulan X dari Y" / "Selesai".
- Bar bertumpuk empat status (warna sama dengan `PklStatusBadge`).
- Urutan: kartu yang masih punya siswa tanpa tempat dulu, lalu tanggal mulai terdekat.
- Modal "Atur gelombang" diganti: "+ Gelombang baru" dan "Ubah" di kartu membuka form gelombang yang sama (modal kecil).
- Gelombang nonaktif dilipat di bawah.
- Daftar siswa satu gelombang = tabel v1 (filter status, cari) + tombol **Ekspor CSV**.

### 3. Detail siswa

```
← Angkatan 8 · TJAT
Anisa Rahmawati · 542221088 · IoT          [Lihat CV] [Profil publik ↗]
┌ Kompetensi ───────────────┐ ┌ Penempatan ─────────────────────┐
│ spider chart 7 skor        │ │ Saran tempat                     │
│ DTP cocok: IoT 70 · SA 63  │ │  1 Netmedia Pasuruan             │
├ Preferensi PKL ────────────┤ │    Wilayah 2 · UMKM · cocok IoT  │
│ wilayah, jenis, target,    │ │  2 …              [Pilih]        │
│ kekhawatiran               │ │ Jalur / Tempat / Periode /       │
├ Bukti ─────────────────────┤ │ Pembimbing / Catatan / Simpan    │
│ N karya terverifikasi,     │ │                                  │
│ M prestasi tervalidasi     │ │                                  │
└────────────────────────────┘ └──────────────────────────────────┘
```

- **Spider chart**: radar di `SkillMapTab` dipisah jadi komponen `SkillRadar` (data `scores` + opsional `prev`), dipakai di `SkillMapTab` dan di sini. Siswa belum isi kuesioner → pesan kosong seperti v1.
- **Lihat CV**: `StudentProfileCVModal` (sudah ada).
- **Profil publik**: `TeacherPortal` menerima `onSelectStudent` dari `App` (sudah ada `handleSelectStudent`), membuka `StudentProfilePage`.
- **Bukti**: jumlah dan 3 judul teratas karya `approved` (author atau anggota tim) dan prestasi `approved` milik siswa, dari `useProjects` / `useAchievements`.

### 4. Saran tempat

- `PklPlace.dtp?: string[]` (kode seperti `IoT`, `SA`; daftar dari `DTP_CODE`). Form tempat (tab Tempat PKL dan "+ Tempat baru") mendapat pilihan chip DTP.
- Skor per tempat (helper `rankPlaces` di `src/lib/pkl.ts`, dengan self-check di `scripts/check-pkl.ts`):
  - wilayah pilihan ke-1/2/3: +3 / +2 / +1
  - jenis tempat ada di `placeTypes` siswa: +1
  - DTP tempat ∩ 3 DTP teratas siswa (`dtpFit`): +2 untuk teratas, +1 untuk lainnya (ambil yang terbaik)
- Tampil 3 teratas dengan skor > 0, beserta alasan ("Wilayah 1 · Startup · cocok IoT") dan tombol **Pilih** yang mengisi field Tempat. Dropdown Tempat juga diurutkan dengan skor ini.
- Siswa tanpa kuesioner: saran tidak tampil.

### 5. Ekspor CSV

- Tombol di daftar siswa satu gelombang; file `pkl-<angkatan>-<jurusan>.csv`.
- Kolom: Nama, NIS, DTP, Jalur, Status, Tempat, Kota, Mulai, Selesai, Pembimbing sekolah, Pembimbing perusahaan, HP pembimbing perusahaan. `notes` tidak ikut.
- Dibuat di browser (Blob + `a[download]`), di-escape untuk koma/kutip, diawali BOM agar Excel membaca UTF-8. Tanpa library.

### Data dan rules

- `PklPlace.dtp` opsional; rules tidak berubah (penulisan tempat sudah dibatasi `isHubin() || isAdmin()`).
- Seed: isi `dtp` pada 8 tempat contoh.

## Constraints

- Gaya sama dengan dashboard lain (komponen dan pola yang ada; v1 sudah mengikutinya).
- `npm run lint` lulus; `npx tsx scripts/check-pkl.ts` lulus; `npm run test:rules` dijalankan saat emulator bebas.

## Keputusan saya (cek saat membaca)

1. Karya dan prestasi ditampilkan sebagai jumlah + 3 judul, bukan galeri penuh; galeri ada di Profil publik.
2. Bobot skor saran (3/2/1, +1, +2/+1) adalah tebakan awal yang mudah diubah.
3. "Ubah" gelombang dari kartu memakai modal kecil, bukan halaman.
4. Admin tetap melihat tab Hubin seperti v1.

## Diserahkan ke builder

- Warna bar status mengikuti token yang dipakai `PklStatusBadge`.
- Letak persis tombol Ekspor dan "+ Gelombang baru" mengikuti pola header yang ada.
