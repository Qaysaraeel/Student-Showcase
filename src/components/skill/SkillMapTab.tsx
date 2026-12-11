// "Peta Kompetensi" dashboard tab: intro, the questionnaire, or the result (radar, top 3 DTP, PKL regions).
import React, { useMemo, useState } from 'react';
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ArrowRight, RotateCcw, Upload } from 'lucide-react';
import type { Project, UserProfile } from '../../types';
import type { UnifiedAchievement } from '../../context/AchievementContext';
import { useSkillProfile } from '../../context/useSkillProfile';
import { AXES } from '../../data/skillQuestionnaire';
import type { SkillAxis } from '../../types';
import { computeValidation, rankOf, type AxisStatus } from '../../lib/skillScoring';
import { DTP_CODE } from '../admin/AdminControlTab';
import { PageHeader, PrimaryButton } from '../FormKit';
import { SkillQuestionnaire } from './SkillQuestionnaire';
import type { AsistenKarier } from '../agent/useAsistenKarier';

// Evidence status reads as quiet text with a dot, never as a score change.
const STATUS: Record<AxisStatus, { label: string; dot: string; text: string }> = {
  confirmed: { label: 'Terbukti di karya', dot: 'bg-emerald-500', text: 'text-emerald-700' },
  none: { label: 'Belum ada bukti', dot: 'bg-zinc-300', text: 'text-zinc-500' },
  check: { label: 'Perkuat dengan karya', dot: 'bg-amber-500', text: 'text-amber-700' }
};

// One concrete practice tip per axis, for the weakest one.
const TIP: Record<SkillAxis, string> = {
  technical: 'Pilih satu teknik baru di bidangmu dan pakai di karya berikutnya.',
  problemSolving: 'Tulis masalah, dugaan penyebab, dan cara ujimu sebelum mulai membuat.',
  creativity: 'Buat dua versi berbeda dari satu fitur, lalu pilih yang terbaik.',
  communication: 'Di karya berikutnya, tulis latar belakang, proses, dan hasil uji dengan rapi.',
  teamwork: 'Kerjakan satu karya bersama teman dan bagi peran dengan jelas.',
  planning: 'Pecah karya berikutnya jadi target mingguan dan catat progresnya.',
  learning: 'Pelajari satu alat baru dan tunjukkan hasilnya dalam karya.'
};

const SECTIONS = ['Minat bidang', 'Kemampuan diri', 'Situasi kerja', 'Tujuan & PKL'];

const dtpName = (code: string) => Object.keys(DTP_CODE).find((name) => DTP_CODE[name] === code) ?? code;

export const SkillMapTab: React.FC<{
  user: UserProfile;
  projects: Project[];
  achievements: UnifiedAchievement[];
  agent?: AsistenKarier;
  onUpload?: () => void;
}> = ({ user, projects, achievements, agent, onUpload }) => {
  const { profile, loading, saveDraft, submit } = useSkillProfile(user.uid);
  const [filling, setFilling] = useState(false);

  const done = profile?.status === 'completed' && profile.scores;
  const validation = useMemo(
    () => (done ? computeValidation(profile!.scores!, user.uid, projects, achievements) : null),
    [done, profile, user.uid, projects, achievements]
  );

  if (loading) return <div className="h-64 rounded-panel bg-white border border-zinc-200 animate-pulse" />;

  if (filling) {
    return (
      <SkillQuestionnaire
        initial={(profile?.status === 'draft' ? profile.answers : profile?.draftAnswers) ?? {}}
        hasConsent={!!profile?.consentAt}
        onSaveDraft={saveDraft}
        onSubmit={async (a) => {
          await submit(a);
          setFilling(false);
        }}
        onCancel={() => setFilling(false)}
      />
    );
  }

  if (!done) {
    const started = !!profile && Object.keys(profile.answers).length > 0;
    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        <PageHeader title="Peta Kompetensi" description="Kenali kekuatan, minat, dan bidang yang paling cocok untukmu sebelum PKL." />
        <section className="bg-white rounded-panel p-6 sm:p-8 grid lg:grid-cols-2 gap-8 lg:gap-12">
          <div>
            <h2 className="text-xl font-medium text-zinc-900">{started ? 'Lanjutkan kuesionermu' : 'Isi kuesioner kompetensi'}</h2>
            <p className="mt-2 text-sm text-zinc-600 leading-relaxed max-w-md">
              Sekitar 12 menit. Jawab sesuai kebiasaanmu, bukan yang terdengar bagus. Hasilnya berupa peta tujuh kompetensi, tiga rekomendasi
              bidang DTP, dan wilayah PKL pilihanmu untuk Hubin.
            </p>
            <PrimaryButton type="button" className="mt-6" onClick={() => setFilling(true)}>
              {started ? 'Lanjutkan kuesioner' : 'Mulai kuesioner'} <ArrowRight className="w-4 h-4" />
            </PrimaryButton>
            <p className="mt-4 text-xs text-zinc-500">Jawabanmu hanya bisa dilihat olehmu dan admin sekolah.</p>
          </div>
          <ol className="divide-y divide-zinc-100 self-start">
            {SECTIONS.map((t, i) => (
              <li key={t} className="flex items-center gap-4 py-3">
                <span className="text-sm text-zinc-400 tabular-nums w-5">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-sm font-medium text-zinc-900">{t}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    );
  }

  const p = profile!;
  const scores = p.scores!;
  const fit = p.dtpFit ?? [];
  const myCode = user.specialization ? DTP_CODE[user.specialization] : undefined;
  const prev = p.history?.length ? p.history[p.history.length - 1].scores : null;
  // An active plan shows its target: each trained axis 10 points higher.
  const trained = agent?.plans.find((x) => x.status === 'active')?.payload.skillsTrained ?? [];
  const data = AXES.map((a) => ({
    axis: a.label.split(' ')[0],
    full: a.label,
    score: scores[a.key],
    prev: prev?.[a.key] ?? 0,
    target: trained.includes(a.key) ? Math.min(100, scores[a.key] + 10) : scores[a.key]
  }));
  const ranked = [...AXES].sort((a, b) => scores[b.key] - scores[a.key]);
  const growth = ranked[ranked.length - 1];
  const proven = AXES.filter((a) => validation![a.key].status === 'confirmed').length;
  const delta = prev ? Math.round(AXES.reduce((n, a) => n + scores[a.key] - prev[a.key], 0) / AXES.length) : null;
  // Next steps: prove the strongest unproven skill, then practise the weakest.
  const unproven = ranked.find((a) => validation![a.key].status !== 'confirmed' && scores[a.key] >= 70);
  const retaking = !!p.draftAnswers && Object.keys(p.draftAnswers).length > 0;
  const date = new Date(p.completedAt!).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <PageHeader
        title="Peta Kompetensi"
        description={`Hasil kuesioner ${date}. Skor berasal dari jawabanmu; karya dan prestasi menjadi bukti.`}
        action={
          <button
            type="button"
            onClick={() => setFilling(true)}
            className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-white text-zinc-900 text-sm font-medium hover:bg-zinc-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" /> {retaking ? 'Lanjutkan isi ulang' : 'Isi ulang'}
          </button>
        }
      />

      <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-4">
        {/* Big square: the radar is the centre of the page */}
        <section
          className="bg-white rounded-panel p-6 flex flex-col lg:aspect-square"
          style={{ backgroundImage: 'radial-gradient(#E4E7EC 1px, transparent 1px)', backgroundSize: '14px 14px' }}
        >
          <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">Profil kompetensi</p>
          <h2 className="mt-2 text-xl lg:text-2xl font-medium tracking-tight text-zinc-900 leading-snug max-w-md">
            Kamu kuat di <span className="text-brand">{ranked[0].label}</span> dan <span className="text-brand">{ranked[1].label}</span>.
          </h2>
          <div className="flex-1 min-h-[300px] -mx-2">
            <ResponsiveContainer>
              <RadarChart data={data} outerRadius="70%">
                <PolarGrid stroke="#E4E4E7" />
                <PolarAngleAxis dataKey="axis" tick={{ fontSize: 12, fill: '#71717A' }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Tooltip
                  formatter={(v, name) => [v, name === 'score' ? 'Skor' : name === 'prev' ? 'Kuesioner lalu' : 'Target rencana']}
                  labelFormatter={(_, pl) => pl?.[0]?.payload.full}
                  contentStyle={{ borderRadius: 12, border: '1px solid #E4E4E7', fontSize: 12 }}
                />
                {prev && <Radar dataKey="prev" stroke="#A1A1AA" strokeWidth={1} fill="none" isAnimationActive={false} />}
                {trained.length > 0 && <Radar dataKey="target" stroke="#18181B" strokeWidth={1.5} strokeDasharray="4 4" fill="none" isAnimationActive={false} />}
                <Radar dataKey="score" stroke="#E52535" strokeWidth={2} fill="#E52535" fillOpacity={0.12} dot={{ r: 3.5, fill: '#E52535', strokeWidth: 0 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-2"><span className="w-2 h-2 bg-brand" aria-hidden="true" /> Skormu</span>
              {prev && <span className="inline-flex items-center gap-2"><span className="w-4 h-px bg-zinc-400" aria-hidden="true" /> Kuesioner lalu</span>}
              {trained.length > 0 && (
                <span className="inline-flex items-center gap-2">
                  <svg width="16" height="2" aria-hidden><line x1="0" y1="1" x2="16" y2="1" stroke="#18181B" strokeWidth="1.5" strokeDasharray="4 4" /></svg>
                  Target rencana
                </span>
              )}
            </div>
            <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">
              {proven} dari {AXES.length} terbukti di karya
            </span>
          </div>
        </section>

        <div className="flex flex-col gap-4">
          {/* Scores with evidence */}
          <section className="bg-white rounded-panel p-6 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">Skor & bukti</p>
                <h2 className="mt-1 text-base font-medium text-zinc-900">7 kompetensi</h2>
              </div>
              {delta !== null && (
                <span className={`text-xs font-medium tabular-nums ${delta >= 0 ? 'text-emerald-700' : 'text-zinc-500'}`}>
                  {delta >= 0 ? '+' : ''}{delta} rata-rata sejak lalu
                </span>
              )}
            </div>
            <ul className="mt-3">
              {ranked.map((a) => {
                const st = STATUS[validation![a.key].status];
                const lit = Math.round(scores[a.key] / 10);
                return (
                  <li key={a.key} className="grid grid-cols-[minmax(0,1fr)_auto_2rem] sm:grid-cols-[minmax(0,1fr)_auto_2rem_auto] items-center gap-x-3 py-2 border-b border-zinc-100 last:border-0">
                    <span className="text-sm text-zinc-900 truncate" title={a.label}>{a.label}</span>
                    <span className="flex gap-0.5" aria-hidden="true">
                      {Array.from({ length: 10 }, (_, i) => (
                        <span key={i} className={`w-2 h-2.5 ${i < lit ? (a.key === growth.key ? 'bg-brand' : 'bg-zinc-900') : 'bg-zinc-100'}`} />
                      ))}
                    </span>
                    <span className="text-sm font-medium text-zinc-900 tabular-nums text-right">{scores[a.key]}</span>
                    <span className={`hidden sm:inline-flex items-center gap-1.5 text-xs ${st.text} justify-end`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} aria-hidden="true" />
                      {st.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Next steps */}
          <section className="bg-zinc-900 text-white rounded-panel p-6">
            <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">Langkah berikutnya</p>
            <ol className="mt-3 space-y-3">
              {unproven && (
                <li className="flex gap-3">
                  <span className="w-7 h-7 shrink-0 grid place-items-center bg-brand font-mono text-xs">01</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">Buktikan {unproven.label}</p>
                    <p className="mt-0.5 text-sm text-zinc-400 leading-relaxed">
                      Skormu {scores[unproven.key]}, tapi belum ada karya disetujui yang menunjukkannya.
                    </p>
                    {onUpload && (
                      <button
                        type="button"
                        onClick={onUpload}
                        className="mt-2 inline-flex items-center gap-2 h-9 px-4 rounded-full bg-white text-zinc-900 text-sm font-medium hover:bg-zinc-200 transition-colors cursor-pointer"
                      >
                        <Upload className="w-4 h-4" aria-hidden="true" /> Unggah karya
                      </button>
                    )}
                  </div>
                </li>
              )}
              <li className="flex gap-3">
                <span className="w-7 h-7 shrink-0 grid place-items-center bg-white/10 font-mono text-xs">{unproven ? '02' : '01'}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">Latih {growth.label} ({scores[growth.key]})</p>
                  <p className="mt-0.5 text-sm text-zinc-400 leading-relaxed">{TIP[growth.key]}</p>
                </div>
              </li>
            </ol>
          </section>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Top 3 DTP */}
        <section className="bg-white rounded-panel p-6">
          <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">Rekomendasi bidang</p>
          <p className="mt-1 text-sm text-zinc-600">Gabungan minat (60%) dan kecocokan kompetensi (40%).</p>
          <ol className="mt-4 space-y-4">
            {fit.slice(0, 3).map((f, i) => (
              <li key={f.code}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium text-zinc-900">
                    <span className={`font-mono mr-2 ${i === 0 ? 'text-brand' : 'text-zinc-400'}`}>{String(i + 1).padStart(2, '0')}</span>
                    {dtpName(f.code)}
                  </span>
                  <span className="text-sm font-medium text-zinc-900 tabular-nums">{f.score}%</span>
                </div>
                <div className="mt-2 h-1.5 bg-zinc-100">
                  <div className={`h-full ${i === 0 ? 'bg-brand' : 'bg-zinc-900'}`} style={{ width: `${f.score}%` }} />
                </div>
                <p className="mt-1.5 text-xs text-zinc-500 leading-relaxed">Cocok karena {f.reason}.</p>
              </li>
            ))}
          </ol>
          {myCode && fit.length > 0 && (
            <p className="mt-4 px-4 py-3 rounded-card bg-zinc-50 text-sm text-zinc-600">
              DTP-mu sekarang, <span className="font-medium text-zinc-900">{dtpName(myCode)}</span>, ada di peringkat {rankOf(fit, myCode)} dari{' '}
              {fit.length}.
            </p>
          )}
        </section>

        {/* PKL preferences */}
        <section className="bg-white rounded-panel p-6">
          <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">Preferensi PKL</p>
          <p className="mt-1 text-sm text-zinc-600">Dipakai Hubin untuk mencocokkan tempat PKL.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(p.regions ?? []).map((r, i) => (
              <span key={r} className={`inline-flex items-center gap-2 h-9 px-4 rounded-full text-sm font-medium ${i === 0 ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-900'}`}>
                <span className="font-mono text-xs opacity-60">{String(i + 1).padStart(2, '0')}</span> {r}
              </span>
            ))}
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3">
            <div className="px-4 py-3 rounded-card bg-zinc-50">
              <dt className="text-xs text-zinc-500">Target karier</dt>
              <dd className="mt-1 text-sm font-medium text-zinc-900">{p.careerTarget || '-'}</dd>
            </div>
            <div className="px-4 py-3 rounded-card bg-zinc-50">
              <dt className="text-xs text-zinc-500">Jenis tempat</dt>
              <dd className="mt-1 text-sm font-medium text-zinc-900">{p.placeTypes?.join(', ') || '-'}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
};
