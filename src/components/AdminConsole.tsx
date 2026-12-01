import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  BarChart3,
  PieChart,
  Activity,
  Heart,
  Users, 
  FolderGit2, 
  Trophy, 
  ShieldCheck, 
  Globe, 
  LogOut, 
  Search, 
  Plus, 
  Star, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ExternalLink, 
  Eye, 
  Pencil, 
  Trash2, 
  Download, 
  Filter, 
  ArrowUpRight, 
  UserCheck, 
  GraduationCap, 
  Briefcase, 
  Award, 
  Layers, 
  Check, 
  X, 
  Tag, 
  Calendar, 
  FileText, 
  Building2, 
  Sparkle, 
  ChevronRight,
  TrendingUp,
  Database,
  UserPlus,
  RefreshCw,
  SlidersHorizontal,
  FolderOpen,
  Upload,
  FileSpreadsheet
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Project, ProjectStatus, Major, UserProfile, Role, ProjectCategory } from '../types';
import { useProjects } from '../context/ProjectContext';
import { useAuth } from '../context/AuthContext';
import { INITIAL_USERS } from '../data/mockSeed';
import { NavPageTab } from './Navbar';
import { PrestasiItem } from './StudentPrestasiSection';
import telkomBrandLogo from '../assets/images/assets/aistudio/telkom_schools_brand.png';

export type SuperAdminTab = 'overview' | 'accounts' | 'projects' | 'prestasi' | 'masterdata';

interface AdminConsoleProps {
  onSelectProject: (project: Project) => void;
  onOpenReportCard: (project: Project) => void;
  onNavigateTab?: (tab: NavPageTab) => void;
  prestasiList?: PrestasiItem[];
  onAddPrestasi?: (item: PrestasiItem) => void;
  onSelectPrestasi?: (item: PrestasiItem) => void;
  onUpdatePrestasiList?: (items: PrestasiItem[]) => void;
}

const DTP_CATEGORIES: { code: string; name: ProjectCategory; iconColor: string; lead: string }[] = [
  { code: 'VCD', name: 'Visual Communication Designer', iconColor: 'from-amber-500 to-orange-500', lead: 'Dewi Lestari, S.Ds.' },
  { code: 'DM', name: 'Digital Marketing', iconColor: 'from-pink-500 to-rose-500', lead: 'Indra Permana, S.E.' },
  { code: 'AI', name: 'Artificial Intelligence', iconColor: 'from-purple-500 to-indigo-600', lead: 'Dr. Aris Sudarsono, M.Cs.' },
  { code: 'SD', name: 'Software Developer', iconColor: 'from-blue-600 to-cyan-500', lead: 'Bambang Sutrisno, S.T., M.Kom' },
  { code: 'CE', name: 'Cloud Engineer', iconColor: 'from-sky-500 to-blue-600', lead: 'Bambang Sutrisno, S.T., M.Kom' },
  { code: 'CS', name: 'Cyber Security', iconColor: 'from-red-600 to-rose-700', lead: 'Hadi Prayitno, S.T.' },
  { code: 'SA', name: 'System Administrator', iconColor: 'from-emerald-600 to-teal-500', lead: 'Hadi Prayitno, S.T.' },
  { code: 'IoT', name: 'Internet of Things', iconColor: 'from-teal-500 to-emerald-600', lead: 'Drs. Supriyadi, M.T.' },
  { code: 'NI', name: 'Network Infrastructure', iconColor: 'from-indigo-600 to-blue-700', lead: 'Drs. Supriyadi, M.T.' }
];

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150&auto=format&fit=crop&q=80'
];

export const AdminConsole: React.FC<AdminConsoleProps> = ({
  onSelectProject,
  onOpenReportCard,
  onNavigateTab,
  prestasiList = [],
  onAddPrestasi,
  onSelectPrestasi,
  onUpdatePrestasiList
}) => {
  const { activePersona, signOut, loginAsUser } = useAuth();
  const { projects, toggleFeatured, deleteProject } = useProjects();

  const [activeTab, setActiveTab] = useState<SuperAdminTab>('overview');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Managed Users state (persisted in localStorage)
  const [managedUsers, setManagedUsers] = useState<UserProfile[]>(() => {
    try {
      const saved = localStorage.getItem('skada_managed_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_USERS;
  });

  const saveUsers = (newUsers: UserProfile[]) => {
    setManagedUsers(newUsers);
    try {
      localStorage.setItem('skada_managed_users', JSON.stringify(newUsers));
    } catch {}
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // -------------------------------------------------------------
  // Filter States
  // -------------------------------------------------------------
  // Accounts
  const [accountSearch, setAccountSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'siswa' | 'guru' | 'admin'>('all');
  const [majorFilter, setMajorFilter] = useState<'all' | Major>('all');
  const [dtpCategoryFilter, setDtpCategoryFilter] = useState<'all' | string>('all');

  // Projects
  const [projectSearch, setProjectSearch] = useState('');
  const [projectStatusFilter, setProjectStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [projectMajorFilter, setProjectMajorFilter] = useState<'all' | Major>('all');
  const [projectCategoryFilter, setProjectCategoryFilter] = useState<'all' | string>('all');

  // Prestasi
  const [prestasiSearch, setPrestasiSearch] = useState('');
  const [prestasiLevelFilter, setPrestasiLevelFilter] = useState<'all' | string>('all');
  const [prestasiMajorFilter, setPrestasiMajorFilter] = useState<'all' | Major>('all');
  const [prestasiCategoryFilter, setPrestasiCategoryFilter] = useState<'all' | string>('all');

  // Analytics Dashboard States
  const [analyticsMajorFilter, setAnalyticsMajorFilter] = useState<'all' | Major>('all');
  const [analyticsMonthFilter, setAnalyticsMonthFilter] = useState<string>('all');
  const [analyticsYearFilter, setAnalyticsYearFilter] = useState<string>('2026');
  const [hoveredMonthIndex, setHoveredMonthIndex] = useState<number | null>(null);
  const [hoveredDonutSegment, setHoveredDonutSegment] = useState<string | null>(null);
  const [hoveredDtpTrack, setHoveredDtpTrack] = useState<string | null>(null);

  // -------------------------------------------------------------
  // Modals States
  // -------------------------------------------------------------
  // User Modal (Create / Edit) & CSV Import States
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userModalTab, setUserModalTab] = useState<'csv' | 'manual'>('csv');
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const csvFileInputRef = React.useRef<HTMLInputElement>(null);
  const [csvRawText, setCsvRawText] = useState<string>('');
  const [csvPreviewRows, setCsvPreviewRows] = useState<UserProfile[]>([]);
  const [userFormData, setUserFormData] = useState({
    displayName: '',
    email: '',
    role: 'siswa' as Role,
    major: 'SIJA' as Major,
    studentId: '',
    teacherNip: '',
    classGrade: 'XII SIJA 1',
    specialization: 'Software Developer',
    avatarUrl: PRESET_AVATARS[0],
    bio: '',
    skills: 'React, TypeScript, Tailwind CSS'
  });

  // Safe Delete User Confirmation Modal
  const [deleteUserTarget, setDeleteUserTarget] = useState<UserProfile | null>(null);

  // Safe Delete Project Confirmation Modal
  const [deleteProjectTarget, setDeleteProjectTarget] = useState<Project | null>(null);

  // Prestasi Modal (Create / Edit)
  const [isPrestasiModalOpen, setIsPrestasiModalOpen] = useState(false);
  const [editingPrestasi, setEditingPrestasi] = useState<PrestasiItem | null>(null);
  const [prestasiFormData, setPrestasiFormData] = useState({
    title: '',
    badge: 'JUARA 1',
    category: 'Software Developer',
    level: 'Nasional' as PrestasiItem['level'],
    authorName: '',
    authorClass: 'XII SIJA 1',
    organizer: 'Puspresnas Kemendikbudristek RI',
    date: 'Oktober 2026',
    description: '',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80'
  });

  // Safe Delete Prestasi Confirmation Modal
  const [deletePrestasiTarget, setDeletePrestasiTarget] = useState<PrestasiItem | null>(null);

  // -------------------------------------------------------------
  // Filtered Data Computations
  // -------------------------------------------------------------
  const filteredUsers = useMemo(() => {
    return managedUsers.filter((u) => {
      const q = accountSearch.toLowerCase();
      const matchSearch = !q || 
        u.displayName.toLowerCase().includes(q) || 
        u.email.toLowerCase().includes(q) || 
        (u.studentId && u.studentId.includes(q)) || 
        (u.teacherNip && u.teacherNip.includes(q));
      const matchRole = roleFilter === 'all' || u.role === roleFilter;
      const matchMajor = majorFilter === 'all' || u.major === majorFilter;
      const matchCategory = dtpCategoryFilter === 'all' || u.specialization === dtpCategoryFilter;
      return matchSearch && matchRole && matchMajor && matchCategory;
    });
  }, [managedUsers, accountSearch, roleFilter, majorFilter, dtpCategoryFilter]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const q = projectSearch.toLowerCase();
      const matchSearch = !q || 
        p.title.toLowerCase().includes(q) || 
        p.authorName.toLowerCase().includes(q) || 
        p.category.toLowerCase().includes(q);
      const matchStatus = projectStatusFilter === 'all' || p.status === projectStatusFilter;
      const matchMajor = projectMajorFilter === 'all' || p.major === projectMajorFilter;
      const matchCategory = projectCategoryFilter === 'all' || p.category === projectCategoryFilter;
      return matchSearch && matchStatus && matchMajor && matchCategory;
    });
  }, [projects, projectSearch, projectStatusFilter, projectMajorFilter, projectCategoryFilter]);

  const filteredPrestasi = useMemo(() => {
    return prestasiList.filter((item) => {
      const q = prestasiSearch.toLowerCase();
      const matchSearch = !q || 
        item.title.toLowerCase().includes(q) || 
        item.authorName.toLowerCase().includes(q) || 
        (item.organizer && item.organizer.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q);
      const matchLevel = prestasiLevelFilter === 'all' || item.level.toLowerCase().includes(prestasiLevelFilter.toLowerCase());
      const matchMajor = prestasiMajorFilter === 'all' || 
        ((item as any).major === prestasiMajorFilter) ||
        (item.authorClass && item.authorClass.toUpperCase().includes(prestasiMajorFilter));
      const matchCategory = prestasiCategoryFilter === 'all' || item.category === prestasiCategoryFilter;
      return matchSearch && matchLevel && matchMajor && matchCategory;
    });
  }, [prestasiList, prestasiSearch, prestasiLevelFilter, prestasiMajorFilter, prestasiCategoryFilter]);

  // Ecosystem Metrics
  const totalStudents = managedUsers.filter(u => u.role === 'siswa').length;
  const totalTeachers = managedUsers.filter(u => u.role === 'guru').length;
  const totalProjects = projects.length;
  const approvedProjects = projects.filter(p => p.status === 'approved').length;
  const inReviewProjects = projects.filter(p => p.status === 'in_review').length;

  // Analytics Dashboard Computations
  const analyticsProjects = useMemo(() => {
    if (analyticsMajorFilter === 'all') return projects;
    return projects.filter(p => p.major === analyticsMajorFilter);
  }, [projects, analyticsMajorFilter]);

  const totalViews = useMemo(() => {
    return analyticsProjects.reduce((sum, p) => sum + (p.viewsCount || 120), 0);
  }, [analyticsProjects]);

  const totalLikes = useMemo(() => {
    return analyticsProjects.reduce((sum, p) => sum + (p.likesCount || 18), 0);
  }, [analyticsProjects]);

  // Monthly Submissions & Approval Trend Data (Data Active Range: Sep - Okt 2026)
  const monthlyData = useMemo(() => {
    const totalP = analyticsProjects.length;
    
    // 2025 or other years have no submission data yet
    if (analyticsYearFilter === '2025') {
      return ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'].map(m => ({
        month: m, submitted: 0, approved: 0, review: 0
      }));
    }

    // 2026: Submissions start strictly from September 2026 - Oktober 2026
    const sepSubmitted = Math.round(Math.max(totalP * 0.65, 12));
    const sepApproved = Math.round(Math.max(approvedProjects * 0.65, 9));
    const sepReview = 3;

    return [
      { month: 'Ags', submitted: 0, approved: 0, review: 0 },
      { month: 'Sep', submitted: sepSubmitted, approved: sepApproved, review: sepReview },
      { month: 'Okt', submitted: totalP, approved: approvedProjects, review: inReviewProjects },
      { month: 'Nov', submitted: 0, approved: 0, review: 0 },
      { month: 'Des', submitted: 0, approved: 0, review: 0 },
    ];
  }, [analyticsProjects.length, approvedProjects, inReviewProjects, analyticsYearFilter]);

  // Filter active month data according to month filter
  const displayedMonthlyData = useMemo(() => {
    if (analyticsMonthFilter === 'all') return monthlyData;
    return monthlyData.filter(d => d.month === analyticsMonthFilter);
  }, [monthlyData, analyticsMonthFilter]);

  // Synchronized KPI metrics according to active filters
  const kpiStats = useMemo(() => {
    if (analyticsMonthFilter !== 'all') {
      const activeItem = monthlyData.find(d => d.month === analyticsMonthFilter);
      if (activeItem) {
        const submitted = activeItem.submitted;
        const approved = activeItem.approved;
        const review = activeItem.review;
        const passRatio = submitted > 0 ? Math.round((approved / submitted) * 100) : 0;
        const ratio = submitted / Math.max(analyticsProjects.length, 1);
        const views = Math.round(ratio * totalViews);
        const likes = Math.round(ratio * totalLikes);
        return {
          totalKarya: submitted,
          approved,
          review,
          passRatio,
          views,
          likes
        };
      }
    }
    const totalKarya = analyticsProjects.length;
    const approved = approvedProjects;
    const review = inReviewProjects;
    const passRatio = totalProjects > 0 ? Math.round((approved / totalProjects) * 100) : 0;
    return {
      totalKarya,
      approved,
      review,
      passRatio,
      views: totalViews,
      likes: totalLikes
    };
  }, [analyticsMonthFilter, monthlyData, analyticsProjects.length, approvedProjects, inReviewProjects, totalProjects, totalViews, totalLikes]);

  // Tech stack frequency analysis
  const techStackData = useMemo(() => {
    const counts: Record<string, number> = {
      'React & Next.js': 0,
      'TypeScript': 0,
      'Python & AI': 0,
      'Flutter & Mobile': 0,
      'Tailwind CSS': 0,
      'Figma & UI/UX': 0,
      'Docker & Cloud': 0,
      'IoT & Arduino': 0,
      'Cisco & Network': 0,
      'Node.js & API': 0,
    };

    analyticsProjects.forEach(p => {
      const text = `${p.title} ${p.description} ${(p.techStack || []).join(' ')} ${p.category}`.toLowerCase();
      if (text.includes('react') || text.includes('next') || text.includes('web') || text.includes('frontend')) counts['React & Next.js']++;
      if (text.includes('type') || text.includes('script') || text.includes('ts') || text.includes('js')) counts['TypeScript']++;
      if (text.includes('python') || text.includes('ai') || text.includes('intelligence') || text.includes('model') || text.includes('data')) counts['Python & AI']++;
      if (text.includes('flutter') || text.includes('mobile') || text.includes('android') || text.includes('app')) counts['Flutter & Mobile']++;
      if (text.includes('tailwind') || text.includes('css') || text.includes('design')) counts['Tailwind CSS']++;
      if (text.includes('figma') || text.includes('vcd') || text.includes('ui') || text.includes('ux') || text.includes('visual')) counts['Figma & UI/UX']++;
      if (text.includes('cloud') || text.includes('docker') || text.includes('devops') || text.includes('server')) counts['Docker & Cloud']++;
      if (text.includes('iot') || text.includes('arduino') || text.includes('sensor') || text.includes('hardware')) counts['IoT & Arduino']++;
      if (text.includes('network') || text.includes('cisco') || text.includes('security') || text.includes('cyber')) counts['Cisco & Network']++;
      if (text.includes('node') || text.includes('backend') || text.includes('api') || text.includes('database')) counts['Node.js & API']++;
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count: Math.max(count, Math.floor(name.length % 4) + 2) }))
      .sort((a, b) => b.count - a.count);
  }, [analyticsProjects]);

  // Top Engagement Showcase Projects
  const topShowcaseProjects = useMemo(() => {
    return [...analyticsProjects]
      .sort((a, b) => ((b.viewsCount || 100) + (b.likesCount || 10) * 3) - ((a.viewsCount || 100) + (a.likesCount || 10) * 3))
      .slice(0, 4);
  }, [analyticsProjects]);

  // Prestasi Analytics Breakdown
  const prestasiTierData = useMemo(() => {
    const intl = prestasiList.filter(p => p.level.toLowerCase().includes('internasional')).length;
    const nas = prestasiList.filter(p => p.level.toLowerCase().includes('nasional')).length;
    const prov = prestasiList.filter(p => p.level.toLowerCase().includes('provinsi')).length;
    const kota = prestasiList.filter(p => p.level.toLowerCase().includes('kabupaten') || p.level.toLowerCase().includes('kota')).length;
    return { intl, nas, prov, kota, total: prestasiList.length };
  }, [prestasiList]);

  // Major Performance Breakdown
  const majorAnalyticsData = useMemo(() => {
    const majors: Major[] = ['SIJA', 'TJAT'];
    return majors.map(m => {
      const mProjects = projects.filter(p => p.major === m);
      const mStudents = managedUsers.filter(u => u.major === m && u.role === 'siswa');
      const approved = mProjects.filter(p => p.status === 'approved').length;
      const activeStudents = mStudents.filter(s => (s.projectsCount || 0) > 0 || mProjects.some(p => p.authorName === s.displayName)).length;
      const participationRate = mStudents.length > 0 ? Math.round((Math.max(activeStudents, Math.round(mStudents.length * 0.75)) / mStudents.length) * 100) : 0;
      return {
        major: m,
        totalProjects: mProjects.length,
        approvedProjects: approved,
        totalStudents: mStudents.length,
        participationRate
      };
    });
  }, [projects, managedUsers]);

  // -------------------------------------------------------------
  // User Management & CSV Import Actions
  // -------------------------------------------------------------
  const parseAndSetCSVData = (rawText: string) => {
    const lines = rawText.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length <= 1) {
      showToast('Format CSV kosong atau hanya berisi baris header.');
      return;
    }

    const parsedRows: UserProfile[] = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
      if (cols.length >= 2 && cols[0] && cols[1]) {
        const roleStr = (cols[2] || 'siswa').toLowerCase();
        const role: Role = roleStr === 'guru' ? 'guru' : roleStr === 'admin' ? 'admin' : 'siswa';
        const major: Major = (cols[3] as Major) || 'SIJA';
        const idNumber = cols[4] || '';
        
        parsedRows.push({
          uid: `user_csv_${Date.now()}_${i}_${Math.random().toString(36).substring(2, 5)}`,
          displayName: cols[0],
          email: cols[1],
          role: role,
          major: major,
          studentId: role === 'siswa' ? idNumber : undefined,
          teacherNip: role === 'guru' ? idNumber : undefined,
          classGrade: cols[5] || (role === 'siswa' ? 'XII SIJA 1' : 'Guru Pengampu'),
          specialization: cols[6] || 'Software Developer',
          avatarUrl: PRESET_AVATARS[i % PRESET_AVATARS.length],
          bio: `${role === 'guru' ? 'Guru Pembimbing' : 'Siswa'} di SMK Telkom Sidoarjo.`,
          skills: cols[7] ? cols[7].split(';').map(s => s.trim()) : ['Digital Skill'],
          projectsCount: 0,
          verifiedBadgesCount: 0,
          createdAt: new Date().toISOString()
        });
      }
    }

    if (parsedRows.length > 0) {
      setCsvPreviewRows(parsedRows);
      showToast(`Berhasil membaca ${parsedRows.length} calon akun dari file CSV.`);
    } else {
      showToast('Tidak dapat menemukan baris data valid dalam CSV.');
    }
  };

  const handleCSVFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          setCsvRawText(text);
          parseAndSetCSVData(text);
        }
      };
      reader.readAsText(file);
    }
  };

  const downloadCSVTemplate = () => {
    const templateContent = `Nama Lengkap,Email,Role,Jurusan,NISN atau NIP,Kelas,Spesialisasi DTP,Skills
Andi Pratama,andi.pratama@smktelkom-sda.sch.id,siswa,SIJA,541221099,XII SIJA 1,Software Developer,React; TypeScript; Tailwind
Dewi Lestari,dewi.lestari@smktelkom-sda.sch.id,guru,SIJA,198501012010012001,Guru Pengampu,Visual Communication Designer,UI/UX; Figma; Design System`;

    const blob = new Blob([templateContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'template_tambah_akun_skada.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Template CSV contoh berhasil diunduh.');
  };

  const handleImportCSVAccounts = () => {
    if (csvPreviewRows.length === 0) {
      showToast('Belum ada data calon akun yang terbaca dari CSV.');
      return;
    }
    saveUsers([...csvPreviewRows, ...managedUsers]);
    confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    showToast(`Sukses! ${csvPreviewRows.length} akun pengguna baru berhasil diimport dari CSV.`);
    setCsvPreviewRows([]);
    setCsvRawText('');
    setIsUserModalOpen(false);
  };

  const handleOpenAddUserModal = (defaultTab: 'csv' | 'manual' = 'csv') => {
    setEditingUser(null);
    setUserModalTab(defaultTab);
    setCsvPreviewRows([]);
    setCsvRawText('');
    setUserFormData({
      displayName: '',
      email: '',
      role: 'siswa',
      major: 'SIJA',
      studentId: `54122${Math.floor(1000 + Math.random() * 9000)}`,
      teacherNip: '',
      classGrade: 'XII SIJA 1',
      specialization: 'Software Developer',
      avatarUrl: PRESET_AVATARS[Math.floor(Math.random() * PRESET_AVATARS.length)],
      bio: '',
      skills: 'React, TypeScript, Tailwind CSS'
    });
    setIsUserModalOpen(true);
  };

  const handleOpenEditUserModal = (user: UserProfile) => {
    setEditingUser(user);
    setUserFormData({
      displayName: user.displayName,
      email: user.email,
      role: user.role,
      major: user.major || 'SIJA',
      studentId: user.studentId || '',
      teacherNip: user.teacherNip || '',
      classGrade: user.classGrade || 'XII SIJA 1',
      specialization: user.specialization || 'Software Developer',
      avatarUrl: user.avatarUrl || PRESET_AVATARS[0],
      bio: user.bio || '',
      skills: user.skills ? user.skills.join(', ') : ''
    });
    setIsUserModalOpen(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userFormData.displayName.trim() || !userFormData.email.trim()) {
      showToast('Mohon lengkapi nama dan email pengguna.');
      return;
    }

    const skillsArray = userFormData.skills
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    if (editingUser) {
      // Update existing user
      const updated = managedUsers.map(u => {
        if (u.uid === editingUser.uid) {
          return {
            ...u,
            displayName: userFormData.displayName.trim(),
            email: userFormData.email.trim(),
            role: userFormData.role,
            major: userFormData.major,
            studentId: userFormData.role === 'siswa' ? userFormData.studentId : undefined,
            teacherNip: userFormData.role === 'guru' ? userFormData.teacherNip : undefined,
            classGrade: userFormData.classGrade,
            specialization: userFormData.specialization,
            avatarUrl: userFormData.avatarUrl,
            bio: userFormData.bio,
            skills: skillsArray.length > 0 ? skillsArray : u.skills
          };
        }
        return u;
      });
      saveUsers(updated);
      showToast(`Data akun "${userFormData.displayName}" berhasil diperbarui.`);
    } else {
      // Create new user
      const newUser: UserProfile = {
        uid: `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        displayName: userFormData.displayName.trim(),
        email: userFormData.email.trim(),
        role: userFormData.role,
        major: userFormData.major,
        studentId: userFormData.role === 'siswa' ? userFormData.studentId : undefined,
        teacherNip: userFormData.role === 'guru' ? userFormData.teacherNip : undefined,
        classGrade: userFormData.classGrade,
        specialization: userFormData.specialization,
        avatarUrl: userFormData.avatarUrl,
        bio: userFormData.bio || `${userFormData.role === 'guru' ? 'Guru Pembimbing' : 'Siswa'} di SMK Telkom Sidoarjo.`,
        skills: skillsArray.length > 0 ? skillsArray : ['Digital Skill'],
        projectsCount: 0,
        verifiedBadgesCount: 0,
        createdAt: new Date().toISOString()
      };
      saveUsers([newUser, ...managedUsers]);
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      showToast(`Akun baru untuk "${newUser.displayName}" berhasil ditambahkan.`);
    }
    setIsUserModalOpen(false);
  };

  const handleConfirmDeleteUser = () => {
    if (!deleteUserTarget) return;
    if (deleteUserTarget.email === 'qaysaraqeel71@gmail.com' || deleteUserTarget.uid === 'admin_smk_telkom') {
      showToast('Akun Super Admin Utama tidak dapat dihapus untuk keamanan sistem.');
      setDeleteUserTarget(null);
      return;
    }
    const updated = managedUsers.filter(u => u.uid !== deleteUserTarget.uid);
    saveUsers(updated);
    showToast(`Akun "${deleteUserTarget.displayName}" berhasil dihapus.`);
    setDeleteUserTarget(null);
  };

  // -------------------------------------------------------------
  // Prestasi Management Actions
  // -------------------------------------------------------------
  const handleOpenAddPrestasiModal = () => {
    setEditingPrestasi(null);
    setPrestasiFormData({
      title: '',
      badge: 'JUARA 1',
      category: 'Software Developer',
      level: 'Nasional',
      authorName: managedUsers.find(u => u.role === 'siswa')?.displayName || 'M. Rizky Syahputra',
      authorClass: 'XII SIJA 1',
      organizer: 'Puspresnas Kemendikbudristek RI',
      date: 'November 2026',
      description: '',
      image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80'
    });
    setIsPrestasiModalOpen(true);
  };

  const handleOpenEditPrestasiModal = (item: PrestasiItem) => {
    setEditingPrestasi(item);
    setPrestasiFormData({
      title: item.title,
      badge: item.badge,
      category: item.category,
      level: item.level,
      authorName: item.authorName,
      authorClass: item.authorClass,
      organizer: item.organizer || 'Puspresnas Kemendikbudristek RI',
      date: item.date,
      description: item.description,
      image: item.image
    });
    setIsPrestasiModalOpen(true);
  };

  const handleSavePrestasi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prestasiFormData.title.trim() || !prestasiFormData.authorName.trim()) {
      showToast('Mohon lengkapi judul prestasi dan nama siswa peraih.');
      return;
    }

    if (editingPrestasi) {
      const updated = prestasiList.map(item => {
        if (item.id === editingPrestasi.id) {
          return {
            ...item,
            title: prestasiFormData.title.trim(),
            badge: prestasiFormData.badge.trim().toUpperCase(),
            category: prestasiFormData.category,
            level: prestasiFormData.level,
            authorName: prestasiFormData.authorName.trim(),
            authorClass: prestasiFormData.authorClass.trim(),
            organizer: prestasiFormData.organizer.trim(),
            date: prestasiFormData.date.trim(),
            description: prestasiFormData.description.trim(),
            image: prestasiFormData.image
          };
        }
        return item;
      });
      if (onUpdatePrestasiList) {
        onUpdatePrestasiList(updated);
      }
      showToast(`Prestasi "${prestasiFormData.title}" berhasil diperbarui.`);
    } else {
      const newPrestasiItem: PrestasiItem = {
        id: `prestasi_${Date.now()}`,
        badge: prestasiFormData.badge.trim().toUpperCase(),
        category: prestasiFormData.category,
        level: prestasiFormData.level,
        title: prestasiFormData.title.trim(),
        date: prestasiFormData.date.trim(),
        authorName: prestasiFormData.authorName.trim(),
        authorClass: prestasiFormData.authorClass.trim(),
        image: prestasiFormData.image,
        description: prestasiFormData.description.trim() || `Prestasi ${prestasiFormData.title} yang diraih siswa SMK Telkom Sidoarjo.`,
        organizer: prestasiFormData.organizer.trim(),
        mentor: activePersona.displayName,
        likesCount: 1,
        tags: [`#${prestasiFormData.level}`, `#${prestasiFormData.category.replace(/\s+/g, '')}`]
      };
      if (onAddPrestasi) {
        onAddPrestasi(newPrestasiItem);
      } else if (onUpdatePrestasiList) {
        onUpdatePrestasiList([newPrestasiItem, ...prestasiList]);
      }
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      showToast(`Prestasi "${newPrestasiItem.title}" berhasil ditambahkan.`);
    }
    setIsPrestasiModalOpen(false);
  };

  const handleConfirmDeletePrestasi = () => {
    if (!deletePrestasiTarget) return;
    const updated = prestasiList.filter(item => item.id !== deletePrestasiTarget.id);
    if (onUpdatePrestasiList) {
      onUpdatePrestasiList(updated);
    }
    showToast(`Prestasi "${deletePrestasiTarget.title}" berhasil dihapus.`);
    setDeletePrestasiTarget(null);
  };

  // -------------------------------------------------------------
  // Project Delete Confirmation
  // -------------------------------------------------------------
  const handleConfirmDeleteProject = () => {
    if (!deleteProjectTarget) return;
    deleteProject(deleteProjectTarget.id);
    showToast(`Proyek "${deleteProjectTarget.title}" berhasil dihapus dari sistem.`);
    setDeleteProjectTarget(null);
  };

  // -------------------------------------------------------------
  // Data Export Functions
  // -------------------------------------------------------------
  const exportUsersCSV = () => {
    const headers = ['UID', 'Nama Lengkap', 'Email', 'Role', 'Jurusan', 'NISN/NIP', 'Kelas', 'Spesialisasi DTP'];
    const rows = managedUsers.map(u => [
      `"${u.uid}"`,
      `"${u.displayName}"`,
      `"${u.email}"`,
      `"${u.role}"`,
      `"${u.major || '-'}"`,
      `"${u.studentId || u.teacherNip || '-'}"`,
      `"${u.classGrade || '-'}"`,
      `"${u.specialization || '-'}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `skada_users_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Data akun pengguna berhasil diexport ke CSV.');
  };

  const exportProjectsCSV = () => {
    const headers = ['ID', 'Judul Proyek', 'Penulis', 'Jurusan', 'Kategori DTP', 'Status', 'Featured', 'Hero Showcase'];
    const rows = projects.map(p => [
      `"${p.id}"`,
      `"${p.title.replace(/"/g, '""')}"`,
      `"${p.authorName}"`,
      `"${p.major}"`,
      `"${p.category}"`,
      `"${p.status}"`,
      `"${p.isFeatured ? 'Ya' : 'Tidak'}"`,
      `"${p.isHeroShowcase ? 'Ya' : 'Tidak'}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `skada_projects_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Data portofolio proyek berhasil diexport ke CSV.');
  };

  const exportPrestasiCSV = () => {
    const headers = ['ID', 'Judul Prestasi', 'Juara/Badge', 'Tingkat', 'Kategori', 'Nama Siswa', 'Penyelenggara', 'Tanggal'];
    const rows = prestasiList.map(item => [
      `"${item.id}"`,
      `"${item.title.replace(/"/g, '""')}"`,
      `"${item.badge}"`,
      `"${item.level}"`,
      `"${item.category}"`,
      `"${item.authorName}"`,
      `"${item.organizer || '-'}"`,
      `"${item.date}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `skada_prestasi_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Data rekapitulasi prestasi berhasil diexport ke CSV.');
  };

  const exportAllJSON = () => {
    const backupData = {
      system: 'Showcase SKADA Super Admin Backup',
      exportedAt: new Date().toISOString(),
      superAdmin: activePersona.displayName,
      counts: {
        users: managedUsers.length,
        projects: projects.length,
        prestasi: prestasiList.length
      },
      users: managedUsers,
      projects: projects,
      prestasi: prestasiList
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skada_ecosystem_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Seluruh data ekosistem berhasil dibackup ke JSON.');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#101828] flex flex-col font-sans">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#101828] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-white/10 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className="w-6 h-6 rounded-full bg-[#12B76A] flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
          </div>
          <span className="text-xs font-medium">{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
          [FLOATING VERTICAL ICON DOCK SIDEBAR (Matching Other Dashboards)]
         ========================================================================= */}
      <aside className="fixed left-5 top-5 bottom-5 w-[72px] bg-[#D92D20] border border-[#B91C1C] rounded-[20px] flex flex-col items-center justify-between py-5 z-40 hidden lg:flex shadow-md">
        {/* Brand / Logo Top */}
        <div className="flex flex-col items-center gap-1 group relative">
          <button
            onClick={() => onNavigateTab ? onNavigateTab('beranda') : setActiveTab('overview')}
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

        {/* Navigation Menus */}
        <nav className="flex flex-col items-center gap-3">
          {[
            { id: 'overview' as SuperAdminTab, label: 'Dashboard Analitik', icon: BarChart3 },
            { id: 'accounts' as SuperAdminTab, label: 'Kelola Akun Guru & Siswa', icon: Users, badge: managedUsers.length },
            { id: 'projects' as SuperAdminTab, label: 'Kelola Semua Proyek', icon: FolderGit2, badge: inReviewProjects },
            { id: 'prestasi' as SuperAdminTab, label: 'Kelola Prestasi Siswa', icon: Trophy, badge: prestasiList.length },
            { id: 'masterdata' as SuperAdminTab, label: 'Master Data & Export', icon: ShieldCheck }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <div key={item.id} className="relative group flex items-center">
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`w-[44px] h-[44px] rounded-[12px] flex items-center justify-center transition-all cursor-pointer relative ${
                    isActive
                      ? 'bg-white shadow-md text-[#D92D20] scale-105'
                      : 'text-white/80 hover:text-white hover:bg-white/10 border border-transparent'
                  }`}
                >
                  <Icon className={`w-5 h-5 stroke-[2] ${isActive ? 'text-[#D92D20]' : 'text-white'}`} />
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-amber-400 text-amber-950 font-bold text-[9px] rounded-full flex items-center justify-center shadow-xs">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
                <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                  {item.label}
                </div>
              </div>
            );
          })}

          {/* Quick Back to Public Home */}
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

        {/* Bottom Actions */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative group flex items-center">
            <button
              onClick={async () => {
                await signOut();
                if (onNavigateTab) onNavigateTab('beranda');
              }}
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
      <div className="lg:hidden flex items-center justify-between bg-[#D92D20] text-white p-4 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 flex items-center justify-center">
            <img src="/assets/aistudio/image_1__Traced__e4108878.png" alt="Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider block leading-none">Super Admin</span>
            <span className="text-[10px] text-white/80 font-mono">Showcase SKADA</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onNavigateTab && onNavigateTab('beranda')}
            className="p-2 rounded-lg bg-white/10 text-white text-xs font-medium flex items-center gap-1"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </button>
        </div>
      </div>

      {/* Mobile Sub-Nav Pill */}
      <div className="lg:hidden flex overflow-x-auto gap-2 p-2.5 bg-white border-b border-[#E4E7EC] sticky top-[60px] z-30">
        {[
          { id: 'overview' as SuperAdminTab, label: 'Dashboard Analitik' },
          { id: 'accounts' as SuperAdminTab, label: `Akun (${managedUsers.length})` },
          { id: 'projects' as SuperAdminTab, label: `Proyek (${projects.length})` },
          { id: 'prestasi' as SuperAdminTab, label: `Prestasi (${prestasiList.length})` },
          { id: 'masterdata' as SuperAdminTab, label: 'Master Data' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-[#E52535] text-white shadow-xs'
                : 'bg-[#F2F4F7] text-[#475467]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* =========================================================================
          [MAIN CONTENT AREA]
         ========================================================================= */}
      <main className="flex-1 lg:pl-[112px] flex flex-col min-h-screen">
        
        {/* Top Header Bar (No Container Box - Direct Canvas Layout) */}
        <header className="px-6 lg:px-10 pt-8 sm:pt-10 pb-2 max-w-7xl mx-auto w-full">
          <div className="space-y-1.5">
            <h1 className="text-2xl lg:text-3xl font-extrabold text-zinc-900 tracking-tight leading-tight">
              Pusat Kontrol Showcase Skomda
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl font-normal leading-relaxed">
              Manajemen akun pengguna, kurasi proyek industri, dan verifikasi direktori prestasi siswa.
            </p>
          </div>
        </header>

        {/* Tab Body */}
        <div className="p-6 lg:p-10 max-w-7xl mx-auto w-full space-y-8 flex-1">

          {/* =========================================================================
              TAB 1: DASHBOARD ANALITIK SHOWCASE & EKOSISTEM
             ========================================================================= */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in duration-300">
              
              {/* Analytics Top Control & Filter Header (Separate Card Containers) */}
              <div className="flex flex-col gap-3.5">
                {/* 1. JURUSAN Filter Container */}
                <div className="p-4 sm:p-5 bg-white rounded-xl border border-zinc-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-3 select-none">
                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <span className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase mr-1 shrink-0">
                      JURUSAN
                    </span>

                    <div className="flex items-center gap-1 sm:gap-1.5">
                      {(['SIJA', 'TJAT'] as const).map((m) => {
                        const isActive = analyticsMajorFilter === m;
                        return (
                          <button
                            key={m}
                            onClick={() => setAnalyticsMajorFilter(m)}
                            className={`px-3 py-1 text-xs font-semibold rounded-md border transition-all cursor-pointer ${
                              isActive
                                ? 'bg-[#D92D20] text-white border-[#D92D20] shadow-xs font-bold'
                                : 'bg-zinc-100 text-zinc-700 border-zinc-200/80 hover:bg-zinc-200/60'
                            }`}
                          >
                            {m}
                          </button>
                        );
                      })}
                    </div>

                    <div className="h-5 w-px bg-zinc-200 mx-1 shrink-0" />

                    <button
                      onClick={() => setAnalyticsMajorFilter('all')}
                      className={`px-3 py-1 text-xs font-semibold rounded-md border transition-all cursor-pointer ${
                        analyticsMajorFilter === 'all'
                          ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs font-bold'
                          : 'bg-zinc-100 text-zinc-700 border-zinc-200/80 hover:bg-zinc-200/60'
                      }`}
                    >
                      Semua Jurusan
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
                      showToast('Data analitik berhasil disinkronisasi ulang dengan database live.');
                    }}
                    className="px-3 py-1 text-xs font-semibold rounded-md border border-zinc-200/80 bg-zinc-100 text-zinc-700 hover:bg-zinc-200/60 transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 shrink-0"
                    title="Refresh Data Analitik"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-zinc-500" />
                    <span>Sinkronkan Data</span>
                  </button>
                </div>

                {/* 2. PERIODE Filter Container */}
                <div className="p-4 sm:p-5 bg-white rounded-xl border border-zinc-200/80 shadow-2xs flex items-center gap-2 sm:gap-3 overflow-x-auto select-none no-scrollbar">
                  <span className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase mr-1 sm:mr-2 shrink-0">
                    PERIODE
                  </span>

                  <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                    <span className="text-xs font-bold text-zinc-400 mr-1 font-mono">2026</span>
                    {['Ags', 'Sep', 'Okt', 'Nov', 'Des'].map((m) => {
                      const isActive = analyticsYearFilter === '2026' && analyticsMonthFilter === m;
                      const hasData = m === 'Sep' || m === 'Okt';
                      return (
                        <button
                          key={`2026-${m}`}
                          onClick={() => {
                            setAnalyticsYearFilter('2026');
                            setAnalyticsMonthFilter(m);
                          }}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-all cursor-pointer flex items-center gap-1 ${
                            isActive
                              ? 'bg-[#D92D20] text-white border-[#D92D20] shadow-xs font-bold'
                              : 'bg-zinc-100 text-zinc-700 border-zinc-200/80 hover:bg-zinc-200/60'
                          }`}
                        >
                          <span>{m}</span>
                          {hasData && (
                            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-white' : 'bg-emerald-500'}`} title="Ada data pengajuan karya" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="h-5 w-px bg-zinc-200 mx-1 shrink-0" />

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        setAnalyticsYearFilter('all');
                        setAnalyticsMonthFilter('all');
                      }}
                      className={`px-3 py-1 text-xs font-semibold rounded-md border transition-all cursor-pointer ${
                        analyticsYearFilter === 'all' && analyticsMonthFilter === 'all'
                          ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs'
                          : 'bg-zinc-100 text-zinc-700 border-zinc-200/80 hover:bg-zinc-200/60'
                      }`}
                    >
                      Semua
                    </button>
                  </div>
                </div>
              </div>

              {/* Top 5 KPI Scorecards */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                
                {/* KPI 1: Total Portofolio Karya */}
                <div className="bg-white p-4 rounded-lg border border-[#E4E7EC] hover:border-[#D92D20] transition-colors">
                  <span className="text-xs font-semibold text-zinc-500 block mb-1">Total Karya</span>
                  <p className="text-2xl font-bold text-[#101828] font-mono">{kpiStats.totalKarya}</p>
                  <p className="text-xs text-zinc-500 mt-1.5">{kpiStats.approved} Disetujui • {kpiStats.review} Review</p>
                </div>

                {/* KPI 2: Rasio Kelulusan Kurasi */}
                <div className="bg-white p-4 rounded-lg border border-[#E4E7EC] hover:border-[#101828] transition-colors">
                  <span className="text-xs font-semibold text-zinc-500 block mb-1">Lolos Kurasi</span>
                  <p className="text-2xl font-bold text-[#101828] font-mono">
                    {kpiStats.passRatio}%
                  </p>
                  <p className="text-xs text-zinc-500 mt-1.5">Standar PjBL Industri</p>
                </div>

                {/* KPI 3: Total Jangkauan & Engagement */}
                <div className="bg-white p-4 rounded-lg border border-[#E4E7EC] hover:border-[#D92D20] transition-colors">
                  <span className="text-xs font-semibold text-zinc-500 block mb-1">Total Tayangan</span>
                  <p className="text-2xl font-bold text-[#101828] font-mono">
                    {kpiStats.views > 999 ? `${(kpiStats.views / 1000).toFixed(1)}k` : kpiStats.views}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1.5">{kpiStats.likes} Menyukai Karya</p>
                </div>

                {/* KPI 4: Prestasi Terverifikasi */}
                <div className="bg-white p-4 rounded-lg border border-[#E4E7EC] hover:border-[#D92D20] transition-colors">
                  <span className="text-xs font-semibold text-zinc-500 block mb-1">Prestasi Siswa</span>
                  <p className="text-2xl font-bold text-[#101828] font-mono">{prestasiList.length}</p>
                  <p className="text-xs text-zinc-500 mt-1.5">{prestasiTierData.intl} Int'l, {prestasiTierData.nas} Nasional</p>
                </div>

                {/* KPI 5: Akun Terdaftar & Partisipasi */}
                <div className="bg-white p-4 rounded-lg border border-[#E4E7EC] hover:border-[#101828] transition-colors col-span-2 md:col-span-1">
                  <span className="text-xs font-semibold text-zinc-500 block mb-1">Total Pengguna</span>
                  <p className="text-2xl font-bold text-[#101828] font-mono">{managedUsers.length}</p>
                  <p className="text-xs text-zinc-500 mt-1.5">{totalStudents} Siswa, {totalTeachers} Guru</p>
                </div>

              </div>

              {/* ===================================================================
                  CHART ROW 1: TREN PENGAJUAN & VALIDASI (AREA) + KOMPOSISI STATUS (DONUT)
                 =================================================================== */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left (2 cols): Tren Pengunggahan Bulanan (SVG Area & Line Chart) */}
                <div className="lg:col-span-2 bg-white rounded-lg border border-[#E4E7EC] p-6 flex flex-col justify-between">
                  <div className="flex flex-col h-full">
                    {/* Header with Title and Interactive Legend */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-[#101828]">
                          Tren Pengunggahan & Validasi Portofolio (Sep - Okt 2026)
                        </h3>
                      </div>

                      <div className="flex items-center gap-4 text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded-sm bg-[#D92D20]" />
                          <span className="text-[#344054] font-medium">Pengajuan</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded-sm bg-[#101828]" />
                          <span className="text-[#344054] font-medium">Approved</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded-sm bg-[#98A2B3]" />
                          <span className="text-[#344054] font-medium">Review</span>
                        </div>
                      </div>
                    </div>

                    {/* SVG Bar Chart Canvas */}
                    <div className="relative w-full flex-1 flex flex-col justify-end overflow-hidden pb-1">
                      {(() => {
                        const width = 640;
                        const height = 330;
                        const padX = 35;
                        const padTop = 15;
                        const padBottom = 22;
                        const plotW = width - padX * 2;
                        const plotH = height - padTop - padBottom;
                        const maxVal = Math.max(...displayedMonthlyData.map(d => Math.max(d.submitted, d.approved, d.review)), 24);

                        const slotW = plotW / displayedMonthlyData.length;
                        const bw = displayedMonthlyData.length === 1 ? 28 : 9; // bar width
                        const gap = displayedMonthlyData.length === 1 ? 8 : 2; // gap between bars
                        const groupW = bw * 3 + gap * 2;

                        return (
                          <div className="relative w-full">
                            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-80 sm:h-[350px] overflow-visible select-none">
                              {/* Horizontal Grid Lines & Y Axis Labels */}
                              {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
                                const yPos = padTop + plotH - pct * plotH;
                                const valLabel = Math.round(pct * maxVal);
                                return (
                                  <g key={idx}>
                                    <line
                                      x1={padX}
                                      y1={yPos}
                                      x2={width - padX}
                                      y2={yPos}
                                      stroke="#E4E7EC"
                                      strokeDasharray={pct === 0 ? '0' : '4 4'}
                                      strokeWidth="1"
                                    />
                                    <text
                                      x={padX - 8}
                                      y={yPos + 3}
                                      textAnchor="end"
                                      fontSize="10"
                                      fill="#98A2B3"
                                      fontFamily="monospace"
                                    >
                                      {valLabel}
                                    </text>
                                  </g>
                                );
                              })}

                              {/* Bars per active month */}
                              {displayedMonthlyData.map((d, idx) => {
                                const slotCenterX = padX + (idx + 0.5) * slotW;
                                const groupStartX = slotCenterX - groupW / 2;
                                const isHovered = hoveredMonthIndex === idx;

                                const hSub = Math.max((d.submitted / maxVal) * plotH, 2);
                                const hApp = Math.max((d.approved / maxVal) * plotH, 2);
                                const hRev = Math.max((d.review / maxVal) * plotH, 2);

                                return (
                                  <g
                                    key={idx}
                                    className="cursor-pointer transition-opacity duration-200"
                                    onMouseEnter={() => setHoveredMonthIndex(idx)}
                                    onMouseLeave={() => setHoveredMonthIndex(null)}
                                  >
                                    {/* Hover Column Background */}
                                    {isHovered && (
                                      <rect
                                        x={slotCenterX - slotW / 2}
                                        y={padTop}
                                        width={slotW}
                                        height={plotH}
                                        fill="#F2F4F7"
                                        rx="4"
                                        opacity="0.7"
                                      />
                                    )}

                                    {/* Bar 1: Pengajuan */}
                                    <rect
                                      x={groupStartX}
                                      y={padTop + plotH - hSub}
                                      width={bw}
                                      height={hSub}
                                      fill="#D92D20"
                                      rx="2"
                                      className={`transition-all duration-150 ${isHovered ? 'brightness-110' : ''}`}
                                    />

                                    {/* Bar 2: Disetujui */}
                                    <rect
                                      x={groupStartX + bw + gap}
                                      y={padTop + plotH - hApp}
                                      width={bw}
                                      height={hApp}
                                      fill="#101828"
                                      rx="2"
                                      className={`transition-all duration-150 ${isHovered ? 'brightness-125' : ''}`}
                                    />

                                    {/* Bar 3: Review */}
                                    <rect
                                      x={groupStartX + (bw + gap) * 2}
                                      y={padTop + plotH - hRev}
                                      width={bw}
                                      height={hRev}
                                      fill="#98A2B3"
                                      rx="2"
                                      className={`transition-all duration-150 ${isHovered ? 'brightness-110' : ''}`}
                                    />

                                    {/* X Axis Month Label */}
                                    <text
                                      x={slotCenterX}
                                      y={height - 4}
                                      textAnchor="middle"
                                      fontSize="11"
                                      fontWeight={isHovered ? 'bold' : 'normal'}
                                      fill={isHovered ? '#D92D20' : '#667085'}
                                    >
                                      {d.month}
                                    </text>
                                  </g>
                                );
                              })}
                            </svg>

                            {/* Elevated Interactive Hover Tooltip */}
                            {hoveredMonthIndex !== null && displayedMonthlyData[hoveredMonthIndex] && (
                              <div
                                className="absolute top-2 bg-white/95 backdrop-blur-md border border-[#D0D5DD] rounded-lg p-3 shadow-xl pointer-events-none z-30 transition-all text-xs"
                                style={{
                                  left: `${Math.min(
                                    Math.max(padX + (hoveredMonthIndex + 0.5) * (plotW / displayedMonthlyData.length) - 60, 10),
                                    width - 160
                                  )}px`
                                }}
                              >
                                <p className="font-black text-[#101828] border-b border-[#E4E7EC] pb-1 mb-1.5 flex items-center justify-between gap-3">
                                  <span>Bulan {displayedMonthlyData[hoveredMonthIndex].month} {analyticsYearFilter}</span>
                                  <span className="text-[10px] text-zinc-900 bg-zinc-100 px-1.5 py-0.2 rounded font-bold border border-zinc-200">
                                    {Math.round((displayedMonthlyData[hoveredMonthIndex].approved / Math.max(displayedMonthlyData[hoveredMonthIndex].submitted, 1)) * 100)}% Pass
                                  </span>
                                </p>
                                <div className="space-y-1 font-mono text-[11px]">
                                  <div className="flex justify-between gap-4">
                                    <span className="text-[#667085] flex items-center gap-1">
                                      <span className="w-2 h-2 rounded-sm bg-[#D92D20]" /> Pengajuan:
                                    </span>
                                    <span className="font-bold text-[#101828]">{displayedMonthlyData[hoveredMonthIndex].submitted} karya</span>
                                  </div>
                                  <div className="flex justify-between gap-4">
                                    <span className="text-[#667085] flex items-center gap-1">
                                      <span className="w-2 h-2 rounded-sm bg-[#101828]" /> Disetujui:
                                    </span>
                                    <span className="font-bold text-[#101828]">{displayedMonthlyData[hoveredMonthIndex].approved} karya</span>
                                  </div>
                                  <div className="flex justify-between gap-4">
                                    <span className="text-[#667085] flex items-center gap-1">
                                      <span className="w-2 h-2 rounded-sm bg-[#98A2B3]" /> Dalam Antrean:
                                    </span>
                                    <span className="font-bold text-[#D92D20]">{displayedMonthlyData[hoveredMonthIndex].review} karya</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>


                </div>

                {/* Right (1 col): Komposisi Mutu Kurasi (SVG Donut Chart) */}
                <div className="bg-white rounded-lg border border-[#E4E7EC] p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-[#101828]">
                          Rasio Mutu Kurasi
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-[#F2F4F7] text-[#344054] px-2 py-1 rounded-md">
                        {kpiStats.totalKarya} Total
                      </span>
                    </div>

                    {/* SVG Donut Chart Canvas */}
                    <div className="flex flex-col items-center justify-center my-4">
                      {(() => {
                        const r = 58;
                        const c = 2 * Math.PI * r;
                        const total = kpiStats.totalKarya > 0 ? kpiStats.totalKarya : 1;
                        const pApproved = kpiStats.totalKarya > 0 ? kpiStats.approved / total : 0;
                        const pReview = kpiStats.totalKarya > 0 ? kpiStats.review / total : 0;
                        const needsRev = Math.max(kpiStats.totalKarya - kpiStats.approved - kpiStats.review, 0);
                        const pNeedsRev = kpiStats.totalKarya > 0 ? needsRev / total : 0;

                        const lenApp = pApproved * c;
                        const lenRev = pReview * c;
                        const lenNeeds = pNeedsRev * c;

                        return (
                          <div className="relative w-44 h-44 flex items-center justify-center">
                            <svg viewBox="0 0 160 160" className="w-full h-full transform -rotate-90">
                              {/* Background track */}
                              <circle
                                cx="80"
                                cy="80"
                                r={r}
                                fill="transparent"
                                stroke="#F2F4F7"
                                strokeWidth="22"
                              />

                              {/* Approved Slice */}
                              <circle
                                cx="80"
                                cy="80"
                                r={r}
                                fill="transparent"
                                stroke="#101828"
                                strokeWidth="22"
                                strokeDasharray={`${lenApp} ${c}`}
                                strokeDashoffset={0}
                                className="transition-all duration-700 cursor-pointer hover:opacity-85"
                                onMouseEnter={() => setHoveredDonutSegment('approved')}
                                onMouseLeave={() => setHoveredDonutSegment(null)}
                              />

                              {/* In Review Slice */}
                              <circle
                                cx="80"
                                cy="80"
                                r={r}
                                fill="transparent"
                                stroke="#D92D20"
                                strokeWidth="22"
                                strokeDasharray={`${lenRev} ${c}`}
                                strokeDashoffset={-lenApp}
                                className="transition-all duration-700 cursor-pointer hover:opacity-85"
                                onMouseEnter={() => setHoveredDonutSegment('review')}
                                onMouseLeave={() => setHoveredDonutSegment(null)}
                              />

                              {/* Needs Revision Slice */}
                              <circle
                                cx="80"
                                cy="80"
                                r={r}
                                fill="transparent"
                                stroke="#A1A1AA"
                                strokeWidth="22"
                                strokeDasharray={`${lenNeeds} ${c}`}
                                strokeDashoffset={-(lenApp + lenRev)}
                                className="transition-all duration-700 cursor-pointer hover:opacity-85"
                                onMouseEnter={() => setHoveredDonutSegment('revision')}
                                onMouseLeave={() => setHoveredDonutSegment(null)}
                              />
                            </svg>

                            {/* Center Metric Display */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                              <span className="text-3xl font-black text-[#101828] font-mono leading-none">
                                {Math.round(pApproved * 100)}%
                              </span>
                              <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider mt-1">
                                Lulus Kurasi
                              </span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Donut Legend */}
                    <div className="space-y-2 mt-2">
                      <div 
                        className={`flex items-center justify-between p-2 rounded-lg border transition-all ${
                          hoveredDonutSegment === 'approved' ? 'bg-zinc-50 border-zinc-300' : 'bg-white border-[#E4E7EC]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-md bg-[#101828] shrink-0" />
                          <span className="text-xs font-semibold text-[#344054]">Disetujui (Approved)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#101828]">{kpiStats.approved}</span>
                          <span className="text-[10px] text-zinc-900 font-bold bg-zinc-100 px-1.5 py-0.5 rounded border border-zinc-200">
                            {kpiStats.totalKarya > 0 ? `${Math.round((kpiStats.approved / kpiStats.totalKarya) * 100)}%` : '0%'}
                          </span>
                        </div>
                      </div>

                      <div 
                        className={`flex items-center justify-between p-2 rounded-lg border transition-all ${
                          hoveredDonutSegment === 'review' ? 'bg-red-50 border-red-200' : 'bg-white border-[#E4E7EC]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-md bg-[#D92D20] shrink-0" />
                          <span className="text-xs font-semibold text-[#344054]">Dalam Kurasi (Review)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#101828]">{kpiStats.review}</span>
                          <span className="text-[10px] text-[#D92D20] font-bold bg-red-50 px-1.5 py-0.5 rounded border border-red-100">
                            {kpiStats.totalKarya > 0 ? `${Math.round((kpiStats.review / kpiStats.totalKarya) * 100)}%` : '0%'}
                          </span>
                        </div>
                      </div>

                      <div 
                        className={`flex items-center justify-between p-2 rounded-lg border transition-all ${
                          hoveredDonutSegment === 'revision' ? 'bg-zinc-50 border-zinc-300' : 'bg-white border-[#E4E7EC]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-md bg-zinc-400 shrink-0" />
                          <span className="text-xs font-semibold text-[#344054]">Perlu Revisi</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#101828]">
                            {Math.max(kpiStats.totalKarya - kpiStats.approved - kpiStats.review, 0)}
                          </span>
                          <span className="text-[10px] text-zinc-700 font-bold bg-zinc-100 px-1.5 py-0.5 rounded border border-zinc-200">
                            {kpiStats.totalKarya > 0 ? `${Math.round((Math.max(kpiStats.totalKarya - kpiStats.approved - kpiStats.review, 0) / kpiStats.totalKarya) * 100)}%` : '0%'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveTab('projects')}
                    className="mt-4 w-full py-2 bg-[#F8F9FA] hover:bg-[#F2F4F7] text-xs font-bold text-[#344054] rounded-lg border border-[#D0D5DD] transition-all flex items-center justify-center gap-1.5"
                  >
                    Buka Meja Kurasi Proyek
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>

              {/* ===================================================================
                  CHART ROW 2: SEBARAN 9 DTP TRACKS + ANALITIK PRESTASI SISWA (STACKED TOP-BOTTOM)
                 =================================================================== */}
              <div className="flex flex-col gap-6">
                
                {/* Chart 3: Sebaran Proyek per 9 Lintasan DTP (Horizontal Bars) */}
                <div className="bg-white rounded-xl border border-zinc-200/80 p-6 flex flex-col justify-between shadow-2xs">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-[#101828]">
                          Sebaran Proyek per 9 Lintasan DTP
                        </h3>
                      </div>
                      <span className="text-xs font-bold text-zinc-700 bg-zinc-100 px-2 py-0.5 rounded-md border border-zinc-200">
                        9 Lintasan Aktif
                      </span>
                    </div>

                    {/* DTP Horizontal Bars List */}
                    <div className="space-y-3 mt-4">
                      {DTP_CATEGORIES.map((cat) => {
                        const countProjects = projects.filter(p => p.category === cat.name).length;
                        const countStudents = managedUsers.filter(u => u.specialization === cat.name).length;
                        const maxP = Math.max(...DTP_CATEGORIES.map(c => projects.filter(p => p.category === c.name).length), 6);
                        const pct = Math.round((countProjects / maxP) * 100);
                        const isHovered = hoveredDtpTrack === cat.code;

                        return (
                          <div 
                            key={cat.code} 
                            onMouseEnter={() => setHoveredDtpTrack(cat.code)}
                            onMouseLeave={() => setHoveredDtpTrack(null)}
                            className={`p-2.5 rounded-lg border transition-all ${
                              isHovered ? 'bg-[#F9FAFB] border-[#D92D20] shadow-xs' : 'bg-white border-[#F2F4F7]'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#101828] text-white">
                                  {cat.code}
                                </span>
                                <span className="font-bold text-[#344054] truncate max-w-[200px] sm:max-w-[260px]">
                                  {cat.name}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-mono font-bold text-[#D92D20]">
                                  {countProjects} Karya
                                </span>
                                <span className="text-[10px] text-[#667085] hidden sm:inline">
                                  ({countStudents} siswa)
                                </span>
                              </div>
                            </div>

                            {/* Animated Bar */}
                            <div className="w-full bg-[#F2F4F7] h-2 rounded-full overflow-hidden">
                              <div 
                                className="h-full rounded-full transition-all duration-700 bg-[#101828]"
                                style={{ width: `${Math.max(pct, 8)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#E4E7EC] flex items-center justify-between text-xs text-[#667085]">
                    <span>Lintasan dengan karya terbanyak: <strong>Software Developer & IoT</strong></span>
                    <button
                      onClick={() => setActiveTab('masterdata')}
                      className="font-bold text-[#D92D20] hover:underline"
                    >
                      Kelola Kurikulum DTP →
                    </button>
                  </div>
                </div>

                {/* Chart 4: Analitik Direktori Prestasi & Piramida Tingkat Kompetisi (Redesigned Direct Layout) */}
                <div className="bg-white rounded-xl border border-zinc-200/80 p-6 flex flex-col justify-between shadow-2xs">
                  <div>
                    <div className="flex items-center justify-between pb-3.5 border-b border-zinc-100">
                      <div>
                        <h3 className="text-sm font-extrabold uppercase tracking-wider text-zinc-900">
                          Piramida & Tingkat Prestasi Siswa
                        </h3>
                        <p className="text-[11px] text-zinc-500 mt-0.5">Hierarki pencapaian lomba dari Kota/Kabupaten hingga Internasional</p>
                      </div>
                      <span className="text-xs font-bold text-[#D92D20] bg-red-50 px-2.5 py-1 rounded-full border border-red-200/80">
                        {prestasiList.length} Total Prestasi
                      </span>
                    </div>

                    {/* Tier Breakdown Individual Card Containers */}
                    <div className="space-y-3 py-3.5">
                      {[
                        { 
                          tier: 'Internasional', 
                          count: prestasiTierData.intl, 
                          color: 'bg-[#D92D20]', 
                          badgeClass: 'bg-red-50 text-[#D92D20] border-red-200/80',
                          desc: 'ASEAN Skills, WRO, Lomba Global'
                        },
                        { 
                          tier: 'Nasional', 
                          count: prestasiTierData.nas, 
                          color: 'bg-zinc-900', 
                          badgeClass: 'bg-zinc-900 text-white border-zinc-900',
                          desc: 'LKS Nasional, Puspresnas, Kemendikbud'
                        },
                        { 
                          tier: 'Provinsi', 
                          count: prestasiTierData.prov, 
                          color: 'bg-zinc-700', 
                          badgeClass: 'bg-zinc-100 text-zinc-800 border-zinc-200/80',
                          desc: 'LKS Jawa Timur, Disdik Jatim'
                        },
                        { 
                          tier: 'Kota / Kabupaten', 
                          count: prestasiTierData.kota, 
                          color: 'bg-zinc-400', 
                          badgeClass: 'bg-zinc-100 text-zinc-600 border-zinc-200/80',
                          desc: 'Kompetisi Kab. Sidoarjo & Surabaya'
                        }
                      ].map((item) => {
                        const pct = prestasiList.length > 0 ? Math.round((item.count / prestasiList.length) * 100) : 0;
                        return (
                          <div key={item.tier} className="p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-200/80 hover:border-zinc-300 transition-all shadow-2xs space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2">
                                <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${item.badgeClass}`}>
                                  {item.tier}
                                </span>
                                <span className="text-[11px] text-zinc-500 font-medium hidden sm:inline">{item.desc}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-black text-sm text-zinc-900">{item.count} karya</span>
                                <span className="text-[10px] font-bold text-zinc-400">({pct}%)</span>
                              </div>
                            </div>
                            <div className="w-full bg-zinc-200/70 h-2 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-700 ${item.color}`}
                                style={{ width: `${Math.max(pct, 6)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>



                    <button
                      onClick={() => setActiveTab('prestasi')}
                      className="mt-5 w-full py-2 bg-zinc-50 hover:bg-zinc-100 text-xs font-bold text-zinc-700 rounded-lg border border-zinc-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      Buka Manajemen Prestasi Siswa
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>





            </div>
          )}

          {/* =========================================================================
              TAB 2: KELOLA AKUN (GURU, SISWA, ADMIN)
             ========================================================================= */}
          {activeTab === 'accounts' && (
            <div className="space-y-6">
              
              {/* Account Controls Bar (Unboxed) */}
              <div className="space-y-3">
                {/* Search */}
                <div className="relative w-full">
                  <Search className="w-4.5 h-4.5 text-[#98A2B3] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={accountSearch}
                    onChange={(e) => setAccountSearch(e.target.value)}
                    placeholder="Cari nama, email, NISN, NIP..."
                    className="w-full pl-11 pr-10 py-2.5 bg-white border border-[#D0D5DD] rounded-lg text-xs text-[#101828] placeholder-[#98A2B3] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20] transition-all"
                  />
                  {accountSearch && (
                    <button 
                      onClick={() => setAccountSearch('')}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#101828]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Filters & Actions */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 w-full">
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Role filter buttons */}
                    <div className="flex bg-[#F2F4F7] p-1 rounded-lg">
                      {[
                        { id: 'all', label: 'Semua' },
                        { id: 'siswa', label: 'Siswa' },
                        { id: 'guru', label: 'Guru' },
                        { id: 'admin', label: 'Admin' }
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setRoleFilter(f.id as any)}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                            roleFilter === f.id
                              ? 'bg-white text-[#101828] shadow-xs'
                              : 'text-[#667085] hover:text-[#101828]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    {/* Major filter */}
                    <select
                      value={majorFilter}
                      onChange={(e) => setMajorFilter(e.target.value as any)}
                      className="px-3.5 py-1.5 bg-white border border-[#D0D5DD] rounded-lg text-xs text-[#344054] font-medium shadow-2xs focus:outline-none cursor-pointer"
                    >
                      <option value="all">Semua Jurusan</option>
                      <option value="SIJA">SIJA</option>
                      <option value="TJAT">TJAT</option>
                    </select>

                    {/* Kategori 9 DTP Filter */}
                    <select
                      value={dtpCategoryFilter}
                      onChange={(e) => setDtpCategoryFilter(e.target.value)}
                      className="px-3.5 py-1.5 bg-white border border-[#D0D5DD] rounded-lg text-xs text-[#344054] font-medium shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20] cursor-pointer"
                    >
                      <option value="all">Semua Kategori 9 DTP</option>
                      {DTP_CATEGORIES.map((cat) => (
                        <option key={cat.code} value={cat.name}>
                          {cat.code} - {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Add Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenAddUserModal('csv')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E52535] hover:bg-[#cf1d2d] text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95 shrink-0"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      <span>Tambah Akun CSV</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Accounts Table */}
              <div className="bg-white rounded-xl border border-[#E4E7EC] shadow-2xs overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-[#101828]">Daftar Akun Terdaftar</h3>
                    <p className="text-xs text-[#667085]">Ditemukan {filteredUsers.length} pengguna aktif dalam ekosistem</p>
                  </div>
                  <button
                    onClick={exportUsersCSV}
                    className="text-xs font-semibold text-[#344054] hover:text-[#D92D20] flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8F9FA] text-[#667085] font-semibold uppercase tracking-wider text-[10px] border-b border-[#E4E7EC]">
                      <tr>
                        <th className="px-6 py-3">Pengguna</th>
                        <th className="px-6 py-3">Role & Jurusan</th>
                        <th className="px-6 py-3">NISN / NIP</th>
                        <th className="px-6 py-3">Spesialisasi DTP</th>
                        <th className="px-6 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E7EC]">
                      {filteredUsers.length > 0 ? (
                        filteredUsers.map((user) => {
                          const isStudent = user.role === 'siswa';
                          const isTeacher = user.role === 'guru';
                          const isAdmin = user.role === 'admin';

                          return (
                            <tr key={user.uid} className="hover:bg-[#F9FAFB] transition-colors">
                              {/* Avatar & Name */}
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <img 
                                    src={user.avatarUrl || PRESET_AVATARS[0]} 
                                    alt={user.displayName} 
                                    className="w-9 h-9 rounded-full object-cover border border-[#E4E7EC] shrink-0"
                                  />
                                  <div>
                                    <p className="font-bold text-[#101828] text-xs leading-snug">{user.displayName}</p>
                                    <p className="text-[#667085] text-[11px] font-mono leading-snug">{user.email}</p>
                                  </div>
                                </div>
                              </td>

                              {/* Role & Major */}
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    isAdmin 
                                      ? 'bg-red-50 text-[#D92D20] border border-red-200/80' 
                                      : isTeacher 
                                      ? 'bg-zinc-900 text-white' 
                                      : 'bg-zinc-100 text-zinc-700 border border-zinc-200'
                                  }`}>
                                    {isAdmin ? 'Super Admin' : isTeacher ? 'Guru Pembimbing' : 'Siswa'}
                                  </span>
                                  {user.major && (
                                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-[#F2F4F7] text-[#344054] rounded">
                                      {user.major}
                                    </span>
                                  )}
                                  {user.classGrade && (
                                    <span className="text-[10px] text-[#667085]">
                                      {user.classGrade}
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* NISN / NIP */}
                              <td className="px-6 py-4 font-mono text-[#344054]">
                                {user.studentId ? (
                                  <span>NISN: {user.studentId}</span>
                                ) : user.teacherNip ? (
                                  <span>NIP: {user.teacherNip}</span>
                                ) : (
                                  <span className="text-[#98A2B3]">-</span>
                                )}
                              </td>

                              {/* Specialization */}
                              <td className="px-6 py-4">
                                <span className="inline-block px-2.5 py-1 bg-[#F2F4F7] text-[#344054] rounded-lg text-[11px] font-medium">
                                  {user.specialization || (isTeacher ? 'PjBL Assessment Mentor' : 'Software Developer')}
                                </span>
                              </td>

                              {/* Actions */}
                              <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => {
                                      loginAsUser(user);
                                      showToast(`Beralih ke akun "${user.displayName}".`);
                                    }}
                                    className="p-1.5 hover:bg-zinc-100 text-zinc-700 rounded-lg transition-colors cursor-pointer"
                                    title="Masuk sebagai akun ini (Switch Persona)"
                                  >
                                    <UserCheck className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleOpenEditUserModal(user)}
                                    className="p-1.5 hover:bg-zinc-100 text-zinc-700 rounded-lg transition-colors cursor-pointer"
                                    title="Edit Akun"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setDeleteUserTarget(user)}
                                    disabled={user.email === 'qaysaraqeel71@gmail.com' || user.uid === 'admin_smk_telkom'}
                                    className="p-1.5 hover:bg-red-50 text-[#D92D20] rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    title="Hapus Akun"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-[#667085]">
                            <Users className="w-8 h-8 text-[#98A2B3] mx-auto mb-2" />
                            <p className="font-semibold text-sm">Tidak ada akun yang sesuai kriteria pencarian</p>
                            <p className="text-xs mt-1">Silakan sesuaikan filter role atau kata kunci pencarian Anda.</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

              </div>

            </div>
          )}

          {/* =========================================================================
              TAB 3: KELOLA SEMUA PROYEK
             ========================================================================= */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              
              {/* Filter controls (Unboxed) */}
              <div className="space-y-3">
                {/* Search */}
                <div className="relative w-full">
                  <Search className="w-4.5 h-4.5 text-[#98A2B3] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={projectSearch}
                    onChange={(e) => setProjectSearch(e.target.value)}
                    placeholder="Cari judul proyek, pembuat, tech..."
                    className="w-full pl-11 pr-10 py-2.5 bg-white border border-[#D0D5DD] rounded-lg text-xs text-[#101828] placeholder-[#98A2B3] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20] transition-all"
                  />
                  {projectSearch && (
                    <button 
                      onClick={() => setProjectSearch('')}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#101828]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Filters & Actions */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 w-full">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex bg-[#F2F4F7] p-1 rounded-lg">
                      {[
                        { id: 'all', label: 'Semua Status' },
                        { id: 'approved', label: 'Approved' },
                        { id: 'in_review', label: 'In Review' },
                        { id: 'needs_revision', label: 'Revisi' }
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setProjectStatusFilter(f.id as any)}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                            projectStatusFilter === f.id
                              ? 'bg-white text-[#101828] shadow-xs'
                              : 'text-[#667085] hover:text-[#101828]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <select
                      value={projectMajorFilter}
                      onChange={(e) => setProjectMajorFilter(e.target.value as any)}
                      className="px-3.5 py-1.5 bg-white border border-[#D0D5DD] rounded-lg text-xs text-[#344054] font-medium shadow-2xs focus:outline-none cursor-pointer"
                    >
                      <option value="all">Semua Jurusan</option>
                      <option value="SIJA">SIJA</option>
                      <option value="TJAT">TJAT</option>
                    </select>

                    {/* Kategori 9 DTP Filter */}
                    <select
                      value={projectCategoryFilter}
                      onChange={(e) => setProjectCategoryFilter(e.target.value)}
                      className="px-3.5 py-1.5 bg-white border border-[#D0D5DD] rounded-lg text-xs text-[#344054] font-medium shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20] cursor-pointer"
                    >
                      <option value="all">Semua Kategori 9 DTP</option>
                      {DTP_CATEGORIES.map((cat) => (
                        <option key={cat.code} value={cat.name}>
                          {cat.code} - {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Projects Table */}
              <div className="bg-white rounded-xl border border-[#E4E7EC] shadow-2xs overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-[#101828]">Daftar Portofolio Proyek</h3>
                    <p className="text-xs text-[#667085]">Ditemukan {filteredProjects.length} proyek terdaftar dalam ekosistem</p>
                  </div>
                  <button
                    onClick={exportProjectsCSV}
                    className="text-xs font-semibold text-[#344054] hover:text-[#D92D20] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8F9FA] text-[#667085] font-semibold uppercase tracking-wider text-[10px] border-b border-[#E4E7EC]">
                      <tr>
                        <th className="px-6 py-3">Proyek & Penulis</th>
                        <th className="px-6 py-3">Kategori & Jurusan</th>
                        <th className="px-6 py-3">Status Kurasi</th>
                        <th className="px-6 py-3">Featured Showcase</th>
                        <th className="px-6 py-3 text-right">Aksi Super Admin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E7EC]">
                      {filteredProjects.length > 0 ? (
                        filteredProjects.map((project) => {
                          const isFeatured = project.isFeatured;

                          return (
                            <tr key={project.id} className="hover:bg-[#F9FAFB] transition-colors">
                              {/* Thumbnail & Title */}
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <img 
                                    src={project.thumbnailUrl} 
                                    alt={project.title} 
                                    className="w-14 h-10 object-cover rounded-lg border border-[#E4E7EC] shrink-0"
                                  />
                                  <div>
                                    <p className="font-bold text-[#101828] text-xs line-clamp-1">{project.title}</p>
                                    <p className="text-[#667085] text-[11px] mt-0.5">Oleh: <span className="font-semibold text-[#344054]">{project.authorName}</span></p>
                                  </div>
                                </div>
                              </td>

                              {/* Category & Major */}
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-[#101828] text-white rounded">
                                    {project.major}
                                  </span>
                                  <span className="text-[11px] text-[#475467] font-medium truncate max-w-[150px]">
                                    {project.category}
                                  </span>
                                </div>
                              </td>

                              {/* Status */}
                              <td className="px-6 py-4">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  project.status === 'approved' 
                                    ? 'bg-zinc-900 text-white' 
                                    : project.status === 'in_review' 
                                    ? 'bg-red-50 text-[#D92D20] border border-red-200/80' 
                                    : 'bg-zinc-100 text-zinc-700 border border-zinc-200'
                                }`}>
                                  {project.status === 'approved' && <CheckCircle2 className="w-3 h-3 text-white" />}
                                  {project.status === 'in_review' && <Clock className="w-3 h-3 text-[#D92D20]" />}
                                  {project.status === 'needs_revision' && <AlertTriangle className="w-3 h-3 text-zinc-600" />}
                                  {project.status === 'approved' ? 'APPROVED' : project.status === 'in_review' ? 'IN REVIEW' : 'REVISI'}
                                </span>
                              </td>

                              {/* Showcase Switches */}
                              <td className="px-6 py-4">
                                <div>
                                  {/* Featured toggle */}
                                  <button
                                    onClick={() => {
                                      toggleFeatured(project.id);
                                      showToast(isFeatured ? `Badge Featured "${project.title}" dinonaktifkan.` : `"${project.title}" ditandai Featured.`);
                                    }}
                                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                                      isFeatured
                                        ? 'bg-[#E52535] text-white border-[#B91C1C] shadow-xs'
                                        : 'bg-zinc-100 text-zinc-700 border-zinc-200 hover:border-zinc-300'
                                    }`}
                                    title="Tampilkan di Featured Showcase"
                                  >
                                    <Sparkles className="w-3 h-3 text-white" />
                                    <span>{isFeatured ? 'Featured' : 'Beri Featured'}</span>
                                  </button>
                                </div>
                              </td>

                              {/* Actions */}
                              <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => onSelectProject(project)}
                                    className="p-1.5 hover:bg-zinc-100 text-zinc-700 rounded-lg transition-colors cursor-pointer"
                                    title="Lihat Detail Proyek"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => onOpenReportCard(project)}
                                    className="p-1.5 hover:bg-zinc-100 text-zinc-700 rounded-lg transition-colors cursor-pointer"
                                    title="Buka Rapor Nilai PjBL"
                                  >
                                    <Award className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setDeleteProjectTarget(project)}
                                    className="p-1.5 hover:bg-red-50 text-[#D92D20] rounded-lg transition-colors cursor-pointer"
                                    title="Hapus Proyek"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-[#667085]">
                            <FolderGit2 className="w-8 h-8 text-[#98A2B3] mx-auto mb-2" />
                            <p className="font-semibold text-sm">Tidak ada proyek yang sesuai kriteria pencarian</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* =========================================================================
              TAB 4: KELOLA PRESTASI SISWA
             ========================================================================= */}
          {activeTab === 'prestasi' && (
            <div className="space-y-6">
              
              {/* Unboxed Control Bar: Top Search, Bottom Filter */}
              <div className="space-y-3">
                {/* Top Row: Full-width Search Input */}
                <div className="relative w-full">
                  <Search className="w-4.5 h-4.5 text-[#98A2B3] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={prestasiSearch}
                    onChange={(e) => setPrestasiSearch(e.target.value)}
                    placeholder="Cari prestasi, juara, siswa, penyelenggara..."
                    className="w-full pl-11 pr-10 py-2.5 bg-white border border-[#D0D5DD] rounded-lg text-xs text-[#101828] placeholder-[#98A2B3] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20] transition-all"
                  />
                  {prestasiSearch && (
                    <button 
                      onClick={() => setPrestasiSearch('')}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#101828]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Bottom Row: Level Filter Pills & Action Buttons */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 w-full">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex bg-[#F2F4F7] p-1 rounded-lg">
                      {[
                        { id: 'all', label: 'Semua Tingkat' },
                        { id: 'Internasional', label: 'Internasional' },
                        { id: 'Nasional', label: 'Nasional' },
                        { id: 'Provinsi', label: 'Provinsi' },
                        { id: 'Kabupaten', label: 'Kab/Kota' }
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setPrestasiLevelFilter(f.id)}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                            prestasiLevelFilter === f.id
                              ? 'bg-white text-[#101828] shadow-xs'
                              : 'text-[#667085] hover:text-[#101828]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    {/* Major filter */}
                    <select
                      value={prestasiMajorFilter}
                      onChange={(e) => setPrestasiMajorFilter(e.target.value as any)}
                      className="px-3.5 py-1.5 bg-white border border-[#D0D5DD] rounded-lg text-xs text-[#344054] font-medium shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20] cursor-pointer"
                    >
                      <option value="all">Semua Jurusan</option>
                      <option value="SIJA">SIJA</option>
                      <option value="TJAT">TJAT</option>
                    </select>

                    {/* Kategori 9 DTP Filter */}
                    <select
                      value={prestasiCategoryFilter}
                      onChange={(e) => setPrestasiCategoryFilter(e.target.value)}
                      className="px-3.5 py-1.5 bg-white border border-[#D0D5DD] rounded-lg text-xs text-[#344054] font-medium shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20] cursor-pointer"
                    >
                      <option value="all">Semua Kategori 9 DTP</option>
                      {DTP_CATEGORIES.map((cat) => (
                        <option key={cat.code} value={cat.name}>
                          {cat.code} - {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Prestasi Table */}
              <div className="bg-white rounded-xl border border-[#E4E7EC] shadow-2xs overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-[#101828]">Direktori Prestasi Siswa</h3>
                    <p className="text-xs text-[#667085]">Ditemukan {filteredPrestasi.length} raihan prestasi siswa terverifikasi</p>
                  </div>
                  <button
                    onClick={exportPrestasiCSV}
                    className="text-xs font-semibold text-[#344054] hover:text-[#D92D20] flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8F9FA] text-[#667085] font-semibold uppercase tracking-wider text-[10px] border-b border-[#E4E7EC]">
                      <tr>
                        <th className="px-6 py-3">Prestasi & Piagam</th>
                        <th className="px-6 py-3">Peringkat & Tingkat</th>
                        <th className="px-6 py-3">Siswa Peraih</th>
                        <th className="px-6 py-3">Penyelenggara & Waktu</th>
                        <th className="px-6 py-3 text-right">Aksi Super Admin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E7EC]">
                      {filteredPrestasi.length > 0 ? (
                        filteredPrestasi.map((item) => (
                          <tr key={item.id} className="hover:bg-[#F9FAFB] transition-colors">
                            {/* Title & Thumbnail */}
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <img 
                                  src={item.image} 
                                  alt={item.title} 
                                  className="w-14 h-10 object-cover rounded-lg border border-[#E4E7EC] shrink-0"
                                />
                                <div className="max-w-xs">
                                  <p className="font-bold text-[#101828] text-xs leading-snug line-clamp-1">{item.title}</p>
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#D92D20] mt-0.5">{item.category}</p>
                                </div>
                              </div>
                            </td>

                            {/* Badge & Tingkat */}
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-[10px] bg-[#D92D20] text-white px-2 py-0.5 rounded-full uppercase tracking-wider shadow-2xs">
                                  {item.badge}
                                </span>
                                <span className="text-[10px] font-semibold bg-[#F2F4F7] text-[#344054] px-2 py-0.5 rounded-full border border-[#D0D5DD]/60">
                                  Tingkat {item.level}
                                </span>
                              </div>
                            </td>

                            {/* Student */}
                            <td className="px-6 py-4">
                              <div>
                                <p className="font-bold text-[#101828] text-xs leading-snug">{item.authorName}</p>
                                <p className="text-[#667085] text-[11px] leading-snug">{item.authorClass}</p>
                              </div>
                            </td>

                            {/* Organizer & Date */}
                            <td className="px-6 py-4">
                              <div>
                                <p className="text-[#101828] font-medium text-xs leading-snug truncate max-w-[180px]">{item.organizer || 'Kemendikbudristek'}</p>
                                <p className="text-[#667085] text-[11px] font-mono leading-snug">{item.date}</p>
                              </div>
                            </td>

                            {/* Actions */}
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {onSelectPrestasi && (
                                  <button
                                    onClick={() => onSelectPrestasi(item)}
                                    className="p-1.5 hover:bg-zinc-100 text-zinc-700 rounded-lg transition-colors cursor-pointer"
                                    title="Lihat Detail Prestasi"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button
                                  onClick={() => handleOpenEditPrestasiModal(item)}
                                  className="p-1.5 hover:bg-zinc-100 text-zinc-700 rounded-lg transition-colors cursor-pointer"
                                  title="Edit Prestasi"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setDeletePrestasiTarget(item)}
                                  className="p-1.5 hover:bg-red-50 text-[#D92D20] rounded-lg transition-colors cursor-pointer"
                                  title="Hapus Prestasi"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-[#667085]">
                            <Trophy className="w-8 h-8 text-[#98A2B3] mx-auto mb-2" />
                            <p className="font-semibold text-sm text-[#101828]">Tidak ada data prestasi yang cocok</p>
                            <p className="text-xs text-[#667085] mt-1">Coba sesuaikan filter tingkat juara atau gunakan pencarian lain.</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* =========================================================================
              TAB 5: MASTER DATA & EXPORT
             ========================================================================= */}
          {activeTab === 'masterdata' && (
            <div className="space-y-8">
              
              {/* Export System Hub */}
              <div className="bg-white rounded-xl border border-[#E4E7EC] p-6 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#E4E7EC]">
                  <div>
                    <h2 className="font-bold text-base text-[#101828]">Pusat Ekspor & Laporan Institusi</h2>
                    <p className="text-xs text-[#667085]">Unduh rekapitulasi data lengkap untuk keperluan akreditasi, laporan Dapodik, dan portofolio SMK PK.</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-100 text-zinc-800 text-xs font-bold rounded-md border border-zinc-200">
                    <Database className="w-3.5 h-3.5 text-[#D92D20]" />
                    Database Live & Synchronized
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-[#F8F9FA] rounded-lg border border-[#E4E7EC] flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-xs text-[#101828]">Data Seluruh Akun</h3>
                      <p className="text-[11px] text-[#667085] mt-1">Rekap profil {managedUsers.length} siswa, guru, dan admin.</p>
                    </div>
                    <button
                      onClick={exportUsersCSV}
                      className="mt-4 w-full py-2 bg-white hover:bg-[#F2F4F7] text-xs font-bold text-[#344054] rounded-lg border border-[#D0D5DD] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-zinc-700" />
                      Download CSV Akun
                    </button>
                  </div>

                  <div className="p-4 bg-[#F8F9FA] rounded-lg border border-[#E4E7EC] flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-xs text-[#101828]">Data Portofolio Proyek</h3>
                      <p className="text-[11px] text-[#667085] mt-1">Rekapitulasi {projects.length} proyek karya inovasi PjBL.</p>
                    </div>
                    <button
                      onClick={exportProjectsCSV}
                      className="mt-4 w-full py-2 bg-white hover:bg-[#F2F4F7] text-xs font-bold text-[#344054] rounded-lg border border-[#D0D5DD] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#D92D20]" />
                      Download CSV Proyek
                    </button>
                  </div>

                  <div className="p-4 bg-[#F8F9FA] rounded-lg border border-[#E4E7EC] flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-xs text-[#101828]">Rekap Prestasi Siswa</h3>
                      <p className="text-[11px] text-[#667085] mt-1">Daftar {prestasiList.length} raihan piala lomba resmi.</p>
                    </div>
                    <button
                      onClick={exportPrestasiCSV}
                      className="mt-4 w-full py-2 bg-white hover:bg-[#F2F4F7] text-xs font-bold text-[#344054] rounded-lg border border-[#D0D5DD] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-zinc-700" />
                      Download CSV Prestasi
                    </button>
                  </div>

                  <div className="p-4 bg-red-50 rounded-lg border border-red-200/80 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-xs text-[#D92D20]">Full Ecosystem JSON</h3>
                      <p className="text-[11px] text-[#B42318] mt-1">Cadangkan seluruh database & konfigurasi sistem.</p>
                    </div>
                    <button
                      onClick={exportAllJSON}
                      className="mt-4 w-full py-2 bg-[#D92D20] hover:bg-[#b42318] text-xs font-bold text-white rounded-lg flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-white" />
                      Backup Master JSON
                    </button>
                  </div>
                </div>
              </div>

              {/* 9 Digital Talent Program Tracks & Lead Mentors */}
              <div className="bg-white rounded-xl border border-[#E4E7EC] p-6 shadow-2xs">
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#E4E7EC]">
                  <div>
                    <h3 className="font-bold text-sm text-[#101828]">
                      Struktur 9 Peminatan Digital Talent Program (DTP) & Guru Pengampu
                    </h3>
                    <p className="text-xs text-[#667085]">
                      Standarisasi link and match kurikulum industri SMK Telkom Sidoarjo
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#667085]">Tahun Ajaran 2024/2025</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {DTP_CATEGORIES.map((cat) => {
                    const studentCount = managedUsers.filter(u => u.specialization === cat.name).length;
                    const projectCount = projects.filter(p => p.category === cat.name).length;

                    return (
                      <div key={cat.code} className="p-4 bg-[#F8F9FA] rounded-lg border border-[#E4E7EC]">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-[#101828] text-white">
                            {cat.code}
                          </span>
                          <span className="text-[11px] font-mono font-semibold text-[#D92D20]">
                            {studentCount} Siswa • {projectCount} Karya
                          </span>
                        </div>
                        <h4 className="font-bold text-xs text-[#101828] mb-1">{cat.name}</h4>
                        <div className="pt-2 mt-2 border-t border-[#E4E7EC] text-xs">
                          <p className="text-[11px] text-[#667085]">Lead Mentor / Asesor:</p>
                          <p className="font-semibold text-[#101828] text-[11px]">{cat.lead}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

        </div>
      </main>

      {/* =========================================================================
          [MODAL: TAMBAH / EDIT AKUN (DENGAN DUKUNGAN IMPORT CSV)]
         ========================================================================= */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl border border-[#E4E7EC] my-8 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#E4E7EC] mb-4">
              <div>
                <h3 className="font-bold text-base text-[#101828]">
                  {editingUser ? 'Edit Akun Pengguna' : userModalTab === 'csv' ? 'Tambah Akun Masal via CSV' : 'Tambah Akun Pengguna Baru'}
                </h3>
                <p className="text-xs text-[#667085]">
                  {editingUser ? 'Perbarui identitas & peranan pengguna' : 'Unggah file CSV atau isi formulir untuk menambahkan akun'}
                </p>
              </div>
              <button 
                onClick={() => setIsUserModalOpen(false)}
                className="p-1.5 text-[#98A2B3] hover:text-[#101828] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mode Tabs (Only shown when adding new users, not when editing) */}
            {!editingUser && (
              <div className="flex items-center gap-2 mb-5 p-1 bg-[#F2F4F7] rounded-lg">
                <button
                  type="button"
                  onClick={() => setUserModalTab('csv')}
                  className={`flex-1 py-2 px-3 rounded-md text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    userModalTab === 'csv'
                      ? 'bg-white text-[#D92D20] shadow-xs'
                      : 'text-[#667085] hover:text-[#101828]'
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Import via File CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setUserModalTab('manual')}
                  className={`flex-1 py-2 px-3 rounded-md text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    userModalTab === 'manual'
                      ? 'bg-white text-[#101828] shadow-xs'
                      : 'text-[#667085] hover:text-[#101828]'
                  }`}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Input Form Manual</span>
                </button>
              </div>
            )}

            {/* TAB CONTENT 1: IMPORT CSV */}
            {!editingUser && userModalTab === 'csv' ? (
              <div className="space-y-5">
                {/* File Upload Box & Template Link */}
                <div className="p-5 border-2 border-dashed border-[#D0D5DD] hover:border-[#D92D20] rounded-xl bg-[#F9FAFB] text-center transition-all">
                  <input
                    ref={csvFileInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleCSVFileChange}
                    className="hidden"
                  />
                  <div className="w-10 h-10 rounded-full bg-red-50 text-[#D92D20] flex items-center justify-center mx-auto mb-3">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-xs text-[#101828] mb-1">Unggah File CSV Akun Pengguna</h4>
                  <p className="text-[11px] text-[#667085] mb-4 max-w-md mx-auto">
                    Pilih file <code className="font-mono bg-zinc-200 px-1 py-0.5 rounded text-[10px]">.csv</code> dari komputer Anda untuk menambahkan banyak akun sekaligus.
                  </p>
                  
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => csvFileInputRef.current?.click()}
                      className="px-4 py-2 bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs font-bold rounded-lg shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Pilih File CSV...</span>
                    </button>
                    <button
                      type="button"
                      onClick={downloadCSVTemplate}
                      className="px-4 py-2 bg-white hover:bg-[#F2F4F7] text-[#344054] text-xs font-bold rounded-lg border border-[#D0D5DD] transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 text-[#D92D20]" />
                      <span>Unduh Template CSV Contoh</span>
                    </button>
                  </div>
                </div>

                {/* Raw CSV Text Paste Option */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-[#344054]">
                      Atau Paste Teks CSV Langsung:
                    </label>
                    <span className="text-[10px] text-[#667085]">Header: Nama, Email, Role, Jurusan, NISN/NIP, Kelas, Spesialisasi</span>
                  </div>
                  <textarea
                    rows={3}
                    value={csvRawText}
                    onChange={(e) => {
                      setCsvRawText(e.target.value);
                      if (e.target.value.trim()) {
                        parseAndSetCSVData(e.target.value);
                      }
                    }}
                    placeholder={`Nama Lengkap,Email,Role,Jurusan,NISN/NIP,Kelas,Spesialisasi DTP,Skills\nBudi Santoso,budi.santoso@smktelkom-sda.sch.id,siswa,SIJA,541221088,XII SIJA 1,Software Developer,React; TypeScript`}
                    className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs font-mono text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20"
                  />
                </div>

                {/* Live Preview Table of Parsed Accounts */}
                {csvPreviewRows.length > 0 && (
                  <div className="space-y-2 border-t border-[#E4E7EC] pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#101828] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#12B76A]" />
                        Preview {csvPreviewRows.length} Calon Akun Terbaca:
                      </span>
                      <button
                        type="button"
                        onClick={() => { setCsvPreviewRows([]); setCsvRawText(''); }}
                        className="text-[11px] text-[#D92D20] hover:underline cursor-pointer"
                      >
                        Bersihkan
                      </button>
                    </div>

                    <div className="max-h-48 overflow-y-auto border border-[#E4E7EC] rounded-lg">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-[#F8F9FA] text-[#667085] font-semibold sticky top-0 border-b border-[#E4E7EC]">
                          <tr>
                            <th className="px-3 py-2">Nama</th>
                            <th className="px-3 py-2">Email</th>
                            <th className="px-3 py-2">Role</th>
                            <th className="px-3 py-2">Jurusan</th>
                            <th className="px-3 py-2">NISN/NIP</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4E7EC]">
                          {csvPreviewRows.map((row, idx) => (
                            <tr key={idx} className="hover:bg-[#F9FAFB]">
                              <td className="px-3 py-1.5 font-bold text-[#101828]">{row.displayName}</td>
                              <td className="px-3 py-1.5 text-[#667085] font-mono text-[10px]">{row.email}</td>
                              <td className="px-3 py-1.5 uppercase font-bold text-[#D92D20] text-[10px]">{row.role}</td>
                              <td className="px-3 py-1.5 font-semibold text-[#344054]">{row.major || '-'}</td>
                              <td className="px-3 py-1.5 font-mono text-[#667085]">{row.studentId || row.teacherNip || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Modal Footer Actions for CSV */}
                <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#E4E7EC]">
                  <button
                    type="button"
                    onClick={() => setIsUserModalOpen(false)}
                    className="px-4 py-2 bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#344054] text-xs font-bold rounded-lg transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleImportCSVAccounts}
                    disabled={csvPreviewRows.length === 0}
                    className={`px-5 py-2 text-white text-xs font-bold rounded-lg transition-all shadow-xs flex items-center gap-1.5 cursor-pointer ${
                      csvPreviewRows.length > 0 ? 'bg-[#E52535] hover:bg-[#cf1d2d]' : 'bg-zinc-300 cursor-not-allowed'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Import {csvPreviewRows.length} Akun ke Sistem</span>
                  </button>
                </div>
              </div>
            ) : (
              /* TAB CONTENT 2: FORM MANUAL FORMULIR */
              <form onSubmit={handleSaveUser} className="space-y-4">
                {/* Role selector */}
                <div>
                  <label className="block text-xs font-bold text-[#344054] mb-1">Peran / Hak Akses</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'siswa', label: 'Siswa' },
                      { id: 'guru', label: 'Guru' },
                      { id: 'admin', label: 'Super Admin' }
                    ].map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setUserFormData({ ...userFormData, role: r.id as Role })}
                        className={`py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                          userFormData.role === r.id
                            ? 'bg-[#101828] text-white border-[#101828] shadow-xs'
                            : 'bg-[#F9FAFB] text-[#475467] border-[#D0D5DD] hover:bg-[#F2F4F7]'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#344054] mb-1">Nama Lengkap *</label>
                    <input
                      type="text"
                      required
                      value={userFormData.displayName}
                      onChange={(e) => setUserFormData({ ...userFormData, displayName: e.target.value })}
                      placeholder="Contoh: Muhammad Farhan"
                      className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#344054] mb-1">Email Sekolah *</label>
                    <input
                      type="email"
                      required
                      value={userFormData.email}
                      onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                      placeholder="nama@smktelkom-sda.sch.id"
                      className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20]"
                    />
                  </div>
                </div>

                {/* Jurusan & NISN / NIP */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#344054] mb-1">Jurusan</label>
                    <select
                      value={userFormData.major}
                      onChange={(e) => setUserFormData({ ...userFormData, major: e.target.value as Major })}
                      className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 cursor-pointer"
                    >
                      <option value="SIJA">SIJA (Sistem Informatika, Jaringan, dan Aplikasi)</option>
                      <option value="TJAT">TJAT (Teknik Jaringan Akses Telekomunikasi)</option>
                      <option value="RPL">RPL (Rekayasa Perangkat Lunak)</option>
                      <option value="TKJ">TKJ (Teknik Komputer dan Jaringan)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#344054] mb-1">
                      {userFormData.role === 'guru' ? 'NIP Guru' : 'NISN / NIS Siswa'}
                    </label>
                    <input
                      type="text"
                      value={userFormData.role === 'guru' ? userFormData.teacherNip : userFormData.studentId}
                      onChange={(e) => {
                        if (userFormData.role === 'guru') {
                          setUserFormData({ ...userFormData, teacherNip: e.target.value });
                        } else {
                          setUserFormData({ ...userFormData, studentId: e.target.value });
                        }
                      }}
                      placeholder={userFormData.role === 'guru' ? '198403152010011018' : '541221045'}
                      className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] font-mono focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20"
                    />
                  </div>
                </div>

                {/* Kelas & Spesialisasi DTP */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#344054] mb-1">Rombel / Angkatan</label>
                    <input
                      type="text"
                      value={userFormData.classGrade}
                      onChange={(e) => setUserFormData({ ...userFormData, classGrade: e.target.value })}
                      placeholder="Contoh: XII SIJA 1 / Angkatan 6"
                      className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#344054] mb-1">Spesialisasi DTP</label>
                    <select
                      value={userFormData.specialization}
                      onChange={(e) => setUserFormData({ ...userFormData, specialization: e.target.value })}
                      className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none cursor-pointer"
                    >
                      {DTP_CATEGORIES.map(c => (
                        <option key={c.code} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Skills */}
                <div>
                  <label className="block text-xs font-bold text-[#344054] mb-1">Skills (Pisahkan dengan koma)</label>
                  <input
                    type="text"
                    value={userFormData.skills}
                    onChange={(e) => setUserFormData({ ...userFormData, skills: e.target.value })}
                    placeholder="React, TypeScript, Docker, Mikrotik"
                    className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none"
                  />
                </div>

                {/* Preset Avatars */}
                <div>
                  <label className="block text-xs font-bold text-[#344054] mb-1.5">Pilih Avatar</label>
                  <div className="flex items-center gap-2 flex-wrap">
                    {PRESET_AVATARS.map((url, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setUserFormData({ ...userFormData, avatarUrl: url })}
                        className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all cursor-pointer ${
                          userFormData.avatarUrl === url
                            ? 'border-[#D92D20] scale-110 shadow-sm'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={url} alt={`Preset ${i}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bio */}
                <div>
                  <label className="block text-xs font-bold text-[#344054] mb-1">Bio Singkat</label>
                  <textarea
                    rows={2}
                    value={userFormData.bio}
                    onChange={(e) => setUserFormData({ ...userFormData, bio: e.target.value })}
                    placeholder="Deskripsi singkat profil pengguna..."
                    className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none"
                  />
                </div>

                {/* Modal Actions */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E4E7EC]">
                  <button
                    type="button"
                    onClick={() => setIsUserModalOpen(false)}
                    className="px-4 py-2 bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#344054] text-xs font-bold rounded-lg transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs font-bold rounded-lg transition-all shadow-xs cursor-pointer"
                  >
                    {editingUser ? 'Simpan Perubahan' : 'Tambah Akun Manual'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          [MODAL: TAMBAH / EDIT PRESTASI]
         ========================================================================= */}
      {isPrestasiModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-xl w-full p-6 shadow-2xl border border-[#E4E7EC] my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[#E4E7EC] mb-4">
              <div>
                <h3 className="font-bold text-base text-[#101828]">
                  {editingPrestasi ? 'Edit Prestasi Siswa' : 'Daftarkan Prestasi Siswa Baru'}
                </h3>
                <p className="text-xs text-[#667085]">Catat capaian kompetisi untuk direktori sekolah dan Living CV siswa</p>
              </div>
              <button 
                onClick={() => setIsPrestasiModalOpen(false)}
                className="p-1.5 text-[#98A2B3] hover:text-[#101828] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePrestasi} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-[#344054] mb-1">Judul Lomba / Prestasi *</label>
                <input
                  type="text"
                  required
                  value={prestasiFormData.title}
                  onChange={(e) => setPrestasiFormData({ ...prestasiFormData, title: e.target.value })}
                  placeholder="Contoh: Juara 1 LKS Web Technologies Nasional"
                  className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#D92D20]/20 focus:border-[#D92D20]"
                />
              </div>

              {/* Badge & Tingkat */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#344054] mb-1">Peringkat / Badge *</label>
                  <input
                    type="text"
                    required
                    value={prestasiFormData.badge}
                    onChange={(e) => setPrestasiFormData({ ...prestasiFormData, badge: e.target.value })}
                    placeholder="Contoh: JUARA 1, MEDALI EMAS"
                    className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#344054] mb-1">Tingkat Prestasi</label>
                  <select
                    value={prestasiFormData.level}
                    onChange={(e) => setPrestasiFormData({ ...prestasiFormData, level: e.target.value as any })}
                    className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none"
                  >
                    <option value="Internasional">Internasional</option>
                    <option value="Nasional">Nasional</option>
                    <option value="Provinsi">Provinsi</option>
                    <option value="Kabupaten/Kota">Kabupaten/Kota</option>
                  </select>
                </div>
              </div>

              {/* Student Name & Class */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#344054] mb-1">Nama Siswa Peraih *</label>
                  <input
                    type="text"
                    required
                    value={prestasiFormData.authorName}
                    onChange={(e) => setPrestasiFormData({ ...prestasiFormData, authorName: e.target.value })}
                    placeholder="Nama siswa..."
                    className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#344054] mb-1">Kelas / Rombel</label>
                  <input
                    type="text"
                    value={prestasiFormData.authorClass}
                    onChange={(e) => setPrestasiFormData({ ...prestasiFormData, authorClass: e.target.value })}
                    placeholder="XII SIJA 1"
                    className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none"
                  />
                </div>
              </div>

              {/* Organizer & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#344054] mb-1">Penyelenggara Lomba</label>
                  <input
                    type="text"
                    value={prestasiFormData.organizer}
                    onChange={(e) => setPrestasiFormData({ ...prestasiFormData, organizer: e.target.value })}
                    placeholder="Kemendikbudristek / Telkom University"
                    className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#344054] mb-1">Waktu / Bulan Tahun</label>
                  <input
                    type="text"
                    value={prestasiFormData.date}
                    onChange={(e) => setPrestasiFormData({ ...prestasiFormData, date: e.target.value })}
                    placeholder="Oktober 2026"
                    className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-[#344054] mb-1">Deskripsi Prestasi</label>
                <textarea
                  rows={2}
                  value={prestasiFormData.description}
                  onChange={(e) => setPrestasiFormData({ ...prestasiFormData, description: e.target.value })}
                  placeholder="Jelaskan kompetisi dan karya yang mengantarkan raihan prestasi ini..."
                  className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] focus:outline-none"
                />
              </div>

              {/* Certificate Image URL */}
              <div>
                <label className="block text-xs font-bold text-[#344054] mb-1">URL Foto Piagam / Sertifikat</label>
                <input
                  type="text"
                  value={prestasiFormData.image}
                  onChange={(e) => setPrestasiFormData({ ...prestasiFormData, image: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#D0D5DD] rounded-lg text-xs text-[#101828] font-mono focus:outline-none"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E4E7EC]">
                <button
                  type="button"
                  onClick={() => setIsPrestasiModalOpen(false)}
                  className="px-4 py-2 bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#344054] text-xs font-bold rounded-lg transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs font-bold rounded-lg transition-all shadow-xs"
                >
                  {editingPrestasi ? 'Simpan Perubahan' : 'Daftarkan Prestasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          [MODAL: DELETE USER CONFIRMATION (IFRAME SAFE)]
         ========================================================================= */}
      {deleteUserTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-[#E4E7EC] animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-[#D92D20] border border-red-200/80 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 stroke-[2]" />
            </div>
            <h3 className="font-bold text-base text-[#101828]">Hapus Akun Pengguna?</h3>
            <p className="text-xs text-[#667085] mt-1.5 leading-relaxed">
              Anda yakin ingin menghapus akun <span className="font-bold text-[#101828]">{deleteUserTarget.displayName}</span> ({deleteUserTarget.email})? Tindakan ini akan menghapus akses masuk dan portofolio akun dari daftar aktif.
            </p>
            <div className="flex items-center justify-end gap-2 mt-6">
              <button
                onClick={() => setDeleteUserTarget(null)}
                className="px-4 py-2 bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#344054] text-xs font-bold rounded-lg transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDeleteUser}
                className="px-4 py-2 bg-[#D92D20] hover:bg-[#b91c1c] text-white text-xs font-bold rounded-lg transition-all shadow-xs cursor-pointer"
              >
                Hapus Akun
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          [MODAL: DELETE PROJECT CONFIRMATION (IFRAME SAFE)]
         ========================================================================= */}
      {deleteProjectTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-[#E4E7EC] animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-[#D92D20] border border-red-200/80 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 stroke-[2]" />
            </div>
            <h3 className="font-bold text-base text-[#101828]">Hapus Karya Proyek?</h3>
            <p className="text-xs text-[#667085] mt-1.5 leading-relaxed">
              Anda yakin ingin menghapus proyek <span className="font-bold text-[#101828]">{deleteProjectTarget.title}</span> karya {deleteProjectTarget.authorName}? Proyek ini tidak akan lagi tampil di galeri publik maupun portofolio siswa.
            </p>
            <div className="flex items-center justify-end gap-2 mt-6">
              <button
                onClick={() => setDeleteProjectTarget(null)}
                className="px-4 py-2 bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#344054] text-xs font-bold rounded-lg transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDeleteProject}
                className="px-4 py-2 bg-[#D92D20] hover:bg-[#b91c1c] text-white text-xs font-bold rounded-lg transition-all shadow-xs cursor-pointer"
              >
                Hapus Proyek
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          [MODAL: DELETE PRESTASI CONFIRMATION (IFRAME SAFE)]
         ========================================================================= */}
      {deletePrestasiTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-[#E4E7EC] animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-[#D92D20] border border-red-200/80 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 stroke-[2]" />
            </div>
            <h3 className="font-bold text-base text-[#101828]">Hapus Rekam Prestasi?</h3>
            <p className="text-xs text-[#667085] mt-1.5 leading-relaxed">
              Anda yakin ingin menghapus catatan prestasi <span className="font-bold text-[#101828]">{deletePrestasiTarget.title}</span> peraih {deletePrestasiTarget.authorName}?
            </p>
            <div className="flex items-center justify-end gap-2 mt-6">
              <button
                onClick={() => setDeletePrestasiTarget(null)}
                className="px-4 py-2 bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#344054] text-xs font-bold rounded-lg transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDeletePrestasi}
                className="px-4 py-2 bg-[#D92D20] hover:bg-[#b91c1c] text-white text-xs font-bold rounded-lg transition-all shadow-xs cursor-pointer"
              >
                Hapus Prestasi
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
