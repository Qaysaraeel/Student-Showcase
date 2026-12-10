import React, { useState, useRef, useEffect } from 'react';
import { PrestasiCard } from './PrestasiCard';
import { SHOW_SEED } from '../data/mockSeed';
import { 
  ArrowUpRight, 
  ChevronLeft, 
  ChevronRight, 
  Trophy, 
  Sparkles, 
  Calendar, 
  Award, 
  X, 
  Search,
  ExternalLink,
  BarChart3,
  Medal,
  Globe,
  MapPin,
  Building2,
  Flag,
  TrendingUp,
  CheckCircle2
} from 'lucide-react';
import { PrestasiDetailPage } from './PrestasiDetailPage';
import { SubmitPrestasiModal } from './SubmitPrestasiModal';
import { UserProfile, TeamMember } from '../types';
import { NavPageTab } from './Navbar';
import { PixelEdge } from './PixelEdge';

type RankKey = 'j1' | 'j2' | 'j3' | 'other';
// Medal hues checked with the dataviz palette validator (light surface); "other" is the neutral remainder.
const RANKS: { key: RankKey; label: string; color: string }[] = [
  { key: 'j1', label: 'Juara 1', color: '#D19A00' },
  { key: 'j2', label: 'Juara 2', color: '#4A7AC2' },
  { key: 'j3', label: 'Juara 3', color: '#B4561F' },
  { key: 'other', label: 'Finalis & lainnya', color: '#D0D5DD' }
];

export interface PrestasiItem {
  id: string;
  badge: string; // e.g., 'UIUX', 'LKS NASIONAL', 'ROBOTIK', 'CYBER SECURITY'
  category: string;
  level: 'Kabupaten/Kota' | 'Provinsi' | 'Nasional' | 'Internasional';
  title: string;
  date: string;
  authorName: string;
  authorClass: string;
  authorId?: string;
  image: string;
  description: string;
  fullContent?: string;
  highlights?: string[];
  link?: string;
  galleryImages?: string[];
  tags?: string[];
  organizer?: string;
  mentor?: string;
  likesCount?: number;
  teamMembers?: TeamMember[];
  status?: 'approved' | 'in_review' | 'needs_revision';
  verifiedBy?: string;
  revisionNotes?: string;
}

export const PRESTASI_DATA: PrestasiItem[] = [
  {
    id: 'prestasi-cbpr-uiux',
    badge: 'UIUX',
    category: 'Desain Antarmuka & Gamifikasi',
    level: 'Provinsi',
    title: 'Festival CBPR: Saat Generasi Muda Makin Cinta Rupiah',
    date: '21 Agustus 2026',
    authorName: 'Bella Dhani',
    authorClass: 'XI SIJA 1',
    authorId: 'siswa_bella_dhani',
    image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop&q=80',
    description: 'Karya desain antarmuka aplikasi literasi keuangan siswa berbasis gamifikasi meraih penghargaan utama dalam Festival CBPR 2026 Bank Indonesia.',
    fullContent: 'Dalam ajang Festival Cinta Bangga Paham Rupiah (CBPR) 2026 yang diselenggarakan oleh Bank Indonesia, tim desainer muda SMK Telkom Sidoarjo menghadirkan inovasi prototype aplikasi edukasi keuangan interaktif berbasis gamifikasi UI/UX. Karya ini dinilai sangat intuitif dan berhasil mengedukasi generasi muda dalam merencanakan keuangan personal secara kreatif.',
    highlights: [
      'Juara 1 Kategori Best UI/UX Student Innovation 2026',
      'Penghargaan Khusus Kurasi Bank Indonesia',
      'Prototype Terpilih untuk Program Inkubasi Fintech'
    ],
    organizer: 'Bank Indonesia (Festival CBPR Wilayah Jatim)',
    mentor: 'Pak Dimas Wahyu, S.Kom',
    tags: ['#UIUXDesign', '#BankIndonesia', '#GamifikasiKeuangan', '#SMKTelkomSidoarjo', '#Juara1'],
    likesCount: 64,
    teamMembers: [
      {
        id: 'tm_prestasi_1',
        name: 'Bella Dhani',
        studentId: '541221012',
        role: 'SIJA',
        contribution: 'Angkatan 7',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      },
      {
        id: 'tm_prestasi_2',
        name: 'M. Rizky Syahputra',
        studentId: '541221045',
        role: 'SIJA',
        contribution: 'Angkatan 6',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      }
    ],
    galleryImages: [
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1000&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'prestasi-lks-webtech',
    badge: 'LKS NASIONAL',
    category: 'Rekayasa Perangkat Lunak',
    level: 'Nasional',
    title: 'Juara 1 LKS Nasional Web Technologies 2026',
    date: '15 September 2026',
    authorName: 'Ahmad Fauzi',
    authorClass: 'XII SIJA 2',
    authorId: 'siswa_ahmad_fauzi',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80',
    description: 'Siswa SMK Telkom sukses mengukir prestasi emas dalam Lomba Kompetensi Siswa (LKS) tingkat Nasional bidang Web Technologies dengan skor tertinggi.',
    fullContent: 'Siswa SMK Telkom Sidoarjo, Ahmad Fauzi, mendominasi kompetisi Lomba Kompetensi Siswa (LKS) SMK Tingkat Nasional 2026 pada bidang Web Technologies. Fauzi berhasil menyelesaikan tantangan pembuatan sistem arsitektur full-stack mikroservis dan integrasi API secara presisi dalam kurun waktu uji kompetensi maraton.',
    highlights: [
      'Medali Emas LKS SMK Tingkat Nasional 2026',
      'Skor Tertinggi Modul Full-Stack Architecture (98.5/100)',
      'Representatif Indonesia di AseanSkills & WorldSkills Asia'
    ],
    organizer: 'Kemendikbudristek & Balai Pengembangan Talenta Indonesia',
    mentor: 'Pak Eko Prasetyo, M.Kom',
    tags: ['#LKSNasional', '#WebTechnologies', '#EmasNasional', '#WorldSkills', '#FullStackDev'],
    likesCount: 92,
    teamMembers: [
      {
        id: 'tm_prestasi_3',
        name: 'Ahmad Fauzi',
        studentId: '541221004',
        role: 'SIJA',
        contribution: 'Angkatan 6',
        avatarUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150&auto=format&fit=crop&q=80'
      },
      {
        id: 'tm_prestasi_4',
        name: 'M. Rizky Syahputra',
        studentId: '541221045',
        role: 'SIJA',
        contribution: 'Angkatan 6',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      }
    ],
    galleryImages: [
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1000&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'prestasi-robotik-gold',
    badge: 'ROBOTIK',
    category: 'Computer Vision & Automation',
    level: 'Internasional',
    title: 'Medali Emas International Robotic Olympiad 2026',
    date: '10 Oktober 2026',
    authorName: 'Anisa Rahmawati & Tim',
    authorClass: 'XI TJAT 2',
    authorId: 'siswa_anisa_rahma',
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80',
    description: 'Tim Robotik SMK Telkom Sidoarjo menciptakan robot pemilah sampah otomatis berbasis AI Computer Vision dan menjuarai kejuaraan robotik internasional.',
    fullContent: 'Inovasi robotik ramah lingkungan karya siswa SMK Telkom Sidoarjo memukau dewan juri International Robotic Olympiad 2026. Robot ini memanfaatkan sensor LiDAR dan algoritma kamera AI YOLOv8 untuk menyortir limbah industri secara otomatis dengan akurasi 99.2%.',
    highlights: [
      'Gold Medalist Autonomous Industrial Robot Category',
      'Inovasi Ramah Lingkungan Berbasis Edge AI',
      'Paten Sistem Sorter Otomatis Usulan Industri'
    ],
    organizer: 'International Robot Olympiad Committee (IROC)',
    mentor: 'Bu Rina Wulandari, S.T.',
    tags: ['#RobotikInternasional', '#GoldMedal', '#ComputerVision', '#YOLOv8', '#EdgeAI'],
    likesCount: 118,
    teamMembers: [
      {
        id: 'tm_prestasi_5',
        name: 'Anisa Rahmawati',
        studentId: '542221088',
        role: 'TJAT',
        contribution: 'Angkatan 8',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
      },
      {
        id: 'tm_prestasi_6',
        name: 'M. Rizky Syahputra',
        studentId: '541221045',
        role: 'SIJA',
        contribution: 'Angkatan 6',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      }
    ],
    galleryImages: [
      'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1000&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'prestasi-ctf-cybersecurity',
    badge: 'CYBER SECURITY',
    category: 'Keamanan Siber & PenTesting',
    level: 'Nasional',
    title: 'Juara Utama Capture The Flag (CTF) Cyber Challenge 2026',
    date: '02 November 2026',
    authorName: 'Faathir Rayyan',
    authorClass: 'XII TJAT 1',
    authorId: 'siswa_faathir_rayyan',
    image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
    description: 'Berhasil menyelesaikan 15 tantangan jaringan dan keamanan siber dalam waktu tercepat pada kompetisi CTF Nasional.',
    fullContent: 'Faathir Rayyan membuktikan ketangguhan keahlian bidang Cyber Security SMK Telkom dengan menjuarai CTF Cyber Challenge. Dalam ajang ini, ia sukses membobol dan mengamankan vunerabilitas sistem jaringan kompleks, menganalisis eksploitasi web, serta menyelesaikan enkripsi kriptografi maraton.',
    highlights: [
      '1st Place National CTF Cyber Security Championship',
      'Rekor Waktu Tercepat Penetration Testing (45 Menit)',
      'Beasiswa Industri & Sertifikasi VCP Cyber'
    ],
    organizer: 'Badan Siber dan Sandi Negara (BSSN) & ID-CERT',
    mentor: 'Pak Danang Wijaya, S.Kom',
    tags: ['#CyberSecurity', '#CTFChampionship', '#PenTesting', '#EthicalHacking', '#BSSN'],
    likesCount: 84,
    teamMembers: [
      {
        id: 'tm_prestasi_7',
        name: 'Faathir Rayyan',
        studentId: '542221019',
        role: 'TJAT',
        contribution: 'Angkatan 6',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
      },
      {
        id: 'tm_prestasi_8',
        name: 'M. Rizky Syahputra',
        studentId: '541221045',
        role: 'SIJA',
        contribution: 'Angkatan 6',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      }
    ],
    galleryImages: [
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1000&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'prestasi-iot-disaster',
    badge: 'IOT & AI',
    category: 'Internet of Things & Smart City',
    level: 'Provinsi',
    title: 'Inovasi Sistem Deteksi Dini Bencana Berbasis Sensor IoT',
    date: '18 November 2026',
    authorName: 'Putri Maharani',
    authorClass: 'XI TJAT 1',
    authorId: 'siswa_putri_maharani',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
    description: 'Meraih Penghargaan Karya Inovasi Teknologi Tepat Guna dari Kementerian Komdigi untuk aplikasi pemantau banjir realtime.',
    fullContent: 'Sistem deteksi dini luapan air dan curah hujan berbasis mikrokontroler LoRaWAN & telemetri IoT karya Putri Maharani terpilih sebagai karya teknologi tepat guna terbaik. Sistem ini mampu mengirimkan notifikasi darurat realtime ke warga sekitar.',
    highlights: [
      'Best Green Technology Award 2026 tingkat Provinsi',
      'Uji Coba Implementasi Desa Cerdas Berbasis LoRaWAN',
      'Apresiasi Riset Terapan SMK Telkom Sidoarjo'
    ],
    organizer: 'Kementerian Komunikasi dan Digital (Komdigi) RI',
    mentor: 'Pak Agus Hermawan, M.T.',
    tags: ['#IoTTech', '#EarlyWarningSystem', '#LoRaWAN', '#SmartCity', '#Komdigi'],
    likesCount: 58,
    galleryImages: [
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1000&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'prestasi-lks-kabupaten',
    badge: 'LKS KABUPATEN',
    category: 'Desain Grafis & Multimedia',
    level: 'Kabupaten/Kota',
    title: 'Juara 1 LKS Kabupaten Sidoarjo Bidang Graphic Design',
    date: '12 Mei 2026',
    authorName: 'Nadya Poetri',
    authorClass: 'X TJAT 2',
    authorId: 'siswa_nadya_poetri',
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800&auto=format&fit=crop&q=80',
    description: 'Meraih skor tertinggi dalam perancangan identitas visual dan kemasan produk lokal pada LKS tingkat Kabupaten Sidoarjo.',
    fullContent: 'Nadya Poetri mewakili SMK Telkom Sidoarjo dalam ajang Lomba Kompetensi Siswa (LKS) tingkat Kabupaten Sidoarjo dan berhasil merebut gelar Juara 1 bidang Graphic Design Technology.',
    highlights: [
      'Juara 1 LKS Tingkat Kabupaten Sidoarjo 2026',
      'Perwakilan Resmi ke LKS Tingkat Provinsi Jawa Timur',
      'Penghargaan Desain Terbaik Kategori Packaging'
    ],
    organizer: 'Dinas Pendidikan Kabupaten Sidoarjo & MKKS SMK',
    mentor: 'Bu Maya Anggraini, S.Sn',
    tags: ['#LKSKabupaten', '#GraphicDesign', '#PackagingDesign', '#DKVTelkom', '#Juara1Sidoarjo'],
    likesCount: 51,
    galleryImages: [
      'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1000&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'prestasi-hackathon-fintech',
    badge: 'HACKATHON',
    category: 'Sistem Finansial & Microservices',
    level: 'Nasional',
    title: 'Juara 1 Indonesia Fintech Student Hackathon 2026',
    date: '05 Oktober 2026',
    authorName: 'M. Rizky Syahputra',
    authorClass: 'XII SIJA 1',
    authorId: 'siswa_muhammad_rizky',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
    description: 'Mengembangkan sistem open banking API aman dengan enkripsi AES-256 dan arsitektur microservices berbasis Go & Docker.',
    fullContent: 'M. Rizky Syahputra bersama tim rekayasa perangkat lunak SMK Telkom sukses mengungguli peserta mahasiswa dan pelajar dalam Hackathon Fintech Nasional 2026 berkat implementasi sistem transaksi terdistribusi yang tangguh.',
    highlights: [
      'Juara 1 Kategori Best API Architecture',
      'Hibah Pengembangan Produk & Akses Cloud Sandbox',
      'Pujian Khusus Dewan Juri Asosiasi Fintech Indonesia'
    ],
    organizer: 'Asosiasi FinTech Indonesia & OJK Digital Hub',
    mentor: 'Pak Bambang Sutrisno, S.T., M.Kom',
    tags: ['#HackathonFintech', '#Juara1', '#Microservices', '#Golang', '#FintechIndonesia'],
    likesCount: 77,
    galleryImages: [
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1000&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'prestasi-lks-software-business',
    badge: 'LKS PROVINSI',
    category: 'Rekayasa Perangkat Lunak',
    level: 'Provinsi',
    title: 'Medali Emas LKS Wilayah Jatim Bidang IT Software Solution',
    date: '28 Juli 2026',
    authorName: 'Fajar Nugroho',
    authorClass: 'XII SIJA 1',
    authorId: 'siswa_fajar_nugroho',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&auto=format&fit=crop&q=80',
    description: 'Meraih skor sempurna dalam pembuatan sistem Enterprise ERP dan integrasi supply chain real-time.',
    fullContent: 'Fajar Nugroho mencatatkan gelar Juara 1 tingkat Provinsi Jawa Timur pada bidang IT Software Solution for Business. Sistem yang dikembangkan memiliki otomatisasi pelaporan keuangan, database indexing cepat, dan audit trail compliance.',
    highlights: [
      'Medali Emas LKS SMK Wilayah Kerja Jatim 2026',
      'Skor Nilai Sempurna Modul Database Optimisation',
      'Maju sebagai Delegasi Finalis Tingkat Nasional'
    ],
    organizer: 'Dinas Pendidikan Provinsi Jawa Timur',
    mentor: 'Pak Eko Prasetyo, M.Kom',
    tags: ['#LKSJatim', '#SoftwareSolution', '#GoldMedal', '#ERP', '#EnterpriseSoftware'],
    likesCount: 68,
    galleryImages: [
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1000&auto=format&fit=crop&q=80'
    ]
  }
];

export interface LevelStat {
  level: 'Kabupaten/Kota' | 'Provinsi' | 'Nasional' | 'Internasional';
  count: number;
  percentage: number;
  emas: number;
  perak: number;
  perunggu: number;
  desc: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const PRESTASI_STATS: LevelStat[] = [
  {
    level: 'Kabupaten/Kota',
    count: 38,
    percentage: 76,
    emas: 22,
    perak: 10,
    perunggu: 6,
    desc: 'LKS Kabupaten Sidoarjo, O2SN, FLS2N, & Festival Pelajar Seni Digital',
    badge: 'Tingkat Kab/Kota',
    icon: MapPin
  },
  {
    level: 'Provinsi',
    count: 29,
    percentage: 58,
    emas: 16,
    perak: 8,
    perunggu: 5,
    desc: 'LKS Wilayah Jatim, Festival CBPR Bank Indonesia, & Expo Inovasi Terapan',
    badge: 'Jawa Timur',
    icon: Building2
  },
  {
    level: 'Nasional',
    count: 47,
    percentage: 94,
    emas: 28,
    perak: 12,
    perunggu: 7,
    desc: 'LKS Nasional Web Tech & Cyber, CTF Championship, Komdigi, & Kejurnas Autokhana',
    badge: 'Tertinggi (47 Gelar)',
    icon: Award
  },
  {
    level: 'Internasional',
    count: 12,
    percentage: 24,
    emas: 5,
    perak: 4,
    perunggu: 3,
    desc: 'International Robotic Olympiad, AseanSkills, & WorldSkills Representative',
    badge: 'Global Honors',
    icon: Globe
  }
];

interface StudentPrestasiSectionProps {
  onOpenAuthorProfile?: (authorId: string) => void;
  isFullPage?: boolean;
  onNavigateToFullPage?: () => void;
  onNavigateTab?: (tab: NavPageTab) => void;
  onOpenAuth?: () => void;
  prestasiList?: PrestasiItem[];
  onAddPrestasi?: (newPrestasi: PrestasiItem) => void;
  currentUser?: UserProfile | null;
}

export const StudentPrestasiSection: React.FC<StudentPrestasiSectionProps> = ({
  onOpenAuthorProfile,
  isFullPage = false,
  onNavigateToFullPage,
  onNavigateTab,
  onOpenAuth,
  prestasiList,
  onAddPrestasi,
  currentUser
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPrestasi, setSelectedPrestasi] = useState<PrestasiItem | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Public list: approved items only (seed data only in local development).
  const activeItems = (prestasiList && prestasiList.length > 0 ? prestasiList : (SHOW_SEED ? PRESTASI_DATA : []))
    .filter(item => !item.status || item.status === 'approved');
  const levelStats = PRESTASI_STATS.map(stat => ({ ...stat, count: activeItems.filter(i => i.level === stat.level).length }));
  // shortcut: medal rank is inferred from the title text; add a rank field to achievements when the data model is revised.
  const categories = ['Semua', 'Kabupaten/Kota', 'Provinsi', 'Nasional', 'Internasional'];

  // Rekap prestasi: rank per item crossed with level.
  const rankOf = (i: PrestasiItem): RankKey =>
    /juara\s*(1|i\b)|emas|gold/i.test(i.title) ? 'j1' : /juara\s*(2|ii\b)|perak|silver/i.test(i.title) ? 'j2' : /juara\s*(3|iii\b)|perunggu|bronze/i.test(i.title) ? 'j3' : 'other';
  const levelRows = levelStats.map((st) => {
    const items = activeItems.filter((i) => i.level === st.level);
    const counts = { j1: 0, j2: 0, j3: 0, other: 0 } as Record<RankKey, number>;
    items.forEach((i) => counts[rankOf(i)]++);
    return { level: st.level, total: items.length, counts };
  });
  const uniqueAchievers = new Set(activeItems.map((i) => i.authorId || i.authorName)).size;
  const yMax = Math.max(4, Math.ceil(Math.max(...levelRows.map((r) => r.total)) / 2) * 2);
  const yTicks = [0, yMax / 2, yMax];

  const filteredItems = activeItems.filter(item => {
    const matchesCategory = selectedCategory === 'Semua' || item.level === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.authorName.toLowerCase().includes(q) ||
      item.authorClass.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.badge.toLowerCase().includes(q)
    );
    return matchesCategory && matchesSearch;
  });

  const ITEMS_PER_PAGE = 6;
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));

  // Reset to page 1 whenever category filter or search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery]);

  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      const el = document.getElementById('prestasi-list-container');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  };

  const scrollToPrestasiList = () => {
    const el = document.getElementById('prestasi-list-container');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full bg-white select-none font-sans">
      
      {/* MAIN HERO SECTION DEDIKASI HALAMAN PRESTASI (STYLE MATCHING BERANDA HERO) */}
      {isFullPage && (
        <section className="relative w-full bg-white overflow-hidden select-none">
          {/* SUBTLE LOW-OPACITY GRID PATTERN */}
          <div 
            className="absolute inset-0 pointer-events-none z-0 bg-grid-subtle"
            style={{
              maskImage: 'radial-gradient(ellipse 90% 80% at 50% 35%, #000 55%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse 90% 80% at 50% 35%, #000 55%, transparent 100%)'
            }}
          />

          {/* SUBTLE FLOATING SQUARE PIXELS */}
          <div className="absolute top-28 left-8 sm:left-20 w-8 h-8 bg-brand/[0.05] rounded-xs pointer-events-none" />
          <div className="absolute top-48 left-1/4 w-5 h-5 bg-zinc-900/[0.04] rounded-xs pointer-events-none" />
          <div className="absolute top-36 right-1/4 w-7 h-7 bg-brand/[0.06] rounded-xs pointer-events-none" />
          <div className="absolute bottom-32 right-12 sm:right-24 w-10 h-10 bg-brand/[0.04] rounded-xs pointer-events-none" />
          <div className="absolute bottom-48 left-12 w-6 h-6 bg-zinc-900/[0.03] rounded-xs pointer-events-none" />

          {/* MAIN HERO CONTAINER */}
          <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-28 sm:pt-36 lg:pt-40 pb-6 lg:pb-10">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-14">
              
              {/* LEFT COLUMN: BREADCRUMB, HEADLINE, SUBTITLE, CTA & BADGES */}
              <div className="w-full lg:w-1/2 flex flex-col justify-center text-left font-sans">
                
                {/* Institution / Page Label */}
                <div className="flex items-center gap-1.5 text-sm sm:text-[15px] mb-3 sm:mb-4 tracking-[-0.01em]">
                  <span className="font-semibold text-zinc-800">SMK Telkom Sidoarjo</span>
                  <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span className="font-semibold text-brand">Prestasi Siswa</span>
                </div>

                {/* Main Headline */}
                <h1 className="text-4xl sm:text-5xl lg:text-[54px] xl:text-[60px] font-extrabold tracking-[-0.03em] leading-[1.1] text-zinc-900 mb-4 sm:mb-5">
                  <span className="text-brand block">Ukir Prestasi,</span>
                  <span className="text-zinc-900">Harumkan Nama</span>
                  <span className="block text-zinc-900">di Kancah Dunia!</span>
                </h1>

                {/* Subtitle Description */}
                <p className="text-base sm:text-[17px] text-zinc-500 font-normal leading-[1.65] max-w-md mb-8 sm:mb-10 tracking-[-0.01em]">
                  Koleksi raihan juara, penghargaan kompetensi, dan karya membanggakan para siswa-siswi SMK Telkom Sidoarjo dari tingkat daerah hingga internasional.
                </p>

                {/* Action Row: Red Pill Button + Trophy Stats Stack */}
                <div className="flex flex-wrap items-center gap-6 sm:gap-8">
                  
                  <button 
                    onClick={scrollToPrestasiList}
                    className="inline-flex items-center gap-3.5 pl-6 pr-2.5 py-2.5 sm:py-3 rounded-full bg-brand text-white text-sm sm:text-base font-bold tracking-[-0.01em] shadow-md shadow-red-500/20 hover:bg-brand-hover hover:shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer group"
                  >
                    <span>Eksplorasi Prestasi</span>
                    <span className="w-8 h-8 rounded-full bg-white text-brand flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-2xs">
                      <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                    </span>
                  </button>

                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      <div className="w-8 h-8 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center ring-2 ring-white shadow-2xs">
                        <Trophy className="w-4 h-4" />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-[#FDA29B] text-[#912018] text-xs font-bold flex items-center justify-center ring-2 ring-white shadow-2xs">
                        <Award className="w-4 h-4" />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-zinc-800 text-white text-xs font-bold flex items-center justify-center ring-2 ring-white shadow-2xs">
                        <Sparkles className="w-4 h-4" />
                      </div>
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-zinc-600 whitespace-nowrap tracking-tight">
                      <strong className="font-bold text-zinc-900">{activeItems.length}</strong> Gelar Juara & Award
                    </span>
                  </div>

                </div>

              </div>

              {/* RIGHT COLUMN: FULL ILLUSTRATION IMAGE */}
              <div className="w-full lg:w-1/2 flex items-center justify-center lg:justify-end">
                <div className="relative w-full max-w-xl lg:max-w-2xl flex items-center justify-center overflow-hidden rounded-panel shadow-sm">
                  <img 
                    src="/assets/aistudio/Group_1000010859_e991d510.png" 
                    alt="Prestasi Siswa SMK Telkom Sidoarjo" 
                    className="w-full h-auto object-cover select-none transition-transform hover:scale-101 duration-300"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* RED STEPPED PIXEL GRAPHIC DIVIDER AT BOTTOM OF HERO */}
          <div className="w-full overflow-hidden leading-none select-none pointer-events-none relative z-10 pt-2 pb-0">
            <PixelEdge className="h-9 sm:h-12 md:h-[60px]" />
          </div>
        </section>
      )}

      {/* =========================================================================
          SECTION BARU: GRAFIK CHART BATANG PRESTASI SISWA (BACKGROUND MERAH CLEAN TELKOM UI)
         ========================================================================= */}
      {isFullPage && (
        <section className="relative w-full bg-brand overflow-hidden py-12 sm:py-14 select-none font-sans" id="prestasi-chart">
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-[0.12]"
            style={{
              backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
              maskImage: 'linear-gradient(transparent, #000 40px, #000 calc(100% - 40px), transparent)'
            }}
          />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Prestasi dalam angka</h2>
                <p className="mt-1.5 text-sm text-white/80">Sebaran prestasi per tingkat kejuaraan. Pilih tingkat untuk menyaring daftar.</p>
              </div>
              <div className="flex items-center gap-6 tabular-nums">
                <p><span className="text-2xl font-extrabold">{activeItems.length}</span> <span className="text-sm text-white/80">prestasi</span></p>
                <span className="w-px h-6 bg-white/30" aria-hidden="true" />
                <p><span className="text-2xl font-extrabold">{uniqueAchievers}</span> <span className="text-sm text-white/80">siswa berprestasi</span></p>
              </div>
            </div>

            <div className="rounded-panel bg-white text-zinc-900 p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-semibold">Tingkat dan predikat</h3>
                <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600">
                  {RANKS.map((r) => (
                    <li key={r.key} className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs" style={{ background: r.color }} aria-hidden="true" />
                      {r.label}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative mt-6 h-64 pl-8">
                {/* Gridlines + y ticks */}
                {yTicks.map((t) => (
                  <div key={t} className="absolute left-8 right-0 border-t border-zinc-100" style={{ bottom: `${(t / yMax) * 100}%` }}>
                    <span className="absolute -left-8 -translate-y-1/2 w-6 text-right text-xs text-zinc-400 tabular-nums">{t}</span>
                  </div>
                ))}
                <div className="relative h-full grid grid-cols-4 gap-3 sm:gap-6">
                  {levelRows.map((row) => {
                    const isCurrent = selectedCategory === row.level;
                    const dimmed = selectedCategory !== 'Semua' && !isCurrent;
                    return (
                      <button
                        key={row.level}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(isCurrent ? 'Semua' : row.level);
                          if (!isCurrent) scrollToPrestasiList();
                        }}
                        aria-pressed={isCurrent}
                        aria-label={`${row.level}: ${row.total} prestasi, ${RANKS.map((r) => `${r.label} ${row.counts[r.key]}`).join(', ')}. Saring daftar.`}
                        className={`group relative h-full flex flex-col justify-end items-center rounded-card cursor-pointer transition-opacity hover:bg-zinc-50 ${dimmed ? 'opacity-40' : ''}`}
                      >
                        <span className="mb-1.5 text-sm font-semibold tabular-nums">{row.total}</span>
                        <span className="w-full max-w-[72px] flex flex-col-reverse gap-[2px]" style={{ height: `${(row.total / yMax) * 100}%` }}>
                          {RANKS.map((r) =>
                            row.counts[r.key] > 0 ? (
                              <span key={r.key} className="w-full last:rounded-t-[4px]" style={{ flexGrow: row.counts[r.key], flexBasis: 0, background: r.color }} />
                            ) : null
                          )}
                        </span>
                        {/* Hover tooltip */}
                        <span className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 z-10 w-40 rounded-card bg-zinc-900 text-white text-xs p-3 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                          <span className="block font-semibold mb-1.5">{row.level}</span>
                          {RANKS.map((r) => (
                            <span key={r.key} className="flex items-center gap-1.5 py-0.5">
                              <span className="w-2 h-2 rounded-full" style={{ background: r.color }} />
                              {r.label}
                              <span className="ml-auto tabular-nums font-semibold">{row.counts[r.key]}</span>
                            </span>
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              {/* X labels */}
              <div className="mt-3 pl-8 grid grid-cols-4 gap-3 sm:gap-6 text-center">
                {levelRows.map((row) => (
                  <div key={row.level} className="min-w-0">
                    <p className={`text-sm truncate ${selectedCategory === row.level ? 'font-semibold text-brand' : 'text-zinc-700'}`}>{row.level}</p>
                    <p className="text-xs text-zinc-500 tabular-nums">{activeItems.length ? Math.round((row.total / activeItems.length) * 100) : 0}%</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION KONTEN UTAMA PRESTASI SISWA */}
      <section id="prestasi" className={`w-full ${isFullPage ? 'pt-0 pb-14' : 'py-10 sm:py-14 border-t border-zinc-100'} bg-white font-sans`}>
        
        {/* STEPPED PIXEL DIVIDER TRANSITION FROM RED CHART SECTION INTO WHITE PRESTASI LIST */}
        {isFullPage && (
          <div className="w-full overflow-hidden leading-none select-none pointer-events-none -mt-1 mb-8 sm:mb-12 relative z-10">
            <PixelEdge className="h-12 sm:h-[60px] lg:h-[72px]" flip />
          </div>
        )}

        <div id="prestasi-list-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
              Prestasi <span className="text-brand">Siswa</span>
            </h2>
            <p className="text-zinc-500 text-sm mt-1.5">Raihan juara siswa SMK Telkom Sidoarjo, diverifikasi guru DTP.</p>
          </div>
          {!isFullPage && onNavigateToFullPage && (
            <button
              onClick={onNavigateToFullPage}
              className="self-start md:self-auto inline-flex items-center gap-2 h-11 pl-5 pr-2 rounded-full bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-700 transition-colors cursor-pointer shrink-0"
            >
              Lihat semua
              <span className="w-7 h-7 rounded-full bg-white text-zinc-900 flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </button>
          )}
        </div>

        {/* Search + level filter in one toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-6 sm:mb-8">
          <div className="relative lg:w-80 shrink-0">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari prestasi atau nama siswa"
              aria-label="Cari prestasi"
              className="w-full h-10 text-sm pl-10 pr-9 bg-white border border-zinc-200 rounded-full focus:outline-none focus:border-zinc-400 text-zinc-900 placeholder-zinc-400"
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery('')} aria-label="Hapus pencarian" className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 p-0.5 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar lg:ml-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={selectedCategory === cat}
                className={`h-10 px-4 text-sm font-medium rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-700 border border-zinc-200 hover:border-zinc-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Prestasi Cards Grid / Slider or Empty State */}
        {paginatedItems.length === 0 ? (
          <div className="w-full py-16 text-center bg-zinc-50/70 rounded-panel border border-dashed border-zinc-200 my-4">
            <Trophy className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-zinc-700 mb-1">
              Tidak ada prestasi yang ditemukan
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-sm mx-auto mb-4">
              {searchQuery 
                ? `Tidak ada hasil prestasi yang cocok dengan kata kunci "${searchQuery}". Coba kata kunci lain atau reset filter.` 
                : 'Belum ada data prestasi pada kategori ini.'}
            </p>
            {(searchQuery || selectedCategory !== 'Semua') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('Semua');
                }}
                className="px-4 py-2 bg-zinc-900 text-white text-xs font-semibold rounded-full hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Reset Pencarian & Filter
              </button>
            )}
          </div>
        ) : (
          <div ref={scrollContainerRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedItems.map((item) => {
              return (
                <PrestasiCard key={item.id} item={item} onSelect={setSelectedPrestasi} onOpenAuthorProfile={onOpenAuthorProfile} />
              );
            })}
          </div>
        )}

        {/* Navigation Controls: Matching Halaman Proyek (Back di Kiri, Nomor di Tengah, Next di Kanan) */}
        {filteredItems.length > ITEMS_PER_PAGE && (
          <div className="mt-10 sm:mt-12 flex items-center justify-between">
            {/* Previous Page Button (Circle gray) - Sebelah Kiri */}
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="w-11 h-11 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Halaman Sebelumnya"
              title="Sebelumnya"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Numbered Page Buttons - Tengah dengan Keterangan Nomor */}
            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNumber = idx + 1;
                const isPageActive = currentPage === pageNumber;
                return (
                  <button
                    key={pageNumber}
                    onClick={() => handlePageChange(pageNumber)}
                    className={`w-9 h-9 rounded-control text-sm font-semibold flex items-center justify-center transition-all cursor-pointer ${
                      isPageActive
                        ? 'bg-brand text-white shadow-xs'
                        : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                    }`}
                    aria-label={`Halaman ${pageNumber}`}
                    aria-current={isPageActive ? 'page' : undefined}
                  >
                    {pageNumber}
                  </button>
                );
              })}
            </div>

            {/* Next Page Button (Circle Telkom red) - Sebelah Kanan */}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="w-11 h-11 rounded-full bg-brand text-white flex items-center justify-center hover:bg-red-700 transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Halaman Berikutnya"
              title="Berikutnya"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

      </div>

      {/* DEDICATED PRESTASI DETAIL PAGE / SHEET (MATCHING PROJECT DETAIL PAGE CONCEPT) */}
      {selectedPrestasi && (
        <PrestasiDetailPage
          prestasi={selectedPrestasi}
          allPrestasi={activeItems}
          onBack={() => setSelectedPrestasi(null)}
          onSelectPrestasi={(item) => {
            setSelectedPrestasi(item);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenAuthorProfile={onOpenAuthorProfile}
          onNavigateTab={(tab) => {
            setSelectedPrestasi(null);
            if (onNavigateTab) onNavigateTab(tab);
          }}
          onOpenAuth={onOpenAuth}
        />
      )}
      {/* UPLOAD PRESTASI MODAL */}
      <SubmitPrestasiModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onSubmit={(newPrestasi) => {
          if (onAddPrestasi) {
            onAddPrestasi(newPrestasi);
          }
        }}
        currentUser={currentUser}
      />
    </section>
  </div>
  );
};
