// Analitik tab of the teacher portal. Loaded lazily so recharts only downloads when opened.
import React, { useMemo, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { ArrowRight, BarChart3, Download, Table2 } from 'lucide-react';
import { downloadCsv } from '../context/accounts';
import type { Project, RubricCriteria, UserProfile } from '../types';
import type { UnifiedAchievement } from '../context/AchievementContext';
import { normalizeTingkatJuara, TINGKAT_JUARA_LEVELS } from './StudentWorkspace';

const KKM = 75;
const DAY = 86400000;
// Chart inks, from the @theme tokens in index.css (recharts needs literal colors).
export const C = {
  brand: '#E52535', muted: '#98A2B3', grid: '#EAECF0', tick: '#667085', ink: '#344054',
  success: '#079455', warning: '#F79009', error: '#D92D20',
  ramp: ['#FDA29B', '#F04438', '#B42318', '#7A271A'], // sequential, light to dark: Kab/Kota to Internasional
};
const RUBRIC: { key: keyof RubricCriteria; label: string }[] = [
  { key: 'planning', label: 'Perencanaan' },
  { key: 'technicalExecution', label: 'Eksekusi teknis' },
  { key: 'innovation', label: 'Inovasi' },
  { key: 'presentationDocumentation', label: 'Dokumentasi' },
  { key: 'teamCollaboration', label: 'Kolaborasi' },
];
const STUDENT_STATES = [
  { key: 'Terverifikasi', color: C.success },
  { key: 'Menunggu nilai', color: C.warning },
  { key: 'Perlu revisi', color: C.error },
  { key: 'Belum kirim', color: C.muted },
] as const;

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
export const one = (n: number | null) => (n === null ? '–' : n.toLocaleString('id-ID', { maximumFractionDigits: 1 }));
export const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export const axis = { tick: { fill: C.tick, fontSize: 12 }, axisLine: false, tickLine: false } as const;

type Nav = 'projects' | 'prestasi' | 'siswa';
type Props = {
  mode: 'dtp' | 'kesiswaan';
  projects: Project[]; // already scoped to the teacher's DTP
  schoolProjects: Project[]; // every DTP, for the school average
  achievements: UnifiedAchievement[];
  students: UserProfile[]; // already scoped
  onNavigate: (tab: Nav) => void;
};

// ---------- building blocks ----------

export const Tip: React.FC<{ active?: boolean; payload?: { name?: string; value?: number | string; color?: string }[]; label?: string | number; unit?: string }> = ({ active, payload, label, unit = '' }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-card bg-zinc-900 text-white px-3 py-2 shadow-md text-xs">
      <p className="font-medium text-white mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 text-white/80">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} aria-hidden="true" />
          {p.name}: <span className="font-medium text-white">{typeof p.value === 'number' ? one(p.value) : p.value}{unit}</span>
        </p>
      ))}
    </div>
  );
};

export const LegendRow: React.FC<{ items: { label: string; color: string; dashed?: boolean }[] }> = ({ items }) => (
  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600">
    {items.map((i) => (
      <li key={i.label} className="flex items-center gap-1.5">
        {i.dashed
          ? <span className="w-4 border-t-2 border-dashed" style={{ borderColor: i.color }} aria-hidden="true" />
          : <span className="w-2.5 h-2.5 rounded-xs" style={{ background: i.color }} aria-hidden="true" />}
        {i.label}
      </li>
    ))}
  </ul>
);

export const Card: React.FC<{
  title: string; summary: string; table: { head: string[]; rows: (string | number)[][] };
  empty?: string; legend?: React.ReactNode; action?: { label: string; onClick: () => void }; children: React.ReactNode;
  exportName?: string; // shows a CSV download of the table
}> = ({ title, summary, table, empty, legend, action, children, exportName }) => {
  const [asTable, setAsTable] = useState(false);
  const seg = (on: boolean) => `h-8 px-3 inline-flex items-center gap-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${on ? 'bg-white text-zinc-900 shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'}`;
  return (
    <section className="rounded-panel bg-white p-4 flex flex-col">
      <header className="px-1 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-medium text-zinc-900 leading-snug">{title}</h3>
          <p className="mt-0.5 text-sm text-zinc-500">{empty ? 'Belum ada data.' : summary}</p>
        </div>
        {!empty && (
          <div className="shrink-0 flex items-center gap-1.5">
            <div className="flex items-center p-0.5 rounded-full bg-zinc-100" role="group" aria-label="Tampilan">
              <button type="button" onClick={() => setAsTable(false)} className={seg(!asTable)} aria-pressed={!asTable}>
                <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />Chart
              </button>
              <button type="button" onClick={() => setAsTable(true)} className={seg(asTable)} aria-pressed={asTable}>
                <Table2 className="w-3.5 h-3.5" aria-hidden="true" />Tabel
              </button>
            </div>
            {exportName && (
              <button
                type="button"
                onClick={() => downloadCsv(`${exportName}.csv`, [table.head, ...table.rows.map((r) => r.map(String))])}
                className="w-9 h-9 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 cursor-pointer transition-colors"
                title="Unduh data chart (CSV)"
                aria-label="Unduh data chart (CSV)"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </header>
      <div className="mt-4 flex-1">
        {empty ? (
          <div className="h-64 rounded-card bg-zinc-100 flex flex-col items-center justify-center gap-2 text-center px-6">
            <p className="text-sm text-zinc-600">{empty}</p>
            {action && (
              <button type="button" onClick={action.onClick} className="text-sm font-medium text-brand hover:text-brand-hover cursor-pointer inline-flex items-center gap-1">
                {action.label}<ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        ) : asTable ? (
          <div className="h-64 overflow-auto rounded-card border border-zinc-200">
            <table className="w-full text-sm">
              <thead className="bg-zinc-100 text-zinc-500 sticky top-0">
                <tr>{table.head.map((h, i) => <th key={h} className={`px-3 py-2.5 font-normal ${i ? 'text-right' : 'text-left'}`}>{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {table.rows.map((r) => (
                  <tr key={String(r[0])}>{r.map((c, i) => <td key={i} className={`px-3 py-2.5 ${i ? 'text-right tabular-nums text-zinc-900' : 'text-zinc-700'}`}>{typeof c === 'number' ? one(c) : c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-card bg-zinc-100 p-3">
            {legend && <div className="mb-2 px-1">{legend}</div>}
            <div className="h-56">{children}</div>
          </div>
        )}
      </div>
    </section>
  );
};

const Stat: React.FC<{ label: string; value: string; note: string; accent?: boolean }> = ({ label, value, note, accent }) => (
  <div className={`p-4 rounded-card flex flex-col min-h-32 ${accent ? 'bg-brand text-white' : 'bg-zinc-100 text-zinc-900'}`}>
    <p className={`text-sm ${accent ? 'text-white/90' : 'text-zinc-600'}`}>{label}</p>
    <p className="mt-auto text-[30px] leading-tight font-medium tracking-tight tabular-nums">{value}</p>
    <p className={`mt-1 text-xs ${accent ? 'text-white/80' : 'text-zinc-500'}`}>{note}</p>
  </div>
);

// Average against the KKM on a 50–100 scale.
const Bullet: React.FC<{ value: number | null }> = ({ value }) => {
  const pos = (v: number) => `${Math.max(0, Math.min(100, ((v - 50) / 50) * 100))}%`;
  return (
    <div className="p-4 rounded-card bg-zinc-100 flex flex-col min-h-32">
      <p className="text-sm text-zinc-600">Rata-rata nilai vs KKM</p>
      <p className="mt-auto text-[30px] leading-tight font-medium tracking-tight tabular-nums text-zinc-900">{one(value)}</p>
      <div className="relative mt-2 h-2.5 rounded-full bg-white" role="img" aria-label={`Rata-rata ${one(value)}, KKM ${KKM}`}>
        {value !== null && <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: pos(value), background: value >= KKM ? C.ink : C.brand }} />}
        <div className="absolute -top-1 -bottom-1 w-0.5 bg-zinc-900" style={{ left: pos(KKM) }} aria-hidden="true" />
      </div>
      <p className="mt-1.5 text-xs text-zinc-600">Garis hitam = KKM {KKM}</p>
    </div>
  );
};

const Select: React.FC<{ label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }> = ({ label, value, onChange, options }) => (
  <label className="flex items-center gap-2 text-sm text-zinc-600">
    <span>{label}</span>
    <select value={value} onChange={(e) => onChange(e.target.value)} className="h-10 rounded-full border border-zinc-200 bg-white px-4 text-sm text-zinc-900 cursor-pointer focus:outline-none focus:border-zinc-400">
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </label>
);

// ---------- tab ----------

const TeacherAnalyticsTab: React.FC<Props> = ({ mode, projects, schoolProjects, achievements, students, onNavigate }) => {
  const [period, setPeriod] = useState('all'); // months back, or 'all' (DTP); a year, or 'all' (kesiswaan)
  const [batch, setBatch] = useState('all');
  const [major, setMajor] = useState('all');
  const now = Date.now();

  const studentById = useMemo(() => new Map(students.map((s) => [s.uid, s])), [students]);
  const batches = useMemo(() => [...new Set(students.map((s) => s.batch).filter(Boolean) as string[])].sort(), [students]);
  const fStudents = students.filter((s) => (batch === 'all' || s.batch === batch) && (major === 'all' || s.major === major));

  const inPeriod = (iso: string) => period === 'all' || now - new Date(iso).getTime() <= Number(period) * 30 * DAY;

  const filters = (
    <div className="flex flex-wrap items-center gap-4 p-3 bg-white rounded-panel">
      {mode === 'dtp' ? (
        <Select label="Periode" value={period} onChange={setPeriod} options={[{ value: 'all', label: 'Semua waktu' }, { value: '12', label: '12 bulan terakhir' }, { value: '6', label: '6 bulan terakhir' }]} />
      ) : (
        <Select label="Tahun" value={period} onChange={setPeriod} options={[{ value: 'all', label: 'Semua tahun' }, ...[...new Set(achievements.map((a) => a.year).filter(Boolean) as string[])].sort().reverse().map((y) => ({ value: y, label: y }))]} />
      )}
      <Select label="Angkatan" value={batch} onChange={setBatch} options={[{ value: 'all', label: 'Semua angkatan' }, ...batches.map((b) => ({ value: b, label: b }))]} />
      <Select label="Jurusan" value={major} onChange={setMajor} options={[{ value: 'all', label: 'Semua jurusan' }, { value: 'SIJA', label: 'SIJA' }, { value: 'TJAT', label: 'TJAT' }]} />
    </div>
  );

  if (mode === 'dtp') {
    const fp = projects.filter((p) => inPeriod(p.createdAt) && (batch === 'all' || p.classGrade === batch) && (major === 'all' || p.major === major));
    const scored = fp.filter((p) => p.assessment);
    const finals = scored.map((p) => p.assessment!.finalScore);
    const avg = mean(finals);
    const respDays = scored.map((p) => (new Date(p.assessment!.gradedAt).getTime() - new Date(p.createdAt).getTime()) / DAY);
    const below = finals.filter((f) => f < KKM).length;

    const schoolScored = schoolProjects.filter((p) => p.assessment && inPeriod(p.createdAt));
    const rubric = RUBRIC.map((r) => ({
      name: r.label,
      'DTP saya': mean(scored.map((p) => p.assessment!.rubricScores[r.key])) ?? 0,
      'Rata-rata sekolah': mean(schoolScored.map((p) => p.assessment!.rubricScores[r.key])) ?? 0,
    }));
    const weakest = [...rubric].sort((a, b) => a['DTP saya'] - b['DTP saya'])[0];

    const bins = Array.from({ length: 10 }, (_, i) => 50 + i * 5).map((lo) => ({
      name: `${lo}–${lo + 4}`, lo, Proyek: finals.filter((f) => Math.min(95, Math.floor(f / 5) * 5) === lo).length,
    })).filter((b) => b.lo >= 55);

    const state = (uid: string) => {
      const mine = fp.filter((p) => p.authorId === uid || p.teamMembers?.some((m) => m.id === uid));
      if (mine.some((p) => p.status === 'approved')) return 'Terverifikasi';
      if (mine.some((p) => p.status === 'in_review')) return 'Menunggu nilai';
      if (mine.some((p) => p.status === 'needs_revision')) return 'Perlu revisi';
      return 'Belum kirim';
    };
    const byBatch = [...new Set(fStudents.map((s) => s.batch || '-'))].sort().map((b) => {
      const row: Record<string, string | number> = { name: b };
      STUDENT_STATES.forEach((st) => { row[st.key] = 0; });
      fStudents.filter((s) => (s.batch || '-') === b).forEach((s) => { (row[state(s.uid)] as number)++; });
      return row;
    });
    const notSent = byBatch.reduce((n, r) => n + (r['Belum kirim'] as number), 0);

    const months = Array.from({ length: 12 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 11 + i); return d; });
    const trend = months.map((d) => {
      const xs = scored.filter((p) => { const g = new Date(p.assessment!.gradedAt); return g.getFullYear() === d.getFullYear() && g.getMonth() === d.getMonth(); })
        .map((p) => (new Date(p.assessment!.gradedAt).getTime() - new Date(p.createdAt).getTime()) / DAY);
      return { name: d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }), Hari: mean(xs) };
    }).filter((m) => m.Hari !== null);

    const toGrade = { label: 'Buka Validasi Proyek', onClick: () => onNavigate('projects') };
    return (
      <div className="space-y-5">
        {filters}
        <div className="bg-white rounded-panel p-3 grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label="Proyek dinilai" value={String(scored.length)} note={`${below} di bawah KKM`} accent />
          <Stat label="Siswa aktif" value={`${fStudents.length - notSent}/${fStudents.length}`} note="Sudah mengirim karya" />
          <Stat label="Waktu respons" value={`${one(mean(respDays))} hari`} note="Rata-rata kirim sampai dinilai" />
          <Bullet value={avg} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card
            title="Profil rubrik"
            summary={weakest ? `Kriteria terlemah: ${weakest.name} (${one(weakest['DTP saya'])}).` : ''}
            empty={scored.length ? undefined : 'Belum ada proyek yang dinilai di filter ini.'}
            action={toGrade}
            legend={<LegendRow items={[{ label: 'DTP saya', color: C.brand }, { label: 'Rata-rata sekolah', color: C.muted }]} />}
            table={{ head: ['Kriteria', 'DTP saya', 'Sekolah'], rows: rubric.map((r) => [r.name, r['DTP saya'], r['Rata-rata sekolah']]) }}
          >
            <ResponsiveContainer>
              <BarChart data={rubric} layout="vertical" margin={{ left: 8, right: 16 }} barGap={2} barCategoryGap="22%">
                <CartesianGrid horizontal={false} stroke="#fff" />
                <XAxis type="number" domain={[50, 100]} ticks={[50, 60, 70, 80, 90, 100]} {...axis} />
                <YAxis type="category" dataKey="name" width={104} {...axis} />
                <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
                <Bar dataKey="DTP saya" fill={C.brand} radius={[0, 4, 4, 0]} isAnimationActive={!reduceMotion} />
                <Bar dataKey="Rata-rata sekolah" fill={C.muted} radius={[0, 4, 4, 0]} isAnimationActive={!reduceMotion} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card
            title="Sebaran nilai akhir"
            summary={`${below} dari ${finals.length} proyek di bawah KKM ${KKM}.`}
            empty={finals.length ? undefined : 'Belum ada nilai di filter ini.'}
            action={toGrade}
            legend={<LegendRow items={[{ label: `Di bawah KKM`, color: C.brand }, { label: 'Lulus KKM', color: C.muted }]} />}
            table={{ head: ['Rentang nilai', 'Proyek'], rows: bins.map((b) => [b.name, b.Proyek]) }}
          >
            <ResponsiveContainer>
              <BarChart data={bins} margin={{ right: 8, top: 20 }} barCategoryGap={2}>
                <CartesianGrid vertical={false} stroke="#fff" />
                <XAxis dataKey="name" {...axis} />
                <YAxis allowDecimals={false} width={28} {...axis} />
                <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
                <ReferenceLine x={`${KKM}–${KKM + 4}`} stroke={C.ink} strokeDasharray="4 3" label={{ value: `KKM ${KKM}`, position: 'top', fill: C.ink, fontSize: 12 }} />
                <Bar dataKey="Proyek" radius={[4, 4, 0, 0]} isAnimationActive={!reduceMotion}>
                  {bins.map((b) => <Cell key={b.name} fill={b.lo < KKM ? C.brand : C.muted} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card
            title="Status siswa per angkatan"
            summary={`${notSent} dari ${fStudents.length} siswa belum mengirim proyek.`}
            empty={fStudents.length ? undefined : 'Tidak ada siswa di filter ini.'}
            legend={<LegendRow items={STUDENT_STATES.map((s) => ({ label: s.key, color: s.color }))} />}
            action={{ label: 'Buka Siswa DTP Saya', onClick: () => onNavigate('siswa') }}
            table={{ head: ['Angkatan', ...STUDENT_STATES.map((s) => s.key)], rows: byBatch.map((r) => [r.name as string, ...STUDENT_STATES.map((s) => r[s.key] as number)]) }}
          >
            <ResponsiveContainer>
              <BarChart data={byBatch} margin={{ right: 8 }} barCategoryGap="30%">
                <CartesianGrid vertical={false} stroke="#fff" />
                <XAxis dataKey="name" {...axis} />
                <YAxis allowDecimals={false} width={28} {...axis} />
                <Tooltip content={<Tip unit=" siswa" />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
                {STUDENT_STATES.map((s, i) => (
                  <Bar key={s.key} dataKey={s.key} stackId="a" fill={s.color} stroke="#fff" strokeWidth={2} radius={i === STUDENT_STATES.length - 1 ? [4, 4, 0, 0] : 0} isAnimationActive={!reduceMotion} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card
            title="Waktu respons per bulan"
            summary={trend.length ? `Rata-rata hari dari kirim sampai dinilai, ${trend.length} bulan terakhir yang ada penilaian.` : ''}
            empty={trend.length >= 4 ? undefined : 'Butuh penilaian di minimal 4 bulan untuk menampilkan tren.'}
            table={{ head: ['Bulan', 'Hari'], rows: trend.map((t) => [t.name, t.Hari as number]) }}
          >
            <ResponsiveContainer>
              <LineChart data={trend} margin={{ right: 12, top: 8 }}>
                <CartesianGrid vertical={false} stroke="#fff" />
                <XAxis dataKey="name" {...axis} />
                <YAxis width={28} {...axis} />
                <Tooltip content={<Tip unit=" hari" />} cursor={{ stroke: C.muted }} />
                <Line dataKey="Hari" stroke={C.brand} strokeWidth={2} dot={{ r: 4, fill: C.brand, stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6 }} isAnimationActive={!reduceMotion} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>
    );
  }

  // ---------- kesiswaan ----------
  const ofStudent = (a: UnifiedAchievement) => (a.authorId ? studentById.get(a.authorId) : undefined);
  const matches = (a: UnifiedAchievement) => {
    const st = ofStudent(a);
    return (batch === 'all' || st?.batch === batch) && (major === 'all' || st?.major === major);
  };
  const scoped = achievements.filter(matches); // every year, for the trend
  const fa = scoped.filter((a) => period === 'all' || a.year === period);
  const ok = fa.filter((a) => a.status === 'approved');
  const revisionRate = fa.length ? (fa.filter((a) => a.status === 'needs_revision').length / fa.length) * 100 : null;
  const withPrestasi = new Set(ok.map((a) => a.authorId));
  const coverage = fStudents.length ? (fStudents.filter((s) => withPrestasi.has(s.uid)).length / fStudents.length) * 100 : null;

  const levels = TINGKAT_JUARA_LEVELS.map((lv, i) => ({ name: lv, Prestasi: ok.filter((a) => normalizeTingkatJuara(a.level) === lv).length, color: C.ramp[i] }));
  const topLevel = [...levels].reverse().find((l) => l.Prestasi > 0);

  const years = [...new Set(scoped.map((a) => a.year).filter(Boolean) as string[])].sort();
  const trend = years.map((y) => {
    const xs = scoped.filter((a) => a.status === 'approved' && a.year === y);
    return { name: y, SIJA: xs.filter((a) => ofStudent(a)?.major === 'SIJA').length, TJAT: xs.filter((a) => ofStudent(a)?.major === 'TJAT').length };
  });

  const byBatch = [...new Set(fStudents.map((s) => s.batch || '-'))].sort().map((b) => {
    const xs = fStudents.filter((s) => (s.batch || '-') === b);
    return { name: b, Persen: xs.length ? (xs.filter((s) => withPrestasi.has(s.uid)).length / xs.length) * 100 : 0 };
  });

  const fieldCount = new Map<string, number>();
  ok.forEach((a) => fieldCount.set(a.category || 'Lainnya', (fieldCount.get(a.category || 'Lainnya') || 0) + 1));
  const fields = [...fieldCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, n]) => ({ name, Prestasi: n }));

  const toValidate = { label: 'Buka Validasi Prestasi', onClick: () => onNavigate('prestasi') };
  return (
    <div className="space-y-5">
      {filters}
      <div className="bg-white rounded-panel p-3 grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Tervalidasi" value={String(ok.length)} note="Prestasi tampil di profil siswa" accent />
        <Stat label="Tingkat tertinggi" value={topLevel?.name ?? '–'} note="Prestasi tervalidasi tertinggi" />
        <Stat label="Cakupan siswa" value={coverage === null ? '–' : `${one(coverage)}%`} note="Siswa dengan minimal 1 prestasi" />
        <Stat label="Tingkat revisi" value={revisionRate === null ? '–' : `${one(revisionRate)}%`} note="Pengajuan yang dikembalikan" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card
          title="Prestasi per tingkat"
          summary={topLevel ? `Tingkat tertinggi yang dicapai: ${topLevel.name} (${topLevel.Prestasi}).` : ''}
          empty={ok.length ? undefined : 'Belum ada prestasi tervalidasi di filter ini.'}
          action={toValidate}
          table={{ head: ['Tingkat', 'Prestasi'], rows: levels.map((l) => [l.name, l.Prestasi]) }}
        >
          <ResponsiveContainer>
            <BarChart data={levels} margin={{ right: 8, top: 18 }} barCategoryGap="30%">
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis allowDecimals={false} width={28} {...axis} />
              <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <Bar dataKey="Prestasi" radius={[4, 4, 0, 0]} label={{ position: 'top', fill: C.ink, fontSize: 12 }} isAnimationActive={!reduceMotion}>
                {levels.map((l) => <Cell key={l.name} fill={l.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Tren prestasi tervalidasi per tahun"
          summary="Selalu menampilkan semua tahun, filter tahun tidak berlaku di sini."
          empty={trend.length >= 2 ? undefined : 'Butuh data minimal 2 tahun untuk menampilkan tren.'}
          legend={<LegendRow items={[{ label: 'SIJA', color: C.brand }, { label: 'TJAT', color: C.ink, dashed: true }]} />}
          table={{ head: ['Tahun', 'SIJA', 'TJAT'], rows: trend.map((t) => [t.name, t.SIJA, t.TJAT]) }}
        >
          <ResponsiveContainer>
            <LineChart data={trend} margin={{ right: 12, top: 8 }}>
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis allowDecimals={false} width={28} {...axis} />
              <Tooltip content={<Tip />} cursor={{ stroke: C.muted }} />
              <Line dataKey="SIJA" stroke={C.brand} strokeWidth={2} dot={{ r: 4, fill: C.brand, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={!reduceMotion} />
              <Line dataKey="TJAT" stroke={C.ink} strokeWidth={2} strokeDasharray="6 4" dot={{ r: 4, fill: C.ink, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={!reduceMotion} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Cakupan siswa per angkatan"
          summary="Persen siswa yang punya minimal 1 prestasi tervalidasi."
          empty={fStudents.length ? undefined : 'Tidak ada siswa di filter ini.'}
          table={{ head: ['Angkatan', 'Persen'], rows: byBatch.map((b) => [b.name, b.Persen]) }}
        >
          <ResponsiveContainer>
            <BarChart data={byBatch} margin={{ right: 8, top: 18 }} barCategoryGap="35%">
              <CartesianGrid vertical={false} stroke="#fff" />
              <XAxis dataKey="name" {...axis} />
              <YAxis domain={[0, 100]} unit="%" width={40} {...axis} />
              <Tooltip content={<Tip unit="%" />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <Bar dataKey="Persen" fill={C.brand} radius={[4, 4, 0, 0]} label={{ position: 'top', fill: C.ink, fontSize: 12, formatter: (v: unknown) => `${Math.round(Number(v))}%` }} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Bidang terbanyak"
          summary={fields[0] ? `Paling banyak: ${fields[0].name} (${fields[0].Prestasi}).` : ''}
          empty={fields.length ? undefined : 'Belum ada prestasi tervalidasi di filter ini.'}
          table={{ head: ['Bidang', 'Prestasi'], rows: fields.map((f) => [f.name, f.Prestasi]) }}
        >
          <ResponsiveContainer>
            <BarChart data={fields} layout="vertical" margin={{ left: 8, right: 24 }} barCategoryGap="25%">
              <CartesianGrid horizontal={false} stroke="#fff" />
              <XAxis type="number" allowDecimals={false} {...axis} />
              <YAxis type="category" dataKey="name" width={150} {...axis} />
              <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.7 }} />
              <Bar dataKey="Prestasi" fill={C.brand} radius={[0, 4, 4, 0]} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
};

export default TeacherAnalyticsTab;
