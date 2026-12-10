// Extra sample data so the teacher Analitik charts have something to show.
// Emulator only: imported by seed-emulator.ts, never by the app.
// Deterministic (fixed PRNG seed); dates are relative to seed time so period filters work.
import type { Major, Project, ProjectCategory, ProjectStatus, UserProfile } from '../src/types';

let s = 20261210;
const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];
const int = (lo: number, hi: number) => lo + Math.floor(rnd() * (hi - lo + 1));
const clamp = (n: number) => Math.max(55, Math.min(100, Math.round(n)));
const DAY = 86400000;

const FIRST = ['Adit', 'Bagas', 'Citra', 'Dimas', 'Eka', 'Fajar', 'Gita', 'Hana', 'Ilham', 'Jihan', 'Kevin', 'Laras', 'Maya', 'Naufal', 'Oki', 'Putri', 'Raka', 'Salsa', 'Tegar', 'Umi', 'Vino', 'Wulan', 'Yoga', 'Zahra'];
const LAST = ['Pratama', 'Saputra', 'Lestari', 'Wijaya', 'Ramadhan', 'Anggraini', 'Nugroho', 'Kurniawan', 'Maharani', 'Hidayat', 'Permata', 'Santoso'];
const DTPS: { dtp: ProjectCategory; n: number; mentor: [string, string] }[] = [
  { dtp: 'Software Developer', n: 16, mentor: ['guru_bambang_sutrisno', 'Bambang Sutrisno, S.T., M.Kom'] },
  { dtp: 'Visual Communication Designer', n: 6, mentor: ['guru_dewi_lestari', 'Dewi Lestari, S.Ds., M.Sn'] },
  { dtp: 'Internet of Things', n: 6, mentor: ['guru_supriyadi', 'Drs. Supriyadi, M.T.'] },
  { dtp: 'Cyber Security', n: 5, mentor: ['guru_hadi_prayitno', 'Hadi Prayitno, S.T., M.T.'] },
  { dtp: 'Artificial Intelligence', n: 5, mentor: ['guru_aris_sudarsono', 'Dr. Aris Sudarsono, M.Cs.'] },
];
const TITLES: Record<string, string[]> = {
  'Software Developer': ['Absensi QR Kelas', 'Kantin Pre-Order', 'Bank Soal Online', 'Jadwal Piket Digital', 'Perpustakaan Mini', 'Tracker Tugas PKL', 'Marketplace Alumni', 'Antrean BK', 'E-Rapor Ekstrakurikuler', 'Peminjaman Lab'],
  'Visual Communication Designer': ['Rebranding UMKM Kopi', 'Poster Kampanye Literasi', 'UI Aplikasi Bank Sampah', 'Motion Profil Sekolah'],
  'Internet of Things': ['Smart Greenhouse', 'Monitoring Kualitas Air', 'Parkir Pintar Motor', 'Kunci Loker RFID'],
  'Cyber Security': ['Audit Wi-Fi Sekolah', 'Simulasi Phishing', 'Honeypot Lab Jaringan'],
  'Artificial Intelligence': ['Deteksi Masker', 'Chatbot Info PPDB', 'Klasifikasi Sampah', 'Prediksi Kehadiran'],
};
const TECH: Record<string, string[]> = {
  'Software Developer': ['React', 'Laravel', 'Flutter', 'Node.js', 'Firebase', 'MySQL', 'Tailwind CSS', 'Next.js', 'Go', 'PostgreSQL'],
  'Visual Communication Designer': ['Figma', 'Illustrator', 'After Effects', 'Photoshop'],
  'Internet of Things': ['ESP32', 'Arduino', 'MQTT', 'Blynk'],
  'Cyber Security': ['Kali Linux', 'Wireshark', 'Nmap', 'Burp Suite'],
  'Artificial Intelligence': ['Python', 'TensorFlow', 'OpenCV', 'scikit-learn'],
};
const THUMBS = [
  'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
];
const ORGS = ['Dinas Pendidikan Jawa Timur', 'Kemendikbudristek', 'Telkom Indonesia', 'Universitas Brawijaya', 'ITS Surabaya', 'Dicoding', 'Bank Indonesia Jawa Timur', 'Pemkab Sidoarjo'];
const LEVELS = ['Kab/Kota', 'Kab/Kota', 'Kab/Kota', 'Provinsi', 'Provinsi', 'Nasional', 'Internasional'];
const RANKS = ['Juara 1', 'Juara 2', 'Juara 3', 'Finalis', 'Harapan 1'];
const COMP: Record<string, string[]> = {
  'Software Developer': ['LKS Web Technologies', 'Hackathon Pelajar', 'Lomba Aplikasi Mobile'],
  'Visual Communication Designer': ['Lomba Desain Poster', 'Lomba UI/UX Pelajar'],
  'Internet of Things': ['Lomba Inovasi IoT', 'Kompetisi Robotik'],
  'Cyber Security': ['CTF Pelajar', 'LKS IT Network Security'],
  'Artificial Intelligence': ['Kompetisi Data Science', 'Lomba Inovasi AI'],
};

export function buildDemoAnalytics(now = Date.now()) {
  const users: UserProfile[] = [];
  const projects: Project[] = [];
  const achievements: Record<string, unknown>[] = [];
  let n = 0;
  for (const { dtp, n: count, mentor } of DTPS) {
    for (let i = 0; i < count; i++) {
      n++;
      const uid = `demo_siswa_${String(n).padStart(2, '0')}`;
      const name = `${pick(FIRST)} ${pick(LAST)}`;
      const major: Major = rnd() < 0.6 ? 'SIJA' : 'TJAT';
      const batch = pick(['Angkatan 6', 'Angkatan 7', 'Angkatan 8']);
      users.push({ uid, email: `${uid}@demo.local`, displayName: name, role: 'siswa', major, batch, classGrade: batch, specialization: dtp, skills: [dtp], createdAt: new Date(now - 400 * DAY).toISOString() } as UserProfile);

      const skill = 66 + rnd() * 26; // the student's typical level
      const nProj = rnd() < 0.18 ? 0 : int(1, 3); // some students never submit
      for (let k = 0; k < nProj; k++) {
        const created = now - int(5, 400) * DAY;
        const r = rnd();
        const graded = created + int(1, 16) * DAY;
        const rubric = {
          planning: clamp(skill + rnd() * 10 - 4),
          technicalExecution: clamp(skill + rnd() * 10 - 3),
          innovation: clamp(skill + rnd() * 12 - 5),
          presentationDocumentation: clamp(skill + rnd() * 10 - 11), // documentation is the usual weak spot
          teamCollaboration: clamp(skill + rnd() * 8 - 2),
        };
        const final = Math.round((rubric.planning * 20 + rubric.technicalExecution * 30 + rubric.innovation * 20 + rubric.presentationDocumentation * 15 + rubric.teamCollaboration * 15)) / 100;
        // Like gradeProject: a score >= 75 approves, below goes back for revision with the score kept.
        const status: ProjectStatus = r < 0.18 ? 'in_review' : r < 0.26 ? 'needs_revision' : final >= 75 ? 'approved' : 'needs_revision';
        const scored = r >= 0.26;
        const title = `${pick(TITLES[dtp])}${k ? ` v${k + 1}` : ''}`;
        const id = `demo_proj_${uid}_${k}`;
        projects.push({
          id, title, slug: id, tagline: `Proyek ${dtp}`, description: `Proyek contoh untuk data analitik (${dtp}).`,
          major, category: dtp, academicYear: '2025/2026 Ganjil', classGrade: batch,
          thumbnailUrl: pick(THUMBS), techStack: Array.from(new Set([pick(TECH[dtp]), pick(TECH[dtp]), pick(TECH[dtp])])),
          status, isFeatured: false, isHeroShowcase: false,
          authorId: uid, authorName: name,
          teamMembers: [{ id: uid, name, studentId: '', role: 'Ketua Tim', contribution: '' }],
          mentorId: mentor[0], mentorName: mentor[1],
          ...(status === 'needs_revision' ? { revisionNotes: 'Lengkapi dokumentasi dan tautan demo.' } : {}),
          ...(status === 'approved' ? { verifiedAt: new Date(graded).toISOString() } : {}),
          ...(scored ? {
            assessment: {
              id: `asm_${id}`, projectId: id, mentorId: mentor[0], mentorName: mentor[1], rubricScores: rubric,
              finalScore: final, gradePredicate: final >= 90 ? 'A' : final >= 85 ? 'B+' : final >= 75 ? 'B' : 'C',
              competencyFeedback: 'Contoh umpan balik.', status: 'published', gradedAt: new Date(graded).toISOString(),
            },
          } : {}),
          createdAt: new Date(created).toISOString(),
          updatedAt: new Date(scored ? graded : created).toISOString(),
        } as Project);
      }

      const nAch = rnd() < 0.45 ? 0 : int(1, 2);
      for (let k = 0; k < nAch; k++) {
        const r = rnd();
        const year = String(int(2022, 2026));
        achievements.push({
          id: `demo_ach_${uid}_${k}`, authorId: uid, authorName: name,
          title: `${pick(RANKS)} ${pick(COMP[dtp])}`, organizer: pick(ORGS), level: pick(LEVELS), category: dtp, year,
          status: r < 0.72 ? 'approved' : r < 0.86 ? 'in_review' : 'needs_revision',
          ...(r < 0.72 ? { verifiedBy: 'Ratna Kusuma, S.Pd.', certImageUrl: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=600' } : {}),
          ...(r >= 0.86 ? { revisionNotes: 'Sertifikat kurang jelas, unggah ulang.' } : {}),
          createdAt: new Date(now - int(1, 60) * DAY).toISOString(),
        });
      }
    }
  }
  return { users, projects, achievements };
}
