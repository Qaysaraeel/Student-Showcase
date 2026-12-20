// Analitik menu of the admin console. Loaded lazily so recharts stays out of the main bundle.
import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Major, Project, RubricCriteria, UserProfile } from '../../types';
import { HUBIN, KESISWAAN } from '../../types';
import type { UnifiedAchievement } from '../../context/AchievementContext';
import { Award, Clock, Download, FolderGit2, GraduationCap, SlidersHorizontal, Trophy, Users } from 'lucide-react';
import { normalizeTingkatJuara, TINGKAT_JUARA_LEVELS } from '../StudentWorkspace';
import { axis, C, Card, LegendRow, one, reduceMotion, Tip } from '../TeacherAnalyticsTab';
import { DTP_CODE, DTP_FIELDS } from './AdminControlTab';

const KKM = 75;
const DAY = 86_400_000;
const RUBRIC: { key: keyof RubricCriteria; label: string }[] = [
  { key: 'planning', label: 'Perencanaan' },
  { key: 'technicalExecution', label: 'Eksekusi teknis' },
  { key: 'innovation', label: 'Inovasi' },
  { key: 'presentationDocumentation', label: 'Dokumentasi' },
  { key: 'teamCollaboration', label: 'Kolaborasi' }
];
const PREDICATES = ['A', 'B+', 'B', 'C', 'D'] as const;
const PREDICATE_COLORS = ['#079455', '#47CD89', '#F79009', '#F04438', '#912018'];
const BINS = [
  { name: '<60', min: 0, max: 60 },
  { name: '60–69', min: 60, max: 70 },
  { name: '70–74', min: 70, max: 75 },
  { name: '75–79', min: 75, max: 80 },
  { name: '80–84', min: 80, max: 85 },
  { name: '85–89', min: 85, max: 90 },
  { name: '90–94', min: 90, max: 95 },
  { name: '95+', min: 95, max: 101 }
];

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const schoolYear = (p: Project) => p.academicYear?.split(' ')[0] || '';
const isAuthor = (p: Project, uid: string) => p.authorId === uid || p.teamMembers?.some((m) => m.id === uid);
const score = (p: Project) => p.assessment?.finalScore;
const gradeDays = (p: Project) =>
  p.assessment?.gradedAt && p.createdAt ? Math.max(0, (new Date(p.assessment.gradedAt).getTime() - new Date(p.createdAt).getTime()) / DAY) : null;

const selectCls = 'h-10 px-4 bg-white border border-zinc-200 rounded-full text-sm text-zinc-900 focus:outline-none focus:border-zinc-400 cursor-pointer';
const vertical = { layout: 'vertical' as const, margin: { left: 8, right: 24 }, barCategoryGap: '22%' };

type Props = { users: UserProfile[]; projects: Project[]; achievements: UnifiedAchievement[]; onBackup: () => void };

const Section: React.FC<{ title: string; note?: string; children: React.ReactNode }> = ({ title, note, children }) => (
  <section className="space-y-3">
    <div className="flex items-baseline gap-3 px-1">
      <h2 className="text-xl font-medium text-zinc-900 tracking-tight">{title}</h2>
      {note && <p className="text-sm text-zinc-500">{note}</p>}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{children}</div>
  </section>
);

const AdminAnalyticsTab: React.FC<Props> = ({ users, projects, achievements, onBackup }) => {
  const [year, setYear] = useState('all');
  const [major, setMajor] = useState<'all' | Major>('all');
  const [batch, setBatch] = useState('all');

  const students = useMemo(() => users.filter((u) => u.role === 'siswa'), [users]);
  const years = useMemo(() => [...new Set(projects.map(schoolYear).filter(Boolean))].sort().reverse(), [projects]);
  const batches = useMemo(() => [...new Set(students.map((s) => s.batch).filter(Boolean) as string[])].sort(), [students]);

  const d = useMemo(() => {
    const byUid = new Map(users.map((u) => [u.uid, u]));
    const studentOk = (s?: UserProfile) => !!s && (major === 'all' || s.major === major) && (batch === 'all' || s.batch === batch);
    const fStudents = students.filter(studentOk);
    // Karya follow the jurusan on the project and the angkatan of its author.
    const fProjects = projects.filter(
      (p) =>
        p.status !== 'draft' &&
        (year === 'all' || schoolYear(p) === year) &&
        (major === 'all' || p.major === major) &&
        (batch === 'all' || byUid.get(p.authorId)?.batch === batch)
    );
    const fAch = achievements.filter((a) => (major === 'all' && batch === 'all') || studentOk(a.authorId ? byUid.get(a.authorId) : undefined));
    const graded = fProjects.filter((p) => typeof score(p) === 'number');
    const approved = fProjects.filter((p) => p.status === 'approved');

    // A. Karya & penilaian
    const monthKeys = [...new Set(fProjects.map((p) => p.createdAt?.slice(0, 7)).filter(Boolean) as string[])].sort().slice(-12);
    const perMonth = monthKeys.map((k) => ({
      name: new Date(`${k}-01`).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }),
      Karya: fProjects.filter((p) => p.createdAt?.startsWith(k)).length
    }));
    const byMajor = (['SIJA', 'TJAT'] as Major[]).map((m) => {
      const xs = fProjects.filter((p) => p.major === m);
      return {
        name: m,
        Menunggu: xs.filter((p) => p.status === 'in_review').length,
        Revisi: xs.filter((p) => p.status === 'needs_revision').length,
        Terverifikasi: xs.filter((p) => p.status === 'approved').length
      };
    });
    const perDtp = DTP_FIELDS.map((field) => {
      const xs = fProjects.filter((p) => p.category === field);
      const days = xs.map(gradeDays).filter((n): n is number => n !== null);
      const preds = Object.fromEntries(PREDICATES.map((g) => [g, xs.filter((p) => p.assessment?.gradePredicate === g).length]));
      return {
        name: DTP_CODE[field],
        field,
        total: xs.length,
        Hari: median(days),
        Revisi: xs.length ? (xs.filter((p) => p.status === 'needs_revision').length / xs.length) * 100 : 0,
        ...preds
      } as { name: string; field: string; total: number; Hari: number | null; Revisi: number } & Record<(typeof PREDICATES)[number], number>;
    });

    // B. Mutu
    const scores = graded.map((p) => score(p)!);
    const bins = BINS.map((b) => ({ name: b.name, Karya: scores.filter((s) => s >= b.min && s < b.max).length, below: b.max <= KKM }));
    const rubric = RUBRIC.map((r) => ({ name: r.label, Nilai: mean(graded.map((p) => p.assessment!.rubricScores?.[r.key]).filter((n): n is number => typeof n === 'number')) ?? 0 }));
    const perBatch = batches.map((b) => {
      const xs = graded.filter((p) => byUid.get(p.authorId)?.batch === b);
      return { name: b.replace('Angkatan ', 'Ang. '), full: b, Nilai: mean(xs.map((p) => score(p)!)) ?? 0, n: xs.length };
    }).filter((r) => r.n > 0);

    // C. Partisipasi
    const participation = batches
      .map((b) => {
        const row: Record<string, string | number> = { name: b.replace('Angkatan ', 'Ang. '), full: b };
        (['SIJA', 'TJAT'] as Major[]).forEach((m) => {
          const xs = fStudents.filter((s) => s.batch === b && s.major === m);
          row[m] = xs.length ? (xs.filter((s) => projects.some((p) => isAuthor(p, s.uid))).length / xs.length) * 100 : 0;
        });
        return row;
      })
      .filter((r) => fStudents.some((s) => s.batch === r.full));
    const studentsPerDtp = [...DTP_FIELDS.map((f) => ({ name: DTP_CODE[f], field: f, Siswa: fStudents.filter((s) => s.specialization === f).length })), { name: 'Belum', field: 'Belum DTP', Siswa: fStudents.filter((s) => !s.specialization).length }];

    // D. Prestasi
    const okAch = fAch.filter((a) => a.status === 'approved');
    const levels = TINGKAT_JUARA_LEVELS.map((lv, i) => ({ name: lv, Prestasi: okAch.filter((a) => normalizeTingkatJuara(a.level) === lv).length, color: C.ramp[i] }));
    const achYears = [...new Set(okAch.map((a) => a.year || a.date?.match(/\d{4}/)?.[0]).filter(Boolean) as string[])].sort();
    const achTrend = achYears.map((y) => ({ name: y, Prestasi: okAch.filter((a) => (a.year || a.date?.match(/\d{4}/)?.[0]) === y).length }));
    const catCount = new Map<string, number>();
    okAch.forEach((a) => catCount.set(a.category || 'Lainnya', (catCount.get(a.category || 'Lainnya') || 0) + 1));
    const achCats = [...catCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, n]) => ({ name, Prestasi: n }));
    const achStatus = [
      { name: 'Menunggu', n: fAch.filter((a) => a.status === 'in_review').length, color: C.warning },
      { name: 'Revisi', n: fAch.filter((a) => a.status === 'needs_revision').length, color: C.error },
      { name: 'Tervalidasi', n: okAch.length, color: C.success }
    ];

    // E. Teknologi (exact techStack entries, case-insensitive)
    const tech = new Map<string, { label: string; n: number }>();
    fProjects.forEach((p) =>
      new Set((p.techStack || []).map((t) => t.trim()).filter(Boolean)).forEach((t) => {
        const k = t.toLowerCase();
        tech.set(k, { label: tech.get(k)?.label ?? t, n: (tech.get(k)?.n ?? 0) + 1 });
      })
    );
    const topTech = [...tech.values()].sort((a, b) => b.n - a.n).slice(0, 10).map((t) => ({ name: t.label, Karya: t.n }));

    // F. Guru
    const teachers = users
      .filter((u) => u.role === 'guru' && u.specialization !== HUBIN) // Hubin grades nothing
      .map((t) => {
        if (t.specialization === KESISWAAN) {
          return { t, field: KESISWAAN, queue: achievements.filter((a) => a.status === 'in_review').length, done: achievements.filter((a) => a.status === 'approved' && a.verifiedBy === t.displayName).length, days: null as number | null, avg: null as number | null };
        }
        const mine = projects.filter((p) => p.assessment?.mentorId === t.uid);
        return {
          t,
          field: t.specialization || '',
          queue: projects.filter((p) => p.status === 'in_review' && p.category === t.specialization).length,
          done: mine.length,
          days: median(mine.map(gradeDays).filter((n): n is number => n !== null)),
          avg: mean(mine.map(score).filter((n): n is number => typeof n === 'number'))
        };
      })
      .sort((a, b) => b.queue - a.queue);

    return {
      fStudents, fProjects, graded, approved, scores, perMonth, byMajor, perDtp, bins, rubric, perBatch, participation, studentsPerDtp,
      fAch, okAch, levels, achTrend, achCats, achStatus, topTech, teachers,
      medianDays: median(fProjects.map(gradeDays).filter((n): n is number => n !== null)),
      activeShare: fStudents.length ? (fStudents.filter((s) => projects.some((p) => isAuthor(p, s.uid))).length / fStudents.length) * 100 : null
    };
  }, [users, students, projects, achievements, year, major, batch, batches]);

  const stats = [
    { label: 'Karya dikirim', value: String(d.fProjects.length), note: `${d.approved.length} terverifikasi`, icon: FolderGit2 },
    { label: 'Rata-rata nilai', value: one(mean(d.scores)), note: `${d.scores.filter((s) => s < KKM).length} karya di bawah KKM ${KKM}`, icon: Award },
    { label: 'Waktu penilaian', value: d.medianDays === null ? '–' : `${one(d.medianDays)} hari`, note: 'Median sejak karya dikirim', icon: Clock },
    { label: 'Partisipasi siswa', value: d.activeShare === null ? '–' : `${one(d.activeShare)}%`, note: 'Siswa dengan minimal 1 karya', icon: Users },
    { label: 'Prestasi tervalidasi', value: String(d.okAch.length), note: `${d.achStatus[0].n} menunggu validasi`, icon: Trophy }
  ];
  const dtpTip = (rows: { name: string; field: string }[], unit?: string) =>
    ({ active, payload, label }: { active?: boolean; payload?: unknown; label?: string | number }) => (
      <Tip active={active} payload={payload as never} label={rows.find((r) => r.name === label)?.field ?? label} unit={unit} />
    );

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 p-3 bg-white rounded-panel">
        <span className="w-10 h-10 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-700" title="Filter">
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
        </span>
        <select value={year} onChange={(e) => setYear(e.target.value)} className={selectCls} aria-label="Tahun ajaran">
          <option value="all">Semua tahun ajaran</option>
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
        <select value={major} onChange={(e) => setMajor(e.target.value as 'all' | Major)} className={selectCls} aria-label="Jurusan">
          <option value="all">Semua jurusan</option>
          <option value="SIJA">SIJA</option>
          <option value="TJAT">TJAT</option>
        </select>
        <select value={batch} onChange={(e) => setBatch(e.target.value)} className={selectCls} aria-label="Angkatan">
          <option value="all">Semua angkatan</option>
          {batches.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        <span className="text-xs text-zinc-500 ml-auto mr-1">Tahun ajaran hanya berlaku untuk karya.</span>
        <button
          onClick={onBackup}
          className="inline-flex items-center gap-2 h-10 px-4 bg-zinc-900 hover:bg-zinc-700 text-white rounded-full text-sm font-medium cursor-pointer transition-colors"
          title="Unduh seluruh data akun, karya, dan prestasi (JSON)"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Backup data
        </button>
      </div>

      <div className="bg-white rounded-panel p-3 grid grid-cols-2 lg:grid-cols-5 gap-3">
        {stats.map((s, i) => {
          const accent = i === 0;
          return (
            <div key={s.label} className={`rounded-card p-4 flex flex-col min-h-36 ${accent ? 'bg-brand text-white' : 'bg-zinc-100 text-zinc-900'}`}>
              <div className="flex items-start justify-between gap-2">
                <p className={`text-sm ${accent ? 'text-white/90' : 'text-zinc-600'}`}>{s.label}</p>
                <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${accent ? 'bg-white/15' : 'bg-white border border-zinc-200 text-zinc-700'}`}>
                  <s.icon className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-auto text-[30px] leading-tight font-medium tracking-tight tabular-nums">{s.value}</p>
              <p className={`mt-1 text-xs ${accent ? 'text-white/80' : 'text-zinc-500'}`}>{s.note}</p>
            </div>
          );
        })}
      </div>

      <Section title="Karya & penilaian">
        <Card
          title="Karya masuk per bulan"
          summary={`${d.fProjects.length} karya dalam ${d.perMonth.length} bulan terakhir yang ada datanya.`}
          empty={d.perMonth.length ? undefined : 'Belum ada karya di filter ini.'}
          exportName="karya-per-bulan"
          table={{ head: ['Bulan', 'Karya'], rows: d.perMonth.map((m) => [m.name, m.Karya]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.perMonth} margin={{ right: 8, top: 18 }} barCategoryGap="25%">
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis allowDecimals={false} width={28} {...axis} />
              <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <Bar dataKey="Karya" fill={C.brand} radius={[4, 4, 0, 0]} label={{ position: 'top', fill: C.ink, fontSize: 12 }} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Status karya per jurusan"
          summary={d.byMajor.map((m) => `${m.name}: ${m.Terverifikasi} terverifikasi`).join(', ') + '.'}
          empty={d.fProjects.length ? undefined : 'Belum ada karya di filter ini.'}
          exportName="status-per-jurusan"
          legend={<LegendRow items={[{ label: 'Menunggu', color: C.warning }, { label: 'Revisi', color: C.error }, { label: 'Terverifikasi', color: C.success }]} />}
          table={{ head: ['Jurusan', 'Menunggu', 'Revisi', 'Terverifikasi'], rows: d.byMajor.map((m) => [m.name, m.Menunggu, m.Revisi, m.Terverifikasi]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.byMajor} {...vertical}>
              <CartesianGrid horizontal={false} stroke="#fff" />
              <XAxis type="number" allowDecimals={false} {...axis} />
              <YAxis type="category" dataKey="name" width={48} {...axis} />
              <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <Bar dataKey="Menunggu" stackId="s" fill={C.warning} isAnimationActive={!reduceMotion} />
              <Bar dataKey="Revisi" stackId="s" fill={C.error} isAnimationActive={!reduceMotion} />
              <Bar dataKey="Terverifikasi" stackId="s" fill={C.success} radius={[0, 4, 4, 0]} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Waktu penilaian per DTP"
          summary="Median hari dari karya dikirim sampai dinilai guru."
          empty={d.perDtp.some((r) => r.Hari !== null) ? undefined : 'Belum ada karya yang dinilai di filter ini.'}
          exportName="waktu-penilaian-per-dtp"
          table={{ head: ['Bidang', 'Median hari'], rows: d.perDtp.map((r) => [r.field, r.Hari === null ? '–' : r.Hari]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.perDtp} margin={{ right: 8, top: 18 }} barCategoryGap="25%">
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis width={32} {...axis} />
              <Tooltip content={dtpTip(d.perDtp, ' hari')} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <Bar dataKey="Hari" fill={C.ink} radius={[4, 4, 0, 0]} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Karya sedang revisi per DTP"
          summary="Persentase karya di tiap bidang yang dikembalikan untuk revisi."
          empty={d.fProjects.length ? undefined : 'Belum ada karya di filter ini.'}
          exportName="revisi-per-dtp"
          table={{ head: ['Bidang', 'Karya', 'Revisi (%)'], rows: d.perDtp.map((r) => [r.field, r.total, r.Revisi]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.perDtp} margin={{ right: 8, top: 18 }} barCategoryGap="25%">
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis width={32} unit="%" {...axis} />
              <Tooltip content={dtpTip(d.perDtp, '%')} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <Bar dataKey="Revisi" fill={C.error} radius={[4, 4, 0, 0]} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </Section>

      <Section title="Mutu karya" note="Dari karya yang sudah punya nilai.">
        <Card
          title="Sebaran nilai akhir"
          summary={`${d.scores.length} karya dinilai. Garis merah = KKM ${KKM}.`}
          empty={d.scores.length ? undefined : 'Belum ada karya yang dinilai.'}
          exportName="sebaran-nilai"
          table={{ head: ['Rentang', 'Karya'], rows: d.bins.map((b) => [b.name, b.Karya]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.bins} margin={{ right: 8, top: 18 }} barCategoryGap={2}>
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis allowDecimals={false} width={28} {...axis} />
              <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <ReferenceLine x="75–79" stroke={C.brand} strokeDasharray="4 4" />
              <Bar dataKey="Karya" radius={[4, 4, 0, 0]} label={{ position: 'top', fill: C.ink, fontSize: 12 }} isAnimationActive={!reduceMotion}>
                {d.bins.map((b) => (
                  <Cell key={b.name} fill={b.below ? C.muted : C.brand} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Predikat per DTP"
          summary="Jumlah karya per predikat nilai di tiap bidang."
          empty={d.scores.length ? undefined : 'Belum ada karya yang dinilai.'}
          exportName="predikat-per-dtp"
          legend={<LegendRow items={PREDICATES.map((g, i) => ({ label: g, color: PREDICATE_COLORS[i] }))} />}
          table={{ head: ['Bidang', ...PREDICATES], rows: d.perDtp.map((r) => [r.field, ...PREDICATES.map((g) => r[g])]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.perDtp} margin={{ right: 8 }} barCategoryGap="25%">
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis allowDecimals={false} width={28} {...axis} />
              <Tooltip content={dtpTip(d.perDtp)} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              {PREDICATES.map((g, i) => (
                <Bar key={g} dataKey={g} stackId="p" fill={PREDICATE_COLORS[i]} isAnimationActive={!reduceMotion} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Profil rubrik"
          summary="Rata-rata skor tiap kriteria penilaian."
          empty={d.scores.length ? undefined : 'Belum ada karya yang dinilai.'}
          exportName="profil-rubrik"
          table={{ head: ['Kriteria', 'Rata-rata'], rows: d.rubric.map((r) => [r.name, r.Nilai]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.rubric} {...vertical}>
              <CartesianGrid horizontal={false} stroke="#fff" />
              <XAxis type="number" domain={[0, 100]} {...axis} />
              <YAxis type="category" dataKey="name" width={110} {...axis} />
              <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <ReferenceLine x={KKM} stroke={C.brand} strokeDasharray="4 4" />
              <Bar dataKey="Nilai" fill={C.ink} radius={[0, 4, 4, 0]} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Rata-rata nilai per angkatan"
          summary="Nilai akhir rata-rata karya menurut angkatan penulisnya."
          empty={d.perBatch.length ? undefined : 'Belum ada karya yang dinilai.'}
          exportName="nilai-per-angkatan"
          table={{ head: ['Angkatan', 'Karya dinilai', 'Rata-rata'], rows: d.perBatch.map((r) => [r.full, r.n, r.Nilai]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.perBatch} margin={{ right: 8, top: 18 }} barCategoryGap="30%">
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis domain={[0, 100]} width={32} {...axis} />
              <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <ReferenceLine y={KKM} stroke={C.brand} strokeDasharray="4 4" />
              <Bar dataKey="Nilai" fill={C.ink} radius={[4, 4, 0, 0]} label={{ position: 'top', fill: C.ink, fontSize: 12, formatter: (v: unknown) => one(Number(v)) }} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </Section>

      <Section title="Partisipasi siswa">
        <Card
          title="Siswa yang sudah punya karya"
          summary="Persentase siswa per angkatan dan jurusan."
          empty={d.participation.length ? undefined : 'Belum ada siswa di filter ini.'}
          exportName="partisipasi-siswa"
          legend={<LegendRow items={[{ label: 'SIJA', color: C.brand }, { label: 'TJAT', color: C.ink }]} />}
          table={{ head: ['Angkatan', 'SIJA (%)', 'TJAT (%)'], rows: d.participation.map((r) => [String(r.full), Number(r.SIJA), Number(r.TJAT)]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.participation} margin={{ right: 8 }} barCategoryGap="25%">
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis domain={[0, 100]} unit="%" width={40} {...axis} />
              <Tooltip content={<Tip unit="%" />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <Bar dataKey="SIJA" fill={C.brand} radius={[4, 4, 0, 0]} isAnimationActive={!reduceMotion} />
              <Bar dataKey="TJAT" fill={C.ink} radius={[4, 4, 0, 0]} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Sebaran siswa per DTP"
          summary={`${d.studentsPerDtp[d.studentsPerDtp.length - 1].Siswa} siswa belum memilih DTP.`}
          empty={d.fStudents.length ? undefined : 'Belum ada siswa di filter ini.'}
          exportName="siswa-per-dtp"
          table={{ head: ['Bidang', 'Siswa'], rows: d.studentsPerDtp.map((r) => [r.field, r.Siswa]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.studentsPerDtp} margin={{ right: 8, top: 18 }} barCategoryGap="25%">
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis allowDecimals={false} width={28} {...axis} />
              <Tooltip content={dtpTip(d.studentsPerDtp)} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <Bar dataKey="Siswa" radius={[4, 4, 0, 0]} label={{ position: 'top', fill: C.ink, fontSize: 12 }} isAnimationActive={!reduceMotion}>
                {d.studentsPerDtp.map((r) => (
                  <Cell key={r.name} fill={r.name === 'Belum' ? C.muted : C.brand} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </Section>

      <Section title="Prestasi">
        <Card
          title="Prestasi per tingkat"
          summary={`${d.okAch.length} prestasi tervalidasi.`}
          empty={d.okAch.length ? undefined : 'Belum ada prestasi tervalidasi.'}
          exportName="prestasi-per-tingkat"
          table={{ head: ['Tingkat', 'Prestasi'], rows: d.levels.map((l) => [l.name, l.Prestasi]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.levels} margin={{ right: 8, top: 18 }} barCategoryGap="30%">
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis allowDecimals={false} width={28} {...axis} />
              <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <Bar dataKey="Prestasi" radius={[4, 4, 0, 0]} label={{ position: 'top', fill: C.ink, fontSize: 12 }} isAnimationActive={!reduceMotion}>
                {d.levels.map((l) => (
                  <Cell key={l.name} fill={l.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Tren prestasi per tahun"
          summary="Prestasi tervalidasi menurut tahun lomba."
          empty={d.achTrend.length >= 2 ? undefined : 'Butuh data minimal 2 tahun untuk menampilkan tren.'}
          exportName="prestasi-per-tahun"
          table={{ head: ['Tahun', 'Prestasi'], rows: d.achTrend.map((t) => [t.name, t.Prestasi]) }}
        >
          <ResponsiveContainer>
            <LineChart data={d.achTrend} margin={{ right: 12, top: 8 }}>
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis allowDecimals={false} width={28} {...axis} />
              <Tooltip content={<Tip />} cursor={{ stroke: C.muted }} />
              <Line dataKey="Prestasi" stroke={C.brand} strokeWidth={2} dot={{ r: 4, fill: C.brand, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={!reduceMotion} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Bidang prestasi terbanyak"
          summary="6 kategori lomba dengan prestasi tervalidasi terbanyak."
          empty={d.achCats.length ? undefined : 'Belum ada prestasi tervalidasi.'}
          exportName="prestasi-per-kategori"
          table={{ head: ['Kategori', 'Prestasi'], rows: d.achCats.map((c) => [c.name, c.Prestasi]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.achCats} {...vertical}>
              <CartesianGrid horizontal={false} stroke="#fff" />
              <XAxis type="number" allowDecimals={false} {...axis} />
              <YAxis type="category" dataKey="name" width={150} {...axis} />
              <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <Bar dataKey="Prestasi" fill={C.brand} radius={[0, 4, 4, 0]} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Status validasi prestasi"
          summary="Semua pengajuan prestasi menurut status validasi Kesiswaan."
          empty={d.fAch.length ? undefined : 'Belum ada pengajuan prestasi.'}
          exportName="status-prestasi"
          table={{ head: ['Status', 'Prestasi'], rows: d.achStatus.map((s) => [s.name, s.n]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.achStatus} margin={{ right: 8, top: 18 }} barCategoryGap="30%">
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis allowDecimals={false} width={28} {...axis} />
              <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <Bar dataKey="n" name="Prestasi" radius={[4, 4, 0, 0]} label={{ position: 'top', fill: C.ink, fontSize: 12 }} isAnimationActive={!reduceMotion}>
                {d.achStatus.map((s) => (
                  <Cell key={s.name} fill={s.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </Section>

      <Section title="Teknologi">
        <Card
          title="Teknologi paling banyak dipakai"
          summary="Dari daftar tech stack yang diisi siswa di tiap karya."
          empty={d.topTech.length ? undefined : 'Belum ada karya dengan tech stack.'}
          exportName="tech-stack"
          table={{ head: ['Teknologi', 'Karya'], rows: d.topTech.map((t) => [t.name, t.Karya]) }}
        >
          <ResponsiveContainer>
            <BarChart data={d.topTech} {...vertical} barCategoryGap="15%">
              <CartesianGrid horizontal={false} stroke="#fff" />
              <XAxis type="number" allowDecimals={false} {...axis} />
              <YAxis type="category" dataKey="name" width={110} interval={0} {...axis} />
              <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <Bar dataKey="Karya" fill={C.ink} radius={[0, 4, 4, 0]} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </Section>

      {/* F. Guru */}
      <section className="bg-white rounded-panel p-4">
        <div className="px-1 mb-4 flex items-center gap-3">
          <span className="w-10 h-10 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-700">
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-medium text-zinc-900">Kinerja guru</h2>
            <p className="text-sm text-zinc-500">Semua data, filter di atas tidak berlaku di sini.</p>
          </div>
        </div>
        <div className="rounded-card border border-zinc-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-100/70 text-zinc-500">
              <tr>
                <th className="text-left font-normal px-4 py-3">Guru</th>
                <th className="text-left font-normal px-3 py-3">Bidang tugas</th>
                <th className="text-right font-normal px-3 py-3">Antrean</th>
                <th className="text-right font-normal px-3 py-3">Selesai</th>
                <th className="text-right font-normal px-3 py-3">Median waktu</th>
                <th className="text-right font-normal px-4 py-3">Rata-rata nilai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {d.teachers.map((r) => (
                <tr key={r.t.uid} className="hover:bg-zinc-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-zinc-100 text-xs font-medium text-zinc-700 flex items-center justify-center shrink-0" aria-hidden="true">
                        {r.t.displayName.split(' ').slice(0, 2).map((w) => w[0]).join('')}
                      </span>
                      <span className="text-zinc-900">{r.t.displayName}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-zinc-700">{r.field || <span className="text-error-text">Belum ada</span>}</td>
                  <td className="px-3 py-3 text-right">
                    {r.field ? (
                      <span className="inline-flex items-center gap-1.5 text-zinc-900 tabular-nums">
                        <span className={`w-2 h-2 rounded-full ${r.queue ? 'bg-warning' : 'bg-success'}`} aria-hidden="true" />
                        {r.queue}
                      </span>
                    ) : (
                      <span className="text-zinc-400">–</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right text-zinc-700 tabular-nums">{r.field ? r.done : '–'}</td>
                  <td className="px-3 py-3 text-right text-zinc-700 tabular-nums">{r.days === null ? '–' : `${one(r.days)} hari`}</td>
                  <td className="px-4 py-3 text-right text-zinc-900 tabular-nums">{one(r.avg)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminAnalyticsTab;
