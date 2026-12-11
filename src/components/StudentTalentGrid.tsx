import React, { useState, useMemo, useEffect } from 'react';
import { 
  ShieldCheck, 
  ArrowUpRight,
  Search,
  X
} from 'lucide-react';
import { UserProfile, Project } from '../types';
import { useStudents } from '../context/useStudents';
import { PixelEdge } from './PixelEdge';
import { ProjectCard } from './ProjectCard';
import { ContributorPodium } from './ContributorPodium';
import { PixelEmpty } from './PixelEmpty';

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

  const studentsList: UserProfile[] = useStudents();

  // Category pills (9 DTP)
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

  // Latest approved projects for "Jelajahi Karya Siswa" (real data only)
  type PreviewItem = {
    id: string;
    title: string;
    category: string;
    tagline: string;
    authorName: string;
    thumbnailUrl: string;
    tags: string[];
    rawProject: Project | null;
  };

  const previewProjects: PreviewItem[] = useMemo(() => {
    return projects
      .filter(p => p.status === 'approved')
      .filter(p => selectedCategory === 'Semua' || p.category === selectedCategory)
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
      .slice(0, 6)
      .map(p => ({
        id: p.id,
        title: p.title,
        category: p.category,
        tagline: p.tagline || '',
        authorName: p.authorName,
        thumbnailUrl: p.thumbnailUrl,
        tags: p.techStack || [],
        rawProject: p
      }));
  }, [projects, selectedCategory]);

  // Handler for clicking a project card
  const handleProjectClick = (projItem: PreviewItem) => {
    if (projItem.rawProject && onSelectProject) {
      onSelectProject(projItem.rawProject);
    } else if (onSelectProject) {
      const found = projects.find(p => p.id === projItem.id) || projects[0];
      if (found) onSelectProject(found);
    }
  };

  // Top 3 contributors by approved projects (authored or team member by uid); none if no data.


  // Filtered students for dedicated directory page (isHomepagePreview === false) based on Jurusan, Angkatan, 9 DTP Categories, & Search
  // Angkatan options come from the data, sorted by number (no hardcoded list).
  const batchOptions = useMemo(
    () => [...new Set(studentsList.map(st => st.batch).filter((b): b is string => !!b))]
      .sort((a, b) => (parseInt(a.replace(/\D/g, '')) || 0) - (parseInt(b.replace(/\D/g, '')) || 0)),
    [studentsList]
  );

  // A student's DTP: their profile field (case/typo tolerant, e.g. "Artificial Intellegence"),
  // else the category of their approved karya, since many profiles leave specialization empty.
  const studentDtp = useMemo(() => {
    const norm = (v?: string) => (v || '').toLowerCase().replace('intellegence', 'intelligence').trim();
    const byNorm = new Map(dtpFilterPills.slice(1).map((d) => [norm(d), d]));
    const m = new Map<string, string[]>();
    for (const st of studentsList) {
      const own = byNorm.get(norm(st.specialization));
      const fromKarya = projects
        .filter((p) => p.status === 'approved' && (p.authorId === st.uid || p.teamMembers?.some((tm) => tm.id === st.uid)))
        .map((p) => byNorm.get(norm(p.category)))
        .filter((d): d is string => !!d);
      m.set(st.uid, own ? [own] : [...new Set(fromKarya)]);
    }
    return m;
  }, [studentsList, projects]);

  const filteredStudents = useMemo(() => {
    return studentsList.filter(s => {
      // 1. Major Filter (SIJA / TJAT)
      let matchMajor = true;
      if (selectedMajor !== 'Semua') {
        matchMajor = s.major?.toUpperCase() === selectedMajor.toUpperCase();
      }

      // 2. Angkatan and 3. DTP: exact match on the profile fields set by admin
      const matchBatch = selectedBatch === 'Semua' || s.batch === selectedBatch;
      const matchCategory = selectedDtpCategory === 'Semua' || !!studentDtp.get(s.uid)?.includes(selectedDtpCategory);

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
  }, [studentsList, studentDtp, selectedMajor, selectedBatch, selectedDtpCategory, searchQuery]);

  // Approved project count and average grade per student, for the directory cards.
  const studentStats = useMemo(() => {
    const m = new Map<string, { count: number; avg: number | null }>();
    for (const st of studentsList) {
      const mine = projects.filter(p => p.status === 'approved' && (p.authorId === st.uid || p.teamMembers?.some(tm => tm.id === st.uid)));
      const scores = mine.map(p => p.assessment?.finalScore).filter((n): n is number => n != null);
      m.set(st.uid, { count: mine.length, avg: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null });
    }
    return m;
  }, [studentsList, projects]);

  const PAGE_SIZE = 12;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  useEffect(() => setVisibleCount(PAGE_SIZE), [selectedMajor, selectedBatch, selectedDtpCategory, searchQuery]);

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
      <div className="absolute top-44 left-8 sm:left-14 w-8 h-8 bg-brand/[0.035] rounded-xs pointer-events-none" />
      <div className="absolute top-80 right-10 sm:right-24 w-12 h-12 bg-zinc-900/[0.025] rounded-xs pointer-events-none" />
      <div className="absolute top-[52%] left-1/4 w-7 h-7 bg-brand/[0.03] rounded-xs pointer-events-none" />
      <div className="absolute bottom-72 right-1/3 w-10 h-10 bg-zinc-900/[0.025] rounded-xs pointer-events-none" />
      <div className="absolute bottom-28 left-10 sm:left-20 w-14 h-14 bg-brand/[0.035] rounded-xs pointer-events-none" />

      {/* =========================================================================
          FULL-WIDTH STEPPED PIXEL DIVIDER AT THE TOP (HANYA DI HOMEPAGE PREVIEW,
          UNTUK TRANSISI DARI SECTION PROYEK POPULER BERWARNA MERAH KE PUTIH)
         ========================================================================= */}
      {isHomepagePreview && (
        <div className="w-full overflow-hidden leading-none select-none pointer-events-none -mt-1 relative z-10 mb-8 sm:mb-12">
          <PixelEdge className="h-12 sm:h-[60px] lg:h-[72px]" flip />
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
                <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 tracking-tight">
                  Jelajahi <span className="text-brand">Karya Siswa</span>
                </h2>
                <p className="text-sm sm:text-base text-zinc-500 mt-2">
                  Eksplorasi karya, eksperimen, dan projek siswa dari berbagai bidang keahlian.
                </p>
              </div>

              {/* Tombol Jelajah Proyek di kanan atas sejajar dengan teks Jelajahi Karya Siswa */}
              {onNavigateToProjects && (
                <button
                  onClick={onNavigateToProjects}
                  className="btn-pixel inline-flex cursor-pointer shrink-0"
                >
                  <span className="btn-pixel-face inline-flex items-center gap-3 pl-5 pr-2 py-2 text-white text-xs sm:text-sm font-bold tracking-[-0.01em]">
                    <span>Jelajah Proyek</span>
                    <span className="btn-pixel-chip w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center">
                      <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                    </span>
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

            {previewProjects.length === 0 && (
              <div className="border border-dashed border-zinc-300 rounded-panel p-10 text-center text-sm text-zinc-500">
                Belum ada karya terverifikasi{selectedCategory !== 'Semua' ? ` di bidang ${selectedCategory}` : ''}. Karya siswa akan tampil di sini setelah divalidasi guru.
              </div>
            )}

            {/* 5 Project Cards Grid + 1 Action Button in 3-column layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {previewProjects.map((proj) => proj.rawProject && (
                <ProjectCard key={proj.id} project={proj.rawProject} onSelect={() => handleProjectClick(proj)}/>
              ))}
            </div>
          </div>
        )}

        {isHomepagePreview && (
          <ContributorPodium
            students={studentsList}
            projects={projects}
            onOpen={(s) => (onSelectStudent ? onSelectStudent(s) : onOpenCVModal(s))}
            onSeeAll={onNavigateToFullPage}
          />
        )}

        {/* =========================================================================
            UNTUK HALAMAN DEDIKASI PROFIL SISWA (Katalog Lengkap Seluruh Siswa)
           ========================================================================= */}
        {!isHomepagePreview && (
          <div className="mt-2 sm:mt-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6 sm:mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
                  Direktori <span className="text-cling text-brand inline-block">Siswa</span>
                </h2>
                <p className="text-sm text-zinc-500 mt-1.5">Profil dan CV siswa SIJA &amp; TJAT, lengkap dengan karya yang sudah dinilai guru.</p>
              </div>
              <p className="text-sm text-zinc-500 tabular-nums">
                <span className="font-medium text-zinc-900">{filteredStudents.length}</span> dari {studentsList.length} siswa
              </p>
            </div>

            {/* Search + Jurusan + Angkatan */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 mb-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery?.(e.target.value)}
                  placeholder="Cari nama, keahlian, atau NIS"
                  aria-label="Cari siswa"
                  className="w-full h-10 text-sm pl-10 pr-9 bg-white border border-zinc-200 rounded-full focus:outline-none focus:border-zinc-400 text-zinc-900 placeholder-zinc-400"
                />
                {searchQuery && (
                  <button type="button" onClick={() => setSearchQuery?.('')} aria-label="Hapus pencarian" className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 p-0.5 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <select value={selectedMajor} onChange={(e) => setSelectedMajor(e.target.value)} aria-label="Jurusan" className="h-10 px-4 text-sm text-zinc-900 bg-white border border-zinc-200 rounded-full focus:outline-none focus:border-zinc-400 cursor-pointer">
                  <option value="Semua">Semua jurusan</option>
                  <option value="SIJA">SIJA</option>
                  <option value="TJAT">TJAT</option>
                </select>
                <select value={selectedBatch} onChange={(e) => setSelectedBatch(e.target.value)} aria-label="Angkatan" className="h-10 px-4 text-sm text-zinc-900 bg-white border border-zinc-200 rounded-full focus:outline-none focus:border-zinc-400 cursor-pointer">
                  <option value="Semua">Semua angkatan</option>
                  {batchOptions.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

          {/* DTP filter */}
          <div className="flex items-center gap-2 mb-6 sm:mb-8 overflow-x-auto no-scrollbar">
            {dtpFilterPills.map((pill) => (
              <button
                key={pill}
                onClick={() => setSelectedDtpCategory(pill)}
                aria-pressed={selectedDtpCategory === pill}
                className={`h-9 px-4 text-sm font-medium rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                  selectedDtpCategory === pill ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-700 border border-zinc-200 hover:border-zinc-300'
                }`}
              >
                {pill}
              </button>
            ))}
          </div>

          {filteredStudents.length > 0 ? (
            <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredStudents.slice(0, visibleCount).map((student) => {
                const st = studentStats.get(student.uid);
                const skills = student.skills || [];
                return (
                  <article
                    key={student.uid}
                    onClick={() => (onSelectStudent ? onSelectStudent(student) : onOpenCVModal(student))}
                    className="dtp-card group bg-white rounded-panel border border-zinc-200 p-5 flex flex-col cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      {student.avatarUrl ? (
                        <img src={student.avatarUrl} alt="" className="w-12 h-12 rounded-full object-cover bg-zinc-100 shrink-0" />
                      ) : (
                        <span className="w-12 h-12 rounded-full bg-brand text-white text-sm font-semibold flex items-center justify-center shrink-0" aria-hidden="true">
                          {student.displayName.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold text-zinc-900 truncate">{student.displayName}</h3>
                        <p className="text-xs text-zinc-500 truncate">{[student.major, student.batch].filter(Boolean).join(' · ')}</p>
                      </div>
                      <span className="dtp-card-arrow w-9 h-9 shrink-0 rounded-full bg-zinc-100 text-zinc-900 flex items-center justify-center transition-colors group-hover:bg-brand group-hover:text-white" aria-hidden="true">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>

                    {student.specialization && (
                      <span className="mt-4 self-start px-2.5 py-1 rounded-full bg-brand-subtle text-brand text-xs font-medium">{student.specialization}</span>
                    )}
                    {student.bio && <p className="mt-3 text-sm text-zinc-500 line-clamp-2">{student.bio}</p>}
                    {skills.length > 0 && (
                      <div className="mt-3 flex items-center gap-1.5 overflow-hidden">
                        {skills.slice(0, 3).map((k) => (
                          <span key={k} className="px-2 py-0.5 rounded-full border border-zinc-200 text-xs text-zinc-600 whitespace-nowrap">{k}</span>
                        ))}
                        {skills.length > 3 && <span className="text-xs text-zinc-400">+{skills.length - 3}</span>}
                      </div>
                    )}

                    <div className="mt-auto pt-4">
                      <div className="pt-3 border-t border-zinc-100 flex items-center gap-4 text-sm tabular-nums">
                        <span><span className="font-semibold text-zinc-900">{st?.count ?? 0}</span> <span className="text-zinc-500">karya</span></span>
                        {st?.avg != null && (
                          <span><span className="font-semibold text-zinc-900">{st.avg}</span> <span className="text-zinc-500">rata-rata nilai</span></span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            {filteredStudents.length > visibleCount && (
              <div className="mt-8 flex justify-center">
                <button type="button" onClick={() => setVisibleCount((n) => n + PAGE_SIZE)} className="h-11 px-6 rounded-full bg-white border border-zinc-200 text-sm font-medium text-zinc-900 hover:border-zinc-300 cursor-pointer">
                  Tampilkan lebih banyak ({filteredStudents.length - visibleCount})
                </button>
              </div>
            )}
            </>
          ) : (
            <PixelEmpty
              kind="project"
              badge="Mencari talenta"
              title={selectedDtpCategory !== 'Semua' && !searchQuery ? `Belum ada siswa ${selectedDtpCategory}` : 'Tidak ada siswa yang cocok'}
              text={selectedDtpCategory !== 'Semua' && !searchQuery
                ? 'Siswa di bidang ini akan tampil setelah profil atau karyanya tercatat.'
                : 'Coba kata kunci lain, atau atur ulang filter jurusan, angkatan, dan DTP.'}
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedMajor('Semua');
                  setSelectedBatch('Semua');
                  setSelectedDtpCategory('Semua');
                  setSearchQuery?.('');
                }}
                className="btn-pixel btn-pixel--dark inline-flex cursor-pointer"
              >
                <span className="btn-pixel-face px-5 py-2.5 text-white text-sm font-bold">Reset semua filter</span>
              </button>
            </PixelEmpty>
          )}
        </div>
      )}

      </div>
    </section>
  );
};
