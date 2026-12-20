# Skomda Showcase

Platform portofolio siswa SMK Telkom Sidoarjo: karya dan prestasi yang divalidasi guru, penempatan PKL oleh Hubin, dan Asisten Karier berbasis Gemini.

Proyek independen untuk keperluan demo lomba. Seluruh data contoh bersifat fiktif.

## Jalankan lokal

Butuh Node.js 22+ dan Java 21 (untuk Firebase Emulator).

```bash
npm install
npm run dev:local
```

Buka http://localhost:3000. Data contoh dimuat otomatis ke emulator. Asisten AI butuh `GEMINI_API_KEY` di `.env` (lihat `.env.example`).

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run lint` | Typecheck |
| `npm run test:rules` | Tes Firestore rules |
| `npm run build` | Build produksi |

## Deploy (Vercel + Firebase Spark)

1. Project Firebase baru: aktifkan Authentication (Email/Password) dan Firestore.
2. Isi `firebase-applet-config.json`, `firebase.json` (database), lalu `npx firebase deploy --only firestore:rules --project <id>`.
3. Isi data demo (menghapus data lama di project itu):

```bash
GOOGLE_APPLICATION_CREDENTIALS=~/key.json DEMO_PASSWORD='...' npm run seed:demo -- <id>
```

4. Import repo di Vercel dan tambahkan environment variable `GEMINI_API_KEY`.

File service account (`key.json`) disimpan di luar repo.

## Teknologi

React 19, TypeScript, Vite, Tailwind CSS, Firebase Auth + Firestore, Express, Gemini API.
