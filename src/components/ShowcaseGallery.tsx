import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  X,
  ArrowRight,
  Clock,
  Flame,
  Sparkles
} from 'lucide-react';
import { Project } from '../types';
import { ProjectCard } from './ProjectCard';
import { PixelFolderIcon } from './PixelIcons';

interface ShowcaseGalleryProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onOpenReportCard: (project: Project) => void;
  onOpenAuthorProfile?: (authorId: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isHomepagePreview?: boolean;
  onNavigateToFullPage?: () => void;
}

export const ShowcaseGallery: React.FC<ShowcaseGalleryProps> = ({
  projects,
  onSelectProject,
  onOpenReportCard,
  onOpenAuthorProfile,
  searchQuery,
  setSearchQuery,
  isHomepagePreview = false,
  onNavigateToFullPage
}) => {
  const [selectedFilter, setSelectedFilter] = useState<string>('Semua');
  const [sortBy, setSortBy] = useState<'terbaru' | 'terpopuler'>('terbaru');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const filterPills = [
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

  // Reset to page 1 whenever filter, sort, or search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedFilter, searchQuery, sortBy]);

  // Filter projects based on major/category/skill tags
  const filteredProjects = useMemo(() => {
    const list = projects.filter((p) => {
      const matchesApproval = p.status === 'approved' || p.isFeatured;
      
      let matchesTag = true;
      if (selectedFilter !== 'Semua') {
        const cat = p.category.toLowerCase();
        const title = p.title.toLowerCase();
        const tech = p.techStack.map(t => t.toLowerCase());

        if (selectedFilter === 'Software Developer') {
          matchesTag = cat.includes('software') || cat.includes('web') || cat.includes('mobile') || tech.some(t => t.includes('react') || t.includes('typescript') || t.includes('flutter'));
        } else if (selectedFilter === 'Internet of Things') {
          matchesTag = cat.includes('iot') || cat.includes('embedded') || title.includes('smart') || tech.some(t => t.includes('esp32') || t.includes('mqtt') || t.includes('iot'));
        } else if (selectedFilter === 'Digital Marketing') {
          matchesTag = cat.includes('marketing') || title.includes('marketify') || title.includes('verchae') || tech.some(t => t.includes('commerce') || t.includes('marketing'));
        } else if (selectedFilter === 'Visual Communication Designer') {
          matchesTag = cat.includes('visual') || cat.includes('ui/ux') || cat.includes('editing') || cat.includes('design') || tech.some(t => t.includes('figma') || t.includes('design') || t.includes('editing'));
        } else if (selectedFilter === 'Artificial Intelligence') {
          matchesTag = cat.includes('ai') || cat.includes('artificial') || tech.some(t => t.includes('ai') || t.includes('python') || t.includes('tensorflow'));
        } else if (selectedFilter === 'Cloud Engineer') {
          matchesTag = cat.includes('cloud') || tech.some(t => t.includes('cloud') || t.includes('docker') || t.includes('aws') || t.includes('gcp'));
        } else if (selectedFilter === 'Cyber Security') {
          matchesTag = cat.includes('security') || tech.some(t => t.includes('security') || t.includes('linux'));
        } else if (selectedFilter === 'System Administrator') {
          matchesTag = cat.includes('system') || cat.includes('admin') || tech.some(t => t.includes('linux') || t.includes('sysadmin'));
        } else if (selectedFilter === 'Network Infrastructure') {
          matchesTag = cat.includes('network') || cat.includes('infrastructure') || p.major === 'TJAT' || tech.some(t => t.includes('mikrotik') || t.includes('network') || t.includes('routing'));
        }
      }

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || (
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        (p.classGrade && p.classGrade.toLowerCase().includes(q)) ||
        p.techStack.some(t => t.toLowerCase().includes(q))
      );

      return matchesApproval && matchesTag && matchesSearch;
    });

    // Helper to calculate project likes count
    const getProjectLikes = (p: Project) => p.likesCount ?? 0;

    // Sort by 'terbaru' or 'terpopuler'
    return [...list].sort((a, b) => {
      if (sortBy === 'terpopuler') {
        const likesB = getProjectLikes(b);
        const likesA = getProjectLikes(a);
        if (likesB !== likesA) return likesB - likesA;
        return (b.assessment?.finalScore || 0) - (a.assessment?.finalScore || 0);
      }
      // Default: 'terbaru'
      const dateB = new Date(b.createdAt || b.updatedAt || 0).getTime();
      const dateA = new Date(a.createdAt || a.updatedAt || 0).getTime();
      return dateB - dateA;
    });
  }, [projects, selectedFilter, searchQuery, sortBy]);

  const ITEMS_PER_PAGE = 6;
  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / ITEMS_PER_PAGE));
  const paginatedProjects = isHomepagePreview 
    ? filteredProjects.slice(0, 6)
    : filteredProjects.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const resetFilters = () => {
    setSelectedFilter('Semua');
    setSearchQuery('');
    setSortBy('terbaru');
  };

  return (
    <section className="w-full relative bg-white overflow-hidden select-none" id="karya">
      {/* 1. DYNAMIC LOW-TO-HIGH GRADIENT SQUARES GRID PATTERN (MATCHING SISWA PAGE SMOOTH GRADIENT) */}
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

      {/* 2. ORGANIC / RANDOM SPOTLIGHTS & ACCENT GLOWS */}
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

      {/* 3. SUBTLE FLOATING GEOMETRIC SQUARES */}
      <div className="absolute top-44 left-8 sm:left-14 w-8 h-8 bg-[#E52535]/[0.035] rounded-xs pointer-events-none" />
      <div className="absolute top-80 right-10 sm:right-24 w-12 h-12 bg-[#101828]/[0.025] rounded-xs pointer-events-none" />
      <div className="absolute top-[52%] left-1/4 w-7 h-7 bg-[#E52535]/[0.03] rounded-xs pointer-events-none" />
      <div className="absolute bottom-72 right-1/3 w-10 h-10 bg-[#101828]/[0.025] rounded-xs pointer-events-none" />
      <div className="absolute bottom-28 left-10 sm:left-20 w-14 h-14 bg-[#E52535]/[0.035] rounded-xs pointer-events-none" />

      {/* 4. MAIN CONTENT CONTAINER WITH MATCHING PADDING */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16 pt-28 sm:pt-36">
      
      {/* Section Header: Centered Headline and Description (Matching Student Page) */}
      <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
        <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#111827] tracking-tight leading-tight">
          Jelajahi <span className="text-[#E52535]">Karya Siswa</span>
        </h1>
        <p className="text-sm sm:text-base text-zinc-500 mt-2 sm:mt-2.5 leading-normal">
          Eksplorasi ragam inovasi, produk perangkat lunak, IoT, dan solusi kreatif siswa.
        </p>
      </div>

      {/* Search Bar & Filter Terbaru / Terpopuler di Sampingnya (Tepat Di Atas Kategori Button) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mb-5 sm:mb-6">
        {/* Input Pencarian */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari karya, teknologi, atau siswa..."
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

        {/* Tombol Sort: Langsung Button Active Terbaru dan Terpopuler */}
        <div className="flex items-center shrink-0 w-full sm:w-auto">
          <div className="w-full sm:w-auto h-11 sm:h-12 p-1 bg-white border border-zinc-200/90 rounded-full shadow-2xs flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSortBy('terbaru')}
              className={`flex-1 sm:flex-initial h-9 sm:h-10 flex items-center justify-center gap-1.5 px-4 sm:px-5 text-xs sm:text-sm font-semibold rounded-full transition-all cursor-pointer ${
                sortBy === 'terbaru'
                  ? 'bg-[#E52535] text-white shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Terbaru</span>
            </button>
            <button
              type="button"
              onClick={() => setSortBy('terpopuler')}
              className={`flex-1 sm:flex-initial h-9 sm:h-10 flex items-center justify-center gap-1.5 px-4 sm:px-5 text-xs sm:text-sm font-semibold rounded-full transition-all cursor-pointer ${
                sortBy === 'terpopuler'
                  ? 'bg-[#E52535] text-white shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Terpopuler</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Pills Bar: "Semua" button fixed on the left, other 9 categories horizontally scrollable */}
      <div className="flex items-center gap-2.5 sm:gap-3 mb-10">
        {/* Fixed 'Semua' button */}
        <div className="shrink-0 flex items-center pr-2 sm:pr-3 border-r border-zinc-200">
          <button
            type="button"
            onClick={() => setSelectedFilter('Semua')}
            className={`px-5 py-2 text-sm font-medium rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              selectedFilter === 'Semua'
                ? 'bg-[#22252A] text-white border border-transparent shadow-xs'
                : 'bg-white text-zinc-700 border border-zinc-300 hover:border-zinc-400 hover:bg-zinc-50'
            }`}
          >
            Semua
          </button>
        </div>

        {/* 9 Scrollable Category Pills */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none min-w-0 flex-1">
          {filterPills
            .filter((pill) => pill !== 'Semua')
            .map((pill) => {
              const isActive = selectedFilter === pill;
              return (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setSelectedFilter(pill)}
                  className={`px-5 py-2 text-sm font-medium rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#22252A] text-white border border-transparent shadow-xs'
                      : 'bg-white text-zinc-700 border border-zinc-300 hover:border-zinc-400 hover:bg-zinc-50'
                  }`}
                >
                  {pill}
                </button>
              );
            })}
        </div>
      </div>

      {/* 3-Column Card Grid */}
      {paginatedProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {paginatedProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onSelect={onSelectProject}
              onOpenReportCard={onOpenReportCard}
              onOpenAuthorProfile={onOpenAuthorProfile}
            />
          ))}
        </div>
      ) : (
        // Empty state: open layout (no boxed card), message depends on what filtered the list.
        <div className="py-16 sm:py-20 flex flex-col items-center text-center">
          <div className="relative mb-6">
            <div className="w-20 h-20 rounded-3xl bg-red-50 flex items-center justify-center rotate-3">
              <PixelFolderIcon className="w-9 h-9 text-[#E52535] -rotate-3" />
            </div>
            <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-[#E52535]" />
            <span aria-hidden="true" className="absolute -bottom-1 -left-2 w-2 h-2 bg-red-200" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-zinc-900 tracking-tight">
            {searchQuery.trim()
              ? `Tidak ada hasil untuk "${searchQuery.trim()}"`
              : selectedFilter !== 'Semua'
                ? `Belum ada karya ${selectedFilter}`
                : 'Belum ada karya'}
          </h3>
          <p className="mt-2 text-sm text-zinc-500 max-w-sm leading-relaxed">
            {searchQuery.trim()
              ? 'Coba kata kunci lain, misalnya judul karya, teknologi, atau nama siswa.'
              : 'Karya siswa akan tampil di sini setelah divalidasi oleh guru.'}
          </p>
          {(searchQuery.trim() || selectedFilter !== 'Semua') && (
            <button
              onClick={resetFilters}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-zinc-200 bg-white text-sm font-semibold text-zinc-800 hover:border-[#E52535] hover:text-[#E52535] transition-colors cursor-pointer"
            >
              Lihat semua karya
            </button>
          )}
        </div>
      )}

      {/* If on Homepage Preview: Button to go to the full dedicated Project Siswa page */}
      {isHomepagePreview && onNavigateToFullPage && (
        <div className="mt-12 text-center">
          <button
            onClick={onNavigateToFullPage}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-zinc-900 text-white text-sm font-semibold hover:bg-black transition-all shadow-sm hover:shadow-md cursor-pointer"
          >
            <span>Buka Halaman Lengkap Project Siswa ({projects.length} Proyek)</span>
            <ArrowRight className="w-4 h-4 text-[#E52535]" />
          </button>
        </div>
      )}

      {/* If on Dedicated Project Siswa Page: Complete Pagination Controls Matching Reference */}
      {!isHomepagePreview && totalPages > 1 && (
        <div className="mt-14 flex items-center justify-between">
          {/* Previous Page Button (Circle gray) */}
          <button
            onClick={() => {
              if (currentPage > 1) {
                setCurrentPage(prev => prev - 1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            disabled={currentPage === 1}
            className="w-11 h-11 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Halaman Sebelumnya"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Numbered Page Buttons */}
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNumber = idx + 1;
              const isPageActive = currentPage === pageNumber;
              return (
                <button
                  key={pageNumber}
                  onClick={() => {
                    setCurrentPage(pageNumber);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`w-9 h-9 rounded-lg text-sm font-semibold flex items-center justify-center transition-all cursor-pointer ${
                    isPageActive
                      ? 'bg-[#E52535] text-white shadow-xs'
                      : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}
          </div>

          {/* Next Page Button (Circle Telkom red) */}
          <button
            onClick={() => {
              if (currentPage < totalPages) {
                setCurrentPage(prev => prev + 1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            disabled={currentPage === totalPages}
            className="w-11 h-11 rounded-full bg-[#E52535] text-white flex items-center justify-center hover:bg-red-700 transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Halaman Berikutnya"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      </div>
    </section>
  );
};
