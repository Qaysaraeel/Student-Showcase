import React from 'react';
import {
  Clock,
  Github,
  Award,
  FileCheck,
  Trophy,
  Globe,
  Mail,
  Pencil,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface TeacherOverviewTabProps {
  activePersona: ReturnType<typeof useAuth>['activePersona'];
  isAdminViewer: boolean;
  isKesiswaanTeacher: boolean;
  canGradeProjects: boolean;
  canValidatePrestasi: boolean;
  teacherProfile: any;
  setIsEditProfileOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setEditFormData: React.Dispatch<React.SetStateAction<any>>;
  approvedProjectsCount: number;
  inReviewProjectsCount: number;
  inReviewPrestasiCount: number;
  approvedPrestasiCount: number;
  averageScore: string;
}

export const TeacherOverviewTab = ({
  activePersona,
  isAdminViewer,
  isKesiswaanTeacher,
  canGradeProjects,
  canValidatePrestasi,
  teacherProfile,
  setIsEditProfileOpen,
  setEditFormData,
  approvedProjectsCount,
  inReviewProjectsCount,
  inReviewPrestasiCount,
  approvedPrestasiCount,
  averageScore
}: TeacherOverviewTabProps) => {
  return (
          <div className="w-full space-y-4 pb-6">
            {/* Banner Container behind profile */}
            <div className="relative h-44 sm:h-60 lg:h-68 w-full rounded-panel sm:rounded-panel bg-[#F4F4F5] overflow-hidden border border-zinc-200/80 shadow-xs group">
              <img 
                src={teacherProfile.bannerUrl || activePersona?.bannerUrl || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&auto=format&fit=crop&q=80'} 
                alt={`${teacherProfile.displayName} Banner`}
                className="w-full h-full object-cover select-none transition-transform duration-500 group-hover:scale-101"
              />
              {/* Stepped red pixel decoration bar on top */}
              <div className="absolute top-0 inset-x-0 h-2 bg-brand" />
            </div>

            {/* Avatar & Action Button Row (Overlapping Banner) */}
            <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 px-2 sm:px-4">
              {/* Avatar Circle */}
              <div 
                className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full p-1.5 bg-white shadow-xl border border-zinc-200/80 shrink-0 group cursor-pointer z-10"
                onClick={() => {
                  setEditFormData(teacherProfile);
                  setIsEditProfileOpen(true);
                }}
                title="Sunting Profil Guru"
              >
                <img
                  src={teacherProfile.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200'}
                  alt={teacherProfile.displayName}
                  className="w-full h-full object-cover rounded-full"
                />
                {/* Telkom Red Pixel Dot Accent */}
                <span className="absolute bottom-2 right-2 w-5 h-5 bg-brand rounded-full border-2 border-white shadow-xs" />
              </div>

              {/* Action Buttons: Sunting Profil */}
              <div className="flex flex-wrap items-center gap-2.5 z-10">
                <button
                  onClick={() => {
                    setEditFormData(teacherProfile);
                    setIsEditProfileOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 bg-brand hover:bg-brand-pressed text-white text-xs sm:text-sm font-bold rounded-full transition-all shadow-md hover:shadow-lg cursor-pointer active:scale-95 shrink-0"
                  title="Sunting Profil Guru"
                >
                  <Pencil className="w-4 h-4 text-white" />
                  <span>Sunting Profil</span>
                </button>
              </div>
            </div>

            {/* Name, Specialization/DTP, Bio, Skills & Contact Icons */}
            <div className="pt-1 px-2 sm:px-4 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-zinc-950 tracking-tight">
                    {teacherProfile.displayName}
                  </h1>

                  <p className="text-sm sm:text-base font-semibold text-zinc-700 flex flex-wrap items-center gap-2 sm:gap-2.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-bold text-white bg-brand rounded-xs uppercase tracking-wider shadow-2xs">
                      {isKesiswaanTeacher ? 'Guru Kesiswaan' : isAdminViewer ? 'Admin' : 'Guru DTP'}
                    </span>
                    <span className="text-zinc-950 font-bold">
                      {activePersona?.specialization || '-'}
                    </span>
                    <span className="text-zinc-300 font-normal" aria-hidden="true">•</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-mono font-bold text-zinc-600 bg-zinc-100 rounded-xs border border-zinc-200/80">
                      NIP: {teacherProfile.teacherNip || '198403152010011018'}
                    </span>
                  </p>

                  {/* Bio Description Paragraph */}
                  {teacherProfile.bio && (
                    <div className="flex items-start gap-2 pt-1 max-w-3xl">
                      <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed font-normal flex-1">
                        {teacherProfile.bio}
                      </p>
                    </div>
                  )}

                  {/* Skills / Keahlian Badges */}
                  {teacherProfile.skills && teacherProfile.skills.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {teacherProfile.skills.map((skill: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 bg-zinc-100 hover:bg-brand-subtle hover:text-brand text-zinc-700 text-xs font-semibold rounded-control border border-zinc-200/80 transition-colors"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Red Square Contact / Social Icons */}
                  <div className="flex flex-wrap items-center gap-2 pt-2.5 shrink-0">
                    {teacherProfile.email && (
                      <a
                        href={`mailto:${teacherProfile.email}`}
                        className="w-9 h-9 sm:w-10 sm:h-10 bg-brand hover:bg-brand-pressed text-white rounded-card flex items-center justify-center transition-all shadow-2xs"
                        title={`Email: ${teacherProfile.email}`}
                      >
                        <Mail className="w-4 h-4" />
                      </a>
                    )}
                    {teacherProfile.githubUrl && (
                      <a
                        href={teacherProfile.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-9 h-9 sm:w-10 sm:h-10 bg-brand hover:bg-brand-pressed text-white rounded-card flex items-center justify-center transition-all shadow-2xs"
                        title="GitHub Profile"
                      >
                        <Github className="w-4 h-4" />
                      </a>
                    )}
                    {teacherProfile.linkedinUrl && (
                      <a
                        href={teacherProfile.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-9 h-9 sm:w-10 sm:h-10 bg-brand hover:bg-brand-pressed text-white rounded-card flex items-center justify-center transition-all shadow-2xs"
                        title="LinkedIn / Website"
                      >
                        <Globe className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* KPI tiles: only what this teacher works on (project tiles for guru DTP, prestasi for kesiswaan). */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5 pt-5 border-t border-zinc-200/80">
              {[
                ...(canGradeProjects ? [
                  { label: 'Menunggu Nilai', value: inReviewProjectsCount, note: 'Proyek perlu dinilai', icon: Clock, accent: true },
                  { label: 'Proyek Terverifikasi', value: approvedProjectsCount, note: 'Sudah dinilai', icon: FileCheck, accent: false },
                  { label: 'Rata-Rata Nilai', value: averageScore, note: 'Proyek terverifikasi', icon: Award, accent: false }
                ] : []),
                ...(canValidatePrestasi ? [
                  { label: 'Menunggu Validasi', value: inReviewPrestasiCount, note: 'Prestasi perlu dicek', icon: Trophy, accent: true },
                  { label: 'Prestasi Tervalidasi', value: approvedPrestasiCount, note: 'Sudah divalidasi', icon: CheckCircle, accent: false }
                ] : [])
              ].map((k) => (
                <div key={k.label} className="p-4 rounded-control bg-white border border-zinc-200 hover:border-zinc-300 transition-all shadow-2xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{k.label}</span>
                    <div className={`w-7 h-7 rounded-control flex items-center justify-center ${k.accent ? 'bg-brand-subtle text-brand' : 'bg-zinc-100 text-zinc-700'}`}>
                      <k.icon className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <p className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">{k.value}</p>
                  <p className={`text-xs mt-1 font-semibold ${k.accent ? 'text-brand' : 'text-zinc-600'}`}>{k.note}</p>
                </div>
              ))}
            </div>
          </div>
  );
};
