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
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Lock background scrolling while modal is open
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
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
          <div className="max-w-4xl mx-auto px-4 sm:px-8 lg:px-10 pt-6 sm:pt-8 pb-16 sm:pb-24 space-y-6 sm:space-y-8 flex-1 w-full">
          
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
              <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-panel overflow-hidden bg-zinc-100">
                <img src={galleryImages[activeImageIndex]} alt={prestasi.title} className="w-full h-full object-cover transition-all duration-300" />
                {galleryImages.length > 1 && (
                  <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-xs font-mono font-medium px-3 py-1 rounded-full shadow-xs border border-white/10 select-none">
                    {activeImageIndex + 1} / {galleryImages.length} Foto
                  </div>
                )}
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

            {/* 3. Title + story on the left, the facts as a small spec sheet on the right */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_260px] gap-8 lg:gap-12 items-start">
              <div className="space-y-4 min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-widest text-brand">{prestasi.badge}</p>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-zinc-900 tracking-tight leading-tight">
                  {prestasi.title}
                </h1>
                <p className="text-base sm:text-lg text-zinc-600 leading-relaxed">
                  {prestasi.description}
                </p>
                {prestasi.fullContent && prestasi.fullContent !== prestasi.description && (
                  <p className="text-sm sm:text-base text-zinc-700 leading-relaxed whitespace-pre-line">
                    {prestasi.fullContent}
                  </p>
                )}
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {tags.map((tag, i) => (
                      <span key={i} className="font-mono text-xs px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-600">
                        {tag.startsWith('#') ? tag : `#${tag}`}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <dl className="rounded-panel bg-zinc-50 p-5 divide-y divide-zinc-200/70">
                {([
                  ['Tingkat', <span className="inline-flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-brand" aria-hidden="true" />{prestasi.level}</span>],
                  ['Tahun', <span className="inline-flex items-center gap-2 tabular-nums"><Calendar className="w-4 h-4 text-zinc-400" aria-hidden="true" />{prestasi.date}</span>],
                  ['Penyelenggara', prestasi.organizer],
                  ['Pembimbing', prestasi.mentor]
                ] as [string, React.ReactNode][]).filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="py-3 first:pt-0 last:pb-0">
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">{k}</dt>
                    <dd className="mt-1 text-sm font-medium text-zinc-900">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* 4. Related */}
            {relatedPrestasi.length > 0 && (
              <div className="pt-8 border-t border-zinc-200">
                <div className="flex items-end justify-between gap-4 mb-6">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">Jelajahi</p>
                    <h3 className="mt-1 text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight">Prestasi lainnya</h3>
                  </div>
                  <button onClick={onBack} className="group inline-flex items-center gap-1.5 h-9 pl-4 pr-3 rounded-full border border-zinc-200 text-sm font-medium text-zinc-900 hover:border-zinc-900 transition-colors cursor-pointer shrink-0">
                    Semua prestasi
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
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
