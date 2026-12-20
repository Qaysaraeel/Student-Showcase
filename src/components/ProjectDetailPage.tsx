import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  ArrowLeft,
  ShieldCheck, 
  ExternalLink, 
  Users, 
  Calendar, 
  FileText, 
  ChevronRight,
  Share2,
  Check,
  User,
  Sparkles,
  ArrowUpRight,
  MessageSquare
} from 'lucide-react';
import { Project } from '../types';
import { ProjectCard } from './ProjectCard';
import { Footer } from './Footer';
import { NavPageTab } from './Navbar';
import { useStudents } from '../context/useStudents';

interface ProjectDetailPageProps {
  project: Project;
  allProjects: Project[];
  onBack: () => void;
  onSelectProject: (project: Project) => void;
  onOpenReportCard: (project: Project) => void;
  onOpenAuthorProfile?: (authorId: string) => void;
  onNavigateTab?: (tab: NavPageTab) => void;
  onOpenAuth?: () => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  project,
  allProjects,
  onBack,
  onSelectProject,
  onOpenReportCard,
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

    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }

    return () => {
      document.body.style.overflow = originalOverflow || 'unset';
    };
  }, [project]);

  const isApproved = project.status === 'approved';

  // Team = registered students only (matched by account uid); unknown names are not shown.
  const students = useStudents();
  const teamStudents = (project.teamMembers || [])
    .map((tm) => students.find((st) => st.uid === tm.id))
    .filter((st): st is NonNullable<typeof st> => !!st);

  const author = students.find((st) => st.uid === project.authorId);
  // Author first, then the other registered team members (no duplicates).
  const collaborators = [author, ...teamStudents].filter(
    (st, i, arr): st is NonNullable<typeof st> => !!st && arr.findIndex((x) => x?.uid === st.uid) === i
  );

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const galleryImages = [project.thumbnailUrl, ...(project.galleryUrls || [])].filter(Boolean).slice(0, 5);

  // Find related projects for "Proyek Serupa" bottom grid (displaying 3 consistent project cards)
  const others = allProjects.filter(p => p.id !== project.id && p.status === 'approved');
  const relatedProjects = [
    ...others.filter(p => p.category === project.category),
    ...others.filter(p => p.category !== project.category)
  ].slice(0, 3);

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
            title="Tutup Halaman Detail Proyek"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* FULL-WIDTH WHITE SHEET CONTAINER (FLOATING MODAL POPUP) */}
        <div className="w-full bg-white rounded-t-[28px] sm:rounded-t-[36px] shadow-2xl min-h-[calc(100vh-3.5rem)] flex-1 flex flex-col justify-between animate-in slide-in-from-bottom-6 duration-300">
          
          {/* INNER CONTAINER FOR ALIGNED CONTENT */}
          <div className="max-w-4xl mx-auto px-4 sm:px-8 lg:px-10 pt-6 sm:pt-8 pb-16 sm:pb-24 space-y-6 sm:space-y-8 flex-1 w-full bg-white">
          
          {/* 1. TOP AUTHOR HEADER BAR */}
          <div className="pb-5 border-b border-zinc-100 flex flex-wrap items-center justify-between gap-4 bg-white">
          
          {/* Author lockup: one student, or a collaboration of every registered team member */}
          {collaborators.length > 1 ? (
            <div className="flex items-center gap-3.5">
              <div className="flex -space-x-2.5 shrink-0">
                {collaborators.map((st) => (
                  <button
                    type="button"
                    key={st.uid}
                    onClick={() => onOpenAuthorProfile?.(st.uid)}
                    title={`Lihat profil ${st.displayName}`}
                    className="w-11 h-11 rounded-full ring-2 ring-white overflow-hidden bg-brand text-white font-bold flex items-center justify-center cursor-pointer hover:z-10 hover:ring-brand transition-all"
                  >
                    {st.avatarUrl ? (
                      <img src={st.avatarUrl} alt={st.displayName} className="w-full h-full object-cover" />
                    ) : (
                      st.displayName.charAt(0).toUpperCase()
                    )}
                  </button>
                ))}
              </div>
              <div className="min-w-0">
                {/* One line: "A & B" for two, "A dan N lainnya" for more; long names are cut with an ellipsis. */}
                <h3 className="font-bold text-base text-zinc-900 leading-snug truncate max-w-[16rem] sm:max-w-sm" title={collaborators.map((st) => st.displayName).join(', ')}>
                  <button type="button" onClick={() => onOpenAuthorProfile?.(collaborators[0].uid)} className="hover:text-brand transition-colors cursor-pointer">
                    {collaborators[0].displayName}
                  </button>
                  {collaborators.length === 2 ? (
                    <>
                      {' & '}
                      <button type="button" onClick={() => onOpenAuthorProfile?.(collaborators[1].uid)} className="hover:text-brand transition-colors cursor-pointer">
                        {collaborators[1].displayName}
                      </button>
                    </>
                  ) : (
                    ` dan ${collaborators.length - 1} lainnya`
                  )}
                </h3>
                <div className="text-xs text-zinc-500 font-medium mt-1">
                  Kolaborasi {collaborators.length} siswa
                </div>
              </div>
            </div>
          ) : (
          <div 
            onClick={() => onOpenAuthorProfile && onOpenAuthorProfile(project.authorId)}
            className={`flex items-center gap-3.5 ${onOpenAuthorProfile ? 'cursor-pointer group' : ''}`}
            title={onOpenAuthorProfile ? 'Lihat Profile Siswa' : undefined}
          >
            <div className="w-11 h-11 rounded-full bg-brand/10 text-brand group-hover:bg-brand group-hover:text-white transition-colors font-bold text-lg flex items-center justify-center shrink-0 border border-red-200">
              {project.authorName.charAt(0)}
            </div>

            <div>
              <h3 className="font-bold text-base text-zinc-900 group-hover:text-brand transition-colors leading-none">
                {project.authorName}
              </h3>
              <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium mt-1">
                <span>{[author?.batch, project.major].filter(Boolean).join(' • ')}</span>
              </div>
            </div>
          </div>
          )}

          {/* Action Buttons Row */}
          <div className="flex items-center gap-2.5">
            {/* Share Button (Icon only) */}
            <button
              onClick={handleCopyShareLink}
              className="w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center transition-all cursor-pointer shrink-0 active:scale-95"
              title={isCopied ? 'Tautan Tersalin!' : 'Bagikan Tautan Proyek'}
            >
              {isCopied ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Share2 className="w-4 h-4 text-zinc-700" />
              )}
            </button>

            {/* Cetak Raport Proyek Button */}
            {project.assessment && (
              <button
                onClick={() => onOpenReportCard(project)}
                className="btn-pixel btn-pixel--dark inline-flex shrink-0 cursor-pointer"
              >
                <span className="btn-pixel-face inline-flex items-center gap-2 h-10 pl-4 pr-1.5 text-white text-sm font-medium">
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  Raport proyek
                  {/* the score itself, so the button says what you will find */}
                  <span className="btn-pixel-chip inline-flex items-center gap-1 h-7 px-2 text-xs font-semibold tabular-nums">
                    {project.assessment.finalScore} · {project.assessment.gradePredicate}
                  </span>
                </span>
              </button>
            )}
          </div>
        </div>

        {/* 2. MAIN SHEET CONTENT BODY */}
        <div className="pt-4 sm:pt-6 space-y-8">
          
          {/* MEDIA SHOWCASE AREA (MAIN FEATURED IMAGE + THUMBNAIL STRIP GRID) */}
          <div>
            {/* Big Featured Main Preview Box */}
            <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-panel overflow-hidden bg-zinc-100">
              <img
                src={galleryImages[activeImageIndex]}
                alt={project.title}
                className="w-full h-full object-cover transition-all duration-300"
              />
              
              {/* Photo Counter Badge Overlay (Exact match to reference top-right "1 / 6 Foto") */}
{galleryImages.length > 1 && (
              <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-xs font-mono font-medium px-3 py-1 rounded-full shadow-xs border border-white/10 select-none">
                {activeImageIndex + 1} / {galleryImages.length} Foto
              </div>
              )}

            </div>

            {/* Thumbnail Strip Grid (Exact match to 5 thumbnail items below main image) */}
            {galleryImages.length > 1 && (
            <div className="grid grid-cols-5 gap-2.5 sm:gap-4 mt-3 sm:mt-4">
              {galleryImages.map((imgUrl, idx) => {
                const isActive = activeImageIndex === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative aspect-[16/10] sm:aspect-[16/9] rounded-card sm:rounded-panel overflow-hidden bg-zinc-100 transition-all cursor-pointer border ${
                      isActive 
                        ? 'ring-3 ring-brand ring-offset-2 border-transparent shadow-md scale-[1.02]' 
                        : 'border-zinc-200/80 hover:opacity-90 hover:border-zinc-300'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
            )}
          </div>

          {/* Title + story on the left, the facts as a small spec sheet on the right (same as prestasi detail) */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_260px] gap-8 lg:gap-12 items-start">
            <div className="space-y-4 min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-widest text-brand">{project.category}</p>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-zinc-900 tracking-tight leading-tight">
                {project.title}
              </h1>
              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed">
                {project.tagline}
              </p>
              {project.description && project.description !== project.tagline && (
                <p className="text-sm sm:text-base text-zinc-700 leading-relaxed whitespace-pre-line">
                  {project.description}
                </p>
              )}
              {project.techStack.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {project.techStack.map((tech, i) => (
                    <span key={i} className="font-mono text-xs px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-600">#{tech}</span>
                  ))}
                </div>
              )}
          {/* TAUTAN EKSTERNAL */}
            {(() => {
              const links = [
                { label: 'Website / demo', url: project.demoUrl },
                { label: 'GitHub', url: project.githubUrl },
                { label: 'Figma', url: project.figmaUrl },
                ...(project.extraLinks || []).map((l) => ({ label: l.label || 'Tautan', url: l.url }))
              ].filter((l) => l.url);
              return links.length > 0 && (
                <div className="pt-2 flex flex-wrap items-center gap-2">
                  {links.map((l, i) => (
                    <a
                      key={i}
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-medium transition-colors group ${i === 0 ? 'bg-zinc-900 hover:bg-zinc-700 text-white' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900'}`}
                    >
                      <span>{l.label}</span>
                      <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              );
            })()}
            </div>

            <dl className="rounded-panel bg-zinc-50 p-5 divide-y divide-zinc-200/70">
              {([
                ['Kategori', <span className="inline-flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-brand" aria-hidden="true" />{project.category}</span>],
                ['Diunggah', <span className="inline-flex items-center gap-2 tabular-nums"><Calendar className="w-4 h-4 text-zinc-400" aria-hidden="true" />{new Date(project.createdAt).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</span>],
                ['Sekolah', `SMK Telkom Sidoarjo · ${project.major}`],
                ['Tim', collaborators.length > 1 ? `${collaborators.length} siswa` : 'Individu']
              ] as [string, React.ReactNode][]).map(([k, v]) => (
                <div key={k} className="py-3 first:pt-0 last:pb-0">
                  <dt className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">{k}</dt>
                  <dd className="mt-1 text-sm font-medium text-zinc-900">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* 3. "PROYEK SERUPA" GRID SECTION (Matching exact bottom grid layout from reference image) */}
          <div className="pt-8 border-t border-zinc-200">
            
            {/* Header: Proyek Serupa on left, Lihat Proyek Lainnya on right */}
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">Jelajahi</p>
                <h3 className="mt-1 text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight">Proyek serupa</h3>
              </div>
              <button
                onClick={onBack}
                className="group inline-flex items-center gap-1.5 h-9 pl-4 pr-3 rounded-full border border-zinc-200 text-sm font-medium text-zinc-900 hover:border-zinc-900 transition-colors cursor-pointer shrink-0"
              >
                Semua proyek
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </button>
            </div>

            {/* 3-Column Grid of Consistent Project Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProjects.map((relProj) => (
                <ProjectCard
                  key={relProj.id}
                  project={relProj}
                  onSelect={(p) => {
                    onSelectProject(p);
                  }}
                  onOpenReportCard={onOpenReportCard}
                  onOpenAuthorProfile={onOpenAuthorProfile}
                />
              ))}
            </div>

          </div>

        </div>

      </div>

      {/* Footer sama seperti halaman lainnya - Full Width & Interactive */}
      <Footer 
        onNavigateTab={(tab) => {
          onBack();
          if (onNavigateTab) onNavigateTab(tab);
        }}
        onOpenAuth={() => {
          onBack();
          if (onOpenAuth) onOpenAuth();
        }}
      />

    </div>

  </div>
</div>
  );
};
