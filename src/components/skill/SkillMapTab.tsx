// "Peta Kompetensi" dashboard tab: intro, the questionnaire, or the result (radar, top 3 DTP, PKL regions).
import React, { useMemo, useState } from 'react';
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ArrowRight, RotateCcw } from 'lucide-react';
import type { Project, UserProfile } from '../../types';
import type { UnifiedAchievement } from '../../context/AchievementContext';
import { useSkillProfile } from '../../context/useSkillProfile';
import { AXES } from '../../data/skillQuestionnaire';
import { computeValidation, rankOf, type AxisStatus } from '../../lib/skillScoring';
import { DTP_CODE } from '../admin/AdminControlTab';
import { PageHeader, PrimaryButton } from '../FormKit';
import { SkillQuestionnaire } from './SkillQuestionnaire';

// Evidence status reads as quiet text with a dot, never as a score change.
const STATUS: Record<AxisStatus, { label: string; dot: string; text: string }> = {
  confirmed: { label: 'Terbukti di karya', dot: 'bg-emerald-500', text: 'text-emerald-700' },
  none: { label: 'Belum ada bukti', dot: 'bg-zinc-300', text: 'text-zinc-500' },
  check: { label: 'Perkuat dengan karya', dot: 'bg-amber-500', text: 'text-amber-700' }
};

const SECTIONS = ['Minat bidang', 'Kemampuan diri', 'Situasi kerja', 'Tujuan & PKL'];

const dtpName = (code: string) => Object.keys(DTP_CODE).find((name) => DTP_CODE[name] === code) ?? code;

export const SkillMapTab: React.FC<{ user: UserProfile; projects: Project[]; achievements: UnifiedAchievement[] }> = ({ user, projects, achievements }) => {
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
  const data = AXES.map((a) => ({ axis: a.label, key: a.key, score: scores[a.key] }));
  const ranked = [...AXES].sort((a, b) => scores[b.key] - scores[a.key]);
  const growth = ranked[ranked.length - 1];
  const retaking = !!p.draftAnswers && Object.keys(p.draftAnswers).length > 0;
  const date = new Date(p.completedAt!).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <PageHeader
        title="Peta Kompetensi"
        description={`Hasil kuesioner ${date}. Skor berasal dari jawabanmu; karya dan prestasi hanya menjadi penanda bukti.`}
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

      {/* Competency: chart + the same numbers as a ranked list */}
      <section className="bg-white rounded-panel p-6 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-8">
        <div>
          <h2 className="text-base font-medium text-zinc-900">Kompetensi</h2>
          <p className="mt-1 text-sm text-zinc-600 leading-relaxed">
            Kamu paling kuat di <span className="font-medium text-zinc-900">{ranked[0].label}</span> dan{' '}
            <span className="font-medium text-zinc-900">{ranked[1].label}</span>. Ruang tumbuh terbesarmu ada di{' '}
            <span className="font-medium text-zinc-900">{growth.label}</span>.
          </p>
          <div className="h-[320px] mt-2 -mx-2">
            <ResponsiveContainer>
              <RadarChart data={data} outerRadius="66%">
                <PolarGrid stroke="#E4E4E7" />
                <PolarAngleAxis dataKey="axis" tick={{ fontSize: 12, fill: '#71717A' }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Tooltip formatter={(v) => [v, 'Skor']} contentStyle={{ borderRadius: 12, border: '1px solid #E4E4E7', fontSize: 12 }} />
                <Radar dataKey="score" stroke="#E52535" strokeWidth={2} fill="#E52535" fillOpacity={0.1} dot={{ r: 3, fill: '#E52535', strokeWidth: 0 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:border-l lg:border-zinc-100 lg:pl-8">
          <div className="flex items-baseline justify-between">
            <h3 className="text-sm font-medium text-zinc-900">Skor per kompetensi</h3>
            <span className="text-xs text-zinc-500">0–100</span>
          </div>
          <ul className="mt-3 divide-y divide-zinc-100">
            {ranked.map((a) => {
              const st = STATUS[validation![a.key].status];
              return (
                <li key={a.key} className="py-3">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-sm text-zinc-900">{a.label}</span>
                    <span className="text-base font-medium text-zinc-900 tabular-nums">{scores[a.key]}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex-1 h-1 rounded-full bg-zinc-100 overflow-hidden">
                      <div className="h-full rounded-full bg-zinc-900" style={{ width: `${scores[a.key]}%` }} />
                    </div>
                    <span className={`inline-flex items-center gap-1.5 text-xs ${st.text} w-36 justify-end`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} aria-hidden="true" />
                      {st.label}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Top 3 DTP */}
        <section className="bg-white rounded-panel p-6">
          <h2 className="text-base font-medium text-zinc-900">Rekomendasi bidang</h2>
          <p className="mt-1 text-sm text-zinc-600">Gabungan minat (60%) dan kecocokan kompetensi (40%).</p>
          <ol className="mt-4 divide-y divide-zinc-100">
            {fit.slice(0, 3).map((f, i) => (
              <li key={f.code} className="flex gap-4 py-4">
                <span className={`text-2xl font-medium tabular-nums leading-none w-7 ${i === 0 ? 'text-brand' : 'text-zinc-300'}`}>{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium text-zinc-900">{dtpName(f.code)}</span>
                    <span className="text-sm font-medium text-zinc-900 tabular-nums">{f.score}%</span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-500 leading-relaxed">Cocok karena {f.reason}.</p>
                </div>
              </li>
            ))}
          </ol>
          {myCode && fit.length > 0 && (
            <p className="mt-2 px-4 py-3 rounded-card bg-zinc-50 text-sm text-zinc-600">
              DTP-mu sekarang, <span className="font-medium text-zinc-900">{dtpName(myCode)}</span>, ada di peringkat {rankOf(fit, myCode)} dari{' '}
              {fit.length}.
            </p>
          )}
        </section>

        {/* PKL preferences */}
        <section className="bg-white rounded-panel p-6">
          <h2 className="text-base font-medium text-zinc-900">Preferensi PKL</h2>
          <p className="mt-1 text-sm text-zinc-600">Dipakai Hubin untuk mencocokkan tempat PKL.</p>
          <ol className="mt-4 divide-y divide-zinc-100">
            {(p.regions ?? []).map((r, i) => (
              <li key={r} className="flex items-center gap-4 py-3">
                <span className="text-sm text-zinc-400 tabular-nums w-7">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-sm font-medium text-zinc-900 flex-1">{r}</span>
                {i === 0 && <span className="text-xs text-zinc-500">Pilihan utama</span>}
              </li>
            ))}
          </ol>
          <dl className="mt-4 grid grid-cols-2 gap-4">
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
