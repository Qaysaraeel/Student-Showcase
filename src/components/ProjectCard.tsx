import React, { useState } from 'react';
import { 
  User,
  ArrowRight,
  Calendar
} from 'lucide-react';
import { Project } from '../types';
import { PixelHeartIcon } from './PixelIcons';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
  onOpenReportCard?: (project: Project) => void;
  onOpenAuthorProfile?: (authorId: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onSelect,
  onOpenAuthorProfile
}) => {
  // Derive initial likes count (from project prop or stable deterministic default based on project.id)
  const initialLikes = project.likesCount ?? (
    Math.abs(
      (project.id || 'proj').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    ) % 42 + 18
  );

  const [likes, setLikes] = useState<number>(initialLikes);
  const [isLiked, setIsLiked] = useState<boolean>(false);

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

  const formatAuthorClass = (authorName: string, classGrade?: string) => {
    let name = authorName;
    let grade = classGrade;

    if (authorName.includes(' - ')) {
      const parts = authorName.split(' - ');
      name = parts[0];
      grade = parts[1];
    }

    if (!grade) return name;

    let formattedGrade = grade;
    if (grade.includes('XII') || grade.includes('XI') || grade.includes('X') || grade.includes('RPL') || grade.includes('TJKT')) {
      if (grade.includes('6') || grade.includes('SIJA 1') || grade.includes('RPL 1')) formattedGrade = 'Angkatan 6';
      else if (grade.includes('7') || grade.includes('SIJA 2') || grade.includes('RPL 2')) formattedGrade = 'Angkatan 7';
      else if (grade.includes('8') || grade.includes('TJAT 2') || grade.includes('TJAT 1')) formattedGrade = 'Angkatan 8';
      else if (grade.includes('9') || grade.includes('TJAT 1')) formattedGrade = 'Angkatan 9';
      else formattedGrade = 'Angkatan 6';
    }

    return `${name} - ${formattedGrade}`;
  };

  const formatCardDate = (dateStr?: string) => {
    if (!dateStr) return '20 Okt 2026';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return '20 Okt 2026';
      return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return '20 Okt 2026';
    }
  };

  return (
    <div 
      className="bg-white rounded-2xl border border-zinc-100/90 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)] overflow-hidden transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between group cursor-pointer"
      onClick={() => onSelect(project)}
    >
      
      {/* Top Image Thumbnail */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
        <img
          src={project.thumbnailUrl}
          alt={project.title}
          className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Pixel Love Like Button (Top Right Badge) */}
        <button
          onClick={handleLikeToggle}
          className={`absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer shadow-md backdrop-blur-md ${
            isLiked
              ? 'bg-[#E52535] text-white ring-2 ring-white/40 scale-105'
              : 'bg-black/60 hover:bg-black/80 text-white hover:text-white border border-white/20'
          }`}
          title={isLiked ? 'Batal Suka' : 'Sukai Proyek'}
        >
          <PixelHeartIcon className={`w-3.5 h-3.5 transition-transform ${isLiked ? 'text-white scale-110' : 'text-[#E52535]'}`} />
          <span className="font-mono text-[11px] tracking-tight">{likes}</span>
        </button>

        {/* Optional "Ilustrasi" pill badge in bottom-right */}
        {project.isIllustration && (
          <span className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-xs text-white text-[11px] font-normal px-2.5 py-0.5 rounded-full select-none">
            Ilustrasi
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="p-4 sm:p-5 flex flex-col justify-between flex-1">
        <div>
          {/* Telkom Red Category Pill Tag & Upload Date aligned in same row */}
          <div className="flex items-center justify-between gap-2">
            <span className="inline-block bg-[#E52535] text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0">
              {project.category}
            </span>
            <div className="flex items-center gap-1 text-[11px] text-zinc-400 font-medium shrink-0">
              <Calendar className="w-3 h-3 text-zinc-400 shrink-0" />
              <span>{formatCardDate(project.createdAt)}</span>
            </div>
          </div>

          {/* Project Title */}
          <h3 className="text-base sm:text-lg font-bold text-zinc-900 group-hover:text-[#E52535] transition-colors leading-snug line-clamp-1 mt-2">
            {project.title}
          </h3>

          {/* Subtitle / Description */}
          <p className="text-xs sm:text-sm text-zinc-500 mt-1 line-clamp-2 leading-relaxed">
            {project.tagline}
          </p>
        </div>

        {/* Card Footer: Author Attribution & Red Arrow */}
        <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
          <div 
            onClick={(e) => {
              if (onOpenAuthorProfile && project.authorId) {
                e.stopPropagation();
                onOpenAuthorProfile(project.authorId);
              }
            }}
            className="flex items-center gap-2 text-zinc-600 font-medium truncate hover:text-[#E52535] transition-colors"
          >
            <User className="w-3.5 h-3.5 text-zinc-400 stroke-[1.75] shrink-0" />
            <span className="truncate text-xs">
              {formatAuthorClass(project.authorName, project.classGrade)}
            </span>
          </div>

          <div className="pl-2 shrink-0">
            <ArrowRight className="w-3.5 h-3.5 text-[#E52535] group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

      </div>

    </div>
  );
};

