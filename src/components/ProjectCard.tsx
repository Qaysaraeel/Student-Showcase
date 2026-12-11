import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
  onOpenReportCard?: (project: Project) => void;
  onOpenAuthorProfile?: (authorId: string) => void;
}

const monthYear = (iso?: string) => {
  const d = iso ? new Date(iso) : null;
  return d && !isNaN(d.getTime()) ? d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) : '';
};

const initials = (s: string) => s.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onSelect, onOpenAuthorProfile }) => {
  const score = project.status === 'approved' ? project.assessment?.finalScore : undefined;
  const tech = project.techStack || [];

  return (
    <article
      onClick={() => onSelect(project)}
      className="dtp-card group bg-white rounded-panel border border-zinc-200 p-2 flex flex-col cursor-pointer"
    >
      <div className="relative aspect-[16/10] rounded-card overflow-hidden bg-zinc-100">
        {project.thumbnailUrl ? (
          <img
            src={project.thumbnailUrl}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-zinc-700 to-zinc-900 flex items-center justify-center text-5xl font-extrabold text-white/20">
            {initials(project.title)}
          </div>
        )}

        <span className="absolute top-2.5 left-2.5 max-w-[65%] truncate px-2.5 py-1 rounded-full bg-white/90 backdrop-blur text-zinc-900 text-xs font-medium">
          {project.category}
        </span>


        {project.isIllustration && (
          <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur text-white text-[11px]">
            Ilustrasi
          </span>
        )}
      </div>

      <div className="px-3 pt-4 pb-3 flex flex-col flex-1">
        <h3 className="text-base sm:text-lg font-semibold text-zinc-900 tracking-tight leading-snug line-clamp-1">{project.title}</h3>
        {project.tagline && <p className="mt-1 text-sm text-zinc-500 line-clamp-1">{project.tagline}</p>}

        {tech.length > 0 && (
          <div className="mt-3 flex items-center gap-1.5 overflow-hidden">
            {tech.slice(0, 3).map((t) => (
              <span key={t} className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-xs whitespace-nowrap">{t}</span>
            ))}
            {tech.length > 3 && <span className="text-xs text-zinc-400">+{tech.length - 3}</span>}
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="pt-3 border-t border-zinc-100 flex items-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                if (!onOpenAuthorProfile || !project.authorId) return;
                e.stopPropagation();
                onOpenAuthorProfile(project.authorId);
              }}
              className="flex items-center gap-2 min-w-0 cursor-pointer group/author"
            >
              {project.authorAvatar ? (
                <img src={project.authorAvatar} alt="" className="w-7 h-7 rounded-full object-cover shrink-0" />
              ) : (
                <span className="w-7 h-7 rounded-full bg-brand text-white text-[11px] font-medium flex items-center justify-center shrink-0" aria-hidden="true">
                  {initials(project.authorName)}
                </span>
              )}
              <span className="min-w-0 text-left">
                <span className="block text-sm font-medium text-zinc-900 truncate group-hover/author:underline">{project.authorName}</span>
                <span className="block text-xs text-zinc-500 truncate">
                  {[monthYear(project.createdAt), score != null ? `Nilai ${score}` : ''].filter(Boolean).join(' · ')}
                </span>
              </span>
            </button>
            <span className="dtp-card-arrow ml-auto w-9 h-9 shrink-0 rounded-full bg-zinc-100 text-zinc-900 flex items-center justify-center transition-colors group-hover:bg-brand group-hover:text-white" aria-hidden="true">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};
