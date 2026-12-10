import React, { Suspense, lazy, useState } from 'react';
import {
  CheckCircle2,
  X,
  Users,
  LayoutDashboard,
  BarChart3,
  FolderGit2,
  Trophy,
  Globe,
  LogOut
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  Project,
  RubricCriteria,
  Major,
  ProjectCategory,
  KESISWAAN
} from '../types';
import { TeacherStudentsTab } from './TeacherStudentsTab';
const TeacherAnalyticsTab = lazy(() => import('./TeacherAnalyticsTab')); // keeps recharts out of the main bundle
import { useStudents } from '../context/useStudents';
import { useAuth } from '../context/AuthContext';
import { useProjects } from '../context/ProjectContext';
import { useAchievements } from '../context/AchievementContext';
import { NavPageTab } from './Navbar';
import { AchievementItem, normalizeTingkatJuara } from './StudentWorkspace';
import { PRESTASI_DATA, PrestasiItem } from './StudentPrestasiSection';
import { PrestasiDetailPage } from './PrestasiDetailPage';
import { DTP_CATEGORIES, getPredicate } from './teacher/rubric';
import { TeacherEditProfile } from './teacher/TeacherEditProfile';
import { TeacherOverviewTab } from './teacher/TeacherOverviewTab';
import { TeacherProjectsTab } from './teacher/TeacherProjectsTab';
import { TeacherPrestasiTab } from './teacher/TeacherPrestasiTab';

export { DTP_CATEGORIES };

interface TeacherPortalProps {
  onOpenReportCard: (project: Project) => void;
  onSelectProject?: (project: Project) => void;
  onNavigateTab?: (tab: NavPageTab) => void;
}

export type TeacherSidebarTab = 'overview' | 'projects' | 'siswa' | 'prestasi' | 'analitik';

export const TeacherPortal: React.FC<TeacherPortalProps> = ({ 
  onOpenReportCard,
  onSelectProject,
  onNavigateTab 
}) => {
  const { activePersona, signOut } = useAuth();
  const { projects: allProjects, gradeProject, requestRevision, approveProject, toggleHeroShowcase } = useProjects();
  // Guru DTP sees and grades only their own DTP field; guru kesiswaan only validates prestasi (rules enforce both).
  const isAdminViewer = activePersona?.role === 'admin';
  const isKesiswaanTeacher = !isAdminViewer && activePersona?.specialization === KESISWAAN;
  const myDtp = isAdminViewer || isKesiswaanTeacher ? null : activePersona?.specialization || '';
  const canGradeProjects = !isKesiswaanTeacher;
  const canValidatePrestasi = isAdminViewer || isKesiswaanTeacher;
  const projects = myDtp === null ? (canGradeProjects ? allProjects : []) : allProjects.filter((p) => p.category === myDtp);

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
  const { achievements: allAchievements, approveAchievement, requestRevisionAchievement } = useAchievements();
  const achievements = canValidatePrestasi ? allAchievements : [];

  const [prestasiFilter, setPrestasiFilter] = useState<'all' | 'in_review' | 'needs_revision' | 'approved'>('in_review');
  const [selectedAchId, setSelectedAchId] = useState<string | null>(null);
  const students = useStudents();
  const studentOf = (uid?: string) => students.find((st) => st.uid === uid);
  const [searchPrestasiQuery, setSearchPrestasiQuery] = useState('');
  const [prestasiMajorFilter, setPrestasiMajorFilter] = useState<'ALL' | Major>('ALL');
  const [prestasiCategoryFilter, setPrestasiCategoryFilter] = useState<'ALL' | ProjectCategory>('ALL');
  const [selectedPrestasiForDetail, setSelectedPrestasiForDetail] = useState<PrestasiItem | null>(null);

  // Modal notes for reviewing / requesting revision on achievement
  const [revisionAchTarget, setRevisionAchTarget] = useState<AchievementItem | null>(null);
  const [revisionAchNotes, setRevisionAchNotes] = useState<string>('');

  // Modal notes for approve achievement with teacher compliments
  const [approveAchTarget, setApproveAchTarget] = useState<AchievementItem | null>(null);
  const [approveAchNotes, setApproveAchNotes] = useState<string>('');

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
      // Start empty so every score is a deliberate choice, not an accepted default.
      setRubricScores({ planning: 0, technicalExecution: 0, innovation: 0, presentationDocumentation: 0, teamCollaboration: 0 });
      setCompetencyFeedback('');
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


  const handleSaveAndApprove = async () => {
    if (!selectedProject) return;
    setIsSubmittingScore(true);

    try {
      await gradeProject(selectedProject.id, {
        mentorId: activePersona.uid,
        mentorName: activePersona.displayName,
        mentorNip: activePersona.teacherNip,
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
    if (!revisionNotesInput.trim()) return; // button is disabled until notes are written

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
    setSelectedAchId(null);
    setApproveAchNotes('');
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
    setSelectedAchId(null);
    setRevisionAchNotes('');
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
    
    const matchesMajor = prestasiMajorFilter === 'ALL' || studentOf(ach.authorId)?.major === prestasiMajorFilter;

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
    if (graded.length === 0) return '–';
    const sum = graded.reduce((acc, p) => acc + (p.assessment?.finalScore || 0), 0);
    return (sum / graded.length).toFixed(1);
  })();

  const menuItems: { id: TeacherSidebarTab; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: 'Beranda', icon: LayoutDashboard },
    ...(canGradeProjects ? [
      { id: 'projects' as TeacherSidebarTab, label: 'Validasi Proyek', icon: FolderGit2, badge: inReviewProjectsCount },
      { id: 'siswa' as TeacherSidebarTab, label: 'Siswa DTP Saya', icon: Users }
    ] : []),
    ...(canValidatePrestasi ? [{ id: 'prestasi' as TeacherSidebarTab, label: 'Validasi Prestasi', icon: Trophy, badge: inReviewPrestasiCount }] : []),
    { id: 'analitik', label: 'Analitik', icon: BarChart3 }
  ];

  if (isEditProfileOpen) {
    return (
      <TeacherEditProfile
        onNavigateTab={onNavigateTab}
        activePersona={activePersona}
        setActiveTab={setActiveTab}
        setSelectedProjectId={setSelectedProjectId}
        setIsEditProfileOpen={setIsEditProfileOpen}
        editFormData={editFormData}
        setEditFormData={setEditFormData}
        bannerFileInputRef={bannerFileInputRef}
        avatarFileInputRef={avatarFileInputRef}
        showBannerUrlInput={showBannerUrlInput}
        setShowBannerUrlInput={setShowBannerUrlInput}
        showAvatarUrlInput={showAvatarUrlInput}
        setShowAvatarUrlInput={setShowAvatarUrlInput}
        uploadNotice={uploadNotice}
        newTeacherSkillInput={newTeacherSkillInput}
        setNewTeacherSkillInput={setNewTeacherSkillInput}
        handleBannerFileChange={handleBannerFileChange}
        handleAvatarFileChange={handleAvatarFileChange}
        handleAddTeacherSkill={handleAddTeacherSkill}
        handleRemoveTeacherSkill={handleRemoveTeacherSkill}
        handleSaveTeacherProfile={handleSaveTeacherProfile}
        handleLogout={handleLogout}
        menuItems={menuItems}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans flex flex-col select-none relative">
      
      {/* =========================================================================
          [FLOATING VERTICAL ICON DOCK SIDEBAR (Matching Student Workspace)]
         ========================================================================= */}
      <aside className="fixed left-5 top-5 bottom-5 w-[72px] bg-brand border border-brand-pressed rounded-panel flex flex-col items-center justify-between py-5 z-40 hidden lg:flex shadow-md">
        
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
          <div className="absolute left-[78px] top-2 hidden group-hover:flex items-center z-50 bg-white text-zinc-900 border border-zinc-200 text-xs font-bold px-3 py-1.5 rounded-card shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
            SMK Telkom Sidoarjo
          </div>
        </div>

        {/* Center: Navigation Icons */}
        <nav className="flex flex-col items-center gap-3">
          {menuItems.map((menu) => {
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
                  className={`w-[44px] h-[44px] rounded-card flex items-center justify-center transition-all cursor-pointer relative ${
                    isActive
                      ? 'bg-white shadow-md text-brand scale-105'
                      : 'text-white/80 hover:text-white hover:bg-white/10 border border-transparent'
                  }`}
                >
                  <Icon className={`w-5 h-5 stroke-[2] ${isActive ? 'text-brand' : 'text-white'}`} />
                  {menu.badge && menu.badge > 0 ? (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 text-amber-950 font-bold text-xs rounded-full flex items-center justify-center shadow-xs">
                      {menu.badge}
                    </span>
                  ) : null}
                </button>

                {/* Instant Floating Tooltip */}
                <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-zinc-900 border border-zinc-200 text-xs font-bold px-3 py-1.5 rounded-card shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                  {menu.label}
                </div>
              </div>
            );
          })}

          {/* Beranda Navigation Button */}
          <div className="relative group flex items-center">
            <button
              onClick={() => onNavigateTab && onNavigateTab('beranda')}
              className="w-[44px] h-[44px] rounded-card flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer border border-transparent"
              title="Kembali ke Beranda Publik"
            >
              <Globe className="w-5 h-5 stroke-[2]" />
            </button>
            <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-zinc-900 border border-zinc-200 text-xs font-bold px-3 py-1.5 rounded-card shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
              Kembali ke Beranda
            </div>
          </div>
        </nav>

        {/* Bottom: Logout */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative group flex items-center">
            <button
              onClick={handleLogout}
              className="w-[44px] h-[44px] rounded-card flex items-center justify-center text-white/90 hover:text-white hover:bg-white/20 transition-all cursor-pointer"
              title="Keluar dari Akun"
            >
              <LogOut className="w-5 h-5 stroke-[2]" />
            </button>
            <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-zinc-900 border border-zinc-200 text-xs font-bold px-3 py-1.5 rounded-card shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
              Keluar Akun
            </div>
          </div>
        </div>
      </aside>

      {/* =========================================================================
          [MOBILE TOP BAR]
         ========================================================================= */}
      <div className="lg:hidden flex items-center justify-between bg-brand text-white p-4 shadow-md sticky top-0 z-40">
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
            <span className="text-xs opacity-80 leading-none">SMK Telkom Sidoarjo</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {menuItems.map((m) => {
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
                className={`p-2 rounded-control transition-all ${
                  isActive ? 'bg-white text-brand shadow-xs' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}

          <button
            onClick={() => onNavigateTab && onNavigateTab('beranda')}
            className="p-2 rounded-control transition-all text-white/80 hover:bg-white/10"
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
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-panel text-xs font-bold text-emerald-800 flex items-center justify-between shadow-xs animate-in fade-in duration-150">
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
        {activeTab === 'overview' && (
          <TeacherOverviewTab
            activePersona={activePersona}
            isAdminViewer={isAdminViewer}
            isKesiswaanTeacher={isKesiswaanTeacher}
            canGradeProjects={canGradeProjects}
            canValidatePrestasi={canValidatePrestasi}
            teacherProfile={teacherProfile}
            setIsEditProfileOpen={setIsEditProfileOpen}
            setEditFormData={setEditFormData}
            approvedProjectsCount={approvedProjectsCount}
            inReviewProjectsCount={inReviewProjectsCount}
            inReviewPrestasiCount={inReviewPrestasiCount}
            approvedPrestasiCount={approvedPrestasiCount}
            averageScore={averageScore}
          />
        )}

        {/* =========================================================================
            [TAB 1: OVERVIEW DASHBOARD GURU]
           ========================================================================= */}
        {activeTab === 'analitik' && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <header>
              <h1 className="text-2xl font-extrabold text-zinc-900 tracking-tight">Analitik</h1>
              <p className="text-sm text-zinc-600">
                {canGradeProjects
                  ? `Gambaran nilai dan keaktifan siswa ${myDtp ? `DTP ${myDtp}` : 'semua DTP'}.`
                  : 'Gambaran prestasi siswa yang sudah divalidasi.'}
              </p>
            </header>
            <Suspense fallback={<div className="h-96 rounded-card bg-zinc-100 animate-pulse" aria-label="Memuat analitik" />}>
              <TeacherAnalyticsTab
                mode={canGradeProjects ? 'dtp' : 'kesiswaan'}
                projects={projects}
                schoolProjects={allProjects}
                achievements={achievements}
                students={myDtp ? students.filter((st) => st.specialization === myDtp) : students}
                onNavigate={setActiveTab}
              />
            </Suspense>
          </div>
        )}

        {activeTab === 'siswa' && canGradeProjects && (
          <TeacherStudentsTab
            dtp={myDtp}
            projects={projects}
            onSelectProject={(p) => { setActiveTab('projects'); setSelectedProjectId(p.id); }}
          />
        )}

        {/* =========================================================================
            [TAB 2: REVIEW & PENILAIAN PROYEK SISWA]
           ========================================================================= */}
        {activeTab === 'projects' && (
          <TeacherProjectsTab
            onOpenReportCard={onOpenReportCard}
            myDtp={myDtp}
            projects={projects}
            filterQueue={filterQueue}
            setFilterQueue={setFilterQueue}
            setSelectedProjectId={setSelectedProjectId}
            searchProjectQuery={searchProjectQuery}
            setSearchProjectQuery={setSearchProjectQuery}
            filterMajor={filterMajor}
            setFilterMajor={setFilterMajor}
            filterCategory={filterCategory}
            setFilterCategory={setFilterCategory}
            rubricScores={rubricScores}
            setRubricScores={setRubricScores}
            competencyFeedback={competencyFeedback}
            setCompetencyFeedback={setCompetencyFeedback}
            revisionNotesInput={revisionNotesInput}
            setRevisionNotesInput={setRevisionNotesInput}
            isSubmittingScore={isSubmittingScore}
            isNominateHero={isNominateHero}
            setIsNominateHero={setIsNominateHero}
            selectedProject={selectedProject}
            handleSelectProjectForGrading={handleSelectProjectForGrading}
            weightedFinalScore={weightedFinalScore}
            handleSaveAndApprove={handleSaveAndApprove}
            handleSendRevision={handleSendRevision}
            queueProjects={queueProjects}
          />
        )}

        {/* =========================================================================
            [TAB 3: REVIEW & VERIFIKASI PRESTASI SISWA (NEW FEATURE GURU)]
           ========================================================================= */}
        {activeTab === 'prestasi' && canValidatePrestasi && (
          <TeacherPrestasiTab
            achievements={achievements}
            prestasiFilter={prestasiFilter}
            setPrestasiFilter={setPrestasiFilter}
            selectedAchId={selectedAchId}
            setSelectedAchId={setSelectedAchId}
            studentOf={studentOf}
            searchPrestasiQuery={searchPrestasiQuery}
            setSearchPrestasiQuery={setSearchPrestasiQuery}
            prestasiMajorFilter={prestasiMajorFilter}
            setPrestasiMajorFilter={setPrestasiMajorFilter}
            revisionAchNotes={revisionAchNotes}
            setRevisionAchNotes={setRevisionAchNotes}
            approveAchNotes={approveAchNotes}
            setApproveAchNotes={setApproveAchNotes}
            setPreviewCertUrl={setPreviewCertUrl}
            handleApproveAchievement={handleApproveAchievement}
            handleRequestAchievementRevision={handleRequestAchievementRevision}
            filteredPrestasi={filteredPrestasi}
          />
        )}

      </main>

      {/* =========================================================================
          [MODALS LAYER]
         ========================================================================= */}

      {/* MODAL PRATINJAU SERTIFIKAT */}
      {previewCertUrl && (
        <div 
          onClick={() => setPreviewCertUrl(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="bg-white rounded-panel max-w-2xl w-full p-4 shadow-2xl relative animate-in zoom-in-95 duration-150"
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
            <div className="h-96 w-full rounded-panel overflow-hidden bg-zinc-100 border border-zinc-200">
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
