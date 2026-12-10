import React from 'react';
import { Printer, X } from 'lucide-react';
import { UserProfile, Project } from '../types';
import { useProjects } from '../context/ProjectContext';
import { useAchievements } from '../context/AchievementContext';
import { CVDocument, ScaledPage, getMainCv, printCv, selectCvItems } from './CVDocument';

interface StudentProfileCVModalProps {
  user: UserProfile | null;
  onClose: () => void;
  onSelectProject?: (project: Project) => void;
}

// Read-only CV viewer for guru, DUDI and the student; renders the same page as the CV editor preview.
export const StudentProfileCVModal: React.FC<StudentProfileCVModalProps> = ({ user, onClose, onSelectProject }) => {
  const { projects } = useProjects();
  const { achievements } = useAchievements();
  if (!user) return null;
  // mainCvId picks which CV to show; the library passes a copy of the user with it set to preview any CV.
  const cv = getMainCv(user);
  const items = selectCvItems(user, cv, projects, achievements);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={`CV ${user.displayName}`}>
      <div className="w-full max-w-[842px] animate-in fade-in zoom-in-95 duration-200">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-white">CV {user.displayName}</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={printCv} className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white hover:bg-zinc-100 text-sm font-medium text-zinc-900 cursor-pointer transition-colors">
              <Printer className="w-4 h-4" aria-hidden="true" />Cetak / PDF
            </button>
            <button type="button" onClick={onClose} aria-label="Tutup" className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer transition-colors">
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="rounded-card overflow-hidden">
          <ScaledPage>
            <CVDocument
              user={user}
              config={cv}
              projects={items.projects}
              prestasi={items.prestasi}
              onOpenProject={onSelectProject ? (p) => { onClose(); onSelectProject(p); } : undefined}
            />
          </ScaledPage>
        </div>
      </div>
    </div>
  );
};
