import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  ArrowUpRight, 
  ArrowRight,
  User,
  FileText, 
  Share2, 
  Check, 
  ShieldCheck, 
  Github, 
  Linkedin, 
  Globe, 
  Mail, 
  Calendar, 
  GraduationCap, 
  Award, 
  Trophy,
  Building2,
  FolderOpen, 
  Sparkles, 
  Briefcase, 
  CheckCircle2, 
  Layers, 
  ExternalLink,
  ChevronDown,
  Printer,
  Heart,
  Instagram,
  Camera,
  Image,
  X,
  Pencil,
  Eye,
  QrCode,
  Copy,
  Download,
  Link2
} from 'lucide-react';
import { UserProfile, Project } from '../types';
import { ProjectCard } from './ProjectCard';
import { PrestasiItem } from './StudentPrestasiSection';
import { SubmitPrestasiModal } from './SubmitPrestasiModal';
import { EditProfileModal, ProfileData } from './EditProfileModal';
import { EditProfilePage } from './EditProfilePage';
import { Footer } from './Footer';
import { NavPageTab } from './Navbar';

interface StudentProfilePageProps {
  student: UserProfile;
  allProjects: Project[];
  allPrestasi?: PrestasiItem[];
  onBack: () => void;
  onOpenCVModal: (user: UserProfile) => void;
  onSelectProject: (project: Project) => void;
  onSelectPrestasi?: (item: PrestasiItem) => void;
  onNavigateTab?: (tab: NavPageTab) => void;
  onOpenAuth?: () => void;
  onAddPrestasi?: (newPrestasi: PrestasiItem) => void;
  currentUser?: UserProfile | null;
}

export const StudentProfilePage: React.FC<StudentProfilePageProps> = ({
  student,
  allProjects,
  allPrestasi = [],
  onBack,
  onOpenCVModal,
  onSelectProject,
  onSelectPrestasi,
  onNavigateTab,
  onOpenAuth,
  onAddPrestasi,
  currentUser
}) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isShareMenuOpen, setIsShareMenuOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'projects' | 'prestasi'>('projects');
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'name'>('latest');
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  // Like counters state per project
  const [likesMap, setLikesMap] = useState<Record<string, number>>({});
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [student]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2200);
  };

  const handleDownloadQrCode = async () => {
    const profileUrl = window.location.href;
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(profileUrl)}`;
    try {
      const response = await fetch(qrApiUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `QR_Profil_${student.displayName.replace(/\s+/g, '_')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(qrApiUrl, '_blank');
    }
  };

  const handleToggleLike = (e: React.MouseEvent, projId: string, initialLikes = 25) => {
    e.stopPropagation();
    const isLiked = !!likedMap[projId];
    setLikedMap(prev => ({ ...prev, [projId]: !isLiked }));
    setLikesMap(prev => ({
      ...prev,
      [projId]: (prev[projId] ?? initialLikes) + (isLiked ? -1 : 1)
    }));
  };

  // Find all projects where this student is the author or team member
  const rawProjects = allProjects.filter((p) => {
    const isAuthor = p.authorId === student.uid || 
      (p.authorName && p.authorName.toLowerCase() === student.displayName.toLowerCase());
    const isTeamMember = p.teamMembers && p.teamMembers.some(
      (tm) => tm.name.toLowerCase() === student.displayName.toLowerCase() ||
              (student.studentId && tm.studentId === student.studentId)
    );
    return isAuthor || isTeamMember;
  });

  // If mock data for this specific student has fewer than 2 projects, provide relevant sample showcase projects matching their major
  const fallbackProjects = allProjects.filter(p => p.major === (student.major || 'SIJA')).slice(0, 4);
  const studentProjects = rawProjects.length > 0 ? rawProjects : (fallbackProjects.length > 0 ? fallbackProjects : allProjects.slice(0, 6));

  // Find all achievements (prestasi) belonging to this student
  const studentPrestasi = (allPrestasi || []).filter((item) => {
    const isAuthorId = item.authorId === student.uid;
    const isAuthorName = item.authorName && 
      (item.authorName.toLowerCase().includes(student.displayName.toLowerCase()) || 
       student.displayName.toLowerCase().includes(item.authorName.toLowerCase()));
    return isAuthorId || isAuthorName;
  });

  // Sort projects according to dropdown choice
  const sortedProjects = [...studentProjects].sort((a, b) => {
    if (sortBy === 'popular') {
      return (b.likesCount || 30) - (a.likesCount || 30);
    }
    if (sortBy === 'name') {
      return a.title.localeCompare(b.title);
    }
    return new Date(b.createdAt || '2026-01-01').getTime() - new Date(a.createdAt || '2026-01-01').getTime();
  });

  const nisnDisplay = student.studentId || '541221045';

  // Check if current logged-in user owns this profile or is admin
  const isOwner = !!(
    currentUser && 
    (currentUser.uid === student.uid || 
     (currentUser.email && student.email && currentUser.email.toLowerCase() === student.email.toLowerCase()) || 
     (currentUser.studentId && student.studentId && currentUser.studentId === student.studentId) || 
     (currentUser.displayName && student.displayName && currentUser.displayName.toLowerCase() === student.displayName.toLowerCase()) || 
     currentUser.role === 'admin')
  );

  // Consolidated Edit Profile state
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData>(() => {
    const saved = localStorage.getItem(`profile_data_${student.uid}`);
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return {
      displayName: student.displayName,
      specialization: student.specialization || (student.skills && student.skills[0]) || 'Full Stack Software Engineer',
      major: student.major || 'SIJA',
      batch: student.batch || student.classGrade || 'Angkatan 6',
      studentId: student.studentId || '541221045',
      bio: student.bio || `${student.displayName} adalah siswa SMK Telkom Sidoarjo jurusan ${student.major || 'SIJA'} yang berfokus sebagai ${student.specialization || 'Full Stack Software Engineer'}. Memiliki pengalaman mengerjakan berbagai proyek berbasis industri (PjBL) berstandar tinggi, berorientasi pada solusi digital fungsional, dan siap berkontribusi dalam program magang DUDI.`,
      skills: student.skills && student.skills.length > 0 ? student.skills : ['TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'Docker', 'PostgreSQL', 'Figma'],
      avatarUrl: student.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300',
      bannerUrl: student.bannerUrl || localStorage.getItem(`banner_url_${student.uid}`) || '',
      email: student.email || 'student@smktelkom-sda.sch.id',
      githubUrl: student.githubUrl || 'https://github.com',
      linkedinUrl: student.linkedinUrl || 'https://linkedin.com',
      portfolioUrl: student.portfolioUrl || 'https://portfolio.dev',
      instagramUrl: `https://instagram.com/${student.displayName.toLowerCase().replace(/\s+/g, '')}`,
    };
  });

  const handleSaveProfileData = (updated: ProfileData) => {
    setProfileData(updated);
    try {
      localStorage.setItem(`profile_data_${student.uid}`, JSON.stringify(updated));
    } catch {}
  };

  const batchDisplay = profileData.batch;
  const majorDisplay = profileData.major;
  const specializationDisplay = profileData.specialization;

  // Render full dedicated page for editing profile instead of floating modal popup
  if (isEditProfileModalOpen) {
    return (
      <EditProfilePage
        initialData={profileData}
        showSidebar={true}
        onBack={() => {
          setIsEditProfileModalOpen(false);
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onSave={(updated) => {
          handleSaveProfileData(updated);
          setIsEditProfileModalOpen(false);
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onNavigateHome={() => {
          setIsEditProfileModalOpen(false);
          if (onNavigateTab) onNavigateTab('beranda');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#101828] flex flex-col font-sans selection:bg-[#E52535] selection:text-white w-full">
      
      {/* 1. TOP HERO BANNER & PROFILE HEADER */}
      <div className="bg-white pb-2 w-full">
        
        {/* Inset Rounded Banner matching Figma design */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-20 sm:pt-24">
          <div className="relative h-56 sm:h-72 lg:h-80 w-full rounded-[28px] sm:rounded-[36px] bg-[#F4F4F5] overflow-hidden border border-zinc-200/80 shadow-xs group">
            
            {/* Customizable Banner Image Asset per student */}
            {profileData.bannerUrl ? (
              <img 
                src={profileData.bannerUrl} 
                alt={`${profileData.displayName} Banner`}
                className="w-full h-full object-cover select-none transition-transform duration-500 group-hover:scale-101"
              />
            ) : (
              <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-r from-zinc-100 via-zinc-200 to-zinc-100">
                {/* Concentric Geometric Optical Line Pattern matching Figma */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-60">
                  <svg className="w-full h-full max-h-[320px]" viewBox="0 0 800 320" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M400 30 L750 290 H50 Z" stroke="#71717A" strokeWidth="2.5" />
                    <path d="M400 50 L710 290 H90 Z" stroke="#71717A" strokeWidth="2" />
                    <path d="M400 70 L670 290 H130 Z" stroke="#71717A" strokeWidth="2" />
                    <path d="M400 90 L630 290 H170 Z" stroke="#71717A" strokeWidth="1.5" />
                    <path d="M400 110 L590 290 H210 Z" stroke="#71717A" strokeWidth="1.5" />
                    <path d="M400 130 L550 290 H250 Z" stroke="#71717A" strokeWidth="1.5" />
                    <path d="M400 150 L510 290 H290 Z" stroke="#71717A" strokeWidth="1" />
                    <path d="M400 170 L470 290 H330 Z" stroke="#71717A" strokeWidth="1" />
                    <path d="M400 190 L430 290 H370 Z" stroke="#71717A" strokeWidth="1" />
                  </svg>
                </div>
              </div>
            )}

            {/* Stepped red pixel decoration bar on top */}
            <div className="absolute top-0 inset-x-0 h-2 bg-[#E52535]" />

            {/* Stepped pixel graphic overlay at banner bottom */}
            <div className="absolute bottom-0 inset-x-0 h-4 pointer-events-none select-none opacity-40">
              <img 
                src="/assets/aistudio/hero_bottom_stepped_pixels.png" 
                alt="" 
                className="w-full h-full object-cover object-bottom"
              />
            </div>
          </div>
        </div>

        {/* PROFILE IDENTIFIER CONTAINER (Overlapping Banner) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          
          {/* Avatar & Action Button Row */}
          <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-5">
            
            {/* Avatar Circle */}
            <div className="relative w-28 h-28 sm:w-36 sm:h-36 lg:w-40 lg:h-40 rounded-full p-1.5 bg-white shadow-xl border border-zinc-200/80 shrink-0">
              <img
                src={profileData.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300'}
                alt={profileData.displayName}
                className="w-full h-full object-cover rounded-full"
              />
              {/* Telkom Red Pixel Dot Accent */}
              <span className="absolute bottom-2 right-2 w-5 h-5 bg-[#E52535] rounded-full border-2 border-white shadow-xs" />
            </div>

            {/* Top Right "Bagikan", "Sunting Profil" & "Lihat CV" Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Dropdown Menu untuk Bagikan (Salin Link & Download QR Code) */}
              <div className="relative inline-block">
                <button
                  onClick={() => setIsShareMenuOpen(prev => !prev)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 sm:py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-200/80 transition-all shadow-2xs rounded-full text-xs sm:text-sm font-bold cursor-pointer active:scale-95 shrink-0"
                  title="Bagikan Profil Siswa"
                >
                  {isCopied ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Share2 className="w-4 h-4 text-zinc-700" />
                  )}
                  <span>Bagikan</span>
                </button>

                {/* Dropdown Menu Popup */}
                {isShareMenuOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-30" 
                      onClick={() => setIsShareMenuOpen(false)} 
                    />
                    <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-60 bg-white rounded-2xl shadow-xl border border-zinc-200/90 py-2 z-40 animate-in fade-in zoom-in-95 duration-150">
                      
                      {/* Option 1: Salin Link Profil */}
                      <button
                        onClick={() => {
                          handleCopyLink();
                          setIsShareMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-zinc-50 flex items-center gap-3 text-xs sm:text-sm font-semibold text-zinc-800 transition-colors cursor-pointer group"
                      >
                        <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-700 shrink-0 group-hover:bg-zinc-200">
                          {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Link2 className="w-4 h-4 text-zinc-700" />}
                        </div>
                        <div>
                          <div className="font-bold text-zinc-900 group-hover:text-[#E52535] transition-colors">
                            {isCopied ? 'Tautan Tersalin!' : 'Salin Link Profil'}
                          </div>
                          <div className="text-[11px] text-zinc-500 font-normal">Copy link profil ke clipboard</div>
                        </div>
                      </button>

                      <div className="my-1 border-t border-zinc-100" />

                      {/* Option 2: Download QR Code Profil */}
                      <button
                        onClick={() => {
                          setIsShareMenuOpen(false);
                          setIsQrModalOpen(true);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-red-50/50 flex items-center gap-3 text-xs sm:text-sm font-semibold text-zinc-800 transition-colors cursor-pointer group"
                      >
                        <div className="w-8 h-8 rounded-full bg-[#FEF3F2] flex items-center justify-center text-[#E52535] shrink-0 group-hover:bg-[#E52535] group-hover:text-white transition-colors">
                          <QrCode className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-zinc-900 group-hover:text-[#E52535] transition-colors">
                            Download QR Code Profil
                          </div>
                          <div className="text-[11px] text-zinc-500 font-normal">Simpan QR Code resmi siswa</div>
                        </div>
                      </button>

                    </div>
                  </>
                )}
              </div>

              {/* Button Sunting Profil di Samping Bagikan */}
              <button
                onClick={() => setIsEditProfileModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs sm:text-sm font-bold rounded-full transition-all shadow-md hover:shadow-lg cursor-pointer active:scale-95 shrink-0"
                title="Sunting Profil Siswa"
              >
                <Pencil className="w-4 h-4 text-white" />
                <span>Sunting Profil</span>
              </button>

              <button
                onClick={() => onOpenCVModal({ ...student, displayName: profileData.displayName, avatarUrl: profileData.avatarUrl, bio: profileData.bio, skills: profileData.skills, major: profileData.major as any, specialization: profileData.specialization })}
                className="inline-flex items-center gap-2 px-6 py-2.5 sm:py-3 bg-zinc-900 hover:bg-black text-white text-xs sm:text-sm font-bold rounded-full transition-all shadow-md hover:shadow-lg cursor-pointer active:scale-95 group shrink-0"
              >
                <FileText className="w-4 h-4 text-zinc-300 group-hover:text-white transition-colors" />
                <span>Lihat CV</span>
              </button>
            </div>
          </div>

          {/* Name, Specialization, Description & External Red Icon Badges */}
          <div className="mb-2">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              
              {/* Left Column: Name, Specialization, Bio & Skill Badges */}
              <div className="space-y-2 flex-1">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-zinc-950 tracking-tight">
                  {profileData.displayName}
                </h1>

                <p className="text-sm sm:text-base font-semibold text-zinc-700 flex flex-wrap items-center gap-2 sm:gap-2.5">
                  <span className="text-zinc-950 font-bold">{specializationDisplay}</span>
                  <span className="text-zinc-300 font-normal" aria-hidden="true">•</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-bold text-white bg-[#E52535] rounded-xs uppercase tracking-wider shadow-2xs">
                    {majorDisplay}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 bg-zinc-100 rounded-xs border border-zinc-200/80">
                    {batchDisplay}
                  </span>
                </p>

                {/* Student Profile Description Paragraph */}
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-3xl pt-1 font-normal">
                  {profileData.bio}
                </p>

                {/* Skill Badges */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {profileData.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-0.5 bg-zinc-100 hover:bg-[#FEF3F2] hover:text-[#E52535] text-zinc-700 text-xs font-semibold rounded-md border border-zinc-200/80 transition-colors cursor-default"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right Column: Red Square Icon Badges (Email, GitHub, LinkedIn, Web, Instagram) - Bottom Right */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 lg:self-end pt-3 lg:pt-0 shrink-0">
                {profileData.email && (
                  <a
                    href={`mailto:${profileData.email}`}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                    title={`Email: ${profileData.email}`}
                  >
                    <Mail className="w-5 h-5 text-white transition-transform group-hover:scale-110" />
                  </a>
                )}
                {profileData.githubUrl && (
                  <a
                    href={profileData.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                    title="GitHub"
                  >
                    <Github className="w-5 h-5 text-white transition-transform group-hover:scale-110" />
                  </a>
                )}
                {profileData.linkedinUrl && (
                  <a
                    href={profileData.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                    title="LinkedIn"
                  >
                    <Linkedin className="w-5 h-5 text-white transition-transform group-hover:scale-110" />
                  </a>
                )}
                {profileData.portfolioUrl && (
                  <a
                    href={profileData.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                    title="Portfolio Website"
                  >
                    <Globe className="w-5 h-5 text-white transition-transform group-hover:scale-110" />
                  </a>
                )}
                {profileData.instagramUrl && (
                  <a
                    href={profileData.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                    title="Instagram"
                  >
                    <Instagram className="w-5 h-5 text-white transition-transform group-hover:scale-110" />
                  </a>
                )}
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* 2. SEGMENTED CONTROL TABS & FILTER BAR (Matching Reference Design) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-2 pb-6 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/80 pb-4">
          
          {/* Left Segmented Control Tabs */}
          <div className="flex items-center gap-2">
            
            {/* Proyek Tab */}
            <button
              onClick={() => setActiveTab('projects')}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'projects'
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900'
              }`}
            >
              Proyek
            </button>

            {/* Prestasi Tab */}
            <button
              onClick={() => setActiveTab('prestasi')}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'prestasi'
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900'
              }`}
            >
              Prestasi
            </button>

          </div>

          {/* Right Action: Filter Dropdown & "+ Unggah Prestasi" Button */}
          <div className="flex items-center gap-3">
            
            {/* Add Prestasi Button if on Prestasi Tab */}
            {activeTab === 'prestasi' && (
              <button
                onClick={() => {
                  if (!currentUser && onOpenAuth) {
                    onOpenAuth();
                  } else {
                    setIsSubmitModalOpen(true);
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer active:scale-95 shrink-0"
              >
                <Trophy className="w-4 h-4 text-white" />
                <span>+ Unggah Prestasi</span>
              </button>
            )}

            {/* Sort Dropdown */}
            {activeTab === 'projects' && (
              <div className="relative inline-block">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="appearance-none bg-white border border-zinc-200 rounded-full px-4 py-2 pr-9 text-xs sm:text-sm font-semibold text-zinc-700 hover:border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 cursor-pointer shadow-2xs"
                >
                  <option value="latest">Terbaru</option>
                  <option value="popular">Terpopuler</option>
                  <option value="name">A - Z</option>
                </select>
                <ChevronDown className="w-4 h-4 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            )}

          </div>

        </div>
      </div>

      {/* 3. MAIN CONTENT CARDS GRID (3-COLUMN LAYOUT MATCHING REFERENCE) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pb-16 w-full flex-1">
        
        {/* TAB 1: PROYEK SISWA GRID */}
        {activeTab === 'projects' && (
          sortedProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onSelect={onSelectProject}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-zinc-200/90 p-12 text-center shadow-2xs">
              <FolderOpen className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-zinc-900">Belum Ada Proyek Selesai</h3>
              <p className="text-xs text-zinc-500 mt-1">
                Siswa ini sedang dalam proses pengerjaan karya PjBL semester berjalan.
              </p>
            </div>
          )
        )}

        {/* TAB 2: PRESTASI SISWA GRID (Matching exact StudentPrestasiSection Card design) */}
        {activeTab === 'prestasi' && (
          studentPrestasi.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {studentPrestasi.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectPrestasi && onSelectPrestasi(item)}
                  className="bg-white rounded-[24px] sm:rounded-[28px] p-4 sm:p-5 border border-zinc-200/80 hover:border-zinc-300 shadow-xs hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col sm:flex-row gap-4 sm:gap-5 justify-between items-stretch"
                >
                  {/* Left Column: Text Info */}
                  <div className="flex-1 flex flex-col justify-between py-0.5">
                    <div>
                      {/* Top Row: Red Tag Badge & Date */}
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="bg-[#E52535] text-white text-[11px] sm:text-xs font-bold px-3 py-1 rounded-xl uppercase tracking-wide shadow-2xs">
                          {item.badge}
                        </span>
                        <span className="text-zinc-500 text-xs font-medium">
                          {item.date}
                        </span>
                      </div>

                      {/* Middle Title */}
                      <h3 className="text-zinc-900 font-bold text-base sm:text-lg leading-snug group-hover:text-[#E52535] transition-colors line-clamp-2 my-1.5">
                        {item.title}
                      </h3>

                      {/* Description */}
                      <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Penyelenggara */}
                      {item.organizer && (
                        <p className="text-xs text-zinc-400 truncate mt-1.5" title={item.organizer}>
                          {item.organizer}
                        </p>
                      )}
                    </div>

                    {/* Bottom Row: Author Student & Red Arrow Circle */}
                    <div className="flex items-center justify-between pt-3 mt-3 border-t border-zinc-100">
                      <div className="flex items-center gap-1.5 text-zinc-600 hover:text-[#E52535] text-xs sm:text-sm font-medium transition-colors cursor-pointer group/author">
                        <User className="w-4 h-4 text-zinc-400 group-hover/author:text-[#E52535] shrink-0" />
                        <span className="truncate group-hover/author:underline">
                          {item.authorName || student.displayName} - {item.authorClass || batchDisplay}
                        </span>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-zinc-100 group-hover:bg-[#E52535] flex items-center justify-center text-zinc-700 group-hover:text-white transition-all shadow-2xs shrink-0">
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Image with Corner Pixel Accent Markers */}
                  <div className="relative w-full sm:w-[180px] md:w-[200px] lg:w-[220px] h-[160px] sm:h-auto min-h-[150px] rounded-[18px] sm:rounded-[20px] overflow-hidden shrink-0 bg-zinc-200">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    
                    {/* Top-Right Red Accent Block */}
                    <div className="w-3.5 h-3.5 bg-[#E52535] absolute top-2.5 right-2.5 rounded-xs shadow-xs z-10" />

                    {/* Bottom-Left White Accent Block */}
                    <div className="w-4 h-4 bg-white absolute bottom-3 left-3 rounded-xs shadow-xs z-10" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-zinc-200/90 p-12 text-center shadow-2xs">
              <Trophy className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-zinc-900">Belum Ada Prestasi Terdaftar</h3>
              <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto">
                Siswa ini belum memasukkan rekam kejuaraan atau penghargaan. Klik tombol di bawah untuk menambahkan rekam prestasi baru.
              </p>
              <button
                onClick={() => setIsSubmitModalOpen(true)}
                className="mt-4 px-5 py-2.5 bg-[#E52535] text-white text-xs font-bold rounded-full hover:bg-[#cf1d2d] transition-colors cursor-pointer shadow-sm"
              >
                + Unggah Prestasi Pertama
              </button>
            </div>
          )
        )}

      </div>


      {/* UPLOAD PRESTASI MODAL PRE-FILLED WITH STUDENT DATA */}
      <SubmitPrestasiModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onSubmit={(newPrestasi) => {
          if (onAddPrestasi) {
            onAddPrestasi(newPrestasi);
          }
        }}
        currentUser={currentUser}
        defaultAuthorId={student.uid}
        defaultAuthorName={student.displayName}
        defaultAuthorClass={`${student.batch || 'XII'} ${student.major || 'SIJA'}`}
      />

      {/* QR CODE PROFIL MODAL */}
      {isQrModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setIsQrModalOpen(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border border-zinc-200 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 bg-[#E52535] text-white flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <QrCode className="w-4 h-4" />
                <span>QR Code Profil Siswa</span>
              </div>
              <button
                onClick={() => setIsQrModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all cursor-pointer"
                title="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 text-center flex flex-col items-center">
              
              {/* Student Identification Header */}
              <div className="flex items-center gap-3 mb-4 text-left w-full p-3 bg-zinc-50 rounded-2xl border border-zinc-200/80">
                <img
                  src={profileData.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                  alt={profileData.displayName}
                  className="w-12 h-12 rounded-full object-cover border border-zinc-200 shadow-xs shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="font-extrabold text-sm text-zinc-900 truncate">
                    {profileData.displayName}
                  </h4>
                  <p className="text-xs text-zinc-500 font-medium truncate">
                    {specializationDisplay}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[10px] font-bold bg-[#E52535] text-white px-2 py-0.5 rounded-xs uppercase">
                      {majorDisplay}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono">
                      NISN: {nisnDisplay}
                    </span>
                  </div>
                </div>
              </div>

              {/* QR Code Graphic Frame */}
              <div className="relative p-4 bg-white rounded-2xl border-2 border-dashed border-zinc-300 shadow-inner mb-4 w-full flex flex-col items-center">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(window.location.href)}`}
                  alt={`QR Code ${profileData.displayName}`}
                  className="w-48 h-48 object-contain rounded-lg mx-auto select-none"
                />
                <div className="mt-2 text-[11px] font-mono font-semibold text-zinc-600 tracking-wider">
                  SMK TELKOM SIDOARJO
                </div>
              </div>

              <p className="text-xs text-zinc-500 leading-relaxed mb-5">
                Pindai QR code ini untuk melihat langsung portofolio & karya digital <strong className="text-zinc-800 font-bold">{profileData.displayName}</strong>.
              </p>

              {/* Action Buttons: Download & Copy Link */}
              <div className="flex items-center gap-2.5 w-full">
                <button
                  onClick={handleDownloadQrCode}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs sm:text-sm font-bold rounded-full transition-all shadow-md hover:shadow-lg cursor-pointer active:scale-95"
                >
                  <Download className="w-4 h-4" />
                  <span>Download QR Code</span>
                </button>
                <button
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-200 text-xs sm:text-sm font-bold rounded-full transition-all cursor-pointer active:scale-95"
                  title="Salin Link Profil"
                >
                  {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-zinc-600" />}
                  <span>{isCopied ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <Footer 
        onNavigateTab={onNavigateTab} 
        onOpenAuth={onOpenAuth} 
      />

    </div>
  );
};
