import React, { useState, useRef, useEffect } from 'react';
import { SHOW_SEED } from '../data/mockSeed';
import { 
  User, 
  ArrowRight, 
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
  const maxLevelCount = Math.max(1, ...levelStats.map(st => st.count));
  // shortcut: medal rank is inferred from the title text; add a rank field to achievements when the data model is revised.
  const medalCount = (pattern: RegExp) => activeItems.filter(i => pattern.test(i.title)).length;
  const categories = ['Semua', 'Kabupaten/Kota', 'Provinsi', 'Nasional', 'Internasional'];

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

  const ITEMS_PER_PAGE = 4;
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
          <div className="absolute top-28 left-8 sm:left-20 w-8 h-8 bg-[#E52535]/[0.05] rounded-xs pointer-events-none" />
          <div className="absolute top-48 left-1/4 w-5 h-5 bg-[#101828]/[0.04] rounded-xs pointer-events-none" />
          <div className="absolute top-36 right-1/4 w-7 h-7 bg-[#E52535]/[0.06] rounded-xs pointer-events-none" />
          <div className="absolute bottom-32 right-12 sm:right-24 w-10 h-10 bg-[#E52535]/[0.04] rounded-xs pointer-events-none" />
          <div className="absolute bottom-48 left-12 w-6 h-6 bg-[#101828]/[0.03] rounded-xs pointer-events-none" />

          {/* MAIN HERO CONTAINER */}
          <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-28 sm:pt-36 lg:pt-40 pb-6 lg:pb-10">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-14">
              
              {/* LEFT COLUMN: BREADCRUMB, HEADLINE, SUBTITLE, CTA & BADGES */}
              <div className="w-full lg:w-1/2 flex flex-col justify-center text-left font-sans">
                
                {/* Institution / Page Label */}
                <div className="flex items-center gap-1.5 text-sm sm:text-[15px] mb-3 sm:mb-4 tracking-[-0.01em]">
                  <span className="font-semibold text-zinc-800">SMK Telkom Sidoarjo</span>
                  <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span className="font-semibold text-[#E52535]">Prestasi Siswa</span>
                </div>

                {/* Main Headline */}
                <h1 className="text-4xl sm:text-5xl lg:text-[54px] xl:text-[60px] font-extrabold tracking-[-0.03em] leading-[1.1] text-zinc-900 mb-4 sm:mb-5">
                  <span className="text-[#E52535] block">Ukir Prestasi,</span>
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
                    className="inline-flex items-center gap-3.5 pl-6 pr-2.5 py-2.5 sm:py-3 rounded-full bg-[#E52535] text-white text-sm sm:text-base font-bold tracking-[-0.01em] shadow-md shadow-red-500/20 hover:bg-[#cf1d2d] hover:shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer group"
                  >
                    <span>Eksplorasi Prestasi</span>
                    <span className="w-8 h-8 rounded-full bg-white text-[#E52535] flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-2xs">
                      <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                    </span>
                  </button>

                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      <div className="w-8 h-8 rounded-full bg-[#E52535] text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white shadow-2xs">
                        <Trophy className="w-4 h-4" />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-[#FDA29B] text-[#912018] text-[11px] font-bold flex items-center justify-center ring-2 ring-white shadow-2xs">
                        <Award className="w-4 h-4" />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-[#1D2939] text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white shadow-2xs">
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
                <div className="relative w-full max-w-xl lg:max-w-2xl flex items-center justify-center overflow-hidden rounded-2xl shadow-sm">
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
            <img 
              src="/assets/aistudio/Image__Telkom_Stepped_Pixel_Graphic_Divider__transform_debcbd65.png" 
              alt="Telkom Stepped Pixel Graphic Divider" 
              className="w-full h-6 sm:h-10 md:h-12 object-cover object-bottom"
            />
          </div>
        </section>
      )}

      {/* =========================================================================
          SECTION BARU: GRAFIK CHART BATANG PRESTASI SISWA (BACKGROUND MERAH CLEAN TELKOM UI)
         ========================================================================= */}
      {isFullPage && (
        <section className="relative w-full bg-[#E52535] text-white overflow-hidden py-14 sm:py-18 select-none font-sans" id="prestasi-chart">
          
          {/* ARCHITECTURAL DRAFTING BLUEPRINT GRID & CROSSHAIRS */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage: `
                radial-gradient(circle at center, rgba(255,255,255,0.4) 1px, transparent 1px),
                linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)
              `,
              backgroundSize: '48px 48px, 48px 48px, 48px 48px',
              backgroundPosition: '0 0, 0 0, 0 0'
            }}
          />

          {/* FLOATING PIXEL BLOCKS TELKOM MODULAR ACCENTS */}
          <div className="absolute left-6 sm:left-12 top-10 w-10 h-10 bg-white/20 rounded-xs pointer-events-none hidden md:block" />
          <div className="absolute left-16 sm:left-24 top-20 w-6 h-6 bg-[#1A1F2B] rounded-xs pointer-events-none hidden md:block" />
          <div className="absolute right-8 sm:right-16 top-12 w-8 h-8 bg-white/30 rounded-xs pointer-events-none hidden md:block" />
          <div className="absolute right-20 sm:right-32 bottom-16 w-12 h-12 bg-white/15 rounded-xs pointer-events-none hidden md:block" />
          <div className="absolute left-10 sm:left-20 bottom-12 w-8 h-8 bg-white/25 rounded-xs pointer-events-none hidden md:block" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Header Section */}
            <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-mono font-bold tracking-widest uppercase mb-3 backdrop-blur-xs">
                <BarChart3 className="w-3.5 h-3.5" />
                STATISTIK & REKAPITULASI PRESTASI
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white mb-3">
                Grafik Pencapaian Prestasi Siswa
              </h2>
              <p className="text-xs sm:text-sm lg:text-base text-white/90 font-medium leading-relaxed">
                Persebaran data perolehan juara siswa SMK Telkom Sidoarjo pada 4 kategori tingkatan kompetisi dari tingkat Kabupaten hingga Internasional.
              </p>
            </div>

            {/* 2-COLUMN SPLIT LAYOUT: 4 CARDS DI KIRI DARI ATAS KE BAWAH + CHART DI SEBELAH KANAN */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              
              {/* KOLOM KIRI: 4 CARDS STACKED DARI ATAS KE BAWAH */}
              <div className="lg:col-span-4 flex flex-col justify-between gap-3 sm:gap-3.5">
                
                {/* Card 1: Total Penghargaan */}
                <div className="flex-1 bg-white/10 hover:bg-white/15 border border-white/20 hover:border-white/30 rounded-2xl p-4 sm:p-5 backdrop-blur-xs flex items-center justify-between transition-all group shadow-sm">
                  <div>
                    <span className="text-[11px] sm:text-xs text-white/80 font-medium block">Total Penghargaan</span>
                    <span className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">{activeItems.length}</span>
                    <span className="text-[10px] text-white/70 block mt-0.5">Akumulasi Seluruh Kategori</span>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-white text-[#E52535] flex items-center justify-center font-bold shadow-md shrink-0 transition-transform group-hover:scale-105">
                    <Trophy className="w-5 h-5" />
                  </div>
                </div>

                {/* Card 2: Medali Emas / Juara 1 */}
                <div className="flex-1 bg-white/10 hover:bg-white/15 border border-white/20 hover:border-white/30 rounded-2xl p-4 sm:p-5 backdrop-blur-xs flex items-center justify-between transition-all group shadow-sm">
                  <div>
                    <span className="text-[11px] sm:text-xs text-white/80 font-medium block">Medali Emas / Juara 1</span>
                    <span className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">{medalCount(/juara\s*(1|i\b)|emas|gold/i)}</span>
                    <span className="text-[10px] text-white/70 block mt-0.5">Juara Pertama & Gold Medal</span>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center font-bold shadow-md shrink-0 transition-transform group-hover:scale-105">
                    <Medal className="w-5 h-5" />
                  </div>
                </div>

                {/* Card 3: Medali Perak / Juara 2 */}
                <div className="flex-1 bg-white/10 hover:bg-white/15 border border-white/20 hover:border-white/30 rounded-2xl p-4 sm:p-5 backdrop-blur-xs flex items-center justify-between transition-all group shadow-sm">
                  <div>
                    <span className="text-[11px] sm:text-xs text-white/80 font-medium block">Medali Perak / Juara 2</span>
                    <span className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">{medalCount(/juara\s*(2|ii\b)|perak|silver/i)}</span>
                    <span className="text-[10px] text-white/70 block mt-0.5">Runner Up & Silver Medal</span>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-slate-200 text-slate-800 flex items-center justify-center font-bold shadow-md shrink-0 transition-transform group-hover:scale-105">
                    <Award className="w-5 h-5" />
                  </div>
                </div>

                {/* Card 4: Medali Perunggu / Juara 3 */}
                <div className="flex-1 bg-white/10 hover:bg-white/15 border border-white/20 hover:border-white/30 rounded-2xl p-4 sm:p-5 backdrop-blur-xs flex items-center justify-between transition-all group shadow-sm">
                  <div>
                    <span className="text-[11px] sm:text-xs text-white/80 font-medium block">Medali Perunggu / Juara 3</span>
                    <span className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">{medalCount(/juara\s*(3|iii\b)|perunggu|bronze/i)}</span>
                    <span className="text-[10px] text-white/70 block mt-0.5">Juara Ketiga & Bronze Medal</span>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-amber-700 text-amber-100 flex items-center justify-center font-bold shadow-md shrink-0 transition-transform group-hover:scale-105">
                    <Sparkles className="w-5 h-5" />
                  </div>
                </div>

              </div>

              {/* KOLOM KANAN: MAIN BAR CHART DISPLAY CARD */}
              <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 text-zinc-900 shadow-2xl border border-white/30 flex flex-col justify-between">
                
                {/* Chart Top Header & Legend */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-zinc-100">
                  <div>
                    <h3 className="text-base sm:text-lg lg:text-xl font-extrabold text-zinc-900">
                      Distribusi Perolehan Juara Berdasarkan Tingkat Kejuaraan
                    </h3>
                    <p className="text-xs text-zinc-500 font-medium mt-1">
                      Klik salah satu batang untuk langsung menyaring daftar prestasi siswa di bawah.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500 shrink-0">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#E52535] inline-block" />
                    <span>SMK Telkom Sidoarjo</span>
                  </div>
                </div>

                {/* VERTICAL BAR CHART CANVAS */}
                <div className="pt-4 pb-2">
                  
                  {/* MAIN CHART ROW (Y-AXIS + PLOT AREA) */}
                  <div className="flex items-stretch gap-2 sm:gap-3">
                    
                    {/* Y-Axis Scale Markers (50 down to 0) */}
                    <div className="w-6 sm:w-7 flex flex-col justify-between items-end pb-[1px] select-none pointer-events-none shrink-0 h-60 sm:h-68">
                      {[50, 40, 30, 20, 10, 0].map((val) => (
                        <span key={val} className="text-[11px] font-mono font-bold text-zinc-400 leading-none">
                          {val}
                        </span>
                      ))}
                    </div>

                    {/* CHART PLOT BOX (WITH BORDER-B-2 BASELINE 0) */}
                    <div className="flex-1 relative h-60 sm:h-68 border-b-2 border-zinc-300">
                      
                      {/* Grid Lines (50, 40, 30, 20, 10) */}
                      <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute inset-x-0 top-0 border-b border-zinc-100" />
                        <div className="absolute inset-x-0 top-[20%] border-b border-zinc-100" />
                        <div className="absolute inset-x-0 top-[40%] border-b border-zinc-100" />
                        <div className="absolute inset-x-0 top-[60%] border-b border-zinc-100" />
                        <div className="absolute inset-x-0 top-[80%] border-b border-zinc-100" />
                      </div>

                      {/* THE 4 VERTICAL BARS (RESTING EXACTLY ON THE BASELINE) */}
                      <div className="absolute inset-0 px-2 sm:px-6 flex items-end justify-around gap-2 sm:gap-6">
                        {levelStats.map((stat) => {
                          const isCurrent = selectedCategory === stat.level;
                          // 50 = 100% of plot area height
                          const heightPercent = Math.round((stat.count / maxLevelCount) * 100);

                          return (
                            <div
                              key={stat.level}
                              onClick={() => {
                                setSelectedCategory(stat.level);
                                scrollToPrestasiList();
                              }}
                              style={{ height: `${heightPercent}%` }}
                              className="flex-1 max-w-[120px] flex flex-col items-center justify-end group cursor-pointer transition-all duration-300"
                              title={`Klik untuk filter: ${stat.level}`}
                            >
                              {/* Top Value Pill */}
                              <div className={`mb-1.5 px-2.5 py-0.5 rounded-full text-xs font-black shadow-md transition-all transform shrink-0 ${
                                isCurrent 
                                  ? 'bg-[#E52535] text-white scale-110 -translate-y-1' 
                                  : 'bg-zinc-900 text-white group-hover:bg-[#E52535] group-hover:-translate-y-1 group-hover:scale-105'
                              }`}>
                                {stat.count}
                              </div>

                              {/* The Solid Vertical Bar directly sitting on baseline */}
                              <div className={`w-full max-w-[48px] sm:max-w-[60px] flex-1 rounded-t-xl sm:rounded-t-2xl rounded-b-none transition-all duration-500 relative flex flex-col justify-start items-center pt-2 ${
                                isCurrent
                                  ? 'bg-gradient-to-t from-[#B71C1C] via-[#E52535] to-[#FF4D5E] shadow-lg shadow-red-500/20'
                                  : 'bg-gradient-to-t from-red-600 to-[#E52535] group-hover:from-[#D31F2E] group-hover:to-[#FF4D5E]'
                              }`}>
                                {/* Inner Subtle Pixel Accent Block at top of bar */}
                                <span className="w-2 h-2 bg-white/70 rounded-xs mb-1" />
                                <span className="text-[10px] sm:text-xs font-bold text-white font-mono opacity-90">
                                  {heightPercent}%
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                    </div>

                  </div>

                  {/* BOTTOM X-AXIS LABELS ROW (ALIGNED DIRECTLY BENEATH EACH BAR) */}
                  <div className="flex items-center gap-2.5 sm:gap-3 pt-3.5">
                    {/* Spacer matching Y-axis width */}
                    <div className="w-6 sm:w-7 shrink-0" aria-hidden="true" />

                    {/* 4 Category Labels */}
                    <div className="flex-1 px-2 sm:px-6 flex justify-around gap-2 sm:gap-6">
                      {levelStats.map((stat) => {
                        const isCurrent = selectedCategory === stat.level;
                        return (
                          <div
                            key={stat.level}
                            onClick={() => {
                              setSelectedCategory(stat.level);
                              scrollToPrestasiList();
                            }}
                            className="flex-1 max-w-[120px] text-center cursor-pointer group"
                          >
                            <div className={`text-xs sm:text-sm font-extrabold transition-colors leading-snug truncate ${
                              isCurrent ? 'text-[#E52535]' : 'text-zinc-800 group-hover:text-[#E52535]'
                            }`}>
                              {stat.level}
                            </div>
                            <div className="text-[11px] font-semibold text-zinc-500 truncate mt-0.5">
                              {stat.count} Prestasi
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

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
            <img 
              src="/assets/aistudio/hero_bottom_stepped_pixels.png" 
              alt="Telkom Stepped Pixel Graphic Divider" 
              className="w-full h-10 sm:h-14 lg:h-16 object-cover object-top"
              style={{ transform: 'scaleY(-1)' }}
            />
          </div>
        )}

        <div id="prestasi-list-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-zinc-900 tracking-tight">
              Prestasi Siswa SMK Telkom
            </h2>
            <p className="text-zinc-600 text-sm sm:text-base mt-1.5 max-w-2xl line-clamp-1 truncate">
              Raihan juara dan karya kebanggaan siswa SMK Telkom Sidoarjo.
            </p>
          </div>

          {/* Action Button / Navigation Slider */}
          <div className="flex items-center gap-3">
            {!isFullPage && onNavigateToFullPage && (
              <button
                onClick={onNavigateToFullPage}
                className="inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#E52535] text-white text-xs sm:text-sm font-bold tracking-[-0.01em] shadow-md shadow-red-500/20 hover:bg-[#cf1d2d] hover:shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer group shrink-0 active:scale-95"
              >
                <span>Lihat Selengkapnya</span>
                <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-[#E52535] flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-2xs">
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Search Bar Tepat Di Atas Filter Kategori Prestasi */}
        <div className="relative mb-5 sm:mb-6">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari prestasi, kejuaraan, atau nama siswa..."
            className="w-full h-11 sm:h-12 text-sm pl-11 pr-10 bg-white border border-zinc-200/90 rounded-full focus:outline-none focus:border-[#E52535] focus:ring-2 focus:ring-[#E52535]/10 shadow-xs transition-all text-zinc-800 placeholder-zinc-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 p-1 rounded-full cursor-pointer transition-colors"
              title="Hapus pencarian"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Filter Pills (Matching exact Project Category pill design) */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-2 mb-8 scrollbar-none no-scrollbar">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2 text-sm font-medium rounded-full transition-all cursor-pointer whitespace-nowrap shadow-2xs ${
                  isActive
                    ? 'bg-[#22252A] text-white border border-transparent shadow-xs'
                    : 'bg-white text-zinc-700 border border-zinc-200/90 hover:border-zinc-300 hover:bg-zinc-50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Prestasi Cards Grid / Slider or Empty State */}
        {paginatedItems.length === 0 ? (
          <div className="w-full py-16 text-center bg-zinc-50/70 rounded-3xl border border-dashed border-zinc-200 my-4">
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
          <div 
            ref={scrollContainerRef}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-x-auto pb-2 scrollbar-none snap-x"
          >
            {paginatedItems.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedPrestasi(item)}
                className="bg-white rounded-[24px] sm:rounded-[28px] p-4 sm:p-5 border border-zinc-200/80 hover:border-zinc-300 shadow-xs hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col sm:flex-row gap-4 sm:gap-5 justify-between items-stretch snap-start"
              >
                {/* Left Column: Text Info */}
                <div className="flex-1 flex flex-col justify-between py-0.5">
                  <div>
                    {/* Top Row: Red Tag Badge & Date */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="bg-[#E52535] text-white text-[11px] sm:text-xs font-bold px-3 py-1 rounded-xl uppercase tracking-wide shadow-2xs">
                        {item.badge}
                      </span>
                      <span className="text-zinc-500 text-xs font-medium">
                        {item.date}
                      </span>
                    </div>

                    {/* Middle Title */}
                    <h3 className="text-zinc-900 font-bold text-base sm:text-lg leading-snug group-hover:text-[#E52535] transition-colors line-clamp-2 my-1.5">
                      {item.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>

                    {/* Penyelenggara */}
                    {item.organizer && (
                      <p className="text-xs text-zinc-400 truncate mt-1.5" title={item.organizer}>
                        {item.organizer}
                      </p>
                    )}
                  </div>

                  {/* Bottom Row: Author Student & Red Arrow */}
                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-zinc-100">
                    <div 
                      onClick={(e) => {
                        if (item.authorId && onOpenAuthorProfile) {
                          e.stopPropagation();
                          onOpenAuthorProfile(item.authorId);
                        }
                      }}
                      className="flex items-center gap-1.5 text-zinc-600 hover:text-[#E52535] text-xs sm:text-sm font-medium transition-colors cursor-pointer group/author max-w-[80%]"
                      title="Lihat Profil Siswa"
                    >
                      <User className="w-4 h-4 text-zinc-400 group-hover/author:text-[#E52535] shrink-0" />
                      <span className="truncate group-hover/author:underline">{item.authorName} - {item.authorClass}</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-zinc-100 group-hover:bg-[#E52535] flex items-center justify-center text-zinc-700 group-hover:text-white transition-all shadow-2xs shrink-0">
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </div>

                {/* Right Column: Image with Corner Pixel Accent Markers */}
                <div className="relative w-full sm:w-[180px] md:w-[200px] lg:w-[220px] h-[160px] sm:h-auto min-h-[150px] rounded-[18px] sm:rounded-[20px] overflow-hidden shrink-0 bg-zinc-200">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  
                  {/* Top-Right Red Accent Block */}
                  <div className="w-3.5 h-3.5 bg-[#E52535] absolute top-2.5 right-2.5 rounded-xs shadow-xs z-10" />

                  {/* Bottom-Left White Accent Block */}
                  <div className="w-4 h-4 bg-white absolute bottom-3 left-3 rounded-xs shadow-xs z-10" />
                </div>
              </div>
            ))}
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
                    className={`w-9 h-9 rounded-lg text-sm font-semibold flex items-center justify-center transition-all cursor-pointer ${
                      isPageActive
                        ? 'bg-[#E52535] text-white shadow-xs'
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
              className="w-11 h-11 rounded-full bg-[#E52535] text-white flex items-center justify-center hover:bg-red-700 transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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
