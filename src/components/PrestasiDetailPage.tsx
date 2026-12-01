import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Share2, 
  Check, 
  User, 
  Calendar, 
  Award, 
  Trophy, 
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Building2,
  Globe,
  Users
} from 'lucide-react';
import { PrestasiItem } from './StudentPrestasiSection';
import { PixelHeartIcon } from './PixelIcons';
import { Footer } from './Footer';
import { NavPageTab } from './Navbar';
import { TeamMember } from '../types';

interface PrestasiDetailPageProps {
  prestasi: PrestasiItem;
  allPrestasi: PrestasiItem[];
  onBack: () => void;
  onSelectPrestasi: (item: PrestasiItem) => void;
  onOpenAuthorProfile?: (authorId: string) => void;
  onNavigateTab?: (tab: NavPageTab) => void;
  onOpenAuth?: () => void;
}

export const PrestasiDetailPage: React.FC<PrestasiDetailPageProps> = ({
  prestasi,
  allPrestasi,
  onBack,
  onSelectPrestasi,
  onOpenAuthorProfile,
  onNavigateTab,
  onOpenAuth
}) => {
  const [isCopied, setIsCopied] = useState(false);
  const [likes, setLikes] = useState<number>(prestasi.likesCount ?? 56);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Lock background scrolling while modal is open
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setLikes(prestasi.likesCount ?? 56);
    setIsLiked(false);

    // Scroll to top of modal container whenever new prestasi is selected
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }

    return () => {
      document.body.style.overflow = originalOverflow || 'unset';
    };
  }, [prestasi]);

  // Format author & grade display matching ProjectDetailPage
  const formatGrade = (grade?: string) => {
    if (!grade) return 'Angkatan 6';
    if (grade.includes('XII') || grade.includes('XI') || grade.includes('X') || grade.includes('SIJA') || grade.includes('TJAT')) {
      if (grade.includes('6') || grade.includes('SIJA 1')) return 'Angkatan 6';
      if (grade.includes('7') || grade.includes('SIJA 2')) return 'Angkatan 7';
      if (grade.includes('8') || grade.includes('TJAT 2')) return 'Angkatan 8';
      if (grade.includes('9') || grade.includes('TJAT 1')) return 'Angkatan 9';
      return 'Angkatan 6';
    }
    return grade;
  };

  const getMajor = (authorClass?: string) => {
    if (!authorClass) return 'SIJA';
    if (authorClass.includes('TJAT')) return 'TJAT';
    if (authorClass.includes('SIJA')) return 'SIJA';
    if (authorClass.includes('RPL')) return 'RPL';
    if (authorClass.includes('TKJ')) return 'TKJ';
    if (authorClass.includes('TJA')) return 'TJA';
    if (authorClass.includes('DKV')) return 'DKV';
    return 'SIJA';
  };

  const handleLikeToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLiked) {
      setLikes(prev => prev - 1);
      setIsLiked(false);
    } else {
      setLikes(prev => prev + 1);
      setIsLiked(true);
    }
  };

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  // Curated tags matching prestasi attributes
  const tags = prestasi.tags && prestasi.tags.length > 0 
    ? prestasi.tags 
    : [
        `#${prestasi.badge.replace(/\s+/g, '')}`,
        `#Prestasi${prestasi.level.replace(/[^a-zA-Z0-9]/g, '')}`,
        '#SMKTelkomSidoarjo',
        '#GenerasiJuara',
        '#InovasiSiswa'
      ];

  // Anggota Tim Siswa Peraih Prestasi
  const teamMembers: TeamMember[] = (prestasi.teamMembers && prestasi.teamMembers.length > 0)
    ? prestasi.teamMembers
    : [
        {
          id: 'tm_default_' + (prestasi.authorId || 'author'),
          name: prestasi.authorName,
          studentId: prestasi.authorId || '541221045',
          role: getMajor(prestasi.authorClass),
          contribution: formatGrade(prestasi.authorClass),
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
        }
      ];

  // 3 other prestasi for "Prestasi Lainnya"
  const relatedPrestasi = allPrestasi
    .filter(item => item.id !== prestasi.id)
    .slice(0, 3);

  // Helper for level badge
  const renderLevelIcon = () => {
    switch (prestasi.level) {
      case 'Internasional':
        return <Globe className="w-3.5 h-3.5 text-emerald-600" />;
      case 'Nasional':
        return <Award className="w-3.5 h-3.5 text-[#E52535]" />;
      case 'Provinsi':
        return <Building2 className="w-3.5 h-3.5 text-blue-600" />;
      default:
        return <MapPin className="w-3.5 h-3.5 text-amber-600" />;
    }
  };

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-md animate-in fade-in duration-200 font-sans"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      <div className="min-h-full flex flex-col justify-start">
        {/* TOP GAP BAR: Close button at far top-right edge */}
        <div className="w-full px-4 sm:px-6 lg:px-8 pt-3 pb-2 flex items-center justify-end shrink-0">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-zinc-900/85 hover:bg-zinc-900 text-white flex items-center justify-center transition-all cursor-pointer border border-white/25 shadow-lg hover:scale-105 active:scale-95 backdrop-blur-sm"
            title="Tutup Halaman Detail Prestasi"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* FULL-WIDTH WHITE SHEET CONTAINER (SCROLLABLE, EXTENDING NATURALLY) */}
        <div className="w-full bg-white rounded-t-[28px] sm:rounded-t-[36px] shadow-2xl min-h-[calc(100vh-3.5rem)] flex-1 flex flex-col justify-between animate-in slide-in-from-bottom-6 duration-300">
          
          {/* INNER CONTAINER FOR ALIGNED CONTENT */}
          <div className="max-w-4xl mx-auto px-4 sm:px-8 lg:px-10 py-6 sm:py-8 space-y-6 sm:space-y-8 flex-1 w-full">
          
          {/* 1. PROFIL SISWA & AKSI BAGIKAN / LIKE (Sesuai Kebutuhan) */}
          <div className="pb-5 border-b border-zinc-100 flex flex-wrap items-center justify-between gap-4">
            
            {/* Profil Siswa Lockup (Clickable ke profil jika ada ID) */}
            <div 
              onClick={() => onOpenAuthorProfile && prestasi.authorId && onOpenAuthorProfile(prestasi.authorId)}
              className={`flex items-center gap-3.5 ${onOpenAuthorProfile && prestasi.authorId ? 'cursor-pointer group' : ''}`}
              title={onOpenAuthorProfile && prestasi.authorId ? 'Lihat Profil Siswa' : undefined}
            >
              {teamMembers.length > 1 ? (
                <div className="flex -space-x-2.5 overflow-hidden p-0.5 shrink-0">
                  {teamMembers.slice(0, 3).map((m, idx) => (
                    <img
                      key={m.id || idx}
                      src={m.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                      alt={m.name}
                      className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover shadow-2xs"
                    />
                  ))}
                </div>
              ) : (
                <div className="w-11 h-11 rounded-full bg-[#E52535]/10 text-[#E52535] group-hover:bg-[#E52535] group-hover:text-white transition-colors font-bold text-lg flex items-center justify-center shrink-0 border border-red-200">
                  {prestasi.authorName.charAt(0)}
                </div>
              )}

              <div>
                <h3 className="font-bold text-base text-zinc-900 group-hover:text-[#E52535] transition-colors leading-none flex items-center gap-1.5 flex-wrap">
                  <span>{prestasi.authorName}</span>
                  {teamMembers.length > 1 && (
                    <span className="font-normal text-zinc-500 text-xs">
                      & {teamMembers.length - 1} lainnya
                    </span>
                  )}
                </h3>
                <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium mt-1">
                  <span>{formatGrade(prestasi.authorClass)}</span>
                  <span>•</span>
                  <span className="text-zinc-700 font-semibold">{getMajor(prestasi.authorClass)}</span>
                  {teamMembers.length > 1 && (
                    <>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#E52535]">
                        <Users className="w-3 h-3" />
                        <span>{teamMembers.length} Siswa</span>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Aksi Sisi Kanan: Bagikan & Like */}
            <div className="flex items-center gap-2.5">
              
              {/* Tombol Bagikan (Share) */}
              <button
                onClick={handleCopyShareLink}
                className="w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center transition-all cursor-pointer shrink-0 active:scale-95"
                title={isCopied ? 'Tautan Tersalin!' : 'Bagikan Tautan Prestasi'}
              >
                {isCopied ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Share2 className="w-4 h-4 text-zinc-700" />
                )}
              </button>

              {/* Tombol Like dengan Pixel Heart Icon */}
              <button
                onClick={handleLikeToggle}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer shadow-2xs shrink-0 active:scale-95 ${
                  isLiked
                    ? 'bg-[#E52535] text-white ring-2 ring-red-300'
                    : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-200/80'
                }`}
                title={isLiked ? 'Batal Suka' : 'Sukai Prestasi'}
              >
                <PixelHeartIcon className={`w-3.5 h-3.5 transition-transform ${isLiked ? 'text-white scale-110' : 'text-[#E52535]'}`} />
                <span className="font-mono text-xs tracking-tight">{likes}</span>
              </button>

              {/* Badge Tingkat Kejuaraan */}
              <div className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-zinc-100 text-zinc-800 text-xs font-semibold border border-zinc-200/80 shrink-0">
                {renderLevelIcon()}
                <span>Tingkat {prestasi.level}</span>
              </div>

            </div>
          </div>

          {/* 2. FOTO IMAGE PRESTASI (Di Bawah Profil, Matching Card Prestasi) */}
          <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl sm:rounded-3xl overflow-hidden bg-zinc-950 border border-zinc-200/80 shadow-md group">
            <img
              src={prestasi.image}
              alt={prestasi.title}
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
            />

            {/* Aksen Piksel Khas Telkom (Sesuai Card Prestasi) */}
            <div className="w-4 h-4 bg-[#E52535] absolute top-3.5 right-3.5 rounded-xs shadow-md z-10" />
            <div className="w-4 h-4 bg-white absolute bottom-3.5 left-3.5 rounded-xs shadow-md z-10" />

            {/* Top-Left: Badge & Tanggal */}
            <div className="absolute top-3.5 left-3.5 flex items-center gap-2 z-10">
              <span className="bg-[#E52535] text-white text-xs font-bold px-3 py-1 rounded-xl shadow-md uppercase tracking-wider">
                {prestasi.badge}
              </span>
              <span className="bg-black/60 backdrop-blur-md text-white text-xs font-medium px-3 py-1 rounded-xl shadow-xs border border-white/10">
                {prestasi.date}
              </span>
            </div>
          </div>

          {/* 3. JUDUL & DESKRIPSI PRESTASI */}
          <div className="space-y-3 pt-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-zinc-900 tracking-tight leading-snug">
              {prestasi.title}
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed whitespace-pre-line">
              {prestasi.fullContent || prestasi.description}
            </p>

            {/* Penyelenggara & Pembimbing Info (Tanpa Container Box) */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-zinc-500">
              <div className="flex items-center gap-1.5">
                <span className="font-medium text-zinc-400">Penyelenggara:</span>
                <span className="font-semibold text-zinc-800">{prestasi.organizer || 'Penyelenggara Resmi'}</span>
              </div>
              {prestasi.mentor && (
                <div className="flex items-center gap-1.5">
                  <span className="font-medium text-zinc-400">Pembimbing:</span>
                  <span className="font-semibold text-zinc-800">{prestasi.mentor}</span>
                </div>
              )}
            </div>
          </div>

          {/* 5. TAGAR (#tagar) DI BAWAH DESKRIPSI */}
          <div className="pt-1">
            <div className="flex flex-wrap gap-2">
              {tags.map((tag, i) => (
                <span
                  key={i}
                  className="font-mono text-xs px-3.5 py-1.5 rounded-xl bg-zinc-100 text-zinc-700 font-semibold border border-zinc-200/80 hover:bg-zinc-200 transition-colors"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* 5. ANGGOTA SISWA PERAIH PRESTASI (Style identik dengan Detail Proyek) */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                <span>Anggota Siswa Peraih Prestasi</span>
                <span className="font-mono text-[10px] bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded-full font-semibold">
                  {teamMembers.length}
                </span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teamMembers.map((member) => (
                <div
                  key={member.id}
                  onClick={() => {
                    if (onOpenAuthorProfile && (member.studentId || prestasi.authorId)) {
                      onOpenAuthorProfile(member.studentId || prestasi.authorId || 'usr_student_1');
                    }
                  }}
                  className={`p-3.5 rounded-2xl border border-zinc-200/90 bg-white flex items-center gap-3.5 shadow-2xs hover:border-zinc-300 transition-colors ${
                    onOpenAuthorProfile ? 'cursor-pointer hover:shadow-xs group' : ''
                  }`}
                >
                  <img
                    src={member.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                    alt={member.name}
                    className="w-11 h-11 rounded-full object-cover border border-zinc-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-zinc-900 truncate leading-snug group-hover:text-[#E52535] transition-colors">
                      {member.name}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium mt-0.5">
                      <span>{member.contribution || formatGrade(prestasi.authorClass)}</span>
                      <span className="text-zinc-300">•</span>
                      <span className="text-zinc-700 font-medium">{member.role || getMajor(prestasi.authorClass)}</span>
                      {member.studentId && (
                        <>
                          <span className="text-zinc-300">•</span>
                          <span className="font-mono text-[11px] text-zinc-400">NISN: {member.studentId}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 6. PRESTASI LAINNYA (3 KARTU KONSISTEN SEPERTI CARD PRESTASI) */}
          <div className="pt-8 border-t border-zinc-200">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h3 className="text-lg sm:text-xl font-bold text-zinc-900 tracking-tight">
                Prestasi Lainnya
              </h3>

              <button
                onClick={onBack}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#E52535] hover:underline cursor-pointer"
              >
                <span>Lihat Semua Prestasi</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 3-Column Grid of Consistent Prestasi Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedPrestasi.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectPrestasi(item);
                  }}
                  className="bg-white rounded-[24px] p-4 border border-zinc-200/80 hover:border-zinc-300 shadow-xs hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col justify-between"
                >
                  {/* Gambar dengan Aksen Piksel */}
                  <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-zinc-100 mb-3.5">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="w-3 h-3 bg-[#E52535] absolute top-2 right-2 rounded-xs shadow-xs z-10" />
                    <span className="absolute bottom-2 left-2 bg-[#E52535] text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wide">
                      {item.badge}
                    </span>
                  </div>

                  {/* Keterangan */}
                  <div>
                    <span className="text-[11px] font-semibold text-zinc-400 block mb-1">
                      {item.date} • {item.level}
                    </span>
                    <h4 className="text-sm font-bold text-zinc-900 leading-snug group-hover:text-[#E52535] transition-colors line-clamp-2">
                      {item.title}
                    </h4>
                  </div>

                  {/* Footer Siswa & Panah */}
                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-zinc-100 text-xs text-zinc-600">
                    <span className="truncate font-medium">{item.authorName} - {item.authorClass}</span>
                    <div className="w-7 h-7 rounded-full bg-zinc-100 group-hover:bg-[#E52535] flex items-center justify-center text-zinc-700 group-hover:text-white transition-all shadow-2xs shrink-0">
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer sama seperti halaman lainnya */}
        <Footer 
          onNavigateTab={(tab) => {
            onBack();
            if (onNavigateTab) onNavigateTab(tab);
          }}
          onOpenAuth={onOpenAuth}
        />

      </div>

    </div>

  </div>
);
};
