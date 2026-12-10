import React, { useState, useMemo, lazy, Suspense } from 'react';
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
import { Project, ProjectStatus, Major, UserProfile, Role, ProjectCategory } from '../types';
import { useProjects } from '../context/ProjectContext';
import { useAuth } from '../context/AuthContext';
import { useAllUsers, createAccount, generatePassword, downloadCsv } from '../context/accounts';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { AdminControlTab, ControlTarget } from './admin/AdminControlTab';
import { AdminUsersTab, UserRoleTab } from './admin/AdminUsersTab';
import { AdminModerationTab, ModerationKind } from './admin/AdminModerationTab';
import { AdminPublicTab } from './admin/AdminPublicTab';
const AdminAnalyticsTab = lazy(() => import('./admin/AdminAnalyticsTab')); // keeps recharts out of the main bundle
import { sendPasswordResetEmail } from 'firebase/auth';
import { useAchievements } from '../context/AchievementContext';
import { NavPageTab } from './Navbar';
import { PrestasiItem } from './StudentPrestasiSection';
import telkomBrandLogo from '../assets/images/assets/aistudio/telkom_schools_brand.png';

export type SuperAdminTab = 'overview' | 'analytics' | 'accounts' | 'moderation' | 'public' | 'masterdata';

interface AdminConsoleProps {
  onSelectProject: (project: Project) => void;
  onOpenReportCard: (project: Project) => void;
  onNavigateTab?: (tab: NavPageTab) => void;
  prestasiList?: PrestasiItem[];
  onSelectPrestasi?: (item: PrestasiItem) => void;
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

export const AdminConsole: React.FC<AdminConsoleProps> = ({
  onSelectProject,
  onOpenReportCard,
  onNavigateTab,
  prestasiList = [],
  onSelectPrestasi
}) => {
  const { activePersona, signOut } = useAuth();
  const { projects, deleteProject, toggleFeatured } = useProjects();
  const { achievements, deleteAchievement } = useAchievements();

  const [activeTab, setActiveTab] = useState<SuperAdminTab>('overview');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // All accounts, live from Firestore.
  const managedUsers = useAllUsers();

  // Opens the tab behind a Pusat Kontrol item with its list pre-filtered.
  const handleControlNavigate = (target: ControlTarget) => {
    if (target.tab === 'accounts') {
      setRoleFilter(target.role ?? 'siswa');
    } else if (target.tab === 'moderation') {
      setModerationKind(target.kind);
      setModerationStatus(target.status ?? 'all');
      setModerationDtp(target.dtp ?? 'all');
    }
    setActiveTab(target.tab);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // -------------------------------------------------------------
  // Filter States
  // -------------------------------------------------------------
  // Accounts
  const [roleFilter, setRoleFilter] = useState<UserRoleTab>('siswa');

  // Moderasi
  const [moderationKind, setModerationKind] = useState<ModerationKind>('karya');
  const [moderationStatus, setModerationStatus] = useState<'all' | Exclude<ProjectStatus, 'draft'>>('all');
  const [moderationDtp, setModerationDtp] = useState('all');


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
    specialization: 'Software Developer'
  });

  // Safe Delete User Confirmation Modal
  const [deleteUserTarget, setDeleteUserTarget] = useState<UserProfile | null>(null);

  // Safe Delete Project Confirmation Modal
  const [deleteProjectTarget, setDeleteProjectTarget] = useState<Project | null>(null);

  // Prestasi Modal (Create / Edit)
  // Safe Delete Prestasi Confirmation Modal
  const [deletePrestasiTarget, setDeletePrestasiTarget] = useState<{ id: string; title: string } | null>(null);

  // -------------------------------------------------------------
  // Filtered Data Computations
  // -------------------------------------------------------------

  // Ecosystem Metrics
  const totalStudents = managedUsers.filter(u => u.role === 'siswa').length;
  const totalTeachers = managedUsers.filter(u => u.role === 'guru').length;
  const totalProjects = projects.length;
  const approvedProjects = projects.filter(p => p.status === 'approved').length;
  const inReviewProjects = projects.filter(p => p.status === 'in_review').length;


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
        const majorStr = (cols[3] || '').toUpperCase();
        parsedRows.push({
          uid: `preview_${i}`, // real uid is assigned when the account is created
          displayName: cols[0],
          email: cols[1].toLowerCase(),
          role,
          major: majorStr === 'TJAT' ? 'TJAT' : majorStr === 'SIJA' ? 'SIJA' : undefined,
          batch: cols[4] || undefined,
          specialization: cols[5] || undefined,
          skills: []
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
    // DTP kosong untuk siswa kelas 10 (belum memilih DTP).
    const templateContent = `Nama Lengkap,Email,Role,Jurusan,Angkatan,DTP
Nama Siswa,nama.siswa@smktelkom-sda.sch.id,siswa,SIJA,Angkatan 9,Software Developer
Nama Siswa Kelas 10,nama.siswa10@smktelkom-sda.sch.id,siswa,TJAT,Angkatan 10,
Nama Guru,nama.guru@smktelkom-sda.sch.id,guru,SIJA,,`;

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

  // Creates each account with a random initial password, then downloads one CSV with the
  // credentials for the admin to distribute. Passwords are never stored by the platform.
  const [isImporting, setIsImporting] = useState(false);
  const createAccountsAndDownload = async (rows: UserProfile[]) => {
    const existing = new Set(managedUsers.map(u => u.email.toLowerCase()));
    const result: string[][] = [['Nama Lengkap', 'Email', 'Password Awal', 'Status']];
    let created = 0;
    for (const { uid: _preview, ...profile } of rows) {
      if (existing.has(profile.email)) {
        result.push([profile.displayName, profile.email, '', 'Dilewati: email sudah terdaftar']);
        continue;
      }
      const password = generatePassword();
      try {
        await createAccount(profile, password);
        result.push([profile.displayName, profile.email, password, 'Dibuat']);
        created++;
      } catch (err: any) {
        const reason = err?.code === 'auth/email-already-in-use' ? 'email sudah punya akun login'
          : err?.code === 'auth/invalid-email' ? 'format email tidak valid'
          : err?.code === 'auth/too-many-requests' ? 'batas pembuatan akun tercapai, coba lagi nanti'
          : 'gagal dibuat';
        result.push([profile.displayName, profile.email, '', `Gagal: ${reason}`]);
      }
    }
    downloadCsv(`akun_showcase_${new Date().toISOString().slice(0, 10)}.csv`, result);
    return created;
  };

  const handleImportCSVAccounts = async () => {
    if (csvPreviewRows.length === 0) {
      showToast('Belum ada data calon akun yang terbaca dari CSV.');
      return;
    }
    setIsImporting(true);
    const created = await createAccountsAndDownload(csvPreviewRows);
    setIsImporting(false);
    showToast(`${created} dari ${csvPreviewRows.length} akun dibuat. File berisi password awal sudah diunduh, bagikan ke masing-masing siswa.`);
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
      studentId: '',
      teacherNip: '',
      classGrade: '',
      specialization: ''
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
      classGrade: user.batch || '',
      specialization: user.specialization || ''
    });
    setIsUserModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userFormData.displayName.trim() || !userFormData.email.trim()) {
      showToast('Mohon lengkapi nama dan email pengguna.');
      return;
    }
    const fields = {
      displayName: userFormData.displayName.trim(),
      role: userFormData.role,
      major: userFormData.major,
      batch: userFormData.classGrade.trim(), // form field "Angkatan"
      specialization: userFormData.specialization // '' = belum DTP (kelas 10)
    };

    try {
      if (editingUser) {
        // Email is the login identity; changing it needs a new account.
        await updateDoc(doc(db, 'users', editingUser.uid), fields);
        showToast(`Data akun "${fields.displayName}" berhasil diperbarui.`);
      } else {
        const created = await createAccountsAndDownload([
          { uid: 'new', email: userFormData.email.trim().toLowerCase(), skills: [], ...fields }
        ]);
        showToast(created ? `Akun "${fields.displayName}" dibuat. Password awal ada di file yang diunduh.` : 'Akun tidak dibuat, lihat keterangan di file yang diunduh.');
      }
      setIsUserModalOpen(false);
    } catch {
      showToast('Gagal menyimpan akun. Periksa koneksi lalu coba lagi.');
    }
  };

  // Only accounts without karya or prestasi can be deleted, so no public work loses its author.
  const handleRequestDeleteUser = (user: UserProfile) => {
    const karya = projects.filter(p => p.authorId === user.uid || p.teamMembers?.some(m => m.id === user.uid)).length;
    const prestasi = achievements.filter(a => a.authorId === user.uid).length;
    if (karya || prestasi) {
      showToast(`"${user.displayName}" punya ${karya} karya dan ${prestasi} prestasi, jadi tidak bisa dihapus.`);
      return;
    }
    setDeleteUserTarget(user);
  };

  const handleResetPassword = async (user: UserProfile) => {
    try {
      await sendPasswordResetEmail(auth, user.email);
      showToast(`Email reset password dikirim ke ${user.email}.`);
    } catch {
      showToast('Gagal mengirim email reset password. Coba lagi.');
    }
  };

  const handleConfirmDeleteUser = async () => {
    if (!deleteUserTarget) return;
    if (deleteUserTarget.role === 'admin') {
      showToast('Akun admin tidak dapat dihapus dari sini.');
      setDeleteUserTarget(null);
      return;
    }
    try {
      // Removing the profile revokes access: login requires a profile document.
      await deleteDoc(doc(db, 'users', deleteUserTarget.uid));
      showToast(`Akun "${deleteUserTarget.displayName}" berhasil dihapus.`);
    } catch {
      showToast('Gagal menghapus akun.');
    }
    setDeleteUserTarget(null);
  };

  // -------------------------------------------------------------
  // Prestasi Management Actions
  // -------------------------------------------------------------
  const handleConfirmDeletePrestasi = async () => {
    if (!deletePrestasiTarget) return;
    await deleteAchievement(deletePrestasiTarget.id);
    showToast(`Prestasi "${deletePrestasiTarget.title}" berhasil dihapus.`);
    setDeletePrestasiTarget(null);
  };

  // -------------------------------------------------------------
  // Project Delete Confirmation
  // -------------------------------------------------------------
  const handleConfirmDeleteProject = async () => {
    if (!deleteProjectTarget) return;
    await deleteProject(deleteProjectTarget.id);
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
    <div className="min-h-screen bg-[#F8F9FA] text-zinc-900 flex flex-col font-sans">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 text-white px-4 py-3 rounded-card shadow-xl flex items-center gap-3 border border-white/10 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className="w-6 h-6 rounded-full bg-[#12B76A] flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
          </div>
          <span className="text-xs font-medium">{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
          [FLOATING VERTICAL ICON DOCK SIDEBAR (Matching Other Dashboards)]
         ========================================================================= */}
      <aside className="fixed left-5 top-5 bottom-5 w-[72px] bg-brand border border-brand-pressed rounded-panel flex flex-col items-center justify-between py-5 z-40 hidden lg:flex shadow-md">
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
          <div className="absolute left-[78px] top-2 hidden group-hover:flex items-center z-50 bg-white text-zinc-900 border border-zinc-200 text-xs font-bold px-3 py-1.5 rounded-card shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
            SMK Telkom Sidoarjo
          </div>
        </div>

        {/* Navigation Menus */}
        <nav className="flex flex-col items-center gap-3">
          {[
            { id: 'overview' as SuperAdminTab, label: 'Pusat Kontrol', icon: LayoutDashboard },
            { id: 'analytics' as SuperAdminTab, label: 'Analitik', icon: BarChart3 },
            { id: 'accounts' as SuperAdminTab, label: 'Pengguna', icon: Users, badge: managedUsers.length },
            { id: 'moderation' as SuperAdminTab, label: 'Moderasi Konten', icon: FolderGit2, badge: inReviewProjects + achievements.filter(a => a.status === 'in_review').length },
            { id: 'public' as SuperAdminTab, label: 'Tampilan Publik', icon: Star },
            { id: 'masterdata' as SuperAdminTab, label: 'Master Data & Export', icon: ShieldCheck }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <div key={item.id} className="relative group flex items-center">
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`w-[44px] h-[44px] rounded-card flex items-center justify-center transition-all cursor-pointer relative ${
                    isActive
                      ? 'bg-white shadow-md text-brand scale-105'
                      : 'text-white/80 hover:text-white hover:bg-white/10 border border-transparent'
                  }`}
                >
                  <Icon className={`w-5 h-5 stroke-[2] ${isActive ? 'text-brand' : 'text-white'}`} />
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-amber-400 text-amber-950 font-bold text-xs rounded-full flex items-center justify-center shadow-xs">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
                <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-zinc-900 border border-zinc-200 text-xs font-bold px-3 py-1.5 rounded-card shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                  {item.label}
                </div>
              </div>
            );
          })}

          {/* Quick Back to Public Home */}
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

        {/* Bottom Actions */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative group flex items-center">
            <button
              onClick={async () => {
                await signOut();
                if (onNavigateTab) onNavigateTab('beranda');
              }}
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
      <div className="lg:hidden flex items-center justify-between bg-brand text-white p-4 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 flex items-center justify-center">
            <img src="/assets/aistudio/image_1__Traced__e4108878.png" alt="Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider block leading-none">Super Admin</span>
            <span className="text-xs text-white/80 font-mono">Showcase SKADA</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onNavigateTab && onNavigateTab('beranda')}
            className="p-2 rounded-control bg-white/10 text-white text-xs font-medium flex items-center gap-1"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </button>
        </div>
      </div>

      {/* Mobile Sub-Nav Pill */}
      <div className="lg:hidden flex overflow-x-auto gap-2 p-2.5 bg-white border-b border-zinc-200 sticky top-[60px] z-30">
        {[
          { id: 'overview' as SuperAdminTab, label: 'Pusat Kontrol' },
          { id: 'analytics' as SuperAdminTab, label: 'Analitik' },
          { id: 'accounts' as SuperAdminTab, label: `Pengguna (${managedUsers.length})` },
          { id: 'moderation' as SuperAdminTab, label: 'Moderasi' },
          { id: 'public' as SuperAdminTab, label: 'Tampilan Publik' },
          { id: 'masterdata' as SuperAdminTab, label: 'Master Data' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded-card text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-brand text-white shadow-xs'
                : 'bg-zinc-100 text-zinc-600'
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
            <AdminControlTab users={managedUsers} projects={projects} achievements={achievements} onNavigate={handleControlNavigate} />
          )}

          {activeTab === 'analytics' && (
            <Suspense fallback={<div className="h-96 rounded-card border border-zinc-200 bg-white animate-pulse" aria-label="Memuat analitik" />}>
              <AdminAnalyticsTab users={managedUsers} projects={projects} achievements={achievements} />
            </Suspense>
          )}

          {/* =========================================================================
              TAB 2: KELOLA AKUN (GURU, SISWA, ADMIN)
             ========================================================================= */}
          {activeTab === 'accounts' && (
            <AdminUsersTab
              users={managedUsers}
              projects={projects}
              achievements={achievements}
              role={roleFilter}
              onRoleChange={setRoleFilter}
              onAdd={() => handleOpenAddUserModal('csv')}
              onExport={exportUsersCSV}
              onEdit={handleOpenEditUserModal}
              onResetPassword={handleResetPassword}
              onDelete={handleRequestDeleteUser}
            />
          )}

          {activeTab === 'moderation' && (
            <AdminModerationTab
              projects={projects}
              achievements={achievements}
              kind={moderationKind}
              onKindChange={(k) => { setModerationKind(k); setModerationStatus('all'); }}
              status={moderationStatus}
              onStatusChange={setModerationStatus}
              dtp={moderationDtp}
              onDtpChange={setModerationDtp}
              onOpenProject={onSelectProject}
              onOpenReport={onOpenReportCard}
              onDeleteProject={setDeleteProjectTarget}
              onOpenPrestasi={(a) => {
                const item = prestasiList.find((x) => x.id === a.id);
                if (item && onSelectPrestasi) onSelectPrestasi(item);
              }}
              onDeletePrestasi={(a) => setDeletePrestasiTarget({ id: a.id, title: a.title })}
            />
          )}

          {activeTab === 'public' && (
            <AdminPublicTab
              projects={projects}
              onOpenProject={onSelectProject}
              onToggle={async (p) => {
                await toggleFeatured(p.id);
                showToast(p.isFeatured ? `"${p.title}" dilepas dari Karya Pilihan.` : `"${p.title}" dijadikan Karya Pilihan.`);
              }}
            />
          )}

          {/* =========================================================================
              TAB 5: MASTER DATA & EXPORT
             ========================================================================= */}
          {activeTab === 'masterdata' && (
            <div className="space-y-8">
              
              {/* Export System Hub */}
              <div className="bg-white rounded-card border border-zinc-200 p-6 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-zinc-200">
                  <div>
                    <h2 className="font-bold text-base text-zinc-900">Pusat Ekspor & Laporan Institusi</h2>
                    <p className="text-xs text-zinc-500">Unduh rekapitulasi data lengkap untuk keperluan akreditasi, laporan Dapodik, dan portofolio SMK PK.</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-100 text-zinc-800 text-xs font-bold rounded-control border border-zinc-200">
                    <Database className="w-3.5 h-3.5 text-brand" />
                    Database Live & Synchronized
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-[#F8F9FA] rounded-control border border-zinc-200 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-xs text-zinc-900">Data Seluruh Akun</h3>
                      <p className="text-xs text-zinc-500 mt-1">Rekap profil {managedUsers.length} siswa, guru, dan admin.</p>
                    </div>
                    <button
                      onClick={exportUsersCSV}
                      className="mt-4 w-full py-2 bg-white hover:bg-zinc-100 text-xs font-bold text-zinc-700 rounded-control border border-zinc-300 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-zinc-700" />
                      Download CSV Akun
                    </button>
                  </div>

                  <div className="p-4 bg-[#F8F9FA] rounded-control border border-zinc-200 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-xs text-zinc-900">Data Portofolio Proyek</h3>
                      <p className="text-xs text-zinc-500 mt-1">Rekapitulasi {projects.length} proyek karya inovasi PjBL.</p>
                    </div>
                    <button
                      onClick={exportProjectsCSV}
                      className="mt-4 w-full py-2 bg-white hover:bg-zinc-100 text-xs font-bold text-zinc-700 rounded-control border border-zinc-300 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-brand" />
                      Download CSV Proyek
                    </button>
                  </div>

                  <div className="p-4 bg-[#F8F9FA] rounded-control border border-zinc-200 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-xs text-zinc-900">Rekap Prestasi Siswa</h3>
                      <p className="text-xs text-zinc-500 mt-1">Daftar {prestasiList.length} raihan piala lomba resmi.</p>
                    </div>
                    <button
                      onClick={exportPrestasiCSV}
                      className="mt-4 w-full py-2 bg-white hover:bg-zinc-100 text-xs font-bold text-zinc-700 rounded-control border border-zinc-300 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-zinc-700" />
                      Download CSV Prestasi
                    </button>
                  </div>

                  <div className="p-4 bg-red-50 rounded-control border border-red-200/80 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-xs text-brand">Full Ecosystem JSON</h3>
                      <p className="text-xs text-[#B42318] mt-1">Cadangkan seluruh database & konfigurasi sistem.</p>
                    </div>
                    <button
                      onClick={exportAllJSON}
                      className="mt-4 w-full py-2 bg-brand hover:bg-[#b42318] text-xs font-bold text-white rounded-control flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-white" />
                      Backup Master JSON
                    </button>
                  </div>
                </div>
              </div>

              {/* 9 Digital Talent Program Tracks & Lead Mentors */}
              <div className="bg-white rounded-card border border-zinc-200 p-6 shadow-2xs">
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-zinc-200">
                  <div>
                    <h3 className="font-bold text-sm text-zinc-900">
                      Struktur 9 Peminatan Digital Talent Program (DTP) & Guru Pengampu
                    </h3>
                    <p className="text-xs text-zinc-500">
                      Standarisasi link and match kurikulum industri SMK Telkom Sidoarjo
                    </p>
                  </div>
                  <span className="font-mono text-xs text-zinc-500">Tahun Ajaran 2024/2025</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {DTP_CATEGORIES.map((cat) => {
                    const studentCount = managedUsers.filter(u => u.specialization === cat.name).length;
                    const projectCount = projects.filter(p => p.category === cat.name).length;

                    return (
                      <div key={cat.code} className="p-4 bg-[#F8F9FA] rounded-control border border-zinc-200">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-zinc-900 text-white">
                            {cat.code}
                          </span>
                          <span className="text-xs font-mono font-semibold text-brand">
                            {studentCount} Siswa • {projectCount} Karya
                          </span>
                        </div>
                        <h4 className="font-bold text-xs text-zinc-900 mb-1">{cat.name}</h4>
                        <div className="pt-2 mt-2 border-t border-zinc-200 text-xs">
                          <p className="text-xs text-zinc-500">Lead Mentor / Asesor:</p>
                          <p className="font-semibold text-zinc-900 text-xs">{cat.lead}</p>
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
          <div className="bg-white rounded-card max-w-2xl w-full p-6 shadow-2xl border border-zinc-200 my-8 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 mb-4">
              <div>
                <h3 className="font-bold text-base text-zinc-900">
                  {editingUser ? 'Edit Akun Pengguna' : userModalTab === 'csv' ? 'Tambah Akun Masal via CSV' : 'Tambah Akun Pengguna Baru'}
                </h3>
                <p className="text-xs text-zinc-500">
                  {editingUser ? 'Perbarui identitas & peranan pengguna' : 'Unggah file CSV atau isi formulir untuk menambahkan akun'}
                </p>
              </div>
              <button 
                onClick={() => setIsUserModalOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-control cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mode Tabs (Only shown when adding new users, not when editing) */}
            {!editingUser && (
              <div className="flex items-center gap-2 mb-5 p-1 bg-zinc-100 rounded-control">
                <button
                  type="button"
                  onClick={() => setUserModalTab('csv')}
                  className={`flex-1 py-2 px-3 rounded-control text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    userModalTab === 'csv'
                      ? 'bg-white text-brand shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Import via File CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setUserModalTab('manual')}
                  className={`flex-1 py-2 px-3 rounded-control text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    userModalTab === 'manual'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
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
                <div className="p-5 border-2 border-dashed border-zinc-300 hover:border-brand rounded-card bg-zinc-50 text-center transition-all">
                  <input
                    ref={csvFileInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleCSVFileChange}
                    className="hidden"
                  />
                  <div className="w-10 h-10 rounded-full bg-red-50 text-brand flex items-center justify-center mx-auto mb-3">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-xs text-zinc-900 mb-1">Unggah File CSV Akun Pengguna</h4>
                  <p className="text-xs text-zinc-500 mb-4 max-w-md mx-auto">
                    Pilih file <code className="font-mono bg-zinc-200 px-1 py-0.5 rounded text-xs">.csv</code> dari komputer Anda untuk menambahkan banyak akun sekaligus.
                  </p>
                  
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => csvFileInputRef.current?.click()}
                      className="px-4 py-2 bg-brand hover:bg-brand-hover text-white text-xs font-bold rounded-control shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Pilih File CSV...</span>
                    </button>
                    <button
                      type="button"
                      onClick={downloadCSVTemplate}
                      className="px-4 py-2 bg-white hover:bg-zinc-100 text-zinc-700 text-xs font-bold rounded-control border border-zinc-300 transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 text-brand" />
                      <span>Unduh Template CSV Contoh</span>
                    </button>
                  </div>
                </div>

                {/* Raw CSV Text Paste Option */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-zinc-700">
                      Atau Paste Teks CSV Langsung:
                    </label>
                    <span className="text-xs text-zinc-500">Header: Nama, Email, Role, Jurusan, Angkatan, DTP</span>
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
                    placeholder={`Nama Lengkap,Email,Role,Jurusan,Angkatan,DTP\nNama Siswa,nama.siswa@smktelkom-sda.sch.id,siswa,SIJA,Angkatan 9,Software Developer`}
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-control text-xs font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-brand/20"
                  />
                </div>

                {/* Live Preview Table of Parsed Accounts */}
                {csvPreviewRows.length > 0 && (
                  <div className="space-y-2 border-t border-zinc-200 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#12B76A]" />
                        Preview {csvPreviewRows.length} Calon Akun Terbaca:
                      </span>
                      <button
                        type="button"
                        onClick={() => { setCsvPreviewRows([]); setCsvRawText(''); }}
                        className="text-xs text-brand hover:underline cursor-pointer"
                      >
                        Bersihkan
                      </button>
                    </div>

                    <div className="max-h-48 overflow-y-auto border border-zinc-200 rounded-control">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#F8F9FA] text-zinc-500 font-semibold sticky top-0 border-b border-zinc-200">
                          <tr>
                            <th className="px-3 py-2">Nama</th>
                            <th className="px-3 py-2">Email</th>
                            <th className="px-3 py-2">Role</th>
                            <th className="px-3 py-2">Jurusan</th>
                            <th className="px-3 py-2">NISN/NIP</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200">
                          {csvPreviewRows.map((row, idx) => (
                            <tr key={idx} className="hover:bg-zinc-50">
                              <td className="px-3 py-1.5 font-bold text-zinc-900">{row.displayName}</td>
                              <td className="px-3 py-1.5 text-zinc-500 font-mono text-xs">{row.email}</td>
                              <td className="px-3 py-1.5 uppercase font-bold text-brand text-xs">{row.role}</td>
                              <td className="px-3 py-1.5 font-semibold text-zinc-700">{row.major || '-'}</td>
                              <td className="px-3 py-1.5 font-mono text-zinc-500">{row.studentId || row.teacherNip || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Modal Footer Actions for CSV */}
                <div className="flex items-center justify-end gap-2 pt-4 border-t border-zinc-200">
                  <button
                    type="button"
                    onClick={() => setIsUserModalOpen(false)}
                    className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold rounded-control transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleImportCSVAccounts}
                    disabled={csvPreviewRows.length === 0 || isImporting}
                    className={`px-5 py-2 text-white text-xs font-bold rounded-control transition-all shadow-xs flex items-center gap-1.5 cursor-pointer ${
                      csvPreviewRows.length > 0 ? 'bg-brand hover:bg-brand-hover' : 'bg-zinc-300 cursor-not-allowed'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{isImporting ? 'Membuat akun…' : `Buat ${csvPreviewRows.length} Akun & Unduh Password`}</span>
                  </button>
                </div>
              </div>
            ) : (
              /* TAB CONTENT 2: FORM MANUAL FORMULIR */
              <form onSubmit={handleSaveUser} className="space-y-4">
                {/* Role selector */}
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Peran / Hak Akses</label>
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
                        className={`py-2 rounded-control text-xs font-bold border transition-all cursor-pointer ${
                          userFormData.role === r.id
                            ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs'
                            : 'bg-zinc-50 text-zinc-600 border-zinc-300 hover:bg-zinc-100'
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
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Nama Lengkap *</label>
                    <input
                      type="text"
                      required
                      value={userFormData.displayName}
                      onChange={(e) => setUserFormData({ ...userFormData, displayName: e.target.value })}
                      placeholder="Contoh: Muhammad Farhan"
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-control text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Email Sekolah *</label>
                    <input
                      type="email"
                      required
                      value={userFormData.email}
                      onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                      placeholder="nama@smktelkom-sda.sch.id"
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-control text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                    />
                  </div>
                </div>

                {/* Jurusan & NISN / NIP */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Jurusan</label>
                    <select
                      value={userFormData.major}
                      onChange={(e) => setUserFormData({ ...userFormData, major: e.target.value as Major })}
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-control text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-brand/20 cursor-pointer"
                    >
                      <option value="SIJA">SIJA (Sistem Informatika, Jaringan, dan Aplikasi)</option>
                      <option value="TJAT">TJAT (Teknik Jaringan Akses Telekomunikasi)</option>
                    </select>
                  </div>
                </div>

                {/* Kelas & Spesialisasi DTP */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Angkatan</label>
                    <input
                      type="text"
                      value={userFormData.classGrade}
                      onChange={(e) => setUserFormData({ ...userFormData, classGrade: e.target.value })}
                      placeholder="Contoh: Angkatan 9"
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-control text-xs text-zinc-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">{userFormData.role === 'guru' ? 'Bidang tugas' : 'DTP'}</label>
                    <select
                      value={userFormData.specialization}
                      onChange={(e) => setUserFormData({ ...userFormData, specialization: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-control text-xs text-zinc-900 focus:outline-none cursor-pointer"
                    >
                      <option value="">{userFormData.role === 'guru' ? 'Pilih bidang' : 'Belum DTP (kelas 10)'}</option>
                      {DTP_CATEGORIES.map(c => (
                        <option key={c.code} value={c.name}>{c.name}</option>
                      ))}
                      {userFormData.role === 'guru' && <option value="Kesiswaan">Kesiswaan (validasi prestasi)</option>}
                    </select>
                  </div>
                </div>

                {/* Modal Actions */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200">
                  <button
                    type="button"
                    onClick={() => setIsUserModalOpen(false)}
                    className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold rounded-control transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-brand hover:bg-brand-hover text-white text-xs font-bold rounded-control transition-all shadow-xs cursor-pointer"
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
          [MODAL: DELETE USER CONFIRMATION (IFRAME SAFE)]
         ========================================================================= */}
      {deleteUserTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-card max-w-md w-full p-6 shadow-2xl border border-zinc-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-card bg-red-50 text-brand border border-red-200/80 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 stroke-[2]" />
            </div>
            <h3 className="font-bold text-base text-zinc-900">Hapus Akun Pengguna?</h3>
            <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
              Anda yakin ingin menghapus akun <span className="font-bold text-zinc-900">{deleteUserTarget.displayName}</span> ({deleteUserTarget.email})? Tindakan ini akan menghapus akses masuk dan portofolio akun dari daftar aktif.
            </p>
            <div className="flex items-center justify-end gap-2 mt-6">
              <button
                onClick={() => setDeleteUserTarget(null)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold rounded-control transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDeleteUser}
                className="px-4 py-2 bg-brand hover:bg-brand-pressed text-white text-xs font-bold rounded-control transition-all shadow-xs cursor-pointer"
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
          <div className="bg-white rounded-card max-w-md w-full p-6 shadow-2xl border border-zinc-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-card bg-red-50 text-brand border border-red-200/80 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 stroke-[2]" />
            </div>
            <h3 className="font-bold text-base text-zinc-900">Hapus Karya Proyek?</h3>
            <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
              Anda yakin ingin menghapus proyek <span className="font-bold text-zinc-900">{deleteProjectTarget.title}</span> karya {deleteProjectTarget.authorName}? Proyek ini tidak akan lagi tampil di galeri publik maupun portofolio siswa.
            </p>
            <div className="flex items-center justify-end gap-2 mt-6">
              <button
                onClick={() => setDeleteProjectTarget(null)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold rounded-control transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDeleteProject}
                className="px-4 py-2 bg-brand hover:bg-brand-pressed text-white text-xs font-bold rounded-control transition-all shadow-xs cursor-pointer"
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
          <div className="bg-white rounded-card max-w-md w-full p-6 shadow-2xl border border-zinc-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-card bg-red-50 text-brand border border-red-200/80 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 stroke-[2]" />
            </div>
            <h3 className="font-bold text-base text-zinc-900">Hapus Rekam Prestasi?</h3>
            <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
              Anda yakin ingin menghapus catatan prestasi <span className="font-bold text-zinc-900">{deletePrestasiTarget.title}</span>?
            </p>
            <div className="flex items-center justify-end gap-2 mt-6">
              <button
                onClick={() => setDeletePrestasiTarget(null)}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold rounded-control transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDeletePrestasi}
                className="px-4 py-2 bg-brand hover:bg-brand-pressed text-white text-xs font-bold rounded-control transition-all shadow-xs cursor-pointer"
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
