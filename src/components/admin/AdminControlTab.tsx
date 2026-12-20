import React, { lazy, Suspense, useMemo, useState } from 'react';
import { AlertTriangle, AlertCircle, CheckCircle2, ChevronRight, Users, GraduationCap, FolderGit2, Trophy, Upload, FileCheck, ArrowUpRight, Search, Clock } from 'lucide-react';
import { HUBIN, KESISWAAN, Project, ProjectCategory, ProjectStatus, UserProfile } from '../../types';
import { UnifiedAchievement } from '../../context/AchievementContext';

const AdminFlowChart = lazy(() => import('./AdminOverviewCharts')); // keeps recharts out of the main bundle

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
  onOpenProject: (p: Project) => void;
  onOpenPrestasi: (a: UnifiedAchievement) => void;
}

type ActivityKind = 'karya' | 'nilai' | 'prestasi';
interface Activity {
  key: string;
  at: string;
  kind: ActivityKind;
  title: string;
  by: string;
  dtp: string;
  status: ProjectStatus;
  project?: Project;
  achievement?: UnifiedAchievement;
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

export const AdminControlTab: React.FC<AdminControlTabProps> = ({ users, projects, achievements, onNavigate, onOpenProject, onOpenPrestasi }) => {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'all' | ActivityKind>('all');

  const data = useMemo(() => {
    const students = users.filter((u) => u.role === 'siswa');
    const teachers = users.filter((u) => u.role === 'guru');
    const kesiswaan = teachers.filter((t) => t.specialization === KESISWAAN);
    const hubin = teachers.filter((t) => t.specialization === HUBIN);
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

    const activity: Activity[] = [
      ...submitted.map((p) => ({ key: `k-${p.id}`, at: p.createdAt, kind: 'karya' as const, title: p.title, by: p.authorName, dtp: p.category, status: p.status, project: p })),
      ...submitted
        .filter((p) => p.assessment?.gradedAt)
        .map((p) => ({ key: `n-${p.id}`, at: p.assessment!.gradedAt, kind: 'nilai' as const, title: p.title, by: p.assessment!.mentorName, dtp: p.category, status: p.status, project: p })),
      ...achievements
        .filter((a) => a.createdAt)
        .map((a) => ({ key: `p-${a.id}`, at: a.createdAt!, kind: 'prestasi' as const, title: a.title, by: a.authorName || 'Siswa', dtp: a.category, status: a.status as ProjectStatus, achievement: a }))
    ]
      .filter((e) => e.at)
      .sort((a, b) => b.at.localeCompare(a.at));

    // Top DTP queues for the hero card.
    const topQueues = [...dtpRows].filter((r) => r.waiting > 0).sort((a, b) => b.waiting - a.waiting).slice(0, 3);

    return {
      newStudents: recent(students),
      newProjects: recent(submitted),
      newPrestasi: recent(achievements),
      students: students.length,
      activeStudents: students.filter((s) => projects.some((p) => isAuthor(p, s.uid))).length,
      dtpTeachers: teachers.length - kesiswaan.length - hubin.length,
      kesiswaan: kesiswaan.length,
      hubin: hubin.length,
      submitted: submitted.length,
      waiting: waiting.length,
      staleWaiting: staleProjects.length,
      revision: submitted.filter((p) => p.status === 'needs_revision').length,
      approved: approved.length,
      prestasi: achievements.length,
      prestasiWaiting: prestasiWaiting.length,
      prestasiApproved: achievements.filter((a) => a.status === 'approved').length,
      avgScore: avg(scores),
      topQueues,
      alerts,
      activity
    };
  }, [users, projects, achievements]);

  const q = query.trim().toLowerCase();
  const rows = data.activity
    .filter((e) => kind === 'all' || e.kind === kind)
    .filter((e) => !q || e.title.toLowerCase().includes(q) || e.by.toLowerCase().includes(q))
    .slice(0, 7);

  const kpis = [
    { label: 'Siswa', value: data.students, delta: data.newStudents, note: `${data.activeStudents} sudah punya karya`, icon: Users, go: { tab: 'accounts', role: 'siswa' } as ControlTarget },
    { label: 'Guru', value: data.dtpTeachers + data.kesiswaan + data.hubin, delta: 0, note: `${data.dtpTeachers} DTP · ${data.kesiswaan} Kesiswaan · ${data.hubin} Hubin`, icon: GraduationCap, go: { tab: 'accounts', role: 'guru' } as ControlTarget },
    { label: 'Karya', value: data.submitted, delta: data.newProjects, note: `${data.approved} terverifikasi`, icon: FolderGit2, go: { tab: 'moderation', kind: 'karya' } as ControlTarget },
    { label: 'Prestasi', value: data.prestasi, delta: data.newPrestasi, note: `${data.prestasiApproved} tervalidasi`, icon: Trophy, go: { tab: 'moderation', kind: 'prestasi' } as ControlTarget }
  ];
  const pct = (n: number) => (data.submitted ? (n / data.submitted) * 100 : 0);
  const card = 'bg-white rounded-panel';
  const btn = 'inline-flex items-center justify-center gap-2 h-11 px-4 rounded-full text-sm font-medium transition-colors cursor-pointer';
  const tiles = [kpis[2], kpis[0], kpis[3], kpis[1]]; // Karya first: it gets the accent tile

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Antrean penilaian */}
      <section className={`lg:col-span-4 ${card} p-4 flex flex-col`}>
        <div className="px-1">
          <p className="text-sm text-zinc-600">Antrean penilaian karya</p>
          <p className="mt-1 text-[34px] leading-tight font-medium text-zinc-900 tracking-tight tabular-nums">
            {data.waiting} <span className="text-base font-normal text-zinc-500">karya</span>
          </p>
          <div className="mt-1.5 flex items-center gap-2 text-xs">
            {data.staleWaiting > 0 ? (
              <span className="px-2 py-0.5 rounded-full bg-error-subtle text-error-text font-medium">{data.staleWaiting} lewat {STALE_DAYS} hari</span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-success-subtle text-success-text font-medium">Semua masih baru</span>
            )}
            <span className="text-zinc-500">menunggu nilai guru DTP</span>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button onClick={() => onNavigate({ tab: 'moderation', kind: 'karya', status: 'in_review' })} className={`${btn} bg-zinc-900 text-white hover:bg-zinc-700`}>
            Buka antrean <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button onClick={() => onNavigate({ tab: 'moderation', kind: 'prestasi', status: 'in_review' })} className={`${btn} bg-zinc-100 text-zinc-900 hover:bg-zinc-200`}>
            Prestasi <span className="text-zinc-500">{data.prestasiWaiting}</span>
          </button>
        </div>
        <div className="mt-4 flex-1 rounded-card bg-zinc-100 p-2.5">
          <p className="px-1 pb-2 text-xs text-zinc-600">
            Antrean per DTP <span className="text-zinc-400">| {data.topQueues.length ? 'terbanyak' : 'kosong'}</span>
          </p>
          {data.topQueues.length > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {data.topQueues.map((r) => (
                <button
                  key={r.field}
                  onClick={() => onNavigate({ tab: 'moderation', kind: 'karya', status: 'in_review', dtp: r.field })}
                  title={r.field}
                  className="text-left rounded-card bg-white p-2.5 hover:ring-1 hover:ring-zinc-300 transition cursor-pointer"
                >
                  <p className="text-xs font-medium text-zinc-900">{DTP_CODE[r.field]}</p>
                  <p className="mt-1 text-lg font-medium text-zinc-900 tabular-nums">{r.waiting}</p>
                  <p className={`text-[11px] ${(r.oldest ?? 0) > STALE_DAYS ? 'text-error-text' : 'text-success-text'}`}>tertua {r.oldest} hari</p>
                </button>
              ))}
            </div>
          ) : (
            <p className="px-1 pb-1 text-sm text-zinc-500">Tidak ada karya menunggu.</p>
          )}
        </div>
      </section>

      {/* KPI tiles */}
      <section className={`lg:col-span-4 ${card} p-3 grid grid-cols-2 gap-3`}>
        {tiles.map((k, i) => {
          const accent = i === 0;
          return (
            <button
              key={k.label}
              onClick={() => onNavigate(k.go)}
              className={`rounded-card p-3.5 text-left flex flex-col min-h-36 transition-colors cursor-pointer ${accent ? 'bg-brand text-white hover:bg-brand-pressed' : 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200/70'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className={`text-sm ${accent ? 'text-white/90' : 'text-zinc-600'}`}>{k.label}</span>
                <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${accent ? 'bg-white/15' : 'bg-white border border-zinc-200 text-zinc-700'}`}>
                  <k.icon className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-auto text-[32px] leading-tight font-medium tracking-tight tabular-nums">{k.value}</p>
              <div className="mt-1 flex items-center gap-1.5 text-[11px]">
                {k.delta > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-full font-medium ${accent ? 'bg-white/20 text-white' : 'bg-success-subtle text-success-text'}`}>↑ {k.delta}</span>
                )}
                <span className={`truncate ${accent ? 'text-white/80' : 'text-zinc-500'}`}>{k.delta > 0 ? '30 hari terakhir' : k.note}</span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Chart */}
      <section className={`lg:col-span-4 ${card} p-4 flex flex-col`}>
        <div className="px-1">
          <h2 className="text-lg font-medium text-zinc-900">Karya masuk vs dinilai</h2>
          <p className="text-sm text-zinc-500">Jumlah karya per bulan, 6 bulan terakhir</p>
        </div>
        <Suspense fallback={<div className="mt-4 flex-1 min-h-52 rounded-card bg-zinc-100 animate-pulse" aria-label="Memuat chart" />}>
          <AdminFlowChart projects={projects} />
        </Suspense>
      </section>

      {/* Left column: progress + perlu tindakan */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        <section className={`${card} p-5`}>
          <h2 className="text-base font-medium text-zinc-900">Progres penilaian</h2>
          <div className="mt-4 h-3 rounded-full overflow-hidden flex pixel-track" role="img" aria-label={`${data.approved} dari ${data.submitted} karya terverifikasi`}>
            <div className="bg-brand" style={{ width: `${pct(data.approved)}%` }} />
            <div className="bg-zinc-900" style={{ width: `${pct(data.revision)}%` }} />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between text-xs">
            <p>
              <b className="font-medium text-zinc-900">{data.approved}</b> <span className="text-zinc-500">terverifikasi dari {data.submitted}</span>
            </p>
            <p className="text-zinc-500">
              Rata-rata nilai <b className="font-medium text-zinc-900">{data.avgScore}</b>
            </p>
          </div>
          <div className="mt-3 flex gap-4 text-[11px] text-zinc-500">
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-brand" />Terverifikasi</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-zinc-900" />Revisi {data.revision}</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full pixel-track" />Menunggu {data.waiting}</span>
          </div>
        </section>

        <section className={`${card} p-4 flex-1`}>
          <div className="px-1 flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-700">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            </span>
            <h2 className="text-base font-medium text-zinc-900 mr-auto">Perlu tindakan</h2>
            {data.alerts.length > 0 && <span className="h-7 px-3 rounded-full bg-zinc-100 text-xs font-medium text-zinc-700 inline-flex items-center">{data.alerts.length} hal</span>}
          </div>
          {data.alerts.length === 0 ? (
            <p className="mt-3 px-1 text-sm text-zinc-600 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success" aria-hidden="true" />
              Semua berjalan normal.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {data.alerts.map((a) => {
                const Icon = a.critical ? AlertCircle : Clock;
                return (
                  <li key={a.id}>
                    <button
                      onClick={() => onNavigate(a.target)}
                      className="w-full rounded-card bg-zinc-100 hover:bg-zinc-200/70 px-3 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer"
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${a.critical ? 'text-error' : 'text-warning'}`} aria-hidden="true" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-900 leading-snug">{a.title}</p>
                        <p className="text-xs text-zinc-500 truncate">{a.detail}</p>
                      </div>
                      {a.id !== 'hero' && a.id !== 'kesiswaan' && <span className="text-sm font-medium text-zinc-900 tabular-nums">{a.count}</span>}
                      <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Aktivitas terbaru */}
      <section className={`lg:col-span-8 ${card} p-4`}>
        <div className="px-1 flex flex-wrap items-center gap-2 mb-4">
          <h2 className="text-lg font-medium text-zinc-900 mr-auto">Aktivitas terbaru</h2>
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari"
              aria-label="Cari aktivitas"
              className="h-10 w-52 pl-10 pr-3 rounded-full border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400"
            />
          </div>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as 'all' | ActivityKind)}
            aria-label="Jenis aktivitas"
            className="h-10 px-4 rounded-full border border-zinc-200 bg-white text-sm text-zinc-900 focus:outline-none focus:border-zinc-400 cursor-pointer"
          >
            <option value="all">Semua</option>
            <option value="karya">Karya diunggah</option>
            <option value="nilai">Karya dinilai</option>
            <option value="prestasi">Prestasi diajukan</option>
          </select>
        </div>
        <div className="rounded-card border border-zinc-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-100/70 text-zinc-500">
              <tr>
                <th className="text-left font-normal px-4 py-3">Aktivitas</th>
                <th className="text-left font-normal px-3 py-3">Oleh</th>
                <th className="text-left font-normal px-3 py-3">DTP</th>
                <th className="text-left font-normal px-3 py-3">Status</th>
                <th className="text-right font-normal px-4 py-3">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">Tidak ada aktivitas yang cocok.</td>
                </tr>
              )}
              {rows.map((e) => {
                const meta = KIND_META[e.kind];
                return (
                  <tr
                    key={e.key}
                    onClick={() => (e.project ? onOpenProject(e.project) : e.achievement && onOpenPrestasi(e.achievement))}
                    className="hover:bg-zinc-50 cursor-pointer"
                  >
                    <td className="px-4 py-3 max-w-[240px]">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${meta.cls}`}>
                          <meta.icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-zinc-900 truncate">{e.title}</p>
                          <p className="text-xs text-zinc-500">{meta.label}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-zinc-700 whitespace-nowrap max-w-[130px] truncate">{e.by}</td>
                    <td className="px-3 py-3 text-zinc-700 whitespace-nowrap">{DTP_CODE[e.dtp] ?? e.dtp}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <StatusDot status={e.status} prestasi={e.kind === 'prestasi'} />
                    </td>
                    <td className="px-4 py-3 text-right text-zinc-500 whitespace-nowrap">{timeAgo(e.at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

const KIND_META: Record<ActivityKind, { label: string; icon: typeof Upload; cls: string }> = {
  karya: { label: 'Karya diunggah', icon: Upload, cls: 'border border-zinc-200 text-zinc-700' },
  nilai: { label: 'Karya dinilai', icon: FileCheck, cls: 'border border-zinc-200 text-success' },
  prestasi: { label: 'Prestasi diajukan', icon: Trophy, cls: 'border border-zinc-200 text-brand' }
};

// Status as a coloured dot + text, the compact form used in dashboard tables.
const StatusDot: React.FC<{ status: ProjectStatus; prestasi?: boolean }> = ({ status, prestasi }) => {
  const s = {
    draft: { dot: 'bg-zinc-400', label: 'Draf' },
    in_review: { dot: 'bg-warning', label: prestasi ? 'Menunggu validasi' : 'Menunggu nilai' },
    needs_revision: { dot: 'bg-error', label: 'Perlu revisi' },
    approved: { dot: 'bg-success', label: prestasi ? 'Tervalidasi' : 'Terverifikasi' }
  }[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-zinc-700">
      <span className={`w-2 h-2 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
};
