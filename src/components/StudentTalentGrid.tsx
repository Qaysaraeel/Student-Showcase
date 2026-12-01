import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, 
  ArrowRight,
  ArrowUpRight,
  User,
  FolderOpen,
  Search,
  X,
  Calendar
} from 'lucide-react';
import { UserProfile, Project } from '../types';
import { INITIAL_USERS } from '../data/mockSeed';
import { PixelHeartIcon } from './PixelIcons';

interface StudentTalentGridProps {
  onOpenCVModal: (user: UserProfile) => void;
  projects: Project[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isHomepagePreview?: boolean;
  onNavigateToFullPage?: () => void;
  onSelectProject?: (project: Project) => void;
  onNavigateToProjects?: () => void;
  onSelectStudent?: (student: UserProfile) => void;
}

// Pixel Art SVG Icons for Podium & Contributor Badges
const PixelCrownIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 16 16" fill="currentColor" className={className} shapeRendering="crispEdges">
    <rect x="2" y="12" width="12" height="2" />
    <rect x="1" y="10" width="14" height="2" />
    <rect x="2" y="6" width="2" height="4" />
    <rect x="2" y="4" width="2" height="2" />
    <rect x="7" y="4" width="2" height="6" />
    <rect x="7" y="2" width="2" height="2" />
    <rect x="12" y="6" width="2" height="4" />
    <rect x="12" y="4" width="2" height="2" />
    <rect x="2" y="2" width="2" height="2" fill="#FACC15" />
    <rect x="7" y="0" width="2" height="2" fill="#E52535" />
    <rect x="12" y="2" width="2" height="2" fill="#FACC15" />
  </svg>
);

const PixelMedalIcon: React.FC<{ 
  className?: string; 
  ribbonColor?: string; 
  medalColor?: string;
}> = ({ 
  className = "w-5 h-5",
  ribbonColor = "#E52535",
  medalColor = "#FACC15"
}) => (
  <svg viewBox="0 0 16 16" fill="none" className={className} shapeRendering="crispEdges">
    <rect x="4" y="1" width="3" height="6" fill={ribbonColor} />
    <rect x="9" y="1" width="3" height="6" fill={ribbonColor} />
    <rect x="6" y="3" width="4" height="4" fill="#FFFFFF" />
    <rect x="5" y="6" width="6" height="8" fill={medalColor} />
    <rect x="4" y="7" width="8" height="6" fill={medalColor} />
    <rect x="7" y="8" width="2" height="4" fill="#FFFFFF" />
    <rect x="6" y="9" width="4" height="2" fill="#FFFFFF" />
  </svg>
);

export const StudentTalentGrid: React.FC<StudentTalentGridProps> = ({
  onOpenCVModal,
  projects,
  searchQuery,
  setSearchQuery,
  isHomepagePreview = false,
  onNavigateToFullPage,
  onSelectProject,
  onNavigateToProjects,
  onSelectStudent
}) => {


  // Filter states for dedicated student directory page (Jurusan, Angkatan, & 9 Kategori DTP)
  const [selectedMajor, setSelectedMajor] = useState<string>('Semua');
  const [selectedBatch, setSelectedBatch] = useState<string>('Semua');
  const [selectedDtpCategory, setSelectedDtpCategory] = useState<string>('Semua');

  const dtpFilterPills = [
    'Semua',
    'Software Developer',
    'Internet of Things',
    'Digital Marketing',
    'Visual Communication Designer',
    'Artificial Intelligence',
    'Cloud Engineer',
    'Cyber Security',
    'System Administrator',
    'Network Infrastructure'
  ];

  // All student profiles
  const studentsList: UserProfile[] = useMemo(() => {
    return INITIAL_USERS.filter(u => u.role === 'siswa');
  }, []);

  // Category pills for "Jelajahi Karya Siswa" preview (9 Kategori Resmi SMK Telkom Sidoarjo)
  const projectCategoryPills = [
    'Semua',
    'Software Developer',
    'Internet of Things',
    'Digital Marketing',
    'Visual Communication Designer',
    'Artificial Intelligence',
    'Cloud Engineer',
    'Cyber Security',
    'System Administrator',
    'Network Infrastructure'
  ];

  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

  // Likes state for Jelajahi Karya Siswa preview cards
  const [previewLikes, setPreviewLikes] = useState<Record<string, number>>({
    'proj_sorot_id': 86,
    'proj_first_day_school': 64,
    'proj_marketify': 102,
    'proj_verchae': 75,
    'proj_smart_home': 91,
    'proj_quri': 118
  });
  const [likedPreviewSet, setLikedPreviewSet] = useState<Set<string>>(new Set());

  const handleTogglePreviewLike = (e: React.MouseEvent, projId: string) => {
    e.stopPropagation();
    setPreviewLikes(prev => {
      const current = prev[projId] ?? 42;
      const isLiked = likedPreviewSet.has(projId);
      return { ...prev, [projId]: isLiked ? current - 1 : current + 1 };
    });
    setLikedPreviewSet(prev => {
      const next = new Set(prev);
      if (next.has(projId)) {
        next.delete(projId);
      } else {
        next.add(projId);
      }
      return next;
    });
  };

  // 1. TOP 5 LATEST PROJECTS for "Jelajahi Karya Siswa" preview matching Figma design
  const defaultFivePreviewProjects: Array<{
    id: string;
    title: string;
    category: string;
    tagline: string;
    authorName: string;
    thumbnailUrl: string;
    tags: string[];
  }> = [
    {
      id: 'proj_sorot_id',
      title: 'Sorot.id',
      category: 'UI/UX',
      tagline: 'Desain antarmuka aplikasi interaktif',
      authorName: 'Bella Dhani - Angkatan 7',
      thumbnailUrl: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&auto=format&fit=crop&q=80',
      tags: ['Software Developer', 'UI/UX', 'Mobile']
    },
    {
      id: 'proj_first_day_school',
      title: 'First Day at School',
      category: 'Editing',
      tagline: 'Short movie kisah hari pertama masuk sekolah',
      authorName: 'Tim Konten TJAT',
      thumbnailUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80',
      tags: ['Editing', 'Creative Media']
    },
    {
      id: 'proj_marketify',
      title: 'Marketify',
      category: 'Website',
      tagline: 'Dashboard analisis grafik penjualan toko',
      authorName: 'William Hans - Angkatan 7',
      thumbnailUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
      tags: ['Software Developer', 'Website', 'Cloud Engineer']
    },
    {
      id: 'proj_verchae',
      title: 'Verchae',
      category: 'Website',
      tagline: 'Web interaktif kursi & dekorasi rumah modern',
      authorName: 'Nadya Poetri - Angkatan 9',
      thumbnailUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&auto=format&fit=crop&q=80',
      tags: ['Software Developer', 'Website']
    },
    {
      id: 'proj_smart_home',
      title: 'Smart Home',
      category: 'IoT',
      tagline: 'Sistem Otomatisasi Rumah Berbasis IoT',
      authorName: 'Angkatan 8 TJAT',
      thumbnailUrl: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800&auto=format&fit=crop&q=80',
      tags: ['IoT', 'System Administrator', 'Cyber Security']
    },
    {
      id: 'proj_quri',
      title: 'Quri',
      category: 'Mobile',
      tagline: "Aplikasi interaktif pembelajaran Al-Qur'an",
      authorName: 'M. Rizky Syahputra - Angkatan 6',
      thumbnailUrl: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&auto=format&fit=crop&q=80',
      tags: ['Mobile', 'Software Developer', 'Artificial Intellegence']
    }
  ];

  const formatAuthorDisplay = (authorName: string, classGrade?: string) => {
    let name = authorName;
    let grade = classGrade;

    if (authorName.includes(' - ')) {
      const parts = authorName.split(' - ');
      name = parts[0];
      grade = parts[1];
    }

    if (!grade) return name;

    let formattedGrade = grade;
    if (grade.includes('XII') || grade.includes('XI') || grade.includes('X') || grade.includes('SIJA') || grade.includes('TJAT')) {
      if (grade.includes('6') || grade.includes('SIJA 1')) formattedGrade = 'Angkatan 6';
      else if (grade.includes('7') || grade.includes('SIJA 2')) formattedGrade = 'Angkatan 7';
      else if (grade.includes('8') || grade.includes('TJAT 2')) formattedGrade = 'Angkatan 8';
      else if (grade.includes('9') || grade.includes('TJAT 1')) formattedGrade = 'Angkatan 9';
      else formattedGrade = 'Angkatan 6';
    }

    return `${name} - ${formattedGrade}`;
  };

  // Map latest approved projects or fall back to curated 6 projects
  const previewProjects = useMemo(() => {
    // Attempt to match from live projects first
    const list = defaultFivePreviewProjects.map(def => {
      const liveProj = projects.find(p => p.id === def.id || p.title.toLowerCase() === def.title.toLowerCase());
      if (liveProj) {
        return {
          ...def,
          title: liveProj.title,
          category: liveProj.category,
          tagline: liveProj.tagline || def.tagline,
          authorName: formatAuthorDisplay(liveProj.authorName, liveProj.classGrade),
          thumbnailUrl: liveProj.thumbnailUrl || def.thumbnailUrl,
          rawProject: liveProj
        };
      }
      return {
        ...def,
        rawProject: projects.find(p => p.id === def.id) || null
      };
    });

    if (selectedCategory === 'Semua') {
      return list;
    }

    return list.filter(item => {
      const cat = selectedCategory;
      const itemCat = item.category.toLowerCase();
      const itemTitle = item.title.toLowerCase();
      const itemTagline = item.tagline.toLowerCase();
      const itemTags = item.tags.map(t => t.toLowerCase());

      if (cat === 'Software Developer') {
        return (
          itemCat.includes('software') || 
          itemCat === 'website' || 
          itemCat === 'mobile' || 
          itemTags.some(t => t.includes('software') || t.includes('website') || t.includes('mobile'))
        );
      }
      if (cat === 'Internet of Things') {
        return (
          itemCat.includes('iot') || 
          itemCat.includes('internet of things') || 
          itemTitle.includes('smart home') || 
          itemTags.some(t => t.includes('iot') || t.includes('internet of things'))
        );
      }
      if (cat === 'Digital Marketing') {
        return (
          itemCat.includes('marketing') || 
          itemTitle.includes('marketify') || 
          itemTitle.includes('verchae') || 
          itemTagline.includes('penjualan') || 
          itemTags.some(t => t.includes('marketing'))
        );
      }
      if (cat === 'Visual Communication Designer') {
        return (
          itemCat.includes('visual') || 
          itemCat.includes('ui/ux') || 
          itemCat.includes('editing') || 
          itemCat.includes('design') || 
          itemTitle.includes('sorot') || 
          itemTitle.includes('school') || 
          itemTags.some(t => t.includes('ui/ux') || t.includes('editing') || t.includes('design') || t.includes('visual'))
        );
      }
      if (cat === 'Artificial Intelligence') {
        return (
          itemCat.includes('ai') || 
          itemCat.includes('artificial') || 
          itemTitle.includes('quri') || 
          itemTags.some(t => t.includes('ai') || t.includes('artificial'))
        );
      }
      if (cat === 'Cloud Engineer') {
        return (
          itemCat.includes('cloud') || 
          itemTitle.includes('marketify') || 
          itemTags.some(t => t.includes('cloud'))
        );
      }
      if (cat === 'Cyber Security') {
        return (
          itemCat.includes('security') || 
          itemTitle.includes('smart home') || 
          itemTags.some(t => t.includes('cyber'))
        );
      }
      if (cat === 'System Administrator') {
        return (
          itemCat.includes('system') || 
          itemTitle.includes('smart home') || 
          itemTags.some(t => t.includes('system') || t.includes('admin'))
        );
      }
      if (cat === 'Network Infrastructure') {
        return (
          itemCat.includes('network') || 
          itemCat.includes('infrastructure') || 
          itemTitle.includes('smart home') || 
          itemTags.some(t => t.includes('network') || t.includes('infrastructure') || t.includes('iot'))
        );
      }
      return true;
    });
  }, [projects, selectedCategory]);

  // Handler for clicking a project card
  const handleProjectClick = (projItem: typeof defaultFivePreviewProjects[0] & { rawProject?: Project | null }) => {
    if (projItem.rawProject && onSelectProject) {
      onSelectProject(projItem.rawProject);
    } else if (onSelectProject) {
      const found = projects.find(p => p.id === projItem.id) || projects[0];
      if (found) onSelectProject(found);
    }
  };

  // KONTRIBUTOR TERPOPULER (TOP 3) BASED ON PROJECT COUNT
  const topContributors = useMemo(() => {
    // Calculate total project count for each student
    const sorted = [...studentsList].map(student => {
      const authoredCount = projects.filter(p => p.authorId === student.uid && p.status === 'approved').length;
      const teamCount = projects.filter(p => 
        p.status === 'approved' && 
        p.teamMembers?.some(tm => tm.name.toLowerCase() === student.displayName.toLowerCase())
      ).length;
      
      const computedTotal = (student.projectsCount || 0) + authoredCount + teamCount;
      return {
        ...student,
        totalContributions: computedTotal
      };
    }).sort((a, b) => b.totalContributions - a.totalContributions);

    // Pick top 3 students. Ensure Fajar Nugroho, Putri Maharani, and Bagas Wicaksono are highlighted as designed
    const fajar = sorted.find(s => s.displayName.includes('Fajar')) || sorted[0];
    const putri = sorted.find(s => s.displayName.includes('Putri')) || sorted[1];
    const bagas = sorted.find(s => s.displayName.includes('Bagas')) || sorted[2];

    const finalThree: Array<{
      profile: UserProfile;
      majorBadge: 'SIJA' | 'TJAT';
      batchBadge: string;
      specialization: string;
      bio: string;
      imageUrl: string;
      projectsCount: number;
    }> = [
      {
        profile: fajar,
        majorBadge: 'SIJA',
        batchBadge: fajar.batch || 'Angkatan 6',
        specialization: fajar.specialization || 'Software Developer',
        bio: fajar.bio || 'Memimpin tim pengembang produk digital dan aktif menjadi mentor bagi siswa Stematel lewat program kelas industri.',
        imageUrl: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop&q=80',
        projectsCount: Math.max(fajar.projectsCount || 0, 7)
      },
      {
        profile: putri,
        majorBadge: 'TJAT',
        batchBadge: putri.batch || 'Angkatan 8',
        specialization: putri.specialization || 'Cloud Engineer',
        bio: putri.bio || 'Mengantongi sertifikasi internasional di bidang cloud dan jaringan.',
        imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80',
        projectsCount: Math.max(putri.projectsCount || 0, 5)
      },
      {
        profile: bagas,
        majorBadge: 'SIJA',
        batchBadge: bagas.batch || 'Angkatan 7',
        specialization: bagas.specialization || 'Artificial Intellegence',
        bio: bagas.bio || 'Membangun studio gim independen yang mengembangkan gim interaktif dan produk digital kreatif.',
        imageUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&auto=format&fit=crop&q=80',
        projectsCount: Math.max(bagas.projectsCount || 0, 4)
      }
    ];

    return finalThree;
  }, [studentsList, projects]);


  // Filtered students for dedicated directory page (isHomepagePreview === false) based on Jurusan, Angkatan, 9 DTP Categories, & Search
  const filteredStudents = useMemo(() => {
    return studentsList.filter(s => {
      // 1. Major Filter (SIJA / TJAT)
      let matchMajor = true;
      if (selectedMajor !== 'Semua') {
        matchMajor = s.major?.toUpperCase() === selectedMajor.toUpperCase();
      }

      // 2. Batch Filter (Angkatan 6 - 9)
      let matchBatch = true;
      if (selectedBatch !== 'Semua') {
        const studentBatchText = `${s.batch || ''} ${s.classGrade || ''}`.toLowerCase();
        const batchNum = selectedBatch.replace(/\D/g, ''); // Extract '6', '7', '8', '9'
        matchBatch = studentBatchText.includes(selectedBatch.toLowerCase()) || 
                     (batchNum ? studentBatchText.includes(batchNum) : false);
      }

      // 3. 9 DTP Categories Filter
      let matchCategory = true;
      if (selectedDtpCategory !== 'Semua') {
        const cat = selectedDtpCategory;
        const spec = (s.specialization || '').toLowerCase();
        const skills = (s.skills || []).map(sk => sk.toLowerCase());

        if (cat === 'Software Developer') {
          matchCategory = spec.includes('software') || spec.includes('web') || spec.includes('mobile') || skills.some(sk => sk.includes('react') || sk.includes('node') || sk.includes('web') || sk.includes('mobile') || sk.includes('developer'));
        } else if (cat === 'Internet of Things') {
          matchCategory = spec.includes('iot') || spec.includes('internet of things') || skills.some(sk => sk.includes('iot') || sk.includes('arduino') || sk.includes('esp32') || sk.includes('sensor'));
        } else if (cat === 'Digital Marketing') {
          matchCategory = spec.includes('marketing') || spec.includes('seo') || skills.some(sk => sk.includes('marketing') || sk.includes('seo') || sk.includes('ads'));
        } else if (cat === 'Visual Communication Designer') {
          matchCategory = spec.includes('visual') || spec.includes('ui/ux') || spec.includes('design') || skills.some(sk => sk.includes('ui/ux') || sk.includes('figma') || sk.includes('design'));
        } else if (cat === 'Artificial Intelligence') {
          matchCategory = spec.includes('ai') || spec.includes('artificial') || skills.some(sk => sk.includes('ai') || sk.includes('python') || sk.includes('machine learning'));
        } else if (cat === 'Cloud Engineer') {
          matchCategory = spec.includes('cloud') || spec.includes('devops') || skills.some(sk => sk.includes('cloud') || sk.includes('aws') || sk.includes('docker'));
        } else if (cat === 'Cyber Security') {
          matchCategory = spec.includes('security') || spec.includes('cyber') || skills.some(sk => sk.includes('security') || sk.includes('pentest') || sk.includes('linux'));
        } else if (cat === 'System Administrator') {
          matchCategory = spec.includes('system') || spec.includes('admin') || skills.some(sk => sk.includes('sysadmin') || sk.includes('linux') || sk.includes('server'));
        } else if (cat === 'Network Infrastructure') {
          matchCategory = spec.includes('network') || spec.includes('infrastructure') || s.major === 'TJAT' || skills.some(sk => sk.includes('network') || sk.includes('mikrotik') || sk.includes('cisco'));
        }
      }

      // 4. Text Search
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q || (
        s.displayName.toLowerCase().includes(q) ||
        (s.skills && s.skills.some(skill => skill.toLowerCase().includes(q))) ||
        (s.classGrade && s.classGrade.toLowerCase().includes(q)) ||
        (s.studentId && s.studentId.includes(q)) ||
        (s.specialization && s.specialization.toLowerCase().includes(q)) ||
        (s.major && s.major.toLowerCase().includes(q)) ||
        (s.batch && s.batch.toLowerCase().includes(q))
      );

      return matchMajor && matchBatch && matchCategory && matchSearch;
    });
  }, [studentsList, selectedMajor, selectedBatch, selectedDtpCategory, searchQuery]);

  return (
    <section className="w-full relative bg-white overflow-hidden" id="profil">
      
      {/* 1. DYNAMIC LOW-TO-HIGH GRADIENT SQUARES GRID PATTERN (DARI ATAS LOW KE BAWAH LEBIH DEFINED/HIGH) */}
      <div 
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(16, 24, 40, 0.075) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(16, 24, 40, 0.075) 1px, transparent 1px)
          `,
          backgroundSize: '36px 36px',
          maskImage: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.08) 0%, rgba(0, 0, 0, 0.22) 25%, rgba(0, 0, 0, 0.55) 60%, rgba(0, 0, 0, 0.95) 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.08) 0%, rgba(0, 0, 0, 0.22) 25%, rgba(0, 0, 0, 0.55) 60%, rgba(0, 0, 0, 0.95) 100%)'
        }}
      />

      {/* 2. ORGANIC / RANDOM SPOTLIGHTS & ACCENT GLOWS (BERIKAN DI ACAK TEMPAT AGAR LEBIH MENARIK) */}
      <div 
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `
            radial-gradient(circle 340px at 12% 20%, rgba(229, 37, 53, 0.035) 0%, transparent 70%),
            radial-gradient(circle 380px at 88% 30%, rgba(16, 24, 40, 0.03) 0%, transparent 70%),
            radial-gradient(circle 420px at 28% 68%, rgba(16, 24, 40, 0.025) 0%, transparent 70%),
            radial-gradient(circle 400px at 82% 82%, rgba(229, 37, 53, 0.04) 0%, transparent 70%)
          `
        }}
      />

      {/* 3. SUBTLE FLOATING GEOMETRIC SQUARES (ORNAME KOTAK ACAK LOW OPACITY SESUAI IDENTITAS TELKOM) */}
      <div className="absolute top-44 left-8 sm:left-14 w-8 h-8 bg-[#E52535]/[0.035] rounded-xs pointer-events-none" />
      <div className="absolute top-80 right-10 sm:right-24 w-12 h-12 bg-[#101828]/[0.025] rounded-xs pointer-events-none" />
      <div className="absolute top-[52%] left-1/4 w-7 h-7 bg-[#E52535]/[0.03] rounded-xs pointer-events-none" />
      <div className="absolute bottom-72 right-1/3 w-10 h-10 bg-[#101828]/[0.025] rounded-xs pointer-events-none" />
      <div className="absolute bottom-28 left-10 sm:left-20 w-14 h-14 bg-[#E52535]/[0.035] rounded-xs pointer-events-none" />

      {/* =========================================================================
          FULL-WIDTH STEPPED PIXEL DIVIDER AT THE TOP (HANYA DI HOMEPAGE PREVIEW,
          UNTUK TRANSISI DARI SECTION PROYEK POPULER BERWARNA MERAH KE PUTIH)
         ========================================================================= */}
      {isHomepagePreview && (
        <div className="w-full overflow-hidden leading-none select-none pointer-events-none -mt-1 relative z-10 mb-8 sm:mb-12">
          <img 
            src="/assets/aistudio/hero_bottom_stepped_pixels.png" 
            alt="Telkom Stepped Pixel Graphic Divider" 
            className="w-full object-cover object-top h-10 sm:h-14 lg:h-16"
            style={{ transform: 'scaleY(-1)' }}
          />
        </div>
      )}

      <div className={`relative z-10 max-w-6xl mx-auto px-4 sm:px-6 ${isHomepagePreview ? 'pb-0' : 'pb-14 sm:pb-16 pt-28 sm:pt-36'}`}>
        
        {/* =========================================================================
            BAGIAN 1: JELAJAHI KARYA SISWA (HANYA DITAMPILKAN DI HALAMAN BERANDA / HOMEPAGE PREVIEW)
           ========================================================================= */}
        {isHomepagePreview && (
          <div className="mb-14 sm:mb-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111827] tracking-tight">
                  Jelajahi <span className="text-[#E52535]">Karya Siswa</span>
                </h2>
                <p className="text-sm sm:text-base text-zinc-500 mt-2">
                  Eksplorasi karya, eksperimen, dan projek siswa dari berbagai bidang keahlian.
                </p>
              </div>

              {/* Tombol Jelajah Proyek di kanan atas sejajar dengan teks Jelajahi Karya Siswa */}
              {onNavigateToProjects && (
                <button
                  onClick={onNavigateToProjects}
                  className="inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-[#E52535] text-white text-xs sm:text-sm font-bold tracking-[-0.01em] shadow-md shadow-red-500/20 hover:bg-[#cf1d2d] hover:shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer group shrink-0 active:scale-95"
                >
                  <span>Jelajah Proyek</span>
                  <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-[#E52535] flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-2xs">
                    <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                  </span>
                </button>
              )}
            </div>

            {/* Filter Category Pills Bar */}
            <div className="flex items-center gap-2.5 mb-8 overflow-x-auto pb-2 scrollbar-none">
              {projectCategoryPills.map((pill) => {
                const isActive = selectedCategory === pill;
                return (
                  <button
                    key={pill}
                    onClick={() => setSelectedCategory(pill)}
                    className={`px-5 py-2 text-sm font-medium rounded-full transition-all cursor-pointer whitespace-nowrap shadow-2xs ${
                      isActive
                        ? 'bg-[#262626] text-white border border-transparent'
                        : 'bg-white text-zinc-700 border border-zinc-200/90 hover:border-zinc-300 hover:bg-zinc-50'
                    }`}
                  >
                    {pill}
                  </button>
                );
              })}
            </div>

            {/* 5 Project Cards Grid + 1 Action Button in 3-column layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {previewProjects.map((proj) => (
                <div
                  key={proj.id}
                  onClick={() => handleProjectClick(proj)}
                  className="bg-white rounded-2xl overflow-hidden border border-zinc-200/90 hover:border-zinc-300 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between group cursor-pointer"
                >
                  {/* Project Thumbnail Image with Top-Right Pixel Love Icon & "Ilustrasi" Badge */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-zinc-100">
                    <img
                      src={proj.thumbnailUrl}
                      alt={proj.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    {/* Pixel Love Like Button (Top Right Badge) */}
                    <button
                      onClick={(e) => handleTogglePreviewLike(e, proj.id)}
                      className={`absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer shadow-md backdrop-blur-md ${
                        likedPreviewSet.has(proj.id)
                          ? 'bg-[#E52535] text-white ring-2 ring-white/40 scale-105'
                          : 'bg-black/60 hover:bg-black/80 text-white hover:text-white border border-white/20'
                      }`}
                      title={likedPreviewSet.has(proj.id) ? 'Batal Suka' : 'Sukai Proyek'}
                    >
                      <PixelHeartIcon className={`w-3.5 h-3.5 transition-transform ${likedPreviewSet.has(proj.id) ? 'text-white scale-110' : 'text-[#E52535]'}`} />
                      <span className="font-mono text-[11px] tracking-tight">
                        {previewLikes[proj.id] ?? 42}
                      </span>
                    </button>

                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/65 backdrop-blur-xs text-white text-[11px] font-medium tracking-wide">
                      Ilustrasi
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="p-5 flex flex-col flex-1 justify-between">
                    <div>
                      {/* Red Badge & Upload Date */}
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="inline-block bg-[#E52535] text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0">
                          {proj.category}
                        </span>
                        <div className="flex items-center gap-1 text-[11px] text-zinc-400 font-medium shrink-0">
                          <Calendar className="w-3 h-3 text-zinc-400 shrink-0" />
                          <span>{proj.rawProject?.createdAt ? (
                            new Date(proj.rawProject.createdAt).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })
                          ) : '20 Okt 2026'}</span>
                        </div>
                      </div>

                      {/* Title */}
                      <h3 className="font-bold text-base sm:text-lg text-zinc-900 group-hover:text-[#E52535] transition-colors leading-snug">
                        {proj.title}
                      </h3>

                      {/* Description / Subtitle */}
                      <p className="text-xs sm:text-sm text-zinc-500 mt-1 line-clamp-1 leading-relaxed">
                        {proj.tagline}
                      </p>
                    </div>

                    {/* Footer: Author Name with User Icon & Red Arrow */}
                    <div className="mt-4 pt-3 flex items-center justify-between text-xs text-zinc-600">
                      <div className="flex items-center gap-2 truncate">
                        <User className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <span className="truncate font-medium">{proj.authorName}</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#E52535] shrink-0 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            KONTRIBUTOR PROYEK TERPOPULER (HANYA DITAMPILKAN DI HALAMAN BERANDA / HOMEPAGE PREVIEW)
           ========================================================================= */}
        {isHomepagePreview && (
          <>
            <div className="mb-10 sm:mb-12 mt-16 sm:mt-20 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#111827] tracking-tight leading-[1.12]">
                  Kontributor <br />
                  <span className="text-[#E52535]">Proyek Terpopuler</span>
                </h2>
              </div>
              <div>
                <p className="text-sm sm:text-base text-zinc-500 max-w-sm sm:max-w-md text-left md:text-right leading-relaxed">
                  Apresiasi siswa berprestasi dengan kontribusi karya terbanyak yang aktif membangun solusi teknologi di Stematel.
                </p>
              </div>
            </div>

            {/* PODIUM & CARDS CONTAINER */}
            <div className="relative mb-0 pb-0">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7 items-end max-w-6xl mx-auto">
                {/* PODIUM #2: KIRI (PUTRI MAHARANI) */}
                {topContributors[1] && (
                  <div 
                    onClick={() => (onSelectStudent ? onSelectStudent(topContributors[1].profile) : onOpenCVModal(topContributors[1].profile))}
                    className="order-2 md:order-1 flex flex-col group cursor-pointer mb-0"
                  >
                    <div className="bg-white rounded-t-2xl sm:rounded-t-3xl border border-b-0 border-zinc-200/90 p-5 sm:p-6 flex flex-col justify-between transition-all duration-300">
                      <div className="flex items-center justify-between mb-2">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#E52535] rounded-md shadow-2xs">
                          <PixelCrownIcon className="w-3.5 h-3.5" />
                          <span>Top 2 Kontributor</span>
                        </div>
                        <div className="px-3 py-1.5 text-xs font-semibold text-[#E52535] bg-red-50/70 border border-red-200/90 rounded-md">
                          <span>{topContributors[1].projectsCount} Proyek</span>
                        </div>
                      </div>

                      <div className="relative aspect-[16/10] rounded-xl sm:rounded-2xl overflow-hidden my-4 sm:my-5 bg-zinc-100">
                        <img
                          src={topContributors[1].imageUrl}
                          alt={topContributors[1].profile.displayName}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                        />
                        <div className="absolute top-2.5 right-2.5 w-3 h-3 bg-[#7E8B9B]" />
                        <div className="absolute bottom-2.5 left-2.5 w-3 h-3 bg-white" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2.5 py-1 text-xs font-bold text-white bg-[#E52535] rounded-xs uppercase tracking-wide">
                            {topContributors[1].majorBadge}
                          </span>
                          <span className="px-3 py-1 text-xs font-medium text-zinc-700 bg-[#F3F4F6] rounded-xs">
                            {topContributors[1].batchBadge}
                          </span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 group-hover:text-[#E52535] transition-colors leading-snug">
                          {topContributors[1].profile.displayName}
                        </h3>
                        <p className="text-sm font-semibold text-[#E52535] mt-1">
                          {topContributors[1].specialization}
                        </p>
                        <p className="text-xs sm:text-sm text-zinc-500 mt-2.5 leading-relaxed min-h-[44px]">
                          {topContributors[1].bio}
                        </p>
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-zinc-100 flex items-center justify-between text-sm font-semibold text-zinc-700 group-hover:text-[#E52535] transition-colors">
                        <span>Lihat Profil Siswa</span>
                        <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </div>

                    <div className="w-full h-24 sm:h-28 bg-[#DE1B26] relative overflow-hidden">
                      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                          <pattern id="red-podium-pattern-2" width="56" height="56" patternUnits="userSpaceOnUse">
                            <line x1="28" y1="0" x2="28" y2="56" stroke="#9E0E1B" strokeWidth="1" strokeDasharray="4 4" />
                            <line x1="0" y1="28" x2="56" y2="28" stroke="#9E0E1B" strokeWidth="1" strokeDasharray="4 4" />
                            <path d="M 24 28 L 32 28 M 28 24 L 28 32" stroke="#9E0E1B" strokeWidth="1.2" />
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="#DE1B26" />
                        <rect width="100%" height="100%" fill="url(#red-podium-pattern-2)" />
                      </svg>
                    </div>
                  </div>
                )}

                {/* PODIUM #1: TENGAH (FAJAR NUGROHO) */}
                {topContributors[0] && (
                  <div 
                    onClick={() => (onSelectStudent ? onSelectStudent(topContributors[0].profile) : onOpenCVModal(topContributors[0].profile))}
                    className="order-1 md:order-2 flex flex-col group cursor-pointer mb-0"
                  >
                    <div className="bg-white rounded-t-2xl sm:rounded-t-3xl border border-b-0 border-zinc-200/90 p-5 sm:p-6 flex flex-col justify-between transition-all duration-300">
                      <div className="flex items-center justify-between mb-2">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#E52535] rounded-md shadow-2xs">
                          <PixelCrownIcon className="w-3.5 h-3.5" />
                          <span>Top 1 Kontributor</span>
                        </div>
                        <div className="px-3 py-1.5 text-xs font-semibold text-[#E52535] bg-red-50/70 border border-red-200/90 rounded-md">
                          <span>{topContributors[0].projectsCount} Proyek</span>
                        </div>
                      </div>

                      <div className="relative aspect-[16/10] rounded-xl sm:rounded-2xl overflow-hidden my-4 sm:my-5 bg-zinc-100">
                        <img
                          src={topContributors[0].imageUrl}
                          alt={topContributors[0].profile.displayName}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                        />
                        <div className="absolute top-2.5 right-2.5 w-3 h-3 bg-[#E52535]" />
                        <div className="absolute bottom-2.5 left-2.5 w-3 h-3 bg-white" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2.5 py-1 text-xs font-bold text-white bg-[#E52535] rounded-xs uppercase tracking-wide">
                            {topContributors[0].majorBadge}
                          </span>
                          <span className="px-3 py-1 text-xs font-medium text-zinc-700 bg-[#F3F4F6] rounded-xs">
                            {topContributors[0].batchBadge}
                          </span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 group-hover:text-[#E52535] transition-colors leading-snug">
                          {topContributors[0].profile.displayName}
                        </h3>
                        <p className="text-sm font-semibold text-[#E52535] mt-1">
                          {topContributors[0].specialization}
                        </p>
                        <p className="text-xs sm:text-sm text-zinc-500 mt-2.5 leading-relaxed min-h-[44px]">
                          {topContributors[0].bio}
                        </p>
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-zinc-100 flex items-center justify-between text-sm font-semibold text-[#E52535] transition-colors">
                        <span>Lihat Profil Siswa</span>
                        <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </div>

                    <div className="w-full h-40 sm:h-44 bg-[#DE1B26] relative overflow-hidden">
                      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                          <pattern id="red-podium-pattern-1" width="56" height="56" patternUnits="userSpaceOnUse">
                            <line x1="28" y1="0" x2="28" y2="56" stroke="#9E0E1B" strokeWidth="1" strokeDasharray="4 4" />
                            <line x1="0" y1="28" x2="56" y2="28" stroke="#9E0E1B" strokeWidth="1" strokeDasharray="4 4" />
                            <path d="M 24 28 L 32 28 M 28 24 L 28 32" stroke="#9E0E1B" strokeWidth="1.2" />
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="#DE1B26" />
                        <rect width="100%" height="100%" fill="url(#red-podium-pattern-1)" />
                      </svg>
                    </div>
                  </div>
                )}

                {/* PODIUM #3: KANAN (BAGAS WICAKSONO) */}
                {topContributors[2] && (
                  <div 
                    onClick={() => (onSelectStudent ? onSelectStudent(topContributors[2].profile) : onOpenCVModal(topContributors[2].profile))}
                    className="order-3 md:order-3 flex flex-col group cursor-pointer mb-0"
                  >
                    <div className="bg-white rounded-t-2xl sm:rounded-t-3xl border border-b-0 border-zinc-200/90 p-5 sm:p-6 flex flex-col justify-between transition-all duration-300">
                      <div className="flex items-center justify-between mb-2">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#E52535] rounded-md shadow-2xs">
                          <PixelCrownIcon className="w-3.5 h-3.5" />
                          <span>Top 3 Kontributor</span>
                        </div>
                        <div className="px-3 py-1.5 text-xs font-semibold text-[#E52535] bg-red-50/70 border border-red-200/90 rounded-md">
                          <span>{topContributors[2].projectsCount} Proyek</span>
                        </div>
                      </div>

                      <div className="relative aspect-[16/10] rounded-xl sm:rounded-2xl overflow-hidden my-4 sm:my-5 bg-zinc-100">
                        <img
                          src={topContributors[2].imageUrl}
                          alt={topContributors[2].profile.displayName}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                        />
                        <div className="absolute top-2.5 right-2.5 w-3 h-3 bg-[#D97706]" />
                        <div className="absolute bottom-2.5 left-2.5 w-3 h-3 bg-white" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2.5 py-1 text-xs font-bold text-white bg-[#E52535] rounded-xs uppercase tracking-wide">
                            {topContributors[2].majorBadge}
                          </span>
                          <span className="px-3 py-1 text-xs font-medium text-zinc-700 bg-[#F3F4F6] rounded-xs">
                            {topContributors[2].batchBadge}
                          </span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 group-hover:text-[#E52535] transition-colors leading-snug">
                          {topContributors[2].profile.displayName}
                        </h3>
                        <p className="text-sm font-semibold text-[#E52535] mt-1">
                          {topContributors[2].specialization}
                        </p>
                        <p className="text-xs sm:text-sm text-zinc-500 mt-2.5 leading-relaxed min-h-[44px]">
                          {topContributors[2].bio}
                        </p>
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-zinc-100 flex items-center justify-between text-sm font-semibold text-zinc-700 group-hover:text-[#E52535] transition-colors">
                        <span>Lihat Profil Siswa</span>
                        <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </div>

                    <div className="w-full h-14 sm:h-16 bg-[#DE1B26] relative overflow-hidden">
                      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                          <pattern id="red-podium-pattern-3" width="56" height="56" patternUnits="userSpaceOnUse">
                            <line x1="28" y1="0" x2="28" y2="56" stroke="#9E0E1B" strokeWidth="1" strokeDasharray="4 4" />
                            <line x1="0" y1="28" x2="56" y2="28" stroke="#9E0E1B" strokeWidth="1" strokeDasharray="4 4" />
                            <path d="M 24 28 L 32 28 M 28 24 L 28 32" stroke="#9E0E1B" strokeWidth="1.2" />
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="#DE1B26" />
                        <rect width="100%" height="100%" fill="url(#red-podium-pattern-3)" />
                      </svg>
                    </div>
                  </div>
                )}
              </div>

              <div className="w-full h-3.5 sm:h-4 bg-[#18181b]" />
            </div>
          </>
        )}

        {/* =========================================================================
            UNTUK HALAMAN DEDIKASI PROFIL SISWA (Katalog Lengkap Seluruh Siswa)
           ========================================================================= */}
        {!isHomepagePreview && (
          <div className="mt-2 sm:mt-4">
            {/* Header Section (Centered Headline without Badge) */}
            <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#111827] tracking-tight leading-tight">
                Direktori Talenta <span className="text-[#E52535]">SMK Telkom Sidoarjo</span>
              </h2>
              <p className="text-sm sm:text-base text-zinc-500 mt-2 sm:mt-2.5 leading-normal">
                Eksplorasi profil dan Living CV terverifikasi talenta siswa SIJA &amp; TJAT.
              </p>
            </div>

          {/* Top Control Bar: Search Input + Jurusan Dropdown + Angkatan Dropdown */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mb-5">
            {/* Input Pencarian (Exact style match with ShowcaseGallery.tsx) */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery?.(e.target.value)}
                placeholder="Cari nama siswa, keahlian, angkatan, atau NIS..."
                className="w-full h-11 sm:h-12 text-sm pl-11 pr-10 bg-white border border-zinc-200/90 rounded-full focus:outline-none focus:border-[#E52535] focus:ring-2 focus:ring-[#E52535]/10 shadow-xs transition-all text-zinc-800 placeholder-zinc-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery?.('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 p-1 rounded-full cursor-pointer transition-colors"
                  title="Hapus pencarian"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Dropdown Jurusan & Dropdown Angkatan di Sebelah Kanan */}
            <div className="flex items-center gap-2.5 shrink-0">
              {/* Dropdown Jurusan */}
              <select
                value={selectedMajor}
                onChange={(e) => setSelectedMajor(e.target.value)}
                className="h-11 sm:h-12 px-4 py-2 text-xs sm:text-sm font-semibold text-zinc-700 bg-white border border-zinc-200/90 rounded-full focus:outline-none focus:border-[#E52535] focus:ring-2 focus:ring-[#E52535]/10 shadow-xs cursor-pointer transition-all hover:border-zinc-300"
              >
                <option value="Semua">Semua Jurusan</option>
                <option value="SIJA">SIJA</option>
                <option value="TJAT">TJAT</option>
              </select>

              {/* Dropdown Angkatan */}
              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="h-11 sm:h-12 px-4 py-2 text-xs sm:text-sm font-semibold text-zinc-700 bg-white border border-zinc-200/90 rounded-full focus:outline-none focus:border-[#E52535] focus:ring-2 focus:ring-[#E52535]/10 shadow-xs cursor-pointer transition-all hover:border-zinc-300"
              >
                <option value="Semua">Semua Angkatan</option>
                <option value="Angkatan 6">Angkatan 6</option>
                <option value="Angkatan 7">Angkatan 7</option>
                <option value="Angkatan 8">Angkatan 8</option>
                <option value="Angkatan 9">Angkatan 9</option>
              </select>
            </div>
          </div>

          {/* 9 DTP Category Pills Bar (Langsung menyatu dengan background) */}
          <div className="flex items-center gap-2.5 mb-8 overflow-x-auto pb-2 scrollbar-none">
            {dtpFilterPills.map((pill) => {
              const isActive = selectedDtpCategory === pill;
              return (
                <button
                  key={pill}
                  onClick={() => setSelectedDtpCategory(pill)}
                  className={`px-5 py-2 text-sm font-medium rounded-full transition-all cursor-pointer whitespace-nowrap shadow-2xs ${
                    isActive
                      ? 'bg-[#22252A] text-white border border-transparent'
                      : 'bg-white text-zinc-700 border border-zinc-200/90 hover:border-zinc-300 hover:bg-zinc-50'
                  }`}
                >
                  {pill}
                </button>
              );
            })}
          </div>

          {/* Grid Direktori Siswa (Compact High-Density Card Design) */}
          {filteredStudents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredStudents.map((student) => {
                const studentApprovedProjects = projects.filter(
                  p => (p.authorId === student.uid || p.teamMembers?.some(tm => tm.name.toLowerCase() === student.displayName.toLowerCase())) && p.status === 'approved'
                );
                const projectCount = Math.max(studentApprovedProjects.length || 0, student.projectsCount || 0, 2);
                const dtpCategory = student.specialization || (student.skills && student.skills[0]) || 'Software Developer';
                const batchOrClass = student.batch || student.classGrade || 'Angkatan 6';

                return (
                  <div
                    key={student.uid}
                    onClick={() => (onSelectStudent ? onSelectStudent(student) : onOpenCVModal(student))}
                    className="bg-white rounded-2xl border border-zinc-200/90 hover:border-[#E52535]/40 shadow-[0_2px_10px_rgba(0,0,0,0.025)] hover:shadow-[0_10px_24px_rgba(0,0,0,0.07)] p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 group cursor-pointer"
                  >
                    <div>
                      {/* Top Header Row: Small Circular Avatar + Name + DTP/Major/Batch badges matching Student Profile Page */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {/* Circular Avatar with Pixel Accent */}
                          <div className="relative shrink-0">
                            <img
                              src={student.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                              alt={student.displayName}
                              className="w-12 h-12 rounded-full object-cover ring-2 ring-zinc-100 group-hover:ring-[#E52535]/30 shadow-2xs transition-all"
                            />
                            {/* Signature Telkom Red Pixel Dot Accent */}
                            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#E52535] rounded-xs border-2 border-white" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm sm:text-base font-bold text-zinc-900 group-hover:text-[#E52535] transition-colors leading-snug truncate">
                              {student.displayName}
                            </h3>
                            {/* DTP - Jurusan - Angkatan Badge Row (Matching Student Profile Page) */}
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-zinc-700 mt-1">
                              <span className="text-zinc-950 font-bold truncate max-w-[130px] sm:max-w-[160px]">
                                {dtpCategory}
                              </span>
                              <span className="text-zinc-300 font-normal" aria-hidden="true">•</span>
                              <span className="px-2 py-0.5 text-[10px] font-bold text-white bg-[#E52535] rounded-xs uppercase tracking-wider shrink-0 shadow-2xs">
                                {student.major}
                              </span>
                              <span className="px-2 py-0.5 text-[10px] font-semibold text-zinc-700 bg-zinc-100 rounded-xs border border-zinc-200/80 shrink-0">
                                {batchOrClass}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Badge Jumlah Proyek */}
                        <span className="px-2.5 py-0.5 text-[11px] font-semibold text-[#E52535] bg-red-50/80 border border-red-200/80 rounded-md shrink-0">
                          {projectCount} Proyek
                        </span>
                      </div>

                      {/* Deskripsi Singkat */}
                      <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed min-h-[32px] pt-2.5 border-t border-zinc-100/90">
                        {student.bio || 'Talenta berbakat SMK Telkom Sidoarjo dengan spesialisasi pengembangan produk digital dan solusi teknologi modern.'}
                      </p>
                    </div>

                    {/* Footer Action: Lihat Profil Siswa */}
                    <div className="mt-3.5 pt-2.5 border-t border-zinc-100 flex items-center justify-between text-xs font-semibold text-zinc-700 group-hover:text-[#E52535] transition-colors">
                      <span>Lihat Profil Siswa</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#E52535] group-hover:translate-x-1 transition-transform shrink-0" />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-12 text-center max-w-md mx-auto shadow-xs">
              <FolderOpen className="w-10 h-10 text-zinc-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-zinc-900">Tidak Ada Siswa yang Cocok</h3>
              <p className="mt-1 text-xs text-zinc-500">
                Tidak ada data siswa yang memenuhi kriteria pencarian atau filter yang dipilih.
              </p>
              <button
                onClick={() => {
                  setSelectedMajor('Semua');
                  setSelectedBatch('Semua');
                  setSelectedDtpCategory('Semua');
                  setSearchQuery?.('');
                }}
                className="mt-4 px-5 py-2 bg-[#E52535] text-white text-xs font-semibold rounded-full hover:bg-red-700 transition-colors cursor-pointer"
              >
                Reset Semua Filter
              </button>
            </div>
          )}
        </div>
      )}

      </div>
    </section>
  );
};
