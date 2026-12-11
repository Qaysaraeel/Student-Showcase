// Draft item bank — reviewed by the user before release.
// Student Skill Mapping questionnaire: content, weights and DTP axis profiles.
// Bump QUESTIONNAIRE_VERSION when items or weights change; stored profiles keep the version they were scored with.
import type { SkillAxis } from '../types';

export const QUESTIONNAIRE_VERSION = 1;

export const AXES: { key: SkillAxis; label: string }[] = [
  { key: 'technical', label: 'Teknis bidang' },
  { key: 'problemSolving', label: 'Pemecahan masalah' },
  { key: 'creativity', label: 'Kreativitas & inovasi' },
  { key: 'communication', label: 'Komunikasi & dokumentasi' },
  { key: 'teamwork', label: 'Kerja tim' },
  { key: 'planning', label: 'Perencanaan & disiplin diri' },
  { key: 'learning', label: 'Kemauan belajar' }
];

export const DTP_CODES = ['VCD', 'DM', 'AI', 'SD', 'CE', 'CS', 'SA', 'IoT', 'NI'] as const;

// Section 1: interest. Each item counts toward the DTPs listed. `short` feeds the recommendation reason.
export const INTEREST_ITEMS: { id: string; text: string; short: string; dtp: string[] }[] = [
  { id: 'i1', text: 'Saya senang membuat poster, ilustrasi, atau desain visual.', short: 'desain visual', dtp: ['VCD'] },
  { id: 'i2', text: 'Saya senang merancang tampilan aplikasi atau website agar enak dipakai.', short: 'merancang tampilan', dtp: ['VCD', 'SD'] },
  { id: 'i3', text: 'Saya senang membuat konten dan memikirkan cara menarik perhatian orang di media sosial.', short: 'membuat konten', dtp: ['DM'] },
  { id: 'i4', text: 'Saya penasaran dengan data dan bagaimana komputer bisa "belajar" dari data.', short: 'data dan AI', dtp: ['AI'] },
  { id: 'i5', text: 'Saya senang menulis kode untuk membuat aplikasi yang berjalan.', short: 'membuat aplikasi', dtp: ['SD', 'AI'] },
  { id: 'i6', text: 'Saya tertarik mengelola server dan layanan yang berjalan di cloud.', short: 'server dan cloud', dtp: ['CE', 'SA'] },
  { id: 'i7', text: 'Saya penasaran bagaimana sistem diretas dan bagaimana cara melindunginya.', short: 'keamanan sistem', dtp: ['CS'] },
  { id: 'i8', text: 'Saya senang mengatur komputer, sistem operasi, dan akun pengguna agar berjalan lancar.', short: 'mengelola sistem', dtp: ['SA'] },
  { id: 'i9', text: 'Saya senang merakit perangkat elektronik atau sensor lalu memprogramnya.', short: 'perangkat dan sensor', dtp: ['IoT'] },
  { id: 'i10', text: 'Saya senang memasang kabel, router, dan mengatur jaringan internet.', short: 'jaringan komputer', dtp: ['NI', 'CS'] },
  { id: 'i11', text: 'Saya senang menganalisis angka penjualan atau performa iklan.', short: 'analisis pemasaran', dtp: ['DM', 'AI'] },
  { id: 'i12', text: 'Saya senang mengotomatiskan pekerjaan berulang dengan skrip.', short: 'otomasi', dtp: ['CE', 'SA', 'IoT'] }
];

// Section 2: behavioural statements, 3 per axis, 1-5 agreement.
export const ABILITY_ITEMS: { id: string; axis: SkillAxis; text: string }[] = [
  { id: 'a_tech1', axis: 'technical', text: 'Saya bisa menyelesaikan tugas praktik di bidang DTP saya tanpa banyak bantuan.' },
  { id: 'a_tech2', axis: 'technical', text: 'Saya terbiasa memakai alat atau software utama di bidang saya.' },
  { id: 'a_tech3', axis: 'technical', text: 'Saya bisa menjelaskan cara kerja hasil karya saya secara teknis.' },
  { id: 'a_prob1', axis: 'problemSolving', text: 'Saat menemui error atau kendala, saya mencari penyebabnya langkah demi langkah.' },
  { id: 'a_prob2', axis: 'problemSolving', text: 'Saya mencoba beberapa cara sebelum meminta bantuan.' },
  { id: 'a_prob3', axis: 'problemSolving', text: 'Saya bisa memecah masalah besar menjadi bagian kecil yang lebih mudah diselesaikan.' },
  { id: 'a_crea1', axis: 'creativity', text: 'Saya sering punya ide berbeda dari teman-teman untuk menyelesaikan tugas.' },
  { id: 'a_crea2', axis: 'creativity', text: 'Saya suka menambahkan fitur atau sentuhan yang tidak diminta tapi membuat hasil lebih baik.' },
  { id: 'a_crea3', axis: 'creativity', text: 'Saya terinspirasi dari hal di sekitar saya untuk membuat sesuatu yang baru.' },
  { id: 'a_comm1', axis: 'communication', text: 'Saya bisa mempresentasikan karya saya dengan jelas di depan orang lain.' },
  { id: 'a_comm2', axis: 'communication', text: 'Saya terbiasa menulis dokumentasi atau penjelasan untuk karya saya.' },
  { id: 'a_comm3', axis: 'communication', text: 'Saya bisa menjelaskan hal teknis dengan bahasa yang mudah dipahami orang awam.' },
  { id: 'a_team1', axis: 'teamwork', text: 'Saya menyelesaikan bagian saya tepat waktu saat bekerja dalam tim.' },
  { id: 'a_team2', axis: 'teamwork', text: 'Saya mendengarkan pendapat anggota tim walau berbeda dengan pendapat saya.' },
  { id: 'a_team3', axis: 'teamwork', text: 'Saya membantu anggota tim yang kesulitan tanpa diminta.' },
  { id: 'a_plan1', axis: 'planning', text: 'Saya biasa memecah tugas besar jadi langkah kecil dan membuat jadwal.' },
  { id: 'a_plan2', axis: 'planning', text: 'Saya jarang mengerjakan tugas mendekati tenggat waktu.' },
  { id: 'a_plan3', axis: 'planning', text: 'Saya mencatat target dan memeriksa kemajuan saya secara rutin.' },
  { id: 'a_lear1', axis: 'learning', text: 'Saya belajar hal baru di bidang saya di luar jam sekolah.' },
  { id: 'a_lear2', axis: 'learning', text: 'Saya memperbaiki karya saya setelah menerima kritik atau masukan.' },
  { id: 'a_lear3', axis: 'learning', text: 'Saya tidak ragu mencoba teknologi atau alat yang belum pernah saya pakai.' }
];

export const SCALE_AGREE = ['Sangat tidak setuju', 'Tidak setuju', 'Netral', 'Setuju', 'Sangat setuju'];
export const SCALE_LIKE = ['Sangat tidak suka', 'Tidak suka', 'Biasa saja', 'Suka', 'Sangat suka'];

// Section 3: one scenario per axis; option weights are a permutation of 0/33/67/100.
export const SCENARIO_ITEMS: { id: string; axis: SkillAxis; text: string; options: { text: string; weight: 0 | 33 | 67 | 100 }[] }[] = [
  {
    id: 's_tech', axis: 'technical', text: 'Guru memintamu memakai alat baru di bidangmu untuk proyek minggu depan. Apa yang kamu lakukan?',
    options: [
      { text: 'Menunggu teman yang sudah bisa lalu menyalin caranya.', weight: 0 },
      { text: 'Langsung mencoba di proyek dan belajar dari dokumentasi resmi sambil jalan.', weight: 100 },
      { text: 'Menonton satu video tutorial lalu mencoba seadanya.', weight: 33 },
      { text: 'Membuat proyek latihan kecil dulu sebelum memakainya di proyek asli.', weight: 67 }
    ]
  },
  {
    id: 's_prob', axis: 'problemSolving', text: 'Program atau karyamu tiba-tiba tidak berjalan sehari sebelum dikumpulkan. Apa yang kamu lakukan?',
    options: [
      { text: 'Membaca pesan error, mencari penyebabnya, lalu menguji perbaikan satu per satu.', weight: 100 },
      { text: 'Mengulang dari awal tanpa mencari tahu penyebabnya.', weight: 0 },
      { text: 'Mengembalikan ke versi terakhir yang berjalan lalu membandingkan perubahannya.', weight: 67 },
      { text: 'Langsung bertanya ke teman tanpa mencoba dulu.', weight: 33 }
    ]
  },
  {
    id: 's_crea', axis: 'creativity', text: 'Tugas proyek kelas temanya sama dengan tahun lalu. Apa yang kamu lakukan?',
    options: [
      { text: 'Meniru proyek kakak kelas yang sudah dinilai bagus.', weight: 0 },
      { text: 'Mengambil proyek lama lalu menambah satu fitur kecil.', weight: 33 },
      { text: 'Mencari masalah nyata di sekitarmu lalu merancang solusi baru.', weight: 100 },
      { text: 'Menggabungkan dua ide yang sudah ada menjadi sesuatu yang berbeda.', weight: 67 }
    ]
  },
  {
    id: 's_comm', axis: 'communication', text: 'Kamu harus menjelaskan karyamu kepada calon tempat PKL yang bukan orang teknis. Apa yang kamu lakukan?',
    options: [
      { text: 'Menjelaskan detail teknis selengkapnya agar terlihat pintar.', weight: 33 },
      { text: 'Menyiapkan demo singkat dan menjelaskan manfaatnya dengan contoh sehari-hari.', weight: 100 },
      { text: 'Membiarkan mereka mencoba sendiri tanpa penjelasan.', weight: 0 },
      { text: 'Menyiapkan slide ringkas berisi masalah, solusi, dan hasil.', weight: 67 }
    ]
  },
  {
    id: 's_team', axis: 'teamwork', text: 'Anggota timmu tidak mengerjakan bagiannya H-2 tenggat. Apa yang kamu lakukan?',
    options: [
      { text: 'Mengerjakan bagiannya sendiri diam-diam tanpa bicara.', weight: 33 },
      { text: 'Melaporkan ke guru agar dia mendapat nilai jelek.', weight: 0 },
      { text: 'Menghubunginya, menanyakan kendalanya, lalu membagi ulang tugas bersama tim.', weight: 100 },
      { text: 'Mengingatkannya di grup dan menawarkan bantuan jika perlu.', weight: 67 }
    ]
  },
  {
    id: 's_plan', axis: 'planning', text: 'Kamu punya 3 tugas besar dengan tenggat dalam dua minggu. Apa yang kamu lakukan?',
    options: [
      { text: 'Membuat daftar tugas, memperkirakan waktunya, lalu menjadwalkan per hari.', weight: 100 },
      { text: 'Mengerjakan yang paling mudah dulu, sisanya nanti.', weight: 33 },
      { text: 'Mengerjakan saat ada mood saja.', weight: 0 },
      { text: 'Mengurutkan berdasarkan tenggat paling dekat lalu mengerjakan satu per satu.', weight: 67 }
    ]
  },
  {
    id: 's_lear', axis: 'learning', text: 'Gurumu memberi nilai rendah dan banyak catatan pada karyamu. Apa yang kamu lakukan?',
    options: [
      { text: 'Merasa kecewa dan tidak membaca catatannya.', weight: 0 },
      { text: 'Membaca catatannya, memperbaiki karya, lalu meminta masukan lagi.', weight: 100 },
      { text: 'Membaca catatannya dan mengingatnya untuk proyek berikutnya.', weight: 67 },
      { text: 'Memperbaiki bagian yang mudah saja.', weight: 33 }
    ]
  }
];

// Competence profile per DTP: axis weights, each summing to 1.
export const DTP_PROFILES: Record<string, Partial<Record<SkillAxis, number>>> = {
  VCD: { creativity: 0.35, communication: 0.3, technical: 0.15, planning: 0.1, learning: 0.1 },
  DM: { communication: 0.35, creativity: 0.3, planning: 0.15, teamwork: 0.1, learning: 0.1 },
  AI: { problemSolving: 0.35, learning: 0.3, technical: 0.2, creativity: 0.15 },
  SD: { problemSolving: 0.3, learning: 0.25, technical: 0.25, teamwork: 0.1, creativity: 0.1 },
  CE: { technical: 0.35, planning: 0.3, problemSolving: 0.2, learning: 0.15 },
  CS: { technical: 0.35, planning: 0.25, problemSolving: 0.25, learning: 0.15 },
  SA: { technical: 0.35, planning: 0.35, problemSolving: 0.15, teamwork: 0.15 },
  IoT: { technical: 0.35, problemSolving: 0.35, creativity: 0.15, learning: 0.15 },
  NI: { technical: 0.4, planning: 0.3, problemSolving: 0.15, teamwork: 0.15 }
};

export const PKL_REGIONS = ['Sidoarjo', 'Surabaya', 'Gresik', 'Mojokerto', 'Pasuruan', 'Malang', 'Jakarta', 'Bandung', 'Bali', 'Lainnya'];
export const PLACE_TYPES = ['Startup', 'Perusahaan besar', 'Instansi', 'UMKM'];
