import React, { useState, useEffect, useRef } from 'react';
import { PrestasiCard } from './PrestasiCard';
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
  const [likes, setLikes] = useState<number>(prestasi.likesCount ?? 0);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Lock background scrolling while modal is open
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setLikes(prestasi.likesCount ?? 0);
    setIsLiked(false);
    setActiveImageIndex(0);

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

  const tags = prestasi.tags || [];
  const galleryImages = [prestasi.image, ...(prestasi.galleryImages || [])].filter(Boolean).slice(0, 5);
  const initials = (n: string) => n.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  // Author first, then team members (no duplicates by name).
  const people = [{ id: prestasi.authorId, name: prestasi.authorName, avatarUrl: undefined as string | undefined }, ...(prestasi.teamMembers || []).map((m: TeamMember) => ({ id: m.id, name: m.name, avatarUrl: m.avatarUrl }))]
    .filter((p, i, arr) => p.name && arr.findIndex((x) => x.name === p.name) === i);

  // 3 other prestasi for "Prestasi Lainnya"
  const others = allPrestasi.filter(item => item.id !== prestasi.id && (!item.status || item.status === 'approved'));
  const relatedPrestasi = [...others.filter(i => i.level === prestasi.level), ...others.filter(i => i.level !== prestasi.level)].slice(0, 3);

  // Helper for level badge
  const renderLevelIcon = () => {
    switch (prestasi.level) {
      case 'Internasional':
        return <Globe className="w-3.5 h-3.5 text-emerald-600" />;
      case 'Nasional':
        return <Award className="w-3.5 h-3.5 text-brand" />;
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
          
          {/* 1. Author header + actions (same as project detail) */}
          <div className="pb-5 border-b border-zinc-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex -space-x-2.5 shrink-0">
                {people.slice(0, 3).map((pp, i) => (
                  <button
                    type="button"
                    key={pp.id || i}
                    onClick={() => pp.id && onOpenAuthorProfile?.(pp.id)}
                    title={pp.name}
                    className="w-11 h-11 rounded-full ring-2 ring-white overflow-hidden bg-brand text-white text-sm font-bold flex items-center justify-center cursor-pointer hover:z-10 hover:ring-brand transition-all"
                  >
                    {pp.avatarUrl ? <img src={pp.avatarUrl} alt={pp.name} className="w-full h-full object-cover" /> : initials(pp.name)}
                  </button>
                ))}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-base text-zinc-900 leading-snug truncate max-w-[16rem] sm:max-w-sm" title={people.map((pp) => pp.name).join(', ')}>
                  {people.length === 1 ? people[0].name : people.length === 2 ? `${people[0].name} & ${people[1].name}` : `${people[0].name} dan ${people.length - 1} lainnya`}
                </h3>
                <div className="text-xs text-zinc-500 font-medium mt-1">
                  {people.length > 1 ? `Kolaborasi ${people.length} siswa` : [formatGrade(prestasi.authorClass), getMajor(prestasi.authorClass)].filter(Boolean).join(' • ')}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={handleCopyShareLink}
                className="w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center transition-all cursor-pointer shrink-0 active:scale-95"
                title={isCopied ? 'Tautan Tersalin!' : 'Bagikan Tautan Prestasi'}
              >
                {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4 text-zinc-700" />}
              </button>
              <button
                onClick={handleLikeToggle}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer shadow-2xs shrink-0 active:scale-95 ${
                  isLiked ? 'bg-brand text-white ring-2 ring-red-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-200/80'
                }`}
                title={isLiked ? 'Batal Suka' : 'Sukai Prestasi'}
              >
                <PixelHeartIcon className={`w-3.5 h-3.5 transition-transform ${isLiked ? 'text-white scale-110' : 'text-brand'}`} />
                <span className="font-mono text-xs tracking-tight">{likes}</span>
              </button>
              {prestasi.link && (
                <a
                  href={prestasi.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-bold shadow-md shadow-red-500/20 transition-all shrink-0"
                >
                  <span>Lihat Sertifikat</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div className="pt-4 sm:pt-6 space-y-8">
            {/* 2. Gallery (same as project detail) */}
            <div>
              <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-panel overflow-hidden bg-zinc-950 border border-zinc-200/80 shadow-md">
                <img src={galleryImages[activeImageIndex]} alt={prestasi.title} className="w-full h-full object-cover transition-all duration-300" />
                {galleryImages.length > 1 && (
                  <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-xs font-mono font-medium px-3 py-1 rounded-full shadow-xs border border-white/10 select-none">
                    {activeImageIndex + 1} / {galleryImages.length} Foto
                  </div>
                )}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 sm:p-6 flex items-end justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-brand text-white text-xs font-bold px-3 py-1 rounded-full shadow-xs">
                      {prestasi.level}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-white/90 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full border border-white/15 font-mono select-none">
                      <Calendar className="w-3.5 h-3.5 text-white/80" />
                      <span>{prestasi.date}</span>
                    </span>
                  </div>
                  <span className="text-white/80 text-xs font-mono shrink-0">
                    {prestasi.badge}
                  </span>
                </div>
              </div>
              {galleryImages.length > 1 && (
                <div className="grid grid-cols-5 gap-2.5 sm:gap-4 mt-3 sm:mt-4">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative aspect-[16/10] sm:aspect-[16/9] rounded-card sm:rounded-panel overflow-hidden bg-zinc-100 transition-all cursor-pointer border ${
                        activeImageIndex === idx ? 'ring-3 ring-brand ring-offset-2 border-transparent shadow-md scale-[1.02]' : 'border-zinc-200/80 hover:opacity-90 hover:border-zinc-300'
                      }`}
                    >
                      <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Title, description, organizer */}
            <div className="space-y-3">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-zinc-900 tracking-tight leading-snug">
                {prestasi.title}
              </h1>
              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-4xl">
                {prestasi.description}
              </p>
              {prestasi.fullContent && prestasi.fullContent !== prestasi.description && (
                <p className="text-sm sm:text-base text-zinc-700 leading-relaxed max-w-3xl whitespace-pre-line">
                  {prestasi.fullContent}
                </p>
              )}
              {(prestasi.organizer || prestasi.mentor) && (
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm text-zinc-500">
                  {prestasi.organizer && (
                    <span>Penyelenggara <span className="font-semibold text-zinc-800">{prestasi.organizer}</span></span>
                  )}
                  {prestasi.mentor && (
                    <span>Pembimbing <span className="font-semibold text-zinc-800">{prestasi.mentor}</span></span>
                  )}
                </div>
              )}
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {tags.map((tag, i) => (
                    <span key={i} className="font-mono text-xs px-3 py-1 rounded-control bg-zinc-100 text-zinc-700 font-semibold border border-zinc-200/80">
                      {tag.startsWith('#') ? tag : `#${tag}`}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* 4. Related */}
            {relatedPrestasi.length > 0 && (
              <div className="pt-8 border-t border-zinc-200">
                <div className="flex items-center justify-between gap-4 mb-5">
                  <h3 className="text-lg sm:text-xl font-bold text-zinc-900 tracking-tight">Prestasi Lainnya</h3>
                  <button onClick={onBack} className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline cursor-pointer">
                    <span>Lihat Semua Prestasi</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {relatedPrestasi.map((item) => (
                    <PrestasiCard key={item.id} item={item} onSelect={onSelectPrestasi} onOpenAuthorProfile={onOpenAuthorProfile} />
                  ))}
                </div>
              </div>
            )}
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
