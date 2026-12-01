import React, { useState } from 'react';
import { 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  FileEdit, 
  FileCheck, 
  ExternalLink, 
  Github, 
  Users, 
  Award, 
  FolderPlus,
  Trash2,
  Sparkles,
  ArrowUpRight,
  ArrowRight,
  Heart,
  User,
  GraduationCap,
  LayoutDashboard,
  FolderGit2,
  Trophy,
  UserCheck,
  LogOut,
  ChevronRight,
  Link as LinkIcon,
  Globe,
  Linkedin,
  Instagram,
  Mail,
  FileText,
  ShieldCheck,
  Check,
  Eye,
  EyeOff,
  Share2,
  Pencil,
  Camera,
  Hash,
  Tag,
  X
} from 'lucide-react';
import { Project, ProjectStatus, UserProfile, TeamMember } from '../types';
import { useAuth } from '../context/AuthContext';
import { useProjects } from '../context/ProjectContext';
import { useAchievements } from '../context/AchievementContext';
import { ProjectCard } from './ProjectCard';
import { NavPageTab } from './Navbar';
import { EditProfileModal, ProfileData } from './EditProfileModal';
import { EditProfilePage } from './EditProfilePage';
import { ProjectSubmissionPage } from './ProjectSubmissionPage';
import { EditProjectPage } from './EditProjectPage';
import { SubmitPrestasiPage } from './SubmitPrestasiPage';
import { PrestasiDetailPage } from './PrestasiDetailPage';
import { PRESTASI_DATA, PrestasiItem } from './StudentPrestasiSection';
import telkomBrandLogo from '../assets/images/assets/aistudio/telkom_schools_brand.png';

interface StudentWorkspaceProps {
  onOpenSubmitModal: () => void;
  onSelectProject: (project: Project) => void;
  onOpenReportCard: (project: Project) => void;
  onOpenCVModal: () => void;
  onNavigateTab?: (tab: NavPageTab) => void;
  initialSubView?: 'overview' | 'projects' | 'submit-project' | 'achievements';
}

export type SidebarTab = 'overview' | 'projects' | 'achievements' | 'profile';

// DTP Categories & Mentors Mapping
export const DTP_CATEGORIES = [
  { code: 'SD', name: 'Software Developer', mentor: 'Bambang Sutrisno, S.T., M.Kom' },
  { code: 'IoT', name: 'Internet of Things', mentor: 'M. Hafiz, M.T.' },
  { code: 'DM', name: 'Digital Marketing', mentor: 'Endah Wahyuni, S.Pd' },
  { code: 'VCD', name: 'Visual Communication Designer', mentor: 'Endah Wahyuni, S.Pd' },
  { code: 'AI', name: 'Artificial Intelligence', mentor: 'M. Hafiz, M.T.' },
  { code: 'CE', name: 'Cloud Engineer', mentor: 'Bambang Sutrisno, S.T., M.Kom' },
  { code: 'CS', name: 'Cyber Security', mentor: 'Bambang Sutrisno, S.T., M.Kom' },
  { code: 'SA', name: 'System Administrator', mentor: 'M. Hafiz, M.T.' },
  { code: 'NI', name: 'Network Infrastructure', mentor: 'Tri Aji, S.T.' }
];

export const TINGKAT_JUARA_LEVELS = [
  'Kab/Kota',
  'Provinsi',
  'Nasional',
  'Internasional'
] as const;
export type TingkatJuara = typeof TINGKAT_JUARA_LEVELS[number];

export const normalizeTingkatJuara = (raw?: string): TingkatJuara => {
  if (!raw) return 'Nasional';
  const lower = raw.toLowerCase();
  if (lower.includes('internasional') || lower.includes('international') || lower.includes('global') || lower.includes('world') || lower.includes('industri')) {
    return 'Internasional';
  }
  if (lower.includes('nasional') || lower.includes('national') || lower.includes('lks nasional') || lower.includes('indonesia')) {
    return 'Nasional';
  }
  if (lower.includes('provinsi') || lower.includes('prov') || lower.includes('wilayah') || lower.includes('jatim') || lower.includes('regional')) {
    return 'Provinsi';
  }
  if (lower.includes('kab') || lower.includes('kota') || lower.includes('daerah') || lower.includes('sidoarjo') || lower.includes('surabaya')) {
    return 'Kab/Kota';
  }
  return 'Nasional';
};

export const getTingkatJuaraBadgeStyle = (tingkat: TingkatJuara) => {
  switch (tingkat) {
    case 'Internasional':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'Nasional':
      return 'bg-red-50 text-[#E52535] border-red-200';
    case 'Provinsi':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Kab/Kota':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    default:
      return 'bg-zinc-100 text-zinc-700 border-zinc-200';
  }
};

export interface AchievementItem {
  id: string;
  title: string;
  organizer: string;
  year?: string;
  date?: string;
  category: string;
  description?: string;
  badge?: string;
  mentor?: string;
  tags?: string[];
  level?: string;
  status: 'approved' | 'in_review' | 'needs_revision';
  certUrl?: string;
  certImageUrl?: string;
  verifiedBy?: string;
  revisionNotes?: string;
  mentorNotes?: string;
  authorId?: string;
  authorName?: string;
  teamMembers?: TeamMember[];
}

export interface CustomSocialLink {
  id: string;
  platform: 'email' | 'github' | 'linkedin' | 'portfolio' | 'instagram' | 'custom';
  title: string;
  url: string;
}

export const INITIAL_STUDENT_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach_1',
    title: 'Juara 1 LKS Kabupaten Sidoarjo - Web Technologies',
    organizer: 'Dinas Pendidikan Jawa Timur',
    year: '2024',
    category: 'Software Developer',
    level: 'Kab/Kota',
    badge: 'KAB/KOTA',
    tags: ['#WebTechnologies', '#Juara1', '#LKSKabupaten', '#SMKTelkom'],
    status: 'approved',
    certUrl: 'https://smktelkom-sda.sch.id/cert/lks-web-2024',
    certImageUrl: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=600',
    verifiedBy: 'Bambang Sutrisno, S.T., M.Kom',
    authorId: 'usr_student_1',
    authorName: 'Rizky Ramadhan',
    teamMembers: [
      {
        id: 'tm_ach_1_1',
        name: 'M. Rizky Syahputra',
        studentId: '541221045',
        role: 'SIJA',
        contribution: 'Angkatan 6',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      },
      {
        id: 'tm_ach_1_2',
        name: 'Ahmad Fauzi',
        studentId: '541221004',
        role: 'SIJA',
        contribution: 'Angkatan 6',
        avatarUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150&auto=format&fit=crop&q=80'
      }
    ]
  },
  {
    id: 'ach_2',
    title: 'Sertifikasi Google Cloud Associate Cloud Engineer',
    organizer: 'Google Cloud Platform',
    year: '2024',
    category: 'Cloud Engineer',
    level: 'Internasional',
    badge: 'INTERNASIONAL',
    tags: ['#GoogleCloud', '#CloudEngineer', '#SertifikasiIndustri'],
    status: 'approved',
    certUrl: 'https://cloud.google.com/cert/10928371',
    certImageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600',
    verifiedBy: 'Skada Hub Telkom',
    authorId: 'usr_student_1',
    authorName: 'Rizky Ramadhan',
    teamMembers: [
      {
        id: 'tm_ach_2_1',
        name: 'M. Rizky Syahputra',
        studentId: '541221045',
        role: 'SIJA',
        contribution: 'Angkatan 6',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      }
    ]
  },
  {
    id: 'ach_3',
    title: 'Finalis Hackathon IoT Smart Campus Telkom Group',
    organizer: 'PT Telkom Indonesia',
    year: '2024',
    category: 'Internet of Things',
    level: 'Nasional',
    badge: 'NASIONAL',
    tags: ['#IoTHackathon', '#TelkomGroup', '#FinalisNasional'],
    status: 'in_review',
    certImageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600',
    verifiedBy: 'M. Hafiz, M.T.',
    authorId: 'usr_student_1',
    authorName: 'Rizky Ramadhan',
    teamMembers: [
      {
        id: 'tm_ach_3_1',
        name: 'M. Rizky Syahputra',
        studentId: '541221045',
        role: 'SIJA',
        contribution: 'Angkatan 6',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      },
      {
        id: 'tm_ach_3_2',
        name: 'Anisa Rahmawati',
        studentId: '542221088',
        role: 'TJAT',
        contribution: 'Angkatan 8',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
      }
    ]
  }
];

export const StudentWorkspace: React.FC<StudentWorkspaceProps> = ({
  onOpenSubmitModal,
  onSelectProject,
  onOpenReportCard,
  onOpenCVModal,
  onNavigateTab,
  initialSubView
}) => {
  const { activePersona, signOut } = useAuth();
  const { projects, updateProject, deleteProject } = useProjects();

  const [activeTab, setActiveTab] = useState<SidebarTab>(
    initialSubView === 'achievements' ? 'achievements' : (initialSubView === 'overview' ? 'overview' : 'projects')
  );
  const [isSubmitProjectOpen, setIsSubmitProjectOpen] = useState<boolean>(initialSubView === 'submit-project');
  const [subTab, setSubTab] = useState<'projects' | 'prestasi'>('projects');
  const [pipelineFilter, setPipelineFilter] = useState<string>('all');
  const [sortFilter, setSortFilter] = useState<'terbaru' | 'terpopuler'>('terbaru');

  // Edit Project Modal State
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTagline, setEditTagline] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState('Software Developer');
  const [editDemoUrl, setEditDemoUrl] = useState('');
  const [editGithubUrl, setEditGithubUrl] = useState('');
  const [editFigmaUrl, setEditFigmaUrl] = useState('');
  const [editThumbnailUrl, setEditThumbnailUrl] = useState('');

  const handleOpenEditProject = (project: Project) => {
    setEditingProject(project);
    setEditTitle(project.title || '');
    setEditTagline(project.tagline || '');
    setEditDescription(project.description || '');
    setEditCategory(project.category || 'Software Developer');
    setEditDemoUrl(project.demoUrl || '');
    setEditGithubUrl(project.githubUrl || '');
    setEditFigmaUrl(project.figmaUrl || '');
    setEditThumbnailUrl(project.thumbnailUrl || '');
  };

  const handleSaveProjectEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    await updateProject(editingProject.id, {
      title: editTitle,
      tagline: editTagline,
      description: editDescription,
      category: editCategory as any,
      demoUrl: editDemoUrl,
      githubUrl: editGithubUrl,
      figmaUrl: editFigmaUrl,
      thumbnailUrl: editThumbnailUrl
    });
    setEditingProject(null);
  };

  // Achievements State & Persistence (Synced with Firestore)
  const { achievements, addAchievement, updateAchievement, deleteAchievement } = useAchievements();
  const [achPipelineFilter, setAchPipelineFilter] = useState<'all' | 'approved' | 'in_review'>('all');
  const [isAddAchModalOpen, setIsAddAchModalOpen] = useState(false);
  const [editingAch, setEditingAch] = useState<AchievementItem | null>(null);
  const [newAchTitle, setNewAchTitle] = useState('');
  const [newAchCategory, setNewAchCategory] = useState('Rekayasa Perangkat Lunak');
  const [newAchDate, setNewAchDate] = useState(() => {
    const today = new Date();
    return today.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  });
  const [newAchDescription, setNewAchDescription] = useState('');
  const [newAchOrganizer, setNewAchOrganizer] = useState('');
  const [newAchLevel, setNewAchLevel] = useState<TingkatJuara>('Nasional');
  const [newAchTags, setNewAchTags] = useState<string>('#LKS2026 #WebTech');
  const [newAchBadge, setNewAchBadge] = useState('Nasional');
  const [newAchMentor, setNewAchMentor] = useState('Bambang Sutrisno, S.T., M.Kom');
  const [newAchCertImage, setNewAchCertImage] = useState('https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=600');
  const [selectedPrestasiForDetail, setSelectedPrestasiForDetail] = useState<PrestasiItem | null>(null);
  const [deleteConfirmAch, setDeleteConfirmAch] = useState<{ id: string; title: string } | null>(null);
  const [deleteConfirmProject, setDeleteConfirmProject] = useState<{ id: string; title: string } | null>(null);
  const [deleteNotice, setDeleteNotice] = useState<string | null>(null);

  const convertToPrestasiItem = (ach: AchievementItem): PrestasiItem => {
    const verifiedLevel = normalizeTingkatJuara(ach.level || ach.badge);
    return {
      id: ach.id,
      title: ach.title,
      badge: verifiedLevel.toUpperCase(),
      category: ach.category || 'Rekayasa Perangkat Lunak',
      level: verifiedLevel === 'Kab/Kota' ? 'Kabupaten' : (verifiedLevel as any),
      date: ach.date || (ach.year ? `Tahun ${ach.year}` : '15 September 2026'),
      authorName: ach.authorName || activePersona.displayName,
      authorClass: `${activePersona.batch || 'XII'} ${activePersona.major || 'SIJA'}`,
      authorId: ach.authorId || activePersona.uid,
      image: ach.certImageUrl || (ach.certUrl?.startsWith('http') ? ach.certUrl : null) || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80',
      description: ach.description || `Pencapaian ${ach.title} tingkat ${verifiedLevel} oleh siswa SMK Telkom Sidoarjo dalam ajang bergengsi.`,
      fullContent: ach.description || `Pencapaian prestasi ${ach.title} tingkat ${verifiedLevel} yang diraih dengan bimbingan ${ach.mentor || ach.verifiedBy || 'guru pembimbing'}.`,
      organizer: ach.organizer || 'Kemendikbudristek & Balai Talenta',
      mentor: ach.mentor || ach.verifiedBy || 'Bambang Sutrisno, S.T., M.Kom',
      tags: ach.tags && ach.tags.length > 0 ? ach.tags : [`#Tingkat${verifiedLevel.replace(/[\/\s]/g, '')}`, '#PrestasiSiswa', '#SMKTelkomSidoarjo'],
      likesCount: 1,
      galleryImages: [ach.certImageUrl || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80'],
      teamMembers: ach.teamMembers && ach.teamMembers.length > 0 ? ach.teamMembers : [
        {
          id: 'tm_' + (ach.authorId || 'owner'),
          name: ach.authorName || activePersona.displayName,
          studentId: activePersona.studentId || '541221045',
          role: activePersona.major || 'SIJA',
          contribution: activePersona.batch || activePersona.classGrade || 'Angkatan 6',
          avatarUrl: activePersona.avatarUrl
        }
      ]
    };
  };

  // Profile Form State
  const [profileBio, setProfileBio] = useState(
    activePersona.bio || 'Siswa SMK Telkom Sidoarjo, Pengembang Perangkat Lunak & Antarmuka PjBL.'
  );
  const [profileGithub, setProfileGithub] = useState(activePersona.githubUrl || 'https://github.com/rizky-skada');
  const [profileLinkedin, setProfileLinkedin] = useState(activePersona.linkedinUrl || 'https://linkedin.com/in/rizky-skada');
  const [profilePortfolio, setProfilePortfolio] = useState(activePersona.portfolioUrl || 'https://rizky.dev');
  const [profileDtp, setProfileDtp] = useState(activePersona.specialization || 'Software Developer');
  const [isPublicVisible, setIsPublicVisible] = useState(true);
  const [isSavedNotice, setIsSavedNotice] = useState(false);
  const [isCopiedLink, setIsCopiedLink] = useState(false);

  // Edit Profile Modal State
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData>(() => {
    const saved = localStorage.getItem(`profile_data_${activePersona.uid}`);
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return {
      displayName: activePersona.displayName,
      specialization: activePersona.specialization || 'Software Developer',
      major: activePersona.major || 'SIJA',
      batch: activePersona.batch || activePersona.classGrade || 'Angkatan 6',
      studentId: activePersona.studentId || '541221045',
      bio: activePersona.bio || `${activePersona.displayName} adalah siswa SMK Telkom Sidoarjo jurusan ${activePersona.major || 'SIJA'} yang berfokus sebagai ${activePersona.specialization || 'Software Developer'}. Memiliki pengalaman mengerjakan berbagai proyek berbasis industri (PjBL) berstandar tinggi.`,
      skills: activePersona.skills && activePersona.skills.length > 0 ? activePersona.skills : ['TypeScript', 'React', 'Tailwind CSS', 'PostgreSQL', 'Docker', 'Figma'],
      avatarUrl: activePersona.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300',
      bannerUrl: activePersona.bannerUrl || localStorage.getItem(`banner_${activePersona.uid}`) || '',
      email: activePersona.email || 'student@smktelkom-sda.sch.id',
      githubUrl: activePersona.githubUrl || 'https://github.com',
      linkedinUrl: activePersona.linkedinUrl || 'https://linkedin.com',
      portfolioUrl: activePersona.portfolioUrl || 'https://rizky.dev',
      instagramUrl: 'https://instagram.com'
    };
  });

  const handleSaveWorkspaceProfile = (updated: ProfileData) => {
    setProfileData(updated);
    try {
      localStorage.setItem(`profile_data_${activePersona.uid}`, JSON.stringify(updated));
    } catch {}
  };

  const handleCopyLink = () => {
    const shareUrl = window.location.origin + '?student=' + (activePersona.studentId || 'STUDENT');
    navigator.clipboard.writeText(shareUrl).catch(() => {});
    setIsCopiedLink(true);
    setTimeout(() => setIsCopiedLink(false), 2500);
  };

  // Custom Banner State
  const [customBanner, setCustomBanner] = useState<string>(() => {
    return localStorage.getItem(`banner_${activePersona.uid}`) || 
           activePersona.bannerUrl || 
           'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80';
  });
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [bannerInputUrl, setBannerInputUrl] = useState('');

  const handleSaveBanner = (url: string) => {
    const finalUrl = url.trim() || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80';
    setCustomBanner(finalUrl);
    if (activePersona?.uid) {
      localStorage.setItem(`banner_${activePersona.uid}`, finalUrl);
    }
    setIsBannerModalOpen(false);
  };

  // Custom Avatar State
  const [customAvatar, setCustomAvatar] = useState<string>(() => {
    return localStorage.getItem(`avatar_${activePersona.uid}`) || 
           activePersona.avatarUrl || 
           'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300';
  });
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [avatarInputUrl, setAvatarInputUrl] = useState('');

  const handleSaveAvatar = (url: string) => {
    const finalUrl = url.trim() || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300';
    setCustomAvatar(finalUrl);
    if (activePersona?.uid) {
      localStorage.setItem(`avatar_${activePersona.uid}`, finalUrl);
    }
    setIsAvatarModalOpen(false);
  };

  // Custom Bio & Profile Details State
  const [customBio, setCustomBio] = useState<string>(() => {
    return localStorage.getItem(`bio_${activePersona.uid}`) || 
           activePersona.bio || 
           `${activePersona.displayName} adalah siswa SMK Telkom Sidoarjo jurusan ${activePersona.major || 'SIJA'} yang berfokus sebagai ${activePersona.specialization || 'Software Developer'}. Memiliki pengalaman mengerjakan berbagai proyek berbasis industri (PjBL) berstandar tinggi.`;
  });

  const [customSpecialization, setCustomSpecialization] = useState<string>(() => {
    return localStorage.getItem(`spec_${activePersona.uid}`) || 
           activePersona.specialization || 
           'Software Developer';
  });

  const [customSkills, setCustomSkills] = useState<string[]>(() => {
    const saved = localStorage.getItem(`skills_${activePersona.uid}`);
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return ['TypeScript', 'React', 'Tailwind CSS', 'PostgreSQL', 'Docker', 'Figma'];
  });

  const [isEditBioModalOpen, setIsEditBioModalOpen] = useState(false);
  const [inputBio, setInputBio] = useState('');
  const [inputSpec, setInputSpec] = useState('');
  const [inputSkillsText, setInputSkillsText] = useState('');
  const [inputGithub, setInputGithub] = useState('');
  const [inputLinkedin, setInputLinkedin] = useState('');
  const [inputPortfolio, setInputPortfolio] = useState('');

  const handleSaveBio = () => {
    const finalBio = inputBio.trim() || customBio;
    const finalSpec = inputSpec.trim() || customSpecialization;
    const parsedSkills = inputSkillsText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    const finalSkills = parsedSkills.length > 0 ? parsedSkills : customSkills;

    setCustomBio(finalBio);
    setCustomSpecialization(finalSpec);
    setCustomSkills(finalSkills);

    if (inputGithub.trim()) setProfileGithub(inputGithub.trim());
    if (inputLinkedin.trim()) setProfileLinkedin(inputLinkedin.trim());
    if (inputPortfolio.trim()) setProfilePortfolio(inputPortfolio.trim());

    if (activePersona?.uid) {
      localStorage.setItem(`bio_${activePersona.uid}`, finalBio);
      localStorage.setItem(`spec_${activePersona.uid}`, finalSpec);
      localStorage.setItem(`skills_${activePersona.uid}`, JSON.stringify(finalSkills));
      if (inputGithub.trim()) localStorage.setItem(`github_${activePersona.uid}`, inputGithub.trim());
      if (inputLinkedin.trim()) localStorage.setItem(`linkedin_${activePersona.uid}`, inputLinkedin.trim());
      if (inputPortfolio.trim()) localStorage.setItem(`portfolio_${activePersona.uid}`, inputPortfolio.trim());
    }
    setIsEditBioModalOpen(false);
  };

  // Social Links State & Actions
  const [socialLinks, setSocialLinks] = useState<CustomSocialLink[]>(() => {
    const saved = localStorage.getItem(`socialLinks_${activePersona.uid}`);
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return [
      { id: 'sl_email', platform: 'email', title: 'Email Student', url: `mailto:${activePersona.email || 'student@smktelkom-sda.sch.id'}` },
      { id: 'sl_github', platform: 'github', title: 'GitHub', url: activePersona.githubUrl || 'https://github.com/rizky-skada' },
      { id: 'sl_linkedin', platform: 'linkedin', title: 'LinkedIn', url: activePersona.linkedinUrl || 'https://linkedin.com/in/rizky-skada' },
      { id: 'sl_portfolio', platform: 'portfolio', title: 'Website Portofolio', url: activePersona.portfolioUrl || 'https://rizky.dev' },
      { id: 'sl_instagram', platform: 'instagram', title: 'Instagram', url: 'https://instagram.com' }
    ];
  });

  const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);
  const [inputPlatform, setInputPlatform] = useState<'email' | 'github' | 'linkedin' | 'portfolio' | 'instagram' | 'custom'>('github');
  const [inputSocialTitle, setInputSocialTitle] = useState('');
  const [inputSocialUrl, setInputSocialUrl] = useState('');

  const saveSocialLinksToStorage = (links: CustomSocialLink[]) => {
    setSocialLinks(links);
    if (activePersona?.uid) {
      localStorage.setItem(`socialLinks_${activePersona.uid}`, JSON.stringify(links));
    }
  };

  const handleAddOrEditSocialLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputSocialUrl.trim()) return;

    let updated: CustomSocialLink[];
    if (editingSocialId) {
      updated = socialLinks.map((item) =>
        item.id === editingSocialId
          ? {
              ...item,
              platform: inputPlatform,
              title: inputSocialTitle.trim() || inputPlatform.toUpperCase(),
              url: inputSocialUrl.trim()
            }
          : item
      );
    } else {
      const newLink: CustomSocialLink = {
        id: 'sl_' + Date.now(),
        platform: inputPlatform,
        title: inputSocialTitle.trim() || inputPlatform.toUpperCase(),
        url: inputSocialUrl.trim()
      };
      updated = [...socialLinks, newLink];
    }

    saveSocialLinksToStorage(updated);
    setEditingSocialId(null);
    setInputSocialTitle('');
    setInputSocialUrl('');
    setInputPlatform('github');
  };

  const handleDeleteSocialLink = (id: string) => {
    const updated = socialLinks.filter((link) => link.id !== id);
    saveSocialLinksToStorage(updated);
    if (editingSocialId === id) {
      setEditingSocialId(null);
      setInputSocialTitle('');
      setInputSocialUrl('');
    }
  };

  const renderSocialIcon = (platform: string) => {
    switch (platform) {
      case 'email':
        return <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />;
      case 'github':
        return <Github className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />;
      case 'linkedin':
        return <Linkedin className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />;
      case 'portfolio':
        return <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />;
      case 'instagram':
        return <Instagram className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />;
      default:
        return <LinkIcon className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />;
    }
  };

  // Filter & Sort projects strictly owned by or created by or featuring current logged-in student
  const baseStudentProjects = projects.filter((p) => {
    const isAuthorId = p.authorId === activePersona.uid;
    const isAuthorName = p.authorName && 
      p.authorName.toLowerCase().trim() === activePersona.displayName.toLowerCase().trim();
    const isTeamMember = p.teamMembers && p.teamMembers.some(
      (tm) => tm.name.toLowerCase().trim().includes(activePersona.displayName.toLowerCase().trim()) ||
              (activePersona.studentId && tm.studentId === activePersona.studentId)
    );
    return isAuthorId || isAuthorName || isTeamMember;
  });

  const studentProjects = [...baseStudentProjects].sort((a, b) => {
    if (sortFilter === 'terpopuler') {
      return (b.likesCount || 0) - (a.likesCount || 0);
    }
    return (b.createdAt || '').localeCompare(a.createdAt || '') || (b.id || '').localeCompare(a.id || '');
  });

  // Filter & Sort achievements strictly belonging to current logged-in student
  const baseStudentPrestasi = achievements.filter((item) => {
    const isAuthorId = item.authorId === activePersona.uid;
    const isAuthorName = item.authorName && 
      (item.authorName.toLowerCase().trim().includes(activePersona.displayName.toLowerCase().trim()) || 
       activePersona.displayName.toLowerCase().trim().includes(item.authorName.toLowerCase().trim()));
    const isTeamMember = item.teamMembers && item.teamMembers.some(
      (tm) => tm.name.toLowerCase().trim().includes(activePersona.displayName.toLowerCase().trim()) ||
              (activePersona.studentId && tm.studentId === activePersona.studentId)
    );
    // Fallback for initial seed achievements matching student major/field
    const isDefaultMatch = (!item.authorId && !item.authorName) && (
      activePersona.displayName.toLowerCase().includes('rizky') || 
      activePersona.role === 'siswa'
    );
    return isAuthorId || isAuthorName || isTeamMember || isDefaultMatch;
  });

  const studentPrestasi = [...baseStudentPrestasi].sort((a, b) => {
    if (sortFilter === 'terpopuler') {
      return b.title.localeCompare(a.title);
    }
    return (b.year || '').localeCompare(a.year || '');
  });

  const filteredProjects = studentProjects.filter((p) => {
    if (pipelineFilter === 'all') return true;
    return p.status === pipelineFilter;
  });

  const approvedProjects = studentProjects.filter((p) => p.status === 'approved');
  const approvedCount = approvedProjects.length;
  const inReviewCount = studentProjects.filter((p) => p.status === 'in_review').length;
  const needsRevisionCount = studentProjects.filter((p) => p.status === 'needs_revision').length;

  const filteredPrestasi = studentPrestasi.filter((item) => {
    if (achPipelineFilter === 'all') return true;
    return item.status === achPipelineFilter;
  });

  const handleOpenAddAchievement = () => {
    setEditingAch(null);
    setNewAchTitle('');
    setNewAchCategory('Rekayasa Perangkat Lunak');
    const today = new Date();
    setNewAchDate(today.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }));
    setNewAchDescription('');
    setNewAchOrganizer('');
    setNewAchLevel('Nasional');
    setNewAchBadge('Nasional');
    setNewAchTags('#LKS2026 #WebTechnologies');
    setNewAchMentor('Bambang Sutrisno, S.T., M.Kom');
    setNewAchCertImage('https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=600');
    setIsAddAchModalOpen(true);
  };

  const handleOpenEditAchievement = (ach: AchievementItem) => {
    setEditingAch(ach);
    setNewAchTitle(ach.title || '');
    setNewAchCategory(ach.category || 'Rekayasa Perangkat Lunak');
    setNewAchDate(ach.date || ach.year || '2024');
    setNewAchDescription(ach.description || '');
    setNewAchOrganizer(ach.organizer || '');
    const currentLevel = normalizeTingkatJuara(ach.level || ach.badge);
    setNewAchLevel(currentLevel);
    setNewAchBadge(currentLevel);
    const existingTags = ach.tags && ach.tags.length > 0 
      ? ach.tags.join(' ') 
      : `#${currentLevel.replace(/[\/\s]/g, '')} #PrestasiSiswa`;
    setNewAchTags(existingTags);
    setNewAchMentor(ach.mentor || ach.verifiedBy || 'Bambang Sutrisno, S.T., M.Kom');
    setNewAchCertImage(ach.certImageUrl || ach.certUrl || 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=600');
    setIsAddAchModalOpen(true);
  };

  const handleSaveAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAchTitle.trim()) return;

    // Parse tagar input into array of hashtags
    const parsedTags = newAchTags
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));
    const finalTags = parsedTags.length > 0
      ? parsedTags
      : [`#${newAchLevel.replace(/[\/\s]/g, '')}`, '#PrestasiSiswa'];

    if (editingAch) {
      await updateAchievement(editingAch.id, {
        title: newAchTitle.trim(),
        category: newAchCategory.trim(),
        date: newAchDate.trim(),
        year: newAchDate.trim().match(/\d{4}/)?.[0] || '2024',
        description: newAchDescription.trim(),
        organizer: newAchOrganizer.trim() || 'Penyelenggara Resmi',
        level: newAchLevel,
        badge: newAchLevel.toUpperCase(),
        tags: finalTags,
        mentor: newAchMentor.trim() || 'Guru Pembimbing',
        verifiedBy: newAchMentor.trim() || editingAch.verifiedBy,
        certImageUrl: newAchCertImage.trim() || undefined
      });
    } else {
      await addAchievement({
        title: newAchTitle.trim(),
        category: newAchCategory.trim(),
        date: newAchDate.trim() || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        year: newAchDate.trim().match(/\d{4}/)?.[0] || '2024',
        description: newAchDescription.trim(),
        organizer: newAchOrganizer.trim() || 'Penyelenggara Resmi',
        level: newAchLevel,
        badge: newAchLevel.toUpperCase(),
        tags: finalTags,
        mentor: newAchMentor.trim() || 'Guru Pembimbing',
        verifiedBy: newAchMentor.trim() || 'Guru Pembimbing',
        status: 'in_review',
        certImageUrl: newAchCertImage.trim() || 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=600',
        authorId: activePersona.uid,
        authorName: activePersona.displayName
      });
    }

    setIsAddAchModalOpen(false);
    setEditingAch(null);
  };

  const handleSaveAchievementItem = async (savedAch: AchievementItem) => {
    await addAchievement(savedAch);
    setIsAddAchModalOpen(false);
    setEditingAch(null);
    setDeleteNotice(`Prestasi "${savedAch.title}" berhasil disimpan & diajukan untuk verifikasi!`);
    setTimeout(() => setDeleteNotice(null), 3500);
  };

  const handleDeleteAchievement = (id: string, title: string) => {
    setDeleteConfirmAch({ id, title });
  };

  const executeDeleteAchievement = async (id: string, title?: string) => {
    await deleteAchievement(id);
    setDeleteConfirmAch(null);
    setDeleteNotice(`Prestasi "${title || 'Terpilih'}" berhasil dihapus.`);
    setTimeout(() => setDeleteNotice(null), 3500);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavedNotice(true);
    setTimeout(() => setIsSavedNotice(false), 3000);
  };

  const handleLogout = async () => {
    await signOut();
    if (onNavigateTab) {
      onNavigateTab('beranda');
    }
  };

  const statusConfig: Record<ProjectStatus, { label: string; badgeClass: string; icon: any }> = {
    draft: { label: 'Draft', badgeClass: 'bg-zinc-100 text-zinc-700 border-zinc-300', icon: Clock },
    in_review: {
      label: 'Menunggu Konfirmasi Guru',
      badgeClass: 'bg-[#FEF0C7] text-[#DC6803] border-[#FEDF89]',
      icon: Clock
    },
    needs_revision: {
      label: 'Perlu Revisi',
      badgeClass: 'bg-[#FEE4E2] text-[#D92D20] border-[#FECDCA]',
      icon: AlertTriangle
    },
    approved: {
      label: 'Terverifikasi (Nilai A)',
      badgeClass: 'bg-[#ECFDF3] text-[#079455] border-[#A6F4C5]',
      icon: CheckCircle2
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#101828] font-sans flex flex-col select-none relative">
      
      {/* =========================================================================
          [FLOATING VERTICAL ICON DOCK SIDEBAR (Width: 72px, Fixed Left)]
         ========================================================================= */}
      <aside className="fixed left-5 top-5 bottom-5 w-[72px] bg-[#D92D20] border border-[#B91C1C] rounded-[20px] flex flex-col items-center justify-between py-5 z-40 hidden lg:flex shadow-md">
        
        {/* 1. Top: Minimalist White Geometric/Pixel Brand Mark */}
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

        {/* 2. Center Navigation Icons */}
        <nav className="flex flex-col items-center gap-3">
          {[
            { id: 'overview' as SidebarTab, label: 'Ringkasan Dashboard', icon: LayoutDashboard },
            { id: 'projects' as SidebarTab, label: 'Proyek Saya', icon: FolderGit2 },
            { id: 'achievements' as SidebarTab, label: 'Prestasi & Sertifikasi', icon: Trophy }
          ].map((menu) => {
            const Icon = menu.icon;
            const isActive = activeTab === menu.id && !isEditProfileModalOpen && !isSubmitProjectOpen;

            return (
              <div key={menu.id} className="relative group flex items-center">
                <button
                  onClick={() => {
                    setIsEditProfileModalOpen(false);
                    setIsSubmitProjectOpen(false);
                    setActiveTab(menu.id);
                  }}
                  className={`w-[44px] h-[44px] rounded-[12px] flex items-center justify-center transition-all cursor-pointer relative ${
                    isActive
                      ? 'bg-white shadow-md text-[#D92D20] scale-105'
                      : 'text-white/80 hover:text-white hover:bg-white/10 border border-transparent'
                  }`}
                >
                  <Icon className={`w-5 h-5 stroke-[2] ${isActive ? 'text-[#D92D20]' : 'text-white'}`} />
                </button>

                {/* Instant Floating Label Tooltip popping out to the right */}
                <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                  {menu.label}
                </div>
              </div>
            );
          })}

          {/* Beranda Navigation Button - Positioned right below Prestasi */}
          <div className="relative group flex items-center">
            <button
              onClick={() => {
                setIsEditProfileModalOpen(false);
                setIsSubmitProjectOpen(false);
                if (onNavigateTab) onNavigateTab('beranda');
              }}
              className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer border border-transparent"
            >
              <Globe className="w-5 h-5 stroke-[2]" />
            </button>
            <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
              Kembali ke Beranda
            </div>
          </div>
        </nav>

        {/* 3. Bottom: Logout */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative group flex items-center">
            <button
              onClick={handleLogout}
              className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center text-white/90 hover:text-white hover:bg-white/20 transition-all cursor-pointer"
            >
              <LogOut className="w-5 h-5 stroke-[2]" />
            </button>
            <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
              Keluar / Logout
            </div>
          </div>
        </div>

      </aside>

      {/* Mobile Top Floating Header Bar (< lg screens) */}
      <div className="lg:hidden bg-[#D92D20] text-white p-4 sticky top-0 z-30 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 flex items-center justify-center">
            <img
              src="/assets/aistudio/image_1__Traced__e4108878.png"
              alt="Logo Telkom Schools"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <span className="font-extrabold text-sm block leading-none">Portal Siswa</span>
            <span className="text-[10px] opacity-80 leading-none">SMK Telkom Sidoarjo</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'overview' as SidebarTab, icon: LayoutDashboard },
            { id: 'projects' as SidebarTab, icon: FolderGit2 },
            { id: 'achievements' as SidebarTab, icon: Trophy }
          ].map((m) => {
            const Icon = m.icon;
            const isActive = activeTab === m.id && !isEditProfileModalOpen && !isSubmitProjectOpen;
            return (
              <button
                key={m.id}
                onClick={() => {
                  setIsEditProfileModalOpen(false);
                  setIsSubmitProjectOpen(false);
                  setActiveTab(m.id);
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
          [MAIN CONTENT CANVAS (padding-left: 112px for Floating Red Dock)]
         ========================================================================= */}
      <main className="flex-1 lg:pl-[112px] p-4 sm:p-8 lg:p-10 max-w-7xl mx-auto w-full">
        {isEditProfileModalOpen ? (
          <div className="space-y-6 animate-in fade-in duration-200">
            <EditProfilePage
              initialData={profileData}
              showSidebar={false}
              onBack={() => {
                setIsEditProfileModalOpen(false);
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onSave={(updated) => {
                handleSaveWorkspaceProfile(updated);
                setIsEditProfileModalOpen(false);
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onNavigateHome={() => {
                setIsEditProfileModalOpen(false);
                if (onNavigateTab) onNavigateTab('beranda');
              }}
            />
          </div>
        ) : (isAddAchModalOpen || editingAch) ? (
          <div className="space-y-6 animate-in fade-in duration-200">
            <SubmitPrestasiPage
              initialAchievement={editingAch}
              embeddedInWorkspace={true}
              onBack={() => {
                setIsAddAchModalOpen(false);
                setEditingAch(null);
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onSuccess={(savedAch) => {
                handleSaveAchievementItem(savedAch);
                setIsAddAchModalOpen(false);
                setEditingAch(null);
                setActiveTab('achievements');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onNavigateTab={(tab) => {
                setIsAddAchModalOpen(false);
                setEditingAch(null);
                if (onNavigateTab) onNavigateTab(tab);
              }}
            />
          </div>
        ) : editingProject ? (
          <div className="space-y-6 animate-in fade-in duration-200">
            <EditProjectPage
              project={editingProject}
              embeddedInWorkspace={true}
              onBack={() => {
                setEditingProject(null);
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onSuccess={() => {
                setEditingProject(null);
                setActiveTab('projects');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onNavigateTab={(tab) => {
                setEditingProject(null);
                if (onNavigateTab) onNavigateTab(tab);
              }}
            />
          </div>
        ) : isSubmitProjectOpen ? (
          <div className="space-y-6 animate-in fade-in duration-200">
            <ProjectSubmissionPage
              embeddedInWorkspace={true}
              onBack={() => {
                setIsSubmitProjectOpen(false);
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onSuccess={() => {
                setIsSubmitProjectOpen(false);
                setActiveTab('projects');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onNavigateTab={(tab) => {
                setIsSubmitProjectOpen(false);
                if (onNavigateTab) onNavigateTab(tab);
              }}
            />
          </div>
        ) : (
          <>
            {/* TAB 1: RINGKASAN (OVERVIEW) */}
            {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            
            {/* Student Welcome Header & Banner */}
            <div className="w-full space-y-4">
              
              {/* Top Hero Banner behind profile */}
              <div className="relative h-44 sm:h-60 lg:h-68 w-full rounded-[24px] sm:rounded-[32px] bg-[#F4F4F5] overflow-hidden border border-zinc-200/80 shadow-xs group">
                {profileData.bannerUrl || customBanner ? (
                  <img 
                    src={profileData.bannerUrl || customBanner} 
                    alt={`${profileData.displayName} Banner`}
                    className="w-full h-full object-cover select-none transition-transform duration-500 group-hover:scale-101"
                  />
                ) : (
                  <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-r from-zinc-100 via-zinc-200 to-zinc-100">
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

              {/* Avatar & Action Button Row (Overlapping Banner) */}
              <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 px-2 sm:px-4">
                
                {/* Avatar Circle */}
                <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full p-1.5 bg-white shadow-xl border border-zinc-200/80 shrink-0 group">
                  <img
                    src={profileData.avatarUrl || customAvatar}
                    alt={profileData.displayName}
                    className="w-full h-full object-cover rounded-full"
                  />
                  {/* Telkom Red Pixel Dot Accent */}
                  <span className="absolute bottom-2 right-2 w-5 h-5 bg-[#E52535] rounded-full border-2 border-white shadow-xs" />
                </div>

                {/* Action Buttons: Sunting Profil, Lihat Living CV */}
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Button Sunting Profil */}
                  <button
                    onClick={() => setIsEditProfileModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs sm:text-sm font-bold rounded-full transition-all shadow-md hover:shadow-lg cursor-pointer active:scale-95 shrink-0"
                    title="Sunting Profil Siswa"
                  >
                    <Pencil className="w-4 h-4 text-white" />
                    <span>Sunting Profil</span>
                  </button>

                  <button
                    onClick={onOpenCVModal}
                    className="inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 bg-zinc-900 hover:bg-black text-white text-xs sm:text-sm font-bold rounded-full transition-all shadow-md cursor-pointer active:scale-95 group shrink-0"
                  >
                    <FileText className="w-4 h-4 text-zinc-300 group-hover:text-white transition-colors" />
                    <span>Lihat Living CV</span>
                  </button>
                </div>
              </div>

              {/* Name, Specialization, Description & Red Icon Badges */}
              <div className="pt-1">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                  
                  {/* Left Column: Name & Details */}
                  <div className="space-y-2 flex-1">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-zinc-950 tracking-tight">
                      {profileData.displayName}
                    </h1>

                    <p className="text-sm sm:text-base font-semibold text-zinc-700 flex flex-wrap items-center gap-2 sm:gap-2.5">
                      <span className="text-zinc-950 font-bold">{profileData.specialization}</span>
                      <span className="text-zinc-300 font-normal" aria-hidden="true">•</span>
                      <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-bold text-white bg-[#E52535] rounded-xs uppercase tracking-wider shadow-2xs">
                        {profileData.major}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-semibold text-zinc-700 bg-zinc-100 rounded-xs border border-zinc-200/80">
                        {profileData.batch}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 text-xs font-mono font-bold text-zinc-600 bg-zinc-100 rounded-xs border border-zinc-200/80">
                        NISN: {profileData.studentId}
                      </span>
                    </p>

                    {/* Bio Paragraph */}
                    <div className="flex items-start gap-2 pt-1 max-w-3xl">
                      <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed font-normal flex-1">
                        {profileData.bio}
                      </p>
                    </div>

                    {/* Skill Badges */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {profileData.skills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 bg-zinc-100 hover:bg-[#FEF3F2] hover:text-[#E52535] text-zinc-700 text-xs font-semibold rounded-md border border-zinc-200/80 transition-colors"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Red Square Social/Contact Badges */}
                    <div className="flex flex-wrap items-center gap-2 pt-2.5 shrink-0">
                      {profileData.email && (
                        <a
                          href={`mailto:${profileData.email}`}
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                          title={`Email: ${profileData.email}`}
                        >
                          <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />
                        </a>
                      )}
                      {profileData.githubUrl && (
                        <a
                          href={profileData.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                          title="GitHub"
                        >
                          <Github className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />
                        </a>
                      )}
                      {profileData.linkedinUrl && (
                        <a
                          href={profileData.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                          title="LinkedIn"
                        >
                          <Linkedin className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />
                        </a>
                      )}
                      {profileData.portfolioUrl && (
                        <a
                          href={profileData.portfolioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                          title="Portfolio Website"
                        >
                          <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />
                        </a>
                      )}
                      {profileData.instagramUrl && (
                        <a
                          href={profileData.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                          title="Instagram"
                        >
                          <Instagram className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />
                        </a>
                      )}
                    </div>
                  </div>

                </div>
              </div>

            </div>



            {/* SEGMENTED CONTROL TABS & FILTER BAR (Exact StudentProfilePage Design) */}
            <div className="pt-2 pb-2 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/80 pb-4">
                
                {/* Left Segmented Control Tabs: Proyek & Prestasi */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSubTab('projects')}
                    className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      subTab === 'projects'
                        ? 'bg-zinc-900 text-white shadow-sm'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900'
                    }`}
                  >
                    Proyek
                  </button>

                  <button
                    onClick={() => setSubTab('prestasi')}
                    className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      subTab === 'prestasi'
                        ? 'bg-zinc-900 text-white shadow-sm'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900'
                    }`}
                  >
                    Prestasi
                  </button>
                </div>

                {/* Right Action & Filter Bar */}
                <div className="flex items-center gap-3">
                  
                  {/* Segmented Filter Pills: Terbaru & Terpopuler */}
                  <div className="flex items-center p-1 bg-zinc-100 rounded-full border border-zinc-200/80">
                    <button
                      type="button"
                      onClick={() => setSortFilter('terbaru')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        sortFilter === 'terbaru'
                          ? 'bg-zinc-900 text-white shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      Terbaru
                    </button>

                    <button
                      type="button"
                      onClick={() => setSortFilter('terpopuler')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        sortFilter === 'terpopuler'
                          ? 'bg-zinc-900 text-white shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      Terpopuler
                    </button>
                  </div>

                  {subTab === 'prestasi' && (
                    <button
                      onClick={() => setIsAddAchModalOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer active:scale-95 shrink-0"
                    >
                      <Trophy className="w-4 h-4 text-white" />
                      <span>+ Tambah Prestasi</span>
                    </button>
                  )}
                </div>

              </div>
            </div>

            {/* TAB CONTENT: PROYEK SISWA OR PRESTASI SISWA */}
            {subTab === 'projects' ? (
              studentProjects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {studentProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onSelect={onSelectProject}
                      onOpenReportCard={onOpenReportCard}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-zinc-200/90 p-12 text-center shadow-2xs">
                  <FolderPlus className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-zinc-900">Belum Ada Proyek Terdaftar</h3>
                  <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
                    Anda belum mengunggah karya PjBL. Klik tombol di bawah untuk menambahkan proyek baru ke portofolio Anda.
                  </p>
                  <button
                    onClick={() => setIsSubmitProjectOpen(true)}
                    className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E52535] text-white text-xs font-bold hover:bg-[#cf1d2d] transition-colors cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Proyek Pertama</span>
                  </button>
                </div>
              )
            ) : (
              studentPrestasi.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 w-full">
                  {studentPrestasi.map((item) => {
                    const tingkat = normalizeTingkatJuara(item.level || item.badge);
                    const displayDate = item.date || (item.year ? `Tahun ${item.year}` : '2026');
                    const imgUrl = item.certImageUrl || (item.certUrl?.startsWith('http') ? item.certUrl : null) || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80';

                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedPrestasiForDetail(convertToPrestasiItem(item))}
                        className="bg-white rounded-[22px] sm:rounded-[24px] p-4 sm:p-5 border border-zinc-200/80 hover:border-zinc-300 shadow-xs hover:shadow-lg transition-all duration-300 group cursor-pointer flex flex-col sm:flex-row gap-4 justify-between items-stretch overflow-hidden w-full max-w-full"
                      >
                        {/* Left Column: Text Info */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                          <div className="min-w-0">
                            {/* Top Row: Tingkat Juara Badge & Date */}
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="bg-[#E52535] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-lg uppercase tracking-wide shadow-2xs truncate max-w-[65%]">
                                {tingkat}
                              </span>
                              <span className="text-zinc-500 text-xs font-medium whitespace-nowrap shrink-0">
                                {displayDate}
                              </span>
                            </div>

                            {/* Middle Title */}
                            <h3 className="text-zinc-900 font-bold text-sm sm:text-base leading-snug group-hover:text-[#E52535] transition-colors line-clamp-2 my-1">
                              {item.title}
                            </h3>

                            {/* Description */}
                            <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                              {item.description || `Pencapaian prestasi membanggakan dalam bidang ${item.category} persembahan siswa SMK Telkom Sidoarjo.`}
                            </p>

                            {/* Penyelenggara (Tanpa container, truncate jika panjang) */}
                            {item.organizer && (
                              <p className="text-xs text-zinc-400 truncate mt-1" title={item.organizer}>
                                {item.organizer}
                              </p>
                            )}
                          </div>

                          {/* Bottom Row: Author Student & Red Arrow */}
                          <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-zinc-100 min-w-0">
                            <div className="flex items-center gap-1.5 text-zinc-600 hover:text-[#E52535] text-xs font-medium transition-colors cursor-pointer group/author min-w-0 pr-2">
                              <User className="w-3.5 h-3.5 text-zinc-400 group-hover/author:text-[#E52535] shrink-0" />
                              <span className="truncate group-hover/author:underline">
                                {item.authorName || activePersona.displayName} - {activePersona.batch || 'XII'} {activePersona.major || 'SIJA'}
                              </span>
                            </div>
                            <div className="w-7 h-7 rounded-full bg-zinc-100 group-hover:bg-[#E52535] flex items-center justify-center text-zinc-700 group-hover:text-white transition-all shadow-2xs shrink-0">
                              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                          </div>
                        </div>

                        {/* Right Column: Image with Corner Pixel Accent Markers */}
                        <div className="relative w-full sm:w-[150px] md:w-[160px] lg:w-[170px] h-[130px] sm:h-auto min-h-[120px] max-h-[160px] rounded-[16px] sm:rounded-[18px] overflow-hidden shrink-0 bg-zinc-100 border border-zinc-100">
                          <img
                            src={imgUrl}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80';
                            }}
                          />
                          
                          {/* Top-Right Red Accent Block */}
                          <div className="w-3 h-3 bg-[#E52535] absolute top-2 right-2 rounded-xs shadow-xs z-10" />

                          {/* Bottom-Left White Accent Block */}
                          <div className="w-3 h-3 bg-white absolute bottom-2 left-2 rounded-xs shadow-xs z-10" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-zinc-200/90 p-12 text-center shadow-2xs">
                  <Trophy className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-zinc-900">Belum Ada Prestasi Terdaftar</h3>
                  <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
                    Anda belum memasukkan rekam kejuaraan atau penghargaan. Klik tombol di bawah untuk menambahkan prestasi baru.
                  </p>
                  <button
                    onClick={() => setIsAddAchModalOpen(true)}
                    className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E52535] text-white text-xs font-bold hover:bg-[#cf1d2d] transition-colors cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Unggah Prestasi Pertama</span>
                  </button>
                </div>
              )
            )}

          </div>
        )}

        {/* TAB 2: PROYEK SAYA (MANAGE & ADD PROJECTS) */}
        {activeTab === 'projects' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200/80">
              <div>
                <h1 className="text-2xl font-extrabold text-zinc-950">
                  Proyek Saya
                </h1>
                <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
                  Kelola dan unggah karya PjBL untuk diverifikasi oleh Guru Pembimbing DTP.
                </p>
              </div>

              <button
                onClick={() => setIsSubmitProjectOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4 text-white" />
                <span>Tambah Proyek</span>
              </button>
            </div>

            {/* Filter Pipeline Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {[
                { id: 'all', label: 'Semua Status' },
                { id: 'in_review', label: 'Menunggu Konfirmasi Guru' },
                { id: 'needs_revision', label: 'Perlu Revisi' },
                { id: 'approved', label: 'Terverifikasi' },
                { id: 'draft', label: 'Draft' }
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPipelineFilter(p.id)}
                  className={`px-4 py-1.5 rounded-full font-bold text-xs whitespace-nowrap transition-all cursor-pointer ${
                    pipelineFilter === p.id
                      ? 'bg-zinc-900 text-white shadow-xs'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Table View Management Proyek */}
            <div className="bg-white rounded-2xl border border-zinc-200/90 shadow-2xs overflow-hidden">
              {filteredProjects.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[760px]">
                    <thead>
                      <tr className="bg-zinc-50 border-b border-zinc-200/80 text-[11px] font-extrabold text-zinc-600 uppercase tracking-wider">
                        <th className="py-3.5 px-4">Proyek & Info</th>
                        <th className="py-3.5 px-4">Kategori & Pembimbing</th>
                        <th className="py-3.5 px-4">Status Verifikasi</th>
                        <th className="py-3.5 px-4">Tanggal / Angkatan</th>
                        <th className="py-3.5 px-4 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/80 text-xs">
                      {filteredProjects.map((project) => {
                        const status = statusConfig[project.status];
                        const StatusIcon = status.icon;

                        return (
                          <tr key={project.id} className="hover:bg-zinc-50/80 transition-colors group">
                            {/* Proyek & Informasi */}
                            <td className="py-3.5 px-4 max-w-xs">
                              <div className="flex items-center gap-3">
                                <img
                                  src={project.thumbnailUrl}
                                  alt={project.title}
                                  className="w-14 h-10 object-cover rounded-lg border border-zinc-200/80 shrink-0 cursor-pointer shadow-2xs"
                                  onClick={() => onSelectProject(project)}
                                />
                                <div className="min-w-0">
                                  <h4 
                                    onClick={() => onSelectProject(project)}
                                    className="font-bold text-zinc-900 group-hover:text-[#E52535] cursor-pointer truncate text-xs sm:text-sm transition-colors"
                                  >
                                    {project.title}
                                  </h4>
                                  <p className="text-zinc-500 text-[11px] truncate mt-0.5">
                                    {project.tagline || project.description}
                                  </p>
                                </div>
                              </div>
                            </td>

                            {/* Kategori & Pembimbing */}
                            <td className="py-3.5 px-4">
                              <div>
                                <span className="inline-block bg-[#E52535] text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                                  {project.category || 'Software Developer'}
                                </span>
                                <p className="text-[11px] text-zinc-500 mt-1">
                                  Pembimbing: <strong className="text-zinc-800">{project.mentorName || 'Guru DTP'}</strong>
                                </p>
                              </div>
                            </td>

                            {/* Status Verifikasi */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${status.badgeClass}`}>
                                <StatusIcon className="w-3.5 h-3.5" />
                                {status.label}
                              </span>
                              {project.status === 'needs_revision' && project.revisionNotes && (
                                <p className="text-[10px] text-red-600 mt-1 max-w-[180px] truncate" title={project.revisionNotes}>
                                  Catatan: {project.revisionNotes}
                                </p>
                              )}
                            </td>

                            {/* Tanggal / Angkatan */}
                            <td className="py-3.5 px-4 whitespace-nowrap text-zinc-600">
                              <p className="font-medium text-xs text-zinc-800">{project.createdAt || '20 Okt 2026'}</p>
                              <p className="text-[11px] text-zinc-400">{project.classGrade || 'SIJA'}</p>
                            </td>

                            {/* Aksi */}
                            <td className="py-3.5 px-4 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center gap-1.5">
                                {/* Tombol Edit */}
                                <button
                                  onClick={() => handleOpenEditProject(project)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-zinc-100 hover:bg-[#E52535] hover:text-white text-zinc-800 text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-2xs"
                                  title="Sunting Proyek"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>


                                {/* Tombol Raport if approved */}
                                {project.status === 'approved' && project.assessment && (
                                  <button
                                    onClick={() => onOpenReportCard(project)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                                    title="Lihat Raport Proyek"
                                  >
                                    <FileCheck className="w-3.5 h-3.5" />
                                  </button>
                                )}

                                {/* Tombol Hapus */}
                                <button
                                  onClick={() => setDeleteConfirmProject({ id: project.id, title: project.title })}
                                  className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                  title="Hapus Proyek"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-12 text-center">
                  <FolderPlus className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-zinc-900">Tidak Ada Proyek pada Filter Ini</h3>
                  <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
                    Klik tombol di bawah untuk menambahkan karya PjBL baru ke portofolio DTP Anda.
                  </p>
                  <button
                    onClick={() => setIsSubmitProjectOpen(true)}
                    className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E52535] text-white text-xs font-bold hover:bg-[#cf1d2d] transition-colors cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    + Tambah Proyek Baru
                  </button>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 3: PRESTASI & SERTIFIKASI (MANAGE ACHIEVEMENTS - Table Dashboard View) */}
        {activeTab === 'achievements' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            
            {/* Header Title & Add Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200/80">
              <div>
                <h1 className="text-2xl font-extrabold text-zinc-950 flex items-center gap-2.5">
                  <Trophy className="w-6 h-6 text-[#E52535]" />
                  <span>Manajemen Prestasi & Sertifikasi</span>
                </h1>
                <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
                  Kelola penghargaan lomba, kejuaraan, dan sertifikasi industri untuk verifikasi profil & Living CV.
                </p>
              </div>

              <button
                onClick={handleOpenAddAchievement}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4 text-white" />
                <span>+ Tambah Prestasi</span>
              </button>
            </div>

            {/* Alert Notifikasi Penghapusan / Sukses */}
            {deleteNotice && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-bold text-emerald-800 flex items-center justify-between animate-in fade-in">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{deleteNotice}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteNotice(null)}
                  className="text-emerald-700 hover:text-emerald-900 text-xs cursor-pointer p-1"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Filter Pipeline Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {[
                { id: 'all', label: 'Semua Status', count: studentPrestasi.length },
                { id: 'approved', label: 'Terverifikasi', count: studentPrestasi.filter(a => a.status === 'approved').length },
                { id: 'in_review', label: 'Menunggu Konfirmasi Guru', count: studentPrestasi.filter(a => a.status === 'in_review').length }
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setAchPipelineFilter(f.id as any)}
                  className={`px-4 py-1.5 rounded-full font-bold text-xs whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                    achPipelineFilter === f.id
                      ? 'bg-zinc-900 text-white shadow-xs'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900'
                  }`}
                >
                  <span>{f.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                    achPipelineFilter === f.id ? 'bg-zinc-700 text-white' : 'bg-zinc-200 text-zinc-700'
                  }`}>
                    {f.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Table View Management Prestasi */}
            <div className="bg-white rounded-2xl border border-zinc-200/90 shadow-2xs overflow-hidden">
              {filteredPrestasi.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[760px]">
                    <thead>
                      <tr className="bg-zinc-50 border-b border-zinc-200/80 text-[11px] font-extrabold text-zinc-600 uppercase tracking-wider">
                        <th className="py-3.5 px-4">Prestasi & Penyelenggara</th>
                        <th className="py-3.5 px-4">Kategori & Pembimbing</th>
                        <th className="py-3.5 px-4">Tingkat Juara & Tanggal</th>
                        <th className="py-3.5 px-4">Status Verifikasi</th>
                        <th className="py-3.5 px-4 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/80 text-xs">
                      {filteredPrestasi.map((ach) => {
                        const isApproved = ach.status === 'approved';
                        const certImg = ach.certImageUrl || (ach.certUrl?.startsWith('http') ? ach.certUrl : null) || 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=600';

                        return (
                          <tr key={ach.id} className="hover:bg-zinc-50/80 transition-colors group">
                            {/* Prestasi & Penyelenggara */}
                            <td className="py-3.5 px-4 max-w-xs">
                              <div className="flex items-center gap-3">
                                <img
                                  src={certImg}
                                  alt={ach.title}
                                  className="w-14 h-10 object-cover rounded-lg border border-zinc-200/80 shrink-0 shadow-2xs"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=600';
                                  }}
                                />
                                <div className="min-w-0">
                                  <h4 
                                    onClick={() => setSelectedPrestasiForDetail(convertToPrestasiItem(ach))}
                                    className="font-bold text-zinc-900 group-hover:text-[#E52535] cursor-pointer truncate text-xs sm:text-sm transition-colors"
                                    title="Lihat Detail Prestasi"
                                  >
                                    {ach.title}
                                  </h4>
                                  <div className="flex items-center gap-2 mt-0.5 text-zinc-500 text-[11px] truncate">
                                    <span>Penyelenggara: <strong className="text-zinc-700">{ach.organizer}</strong></span>
                                    {ach.teamMembers && ach.teamMembers.length > 1 && (
                                      <span className="inline-flex items-center gap-1 font-semibold text-[#E52535] bg-red-50 border border-red-200/60 px-1.5 py-0.2 rounded-full text-[10px]">
                                        <Users className="w-2.5 h-2.5" />
                                        <span>{ach.teamMembers.length} Siswa</span>
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Kategori & Pembimbing */}
                            <td className="py-3.5 px-4">
                              <div>
                                <span className="inline-block bg-[#E52535] text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                                  {ach.category || 'Rekayasa Perangkat Lunak'}
                                </span>
                                <p className="text-[11px] text-zinc-500 mt-1 flex items-center gap-1">
                                  <User className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                  <span>{ach.mentor || ach.verifiedBy || 'Bambang Sutrisno, S.T., M.Kom'}</span>
                                </p>
                              </div>
                            </td>

                            {/* Tingkat Juara & Tanggal */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {(() => {
                                const tingkat = normalizeTingkatJuara(ach.level || ach.badge);
                                const badgeStyle = getTingkatJuaraBadgeStyle(tingkat);
                                return (
                                  <div className="flex flex-col items-start gap-1">
                                    <span className={`inline-flex items-center gap-1 font-bold text-[11px] px-2.5 py-0.5 rounded-full border ${badgeStyle}`}>
                                      <Award className="w-3 h-3 shrink-0" />
                                      <span>Tingkat {tingkat}</span>
                                    </span>
                                    <p className="font-semibold text-xs text-zinc-800">{ach.date || `Tahun ${ach.year || '2024'}`}</p>
                                    {ach.tags && ach.tags.length > 0 && (
                                      <div className="flex items-center gap-1 mt-0.5 flex-wrap max-w-[200px]">
                                        {ach.tags.slice(0, 2).map((t, idx) => (
                                          <span key={idx} className="text-[10px] text-zinc-500 font-mono">
                                            {t}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              })()}
                            </td>

                            {/* Status Verifikasi */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {isApproved ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border bg-emerald-50 text-emerald-800 border-emerald-200">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  Terverifikasi
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border bg-[#FEF0C7] text-[#DC6803] border-[#FEDF89]">
                                  <Clock className="w-3.5 h-3.5 text-[#DC6803]" />
                                  Menunggu Konfirmasi
                                </span>
                              )}
                            </td>

                            {/* Aksi */}
                            <td className="py-3.5 px-4 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center gap-1.5">
                                {/* Tombol Edit */}
                                <button
                                  onClick={() => handleOpenEditAchievement(ach)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-zinc-100 hover:bg-[#E52535] hover:text-white text-zinc-800 text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-2xs"
                                  title="Sunting Prestasi"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>


                                {/* Tombol Hapus */}
                                <button
                                  onClick={() => handleDeleteAchievement(ach.id, ach.title)}
                                  className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                  title="Hapus Prestasi"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 rounded-full bg-red-50 text-[#E52535] flex items-center justify-center mx-auto mb-3">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-zinc-900">Belum Ada Prestasi pada Filter Ini</h3>
                  <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
                    Klik tombol di bawah untuk menambahkan penghargaan lomba, kejuaraan, atau sertifikasi industri ke portofolio DTP Anda.
                  </p>
                  <button
                    onClick={handleOpenAddAchievement}
                    className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E52535] text-white text-xs font-bold hover:bg-[#cf1d2d] transition-colors cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    + Tambah Prestasi Baru
                  </button>
                </div>
              )}
            </div>



          </div>
        )}





        {/* TAB 5: PROFIL & CV MANAGER */}
        {activeTab === 'profile' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            
            <div className="pb-4 border-b-2 border-[#101828] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-black text-[#101828]">
                  Kelola Profil & Living CV
                </h1>
                <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
                  Perbarui identitas, bio singkat, tautan portofolio, dan visibilitas publik DUDI.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditProfileModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer active:scale-95 shrink-0"
              >
                <Pencil className="w-4 h-4 text-white" />
                <span>Buka Form Edit Profil Penuh (1 Full Page)</span>
              </button>
            </div>

            {isSavedNotice && (
              <div className="p-4 bg-emerald-50 border-2 border-emerald-500 rounded-2xl text-xs font-bold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Perubahan profil berhasil disimpan dan diperbarui!</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border-2 border-[#101828] p-6 sm:p-8 shadow-[4px_4px_0px_#101828] space-y-6">
              
              <div className="flex items-center gap-4 pb-6 border-b border-zinc-200">
                <img
                  src={activePersona.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                  alt={activePersona.displayName}
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-[#101828] shrink-0 shadow-[2px_2px_0px_#101828]"
                />
                <div>
                  <h3 className="font-extrabold text-lg text-[#101828]">
                    {activePersona.displayName}
                  </h3>
                  <p className="text-xs font-mono text-zinc-500 mt-0.5">
                    NISN: {activePersona.studentId || '541221045'} • {activePersona.major} ({activePersona.classGrade || 'XII SIJA 1'})
                  </p>
                  <button
                    type="button"
                    onClick={onOpenCVModal}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#E52535] hover:underline cursor-pointer"
                  >
                    <span>Generate / Download Living CV PDF</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Bio Field */}
              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1.5">
                  Bio Singkat / Ringkasan Diri (Menampilkan Keahlian DTP)
                </label>
                <textarea
                  rows={3}
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  className="w-full p-3 bg-zinc-50 border border-zinc-300 focus:border-[#E52535] rounded-xl text-xs text-zinc-900 focus:outline-none"
                />
              </div>

              {/* DTP Primary Category */}
              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1.5">
                  Peminatan Utama Program Digital Talent (DTP)
                </label>
                <select
                  value={profileDtp}
                  onChange={(e) => setProfileDtp(e.target.value)}
                  className="w-full h-11 px-3 bg-zinc-50 border border-zinc-300 focus:border-[#E52535] rounded-xl text-xs text-zinc-900 focus:outline-none"
                >
                  {DTP_CATEGORIES.map((dtp) => (
                    <option key={dtp.code} value={dtp.name}>
                      {dtp.name} ({dtp.code}) — Mentor: {dtp.mentor}
                    </option>
                  ))}
                </select>
              </div>

              {/* Social / Portfolio Links */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-800 mb-1 flex items-center gap-1.5">
                    <Github className="w-3.5 h-3.5 text-zinc-700" />
                    <span>GitHub URL</span>
                  </label>
                  <input
                    type="url"
                    value={profileGithub}
                    onChange={(e) => setProfileGithub(e.target.value)}
                    className="w-full h-11 px-3.5 bg-zinc-50 border border-zinc-300 rounded-xl text-xs text-zinc-900 focus:outline-none focus:border-[#E52535]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-800 mb-1 flex items-center gap-1.5">
                    <Linkedin className="w-3.5 h-3.5 text-blue-600" />
                    <span>LinkedIn URL</span>
                  </label>
                  <input
                    type="url"
                    value={profileLinkedin}
                    onChange={(e) => setProfileLinkedin(e.target.value)}
                    className="w-full h-11 px-3.5 bg-zinc-50 border border-zinc-300 rounded-xl text-xs text-zinc-900 focus:outline-none focus:border-[#E52535]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-800 mb-1 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Website Portofolio</span>
                  </label>
                  <input
                    type="url"
                    value={profilePortfolio}
                    onChange={(e) => setProfilePortfolio(e.target.value)}
                    className="w-full h-11 px-3.5 bg-zinc-50 border border-zinc-300 rounded-xl text-xs text-zinc-900 focus:outline-none focus:border-[#E52535]"
                  />
                </div>
              </div>

              {/* Public Portfolio Visibility Toggle */}
              <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200 flex items-center justify-between">
                <div>
                  <span className="block text-xs font-bold text-zinc-900">
                    Visibilitas Portofolio Publik (DUDI & Industri)
                  </span>
                  <span className="block text-[11px] text-zinc-500 mt-0.5">
                    Izinkan industri/perusahaan mitra melihat profil dan karya PjBL Anda di Galeri Publik.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isPublicVisible}
                  onChange={(e) => setIsPublicVisible(e.target.checked)}
                  className="w-5 h-5 accent-[#E52535] cursor-pointer"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl border-2 border-[#101828] bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs font-extrabold shadow-[3px_3px_0px_#101828] cursor-pointer active:translate-x-0.5 transition-all"
                >
                  Simpan Perubahan Profil
                </button>
              </div>

            </form>

          </div>
        )}
          </>
        )}

      </main>

      {/* BANNER EDIT MODAL */}
      {isBannerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full border border-zinc-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2 text-zinc-900 font-extrabold text-lg">
                <Camera className="w-5 h-5 text-[#E52535]" />
                <span>Sunting Banner Profil</span>
              </div>
              <button
                onClick={() => setIsBannerModalOpen(false)}
                className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-2 space-y-4">
              <p className="text-xs text-zinc-600 leading-relaxed">
                Masukkan URL gambar banner baru atau pilih preset banner untuk menyesuaikan tampilan halaman profil Anda:
              </p>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  URL Gambar Banner
                </label>
                <input
                  type="url"
                  value={bannerInputUrl}
                  onChange={(e) => setBannerInputUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535]"
                />
              </div>

              {/* Preset Banner Quick Choices */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-2">
                  Atau Pilih Preset Gambar Banner:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { label: 'Abstract Red', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80' },
                    { label: 'Cyber Tech', url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80' },
                    { label: 'Minimalist Line', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80' },
                    { label: 'Dark Grid', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80' },
                    { label: 'Modern Studio', url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&auto=format&fit=crop&q=80' },
                    { label: 'Gradient Wave', url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80' }
                  ].map((preset, i) => (
                    <button
                      key={i}
                      onClick={() => handleSaveBanner(preset.url)}
                      className="p-2 text-left rounded-xl border border-zinc-200 hover:border-[#E52535] bg-zinc-50 hover:bg-[#FEF3F2] text-[11px] font-semibold text-zinc-700 hover:text-[#E52535] transition-all cursor-pointer truncate"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-100">
              <button
                onClick={() => setIsBannerModalOpen(false)}
                className="px-4 py-2 rounded-full border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => handleSaveBanner(bannerInputUrl)}
                className="px-5 py-2 rounded-full bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Simpan Banner
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sunting Foto Profil Modal */}
      {isAvatarModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-zinc-200 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#FEF3F2] flex items-center justify-center text-[#E52535]">
                  <Camera className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-zinc-900">Sunting Foto Profil</h3>
              </div>
              <button
                onClick={() => setIsAvatarModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Preview Avatar */}
              <div className="flex justify-center">
                <div className="w-24 h-24 rounded-full p-1 bg-white border-2 border-[#E52535] shadow-md overflow-hidden">
                  <img
                    src={avatarInputUrl || customAvatar}
                    alt="Preview Avatar"
                    className="w-full h-full object-cover rounded-full"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300';
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  URL Foto Profil
                </label>
                <input
                  type="url"
                  value={avatarInputUrl}
                  onChange={(e) => setAvatarInputUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535]"
                />
              </div>

              {/* Preset Avatar Quick Choices */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-2">
                  Atau Pilih Preset Avatar:
                </label>
                <div className="grid grid-cols-4 gap-2.5">
                  {[
                    { label: 'Siswa 1', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300' },
                    { label: 'Siswa 2', url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300' },
                    { label: 'Siswa 3', url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300' },
                    { label: 'Siswa 4', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300' },
                    { label: 'Siswa 5', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300' },
                    { label: 'Siswa 6', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300' },
                    { label: 'Siswa 7', url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=300' },
                    { label: 'Siswa 8', url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300' }
                  ].map((preset, i) => (
                    <button
                      key={i}
                      onClick={() => handleSaveAvatar(preset.url)}
                      className="group relative rounded-full overflow-hidden border-2 border-zinc-200 hover:border-[#E52535] transition-all cursor-pointer aspect-square"
                      title={preset.label}
                    >
                      <img src={preset.url} alt={preset.label} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-100">
              <button
                onClick={() => setIsAvatarModalOpen(false)}
                className="px-4 py-2 rounded-full border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => handleSaveAvatar(avatarInputUrl)}
                className="px-5 py-2 rounded-full bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Simpan Foto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sunting Detail Profil & Bio Modal */}
      {isEditBioModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-zinc-200 space-y-4 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#FEF3F2] flex items-center justify-center text-[#E52535]">
                  <FileEdit className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-zinc-900">Sunting Detail Profil & Bio</h3>
              </div>
              <button
                onClick={() => setIsEditBioModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Peminatan / Keahlian (Spesialisasi DTP)
                </label>
                <select
                  value={inputSpec}
                  onChange={(e) => setInputSpec(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535]"
                >
                  {DTP_CATEGORIES.map((cat) => (
                    <option key={cat.code} value={cat.name}>
                      {cat.name} ({cat.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Bio / Deskripsi Ringkas Siswa
                </label>
                <textarea
                  rows={3}
                  value={inputBio}
                  onChange={(e) => setInputBio(e.target.value)}
                  placeholder="Tuliskan bio atau deskripsi diri..."
                  className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535] resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Keahlian / Tech Stack (Pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={inputSkillsText}
                  onChange={(e) => setInputSkillsText(e.target.value)}
                  placeholder="TypeScript, React, Tailwind CSS, PostgreSQL"
                  className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535]"
                />
              </div>

              <div className="pt-2 border-t border-zinc-100 space-y-2.5">
                <label className="block text-xs font-bold text-zinc-800">
                  Tautan Portofolio & Jejaring Media Sosial
                </label>
                <div>
                  <label className="block text-[11px] font-medium text-zinc-500 mb-0.5">GitHub URL</label>
                  <input
                    type="url"
                    value={inputGithub}
                    onChange={(e) => setInputGithub(e.target.value)}
                    placeholder="https://github.com/username"
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-900 focus:outline-none focus:border-[#E52535]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-zinc-500 mb-0.5">LinkedIn URL</label>
                  <input
                    type="url"
                    value={inputLinkedin}
                    onChange={(e) => setInputLinkedin(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-900 focus:outline-none focus:border-[#E52535]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-zinc-500 mb-0.5">Website / Portofolio URL</label>
                  <input
                    type="url"
                    value={inputPortfolio}
                    onChange={(e) => setInputPortfolio(e.target.value)}
                    placeholder="https://portofolio-kamu.dev"
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-900 focus:outline-none focus:border-[#E52535]"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-100">
              <button
                onClick={() => setIsEditBioModalOpen(false)}
                className="px-4 py-2 rounded-full border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleSaveBio}
                className="px-5 py-2 rounded-full bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Kelola Link Kontak & Sosial Media Pop-up Modal */}
      {isSocialModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-zinc-200 space-y-5 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#FEF3F2] flex items-center justify-center text-[#E52535]">
                  <LinkIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900">Kelola Link Kontak & Sosial Media</h3>
                  <p className="text-[11px] text-zinc-500">Tambah, sunting, atau hapus link publik profil siswa Anda</p>
                </div>
              </div>
              <button
                onClick={() => setIsSocialModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* List of Existing Social Links */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-zinc-700">Daftar Link Aktif ({socialLinks.length}):</label>
              {socialLinks.length === 0 ? (
                <div className="p-4 rounded-xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                  Belum ada link sosial media. Tambahkan melalui formulir di bawah.
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {socialLinks.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-zinc-200 hover:border-zinc-300 bg-zinc-50/80 transition-all gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-8 h-8 rounded-lg bg-[#E52535] text-white flex items-center justify-center shrink-0">
                          {renderSocialIcon(item.platform)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-zinc-900 truncate">{item.title}</p>
                          <p className="text-[11px] text-zinc-500 font-mono truncate">{item.url}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setEditingSocialId(item.id);
                            setInputPlatform(item.platform);
                            setInputSocialTitle(item.title);
                            setInputSocialUrl(item.url);
                          }}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-[#E52535] hover:bg-zinc-200/60 transition-colors cursor-pointer"
                          title="Sunting Link"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteSocialLink(item.id)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Hapus Link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add or Edit Form */}
            <form onSubmit={handleAddOrEditSocialLink} className="pt-3 border-t border-zinc-100 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-zinc-800">
                  {editingSocialId ? 'Sunting Link Ini' : '+ Tambah Link Baru'}
                </h4>
                {editingSocialId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSocialId(null);
                      setInputSocialTitle('');
                      setInputSocialUrl('');
                    }}
                    className="text-[11px] font-semibold text-[#E52535] hover:underline cursor-pointer"
                  >
                    Batal Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 mb-1">Platform / Ikon</label>
                  <select
                    value={inputPlatform}
                    onChange={(e) => setInputPlatform(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535]"
                  >
                    <option value="github">GitHub</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="portfolio">Website Portofolio</option>
                    <option value="email">Email</option>
                    <option value="instagram">Instagram</option>
                    <option value="custom">Lainnya / Custom Link</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 mb-1">Judul / Label Tautan</label>
                  <input
                    type="text"
                    value={inputSocialTitle}
                    onChange={(e) => setInputSocialTitle(e.target.value)}
                    placeholder="mis. GitHub Profil / Blog Saya"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-700 mb-1">URL Tautan</label>
                <input
                  type="text"
                  required
                  value={inputSocialUrl}
                  onChange={(e) => setInputSocialUrl(e.target.value)}
                  placeholder="https://... atau mailto:..."
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSocialModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{editingSocialId ? 'Simpan Perubahan' : 'Tambah Link'}</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}



      {/* DEDICATED PRESTASI DETAIL PAGE MODAL / SHEET */}
      {selectedPrestasiForDetail && (
        <PrestasiDetailPage
          prestasi={selectedPrestasiForDetail}
          allPrestasi={PRESTASI_DATA}
          onBack={() => setSelectedPrestasiForDetail(null)}
          onSelectPrestasi={(item) => {
            setSelectedPrestasiForDetail(item);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateTab={onNavigateTab}
        />
      )}

      {/* MODAL KONFIRMASI HAPUS PRESTASI (IFRAME-SAFE, NO WINDOW.CONFIRM) */}
      {deleteConfirmAch && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border-2 border-red-200 max-w-sm w-full p-6 shadow-2xl animate-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-100 text-[#E52535] flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-zinc-900">Hapus Prestasi?</h3>
                <p className="text-xs text-zinc-500">Tindakan ini tidak dapat dibatalkan</p>
              </div>
            </div>

            <p className="text-xs text-zinc-600 bg-zinc-50 p-3 rounded-xl border border-zinc-200/80 leading-relaxed">
              Apakah Anda yakin ingin menghapus prestasi <strong className="text-zinc-900">"{deleteConfirmAch.title}"</strong> dari portofolio Anda?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmAch(null)}
                className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => executeDeleteAchievement(deleteConfirmAch.id, deleteConfirmAch.title)}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Ya, Hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS PROYEK (IFRAME-SAFE) */}
      {deleteConfirmProject && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border-2 border-red-200 max-w-sm w-full p-6 shadow-2xl animate-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-100 text-[#E52535] flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-zinc-900">Hapus Proyek?</h3>
                <p className="text-xs text-zinc-500">Tindakan ini tidak dapat dibatalkan</p>
              </div>
            </div>

            <p className="text-xs text-zinc-600 bg-zinc-50 p-3 rounded-xl border border-zinc-200/80 leading-relaxed">
              Apakah Anda yakin ingin menghapus proyek <strong className="text-zinc-900">"{deleteConfirmProject.title}"</strong> dari portofolio DTP Anda?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmProject(null)}
                className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProject(deleteConfirmProject.id);
                  setDeleteConfirmProject(null);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Ya, Hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
