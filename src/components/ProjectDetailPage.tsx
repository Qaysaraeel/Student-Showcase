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
import { PixelHeartIcon } from './PixelIcons';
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
  const [likes, setLikes] = useState<number>(project.likesCount ?? 0);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Lock background scrolling while modal is open
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setActiveImageIndex(0);
    setLikes(project.likesCount ?? 0);
    setIsLiked(false);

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

  // Curated 5 media images for the photo gallery strip
  const galleryImages = [
    project.thumbnailUrl,
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1000&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1000&auto=format&fit=crop&q=80',
  ];

  // Find related projects for "Proyek Serupa" bottom grid (displaying 3 consistent project cards)
  const relatedProjects = allProjects
    .filter(p => p.id !== project.id && p.status === 'approved')
    .slice(0, 3);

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
          <div className="max-w-4xl mx-auto px-4 sm:px-8 lg:px-10 py-6 sm:py-8 space-y-6 sm:space-y-8 flex-1 w-full bg-white">
          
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

            {/* Like Button with Pixel Heart Icon */}
            <button
              onClick={handleLikeToggle}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer shadow-2xs shrink-0 active:scale-95 ${
                isLiked
                  ? 'bg-brand text-white ring-2 ring-red-300'
                  : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-200/80'
              }`}
              title={isLiked ? 'Batal Suka' : 'Sukai Proyek'}
            >
              <PixelHeartIcon className={`w-3.5 h-3.5 transition-transform ${isLiked ? 'text-white scale-110' : 'text-brand'}`} />
              <span className="font-mono text-xs tracking-tight">{likes}</span>
            </button>

            {/* Cetak Raport Proyek Button */}
            {project.assessment && (
              <button
                onClick={() => onOpenReportCard(project)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-bold shadow-md shadow-red-500/20 transition-all cursor-pointer transform active:scale-95 shrink-0"
              >
                <FileText className="w-4 h-4" />
                <span>Cetak Raport Proyek</span>
              </button>
            )}
          </div>
        </div>

        {/* 2. MAIN SHEET CONTENT BODY */}
        <div className="pt-4 sm:pt-6 space-y-8">
          
          {/* MEDIA SHOWCASE AREA (MAIN FEATURED IMAGE + THUMBNAIL STRIP GRID) */}
          <div>
            {/* Big Featured Main Preview Box */}
            <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-panel sm:rounded-panel overflow-hidden bg-zinc-950 border border-zinc-200/80 shadow-md group">
              <img
                src={galleryImages[activeImageIndex]}
                alt={project.title}
                className="w-full h-full object-cover transition-all duration-300"
              />
              
              {/* Photo Counter Badge Overlay (Exact match to reference top-right "1 / 6 Foto") */}
              <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-xs font-mono font-medium px-3 py-1 rounded-full shadow-xs border border-white/10 select-none">
                {activeImageIndex + 1} / {galleryImages.length} Foto
              </div>

              {/* Bottom Scrim overlay with category pill & upload date */}
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 sm:p-6 flex items-end justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="bg-brand text-white text-xs font-bold px-3 py-1 rounded-full shadow-xs">
                    {project.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-white/90 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full border border-white/15 font-mono select-none">
                    <Calendar className="w-3.5 h-3.5 text-white/80" />
                    <span>{project.createdAt ? new Date(project.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '20 Okt 2026'}</span>
                  </span>
                </div>
                <span className="text-white/80 text-xs font-mono shrink-0">
                  SMK Telkom Sidoarjo • {project.major}
                </span>
              </div>
            </div>

            {/* Thumbnail Strip Grid (Exact match to 5 thumbnail items below main image) */}
            <div className="grid grid-cols-5 gap-2.5 sm:gap-4 mt-3 sm:mt-4">
              {galleryImages.map((imgUrl, idx) => {
                const isActive = activeImageIndex === idx;
                const isLast = idx === galleryImages.length - 1;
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
                    {isLast && (
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center text-white font-bold text-xs sm:text-sm">
                        +1
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* HEADLINE TITLE & DESCRIPTION (Matching reference layout) */}
          <div className="space-y-3">

            {/* Main Headline Title */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-zinc-900 tracking-tight leading-snug">
              {project.title}
            </h1>

            {/* Subtitle / Description Paragraph */}
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-4xl">
              {project.tagline}
            </p>

            {/* Tagar / Tech Stack Tags placed directly below project description */}
            <div className="flex flex-wrap gap-2 pt-1">
              {project.techStack.map((tech, i) => (
                <span
                  key={i}
                  className="font-mono text-xs px-3 py-1 rounded-control bg-zinc-100 text-zinc-700 font-semibold border border-zinc-200/80 hover:bg-zinc-200 transition-colors"
                >
                  #{tech}
                </span>
              ))}
            </div>
          </div>

          {/* TAUTAN EKSTERNAL */}
          {(() => {
            const links = [
              { label: 'Website / demo', url: project.demoUrl },
              { label: 'GitHub', url: project.githubUrl },
              { label: 'Figma', url: project.figmaUrl },
              ...(project.extraLinks || []).map((l) => ({ label: l.label || 'Tautan', url: l.url }))
            ].filter((l) => l.url);
            return links.length > 0 && (
              <div className="pt-1 flex flex-wrap items-center gap-2">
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

          {/* ANGGOTA TIM SISWA */}
          {teamStudents.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                  <span>Anggota Tim Siswa</span>
                  <span className="font-mono text-xs bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded-full font-semibold">
                    {teamStudents.length}
                  </span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {teamStudents.map((member) => (
                  <button
                    type="button"
                    key={member.uid}
                    onClick={() => onOpenAuthorProfile?.(member.uid)}
                    className="p-3.5 rounded-panel border border-zinc-200/90 bg-white flex items-center gap-3.5 shadow-2xs hover:border-brand/40 transition-colors text-left cursor-pointer"
                  >
                    {member.avatarUrl ? (
                      <img
                        src={member.avatarUrl}
                        alt={member.displayName}
                        className="w-11 h-11 rounded-full object-cover border border-zinc-200 shrink-0"
                      />
                    ) : (
                      <span aria-hidden="true" className="w-11 h-11 rounded-full bg-brand text-white font-bold flex items-center justify-center shrink-0">
                        {member.displayName.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-zinc-900 truncate leading-snug">{member.displayName}</p>
                      <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium mt-0.5">
                        {[member.batch, member.major, member.specialization].filter(Boolean).join(' • ')}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 3. "PROYEK SERUPA" GRID SECTION (Matching exact bottom grid layout from reference image) */}
          <div className="pt-8 border-t border-zinc-200">
            
            {/* Header: Proyek Serupa on left, Lihat Proyek Lainnya on right */}
            <div className="flex items-center justify-between gap-4 mb-5">
              <h3 className="text-lg sm:text-xl font-bold text-zinc-900 tracking-tight">
                Proyek Serupa
              </h3>

              <button
                onClick={onBack}
                className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline cursor-pointer"
              >
                <span>Lihat Proyek Lainnya</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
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
