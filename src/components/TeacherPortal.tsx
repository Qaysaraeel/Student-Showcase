import React, { useState } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Search, 
  ExternalLink, 
  Github, 
  Figma, 
  Sliders, 
  Sparkles, 
  ShieldCheck, 
  Send, 
  X, 
  ChevronRight,
  ChevronDown,
  Award,
  Users,
  FileCheck,
  Eye,
  LayoutDashboard,
  FolderGit2,
  Trophy,
  UserCheck,
  Globe,
  LogOut,
  Mail,
  Pencil,
  Plus,
  Hash,
  User,
  Check,
  RotateCcw,
  FileText,
  CheckCircle,
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  TrendingUp,
  BookmarkCheck,
  GraduationCap,
  Camera,
  Upload,
  Image as ImageIcon,
  Save,
  Linkedin,
  Trash2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Project, ProjectStatus, RubricCriteria, IndividualAttribution, Major, ProjectCategory } from '../types';
import { useAuth } from '../context/AuthContext';
import { useProjects } from '../context/ProjectContext';
import { useAchievements } from '../context/AchievementContext';
import { NavPageTab } from './Navbar';
import { 
  AchievementItem, 
  INITIAL_STUDENT_ACHIEVEMENTS, 
  TINGKAT_JUARA_LEVELS, 
  TingkatJuara, 
  normalizeTingkatJuara, 
  getTingkatJuaraBadgeStyle 
} from './StudentWorkspace';
import { PRESTASI_DATA, PrestasiItem } from './StudentPrestasiSection';
import { PrestasiDetailPage } from './PrestasiDetailPage';

export const DTP_CATEGORIES: ProjectCategory[] = [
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

export const getConsistentTingkatJuaraBadgeStyle = (tingkat: string) => {
  if (tingkat === 'Internasional' || tingkat === 'Nasional') {
    return 'bg-red-50 text-[#D92D20] border-red-200/70';
  }
  return 'bg-zinc-100 text-zinc-700 border-zinc-200/70';
};

interface TeacherPortalProps {
  onOpenReportCard: (project: Project) => void;
  onSelectProject?: (project: Project) => void;
  onNavigateTab?: (tab: NavPageTab) => void;
}

export type TeacherSidebarTab = 'overview' | 'projects' | 'prestasi';

export const TeacherPortal: React.FC<TeacherPortalProps> = ({ 
  onOpenReportCard,
  onSelectProject,
  onNavigateTab 
}) => {
  const { activePersona, signOut } = useAuth();
  const { projects, gradeProject, requestRevision, approveProject, toggleHeroShowcase } = useProjects();

  const [activeTab, setActiveTab] = useState<TeacherSidebarTab>('overview');
  const [filterQueue, setFilterQueue] = useState<'all' | 'in_review' | 'needs_revision' | 'approved'>('in_review');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [activeDeliverableTab, setActiveDeliverableTab] = useState<'overview' | 'team' | 'preview'>('overview');
  const [searchProjectQuery, setSearchProjectQuery] = useState('');
  const [filterMajor, setFilterMajor] = useState<'ALL' | Major>('ALL');
  const [filterCategory, setFilterCategory] = useState<'ALL' | ProjectCategory>('ALL');

  const getInitialTeacherProfile = () => {
    const userKey = activePersona?.uid || activePersona?.email || 'default';
    const defaultBanner = activePersona?.bannerUrl || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&auto=format&fit=crop&q=80';
    try {
      const saved = localStorage.getItem(`teacher_portal_profile_${userKey}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          bannerUrl: parsed.bannerUrl || defaultBanner,
          displayName: parsed.displayName || activePersona?.displayName || 'Bambang Sutrisno, S.T., M.Kom',
          avatarUrl: parsed.avatarUrl || activePersona?.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200'
        };
      }
    } catch {}
    return {
      displayName: activePersona?.displayName || 'Bambang Sutrisno, S.T., M.Kom',
      teacherNip: activePersona?.teacherNip || '198403152010011018',
      specialization: activePersona?.specialization || 'Software Engineering & DTP',
      avatarUrl: activePersona?.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200',
      bannerUrl: defaultBanner,
      email: activePersona?.email || 'bambang.sutrisno@smktelkom-sda.sch.id',
      bio: activePersona?.bio || `Guru Pengampu & Asesor Kejuruan Program DTP Lintasan ${activePersona?.specialization || 'PjBL'} SMK Telkom Sidoarjo.`,
      skills: activePersona?.skills && activePersona.skills.length > 0 
        ? activePersona.skills 
        : [activePersona?.specialization || 'Software Developer', 'Kurikulum DTP', 'Rubrik PjBL', 'Asesor BNSP', 'Industri Telkom'],
      githubUrl: activePersona?.githubUrl || 'https://github.com',
      linkedinUrl: activePersona?.linkedinUrl || 'https://linkedin.com',
      schoolOrigin: 'SMK Telkom Sidoarjo',
      certificationStatus: 'Tersertifikasi Asesor BNSP / Industri Telkom'
    };
  };

  // Teacher Profile state with local persistence per teacher account
  const [teacherProfile, setTeacherProfile] = useState(getInitialTeacherProfile);

  // Synchronize teacher profile whenever activePersona switches
  React.useEffect(() => {
    const freshProfile = getInitialTeacherProfile();
    setTeacherProfile(freshProfile);
    setEditFormData(freshProfile);
  }, [activePersona?.uid, activePersona?.email]);

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editFormData, setEditFormData] = useState(teacherProfile);

  // Edit Profile Form State & Refs
  const bannerFileInputRef = React.useRef<HTMLInputElement>(null);
  const avatarFileInputRef = React.useRef<HTMLInputElement>(null);
  const [showBannerUrlInput, setShowBannerUrlInput] = useState(false);
  const [showAvatarUrlInput, setShowAvatarUrlInput] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [newTeacherSkillInput, setNewTeacherSkillInput] = useState('');

  const handleBannerFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setUploadNotice('Ukuran file banner maksimal 5MB');
        setTimeout(() => setUploadNotice(null), 3000);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setEditFormData((prev: any) => ({ ...prev, bannerUrl: reader.result as string }));
          setUploadNotice('Gambar banner berhasil dimuat!');
          setTimeout(() => setUploadNotice(null), 2500);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setUploadNotice('Ukuran file foto profil maksimal 5MB');
        setTimeout(() => setUploadNotice(null), 3000);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setEditFormData((prev: any) => ({ ...prev, avatarUrl: reader.result as string }));
          setUploadNotice('Foto profil berhasil dimuat!');
          setTimeout(() => setUploadNotice(null), 2500);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddTeacherSkill = () => {
    const trimmed = newTeacherSkillInput.trim();
    const currentSkills = editFormData.skills || [];
    if (trimmed && !currentSkills.includes(trimmed)) {
      setEditFormData({ ...editFormData, skills: [...currentSkills, trimmed] });
      setNewTeacherSkillInput('');
    }
  };

  const handleRemoveTeacherSkill = (skillToRemove: string) => {
    const currentSkills = editFormData.skills || [];
    setEditFormData({ ...editFormData, skills: currentSkills.filter((s: string) => s !== skillToRemove) });
  };

  const handleSaveTeacherProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setTeacherProfile(editFormData);
    const userKey = activePersona?.uid || activePersona?.email || 'default';
    try {
      localStorage.setItem(`teacher_portal_profile_${userKey}`, JSON.stringify(editFormData));
    } catch {}
    setIsEditProfileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setToastMessage('Profil Guru & Asesor berhasil diperbarui!');
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Toast / notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Prestasi Verification State (Synced with Firestore)
  const { achievements, approveAchievement, requestRevisionAchievement } = useAchievements();

  const [prestasiFilter, setPrestasiFilter] = useState<'all' | 'in_review' | 'approved'>('all');
  const [searchPrestasiQuery, setSearchPrestasiQuery] = useState('');
  const [prestasiMajorFilter, setPrestasiMajorFilter] = useState<'ALL' | Major>('ALL');
  const [prestasiCategoryFilter, setPrestasiCategoryFilter] = useState<'ALL' | ProjectCategory>('ALL');
  const [selectedPrestasiForDetail, setSelectedPrestasiForDetail] = useState<PrestasiItem | null>(null);

  // Modal notes for reviewing / requesting revision on achievement
  const [revisionAchTarget, setRevisionAchTarget] = useState<AchievementItem | null>(null);
  const [revisionAchNotes, setRevisionAchNotes] = useState<string>('');

  // Modal notes for approve achievement with teacher compliments
  const [approveAchTarget, setApproveAchTarget] = useState<AchievementItem | null>(null);
  const [approveAchNotes, setApproveAchNotes] = useState<string>('Disetujui dan terverifikasi sesuai bukti sertifikat kejuaraan resmi.');

  // Modal preview cert image
  const [previewCertUrl, setPreviewCertUrl] = useState<string | null>(null);

  // Dynamic rubric scores state for right panel
  const [rubricScores, setRubricScores] = useState<RubricCriteria>({
    planning: 90,
    technicalExecution: 92,
    innovation: 90,
    presentationDocumentation: 88,
    teamCollaboration: 92
  });

  const [competencyFeedback, setCompetencyFeedback] = useState<string>(
    'Implementasi proyek sangat solid dan sesuai dengan standar industri. Antarmuka responsif dan alur data terstruktur.'
  );
  const [revisionNotesInput, setRevisionNotesInput] = useState<string>('');
  const [isSubmittingScore, setIsSubmittingScore] = useState<boolean>(false);
  const [isNominateHero, setIsNominateHero] = useState<boolean>(false);

  // Selected project for dedicated rubric assessment screen (null shows Table View)
  const selectedProject = selectedProjectId ? (projects.find(p => p.id === selectedProjectId) || null) : null;

  // Synchronize rubric form when selecting project
  const handleSelectProjectForGrading = (proj: Project) => {
    setSelectedProjectId(proj.id);
    setActiveDeliverableTab('overview');
    if (proj.assessment) {
      setRubricScores(proj.assessment.rubricScores);
      setCompetencyFeedback(proj.assessment.competencyFeedback);
    } else {
      setRubricScores({
        planning: 88,
        technicalExecution: 90,
        innovation: 85,
        presentationDocumentation: 85,
        teamCollaboration: 90
      });
      setCompetencyFeedback('Proyek menunjukkan implementasi PjBL yang matang dan memenuhi standar kompetensi industri.');
    }
    setRevisionNotesInput(proj.revisionNotes || '');
    setIsNominateHero(proj.isHeroShowcase || false);
  };

  // Weighted score calculation
  const weightedFinalScore = Number((
    rubricScores.planning * 0.20 +
    rubricScores.technicalExecution * 0.30 +
    rubricScores.innovation * 0.20 +
    rubricScores.presentationDocumentation * 0.15 +
    rubricScores.teamCollaboration * 0.15
  ).toFixed(1));

  const getPredicate = (score: number): 'A' | 'B+' | 'B' | 'C' => {
    if (score >= 90) return 'A';
    if (score >= 82) return 'B+';
    if (score >= 75) return 'B';
    return 'C';
  };

  const handleSaveAndApprove = async () => {
    if (!selectedProject) return;
    setIsSubmittingScore(true);

    try {
      await gradeProject(selectedProject.id, {
        mentorId: activePersona.uid,
        mentorName: activePersona.displayName,
        mentorNip: activePersona.teacherNip || '198403152010011018',
        rubricScores,
        finalScore: weightedFinalScore,
        gradePredicate: getPredicate(weightedFinalScore),
        competencyFeedback: competencyFeedback || 'Proyek terverifikasi memenuhi standar kompetensi PjBL SMK Telkom Sidoarjo.',
        status: 'published'
      });

      if (isNominateHero && !selectedProject.isHeroShowcase) {
        await toggleHeroShowcase(selectedProject.id);
      }

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      setToastMessage(`Sukses! Proyek "${selectedProject.title}" berhasil diverifikasi dengan nilai ${weightedFinalScore} (${getPredicate(weightedFinalScore)}).`);
      setTimeout(() => setToastMessage(null), 4000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmittingScore(false);
    }
  };

  const handleSendRevision = async () => {
    if (!selectedProject) return;
    if (!revisionNotesInput.trim()) {
      alert('Mohon masukkan catatan perbaikan yang spesifik agar siswa dapat merevisi deliverable.');
      return;
    }

    try {
      await requestRevision(selectedProject.id, revisionNotesInput);
      setToastMessage(`Catatan revisi telah dikirimkan kepada tim siswa ${selectedProject.authorName}.`);
      setTimeout(() => setToastMessage(null), 4000);
    } catch (e) {
      console.error(e);
    }
  };

  // Prestasi Handlers
  const handleApproveAchievement = async (ach: AchievementItem, notes?: string) => {
    await approveAchievement(
      ach.id, 
      activePersona.displayName, 
      notes || 'Prestasi telah diverifikasi dan divalidasi oleh Asesor/Guru Pembimbing.'
    );

    confetti({
      particleCount: 90,
      spread: 60,
      origin: { y: 0.6 }
    });
    setApproveAchTarget(null);
    setToastMessage(`Prestasi "${ach.title}" berhasil disetujui & diverifikasi.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleRequestAchievementRevision = async (ach: AchievementItem, notes: string) => {
    if (!notes.trim()) {
      alert('Mohon berikan catatan verifikasi untuk siswa.');
      return;
    }

    await requestRevisionAchievement(ach.id, notes);

    setRevisionAchTarget(null);
    setRevisionAchNotes('');
    setToastMessage(`Catatan perbaikan prestasi telah dikirimkan kepada siswa.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const convertToPrestasiItem = (ach: AchievementItem): PrestasiItem => {
    const verifiedLevel = normalizeTingkatJuara(ach.level || ach.badge);
    return {
      id: ach.id,
      title: ach.title,
      badge: verifiedLevel.toUpperCase(),
      category: ach.category || 'Rekayasa Perangkat Lunak',
      level: verifiedLevel === 'Kab/Kota' ? 'Kabupaten' : (verifiedLevel as any),
      date: ach.date || (ach.year ? `Tahun ${ach.year}` : '15 September 2026'),
      authorName: ach.authorName || 'Siswa SMK Telkom',
      authorClass: 'XII SIJA 1',
      authorId: ach.authorId || 'usr_student',
      image: ach.certImageUrl || (ach.certUrl?.startsWith('http') ? ach.certUrl : null) || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80',
      description: ach.description || `Pencapaian ${ach.title} tingkat ${verifiedLevel} oleh siswa SMK Telkom Sidoarjo.`,
      fullContent: ach.description || `Pencapaian prestasi ${ach.title} tingkat ${verifiedLevel} yang dibimbing oleh ${ach.mentor || activePersona.displayName}.`,
      organizer: ach.organizer || 'Kemendikbudristek & Balai Talenta',
      mentor: ach.mentor || ach.verifiedBy || activePersona.displayName,
      tags: ach.tags && ach.tags.length > 0 ? ach.tags : [`#Tingkat${verifiedLevel.replace(/[\/\s]/g, '')}`, '#PrestasiSiswa'],
      likesCount: 1,
      galleryImages: [ach.certImageUrl || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80']
    };
  };

  const handleLogout = async () => {
    await signOut();
    if (onNavigateTab) {
      onNavigateTab('beranda');
    }
  };

  // Filtered queue of projects
  const queueProjects = projects.filter((p) => {
    const matchesFilter = filterQueue === 'all' || p.status === filterQueue;
    const matchesMajor = filterMajor === 'ALL' || p.major === filterMajor;
    const matchesCategory = filterCategory === 'ALL' || p.category === filterCategory;
    const matchesSearch = !searchProjectQuery.trim() || 
      p.title.toLowerCase().includes(searchProjectQuery.toLowerCase()) ||
      p.authorName.toLowerCase().includes(searchProjectQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchProjectQuery.toLowerCase()) ||
      (p.major && p.major.toLowerCase().includes(searchProjectQuery.toLowerCase())) ||
      (p.teamMembers && p.teamMembers.some(m => m.name.toLowerCase().includes(searchProjectQuery.toLowerCase())));
    return matchesFilter && matchesMajor && matchesCategory && matchesSearch;
  });

  // Filtered achievements
  const filteredPrestasi = achievements.filter((ach) => {
    const matchesFilter = prestasiFilter === 'all' || ach.status === prestasiFilter;
    
    const matchesMajor = prestasiMajorFilter === 'ALL' || 
      (ach as any).major === prestasiMajorFilter ||
      (ach.teamMembers && ach.teamMembers.some(m => m.role?.toUpperCase().includes(prestasiMajorFilter))) ||
      (ach.tags && ach.tags.some(t => t.toUpperCase().includes(prestasiMajorFilter))) ||
      ach.title.toUpperCase().includes(prestasiMajorFilter);

    const matchesCategory = prestasiCategoryFilter === 'ALL' ||
      ach.category.toLowerCase().includes(prestasiCategoryFilter.toLowerCase()) ||
      (ach.tags && ach.tags.some(t => t.toLowerCase().includes(prestasiCategoryFilter.toLowerCase())));

    const matchesSearch = !searchPrestasiQuery.trim() ||
      ach.title.toLowerCase().includes(searchPrestasiQuery.toLowerCase()) ||
      (ach.authorName && ach.authorName.toLowerCase().includes(searchPrestasiQuery.toLowerCase())) ||
      ach.organizer.toLowerCase().includes(searchPrestasiQuery.toLowerCase()) ||
      ach.category.toLowerCase().includes(searchPrestasiQuery.toLowerCase()) ||
      (ach.teamMembers && ach.teamMembers.some(m => m.name.toLowerCase().includes(searchPrestasiQuery.toLowerCase())));

    return matchesFilter && matchesMajor && matchesCategory && matchesSearch;
  });

  // KPI Calculations
  const approvedProjectsCount = projects.filter(p => p.status === 'approved').length;
  const inReviewProjectsCount = projects.filter(p => p.status === 'in_review').length;
  const inReviewPrestasiCount = achievements.filter(a => a.status === 'in_review').length;
  const approvedPrestasiCount = achievements.filter(a => a.status === 'approved').length;

  const averageScore = (() => {
    const graded = projects.filter(p => p.assessment?.finalScore);
    if (graded.length === 0) return '91.2';
    const sum = graded.reduce((acc, p) => acc + (p.assessment?.finalScore || 0), 0);
    return (sum / graded.length).toFixed(1);
  })();

  if (isEditProfileOpen) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] text-[#101828] font-sans flex flex-col selection:bg-[#D92D20] selection:text-white relative">
        {/* Floating Vertical Icon Dock Sidebar */}
        <aside className="fixed left-5 top-5 bottom-5 w-[72px] bg-[#D92D20] border border-[#B91C1C] rounded-[20px] flex flex-col items-center justify-between py-5 z-40 hidden lg:flex shadow-md">
          {/* Top Logo */}
          <div className="flex flex-col items-center gap-1 group relative">
            <button
              type="button"
              onClick={() => {
                setIsEditProfileOpen(false);
                if (onNavigateTab) onNavigateTab('beranda');
              }}
              className="w-10 h-10 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
              title="Kembali ke Beranda"
            >
              <img
                src="/assets/aistudio/image_1__Traced__e4108878.png"
                alt="Logo Telkom Schools"
                className="w-full h-full object-contain"
              />
            </button>
            <div className="absolute left-[78px] top-2 hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
              SMK Telkom Sidoarjo
            </div>
          </div>

          {/* Navigation Icons */}
          <nav className="flex flex-col items-center gap-3">
            {[
              { id: 'overview' as TeacherSidebarTab, label: 'Ringkasan Dashboard', icon: LayoutDashboard },
              { id: 'projects' as TeacherSidebarTab, label: 'Review Proyek Siswa', icon: FolderGit2, badge: inReviewProjectsCount },
              { id: 'prestasi' as TeacherSidebarTab, label: 'Review Prestasi Siswa', icon: Trophy, badge: inReviewPrestasiCount }
            ].map((menu) => {
              const Icon = menu.icon;
              const isActive = menu.id === 'overview';

              return (
                <div key={menu.id} className="relative group flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditProfileOpen(false);
                      setActiveTab(menu.id);
                      if (menu.id === 'projects') {
                        setSelectedProjectId(null);
                      }
                    }}
                    className={`w-[44px] h-[44px] rounded-[12px] flex items-center justify-center transition-all cursor-pointer relative ${
                      isActive
                        ? 'bg-white shadow-md text-[#D92D20] scale-105'
                        : 'text-white/80 hover:text-white hover:bg-white/10 border border-transparent'
                    }`}
                  >
                    <Icon className={`w-5 h-5 stroke-[2] ${isActive ? 'text-[#D92D20]' : 'text-white'}`} />
                    {menu.badge && menu.badge > 0 ? (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 text-amber-950 font-bold text-[9px] rounded-full flex items-center justify-center shadow-xs">
                        {menu.badge}
                      </span>
                    ) : null}
                  </button>

                  <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                    {menu.label}
                  </div>
                </div>
              );
            })}

            <div className="relative group flex items-center">
              <button
                type="button"
                onClick={() => {
                  setIsEditProfileOpen(false);
                  if (onNavigateTab) onNavigateTab('beranda');
                }}
                className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer border border-transparent"
                title="Kembali ke Beranda"
              >
                <Globe className="w-5 h-5 stroke-[2]" />
              </button>
              <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                Kembali ke Beranda
              </div>
            </div>
          </nav>

          {/* Bottom Logout */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative group flex items-center">
              <button
                type="button"
                onClick={handleLogout}
                className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center text-white/90 hover:text-white hover:bg-white/20 transition-all cursor-pointer"
                title="Keluar dari Akun"
              >
                <LogOut className="w-5 h-5 stroke-[2]" />
              </button>
              <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                Keluar Akun
              </div>
            </div>
          </div>
        </aside>

        {/* Main Full Page Form */}
        <main className="max-w-3xl mx-auto px-4 sm:px-8 py-6 sm:py-8 w-full flex-1 lg:pl-[112px]">
          {/* Top Breadcrumb Row */}
          <div className="pb-6 border-b border-zinc-200">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm sm:text-base">
              <button
                type="button"
                onClick={() => {
                  setIsEditProfileOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="font-medium text-zinc-500 hover:text-[#D92D20] transition-colors cursor-pointer"
              >
                Dashboard Guru
              </button>
              <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
              <span className="font-extrabold text-zinc-900">
                Sunting Profil
              </span>
            </nav>
          </div>

          {uploadNotice && (
            <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{uploadNotice}</span>
            </div>
          )}

          <form onSubmit={handleSaveTeacherProfile} className="mt-6 space-y-7 pb-20">
            {/* Banner Profil */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-extrabold text-zinc-900">
                  Banner Profil
                </label>
                <button
                  type="button"
                  onClick={() => setShowBannerUrlInput(!showBannerUrlInput)}
                  className="text-xs text-[#D92D20] hover:underline font-semibold cursor-pointer"
                >
                  {showBannerUrlInput ? 'Sembunyikan URL' : 'Atau Masukkan URL'}
                </button>
              </div>

              <div className="relative w-full h-44 sm:h-56 rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-300 group">
                {editFormData.bannerUrl ? (
                  <img
                    src={editFormData.bannerUrl}
                    alt="Banner Profil"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-100 text-zinc-400 gap-2">
                    <ImageIcon className="w-8 h-8 text-zinc-300" />
                    <span className="text-xs font-medium text-zinc-500">Belum ada gambar banner</span>
                  </div>
                )}

                <div className="absolute inset-0 bg-black/40 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => bannerFileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white text-zinc-900 rounded-xl text-xs font-bold shadow-md hover:bg-zinc-50 cursor-pointer transition-all active:scale-95"
                  >
                    <Upload className="w-4 h-4 text-[#D92D20]" />
                    <span>Upload Gambar Banner</span>
                  </button>
                  {editFormData.bannerUrl && (
                    <button
                      type="button"
                      onClick={() => setEditFormData({ ...editFormData, bannerUrl: '' })}
                      className="p-2 bg-white text-red-600 rounded-xl hover:bg-red-50 shadow-md cursor-pointer transition-all"
                      title="Hapus Banner"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <input
                ref={bannerFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleBannerFileChange}
                className="hidden"
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => bannerFileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-xl text-xs font-bold cursor-pointer transition-colors border border-zinc-200"
                >
                  <Upload className="w-3.5 h-3.5 text-[#D92D20]" />
                  <span>Pilih File Banner dari Perangkat (Maks 5MB)</span>
                </button>
              </div>

              {showBannerUrlInput && (
                <input
                  type="url"
                  value={editFormData.bannerUrl || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, bannerUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-xs text-zinc-900 focus:outline-none focus:border-[#D92D20]"
                />
              )}
            </div>

            <div className="border-t border-zinc-200" />

            {/* Foto Profil Guru */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-extrabold text-zinc-900">
                  Foto Profil Guru
                </label>
                <button
                  type="button"
                  onClick={() => setShowAvatarUrlInput(!showAvatarUrlInput)}
                  className="text-xs text-[#D92D20] hover:underline font-semibold cursor-pointer"
                >
                  {showAvatarUrlInput ? 'Sembunyikan URL' : 'Atau Masukkan URL'}
                </button>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative w-24 h-24 rounded-full overflow-hidden bg-zinc-200 border-2 border-zinc-300 shrink-0 group">
                  <img
                    src={editFormData.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200'}
                    alt="Avatar Guru"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => avatarFileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer"
                    title="Ganti Foto Profil"
                  >
                    <Camera className="w-6 h-6 text-white" />
                  </button>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => avatarFileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#D92D20] hover:bg-[#b91c1c] text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-2xs"
                  >
                    <Upload className="w-3.5 h-3.5 text-white" />
                    <span>Upload Foto Profil Baru</span>
                  </button>
                  <p className="text-[11px] text-zinc-500">
                    Format JPG, PNG atau WebP (Rasio 1:1, Maks 5MB).
                  </p>
                </div>
              </div>

              <input
                ref={avatarFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFileChange}
                className="hidden"
              />

              {/* Preset Avatars */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] text-zinc-400 font-semibold">Preset Cepat:</span>
                {[
                  { label: 'Guru 1', url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200' },
                  { label: 'Guru 2', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200' },
                  { label: 'Guru 3', url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200' },
                ].map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setEditFormData({ ...editFormData, avatarUrl: p.url })}
                    className={`text-xs px-2.5 py-1 rounded-lg border font-medium cursor-pointer transition-all ${
                      editFormData.avatarUrl === p.url
                        ? 'border-[#D92D20] bg-red-50 text-[#D92D20] font-bold'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {showAvatarUrlInput && (
                <input
                  type="url"
                  value={editFormData.avatarUrl || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, avatarUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-xs text-zinc-900 focus:outline-none focus:border-[#D92D20]"
                />
              )}
            </div>

            <div className="border-t border-zinc-200" />

            {/* Nama Lengkap & NIP */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-extrabold text-zinc-900 mb-1.5">
                    Nama Lengkap & Gelar <span className="text-[#D92D20]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.displayName}
                    onChange={(e) => setEditFormData({ ...editFormData, displayName: e.target.value })}
                    placeholder="Contoh: Bambang Sutrisno, S.T., M.Kom"
                    className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20] font-medium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-zinc-900 mb-1.5">
                    NIP / Identitas Pendidik <span className="text-[#D92D20]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.teacherNip}
                    onChange={(e) => setEditFormData({ ...editFormData, teacherNip: e.target.value })}
                    placeholder="Contoh: 198403152010011018"
                    className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-extrabold text-zinc-900 mb-1.5">
                    Email Resmi <span className="text-[#D92D20]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    placeholder="bambang.sutrisno@smktelkom-sda.sch.id"
                    className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20] font-medium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-zinc-900 mb-1.5">
                    Bidang Keahlian / Kategori DTP
                  </label>
                  <select
                    value={editFormData.specialization}
                    onChange={(e) => setEditFormData({ ...editFormData, specialization: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20] font-medium cursor-pointer"
                  >
                    <option value="Software Engineering & DTP">Software Engineering & DTP</option>
                    {DTP_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                    <option value="Jaringan & Cloud Computing">Jaringan & Cloud Computing</option>
                    <option value="Multimedia & UI/UX Design">Multimedia & UI/UX Design</option>
                  </select>
                </div>
              </div>

            </div>

            <div className="border-t border-zinc-200" />

            {/* Deskripsi / Bio Ringkas Guru Pembimbing */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-extrabold text-zinc-900">
                  Deskripsi / Bio Ringkas Guru Pembimbing
                </label>
                <span className="text-xs text-zinc-400 font-medium">
                  {(editFormData.bio || '').length} karakter
                </span>
              </div>
              <textarea
                rows={4}
                value={editFormData.bio || ''}
                onChange={(e) => setEditFormData({ ...editFormData, bio: e.target.value })}
                placeholder="Deskripsikan fokus bimbingan, pengalaman industri, atau catatan untuk siswa..."
                className="w-full px-4 py-3 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20] leading-relaxed font-medium"
              />
            </div>

            <div className="border-t border-zinc-200" />

            {/* Keahlian & Tag Kompetensi Guru Asesor */}
            <div className="space-y-3">
              <label className="block text-sm font-extrabold text-zinc-900">
                Keahlian &amp; Tag Kompetensi Guru Asesor
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newTeacherSkillInput}
                  onChange={(e) => setNewTeacherSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTeacherSkill();
                    }
                  }}
                  placeholder="Ketik keahlian (contoh: Rubrik PjBL, Asesor BNSP) lalu tekan Enter"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20] font-medium"
                />
                <button
                  type="button"
                  onClick={handleAddTeacherSkill}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#D92D20] hover:bg-[#b91c1c] text-white text-xs font-bold rounded-xl cursor-pointer transition-colors shadow-2xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {(editFormData.skills || []).map((skill: string, idx: number) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-100 border border-zinc-300 text-zinc-800 rounded-lg text-xs font-semibold shadow-2xs"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTeacherSkill(skill)}
                      className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-zinc-300 text-zinc-500 hover:text-zinc-800 cursor-pointer"
                      title={`Hapus ${skill}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-zinc-200" />

            {/* Link External & Kontak */}
            <div className="space-y-4">
              <label className="block text-sm font-extrabold text-zinc-900">
                Link External &amp; Profil Profesional
              </label>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1 flex items-center gap-1.5">
                  <Github className="w-3.5 h-3.5 text-zinc-800" />
                  <span>Tautan Profil GitHub</span>
                </label>
                <input
                  type="url"
                  value={editFormData.githubUrl || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, githubUrl: e.target.value })}
                  placeholder="https://github.com/username"
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#D92D20] font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1 flex items-center gap-1.5">
                  <Linkedin className="w-3.5 h-3.5 text-blue-600" />
                  <span>Tautan Profil LinkedIn</span>
                </label>
                <input
                  type="url"
                  value={editFormData.linkedinUrl || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, linkedinUrl: e.target.value })}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#D92D20] font-medium"
                />
              </div>
            </div>

            {/* Tombol Aksi Bawah */}
            <div className="pt-6 border-t border-zinc-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsEditProfileOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-5 py-2.5 rounded-xl border border-zinc-300 bg-white text-xs sm:text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#D92D20] hover:bg-[#b91c1c] text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer active:scale-95"
              >
                <Save className="w-4 h-4 text-white" />
                <span>Simpan Perubahan</span>
              </button>
            </div>
          </form>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#101828] font-sans flex flex-col select-none relative">
      
      {/* =========================================================================
          [FLOATING VERTICAL ICON DOCK SIDEBAR (Matching Student Workspace)]
         ========================================================================= */}
      <aside className="fixed left-5 top-5 bottom-5 w-[72px] bg-[#D92D20] border border-[#B91C1C] rounded-[20px] flex flex-col items-center justify-between py-5 z-40 hidden lg:flex shadow-md">
        
        {/* Top: Logo Telkom Schools */}
        <div className="flex flex-col items-center gap-1 group relative">
          <button
            onClick={() => onNavigateTab && onNavigateTab('beranda')}
            className="w-10 h-10 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
            title="Kembali ke Beranda"
          >
            <img
              src="/assets/aistudio/image_1__Traced__e4108878.png"
              alt="Logo Telkom Schools"
              className="w-full h-full object-contain"
            />
          </button>
          <div className="absolute left-[78px] top-2 hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
            SMK Telkom Sidoarjo
          </div>
        </div>

        {/* Center: Navigation Icons */}
        <nav className="flex flex-col items-center gap-3">
          {[
            { id: 'overview' as TeacherSidebarTab, label: 'Ringkasan Dashboard', icon: LayoutDashboard },
            { id: 'projects' as TeacherSidebarTab, label: 'Review Proyek Siswa', icon: FolderGit2, badge: inReviewProjectsCount },
            { id: 'prestasi' as TeacherSidebarTab, label: 'Review Prestasi Siswa', icon: Trophy, badge: inReviewPrestasiCount }
          ].map((menu) => {
            const Icon = menu.icon;
            const isActive = activeTab === menu.id;

            return (
              <div key={menu.id} className="relative group flex items-center">
                <button
                  onClick={() => {
                    setActiveTab(menu.id);
                    if (menu.id === 'projects') {
                      setSelectedProjectId(null);
                    }
                  }}
                  className={`w-[44px] h-[44px] rounded-[12px] flex items-center justify-center transition-all cursor-pointer relative ${
                    isActive
                      ? 'bg-white shadow-md text-[#D92D20] scale-105'
                      : 'text-white/80 hover:text-white hover:bg-white/10 border border-transparent'
                  }`}
                >
                  <Icon className={`w-5 h-5 stroke-[2] ${isActive ? 'text-[#D92D20]' : 'text-white'}`} />
                  {menu.badge && menu.badge > 0 ? (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 text-amber-950 font-bold text-[9px] rounded-full flex items-center justify-center shadow-xs">
                      {menu.badge}
                    </span>
                  ) : null}
                </button>

                {/* Instant Floating Tooltip */}
                <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                  {menu.label}
                </div>
              </div>
            );
          })}

          {/* Beranda Navigation Button */}
          <div className="relative group flex items-center">
            <button
              onClick={() => onNavigateTab && onNavigateTab('beranda')}
              className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer border border-transparent"
              title="Kembali ke Beranda Publik"
            >
              <Globe className="w-5 h-5 stroke-[2]" />
            </button>
            <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
              Kembali ke Beranda
            </div>
          </div>
        </nav>

        {/* Bottom: Logout */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative group flex items-center">
            <button
              onClick={handleLogout}
              className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center text-white/90 hover:text-white hover:bg-white/20 transition-all cursor-pointer"
              title="Keluar dari Akun"
            >
              <LogOut className="w-5 h-5 stroke-[2]" />
            </button>
            <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
              Keluar Akun
            </div>
          </div>
        </div>
      </aside>

      {/* =========================================================================
          [MOBILE TOP BAR]
         ========================================================================= */}
      <div className="lg:hidden flex items-center justify-between bg-[#D92D20] text-white p-4 shadow-md sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 flex items-center justify-center">
            <img
              src="/assets/aistudio/image_1__Traced__e4108878.png"
              alt="Logo Telkom Schools"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <span className="font-extrabold text-sm block leading-none">Portal Guru Asesor</span>
            <span className="text-[10px] opacity-80 leading-none">SMK Telkom Sidoarjo</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'overview' as TeacherSidebarTab, icon: LayoutDashboard },
            { id: 'projects' as TeacherSidebarTab, icon: FolderGit2 },
            { id: 'prestasi' as TeacherSidebarTab, icon: Trophy }
          ].map((m) => {
            const Icon = m.icon;
            const isActive = activeTab === m.id;
            return (
              <button
                key={m.id}
                onClick={() => {
                  setActiveTab(m.id);
                  if (m.id === 'projects') {
                    setSelectedProjectId(null);
                  }
                }}
                className={`p-2 rounded-lg transition-all ${
                  isActive ? 'bg-white text-[#D92D20] shadow-xs' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}

          <button
            onClick={() => onNavigateTab && onNavigateTab('beranda')}
            className="p-2 rounded-lg transition-all text-white/80 hover:bg-white/10"
            title="Kembali ke Beranda"
          >
            <Globe className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* =========================================================================
          [MAIN CONTENT CANVAS (Left Padding 112px for Floating Red Dock)]
         ========================================================================= */}
      <main className="flex-1 lg:pl-[112px] p-4 sm:p-8 lg:p-10 max-w-7xl mx-auto w-full space-y-6">

        {/* Toast Alert Notice */}
        {toastMessage && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-bold text-emerald-800 flex items-center justify-between shadow-xs animate-in fade-in duration-150">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button
              onClick={() => setToastMessage(null)}
              className="text-emerald-700 hover:text-emerald-900 text-xs p-1"
            >
              ✕
            </button>
          </div>
        )}

        {/* Teacher Profile Header */}
        {activeTab !== 'projects' && activeTab !== 'prestasi' && (
          <div className="w-full space-y-4 pb-6">
            {/* Banner Container behind profile */}
            <div className="relative h-44 sm:h-60 lg:h-68 w-full rounded-[24px] sm:rounded-[32px] bg-[#F4F4F5] overflow-hidden border border-zinc-200/80 shadow-xs group">
              <img 
                src={teacherProfile.bannerUrl || activePersona?.bannerUrl || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&auto=format&fit=crop&q=80'} 
                alt={`${teacherProfile.displayName} Banner`}
                className="w-full h-full object-cover select-none transition-transform duration-500 group-hover:scale-101"
              />
              {/* Stepped red pixel decoration bar on top */}
              <div className="absolute top-0 inset-x-0 h-2 bg-[#D92D20]" />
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
                <span className="absolute bottom-2 right-2 w-5 h-5 bg-[#D92D20] rounded-full border-2 border-white shadow-xs" />
              </div>

              {/* Action Buttons: Sunting Profil */}
              <div className="flex flex-wrap items-center gap-2.5 z-10">
                <button
                  onClick={() => {
                    setEditFormData(teacherProfile);
                    setIsEditProfileOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 bg-[#D92D20] hover:bg-[#b91c1c] text-white text-xs sm:text-sm font-bold rounded-full transition-all shadow-md hover:shadow-lg cursor-pointer active:scale-95 shrink-0"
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
                    <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-bold text-white bg-[#D92D20] rounded-xs uppercase tracking-wider shadow-2xs">
                      Guru DTP
                    </span>
                    <span className="text-zinc-950 font-bold">
                      {teacherProfile.specialization || 'Software Engineering & DTP'}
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
                          className="px-2.5 py-0.5 bg-zinc-100 hover:bg-[#FEF3F2] hover:text-[#D92D20] text-zinc-700 text-xs font-semibold rounded-md border border-zinc-200/80 transition-colors"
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
                        className="w-9 h-9 sm:w-10 sm:h-10 bg-[#D92D20] hover:bg-[#b91c1c] text-white rounded-xl flex items-center justify-center transition-all shadow-2xs"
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
                        className="w-9 h-9 sm:w-10 sm:h-10 bg-[#D92D20] hover:bg-[#b91c1c] text-white rounded-xl flex items-center justify-center transition-all shadow-2xs"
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
                        className="w-9 h-9 sm:w-10 sm:h-10 bg-[#D92D20] hover:bg-[#b91c1c] text-white rounded-xl flex items-center justify-center transition-all shadow-2xs"
                        title="LinkedIn / Website"
                      >
                        <Globe className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 4 KPI Metrics Cards Container - Clean & Crisp Design */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5 pt-5 border-t border-zinc-200/80">
              <div className="p-4 rounded-lg bg-white border border-[#E4E7EC] hover:border-zinc-300 transition-all shadow-2xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Proyek Dinilai</span>
                  <div className="w-7 h-7 rounded-md bg-zinc-100 text-zinc-700 flex items-center justify-center">
                    <FileCheck className="w-3.5 h-3.5" />
                  </div>
                </div>
                <p className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">{approvedProjectsCount}</p>
                <p className="text-[11px] text-zinc-500 mt-1 font-medium">Terverifikasi & Diberi Nilai</p>
              </div>

              <div className="p-4 rounded-lg bg-white border border-[#E4E7EC] hover:border-red-200 transition-all shadow-2xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Antrean Proyek</span>
                  <div className="w-7 h-7 rounded-md bg-red-50 text-[#D92D20] flex items-center justify-center">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                </div>
                <p className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">{inReviewProjectsCount}</p>
                <p className="text-[11px] text-[#D92D20] mt-1 font-semibold">Menunggu Evaluasi Asesor</p>
              </div>

              <div className="p-4 rounded-lg bg-white border border-[#E4E7EC] hover:border-red-200 transition-all shadow-2xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Antrean Prestasi</span>
                  <div className="w-7 h-7 rounded-md bg-red-50 text-[#D92D20] flex items-center justify-center">
                    <Trophy className="w-3.5 h-3.5" />
                  </div>
                </div>
                <p className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">{inReviewPrestasiCount}</p>
                <p className="text-[11px] text-[#D92D20] mt-1 font-semibold">Perlu Validasi Guru</p>
              </div>

              <div className="p-4 rounded-lg bg-white border border-[#E4E7EC] hover:border-zinc-300 transition-all shadow-2xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Rata-Rata Nilai</span>
                  <div className="w-7 h-7 rounded-md bg-zinc-100 text-zinc-700 flex items-center justify-center">
                    <Award className="w-3.5 h-3.5" />
                  </div>
                </div>
                <p className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">{averageScore}</p>
                <p className="text-[11px] text-zinc-600 mt-1 font-semibold">Predikat Sangat Memuaskan (A)</p>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            [TAB 1: OVERVIEW DASHBOARD GURU]
           ========================================================================= */}
        {activeTab === 'overview' && null}

        {/* =========================================================================
            [TAB 2: REVIEW & PENILAIAN PROYEK SISWA]
           ========================================================================= */}
        {activeTab === 'projects' && (
          !selectedProject ? (
            /* =========================================================================
               [VIEW A: TABEL PENILAIAN PROYEK SISWA (HANYA TABEL + BUTTON NILAI)]
               ========================================================================= */
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Header Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
                <div>
                  <h2 className="text-xl font-extrabold text-zinc-900 flex items-center gap-2">
                    <FolderGit2 className="w-5 h-5 text-[#D92D20]" />
                    <span>Tabel Penilaian & Review Proyek PjBL Siswa</span>
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Daftar pengajuan proyek siswa. Klik tombol <strong className="text-zinc-800 font-semibold">"Nilai"</strong> pada baris proyek untuk membuka lembar penilaian rubrik industri.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-500 font-medium">Total:</span>
                  <span className="px-2.5 py-1 rounded-full bg-zinc-900 text-white text-xs font-bold font-mono">
                    {projects.length} Proyek
                  </span>
                </div>
              </div>

              {/* Search Bar & Comprehensive Filter Controls (Status, Jurusan & 9 Kategori DTP) */}
              <div className="flex flex-col gap-3">
                {/* Search Bar Full-Width Responsive */}
                <div className="relative w-full">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchProjectQuery}
                    onChange={(e) => setSearchProjectQuery(e.target.value)}
                    placeholder="Cari nama proyek, pembimbing, jurusan, atau siswa..."
                    className="w-full h-10 sm:h-11 pl-10 sm:pl-11 pr-10 rounded-2xl bg-white border border-zinc-200/90 text-xs sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#D92D20] focus:ring-2 focus:ring-red-100/80 shadow-2xs transition-all"
                  />
                  {searchProjectQuery && (
                    <button
                      onClick={() => setSearchProjectQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 rounded-full hover:bg-zinc-100 transition-colors cursor-pointer"
                      title="Hapus pencarian"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Status Pipeline & Dropdown Filters (Jurusan & 9 Kategori DTP) */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  {/* Status Pipeline Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {[
                      { id: 'all', label: 'Semua Status', count: projects.length },
                      { id: 'approved', label: 'Approved', count: projects.filter(p => p.status === 'approved').length },
                      { id: 'in_review', label: 'In Review', count: projects.filter(p => p.status === 'in_review').length },
                      { id: 'needs_revision', label: 'Revisi', count: projects.filter(p => p.status === 'needs_revision').length }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setFilterQueue(tab.id as any)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                          filterQueue === tab.id
                            ? 'bg-[#D92D20] text-white shadow-xs'
                            : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                          filterQueue === tab.id ? 'bg-red-800 text-white' : 'bg-zinc-200 text-zinc-700'
                        }`}>
                          {tab.count}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Dropdowns Filter: Jurusan & 9 Kategori DTP */}
                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                    {/* Dropdown Jurusan */}
                    <div className="relative min-w-[140px] sm:w-auto">
                      <select
                        value={filterMajor}
                        onChange={(e) => setFilterMajor(e.target.value as any)}
                        className="w-full sm:w-auto h-9 pl-3 pr-8 rounded-xl bg-white border border-zinc-200 text-xs font-bold text-zinc-800 appearance-none focus:outline-none focus:border-[#D92D20] focus:ring-1 focus:ring-[#D92D20] cursor-pointer shadow-2xs hover:border-zinc-300 transition-all"
                      >
                        <option value="ALL">Semua Jurusan ({projects.length})</option>
                        <option value="SIJA">SIJA ({projects.filter(p => p.major === 'SIJA').length})</option>
                        <option value="TJAT">TJAT ({projects.filter(p => p.major === 'TJAT').length})</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>

                    {/* Dropdown 9 Kategori DTP */}
                    <div className="relative min-w-[180px] sm:w-auto">
                      <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value as any)}
                        className="w-full sm:w-auto h-9 pl-3 pr-8 rounded-xl bg-white border border-zinc-200 text-xs font-bold text-zinc-800 appearance-none focus:outline-none focus:border-[#D92D20] focus:ring-1 focus:ring-[#D92D20] cursor-pointer shadow-2xs hover:border-zinc-300 transition-all max-w-[260px] truncate"
                      >
                        <option value="ALL">Semua 9 Kategori DTP ({projects.length})</option>
                        {DTP_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat} ({projects.filter(p => p.category === cat).length})
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>

                    {/* Quick Reset Button if filter is active */}
                    {(filterCategory !== 'ALL' || filterMajor !== 'ALL') && (
                      <button
                        onClick={() => {
                          setFilterCategory('ALL');
                          setFilterMajor('ALL');
                        }}
                        className="h-9 px-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-[#D92D20] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 border border-red-200/80 shrink-0"
                        title="Reset Filter Jurusan & Kategori"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* TABEL PENILAIAN PROYEK (Style Design Tabel Dashboard Admin) */}
              <div className="overflow-x-auto rounded-xl border border-[#E4E7EC] bg-white shadow-2xs">
                <table className="w-full text-left border-collapse min-w-[760px] text-xs">
                  <thead className="bg-[#F8F9FA] text-[#667085] font-semibold uppercase tracking-wider text-[10px] border-b border-[#E4E7EC]">
                    <tr>
                      <th className="px-6 py-3 w-12 text-center font-bold">No</th>
                      <th className="px-6 py-3 font-bold">Proyek & Deliverable</th>
                      <th className="px-6 py-3 font-bold">Kategori & Tim Siswa</th>
                      <th className="px-6 py-3 font-bold">Nilai / Predikat</th>
                      <th className="px-6 py-3 font-bold">Status Review</th>
                      <th className="px-6 py-3 text-center font-bold">Aksi Asesor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E7EC]">
                      {queueProjects.map((p, index) => {
                        const isApproved = p.status === 'approved';
                        const score = p.assessment?.finalScore;
                        const predicate = p.assessment?.gradePredicate || (score ? getPredicate(score) : null);

                        return (
                          <tr key={p.id} className="hover:bg-[#F9FAFB] transition-colors group">
                            {/* No */}
                            <td className="px-6 py-4 text-center text-[#667085] font-mono text-xs">
                              {index + 1}
                            </td>

                            {/* Proyek & Deliverable */}
                            <td className="px-6 py-4 max-w-xs">
                              <div className="flex items-center gap-3">
                                <img
                                  src={p.thumbnailUrl}
                                  alt={p.title}
                                  className="w-14 h-10 object-cover rounded-lg border border-[#E4E7EC] shrink-0"
                                />
                                <div className="min-w-0">
                                  <h4 
                                    onClick={() => handleSelectProjectForGrading(p)}
                                    className="font-bold text-[#101828] group-hover:text-[#D92D20] cursor-pointer truncate text-xs sm:text-sm transition-colors"
                                    title="Buka Lembar Penilaian Rubrik"
                                  >
                                    {p.title}
                                  </h4>
                                  <p className="text-[#667085] text-[11px] truncate mt-0.5">
                                    {p.tagline || p.description}
                                  </p>
                                  <div className="flex items-center gap-2 mt-1">
                                    {p.demoUrl && (
                                      <a 
                                        href={p.demoUrl} 
                                        target="_blank" 
                                        rel="noreferrer" 
                                        onClick={(e) => e.stopPropagation()}
                                        className="text-[10px] text-[#667085] hover:text-[#D92D20] flex items-center gap-0.5"
                                      >
                                        <ExternalLink className="w-2.5 h-2.5" />
                                        <span>Demo</span>
                                      </a>
                                    )}
                                    {p.githubUrl && (
                                      <a 
                                        href={p.githubUrl} 
                                        target="_blank" 
                                        rel="noreferrer" 
                                        onClick={(e) => e.stopPropagation()}
                                        className="text-[10px] text-[#667085] hover:text-[#101828] flex items-center gap-0.5"
                                      >
                                        <Github className="w-2.5 h-2.5" />
                                        <span>Repo</span>
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Kategori & Tim Siswa */}
                            <td className="px-6 py-4">
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap mb-1">
                                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-[#101828] text-white rounded">
                                    {p.major}
                                  </span>
                                  <span className="text-[11px] text-[#475467] font-medium">
                                    {p.category}
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#344054] font-medium">
                                  Lead: <strong className="text-[#101828] font-bold">{p.authorName}</strong>
                                </p>
                              </div>
                            </td>

                            {/* Nilai / Predikat */}
                            <td className="px-6 py-4 whitespace-nowrap">
                              {score ? (
                                <div className="flex items-center gap-2">
                                  <span className="text-base font-extrabold text-[#101828]">{score}</span>
                                  <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-[#D92D20] border border-red-200/70 font-bold text-[10px]">
                                    Predikat {predicate}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-[#667085] italic text-[11px] bg-[#F8F9FA] px-2.5 py-0.5 rounded-full border border-[#E4E7EC]">
                                  Belum dinilai
                                </span>
                              )}
                            </td>

                            {/* Status Review */}
                            <td className="px-6 py-4 whitespace-nowrap">
                              {isApproved ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-900 text-white">
                                  <CheckCircle2 className="w-3 h-3 text-white" />
                                  APPROVED
                                </span>
                              ) : p.status === 'needs_revision' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 text-zinc-700 border border-zinc-200">
                                  <AlertTriangle className="w-3 h-3 text-zinc-600" />
                                  REVISI
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-[#D92D20] border border-red-200/80">
                                  <Clock className="w-3 h-3 text-[#D92D20]" />
                                  IN REVIEW
                                </span>
                              )}
                            </td>

                            {/* Aksi Asesor: BUTTON NILAI */}
                            <td className="px-6 py-4 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleSelectProjectForGrading(p)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#D92D20] text-white hover:bg-[#b92419] text-xs font-bold rounded-lg transition-all cursor-pointer shadow-2xs"
                                  title="Buka Lembar Penilaian Rubrik"
                                >
                                  <Sliders className="w-3.5 h-3.5" />
                                  <span>Nilai</span>
                                </button>

                                {isApproved && p.assessment && (
                                  <button
                                    onClick={() => onOpenReportCard(p)}
                                    className="p-1.5 text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer border border-[#E4E7EC]"
                                    title="Buka Raport Nilai Digital"
                                  >
                                    <FileCheck className="w-3.5 h-3.5 text-zinc-700" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                      {queueProjects.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-[#667085]">
                            <FolderGit2 className="w-8 h-8 mx-auto text-[#98A2B3] mb-2" />
                            <p className="font-semibold text-[#344054]">Tidak ada proyek yang sesuai dengan filter atau kata kunci pencarian.</p>
                            {(filterCategory !== 'ALL' || filterMajor !== 'ALL' || filterQueue !== 'all' || searchProjectQuery) && (
                              <button
                                onClick={() => {
                                  setFilterCategory('ALL');
                                  setFilterMajor('ALL');
                                  setFilterQueue('all');
                                  setSearchProjectQuery('');
                                }}
                                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8F9FA] hover:bg-[#F2F4F7] text-[#344054] border border-[#D0D5DD] text-xs font-bold cursor-pointer transition-colors"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Reset Semua Filter & Pencarian</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      )}
                    </tbody>
                </table>
              </div>

            </div>
          ) : (
            /* =========================================================================
               [VIEW B: SCREEN PENILAIAN RUBRIK (HALAMAN BERBEDA NAMUN TETAP DASHBOARD)]
               ========================================================================= */
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Minimal Top Breadcrumb Header Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80">
                {/* Clean Breadcrumb: Review Proyek > Penilaian Proyek */}
                <div className="flex items-center gap-1.5 text-xs">
                  <button 
                    onClick={() => setSelectedProjectId(null)} 
                    className="text-zinc-500 hover:text-zinc-900 font-medium cursor-pointer transition-colors"
                  >
                    Review Proyek
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span className="font-semibold text-zinc-600">
                    Penilaian Proyek
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span className="font-extrabold text-zinc-900 truncate max-w-[320px] sm:max-w-md">
                    {selectedProject.title}
                  </span>
                </div>
              </div>

              {/* Main Rubrik Assessment Screen Layout: Top (Project Info) & Bottom (Form Penilaian) */}
              <div className="flex flex-col gap-8 w-full">
                
                {/* Top Section: Informasi Proyek Siswa (Blends with background) */}
                <div className="w-full space-y-5">
                  {/* 1. Thumbnail Image (Placed at top above title) */}
                  <div className="h-56 sm:h-72 w-full rounded-2xl overflow-hidden border border-zinc-200/80 shadow-xs relative group bg-zinc-100">
                    <img
                      src={selectedProject.thumbnailUrl}
                      alt={selectedProject.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* 2. Badges & Status Row */}
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-extrabold px-3 py-1 rounded-lg bg-[#D92D20] text-white uppercase tracking-wider">
                        {selectedProject.major}
                      </span>
                      <span className="text-xs text-zinc-700 font-bold bg-zinc-100 px-2.5 py-1 rounded-lg border border-zinc-200/80">
                        {selectedProject.category}
                      </span>
                    </div>

                    <span className={`text-xs font-bold px-3 py-1 rounded-lg border ${
                      selectedProject.status === 'approved' ? 'bg-zinc-100 text-zinc-700 border-zinc-200/80' :
                      selectedProject.status === 'needs_revision' ? 'bg-red-50 text-[#D92D20] border-red-200/80' : 'bg-red-50 text-[#D92D20] border-red-200/80'
                    }`}>
                      Status: {selectedProject.status === 'approved' ? 'Terverifikasi' : selectedProject.status === 'needs_revision' ? 'Perlu Revisi' : 'Menunggu Review'}
                    </span>
                  </div>

                  {/* 3. Project Title & 4. Project Description Directly Below */}
                  <div className="space-y-1.5">
                    <h2 className="text-xl sm:text-2xl font-black text-zinc-900 tracking-tight leading-snug">
                      {selectedProject.title}
                    </h2>
                    
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed whitespace-pre-line">
                      {selectedProject.description}
                    </p>
                  </div>

                  {/* 5. Tautan Proyek & Anggota Tim Section (Seamless layout without container box or labels) */}
                  <div className="space-y-3 pt-1">
                    {/* Action Links Row */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {selectedProject.demoUrl && (
                        <a
                          href={selectedProject.demoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D92D20] text-white text-xs font-bold hover:bg-[#b92419] shadow-2xs transition-all active:scale-95 cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Live Demo</span>
                        </a>
                      )}
                      {selectedProject.githubUrl && (
                        <a
                          href={selectedProject.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800 shadow-2xs transition-all active:scale-95 cursor-pointer"
                        >
                          <Github className="w-3.5 h-3.5" />
                          <span>Repository</span>
                        </a>
                      )}
                      {selectedProject.figmaUrl && (
                        <a
                          href={selectedProject.figmaUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-zinc-700 border border-zinc-200 text-xs font-bold hover:bg-zinc-50 shadow-2xs transition-all active:scale-95 cursor-pointer"
                        >
                          <Figma className="w-3.5 h-3.5 text-zinc-700" />
                          <span>Figma</span>
                        </a>
                      )}
                    </div>

                    {/* Team Members List */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {selectedProject.teamMembers && selectedProject.teamMembers.length > 0 ? (
                        selectedProject.teamMembers.map((member, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/80 flex items-center gap-2.5"
                          >
                            <div className="w-7 h-7 rounded-full bg-[#D92D20] text-white flex items-center justify-center font-bold text-xs shrink-0">
                              {member.name.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-zinc-900 truncate">{member.name}</p>
                              <p className="text-[10px] text-zinc-500 truncate">{member.role}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/80 flex items-center gap-2.5 col-span-full">
                          <div className="w-7 h-7 rounded-full bg-[#D92D20] text-white flex items-center justify-center font-bold text-xs shrink-0">
                            {selectedProject.authorName.charAt(0)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-zinc-900">{selectedProject.authorName}</p>
                            <p className="text-[10px] text-zinc-500">Lead Developer / Project Creator ({selectedProject.authorStudentId || '541221045'})</p>
                          </div>
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/80">
                            100% Mandiri
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Section: Form Penilaian & Evaluasi Asesor (Blends with background) */}
                <div className="w-full space-y-6 pt-6 border-t border-zinc-200/80">
                  <div className="space-y-5">
                    
                    {/* Rubric Header & Calculated Grade Badge */}
                    <div className="flex items-center justify-between pb-3.5 border-b border-zinc-200/80">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#D92D20]">
                          <Sliders className="w-4 h-4" />
                          <span>Rubrik Kompetensi PjBL</span>
                        </div>
                        <h3 className="text-base font-extrabold text-zinc-900 mt-0.5">
                          Form Penilaian Asesor
                        </h3>
                      </div>

                      {/* Dynamic Score Display */}
                      <div className="text-right">
                        <div className="flex items-center gap-2 justify-end">
                          <span className="text-2xl font-black text-zinc-900">
                            {weightedFinalScore}
                          </span>
                          <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-red-50 text-[#D92D20] border border-red-200/80">
                            Predikat {getPredicate(weightedFinalScore)}
                          </span>
                        </div>
                        <span className="text-[10px] text-zinc-400 font-medium">Skor Terbobot 100%</span>
                      </div>
                    </div>

                    {/* The 5 Criteria Sliders */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      
                      {/* 1. Perencanaan (20%) */}
                      <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-zinc-800">1. Perencanaan & Metodologi (20%)</span>
                          <span className="font-mono font-black text-[#D92D20] text-sm">{rubricScores.planning} / 100</span>
                        </div>
                        <input
                          type="range"
                          min="60"
                          max="100"
                          value={rubricScores.planning}
                          onChange={(e) => setRubricScores({ ...rubricScores, planning: Number(e.target.value) })}
                          className="w-full accent-[#D92D20] cursor-pointer h-2 rounded-lg bg-zinc-200"
                        />
                      </div>

                      {/* 2. Eksekusi Teknis (30%) */}
                      <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-zinc-800">2. Kualitas Eksekusi Teknis (30%)</span>
                          <span className="font-mono font-black text-[#D92D20] text-sm">{rubricScores.technicalExecution} / 100</span>
                        </div>
                        <input
                          type="range"
                          min="60"
                          max="100"
                          value={rubricScores.technicalExecution}
                          onChange={(e) => setRubricScores({ ...rubricScores, technicalExecution: Number(e.target.value) })}
                          className="w-full accent-[#D92D20] cursor-pointer h-2 rounded-lg bg-zinc-200"
                        />
                      </div>

                      {/* 3. Inovasi & Nilai Tambah Solusi (20%) */}
                      <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-zinc-800">3. Inovasi & Nilai Tambah Solusi (20%)</span>
                          <span className="font-mono font-black text-[#D92D20] text-sm">{rubricScores.innovation} / 100</span>
                        </div>
                        <input
                          type="range"
                          min="60"
                          max="100"
                          value={rubricScores.innovation}
                          onChange={(e) => setRubricScores({ ...rubricScores, innovation: Number(e.target.value) })}
                          className="w-full accent-[#D92D20] cursor-pointer h-2 rounded-lg bg-zinc-200"
                        />
                      </div>

                      {/* 4. Dokumentasi & Presentasi (15%) */}
                      <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-zinc-800">4. Dokumentasi & Presentasi (15%)</span>
                          <span className="font-mono font-black text-[#D92D20] text-sm">{rubricScores.presentationDocumentation} / 100</span>
                        </div>
                        <input
                          type="range"
                          min="60"
                          max="100"
                          value={rubricScores.presentationDocumentation}
                          onChange={(e) => setRubricScores({ ...rubricScores, presentationDocumentation: Number(e.target.value) })}
                          className="w-full accent-[#D92D20] cursor-pointer h-2 rounded-lg bg-zinc-200"
                        />
                      </div>

                      {/* 5. Kolaborasi Tim (15%) */}
                      <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 space-y-1.5 md:col-span-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-zinc-800">5. Kolaborasi & Kontribusi Tim (15%)</span>
                          <span className="font-mono font-black text-[#D92D20] text-sm">{rubricScores.teamCollaboration} / 100</span>
                        </div>
                        <input
                          type="range"
                          min="60"
                          max="100"
                          value={rubricScores.teamCollaboration}
                          onChange={(e) => setRubricScores({ ...rubricScores, teamCollaboration: Number(e.target.value) })}
                          className="w-full accent-[#D92D20] cursor-pointer h-2 rounded-lg bg-zinc-200"
                        />
                      </div>

                    </div>

                    {/* Feedback & Catatan Kompetensi */}
                    <div className="pt-3 border-t border-zinc-200/80 space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-zinc-800 mb-1.5">
                          Catatan Apresiasi & Validasi Kompetensi Industri
                        </label>
                        <textarea
                          rows={3}
                          value={competencyFeedback}
                          onChange={(e) => setCompetencyFeedback(e.target.value)}
                          placeholder="Masukkan ulasan kompetensi untuk siswa..."
                          className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:border-[#D92D20] focus:bg-white transition-all leading-relaxed"
                        />
                      </div>

                      {/* Opsi Nominasi ke Hero Showcase */}
                      <label className="flex items-center gap-2.5 cursor-pointer p-3 rounded-xl bg-zinc-50 hover:bg-zinc-100/80 transition-colors border border-zinc-200/80">
                        <input
                          type="checkbox"
                          checked={isNominateHero}
                          onChange={(e) => setIsNominateHero(e.target.checked)}
                          className="w-4 h-4 accent-[#D92D20] rounded cursor-pointer"
                        />
                        <div className="text-xs">
                          <span className="font-bold text-zinc-900">Nominasikan ke Hero Showcase</span>
                          <span className="text-[10px] text-zinc-500 block">Tampilkan di posisi teratas beranda utama</span>
                        </div>
                      </label>
                    </div>

                    {/* Action Buttons for Scoring */}
                    <div className="space-y-3 pt-1">
                      <button
                        onClick={handleSaveAndApprove}
                        disabled={isSubmittingScore || !selectedProject}
                        className="w-full py-3.5 rounded-xl bg-[#D92D20] hover:bg-[#b92419] text-white text-xs sm:text-sm font-bold shadow-md shadow-red-500/15 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Verifikasi & Simpan Nilai ({weightedFinalScore})</span>
                      </button>

                      {/* Send Revision Toggle Form */}
                      <div className="pt-2 border-t border-zinc-200/80">
                        <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                          Perlu Perbaikan Deliverable? (Kirim Catatan Revisi)
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={revisionNotesInput}
                            onChange={(e) => setRevisionNotesInput(e.target.value)}
                            placeholder="Tulis catatan bagian yang perlu direvisi..."
                            className="flex-1 h-9 px-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:border-amber-500"
                          />
                          <button
                            onClick={handleSendRevision}
                            className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                          >
                            Kirim Revisi
                          </button>
                        </div>
                      </div>

                      {/* Raport View if already graded */}
                      {selectedProject?.status === 'approved' && selectedProject.assessment && (
                        <button
                          onClick={() => onOpenReportCard(selectedProject)}
                          className="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 mt-2"
                        >
                          <FileCheck className="w-4 h-4" />
                          <span>Buka Raport Nilai Digital Siswa</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedProjectId(null)}
                        className="w-full py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold transition-colors cursor-pointer text-center mt-2"
                      >
                        Kembali ke Tabel Proyek
                      </button>
                    </div>

                  </div>
                </div>

              </div>

            </div>
          )
        )}

        {/* =========================================================================
            [TAB 3: REVIEW & VERIFIKASI PRESTASI SISWA (NEW FEATURE GURU)]
           ========================================================================= */}
        {activeTab === 'prestasi' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            
            {/* Header Title */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
              <div>
                <h2 className="text-xl font-extrabold text-zinc-900 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[#D92D20]" />
                  <span>Validasi & Asesmen Prestasi Siswa</span>
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Tinjau keaslian sertifikat kejuaraan lomba yang diajukan siswa untuk Living CV & portofolio DUDI.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500 font-medium">Total:</span>
                <span className="px-2.5 py-1 rounded-full bg-zinc-900 text-white text-xs font-bold font-mono">
                  {achievements.length} Prestasi
                </span>
              </div>
            </div>

            {/* Search Bar & Filter Controls (Ditaruh di bawah Search Bar: Status + Dropdown Jurusan & 9 Kategori DTP) */}
            <div className="flex flex-col gap-3">
              {/* Search Bar Full-Width Responsive */}
              <div className="relative w-full">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchPrestasiQuery}
                  onChange={(e) => setSearchPrestasiQuery(e.target.value)}
                  placeholder="Cari prestasi, penyelenggara, anggota siswa, atau kategori..."
                  className="w-full h-10 sm:h-11 pl-10 sm:pl-11 pr-10 rounded-2xl bg-white border border-zinc-200/90 text-xs sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#D92D20] focus:ring-2 focus:ring-red-100/80 shadow-2xs transition-all"
                />
                {searchPrestasiQuery && (
                  <button
                    onClick={() => setSearchPrestasiQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 rounded-full hover:bg-zinc-100 transition-colors cursor-pointer"
                    title="Hapus pencarian"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Status Pipeline & Dropdown Filters (Jurusan & 9 Kategori DTP) */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                {/* Status Pipeline Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {[
                    { id: 'all', label: 'Semua Prestasi', count: achievements.length },
                    { id: 'in_review', label: 'Menunggu Verifikasi', count: achievements.filter(a => a.status === 'in_review').length },
                    { id: 'approved', label: 'Terverifikasi', count: achievements.filter(a => a.status === 'approved').length }
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setPrestasiFilter(f.id as any)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        prestasiFilter === f.id
                          ? 'bg-[#D92D20] text-white shadow-xs'
                          : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                      }`}
                    >
                      <span>{f.label}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        prestasiFilter === f.id ? 'bg-red-800 text-white' : 'bg-zinc-200 text-zinc-700'
                      }`}>
                        {f.count}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Dropdowns Filter: Jurusan & 9 Kategori DTP */}
                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                  {/* Dropdown Jurusan */}
                  <div className="relative min-w-[140px] sm:w-auto">
                    <select
                      value={prestasiMajorFilter}
                      onChange={(e) => setPrestasiMajorFilter(e.target.value as any)}
                      className="w-full sm:w-auto h-9 pl-3 pr-8 rounded-xl bg-white border border-zinc-200 text-xs font-bold text-zinc-800 appearance-none focus:outline-none focus:border-[#D92D20] focus:ring-1 focus:ring-[#D92D20] cursor-pointer shadow-2xs hover:border-zinc-300 transition-all"
                    >
                      <option value="ALL">Semua Jurusan ({achievements.length})</option>
                      <option value="SIJA">SIJA</option>
                      <option value="TJAT">TJAT</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {/* Dropdown 9 Kategori DTP */}
                  <div className="relative min-w-[180px] sm:w-auto">
                    <select
                      value={prestasiCategoryFilter}
                      onChange={(e) => setPrestasiCategoryFilter(e.target.value as any)}
                      className="w-full sm:w-auto h-9 pl-3 pr-8 rounded-xl bg-white border border-zinc-200 text-xs font-bold text-zinc-800 appearance-none focus:outline-none focus:border-[#D92D20] focus:ring-1 focus:ring-[#D92D20] cursor-pointer shadow-2xs hover:border-zinc-300 transition-all max-w-[260px] truncate"
                    >
                      <option value="ALL">Semua 9 Kategori DTP ({achievements.length})</option>
                      {DTP_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {/* Quick Reset Button if filter is active */}
                  {(prestasiCategoryFilter !== 'ALL' || prestasiMajorFilter !== 'ALL') && (
                    <button
                      onClick={() => {
                        setPrestasiCategoryFilter('ALL');
                        setPrestasiMajorFilter('ALL');
                      }}
                      className="h-9 px-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-[#D92D20] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 border border-red-200/80 shrink-0"
                      title="Reset Filter Jurusan & Kategori"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Table View of Prestasi Siswa (Style Design Tabel Dashboard Admin) */}
            <div className="overflow-x-auto rounded-xl border border-[#E4E7EC] bg-white shadow-2xs">
              {filteredPrestasi.length > 0 ? (
                <table className="w-full text-left border-collapse min-w-[800px] text-xs">
                  <thead className="bg-[#F8F9FA] text-[#667085] font-semibold uppercase tracking-wider text-[10px] border-b border-[#E4E7EC]">
                    <tr>
                      <th className="px-6 py-3 font-bold">Prestasi & Penyelenggara</th>
                      <th className="px-6 py-3 font-bold">Siswa & Kelas</th>
                      <th className="px-6 py-3 font-bold">Tingkat Juara & Tanggal</th>
                      <th className="px-6 py-3 font-bold">Status & Catatan Asesor</th>
                      <th className="px-6 py-3 text-center font-bold">Aksi Verifikasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E7EC]">
                    {filteredPrestasi.map((ach) => {
                      const isApproved = ach.status === 'approved';
                      const tingkat = normalizeTingkatJuara(ach.level || ach.badge);
                      const badgeStyle = getConsistentTingkatJuaraBadgeStyle(tingkat);
                      const certImg = ach.certImageUrl || (ach.certUrl?.startsWith('http') ? ach.certUrl : null) || 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=600';

                      return (
                        <tr key={ach.id} className="hover:bg-[#F9FAFB] transition-colors group">
                          
                          {/* Prestasi & Penyelenggara */}
                          <td className="px-6 py-4 max-w-xs">
                            <div className="flex items-center gap-3">
                              <div 
                                onClick={() => setPreviewCertUrl(certImg)}
                                className="w-14 h-10 object-cover rounded-lg border border-[#E4E7EC] shrink-0 overflow-hidden cursor-pointer group/img relative"
                                title="Klik untuk pratinjau sertifikat"
                              >
                                <img
                                  src={certImg}
                                  alt={ach.title}
                                  className="w-full h-full object-cover group-hover/img:scale-110 transition-transform"
                                />
                                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/img:opacity-100 flex items-center justify-center transition-opacity text-white">
                                  <Eye className="w-3 h-3" />
                                </div>
                              </div>
                              <div className="min-w-0">
                                <h4 
                                  onClick={() => setSelectedPrestasiForDetail(convertToPrestasiItem(ach))}
                                  className="font-bold text-[#101828] group-hover:text-[#D92D20] cursor-pointer truncate text-xs sm:text-sm transition-colors"
                                >
                                  {ach.title}
                                </h4>
                                <p className="text-[#667085] text-[11px] truncate mt-0.5">
                                  Penyelenggara: <strong className="text-[#344054]">{ach.organizer}</strong>
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Siswa & Kelas */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <p className="font-bold text-[#101828]">{ach.authorName || 'Rizky Ramadhan'}</p>
                              <p className="text-[11px] text-[#667085] mt-0.5 font-medium">
                                {((ach as any).authorClass || 'XII SIJA 1').replace(/^XII\s+/, '').replace(/\s+\d+$/, '')} • Angkatan 6
                              </p>
                            </div>
                          </td>

                          {/* Tingkat Juara & Tanggal */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex flex-col items-start gap-1">
                              <span className={`inline-flex items-center gap-1 font-bold text-[11px] px-2.5 py-0.5 rounded-full border ${badgeStyle}`}>
                                <Award className="w-3 h-3 shrink-0" />
                                <span>Tingkat {tingkat}</span>
                              </span>
                              <p className="font-semibold text-xs text-[#344054]">{ach.date || `Tahun ${ach.year || '2024'}`}</p>
                            </div>
                          </td>

                          {/* Status & Catatan */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              {isApproved ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-900 text-white">
                                  <CheckCircle2 className="w-3 h-3 text-white" />
                                  APPROVED
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-[#D92D20] border border-red-200/80">
                                  <Clock className="w-3 h-3 text-[#D92D20]" />
                                  IN REVIEW
                                </span>
                              )}

                              {ach.verifiedBy && (
                                <p className="text-[10px] text-[#667085] mt-1 truncate">
                                  Asesor: {ach.verifiedBy}
                                </p>
                              )}
                            </div>
                          </td>

                          {/* Aksi Verifikasi Guru */}
                          <td className="px-6 py-4 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              {!isApproved ? (
                                <>
                                  {/* Tombol Setujui Prestasi */}
                                  <button
                                    onClick={() => setApproveAchTarget(ach)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#D92D20] hover:bg-[#b92419] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-2xs"
                                    title="Setujui & Validasi Prestasi"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Setujui</span>
                                  </button>

                                  {/* Tombol Minta Catatan/Revisi */}
                                  <button
                                    onClick={() => {
                                      setRevisionAchTarget(ach);
                                      setRevisionAchNotes(ach.revisionNotes || '');
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#F8F9FA] hover:bg-[#F2F4F7] text-[#344054] text-xs font-bold rounded-lg transition-colors cursor-pointer border border-[#D0D5DD]"
                                    title="Beri Catatan / Minta Revisi"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    <span>Catatan</span>
                                  </button>
                                </>
                              ) : (
                                <span className="text-xs text-[#344054] font-semibold px-2.5 py-1 bg-[#F8F9FA] rounded-lg border border-[#E4E7EC]">
                                  Sudah Tervalidasi
                                </span>
                              )}

                              {/* Tombol Buka Detail Prestasi */}
                              <button
                                onClick={() => setSelectedPrestasiForDetail(convertToPrestasiItem(ach))}
                                className="p-1.5 text-[#667085] hover:text-[#101828] hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
                                title="Lihat Detail Halaman Prestasi"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <div className="px-6 py-12 text-center text-[#667085]">
                  <Trophy className="w-12 h-12 text-[#98A2B3] mx-auto mb-2" />
                  <p className="text-sm font-bold text-[#101828]">Tidak ada prestasi pada filter ini</p>
                  <p className="text-xs text-[#667085] mt-1">Siswa belum mengajukan klaim kompetensi atau tidak ada yang sesuai dengan filter.</p>
                  {(prestasiCategoryFilter !== 'ALL' || prestasiMajorFilter !== 'ALL' || prestasiFilter !== 'all' || searchPrestasiQuery) && (
                    <button
                      onClick={() => {
                        setPrestasiCategoryFilter('ALL');
                        setPrestasiMajorFilter('ALL');
                        setPrestasiFilter('all');
                        setSearchPrestasiQuery('');
                      }}
                      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8F9FA] hover:bg-[#F2F4F7] text-[#344054] border border-[#D0D5DD] text-xs font-bold cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Semua Filter & Pencarian</span>
                    </button>
                  )}
                </div>
              )}
            </div>

          </div>
        )}

      </main>

      {/* =========================================================================
          [MODALS LAYER]
         ========================================================================= */}

      {/* MODAL APPROVE PRESTASI DENGAN CATATAN APRESIASI */}
      {approveAchTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-zinc-200 max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-50 text-[#D92D20] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-zinc-900">Validasi & Setujui Prestasi</h3>
                <p className="text-xs text-zinc-500">Klaim kejuaraan akan resmi terbit di portofolio</p>
              </div>
            </div>

            <div className="p-3 bg-zinc-50 rounded-2xl border border-zinc-200 text-xs space-y-1">
              <p className="font-bold text-zinc-900">{approveAchTarget.title}</p>
              <p className="text-zinc-500">Siswa: {approveAchTarget.authorName || 'Rizky Ramadhan'} • Penyelenggara: {approveAchTarget.organizer}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Catatan Asesor / Guru Pembimbing
              </label>
              <textarea
                rows={3}
                value={approveAchNotes}
                onChange={(e) => setApproveAchNotes(e.target.value)}
                className="w-full p-3 bg-zinc-50 border border-zinc-300 rounded-xl text-xs text-zinc-900 focus:outline-none focus:border-[#D92D20]"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setApproveAchTarget(null)}
                className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleApproveAchievement(approveAchTarget, approveAchNotes)}
                className="px-5 py-2 rounded-xl bg-[#D92D20] hover:bg-[#b92419] text-white text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1.5 transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Konfirmasi Setujui</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL MINTA REVISI PRESTASI */}
      {revisionAchTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-zinc-200 max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-50 text-[#D92D20] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-zinc-900">Catatan Perbaikan Prestasi</h3>
                <p className="text-xs text-zinc-500">Kirim instruksi bagian bukti yang perlu dilengkapi siswa</p>
              </div>
            </div>

            <div className="p-3 bg-zinc-50 rounded-2xl border border-zinc-200 text-xs">
              <p className="font-bold text-zinc-900">{revisionAchTarget.title}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Catatan Revisi untuk Siswa <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={revisionAchNotes}
                onChange={(e) => setRevisionAchNotes(e.target.value)}
                placeholder="Contoh: Mohon unggah scan sertifikat beresolusi tinggi dan pastikan nomor sertifikat terbaca jelas."
                className="w-full p-3 bg-zinc-50 border border-zinc-300 rounded-xl text-xs text-zinc-900 focus:outline-none focus:border-[#D92D20]"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setRevisionAchTarget(null)}
                className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleRequestAchievementRevision(revisionAchTarget, revisionAchNotes)}
                className="px-5 py-2 rounded-xl bg-[#D92D20] hover:bg-[#b92419] text-white text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1.5 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Catatan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PRATINJAU SERTIFIKAT */}
      {previewCertUrl && (
        <div 
          onClick={() => setPreviewCertUrl(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="bg-white rounded-3xl max-w-2xl w-full p-4 shadow-2xl relative animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-zinc-200">
              <h4 className="text-sm font-bold text-zinc-900">Pratinjau Bukti Sertifikat / Piagam Siswa</h4>
              <button
                onClick={() => setPreviewCertUrl(null)}
                className="p-1 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="h-96 w-full rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200">
              <img
                src={previewCertUrl}
                alt="Sertifikat"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* DETAIL MODAL PRESTASI */}
      {selectedPrestasiForDetail && (
        <PrestasiDetailPage
          prestasi={selectedPrestasiForDetail}
          allPrestasi={PRESTASI_DATA}
          onBack={() => setSelectedPrestasiForDetail(null)}
          onSelectPrestasi={(item) => setSelectedPrestasiForDetail(item)}
          onNavigateTab={onNavigateTab}
        />
      )}

    </div>
  );
};
