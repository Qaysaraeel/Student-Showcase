# PROJECT BRIEF — SHOWCASE SKOMDA

> Dokumen ini menjadi konteks utama untuk memahami tujuan, arah pengembangan, dan batasan proyek. Baca dokumen ini sebelum melakukan brainstorming, audit, maupun development.

## 1. Project Identity

**Nama:** Showcase Skomda\
**Nama repository:** Student-Showcase\
**Institusi:** SMK Telkom Sidoarjo\
**Repository:** [https://github.com/Qaysaraeel/Student-Showcase](https://github.com/Qaysaraeel/Student-Showcase)\
**Live Website:** [https://showcase-smk-telkom-sidoarjo.ai.studio/](https://showcase-smk-telkom-sidoarjo.ai.studio/)

Showcase Skomda adalah platform digital untuk mengelola, mendokumentasikan, memverifikasi, dan menampilkan talenta siswa SMK Telkom Sidoarjo.

Proyek ini sebelumnya dikembangkan menggunakan Google AI Studio dan sudah diunggah ke GitHub. Kondisi pengembangan saat ini diperkirakan sekitar 80% selesai.

Fokus pekerjaan selanjutnya adalah menyempurnakan sistem yang sudah ada, memperbaiki pengalaman pengguna, memastikan seluruh fitur benar-benar berfungsi, dan mengembangkan fitur baru berdasarkan kebutuhan nyata.

**Jangan memperlakukan proyek ini sebagai proyek baru. Lanjutkan dari codebase yang sudah tersedia.**

## 2. Background & Problem

SMK Telkom Sidoarjo menerapkan Project Based Learning (PjBL), di mana siswa menghasilkan proyek sebagai bagian dari proses pembelajaran dan penilaian.

Khusus jurusan SIJA, terdapat program Digital Talent Program (DTP) yang memberikan kesempatan kepada siswa untuk mengembangkan kompetensi sesuai bidang spesialisasinya.

Beberapa bidang yang diketahui:

- Visual Communication Designer
- Digital Marketing
- Artificial Intelegent
- Software Developer
- Cloud Engineer
- Cyber Security
- System Administrator
- Internet of Things
- Network Infrastructure

Siswa juga aktif mengikuti kompetisi, organisasi, kegiatan sekolah, sertifikasi, dan berbagai aktivitas pengembangan diri.

Namun, dokumentasi proyek, prestasi, pengalaman, dan kompetensi siswa masih tersebar. Portofolio sering dibuat secara mandiri dan dokumentasi sekolah masih membutuhkan pengelolaan yang lebih terintegrasi.

Showcase Skomda hadir untuk melengkapi portofolio pribadi siswa, bukan menggantikannya.

## 3. Product Vision

Membangun ekosistem pengelolaan talenta siswa yang terintegrasi, sehingga setiap proses pembelajaran, proyek, prestasi, dan pengalaman dapat menjadi rekam jejak kompetensi yang terstruktur dan tervalidasi.

Platform ini memiliki tiga tujuan utama:

1. **Document:** Mengumpulkan dan mendokumentasikan perjalanan serta hasil pengembangan kompetensi siswa.
2. **Validate:** Memungkinkan guru memeriksa, memberikan feedback, dan menilai hasil pekerjaan siswa.
3. **Showcase:** Menampilkan karya dan kompetensi siswa agar dapat ditemukan oleh pihak eksternal, termasuk industri dan recruiter.

Showcase Skomda bukan sekadar website portofolio. Platform ini juga berfungsi sebagai sistem dokumentasi dan manajemen talenta sekolah.

## 4. User Roles

Saat ini terdapat tiga role utama:

### A. Student

Siswa menjadi pemilik data dan rekam jejak kompetensinya.

Kebutuhan utama:

- Mengelola profil pribadi.
- Mengunggah proyek PjBL.
- Mendokumentasikan prestasi dan kompetisi.
- Mendokumentasikan pengalaman organisasi dan aktivitas.
- Menampilkan keterampilan dan kompetensi.
- Mengelola portofolio.
- Melihat feedback dan hasil penilaian guru.
- Mengakses sertifikat dan rapor proyek.

### B. Teacher

Guru berperan sebagai evaluator dan validator.

Kebutuhan utama:

- Melihat pengajuan proyek dan prestasi siswa.
- Memeriksa dokumentasi yang dikirimkan.
- Memberikan feedback dan permintaan revisi.
- Melakukan verifikasi.
- Memberikan penilaian berdasarkan kriteria yang ditentukan.
- Mengelola proses persetujuan dan publikasi karya.

### C. Admin

Admin bertanggung jawab terhadap pengelolaan platform.

Kebutuhan utama:

- Mengelola akun dan hak akses.
- Mengelola data siswa dan guru.
- Mengelola konfigurasi sistem.
- Mengelola data program, jurusan, dan DTP.
- Memastikan platform berjalan dengan baik.

Detail implementasi setiap role wajib diperiksa melalui repository.

## 5. Existing Core Workflow

Salah satu fitur utama yang sudah dirancang adalah sistem pengajuan dan verifikasi proyek.

Alur yang diharapkan:

1. Siswa membuat dan mengirimkan proyek atau prestasi.
2. Data pengajuan masuk ke halaman guru.
3. Guru memeriksa pengajuan.
4. Guru memberikan feedback, revisi, verifikasi, dan penilaian.
5. Jika perlu perbaikan, siswa dapat melakukan revisi.
6. Jika disetujui, sistem menerbitkan sertifikat dan rapor proyek secara otomatis.
7. Hasil yang telah disetujui dapat ditampilkan pada profil atau showcase siswa sesuai pengaturan publikasi.

**Catatan:** Proses otomatisasi sertifikat dan rapor merupakan bagian dari rancangan fitur yang sudah ada. Periksa implementasi aktualnya sebelum melakukan perubahan.

## 6. Target Users & Stakeholders

- **Students:** Mengelola dan menunjukkan kompetensi.
- **Teachers:** Memverifikasi dan menilai hasil pembelajaran.
- **School Management:** Memantau perkembangan dan persebaran talenta siswa.
- **Industry / Recruiters:** Menemukan siswa berdasarkan kompetensi, pengalaman, dan hasil karya.

Platform diharapkan mampu menghubungkan kebutuhan siswa, sekolah, dan industri dalam satu ekosistem.

## 7. Product Development Direction

Pengembangan selanjutnya perlu memperhatikan beberapa aspek:

### Functional Excellence

- Setiap tombol dan interaksi harus berfungsi.
- Tidak ada alur yang berhenti tanpa penyelesaian.
- Validasi input berjalan dengan benar.
- Status pengajuan konsisten di seluruh halaman.
- Data tersimpan dan ditampilkan secara akurat.
- Hak akses setiap role diterapkan dengan benar.

### User Experience

- Navigasi mudah dipahami.
- Setiap role memiliki pengalaman yang sesuai kebutuhannya.
- Informasi disusun dengan hierarki yang jelas.
- Tampilan responsif pada desktop, tablet, dan mobile.
- Feedback sistem jelas ketika pengguna melakukan tindakan.

### Product Quality

- Arsitektur kode mudah dikembangkan.
- Komponen dapat digunakan kembali.
- Pengelolaan data konsisten.
- Keamanan autentikasi dan otorisasi diperhatikan.
- Performa aplikasi tetap optimal.

### AI Integration

AI merupakan peluang pengembangan, tetapi tidak boleh ditambahkan hanya sebagai gimmick.

Setiap fitur AI harus memiliki:

- Masalah nyata yang ingin diselesaikan.
- Input dan output yang jelas.
- Alur kerja yang terintegrasi dengan sistem.
- Mekanisme validasi manusia.
- Manfaat yang dapat diukur.

Ide yang dapat dieksplorasi:

- AI Portfolio Assistant untuk membantu siswa menyusun dokumentasi proyek.
- Skill Mapping untuk mengidentifikasi kompetensi berdasarkan bukti karya.
- Talent Insight untuk membantu sekolah memahami persebaran kompetensi siswa.
- Career Readiness Assistant untuk membantu siswa memahami kesenjangan kompetensi terhadap kebutuhan karier.

Semua ide tersebut masih berupa kandidat fitur, bukan fitur yang wajib langsung dibangun.

## 8. Technical Context

Informasi awal dari repository menunjukkan penggunaan:

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Firebase
- Express
- Google GenAI

Repository juga memiliki beberapa file penting:

- `firestore.rules`
- `security_spec.md`
- `firebase-applet-config.json`
- `firebase-blueprint.json`
- `.env.example`
- `server.ts`

Informasi tersebut merupakan hasil identifikasi awal. Lakukan pemeriksaan langsung untuk mengetahui konfigurasi, dependensi, arsitektur, dan implementasi aktual.

Jangan mengganti teknologi atau melakukan migrasi arsitektur tanpa alasan teknis yang kuat dan persetujuan pemilik proyek.

## 9. Development Principles

Prinsip yang harus diikuti selama pengembangan:

1. Audit sebelum mengubah.
2. Pahami codebase sebelum menulis kode.
3. Pertahankan fitur yang sudah berfungsi.
4. Hindari perubahan besar tanpa alasan yang jelas.
5. Jangan membuat data dummy seolah-olah merupakan data nyata.
6. Jangan menganggap suatu fitur sudah selesai hanya karena tampilannya tersedia.
7. Pastikan setiap fitur memiliki alur frontend dan backend yang benar.
8. Perhatikan keamanan Firestore Rules, autentikasi, dan otorisasi.
9. Prioritaskan kebutuhan pengguna dibanding penambahan fitur yang tidak diperlukan.
10. Diskusikan keputusan produk dan perubahan besar terlebih dahulu.

## 10. AI-Assisted Development Workflow

Pemilik proyek menggunakan Claude Code sebagai partner utama untuk brainstorming dan development.

Beberapa skill yang sudah tersedia:

- Superpowers
- Ponytail
- Vercel Skills
- UIUX Pro Max

Gunakan skill yang relevan sesuai kebutuhan. Jangan menjalankan seluruh skill secara bersamaan tanpa tujuan yang jelas.

Claude diharapkan berperan sebagai:

- Product Thinking Partner
- UI/UX Designer
- Software Architect
- Frontend Developer
- Backend Developer
- Quality Assurance

Pemilik proyek tetap menjadi pengambil keputusan utama terkait arah produk, prioritas fitur, dan keputusan kreatif.

## 11. Initial Task — Repository Audit

**Jangan langsung melakukan perubahan kode.**

Tahap pertama adalah memahami keseluruhan proyek.

Lakukan hal berikut:

1. Baca `brief.md`.
2. Periksa seluruh struktur repository.
3. Identifikasi teknologi dan arsitektur aplikasi.
4. Identifikasi seluruh halaman, komponen, dan fitur yang sudah tersedia.
5. Petakan ketiga role dan hak akses masing-masing.
6. Periksa alur autentikasi dan pengelolaan data.
7. Periksa Firebase, Firestore Rules, dan integrasi backend.
8. Identifikasi fitur yang sudah berfungsi, belum selesai, atau masih berupa tampilan.
9. Identifikasi bug, inkonsistensi UI/UX, dan potensi masalah keamanan.
10. Periksa cara menjalankan aplikasi secara lokal.

Setelah itu, buat laporan audit yang berisi:

- Project Architecture
- Technology Stack
- Existing Features
- User Role & Permission Mapping
- Existing User Flows
- Database & Data Structure
- Completed Features
- Incomplete Features
- Potential Bugs & Security Risks
- UI/UX Issues
- Recommended Development Priorities

Gunakan status:

- Implemented & Working
- Implemented but Needs Improvement
- Partially Implemented
- Not Implemented
- Needs Verification

Jangan mengklaim fitur berfungsi sebelum memeriksa implementasinya.

**Berhenti setelah laporan audit selesai. Jangan mengubah kode sebelum mendapat arahan berikutnya.**

---

## 12. Long-Term Goal

Mewujudkan Showcase Skomda sebagai platform pengelolaan talenta siswa yang benar-benar dapat digunakan oleh SMK Telkom Sidoarjo.

Keberhasilan proyek tidak hanya diukur dari tampilan website, tetapi dari seberapa baik platform membantu siswa mendokumentasikan kompetensi, guru melakukan validasi, dan sekolah mengelola data talenta secara terintegrasi.
