# Sira: pemandu talenta publik

## Intent
Sira (asisten AI publik) sebelumnya hanya demo: data palsu tertanam, rekomendasi bisa salah orang, model hanya melihat 10 data pertama, endpoint tanpa batas. Sekarang Sira dijalankan sungguhan untuk dua kelompok pengunjung:
- HRD/industri yang mencari talenta siswa: cari kandidat per skill/DTP, lihat bukti karya + nilai guru, buka CV, hubungi sekolah.
- Pengunjung umum: karya terbaik, prestasi, penjelasan DTP.

## Goals
- Jawaban hanya dari data publik nyata yang sudah disetujui; tidak ada data karangan.
- Shortlist kandidat dengan alasan dan tombol ke profil/CV.
- Sadar halaman yang sedang dibuka (saran pertanyaan dan konteks berubah per halaman).
- Pengaman: batas pesan per pengunjung, validasi ID rekomendasi, tolak di luar topik.

## Non-goals
- Kontak langsung ke siswa (email/telepon siswa privat; Sira mengarahkan ke kontak sekolah).
- Memori lintas sesi, streaming, function calling.

## Anti-goals
- Sira menyebut siswa/karya/nilai yang tidak ada di data.
- Klik rekomendasi membuka profil orang lain.

## Approaches
1. Ringkasan data lengkap di prompt (dipilih): data sekolah kecil (~61 siswa, 50 karya, 25 prestasi), semua muat dalam satu prompt; server memvalidasi setiap ID rekomendasi.
2. Gemini function calling ke fungsi cari: paling akurat untuk data besar, tapi lebih rumit, lambat, dan mahal.
3. Pencarian tanpa AI generatif: murah dan pasti benar, tapi tak bisa menjelaskan atau menyusun shortlist.
Dipilih 1 oleh pengguna; naik ke 2 bila data tumbuh jauh.

## Design
- Sumber data (keputusan builder): browser sudah memuat data publik yang sama dengan yang ditampilkan halaman. Widget menyaring ke karya `approved`, prestasi `approved` (atau tanpa status), dan field publik siswa (nama, DTP, jurusan, angkatan, skill, jumlah karya, rata-rata nilai). Email, NIS, catatan guru, dan mentor tidak pernah dikirim. Data yang dikirim browser hanya memengaruhi jawaban untuk pengirimnya sendiri; server membatasi ukurannya.
- Server `/api/chat`:
  - Batas 20 pesan per jam per IP (in-memory).
  - Membatasi panjang pesan dan jumlah item; menyusun ringkasan seluruh data (bukan 10 pertama).
  - Prompt persona Sira untuk HRD + umum, aturan: hanya ID dari data, tanpa asterisk, singkat, tolak di luar topik, kontak lewat sekolah.
  - Setiap rekomendasi divalidasi: ID harus ada di data; judul/subjudul diisi ulang dari data asli; tab hanya dari daftar yang diizinkan; maksimal 4.
  - Bila AI gagal atau JSON rusak: pesan jujur + tautan ke halaman Proyek/Siswa. Semua data palsu dihapus.
- Klien:
  - Mengirim konteks halaman (tab dan entitas yang dibuka).
  - Saran pertanyaan per halaman.
  - Klik rekomendasi hanya berdasarkan ID persis; bila tak ditemukan, tidak berpindah.

## Left to the builder
Teks persona, daftar saran pertanyaan per halaman, angka batas.
