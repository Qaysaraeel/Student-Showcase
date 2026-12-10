import React, { lazy, Suspense, useMemo } from 'react';
import {
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Users,
  GraduationCap,
  FolderGit2,
  Trophy,
  Award,
  Upload,
  FileCheck
} from 'lucide-react';
import { KESISWAAN, Project, ProjectCategory, ProjectStatus, UserProfile } from '../../types';
import { UnifiedAchievement } from '../../context/AchievementContext';

const AdminOverviewCharts = lazy(() => import('./AdminOverviewCharts')); // keeps recharts out of the main bundle

export const DTP_FIELDS: ProjectCategory[] = [
  'Software Developer',
  'Artificial Intelligence',
  'Cloud Engineer',
  'Cyber Security',
  'System Administrator',
  'Network Infrastructure',
  'Internet of Things',
  'Visual Communication Designer',
  'Digital Marketing'
];

export const DTP_CODE: Record<string, string> = {
  'Software Developer': 'SD',
  'Artificial Intelligence': 'AI',
  'Cloud Engineer': 'CE',
  'Cyber Security': 'CS',
  'System Administrator': 'SA',
  'Network Infrastructure': 'NI',
  'Internet of Things': 'IoT',
  'Visual Communication Designer': 'VCD',
  'Digital Marketing': 'DM'
};

// A queue item older than this needs the admin's attention.
const STALE_DAYS = 7;
const DAY = 86_400_000;

export type ControlTarget =
  | { tab: 'accounts'; role?: 'siswa' | 'guru' }
  | { tab: 'public' }
  | { tab: 'moderation'; kind: 'karya' | 'prestasi'; status?: Exclude<ProjectStatus, 'draft'>; dtp?: string };

interface Alert {
  id: string;
  critical: boolean;
  title: string;
  detail: string;
  count: number;
  target: ControlTarget;
}

interface AdminControlTabProps {
  users: UserProfile[];
  projects: Project[];
  achievements: UnifiedAchievement[];
  onNavigate: (target: ControlTarget) => void;
}

const ageDays = (iso?: string) => (iso ? Math.floor((Date.now() - new Date(iso).getTime()) / DAY) : 0);

const timeAgo = (iso: string) => {
  const d = ageDays(iso);
  if (d <= 0) return 'Hari ini';
  if (d === 1) return 'Kemarin';
  if (d < 30) return `${d} hari lalu`;
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};

const isAuthor = (p: Project, uid: string) => p.authorId === uid || p.teamMembers?.some((m) => m.id === uid);

// Items created in the last 30 days, shown as the KPI change.
const recent = (xs: { createdAt?: string }[]) => xs.filter((x) => x.createdAt && ageDays(x.createdAt) < 30).length;

const avg = (nums: number[]) => (nums.length ? (nums.reduce((s, n) => s + n, 0) / nums.length).toFixed(1) : '-');

export const AdminControlTab: React.FC<AdminControlTabProps> = ({ users, projects, achievements, onNavigate }) => {
  const data = useMemo(() => {
    const students = users.filter((u) => u.role === 'siswa');
    const teachers = users.filter((u) => u.role === 'guru');
    const kesiswaan = teachers.filter((t) => t.specialization === KESISWAAN);
    const submitted = projects.filter((p) => p.status !== 'draft');
    const waiting = submitted.filter((p) => p.status === 'in_review');
    const approved = submitted.filter((p) => p.status === 'approved');
    const scores = approved.map((p) => p.assessment?.finalScore).filter((s): s is number => typeof s === 'number');
    const prestasiWaiting = achievements.filter((a) => a.status === 'in_review');

    const dtpRows = DTP_FIELDS.map((field) => {
      const fieldProjects = submitted.filter((p) => p.category === field);
      const fieldWaiting = fieldProjects.filter((p) => p.status === 'in_review');
      const fieldApproved = fieldProjects.filter((p) => p.status === 'approved');
      return {
        field,
        teachers: teachers.filter((t) => t.specialization === field),
        students: students.filter((s) => s.specialization === field).length,
        waiting: fieldWaiting.length,
        oldest: fieldWaiting.length ? Math.max(...fieldWaiting.map((p) => ageDays(p.updatedAt || p.createdAt))) : null,
        approved: fieldApproved.length,
        avg: avg(fieldApproved.map((p) => p.assessment?.finalScore).filter((s): s is number => typeof s === 'number'))
      };
    });

    const orphanFields = dtpRows.filter((r) => r.teachers.length === 0 && r.waiting > 0);
    const staleProjects = waiting.filter((p) => ageDays(p.updatedAt || p.createdAt) > STALE_DAYS);
    const stalePrestasi = prestasiWaiting.filter((a) => ageDays(a.createdAt) > STALE_DAYS);
    const ungraded = approved.filter((p) => !p.assessment);
    const incompleteStudents = students.filter((s) => !s.major || !s.batch);
    const hasPicks = projects.some((p) => p.status === 'approved' && p.isFeatured);

    const alerts = ([
      {
        id: 'orphan',
        critical: true,
        title: 'Bidang DTP tanpa guru penilai',
        detail: orphanFields.map((r) => r.field).join(', ') + '. Karya di bidang ini tidak bisa dinilai.',
        count: orphanFields.reduce((s, r) => s + r.waiting, 0),
        target: { tab: 'accounts', role: 'guru' }
      },
      {
        id: 'kesiswaan',
        critical: true,
        title: 'Belum ada guru Kesiswaan',
        detail: 'Prestasi siswa tidak bisa divalidasi sampai ada akun guru Kesiswaan.',
        count: kesiswaan.length === 0 ? prestasiWaiting.length || 1 : 0,
        target: { tab: 'accounts', role: 'guru' }
      },
      {
        id: 'stale-projects',
        critical: false,
        title: `Karya menunggu nilai lebih dari ${STALE_DAYS} hari`,
        detail: 'Ingatkan guru DTP terkait.',
        count: staleProjects.length,
        target: { tab: 'moderation', kind: 'karya', status: 'in_review' }
      },
      {
        id: 'stale-prestasi',
        critical: false,
        title: `Prestasi menunggu validasi lebih dari ${STALE_DAYS} hari`,
        detail: 'Ingatkan guru Kesiswaan.',
        count: stalePrestasi.length,
        target: { tab: 'moderation', kind: 'prestasi', status: 'in_review' }
      },
      {
        id: 'ungraded',
        critical: false,
        title: 'Karya terverifikasi tanpa nilai',
        detail: 'Status sudah terverifikasi tetapi rapor nilainya tidak ada.',
        count: ungraded.length,
        target: { tab: 'moderation', kind: 'karya', status: 'approved' }
      },
      {
        id: 'incomplete',
        critical: false,
        title: 'Akun siswa belum lengkap',
        detail: 'Jurusan atau angkatan masih kosong.',
        count: incompleteStudents.length,
        target: { tab: 'accounts', role: 'siswa' }
      },
      {
        id: 'hero',
        critical: false,
        title: 'Karya Pilihan beranda belum dipilih',
        detail: 'Beranda menampilkan karya terverifikasi terbaru secara otomatis. Pilih karya terbaik.',
        count: hasPicks ? 0 : 1,
        target: { tab: 'public' }
      }
    ] satisfies Alert[]).filter((a) => a.count > 0);

    const activity = [
      ...submitted.map((p) => ({ at: p.createdAt, icon: Upload, text: `${p.authorName} mengunggah karya "${p.title}"` })),
      ...submitted
        .filter((p) => p.assessment?.gradedAt)
        .map((p) => ({ at: p.assessment!.gradedAt, icon: FileCheck, text: `${p.assessment!.mentorName} menilai "${p.title}"` })),
      ...achievements
        .filter((a) => a.createdAt)
        .map((a) => ({ at: a.createdAt!, icon: Trophy, text: `${a.authorName || 'Siswa'} mengajukan prestasi "${a.title}"` }))
    ]
      .filter((e) => e.at)
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, 8);

    return {
      newStudents: recent(students),
      newProjects: recent(submitted),
      newPrestasi: recent(achievements),
      students,
      activeStudents: students.filter((s) => projects.some((p) => isAuthor(p, s.uid))).length,
      dtpTeachers: teachers.length - kesiswaan.length,
      kesiswaan: kesiswaan.length,
      submitted: submitted.length,
      waiting: waiting.length,
      revision: submitted.filter((p) => p.status === 'needs_revision').length,
      approved: approved.length,
      prestasi: achievements.length,
      prestasiWaiting: prestasiWaiting.length,
      prestasiApproved: achievements.filter((a) => a.status === 'approved').length,
      avgScore: avg(scores),
      dtpRows,
      alerts,
      activity
    };
  }, [users, projects, achievements]);

  const kpis = [
    { label: 'Siswa', value: data.students.length, delta: data.newStudents, note: `${data.activeStudents} sudah punya karya`, icon: Users },
    { label: 'Guru', value: data.dtpTeachers + data.kesiswaan, note: `${data.dtpTeachers} DTP, ${data.kesiswaan} Kesiswaan`, icon: GraduationCap },
    { label: 'Karya', value: data.submitted, delta: data.newProjects, note: `${data.waiting} menunggu, ${data.revision} revisi, ${data.approved} terverifikasi`, icon: FolderGit2 },
    { label: 'Prestasi', value: data.prestasi, delta: data.newPrestasi, note: `${data.prestasiWaiting} menunggu, ${data.prestasiApproved} tervalidasi`, icon: Trophy },
    { label: 'Rata-rata nilai', value: data.avgScore, note: 'Karya terverifikasi', icon: Award }
  ];

  return (
    <div className="space-y-6">
      {/* Perlu tindakan */}
      <section className="bg-white rounded-card border border-zinc-200 shadow-2xs">
        <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-900">Perlu tindakan</h2>
          <span className="text-xs text-zinc-500">{data.alerts.length} hal</span>
        </div>
        {data.alerts.length === 0 ? (
          <p className="px-5 py-6 text-sm text-zinc-600 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-success" aria-hidden="true" />
            Semua berjalan normal. Tidak ada yang perlu ditindak.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {data.alerts.map((a) => {
              const Icon = a.critical ? AlertCircle : AlertTriangle;
              return (
                <li key={a.id}>
                  <button
                    onClick={() => onNavigate(a.target)}
                    className="w-full px-5 py-3.5 flex items-center gap-3 text-left hover:bg-zinc-50 transition-colors cursor-pointer"
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${a.critical ? 'text-error' : 'text-warning'}`} aria-hidden="true" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-zinc-900">{a.title}</p>
                      <p className="text-xs text-zinc-500 truncate">{a.detail}</p>
                    </div>
                    {a.id !== 'hero' && a.id !== 'kesiswaan' && (
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${a.critical ? 'bg-error-subtle text-error' : 'bg-warning-subtle text-warning'}`}>
                        {a.count}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-zinc-400" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* KPI */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {kpis.map((k) => (
          <div key={k.label} className="p-4 rounded-card bg-white border border-zinc-200 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{k.label}</span>
              <k.icon className="w-4 h-4 text-zinc-400" aria-hidden="true" />
            </div>
            <p className="text-2xl font-black text-zinc-900 tracking-tight">
              {k.value}
              {'delta' in k && k.delta ? (
                <span className="ml-2 text-xs font-bold text-success-text" title="Baru dalam 30 hari terakhir">+{k.delta} 30 hari</span>
              ) : null}
            </p>
            <p className="text-xs mt-1 text-zinc-600">{k.note}</p>
          </div>
        ))}
      </section>

      <Suspense fallback={<div className="h-80 rounded-card border border-zinc-200 bg-white animate-pulse" aria-label="Memuat chart" />}>
        <AdminOverviewCharts
          projects={projects}
          achievements={achievements}
          onOpenProjects={() => onNavigate({ tab: 'moderation', kind: 'karya' })}
          onOpenPrestasi={() => onNavigate({ tab: 'moderation', kind: 'prestasi' })}
        />
      </Suspense>

      {/* Aktivitas terbaru */}
        <section className="bg-white rounded-card border border-zinc-200 shadow-2xs">
          <div className="px-5 py-4 border-b border-zinc-200">
            <h2 className="text-sm font-bold text-zinc-900">Aktivitas terbaru</h2>
          </div>
          {data.activity.length === 0 ? (
            <p className="px-5 py-6 text-sm text-zinc-500">Belum ada aktivitas.</p>
          ) : (
            <ul className="px-5 py-3 space-y-3">
              {data.activity.map((e, i) => (
                <li key={i} className="flex gap-3">
                  <e.icon className="w-4 h-4 mt-0.5 text-zinc-400 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-800 leading-snug">{e.text}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{timeAgo(e.at)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
    </div>
  );
};
