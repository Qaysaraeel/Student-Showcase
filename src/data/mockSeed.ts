import { AgentProposal, HUBIN, KESISWAAN, PklPlace, PklPlacement, PklWave, Major, Project, ProjectCategory, RubricCriteria, SkillProfile, UserProfile } from '../types';
import { ABILITY_ITEMS, INTEREST_ITEMS, QUESTIONNAIRE_VERSION, SCENARIO_ITEMS } from './skillQuestionnaire';
import { computeDtpFit, computeScores, type Answers } from '../lib/skillScoring';

// Mock data is for local development only; production shows real Firestore data or empty states.
// Emulator-only sample credentials (see scripts/seed-emulator.ts). Never used against production.
export const SAMPLE_PASSWORD = 'skomda-dev-123';
export const ADMIN_SAMPLE_EMAIL = 'admin.demo@smktelkom-sda.sch.id';

export const SHOW_SEED = (import.meta.env?.DEV ?? false) && import.meta.env?.VITE_USE_EMULATOR !== 'true'; // `?.`: also imported by the Node seed script

// ---------------------------------------------------------------------------
// Sample school: 1 admin, 11 guru (9 DTP + Kesiswaan + Hubin), 56 siswa (5 per DTP + 5 kelas 10
// without DTP + 6 SIJA kelas XIII on PKL), 50 karya, 25 prestasi, PKL data for Hubin. Deterministic (fixed PRNG seed); dates are relative
// to load time so "menunggu > 7 hari" and the monthly charts always have data.
// IDs used by scripts/test-rules.sh: siswa_muhammad_rizky, guru_bambang_sutrisno,
// guru_kesiswaan_ratna, proj_proctoring_exam_ai, proj_quri, proj_smart_home, ach_sample_osis.
// ---------------------------------------------------------------------------

let seed = 20261210;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const int = (lo: number, hi: number) => lo + Math.floor(rnd() * (hi - lo + 1));
const DAY = 86_400_000;
const NOW = Date.now();
const ago = (days: number) => new Date(NOW - days * DAY - int(0, 8) * 3_600_000).toISOString();
const EMAIL = '@smktelkom-sda.sch.id';
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const DTP: { field: ProjectCategory; code: string; color: string; major: Major }[] = [
  { field: 'Software Developer', code: 'SD', color: '#2563EB', major: 'SIJA' },
  { field: 'Artificial Intelligence', code: 'AI', color: '#7C3AED', major: 'SIJA' },
  { field: 'Cloud Engineer', code: 'CE', color: '#0284C7', major: 'SIJA' },
  { field: 'Cyber Security', code: 'CS', color: '#E52535', major: 'SIJA' },
  { field: 'System Administrator', code: 'SA', color: '#059669', major: 'TJAT' },
  { field: 'Network Infrastructure', code: 'NI', color: '#4338CA', major: 'TJAT' },
  { field: 'Internet of Things', code: 'IoT', color: '#0D9488', major: 'TJAT' },
  { field: 'Visual Communication Designer', code: 'VCD', color: '#D97706', major: 'SIJA' },
  { field: 'Digital Marketing', code: 'DM', color: '#DB2777', major: 'SIJA' }
];
const dtpOf = (field: string) => DTP.find((d) => d.field === field)!;

// Plain placeholder cover (no stock photo): DTP colour, code and title.
const cover = (field: string, title: string) => {
  const d = dtpOf(field);
  const t = title.length > 34 ? `${title.slice(0, 32)}…` : title;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect width="800" height="450" fill="${d.color}"/><rect x="0" y="380" width="800" height="70" fill="#000" fill-opacity=".18"/><text x="48" y="120" font-family="Arial,sans-serif" font-size="40" font-weight="700" fill="#fff" fill-opacity=".7">${d.code}</text><text x="48" y="250" font-family="Arial,sans-serif" font-size="46" font-weight="800" fill="#fff">${t.replace(/&/g, '&amp;')}</text><text x="48" y="425" font-family="Arial,sans-serif" font-size="22" fill="#fff">${field}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// ---------- Guru ----------
const TEACHERS: { uid: string; name: string; email: string; field: string }[] = [
  { uid: 'guru_bambang_sutrisno', name: 'Bambang Sutrisno, S.T., M.Kom', email: 'bambang.s', field: 'Software Developer' },
  { uid: 'guru_aris_sudarsono', name: 'Dr. Aris Sudarsono, M.Cs.', email: 'aris.sudarsono', field: 'Artificial Intelligence' },
  { uid: 'guru_rina_anggraeni', name: 'Rina Anggraeni, S.Kom., M.T.', email: 'rina.anggraeni', field: 'Cloud Engineer' },
  { uid: 'guru_hadi_prayitno', name: 'Hadi Prayitno, S.T.', email: 'hadi.prayitno', field: 'Cyber Security' },
  { uid: 'guru_yusuf_hakim', name: 'Yusuf Hakim, S.Kom.', email: 'yusuf.hakim', field: 'System Administrator' },
  { uid: 'guru_tri_aji', name: 'Tri Aji, S.T.', email: 'tri.aji', field: 'Network Infrastructure' },
  { uid: 'guru_supriyadi', name: 'Drs. Supriyadi, M.T.', email: 'supriyadi', field: 'Internet of Things' },
  { uid: 'guru_dewi_lestari', name: 'Dewi Lestari, S.Ds.', email: 'dewi.lestari', field: 'Visual Communication Designer' },
  { uid: 'guru_indra_permana', name: 'Indra Permana, S.E.', email: 'indra.permana', field: 'Digital Marketing' },
  { uid: 'guru_kesiswaan_ratna', name: 'Ratna Kusuma, S.Pd.', email: 'ratna.k', field: KESISWAAN }
];
const teacherFor = (field: string) => TEACHERS.find((t) => t.field === field)!;

const teacherUsers: UserProfile[] = TEACHERS.map((t, i) => ({
  uid: t.uid,
  email: `${t.email}${EMAIL}`,
  displayName: t.name,
  role: 'guru',
  teacherNip: `19${80 + i}0${(i % 9) + 1}152010011${String(10 + i).padStart(3, '0')}`,
  specialization: t.field,
  bio: t.field === KESISWAAN ? 'Guru Kesiswaan, memvalidasi prestasi dan kegiatan siswa.' : `Guru pengampu DTP ${t.field}.`,
  skills: [],
  createdAt: ago(900 - i * 10)
}));

// ---------- Siswa ----------
// 5 per DTP: Angkatan 8 (kelas XII) and Angkatan 9 (kelas XI). The first ten keep the IDs the
// rest of the app and the rules tests already reference.
const NAMED: { uid: string; name: string; email: string; field: string }[] = [
  { uid: 'siswa_muhammad_rizky', name: 'M. Rizky Syahputra', email: 'rizky.syahputra', field: 'Artificial Intelligence' },
  { uid: 'siswa_ahmad_fauzi', name: 'Ahmad Fauzi', email: 'ahmad.fauzi', field: 'Software Developer' },
  { uid: 'siswa_fajar_nugroho', name: 'Fajar Nugroho', email: 'fajar.nugroho', field: 'Software Developer' },
  { uid: 'siswa_bagas_wicaksono', name: 'Bagas Wicaksono', email: 'bagas.wicaksono', field: 'Artificial Intelligence' },
  { uid: 'siswa_putri_maharani', name: 'Putri Maharani', email: 'putri.maharani', field: 'Cloud Engineer' },
  { uid: 'siswa_faathir_rayyan', name: 'Faathir Rayyan', email: 'faathir.rayyan', field: 'Cyber Security' },
  { uid: 'siswa_anisa_rahma', name: 'Anisa Rahmawati', email: 'anisa.rahma', field: 'Internet of Things' },
  { uid: 'siswa_bella_dhani', name: 'Bella Dhani', email: 'bella.dhani', field: 'Visual Communication Designer' },
  { uid: 'siswa_nadya_poetri', name: 'Nadya Poetri', email: 'nadya.poetri', field: 'Visual Communication Designer' },
  { uid: 'siswa_william_hans', name: 'William Hans', email: 'william.hans', field: 'Digital Marketing' }
];
const FIRST = ['Adit', 'Bima', 'Citra', 'Dimas', 'Eka', 'Gita', 'Hana', 'Ilham', 'Jihan', 'Kevin', 'Laras', 'Maya', 'Naufal', 'Oki', 'Raka', 'Salsa', 'Tegar', 'Umi', 'Vino', 'Wulan', 'Yoga', 'Zahra', 'Arya', 'Dinda', 'Farel', 'Keisha', 'Rafi', 'Nabila', 'Galih', 'Intan', 'Rendi', 'Sekar', 'Daffa', 'Aulia', 'Bayu', 'Clara', 'Evan', 'Fira', 'Hafidz', 'Lutfi'];
const LAST = ['Pratama', 'Saputra', 'Lestari', 'Wijaya', 'Ramadhan', 'Anggraini', 'Kurniawan', 'Hidayat', 'Permata', 'Santoso', 'Firmansyah', 'Putri', 'Setiawan', 'Nugraha', 'Wardani'];

const studentUsers: UserProfile[] = [];
const usedNames = new Set(NAMED.map((n) => n.name));
const nextName = () => {
  for (;;) {
    const n = `${FIRST[int(0, FIRST.length - 1)]} ${LAST[int(0, LAST.length - 1)]}`;
    if (!usedNames.has(n)) {
      usedNames.add(n);
      return n;
    }
  }
};
let nis = 541220001;
const addStudent = (uid: string, name: string, email: string, field: string | undefined, batch: string, major: Major) => {
  const grade = batch === 'Angkatan 8' ? 'XII' : batch === 'Angkatan 9' ? 'XI' : 'X';
  studentUsers.push({
    uid,
    email: `${email}${EMAIL}`,
    displayName: name,
    role: 'siswa',
    major,
    studentId: String(nis++),
    classGrade: `${grade} ${major} ${int(1, 2)}`,
    batch,
    specialization: field,
    skills: [],
    createdAt: ago(batch === 'Angkatan 8' ? int(700, 760) : batch === 'Angkatan 9' ? int(330, 380) : int(20, 40))
  });
};
DTP.forEach((d) => {
  const named = NAMED.filter((n) => n.field === d.field);
  for (let i = 0; i < 5; i++) {
    const n = named[i];
    const name = n?.name ?? nextName();
    const major: Major = i === 4 ? (d.major === 'SIJA' ? 'TJAT' : 'SIJA') : d.major; // each DTP mixes both majors
    addStudent(n?.uid ?? `siswa_${slug(name).replace(/-/g, '_')}`, name, n?.email ?? slug(name).replace('-', '.'), d.field, i < 3 ? 'Angkatan 8' : 'Angkatan 9', major);
  }
});
for (let i = 0; i < 5; i++) {
  const name = nextName();
  addStudent(`siswa_${slug(name).replace(/-/g, '_')}`, name, slug(name).replace('-', '.'), undefined, 'Angkatan 10', i < 3 ? 'SIJA' : 'TJAT');
}
// Login persona order: Rizky must be the first siswa (LoginPage, AuthContext default).
studentUsers.sort((a, b) => (a.uid === 'siswa_muhammad_rizky' ? -1 : b.uid === 'siswa_muhammad_rizky' ? 1 : 0));

const adminUser: UserProfile = {
  uid: 'admin_smk_telkom',
  email: ADMIN_SAMPLE_EMAIL,
  displayName: 'Administrator PjBL Telkom',
  role: 'admin',
  bio: 'Pengelola platform Showcase Skomda.',
  skills: [],
  createdAt: ago(1000)
};

// PKL additions are built without the PRNG so every other sample value stays the same.
const fixedAgo = (days: number) => new Date(NOW - days * DAY).toISOString();
const hubinUser: UserProfile = {
  uid: 'hubin_tim',
  email: `hubin.demo${EMAIL}`,
  displayName: 'Tim Hubin',
  role: 'guru', // one shared account for the whole Hubin team
  specialization: HUBIN,
  bio: 'Tim Hubungan Industri, mengelola penempatan PKL siswa.',
  skills: [],
  createdAt: fixedAgo(880)
};
// SIJA is a 4-year program: Angkatan 7 is kelas XIII, on its 8-9 month PKL.
const seniorUsers: UserProfile[] = [
  ['Rizal Hakim', 'Software Developer'], ['Dina Safitri', 'Cloud Engineer'], ['Yoga Prasetyo', 'Cyber Security'],
  ['Melati Ayu', 'Artificial Intelligence'], ['Bintang Mahesa', 'Visual Communication Designer'], ['Sinta Dewi', 'Digital Marketing']
].map(([name, field], i) => ({
  uid: `siswa_${slug(name).replace(/-/g, '_')}`,
  email: `${slug(name).replace('-', '.')}${EMAIL}`,
  displayName: name,
  role: 'siswa' as const,
  major: 'SIJA' as Major,
  studentId: String(541210001 + i),
  classGrade: `XIII SIJA ${(i % 2) + 1}`,
  batch: 'Angkatan 7',
  specialization: field,
  skills: [],
  createdAt: fixedAgo(1100 + i)
}));

export const INITIAL_USERS: UserProfile[] = [...studentUsers, ...seniorUsers, ...teacherUsers, hubinUser, adminUser].map((u) =>
  // Sample student Rizky already picked an agent avatar, so the demo skips the setup step.
  u.uid === 'siswa_muhammad_rizky' ? { ...u, agentAvatar: { gender: 'm', hair: 'neat', tone: 0, outfit: 'blazer', name: 'Kiki' } } : u
);

// ---------- Karya ----------
type Idea = { title: string; tagline: string; tech: string[] };
const IDEAS: Record<string, Idea[]> = {
  'Software Developer': [
    { title: 'Quri', tagline: 'Aplikasi antrean kantin sekolah berbasis QR', tech: ['React', 'TypeScript', 'Firebase'] },
    { title: 'SkadaLib', tagline: 'Sistem peminjaman buku perpustakaan digital', tech: ['Laravel', 'MySQL', 'Tailwind CSS'] },
    { title: 'PresensiKu', tagline: 'Presensi siswa dengan geolokasi', tech: ['Flutter', 'Firebase', 'Dart'] },
    { title: 'Bank Sampah Digital', tagline: 'Pencatatan tabungan sampah warga', tech: ['React', 'Node.js', 'PostgreSQL'] },
    { title: 'Jurnal PKL Online', tagline: 'Logbook harian siswa magang', tech: ['Next.js', 'TypeScript', 'Prisma'] },
    { title: 'E-Rapor Kelas', tagline: 'Rekap nilai harian untuk wali kelas', tech: ['Vue.js', 'Laravel', 'MySQL'] }
  ],
  'Artificial Intelligence': [
    { title: 'CogniGuard: AI-Assisted CBT Proctoring', tagline: 'Deteksi kecurangan ujian berbasis visi komputer', tech: ['Python', 'OpenCV', 'TensorFlow'] },
    { title: 'Daun Sehat', tagline: 'Klasifikasi penyakit daun cabai', tech: ['Python', 'TensorFlow', 'Flutter'] },
    { title: 'TanyaBK', tagline: 'Chatbot layanan bimbingan konseling', tech: ['Python', 'LangChain', 'FastAPI'] },
    { title: 'Prediksi Kelulusan', tagline: 'Model prediksi kelulusan tepat waktu', tech: ['Python', 'scikit-learn', 'Pandas'] },
    { title: 'Isyarat Kita', tagline: 'Penerjemah bahasa isyarat BISINDO', tech: ['Python', 'MediaPipe', 'TensorFlow'] },
    { title: 'Sortir Sampah AI', tagline: 'Klasifikasi jenis sampah dengan kamera', tech: ['Python', 'YOLO', 'Raspberry Pi'] }
  ],
  'Cloud Engineer': [
    { title: 'Skada Deploy', tagline: 'Pipeline CI/CD untuk proyek siswa', tech: ['Docker', 'GitHub Actions', 'Google Cloud'] },
    { title: 'Backup Otomatis Sekolah', tagline: 'Pencadangan data server ke cloud', tech: ['AWS', 'Terraform', 'Bash'] },
    { title: 'Kubernetes Lab', tagline: 'Klaster latihan untuk praktikum', tech: ['Kubernetes', 'Docker', 'Linux'] },
    { title: 'Monitoring Server', tagline: 'Dasbor pemantauan resource server', tech: ['Prometheus', 'Grafana', 'Docker'] },
    { title: 'Serverless Form', tagline: 'Formulir pendaftaran ekskul tanpa server', tech: ['Google Cloud', 'Cloud Functions', 'Firebase'] },
    { title: 'Static Site Hosting', tagline: 'Hosting portofolio siswa otomatis', tech: ['Nginx', 'Docker', 'Cloudflare'] }
  ],
  'Cyber Security': [
    { title: 'Phishing Aware', tagline: 'Simulasi phishing untuk edukasi warga sekolah', tech: ['Python', 'GoPhish', 'Linux'] },
    { title: 'Audit Jaringan Lab', tagline: 'Pemindaian kerentanan lab komputer', tech: ['Nmap', 'OpenVAS', 'Kali Linux'] },
    { title: 'CTF Skomda', tagline: 'Platform latihan Capture The Flag', tech: ['CTFd', 'Docker', 'Python'] },
    { title: 'Password Checker', tagline: 'Pengecek kekuatan kata sandi', tech: ['JavaScript', 'React', 'zxcvbn'] },
    { title: 'Honeypot Sekolah', tagline: 'Deteksi serangan ke server sekolah', tech: ['Cowrie', 'Elasticsearch', 'Linux'] },
    { title: 'WAF Mini', tagline: 'Firewall aplikasi web sederhana', tech: ['Nginx', 'ModSecurity', 'Linux'] }
  ],
  'System Administrator': [
    { title: 'Active Directory Sekolah', tagline: 'Manajemen akun komputer lab terpusat', tech: ['Windows Server', 'Active Directory', 'PowerShell'] },
    { title: 'Mail Server Internal', tagline: 'Layanan email untuk organisasi siswa', tech: ['Postfix', 'Dovecot', 'Linux'] },
    { title: 'Proxmox Lab', tagline: 'Virtualisasi server praktikum', tech: ['Proxmox', 'Linux', 'Bash'] },
    { title: 'File Server Guru', tagline: 'Berbagi dokumen guru dengan hak akses', tech: ['Samba', 'Ubuntu Server', 'LDAP'] },
    { title: 'Otomasi Instalasi Lab', tagline: 'Instalasi massal OS komputer lab', tech: ['Ansible', 'PXE', 'Linux'] },
    { title: 'Log Server Terpusat', tagline: 'Pengumpulan log seluruh server', tech: ['Graylog', 'rsyslog', 'Linux'] }
  ],
  'Network Infrastructure': [
    { title: 'FiberRoute: Topologi FTTH', tagline: 'Perancangan jaringan fiber perumahan', tech: ['Cisco Packet Tracer', 'AutoCAD', 'OTDR'] },
    { title: 'NetQoS Bandwidth Shaper', tagline: 'Pembagian bandwidth dan voucher hotspot', tech: ['MikroTik', 'RouterOS', 'RADIUS'] },
    { title: 'VLAN Gedung Baru', tagline: 'Segmentasi jaringan gedung sekolah', tech: ['Cisco', 'VLAN', 'OSPF'] },
    { title: 'Wi-Fi Kampus Mesh', tagline: 'Jangkauan Wi-Fi merata di area sekolah', tech: ['Ubiquiti', 'UniFi', 'MikroTik'] },
    { title: 'VPN Alumni', tagline: 'Akses aman ke server sekolah dari luar', tech: ['WireGuard', 'MikroTik', 'Linux'] },
    { title: 'Monitoring Uptime Jaringan', tagline: 'Notifikasi gangguan perangkat jaringan', tech: ['Zabbix', 'SNMP', 'Telegram Bot'] }
  ],
  'Internet of Things': [
    { title: 'Smart Home Controller', tagline: 'Kendali lampu dan kipas lewat ponsel', tech: ['ESP32', 'MQTT', 'Flutter'] },
    { title: 'Hidroponik Pintar', tagline: 'Pemantauan nutrisi tanaman hidroponik', tech: ['ESP8266', 'Blynk', 'Sensor TDS'] },
    { title: 'Absensi RFID', tagline: 'Presensi kelas dengan kartu RFID', tech: ['Arduino', 'RFID', 'PHP'] },
    { title: 'Kualitas Udara Kelas', tagline: 'Sensor CO2 dan suhu ruang kelas', tech: ['ESP32', 'MQTT', 'Grafana'] },
    { title: 'Parkir Motor Pintar', tagline: 'Penghitung slot parkir siswa', tech: ['Arduino', 'Ultrasonik', 'LoRa'] },
    { title: 'Tong Sampah Pintar', tagline: 'Notifikasi tong sampah penuh', tech: ['ESP32', 'Ultrasonik', 'Telegram Bot'] }
  ],
  'Visual Communication Designer': [
    { title: 'Sorot.id UI Kit', tagline: 'Desain antarmuka aplikasi berita pelajar', tech: ['Figma', 'Design System', 'Prototyping'] },
    { title: 'Rebranding Kantin Sekolah', tagline: 'Identitas visual kantin dan menu', tech: ['Illustrator', 'Photoshop', 'Branding'] },
    { title: 'Kampanye Anti-Bullying', tagline: 'Seri poster dan konten edukasi', tech: ['Illustrator', 'Canva', 'Tipografi'] },
    { title: 'Motion Profil Sekolah', tagline: 'Video motion graphic profil SMK', tech: ['After Effects', 'Premiere Pro', 'Illustrator'] },
    { title: 'Maskot Skomda', tagline: 'Karakter maskot dan panduan penggunaannya', tech: ['Procreate', 'Illustrator', 'Branding'] },
    { title: 'Redesign Aplikasi Presensi', tagline: 'Studi UX aplikasi presensi siswa', tech: ['Figma', 'User Research', 'Prototyping'] }
  ],
  'Digital Marketing': [
    { title: 'Marketify', tagline: 'Dasbor analitik penjualan UMKM', tech: ['Google Analytics', 'Looker Studio', 'Excel'] },
    { title: 'Kampanye PPDB Digital', tagline: 'Strategi konten penerimaan siswa baru', tech: ['Instagram Ads', 'Canva', 'Meta Business'] },
    { title: 'SEO Website UMKM', tagline: 'Optimasi pencarian toko kue lokal', tech: ['SEO', 'Google Search Console', 'WordPress'] },
    { title: 'TikTok Jajanan Sidoarjo', tagline: 'Konten promosi kuliner lokal', tech: ['TikTok', 'CapCut', 'Copywriting'] },
    { title: 'Email Marketing Alumni', tagline: 'Newsletter kegiatan untuk alumni', tech: ['Mailchimp', 'Copywriting', 'A/B Testing'] },
    { title: 'Riset Pasar Seragam', tagline: 'Survei kebutuhan koperasi sekolah', tech: ['Google Forms', 'Excel', 'Looker Studio'] }
  ]
};
const FIXED_PROJECT_IDS: Record<string, string> = {
  'CogniGuard: AI-Assisted CBT Proctoring': 'proj_proctoring_exam_ai',
  Quri: 'proj_quri',
  'Smart Home Controller': 'proj_smart_home'
};
const FEEDBACK = [
  'Solusi relevan dengan kebutuhan sekolah, dokumentasi rapi.',
  'Eksekusi teknis kuat. Tingkatkan pengujian dan penanganan error.',
  'Ide inovatif, presentasi jelas. Pembagian peran tim bisa lebih seimbang.',
  'Sudah memenuhi standar DTP. Lengkapi README dan panduan instalasi.'
];
const REVISION_NOTES = [
  'Lengkapi dokumentasi dan video demo.',
  'Fitur utama belum berjalan di demo. Perbaiki lalu kirim ulang.',
  'Jelaskan pembagian peran tiap anggota tim.',
  'Tambahkan tautan repositori dan tangkapan layar hasil.'
];
const predicate = (s: number): 'A' | 'B+' | 'B' | 'C' => (s >= 90 ? 'A' : s >= 82 ? 'B+' : s >= 75 ? 'B' : 'C');
const academicYear = (iso: string) => {
  const d = new Date(iso);
  const y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1;
  return `${y}/${y + 1} ${d.getMonth() >= 6 ? 'Ganjil' : 'Genap'}`;
};

// 50 karya: one per DTP student (45) plus a second one for the first student of 5 DTPs.
// Status mix: 30 terverifikasi, 12 menunggu nilai (5 of them > 7 hari), 8 perlu revisi.
const STATUSES: Project['status'][] = [
  ...Array(30).fill('approved'),
  ...Array(12).fill('in_review'),
  ...Array(8).fill('needs_revision')
];
const authors = DTP.flatMap((d) => studentUsers.filter((s) => s.specialization === d.field));
const authorSlots = [...authors, ...DTP.slice(0, 5).map((d) => authors.find((s) => s.specialization === d.field)!)];
for (let i = STATUSES.length - 1; i > 0; i--) {
  const j = int(0, i);
  [STATUSES[i], STATUSES[j]] = [STATUSES[j], STATUSES[i]];
}
// Each DTP takes its ideas in order, so the fixture projects land on fixed authors
// (CogniGuard: Rizky, Quri: Ahmad Fauzi, Smart Home: Anisa).
const usedIdeas = new Map<string, number>();
const slots = authorSlots.map((author) => {
  const field = author.specialization as ProjectCategory;
  const k = usedIdeas.get(field) ?? 0;
  usedIdeas.set(field, k + 1);
  const idea = IDEAS[field][k % IDEAS[field].length];
  return { author, field, idea, id: FIXED_PROJECT_IDS[idea.title] ?? `proj_${slug(idea.title).replace(/-/g, '_')}` };
});
// The rules tests need these statuses; swap so the overall status mix stays exact.
const pin = (id: string, want: Project['status']) => {
  const i = slots.findIndex((x) => x.id === id);
  if (STATUSES[i] === want) return;
  const j = STATUSES.findIndex((st, n) => st === want && !Object.values(FIXED_PROJECT_IDS).includes(slots[n].id));
  [STATUSES[i], STATUSES[j]] = [STATUSES[j], STATUSES[i]];
};
pin('proj_proctoring_exam_ai', 'in_review');
pin('proj_quri', 'in_review');
pin('proj_smart_home', 'approved');
let staleLeft = 5;

export const INITIAL_PROJECTS: Project[] = slots.map(({ author, field, idea, id }, i) => {
  const status = STATUSES[i];
  const createdDays = int(15, 330);
  const createdAt = ago(createdDays);
  const teacher = teacherFor(field);
  const mate = studentUsers.find((s) => s.specialization === field && s.uid !== author.uid && rnd() < 0.5);
  const team = [
    { id: author.uid, name: author.displayName, studentId: author.studentId || '', role: 'Ketua Tim', contribution: '' },
    ...(mate ? [{ id: mate.uid, name: mate.displayName, studentId: mate.studentId || '', role: 'Anggota Tim', contribution: '' }] : [])
  ];

  let updatedAt = createdAt;
  let assessment: Project['assessment'];
  let revisionNotes: string | undefined;
  if (status === 'approved') {
    const base = int(76, 95);
    const r: RubricCriteria = {
      planning: Math.min(100, base + int(-6, 5)),
      technicalExecution: Math.min(100, base + int(-6, 5)),
      innovation: Math.min(100, base + int(-6, 5)),
      presentationDocumentation: Math.min(100, base + int(-6, 5)),
      teamCollaboration: Math.min(100, base + int(-6, 5))
    };
    const finalScore = Math.round((r.planning * 20 + r.technicalExecution * 30 + r.innovation * 20 + r.presentationDocumentation * 15 + r.teamCollaboration * 15) / 10) / 10;
    const gradedAt = ago(Math.max(1, createdDays - int(2, 18)));
    updatedAt = gradedAt;
    assessment = {
      id: `asm_${id}`,
      projectId: id,
      mentorId: teacher.uid,
      mentorName: teacher.name,
      rubricScores: r,
      finalScore,
      gradePredicate: predicate(finalScore),
      competencyFeedback: FEEDBACK[int(0, FEEDBACK.length - 1)],
      status: 'published',
      gradedAt
    };
  } else if (status === 'in_review') {
    // Waiting since the (re)submission; the first five are older than a week.
    const waitDays = staleLeft-- > 0 ? int(9, 25) : int(0, 6);
    updatedAt = ago(Math.min(waitDays, createdDays));
  } else {
    revisionNotes = REVISION_NOTES[int(0, REVISION_NOTES.length - 1)];
    updatedAt = ago(Math.max(1, createdDays - int(3, 14)));
  }

  return {
    id,
    title: idea.title,
    slug: slug(idea.title),
    tagline: idea.tagline,
    description: `${idea.tagline}. Proyek PjBL DTP ${field} oleh ${team.map((m) => m.name).join(' dan ')}, dikerjakan dengan ${idea.tech.join(', ')}.`,
    major: author.major!,
    category: field,
    academicYear: academicYear(createdAt),
    classGrade: author.classGrade || '',
    thumbnailUrl: cover(field, idea.title),
    techStack: idea.tech,
    status,
    isFeatured: false,
    isHeroShowcase: false,
    authorId: author.uid,
    authorName: author.displayName,
    authorStudentId: author.studentId,
    teamMembers: team,
    mentorId: teacher.uid,
    mentorName: teacher.name,
    revisionNotes,
    verifiedAt: assessment?.gradedAt,
    verificationBadgeNumber: assessment ? `SKADA-PjBL-${dtpOf(field).code}-${String(i + 1).padStart(3, '0')}` : undefined,
    assessment,
    createdAt,
    updatedAt
  };
});
// Karya Pilihan: the three highest-scoring verified projects.
[...INITIAL_PROJECTS]
  .filter((p) => p.assessment)
  .sort((a, b) => b.assessment!.finalScore - a.assessment!.finalScore)
  .slice(0, 3)
  .forEach((p) => (p.isFeatured = true));

// ---------- Prestasi ----------
// 25 prestasi: 18 tervalidasi, 5 menunggu (2 of them > 7 hari), 2 perlu revisi.
type SeedAchievement = {
  id: string;
  title: string;
  organizer: string;
  level: string;
  category: string;
  badge: string;
  year: string;
  status: 'approved' | 'in_review' | 'needs_revision';
  authorId: string;
  authorName: string;
  authorClass: string;
  verifiedBy?: string;
  revisionNotes?: string;
  description: string;
  createdAt: string;
};
const COMPETITIONS: [string, string, string, string][] = [
  // title, organizer, level, category
  ['LKS SMK Web Technologies', 'Dinas Pendidikan Kab. Sidoarjo', 'Kabupaten/Kota', 'Software Developer'],
  ['LKS SMK Cyber Security', 'Dinas Pendidikan Provinsi Jawa Timur', 'Provinsi', 'Cyber Security'],
  ['LKS SMK IT Network Systems Administration', 'Dinas Pendidikan Provinsi Jawa Timur', 'Provinsi', 'System Administrator'],
  ['LKS SMK Graphic Design Technology', 'Dinas Pendidikan Kab. Sidoarjo', 'Kabupaten/Kota', 'Visual Communication Designer'],
  ['Olimpiade Jaringan MikroTik', 'MikroTik Indonesia', 'Nasional', 'Network Infrastructure'],
  ['Hackathon Pelajar Jatim', 'Diskominfo Jawa Timur', 'Provinsi', 'Software Developer'],
  ['Kompetisi IoT Smart City', 'Universitas Brawijaya', 'Nasional', 'Internet of Things'],
  ['Lomba Poster Digital Hari Guru', 'PGRI Kab. Sidoarjo', 'Kabupaten/Kota', 'Visual Communication Designer'],
  ['Business Plan Digital Pelajar', 'Bank Indonesia Jawa Timur', 'Provinsi', 'Digital Marketing'],
  ['CTF Pelajar Nasional', 'BSSN', 'Nasional', 'Cyber Security'],
  ['AI Innovation Challenge', 'Komunitas AI Indonesia', 'Nasional', 'Artificial Intelligence'],
  ['Google Cloud Skills Boost Arcade', 'Google Cloud', 'Internasional', 'Cloud Engineer'],
  ['World Robot Olympiad Regional', 'WRO Indonesia', 'Provinsi', 'Internet of Things'],
  ['Asia Pacific ICT Alliance Student Award', 'APICTA', 'Internasional', 'Software Developer'],
  ['Lomba Konten Kreatif UMKM', 'Diskop UKM Sidoarjo', 'Kabupaten/Kota', 'Digital Marketing'],
  ['Kompetisi Desain UI/UX', 'Universitas Airlangga', 'Provinsi', 'Visual Communication Designer'],
  ['Olimpiade Data Science', 'Institut Teknologi Sepuluh Nopember', 'Nasional', 'Artificial Intelligence'],
  ['Cloud Hero Challenge', 'Alibaba Cloud Academy', 'Internasional', 'Cloud Engineer'],
  ['Lomba Instalasi Fiber Optik', 'Telkom Indonesia Regional 5', 'Provinsi', 'Network Infrastructure'],
  ['LKS SMK Cloud Computing', 'Dinas Pendidikan Kab. Sidoarjo', 'Kabupaten/Kota', 'Cloud Engineer'],
  ['Lomba Video Promosi Sekolah', 'Dinas Pendidikan Kab. Sidoarjo', 'Kabupaten/Kota', 'Digital Marketing'],
  ['Kompetisi Sysadmin Linux', 'Universitas Negeri Surabaya', 'Kabupaten/Kota', 'System Administrator'],
  ['Lomba Inovasi Teknologi Pelajar', 'Pemkab Sidoarjo', 'Kabupaten/Kota', 'Internet of Things'],
  ['Hackathon Edukasi Nasional', 'Kemendikbudristek', 'Nasional', 'Software Developer']
];
const BADGES = ['Juara 1', 'Juara 2', 'Juara 3', 'Harapan 1', 'Finalis'];
const KESISWAAN_NAME = teacherFor(KESISWAAN).name;
const ACH_STATUSES: SeedAchievement['status'][] = [...Array(18).fill('approved'), ...Array(5).fill('in_review'), 'needs_revision'];
let achStale = 2;

export const INITIAL_ACHIEVEMENTS: SeedAchievement[] = [
  ...COMPETITIONS.map(([title, organizer, level, category], i): SeedAchievement => {
    const pool = studentUsers.filter((s) => s.specialization === category);
    const author = pool[i % pool.length];
    const status = ACH_STATUSES[i];
    const badge = BADGES[int(0, BADGES.length - 1)];
    const createdDays = status === 'in_review' ? (achStale-- > 0 ? int(9, 20) : int(0, 6)) : int(20, 900);
    const createdAt = ago(createdDays);
    return {
      id: `ach_${slug(title).replace(/-/g, '_')}`,
      title: `${badge} ${title}`,
      organizer,
      level,
      category,
      badge: badge.toUpperCase(),
      year: String(new Date(createdAt).getFullYear()),
      status,
      authorId: author.uid,
      authorName: author.displayName,
      authorClass: author.classGrade || '',
      verifiedBy: status === 'approved' ? KESISWAAN_NAME : undefined,
      description: `${badge} pada ${title} yang diselenggarakan ${organizer}.`,
      createdAt
    };
  }),
  {
    id: 'ach_sample_osis',
    title: 'Ketua Divisi Teknologi OSIS',
    organizer: 'OSIS SMK Telkom Sidoarjo',
    level: 'Kabupaten/Kota',
    category: 'Artificial Intelligence',
    badge: 'PENGURUS',
    year: String(new Date(NOW).getFullYear()),
    status: 'needs_revision',
    authorId: 'siswa_muhammad_rizky',
    authorName: 'M. Rizky Syahputra',
    authorClass: studentUsers[0].classGrade || '',
    revisionNotes: 'Lampirkan SK kepengurusan.',
    description: 'Pengurus OSIS bidang teknologi periode berjalan.',
    createdAt: ago(12)
  }
];

// Completed skill-mapping questionnaires for a few sample students. Scores come from the real scoring code.
const sampleSkillProfile = (
  uid: string,
  likes: Record<string, number>, // interest item id -> 1-5 (others default 3)
  ability: Partial<Record<string, number>>, // axis -> 1-5 for its three items (default 3)
  scenarioWeight: 67 | 100, // option weight picked for every scenario
  regions: string[],
  careerTarget: string
): SkillProfile => {
  const answers: Answers = {};
  for (const i of INTEREST_ITEMS) answers[i.id] = likes[i.id] ?? 3;
  for (const i of ABILITY_ITEMS) answers[i.id] = ability[i.axis] ?? 3;
  for (const s of SCENARIO_ITEMS) answers[s.id] = s.options.findIndex((o) => o.weight === scenarioWeight);
  Object.assign(answers, { regions, placeTypes: ['Startup', 'Perusahaan besar'], careerTarget, learnGoal: 'Ingin belajar alur kerja tim profesional.' });
  const scores = computeScores(answers);
  const at = ago(20);
  return {
    uid, questionnaireVersion: QUESTIONNAIRE_VERSION, consentAt: at, status: 'completed', answers, scores,
    dtpFit: computeDtpFit(answers, scores), regions, placeTypes: answers.placeTypes as string[], careerTarget,
    learnGoal: answers.learnGoal as string, completedAt: at, updatedAt: at, history: []
  };
};

export const INITIAL_SKILL_PROFILES: SkillProfile[] = [
  sampleSkillProfile('siswa_muhammad_rizky', { i4: 5, i5: 5, i11: 4, i1: 2 }, { technical: 4, problemSolving: 5, learning: 5, communication: 3, planning: 3 }, 100, ['Surabaya', 'Sidoarjo', 'Jakarta'], 'AI Engineer'),
  sampleSkillProfile('siswa_ahmad_fauzi', { i5: 5, i2: 4, i12: 4 }, { technical: 4, problemSolving: 4, teamwork: 5, planning: 4 }, 67, ['Sidoarjo', 'Surabaya', 'Malang'], 'Frontend Developer'),
  sampleSkillProfile('siswa_anisa_rahma', { i9: 5, i8: 4 }, { technical: 4, teamwork: 4, planning: 4 }, 67, ['Sidoarjo', 'Pasuruan', 'Surabaya'], 'IoT Engineer'),
  sampleSkillProfile('siswa_putri_maharani', { i6: 5, i12: 5, i8: 4 }, { technical: 4, planning: 5, learning: 4 }, 67, ['Jakarta', 'Surabaya', 'Bandung'], 'Cloud Engineer')
];

// Sample project plan from Kiki so the demo works without a Gemini key. Hand-written from Rizky's seed scores.
const rizkySkill = INITIAL_SKILL_PROFILES[0];
export const INITIAL_AGENT_PROPOSALS: AgentProposal[] = [
  {
    id: 'ap_sample_rizky_plan',
    uid: rizkySkill.uid,
    kind: 'projectPlan',
    status: 'active',
    createdAt: rizkySkill.completedAt!,
    progress: { 'riset-0': true },
    steps: [
      { tool: 'getSkillProfile', summary: 'Membaca peta kompetensi' },
      { tool: 'getMyProjects', summary: 'Membaca karya dan nilai rubrik' },
      { tool: 'getDtpTrack', summary: 'Mempelajari program DTP AI' },
      { tool: 'proposeProjectPlan', summary: 'Menyusun rencana proyek' }
    ],
    payload: {
      title: 'Sortir Sampah AI Kantin',
      problem: 'Sampah organik dan plastik di kantin sekolah masih tercampur, jadi sulit didaur ulang.',
      summary: `Proyek ini melatih kreativitas (${rizkySkill.scores!.creativity}), ruang tumbuh terbesarmu, lewat model AI yang dekat dengan target kariermu.`,
      careerTarget: 'AI Engineer',
      hoursPerWeek: 4,
      stack: ['Python', 'YOLO', 'Google Colab'],
      skillsTrained: ['creativity', 'technical'],
      milestones: [
        { key: 'riset', title: 'Pahami masalahnya', goal: 'Tahu jenis sampah apa yang paling sering tercampur', tasks: [{ text: 'Amati tempat sampah kantin 2 hari dan catat isinya', hours: 1.5 }, { text: 'Wawancarai 2 petugas kebersihan', hours: 1 }, { text: 'Baca 1 contoh proyek deteksi sampah dengan AI', hours: 1.5 }] },
        { key: 'rancang', title: 'Rancang solusinya', goal: 'Punya rancangan alur kamera, model, dan tampilan', tasks: [{ text: 'Kumpulkan 150 foto sampah dari 3 kategori', hours: 2 }, { text: 'Gambar alur: kamera, model, layar petunjuk', hours: 1 }, { text: 'Minta masukan guru DTP AI', hours: 0.5 }] },
        { key: 'bangun', title: 'Bangun prototipe', goal: 'Model bisa membedakan 3 jenis sampah', tasks: [{ text: 'Latih model YOLO di Google Colab', hours: 2 }, { text: 'Uji ke 20 foto baru dan catat akurasinya', hours: 1 }, { text: 'Perbaiki 1 kategori yang paling sering salah', hours: 1 }] },
        { key: 'pamerkan', title: 'Pamerkan hasilnya', goal: 'Proyek terdokumentasi dan diunggah sebagai karya', tasks: [{ text: 'Rekam demo 1 menit', hours: 1 }, { text: 'Tulis latar belakang, proses, dan hasil uji', hours: 1.5 }, { text: 'Unggah ke Showcase untuk dinilai guru', hours: 0.5 }] }
      ],
      reasons: [
        `Kreativitas & inovasi skornya ${rizkySkill.scores!.creativity}, termasuk yang terendah dari 7 kompetensimu.`,
        'Target kariermu AI Engineer, jadi proyeknya memakai data dan model AI.',
        `Kemauan belajarmu tinggi (${rizkySkill.scores!.learning}), jadi proyek bertahap 4 milestone realistis untukmu.`
      ]
    }
  }
];

// ---------- PKL (Hubin) ----------
export const INITIAL_PKL_WAVES: PklWave[] = [
  { id: 'wave_a8_tjat', batch: 'Angkatan 8', major: 'TJAT', startDate: '2027-01-04', endDate: '2027-05-28', active: true, createdAt: fixedAgo(40) },
  { id: 'wave_a7_sija', batch: 'Angkatan 7', major: 'SIJA', startDate: '2026-07-06', endDate: '2027-03-26', active: true, createdAt: fixedAgo(200) }
];

export const INITIAL_PKL_PLACES: PklPlace[] = [
  { id: 'place_telkom_sda', name: 'PT Telkom Indonesia Witel Sidoarjo', city: 'Sidoarjo', type: 'Perusahaan besar', dtp: ['NI', 'SA', 'CE'] },
  { id: 'place_telkomsel_sby', name: 'Telkomsel Regional Jawa Timur', city: 'Surabaya', type: 'Perusahaan besar', dtp: ['NI', 'CS', 'DM'] },
  { id: 'place_diskominfo_sda', name: 'Diskominfo Kabupaten Sidoarjo', city: 'Sidoarjo', type: 'Instansi', dtp: ['SA', 'NI', 'VCD'] },
  { id: 'place_icon_gresik', name: 'PLN Icon Plus SBU Jawa Timur', city: 'Gresik', type: 'Perusahaan besar', dtp: ['NI', 'IoT', 'CS'] },
  { id: 'place_kodein_mlg', name: 'Kodein Studio', city: 'Malang', type: 'Startup', dtp: ['SD', 'AI'] },
  { id: 'place_awan_sby', name: 'Awan Digital Solusi', city: 'Surabaya', type: 'Startup', dtp: ['CE', 'SD', 'AI'] },
  { id: 'place_netmedia_pas', name: 'Netmedia Pasuruan', city: 'Pasuruan', type: 'UMKM', dtp: ['IoT', 'NI'] },
  { id: 'place_kreasi_bali', name: 'Kreasi Nusantara Agency', city: 'Bali', type: 'Startup', dtp: ['VCD', 'DM'] }
].map((p): PklPlace => ({ ...p, createdAt: fixedAgo(120) }));

// TJAT Angkatan 8 covers every status; Anisa (a login persona) is placed. SIJA Angkatan 7 is mid-PKL.
const tjat8 = INITIAL_USERS.filter((u) => u.role === 'siswa' && u.batch === 'Angkatan 8' && u.major === 'TJAT')
  .sort((a, b) => (a.uid === 'siswa_anisa_rahma' ? -1 : b.uid === 'siswa_anisa_rahma' ? 1 : 0));
const TJAT_PLAN: Partial<PklPlacement>[] = [
  { path: 'sekolah', placeId: 'place_telkom_sda', schoolMentor: 'Tri Aji, S.T.', companyMentor: { name: 'Dimas Arya', phone: '081234560101' }, notes: 'Sudah wawancara 2 Des.' },
  { path: 'mandiri', placeId: 'place_netmedia_pas', schoolMentor: 'Yusuf Hakim, S.Kom.', companyMentor: { name: 'Hendra Wijaya', phone: '081234560102' } },
  { path: 'sekolah', placeId: 'place_icon_gresik', schoolMentor: 'Tri Aji, S.T.', startDate: '2027-01-11' },
  { path: 'sekolah', placeId: 'place_diskominfo_sda', schoolMentor: 'Drs. Supriyadi, M.T.' },
  { path: 'mandiri', notes: 'Masih menunggu balasan dua perusahaan.' },
  { path: 'sekolah' }
];
const SIJA_PLAN: Partial<PklPlacement>[] = [
  { path: 'sekolah', placeId: 'place_telkomsel_sby', schoolMentor: 'Bambang Sutrisno, S.T., M.Kom', companyMentor: { name: 'Rani Kusuma', phone: '081234560201' } },
  { path: 'sekolah', placeId: 'place_awan_sby', schoolMentor: 'Rina Anggraeni, S.Kom., M.T.' },
  { path: 'mandiri', placeId: 'place_kodein_mlg', schoolMentor: 'Hadi Prayitno, S.T.', endDate: '2026-11-27', notes: 'Selesai lebih awal sesuai kontrak perusahaan.' },
  { path: 'sekolah', placeId: 'place_telkom_sda', schoolMentor: 'Dr. Aris Sudarsono, M.Cs.' },
  { path: 'mandiri', placeId: 'place_kreasi_bali', schoolMentor: 'Dewi Lestari, S.Ds.' },
  { path: 'sekolah', placeId: 'place_awan_sby', schoolMentor: 'Indra Permana, S.E.' }
];
const plan = (users: UserProfile[], waveId: string, rows: Partial<PklPlacement>[]): PklPlacement[] =>
  rows.slice(0, users.length).map((r, i) => ({ uid: users[i].uid, waveId, ...r, updatedAt: fixedAgo(10 - i), updatedBy: hubinUser.uid }));
export const INITIAL_PKL_PLACEMENTS: PklPlacement[] = [...plan(tjat8, 'wave_a8_tjat', TJAT_PLAN), ...plan(seniorUsers, 'wave_a7_sija', SIJA_PLAN)];
