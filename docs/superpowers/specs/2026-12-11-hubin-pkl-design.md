# Hubin: Penempatan PKL — Design

Tanggal: 2026-12-11 · Status: disetujui user (2026-12-11)

## Intent

Tim Hubin (hubungan industri) SMK Telkom Sidoarjo menangani seluruh administrasi PKL. Sebelum PKL, siswa memilih jalur: **cari sendiri (mandiri)** atau **dipilihkan sekolah**. Untuk jalur sekolah, tempatnya diputuskan bersama siswa di luar website. Website ini bukan alat pengambil keputusan, melainkan **catatan resmi Hubin**: siapa ditempatkan di mana, kapan, dengan siapa, dan siapa yang belum beres.

Data Peta Kompetensi (wilayah PKL, jenis tempat, DTP cocok, target karier, kekhawatiran) sudah dijanjikan ke siswa "untuk Hubin". Fitur ini membuat janji itu nyata: Hubin melihat data itu saat mencatat penempatan.

## Goals

- Hubin mencatat penempatan PKL per siswa (jalur, tempat, periode, pembimbing, catatan).
- Hubin memantau status semua siswa peserta PKL sekaligus: belum pilih jalur, menunggu tempat, ditempatkan, selesai.
- Hubin mengelola daftar tempat PKL yang dipakai ulang, dan melihat jumlah siswa per tempat.
- Siswa melihat hasil penempatannya di dasbor (baca saja).

## Non-goals

- Siswa tidak mengisi atau mengajukan apa pun. Semua input dari Hubin.
- Tidak ada unggah dokumen (surat pengantar/balasan), laporan, atau nilai PKL. Itu fase berikutnya.
- Tidak ada akun/portal perusahaan (DUDI) untuk konfirmasi.
- Tidak ada pencocokan otomatis siswa ke tempat. Data kompetensi hanya ditampilkan sebagai bahan diskusi.

## Anti-goals

- Hubin tidak boleh butuh akses admin.
- Hubin tidak mengetik hal yang sama berulang kali (tanggal per siswa, nama perusahaan per siswa).
- Data kompetensi siswa tidak terbuka untuk guru lain selain Hubin dan admin.

## Konteks yang sudah diputuskan

- **Peserta PKL:** TJAT kelas XII (2–5 bulan) dan SIJA kelas XIII (8–9 bulan). Kelas tidak dipakai; **angkatan** jadi penanda.
- **Gelombang** = angkatan + jurusan (mis. "Angkatan 8 · TJAT"), dengan periode default. Tanggal per siswa bisa diubah untuk pengecualian.
- **Isi catatan (tingkat menengah):** siswa, jalur, tempat, status, periode, guru pembimbing sekolah, kontak pembimbing perusahaan, catatan.

## Approaches

| | Pendekatan | Trade-off |
|---|---|---|
| **A (dipilih)** | Mode Hubin di `TeacherPortal`: `role: 'guru'` + `specialization: 'Hubin'`, pola sama dengan Kesiswaan | Kode paling kecil, memakai kerangka, persona dev, dan gaya yang ada. `TeacherPortal` bertambah cabang. |
| B | Role baru `'hubin'` + halaman sendiri | Terpisah, tapi menyentuh `Role`, routing, navbar, persona, rules, kelola akun admin. |
| C | Tab di Pusat Kontrol admin | Kode paling sedikit, tapi Hubin harus jadi admin. Tidak aman. |

Dipilih A oleh user: Hubin adalah guru dengan tugas khusus, sama seperti Kesiswaan.

## Design

### Peran

- `HUBIN = 'Hubin'` di `src/types.ts`, di samping `KESISWAAN`.
- `TeacherPortal`: `isHubinTeacher = specialization === HUBIN`. Guru Hubin tidak menilai karya maupun memvalidasi prestasi; menunya hanya **Penempatan** dan **Tempat PKL**. Admin yang membuka meja guru juga bisa melihat kedua tab ini.
- Kelola Akun admin: `Hubin` muncul sebagai pilihan specialization guru (seperti `Kesiswaan`).
- Persona dev "masuk sebagai": satu guru Hubin dari seed.

### Data (Firestore)

```ts
// pklWaves/{id}
interface PklWave {
  id: string;
  batch: string;        // 'Angkatan 8'
  major: Major;         // 'TJAT' | 'SIJA'
  startDate: string;    // ISO date, default periode
  endDate: string;
  active: boolean;      // hanya gelombang aktif yang tampil di daftar Penempatan
  createdAt: string;
}

// pklPlaces/{id}
interface PklPlace {
  id: string;
  name: string;         // 'PT Telkom Indonesia Witel Sidoarjo'
  city: string;         // salah satu PKL_REGIONS
  type: string;         // salah satu PLACE_TYPES
  address?: string;
  createdAt: string;
}

// pklPlacements/{studentUid}  — satu catatan per siswa
interface PklPlacement {
  uid: string;
  waveId: string;
  path?: 'mandiri' | 'sekolah';
  placeId?: string;
  startDate?: string;   // kosong = ikut gelombang
  endDate?: string;
  schoolMentor?: string;                         // nama guru pembimbing, teks bebas
  companyMentor?: { name?: string; phone?: string };
  notes?: string;       // internal Hubin, tidak tampil ke siswa
  updatedAt: string;
  updatedBy: string;    // uid Hubin
}
```

**Status diturunkan, tidak disimpan** (agar tidak pernah bertentangan dengan isinya):

| Status | Kondisi |
|---|---|
| Belum pilih jalur | tidak ada catatan, atau `path` kosong |
| Menunggu tempat | `path` ada, `placeId` kosong |
| Ditempatkan | `placeId` ada, hari ini ≤ tanggal selesai |
| Selesai | `placeId` ada, hari ini > tanggal selesai |

Tanggal efektif = tanggal catatan ?? tanggal gelombang. Satu helper kecil (`placementStatus`, `effectivePeriod`) di `src/lib/pkl.ts` dengan self-check sederhana.

Peserta gelombang = `users` dengan `role == 'siswa'`, `batch == wave.batch`, `major == wave.major`. Siswa tanpa catatan tetap tampil sebagai "Belum pilih jalur".

### Rules (`firestore.rules`)

- `isHubin()`: sama dengan `isKesiswaan()`, tapi `specialization == 'Hubin'`.
- `skillProfiles/{uid}` read: tambah `|| isHubin()`.
- `pklWaves`, `pklPlaces`: read `isSignedIn()` (siswa butuh nama tempat dan tanggal default); write `isHubin() || isAdmin()`.
- `pklPlacements/{uid}`: read `isOwner(uid) || isHubin() || isAdmin()`; write `isHubin() || isAdmin()`; validasi `path` ∈ {mandiri, sekolah} dan `uid == {uid}`.
- `npm run test:rules`: tambah kasus siswa A tidak bisa membaca catatan siswa B, siswa tidak bisa menulis, guru DTP tidak bisa membaca `skillProfiles`, dan Hubin bisa.

Catatan: `notes` ikut terbaca siswa lewat rules karena Firestore membaca per dokumen. "Tidak tampil ke siswa" hanya berlaku di UI. Jika catatan harus benar-benar rahasia, pindahkan ke subkoleksi nanti. Untuk sekarang, ini diberi label di form: "Catatan internal (siswa bisa melihat lewat data mentah)". Ini *keputusan saya*, silakan koreksi.

### Layar Hubin: tab Penempatan

```
Penempatan PKL                                  [Atur gelombang]
[Angkatan 8 · TJAT  Jan–Mei 2027]  [Angkatan 7 · SIJA  Agu 26–Apr 27]

 Belum pilih jalur 12 │ Menunggu tempat 8 │ Ditempatkan 31 │ Selesai 0
 (kartu = filter, klik lagi untuk lepas)

[Cari nama / NIS…]                                    [Jalur ▾]
 Nama             DTP   Jalur     Tempat                  Periode       Status
 Andi Pratama     SD    Sekolah   PT Telkom Witel Sda     Jan–Mei       ● Ditempatkan
 Bunga Lestari    AI    Mandiri   —                       —             ○ Menunggu tempat
 …
```

Klik baris → panel samping (drawer kanan):

```
Andi Pratama · Angkatan 8 · TJAT
┌ Peta Kompetensi ─────────────┐  ┌ Penempatan ──────────────────────┐
│ Wilayah: 1 Sidoarjo           │  │ Jalur   (•) Sekolah  ( ) Mandiri  │
│          2 Surabaya 3 Gresik  │  │ Tempat  [cari tempat…      ▾]     │
│ Jenis: Startup, Perusahaan    │  │         + Tempat baru             │
│ DTP cocok: SD 82 · CE 74 · …  │  │ Periode [ikut gelombang] / ubah   │
│ Target: Backend developer     │  │ Pembimbing sekolah [        ]     │
│ Kekhawatiran: "jauh dari …"   │  │ Pembimbing perusahaan [nama][hp]  │
│ (belum isi kuesioner → info)  │  │ Catatan [                    ]    │
└───────────────────────────────┘  │                    [Simpan]       │
                                   └───────────────────────────────────┘
```

- Pencarian tempat menyaring `pklPlaces`. Tempat yang kota atau jenisnya cocok dengan preferensi siswa diurutkan di atas dan diberi tanda kecil "cocok wilayah 1". Ini hanya bantuan, bukan otomatis.
- "+ Tempat baru" membuka form singkat (nama, kota, jenis) inline, lalu langsung terpilih.
- Atur gelombang: modal kecil berisi daftar gelombang (angkatan, jurusan, tanggal, aktif) dengan tambah/ubah.

### Layar Hubin: tab Tempat PKL

```
Tempat PKL                                    [+ Tempat]
[Cari…]  [Kota ▾] [Jenis ▾]
 Nama                         Kota       Jenis             Siswa
 PT Telkom Witel Sidoarjo     Sidoarjo   Perusahaan besar  6
 Studio Kreatif X             Surabaya   Startup           2
```

Klik baris → ubah data tempat, plus daftar siswa yang ditempatkan di sana (gelombang aktif). Hapus tempat hanya boleh jika tidak ada siswa di sana.

### Dasbor siswa

Di `SkillMapTab`, di atas bagian "Preferensi PKL", tampilkan kartu **Penempatan PKL** jika siswa punya catatan dengan `path`:

```
Penempatan PKL                                   ● Ditempatkan
PT Telkom Witel Sidoarjo · Sidoarjo
Periode 6 Jan – 30 Mei 2027
Pembimbing sekolah  Bu Rina
Pembimbing perusahaan  Pak Dimas · 0812…
```

Status "Menunggu tempat" menampilkan: "Hubin sedang mencarikan tempat PKL untukmu." `notes` tidak ditampilkan. Tanpa catatan, kartu tidak muncul.

Siswa yang belum mengisi kuesioner tetap bisa ditempatkan. Kartu penempatan tidak bergantung pada kuesioner, jadi kartu itu juga ditampilkan di layar intro `SkillMapTab`.

### Seed (`src/data/mockSeed.ts`)

- 1 guru Hubin (`guru_hubin_*`, specialization `Hubin`).
- Tambah sekitar 6 siswa SIJA **Angkatan 7** (kelas XIII); saat ini seed tidak punya angkatan ini.
- 2 gelombang aktif: Angkatan 8 · TJAT, Angkatan 7 · SIJA.
- Sekitar 8 tempat PKL lintas kota/jenis; catatan penempatan yang mencakup keempat status.
- Perbarui jumlah user di `CLAUDE.md`.

## Constraints

- Sesi lain (`split-teacher-portal`) sedang memecah `TeacherPortal`. Tab Hubin dibangun **setelah** pekerjaan itu masuk, mengikuti struktur barunya.
- Gaya visual **sama dengan dashboard lain** (meja guru, Pusat Kontrol, dasbor siswa): pakai ulang komponen dan pola yang sudah ada (header tab, kartu KPI, tabel, chip status, modal/drawer, token warna `feat/design-tokens`). Tidak ada gaya atau komponen baru jika padanannya sudah ada. Sketsa di dokumen ini hanya tata letak, bukan gaya.
- `npm run lint` dan `npm run test:rules` harus lulus.

## Keputusan saya (cek saat membaca)

1. Status diturunkan dari isi catatan, bukan disimpan.
2. Guru pembimbing sekolah berupa teks bebas, bukan pilihan akun guru (tidak semua pembimbing punya akun).
3. `notes` disembunyikan dari siswa hanya di UI (lihat catatan rules).
4. Hubin langsung masuk ke tab Penempatan; tidak ada tab ringkasan/analitik terpisah (kartu status sudah jadi ringkasannya).
5. Seed menambah siswa SIJA Angkatan 7.

## Diserahkan ke builder

- Komponen pastinya (drawer, modal) mengikuti komponen yang sudah ada di repo.
- Format tanggal tampilan (pakai pola yang ada).
- Urutan default daftar (saran: status lalu nama).
