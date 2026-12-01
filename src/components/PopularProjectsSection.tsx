import React, { useState } from 'react';
import { ArrowUpRight, Calendar, User, X, Sparkles, Award } from 'lucide-react';
import { Project } from '../types';
import { PixelHeartIcon } from './PixelIcons';

interface PopularProjectsSectionProps {
  projects?: Project[];
  onNavigateAllProjects?: () => void;
  onSelectProject?: (project: Project) => void;
  onOpenAuthorProfile?: (authorId: string) => void;
}

export interface PopularCardData {
  id: string;
  badge: string;
  category?: string;
  title: string;
  description: string;
  date: string;
  authorName: string;
  authorClass: string;
  authorAvatar: string;
  authorId?: string;
  image: string;
  fullContent?: string;
  highlights?: string[];
  projectObj?: Project;
}

// 3 Default Curated Popular Projects matching Figma reference design
const DEFAULT_POPULAR_PROJECTS: PopularCardData[] = [
  {
    id: 'popular-faathir-autokhana',
    badge: 'Prestasi',
    category: 'Otomotif & IoT',
    title: 'Dari Perjuangan Lahir Prestasi: Faathir Sabet 3 Gelar Juara 1',
    description: 'Kisah perjuangan Faathir menuju puncak juara Kejurnas Autokhana dengan optimasi telemetri mobil balap berbasis sensor IoT.',
    date: '30 September 2026',
    authorName: 'Faathir Rayyan',
    authorClass: 'Angkatan 8',
    authorAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    authorId: 'siswa_faathir',
    image: '/assets/aistudio/popular_project_faathir.png',
    fullContent: 'Prestasi membanggakan kembali ditorehkan oleh siswa SMK Telkom Sidoarjo, Faathir Rayyan. Ia sukses menyabet 3 gelar Juara 1 sekaligus dalam Kejuaraan Nasional (Kejurnas) Autokhana 2026 berkat ketelitian membaca telemetri mobil dan latihan intensif bersama mentor teknik.',
    highlights: [
      'Juara 1 Kelas Pemula Kejurnas Autokhana',
      'Juara 1 Kategori RWD Pelajar Nasional',
      'Penghargaan Fastest Lap of The Day 2026'
    ]
  },
  {
    id: 'popular-psts-semester-1',
    badge: 'Akademik',
    category: 'Asesmen Keahlian',
    title: 'Sambut PSTS Semester 1: Buktikan Hasil Belajar Terbaikmu!',
    description: 'Simulasi asesmen berbasis portofolio proyek industri nyata untuk membuktikan kompetensi kejuruan seluruh siswa.',
    date: '29 September 2026',
    authorName: 'Tim Kurikulum & Akademik',
    authorClass: 'Kurikulum SIJA & TJAT',
    authorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    authorId: 'guru_kurikulum',
    image: '/assets/aistudio/popular_project_psts.png',
    fullContent: 'Memasuki Penilaian Sumatif Tengah Semester (PSTS) Semester 1, SMK Telkom Sidoarjo menerapkan evaluasi berstandar industri dengan rubrik penilaian komprehensif mulai dari perencanaan, eksekusi kode, hingga presentasi produk.',
    highlights: [
      'Uji Kompetensi Berbasis Proyek Nyata',
      'Standar Penilaian Rubrik Industri 5 Dimensi',
      'Sertifikasi Kelayakan Portofolio Siswa SIJA & TJAT'
    ]
  },
  {
    id: 'popular-ai-agentic-teacher',
    badge: 'Kegiatan',
    category: 'Riset Inovasi AI',
    title: 'Mengakselerasi Pembelajaran Masa Depan Melalui AI Agentic Teacher',
    description: 'Workshop kolaborasi riset guru dan siswa dalam menciptakan agen asisten pintar untuk bimbingan coding mandiri.',
    date: '27 September 2026',
    authorName: 'M. Rizky Syahputra & Tim Lab AI',
    authorClass: 'Angkatan 6',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    authorId: 'siswa_muhammad_rizky',
    image: '/assets/aistudio/popular_project_ai_teacher.png',
    fullContent: 'Penerapan agen AI cerdas otonom (AI Agentic Teacher) di laboratorium sekolah memungkinkan siswa mendapatkan feedback kode realtime, asistensi debugging otomatis, dan simulasi skenario deployment proyek skala besar.',
    highlights: [
      'Autonomous Code Mentor untuk Siswa SIJA & TJAT',
      'Realtime Interactive Debugging Assistance',
      'Kolaborasi Pembelajaran Masa Depan'
    ]
  }
];

export const PopularProjectsSection: React.FC<PopularProjectsSectionProps> = ({
  projects,
  onNavigateAllProjects,
  onSelectProject,
  onOpenAuthorProfile
}) => {
  const [selectedModalItem, setSelectedModalItem] = useState<PopularCardData | null>(null);

  // Likes state map for homepage cards
  const [cardLikes, setCardLikes] = useState<Record<string, number>>({
    'popular-faathir-autokhana': 128,
    'popular-psts-semester-1': 74,
    'popular-ai-agentic-teacher': 95
  });
  const [likedCards, setLikedCards] = useState<Record<string, boolean>>({});

  const handleToggleLike = (e: React.MouseEvent, cardId: string) => {
    e.stopPropagation();
    const isLiked = !!likedCards[cardId];
    setLikedCards(prev => ({ ...prev, [cardId]: !isLiked }));
    setCardLikes(prev => ({
      ...prev,
      [cardId]: (prev[cardId] || 50) + (isLiked ? -1 : 1)
    }));
  };

  // Compute dynamic items: merge uploaded projects if available or use curated items
  const popularCards: PopularCardData[] = React.useMemo(() => {
    if (!projects || projects.length === 0) {
      return DEFAULT_POPULAR_PROJECTS;
    }

    // Look for featured projects from database/props
    const approvedProjects = projects.filter(p => p.status === 'approved' || p.isFeatured);
    if (approvedProjects.length < 3) {
      return DEFAULT_POPULAR_PROJECTS;
    }

    // Map database projects into our dynamic card structure
    return [
      {
        ...DEFAULT_POPULAR_PROJECTS[0],
        title: approvedProjects[0]?.title || DEFAULT_POPULAR_PROJECTS[0].title,
        badge: approvedProjects[0]?.category ? approvedProjects[0].category.split(' ')[0] : DEFAULT_POPULAR_PROJECTS[0].badge,
        category: approvedProjects[0]?.major || 'TJAT',
        description: approvedProjects[0]?.tagline || approvedProjects[0]?.description || DEFAULT_POPULAR_PROJECTS[0].description,
        authorName: approvedProjects[0]?.authorName || DEFAULT_POPULAR_PROJECTS[0].authorName,
        authorClass: approvedProjects[0]?.classGrade || DEFAULT_POPULAR_PROJECTS[0].authorClass,
        authorAvatar: approvedProjects[0]?.authorAvatar || DEFAULT_POPULAR_PROJECTS[0].authorAvatar,
        authorId: approvedProjects[0]?.authorId || DEFAULT_POPULAR_PROJECTS[0].authorId,
        image: approvedProjects[0]?.thumbnailUrl || DEFAULT_POPULAR_PROJECTS[0].image,
        date: approvedProjects[0]?.createdAt ? formatDate(approvedProjects[0].createdAt) : DEFAULT_POPULAR_PROJECTS[0].date,
        projectObj: approvedProjects[0]
      },
      {
        ...DEFAULT_POPULAR_PROJECTS[1],
        title: approvedProjects[1]?.title || DEFAULT_POPULAR_PROJECTS[1].title,
        badge: approvedProjects[1]?.category ? approvedProjects[1].category.split(' ')[0] : DEFAULT_POPULAR_PROJECTS[1].badge,
        category: approvedProjects[1]?.major || 'SIJA',
        description: approvedProjects[1]?.tagline || approvedProjects[1]?.description || DEFAULT_POPULAR_PROJECTS[1].description,
        authorName: approvedProjects[1]?.authorName || DEFAULT_POPULAR_PROJECTS[1].authorName,
        authorClass: approvedProjects[1]?.classGrade || DEFAULT_POPULAR_PROJECTS[1].authorClass,
        authorAvatar: approvedProjects[1]?.authorAvatar || DEFAULT_POPULAR_PROJECTS[1].authorAvatar,
        authorId: approvedProjects[1]?.authorId || DEFAULT_POPULAR_PROJECTS[1].authorId,
        image: approvedProjects[1]?.thumbnailUrl || DEFAULT_POPULAR_PROJECTS[1].image,
        date: approvedProjects[1]?.createdAt ? formatDate(approvedProjects[1].createdAt) : DEFAULT_POPULAR_PROJECTS[1].date,
        projectObj: approvedProjects[1]
      },
      {
        ...DEFAULT_POPULAR_PROJECTS[2],
        title: approvedProjects[2]?.title || DEFAULT_POPULAR_PROJECTS[2].title,
        badge: approvedProjects[2]?.category ? approvedProjects[2].category.split(' ')[0] : DEFAULT_POPULAR_PROJECTS[2].badge,
        category: approvedProjects[2]?.major || 'SIJA',
        description: approvedProjects[2]?.tagline || approvedProjects[2]?.description || DEFAULT_POPULAR_PROJECTS[2].description,
        authorName: approvedProjects[2]?.authorName || DEFAULT_POPULAR_PROJECTS[2].authorName,
        authorClass: approvedProjects[2]?.classGrade || DEFAULT_POPULAR_PROJECTS[2].authorClass,
        authorAvatar: approvedProjects[2]?.authorAvatar || DEFAULT_POPULAR_PROJECTS[2].authorAvatar,
        authorId: approvedProjects[2]?.authorId || DEFAULT_POPULAR_PROJECTS[2].authorId,
        image: approvedProjects[2]?.thumbnailUrl || DEFAULT_POPULAR_PROJECTS[2].image,
        date: approvedProjects[2]?.createdAt ? formatDate(approvedProjects[2].createdAt) : DEFAULT_POPULAR_PROJECTS[2].date,
        projectObj: approvedProjects[2]
      }
    ];
  }, [projects]);

  const featuredCard = popularCards[0];
  const rightCard1 = popularCards[1];
  const rightCard2 = popularCards[2];

  const handleCardClick = (card: PopularCardData) => {
    if (card.projectObj && onSelectProject) {
      onSelectProject(card.projectObj);
    } else if (onSelectProject) {
      const mockProj: Project = {
        id: card.id,
        title: card.title,
        slug: card.id,
        tagline: card.description,
        description: card.fullContent || card.description,
        category: 'Software Developer',
        major: 'SIJA',
        academicYear: '2026/2027 Ganjil',
        classGrade: card.authorClass,
        thumbnailUrl: card.image,
        techStack: [card.badge, 'Inovasi', 'SMK Telkom'],
        status: 'approved',
        isFeatured: true,
        isHeroShowcase: false,
        authorId: card.authorId || 'author_default',
        authorName: card.authorName,
        authorAvatar: card.authorAvatar,
        teamMembers: [],
        mentorId: 'mentor_telkom',
        mentorName: 'Pembimbing Proyek SMK Telkom',
        createdAt: card.date,
        updatedAt: card.date
      };
      onSelectProject(mockProj);
    } else {
      setSelectedModalItem(card);
    }
  };

  return (
    <section 
      id="karya" 
      className="relative w-full bg-[#E91527] overflow-hidden pt-14 sm:pt-16 md:pt-20 pb-10 sm:pb-12 md:pb-14 text-white font-sans selection:bg-white selection:text-[#E91527]"
    >
      {/* 1. ARCHITECTURAL DRAFTING CROSSHAIR & DASHED GRID PATTERN */}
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

      {/* Repeating crosshair SVG pattern */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-15" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="crosshair-pattern-dynamic" width="96" height="96" patternUnits="userSpaceOnUse">
            <path d="M44 48H52M48 44V52" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="square" />
            <path d="M0 48H96M48 0V96" stroke="#FFFFFF" strokeWidth="0.75" strokeDasharray="3 6" opacity="0.4" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#crosshair-pattern-dynamic)" />
      </svg>

      {/* 2. FLOATING PIXEL BLOCKS (Matching Figma aesthetics) */}
      <div className="absolute left-4 sm:left-8 top-12 w-10 h-10 sm:w-12 sm:h-12 bg-[#1A1F2B] rounded-xs shadow-lg pointer-events-none hidden md:block" />
      <div className="absolute left-8 sm:left-14 top-24 w-12 h-12 sm:w-14 sm:h-14 bg-white rounded-xs shadow-lg pointer-events-none hidden md:block" />
      <div className="absolute left-2 sm:left-6 top-36 w-8 h-8 sm:w-9 sm:h-9 bg-white/70 rounded-xs pointer-events-none hidden md:block" />
      <div className="absolute left-6 sm:left-12 bottom-20 w-10 h-10 sm:w-11 sm:h-11 bg-white rounded-xs shadow-md pointer-events-none hidden md:block" />
      <div className="absolute left-16 sm:left-24 bottom-10 w-9 h-9 sm:w-10 sm:h-10 bg-white/60 rounded-xs pointer-events-none hidden md:block" />

      <div className="absolute right-12 sm:right-20 top-10 w-11 h-11 sm:w-12 sm:h-12 bg-white/40 rounded-xs pointer-events-none hidden md:block" />
      <div className="absolute right-4 sm:right-10 top-20 w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-xs shadow-lg pointer-events-none hidden md:block" />
      <div className="absolute right-6 sm:right-14 bottom-28 w-11 h-11 sm:w-12 sm:h-12 bg-white rounded-xs shadow-md pointer-events-none hidden md:block" />
      <div className="absolute right-16 sm:right-28 bottom-12 w-9 h-9 sm:w-10 sm:h-10 bg-[#1A1F2B] rounded-xs shadow-lg pointer-events-none hidden md:block" />

      {/* 3. MAIN SECTION CONTAINER */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* SECTION HEADER: Title & Lihat Semua Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8 sm:mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-extrabold text-white tracking-tight leading-tight">
              Proyek Terpopuler Minggu Ini
            </h2>
          </div>

          {/* "Lihat Semua" Pill Button with Red Circle Arrow */}
          {onNavigateAllProjects && (
            <button
              onClick={onNavigateAllProjects}
              className="group self-start sm:self-auto inline-flex items-center gap-3 bg-white hover:bg-zinc-50 text-zinc-900 font-bold text-sm sm:text-base px-5 sm:px-6 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer active:scale-95"
            >
              <span>Lihat Semua</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#E52535] text-white flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-xs">
                <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
              </div>
            </button>
          )}
        </div>

        {/* 4. THREE POPULAR PROJECTS GRID: 1 Big Left + 2 Stacked Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          
          {/* ======================================================== */}
          {/* CARD 1: FEATURED BIG CARD (Faathir / Prestasi) - 7 COLS  */}
          {/* ======================================================== */}
          <div className="lg:col-span-7 flex flex-col">
            <div
              onClick={() => handleCardClick(featuredCard)}
              className="group relative flex-1 w-full bg-[#11141D] rounded-[24px] sm:rounded-[28px] overflow-hidden cursor-pointer shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-red-950/40 min-h-[480px] sm:min-h-[520px] lg:min-h-[560px] flex flex-col justify-end"
              role="button"
              tabIndex={0}
              aria-label={featuredCard.title}
            >
              {/* Background Photography Image */}
              <img
                src={featuredCard.image}
                alt={featuredCard.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Dark Gradient Overlay for optimal readability */}
              <div className="absolute inset-x-0 bottom-0 h-4/5 bg-gradient-to-t from-black via-black/85 to-transparent pointer-events-none" />

              {/* Top-Right Action Buttons: Pixel Love Badge & Glassmorphic Circle Arrow */}
              <div className="absolute top-4 right-4 sm:top-5 sm:right-5 z-20 flex items-center gap-2">
                <button
                  onClick={(e) => handleToggleLike(e, featuredCard.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer shadow-md backdrop-blur-md ${
                    likedCards[featuredCard.id]
                      ? 'bg-[#E52535] text-white ring-2 ring-white/40 scale-105'
                      : 'bg-black/50 hover:bg-black/80 text-white border border-white/20'
                  }`}
                  title={likedCards[featuredCard.id] ? 'Batal Suka' : 'Sukai Proyek'}
                >
                  <PixelHeartIcon className={`w-3.5 h-3.5 ${likedCards[featuredCard.id] ? 'text-white scale-110' : 'text-[#E52535]'}`} />
                  <span className="font-mono text-[11px]">{cardLikes[featuredCard.id] || 128}</span>
                </button>

                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all duration-300 shadow-md group-hover:bg-white group-hover:text-[#E91527] group-hover:scale-110 group-hover:border-white group-hover:shadow-xl">
                  <ArrowUpRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>

              {/* DYNAMIC CARD CONTENT: BADGE, JUDUL, DESKRIPSI, TANGGAL & UPLOADER */}
              <div className="relative z-10 p-6 sm:p-8 flex flex-col justify-end">
                
                {/* 1. BADGE DINAMIS (Hanya badge utama, tanpa badge jurusan/kelas) */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="inline-flex items-center px-3.5 py-1 bg-[#E52535] text-white text-xs font-bold rounded-full tracking-wide shadow-xs uppercase">
                    {featuredCard.badge}
                  </span>
                </div>

                {/* 2. JUDUL DINAMIS */}
                <h3 className="text-xl sm:text-2xl lg:text-[28px] font-extrabold text-white leading-snug tracking-tight mb-2.5 group-hover:text-red-100 transition-colors">
                  {featuredCard.title}
                </h3>

                {/* 3. DESKRIPSI DINAMIS */}
                <p className="text-zinc-200 text-sm sm:text-base leading-relaxed line-clamp-2 mb-5 font-normal">
                  {featuredCard.description}
                </p>

                {/* 4. TANGGAL & 5. NAMA YANG PUNYA UPLOAD PROYEK */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/20 text-xs sm:text-sm">
                  
                  {/* Uploader (Nama Pengunggah Proyek & Kelas) */}
                  <div 
                    className="flex items-center gap-3 cursor-pointer group/author"
                    onClick={(e) => {
                      if (featuredCard.authorId && onOpenAuthorProfile) {
                        e.stopPropagation();
                        onOpenAuthorProfile(featuredCard.authorId);
                      }
                    }}
                  >
                    <img
                      src={featuredCard.authorAvatar}
                      alt={featuredCard.authorName}
                      className="w-9 h-9 rounded-full object-cover shadow-xs group-hover/author:ring-2 group-hover/author:ring-[#E52535] transition-all"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white text-sm group-hover/author:text-red-200 transition-colors">
                          {featuredCard.authorName}
                        </span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Terverifikasi" />
                      </div>
                      {featuredCard.authorClass && (
                        <p className="text-xs text-white/80 font-medium leading-tight mt-0.5">
                          {featuredCard.authorClass}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Tanggal Upload (Icon Calendar warna Putih) */}
                  <div className="flex items-center gap-1.5 text-white font-medium">
                    <Calendar className="w-4 h-4 text-white" />
                    <span>{featuredCard.date}</span>
                  </div>

                </div>

              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* RIGHT COLUMN: 2 STACKED CARDS (5 COLS)                   */}
          {/* ======================================================== */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            
            {/* ------------------------------------------------------ */}
            {/* CARD 2: Top Right (Akademik / PSTS Semester 1)         */}
            {/* ------------------------------------------------------ */}
            <div
              onClick={() => handleCardClick(rightCard1)}
              className="group relative flex-1 w-full bg-[#11141D] rounded-[22px] sm:rounded-[24px] overflow-hidden cursor-pointer shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-red-950/40 min-h-[250px] sm:min-h-[265px] flex flex-col justify-end"
              role="button"
              tabIndex={0}
              aria-label={rightCard1.title}
            >
              {/* Background Image */}
              <img
                src={rightCard1.image}
                alt={rightCard1.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Dark Gradient Overlay */}
              <div className="absolute inset-x-0 bottom-0 h-4/5 bg-gradient-to-t from-black via-black/85 to-transparent pointer-events-none" />

              {/* Top-Right Action Buttons: Pixel Love Badge & Arrow */}
              <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-20 flex items-center gap-2">
                <button
                  onClick={(e) => handleToggleLike(e, rightCard1.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer shadow-md backdrop-blur-md ${
                    likedCards[rightCard1.id]
                      ? 'bg-[#E52535] text-white ring-2 ring-white/40 scale-105'
                      : 'bg-black/50 hover:bg-black/80 text-white border border-white/20'
                  }`}
                  title={likedCards[rightCard1.id] ? 'Batal Suka' : 'Sukai Proyek'}
                >
                  <PixelHeartIcon className={`w-3.5 h-3.5 ${likedCards[rightCard1.id] ? 'text-white scale-110' : 'text-[#E52535]'}`} />
                  <span className="font-mono text-[11px]">{cardLikes[rightCard1.id] || 74}</span>
                </button>

                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all duration-300 shadow-md group-hover:bg-white group-hover:text-[#E91527] group-hover:scale-110 group-hover:border-white group-hover:shadow-xl">
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>

              {/* DYNAMIC CARD CONTENT */}
              <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-end">
                
                {/* 1. BADGE DINAMIS (Hanya badge utama, tanpa badge jurusan/kelas) */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="inline-flex items-center px-3 py-0.5 bg-[#E52535] text-white text-xs font-bold rounded-full tracking-wide shadow-xs uppercase">
                    {rightCard1.badge}
                  </span>
                </div>

                {/* 2. JUDUL DINAMIS */}
                <h3 className="text-base sm:text-lg lg:text-[19px] font-bold text-white leading-snug tracking-tight mb-1.5 group-hover:text-red-100 transition-colors line-clamp-2">
                  {rightCard1.title}
                </h3>

                {/* 3. DESKRIPSI DINAMIS */}
                <p className="text-zinc-200 text-xs sm:text-sm leading-relaxed line-clamp-1 mb-3.5 font-normal">
                  {rightCard1.description}
                </p>

                {/* 4. TANGGAL & 5. NAMA YANG PUNYA UPLOAD PROYEK & KELAS */}
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/20 text-xs">
                  
                  {/* Uploader Name + Avatar & Kelas */}
                  <div 
                    className="flex items-center gap-2 cursor-pointer group/author"
                    onClick={(e) => {
                      if (rightCard1.authorId && onOpenAuthorProfile) {
                        e.stopPropagation();
                        onOpenAuthorProfile(rightCard1.authorId);
                      }
                    }}
                  >
                    <img
                      src={rightCard1.authorAvatar}
                      alt={rightCard1.authorName}
                      className="w-7 h-7 rounded-full object-cover shadow-xs group-hover/author:ring-2 group-hover/author:ring-[#E52535] transition-all"
                    />
                    <div>
                      <span className="font-semibold text-white block text-xs leading-tight group-hover/author:text-red-200">
                        {rightCard1.authorName}
                      </span>
                      {rightCard1.authorClass && (
                        <p className="text-[11px] text-white/80 font-medium leading-tight mt-0.5">
                          {rightCard1.authorClass}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Tanggal (Icon Calendar warna Putih) */}
                  <div className="flex items-center gap-1.5 text-white font-medium shrink-0">
                    <Calendar className="w-3.5 h-3.5 text-white" />
                    <span>{rightCard1.date}</span>
                  </div>

                </div>

              </div>
            </div>

            {/* ------------------------------------------------------ */}
            {/* CARD 3: Bottom Right (Kegiatan / AI Agentic Teacher)   */}
            {/* ------------------------------------------------------ */}
            <div
              onClick={() => handleCardClick(rightCard2)}
              className="group relative flex-1 w-full bg-[#11141D] rounded-[22px] sm:rounded-[24px] overflow-hidden cursor-pointer shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-red-950/40 min-h-[250px] sm:min-h-[265px] flex flex-col justify-end"
              role="button"
              tabIndex={0}
              aria-label={rightCard2.title}
            >
              {/* Background Image */}
              <img
                src={rightCard2.image}
                alt={rightCard2.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Dark Gradient Overlay */}
              <div className="absolute inset-x-0 bottom-0 h-4/5 bg-gradient-to-t from-black via-black/85 to-transparent pointer-events-none" />

              {/* Top-Right Action Buttons: Pixel Love Badge & Arrow */}
              <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-20 flex items-center gap-2">
                <button
                  onClick={(e) => handleToggleLike(e, rightCard2.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer shadow-md backdrop-blur-md ${
                    likedCards[rightCard2.id]
                      ? 'bg-[#E52535] text-white ring-2 ring-white/40 scale-105'
                      : 'bg-black/50 hover:bg-black/80 text-white border border-white/20'
                  }`}
                  title={likedCards[rightCard2.id] ? 'Batal Suka' : 'Sukai Proyek'}
                >
                  <PixelHeartIcon className={`w-3.5 h-3.5 ${likedCards[rightCard2.id] ? 'text-white scale-110' : 'text-[#E52535]'}`} />
                  <span className="font-mono text-[11px]">{cardLikes[rightCard2.id] || 95}</span>
                </button>

                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all duration-300 shadow-md group-hover:bg-white group-hover:text-[#E91527] group-hover:scale-110 group-hover:border-white group-hover:shadow-xl">
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>

              {/* DYNAMIC CARD CONTENT */}
              <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-end">
                
                {/* 1. BADGE DINAMIS (Hanya badge utama, tanpa badge jurusan/kelas) */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="inline-flex items-center px-3 py-0.5 bg-[#E52535] text-white text-xs font-bold rounded-full tracking-wide shadow-xs uppercase">
                    {rightCard2.badge}
                  </span>
                </div>

                {/* 2. JUDUL DINAMIS */}
                <h3 className="text-base sm:text-lg lg:text-[19px] font-bold text-white leading-snug tracking-tight mb-1.5 group-hover:text-red-100 transition-colors line-clamp-2">
                  {rightCard2.title}
                </h3>

                {/* 3. DESKRIPSI DINAMIS */}
                <p className="text-zinc-200 text-xs sm:text-sm leading-relaxed line-clamp-1 mb-3.5 font-normal">
                  {rightCard2.description}
                </p>

                {/* 4. TANGGAL & 5. NAMA YANG PUNYA UPLOAD PROYEK & KELAS */}
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/20 text-xs">
                  
                  {/* Uploader Name + Avatar & Kelas */}
                  <div 
                    className="flex items-center gap-2 cursor-pointer group/author"
                    onClick={(e) => {
                      if (rightCard2.authorId && onOpenAuthorProfile) {
                        e.stopPropagation();
                        onOpenAuthorProfile(rightCard2.authorId);
                      }
                    }}
                  >
                    <img
                      src={rightCard2.authorAvatar}
                      alt={rightCard2.authorName}
                      className="w-7 h-7 rounded-full object-cover shadow-xs group-hover/author:ring-2 group-hover/author:ring-[#E52535] transition-all"
                    />
                    <div>
                      <span className="font-semibold text-white block text-xs leading-tight group-hover/author:text-red-200">
                        {rightCard2.authorName}
                      </span>
                      {rightCard2.authorClass && (
                        <p className="text-[11px] text-white/80 font-medium leading-tight mt-0.5">
                          {rightCard2.authorClass}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Tanggal (Icon Calendar warna Putih) */}
                  <div className="flex items-center gap-1.5 text-white font-medium shrink-0">
                    <Calendar className="w-3.5 h-3.5 text-white" />
                    <span>{rightCard2.date}</span>
                  </div>

                </div>

              </div>
            </div>

          </div>

        </div>

      </div>

      {/* 5. MODAL DETAIL POPUP */}
      {selectedModalItem && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelectedModalItem(null)}
        >
          <div 
            className="bg-white text-zinc-900 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-zinc-200 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Image */}
            <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-zinc-900">
              <img
                src={selectedModalItem.image}
                alt={selectedModalItem.title}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedModalItem(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center transition-all cursor-pointer shadow-md"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-[#E52535] text-white text-xs font-bold rounded-full uppercase">
                    {selectedModalItem.badge}
                  </span>
                </div>

                <span className="text-xs text-zinc-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  {selectedModalItem.date}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-zinc-950 mb-3 leading-snug">
                {selectedModalItem.title}
              </h3>

              {/* Uploader Card inside Modal */}
              <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-2xl border border-zinc-200/80 mb-5">
                <img
                  src={selectedModalItem.authorAvatar}
                  alt={selectedModalItem.authorName}
                  className="w-10 h-10 rounded-full object-cover border border-zinc-200 shadow-xs"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-zinc-900">
                      {selectedModalItem.authorName}
                    </span>
                    <span className="text-[10px] font-semibold bg-[#FEF3F2] text-[#E52535] px-2 py-0.5 rounded-full">
                      Pengunggah Proyek
                    </span>
                  </div>
                  {selectedModalItem.authorClass && (
                    <p className="text-xs text-zinc-500 font-medium mt-0.5">
                      {selectedModalItem.authorClass}
                    </p>
                  )}
                </div>
              </div>

              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed mb-6">
                {selectedModalItem.fullContent || selectedModalItem.description}
              </p>

              {/* Highlights */}
              {selectedModalItem.highlights && selectedModalItem.highlights.length > 0 && (
                <div className="bg-[#FEF3F2] border border-[#E52535]/20 rounded-2xl p-4 sm:p-5 mb-6">
                  <div className="flex items-center gap-2 mb-2 text-[#E52535] font-bold text-sm">
                    <Sparkles className="w-4 h-4" />
                    <span>Sorotan Utama</span>
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-zinc-700">
                    {selectedModalItem.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E52535] mt-1.5 shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Footer CTA */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
                <button
                  onClick={() => setSelectedModalItem(null)}
                  className="px-5 py-2.5 rounded-full border border-zinc-200 text-zinc-700 text-sm font-semibold hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  Tutup
                </button>
                {onNavigateAllProjects && (
                  <button
                    onClick={() => {
                      setSelectedModalItem(null);
                      onNavigateAllProjects();
                    }}
                    className="px-5 py-2.5 rounded-full bg-[#E52535] text-white text-sm font-bold hover:bg-red-700 transition-colors shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <span>Eksplorasi Semua Proyek</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </section>
  );
};

// Date formatter helper
function formatDate(dateStr: string): string {
  if (!dateStr) return 'September 2026';
  if (dateStr.includes('September') || dateStr.includes('Oktober') || dateStr.includes('Agustus') || dateStr.includes('Juli')) {
    return dateStr;
  }
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return dateStr;
  }
}
