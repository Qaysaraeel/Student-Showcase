<div align="center">

# Skomda Showcase

**Portofolio siswa SMK Telkom Sidoarjo yang divalidasi guru, dari karya kelas sampai penempatan PKL.**

[![Buka Website](https://img.shields.io/badge/Buka_Website-skomda--showcase.vercel.app-E52535?style=for-the-badge)](https://skomda-showcase.vercel.app)

![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-DD2C00?logo=firebase&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini_API-8E75B2?logo=googlegemini&logoColor=white)

[![Beranda Skomda Showcase](.github/assets/beranda.jpg)](https://skomda-showcase.vercel.app)

</div>

## Tentang

Karya dan prestasi siswa sering tercecer di drive, chat, dan CV yang dibuat terpisah. Skomda Showcase mengumpulkannya di satu profil, memberi tanda mana yang sudah diperiksa guru, lalu memakainya untuk penempatan PKL.

Proyek independen untuk keperluan lomba. Seluruh data di versi demo bersifat fiktif.

## Fitur

| Peran | Yang bisa dilakukan |
|---|---|
| **Publik dan industri** | Menjelajah karya, siswa, dan prestasi; bertanya ke pemandu talenta berbasis AI |
| **Siswa** | Mengunggah karya dan prestasi, membuat CV, mengisi Peta Kompetensi, menyusun rencana proyek bersama Asisten Karier |
| **Guru** | Menilai proyek dengan rubrik dan memvalidasi prestasi |
| **Hubin** | Mencatat penempatan PKL per gelombang dan mengekspor data |
| **Admin** | Mengelola akun, moderasi, dan halaman publik |

## Tampilan

Klik gambar untuk membuka website.

| Galeri karya | Direktori siswa |
|:---:|:---:|
| [![Galeri karya](.github/assets/proyek.jpg)](https://skomda-showcase.vercel.app) | [![Direktori siswa](.github/assets/siswa.jpg)](https://skomda-showcase.vercel.app) |
| **Digital Talent Program** | **Asisten Karier** |
| [![Digital Talent Program](.github/assets/dtp.jpg)](https://skomda-showcase.vercel.app) | [![Asisten Karier](.github/assets/asisten-karier.jpg)](https://skomda-showcase.vercel.app) |
| **Peta Kompetensi** | **Penilaian guru** |
| [![Peta Kompetensi](.github/assets/peta-kompetensi.jpg)](https://skomda-showcase.vercel.app) | [![Penilaian guru](.github/assets/penilaian-guru.jpg)](https://skomda-showcase.vercel.app) |

<div align="center">

[![Penempatan PKL](.github/assets/pkl-hubin.jpg)](https://skomda-showcase.vercel.app)

*Penempatan PKL oleh Hubin*

</div>

Halaman siswa, guru, dan Hubin memerlukan akun. Akun demo diberikan kepada juri secara terpisah.

## Arsitektur

```mermaid
flowchart LR
  U[Browser<br/>React + Vite] --> A[Firebase Auth]
  U --> D[(Cloud Firestore<br/>+ security rules)]
  U --> F[Vercel Function<br/>Express]
  F --> G[Gemini API]
```

Akses data dibatasi oleh Firestore security rules per peran. Kunci Gemini hanya ada di server.

## Menjalankan di lokal

Butuh Node.js 22+ dan Java 21 (untuk Firebase Emulator).

```bash
npm install
npm run dev:local
```

Buka http://localhost:3000. Data contoh dimuat otomatis ke emulator. Asisten AI memerlukan `GEMINI_API_KEY` di `.env` (lihat `.env.example`).

| Perintah | Fungsi |
|---|---|
| `npm run lint` | Typecheck |
| `npm run test:rules` | Tes Firestore rules |
| `npm run build` | Build produksi |

## Deploy

1. Buat project Firebase, aktifkan Authentication (Email/Password) dan Firestore.
2. Isi `firebase-applet-config.json`, lalu `npx firebase deploy --only firestore:rules --project <id>`.
3. Isi data demo (menghapus data lama di project itu) setelah `gcloud auth application-default login`:

```bash
DEMO_PASSWORD='...' npm run seed:demo -- <id>
```

4. Import repo di Vercel dan tambahkan environment variable `GEMINI_API_KEY`.
