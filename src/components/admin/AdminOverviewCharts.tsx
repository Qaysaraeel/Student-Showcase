// Overview charts on the admin Pusat Kontrol. Loaded lazily so recharts stays out of the main bundle.
import React from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Project } from '../../types';
import type { UnifiedAchievement } from '../../context/AchievementContext';
import { normalizeTingkatJuara, TINGKAT_JUARA_LEVELS } from '../StudentWorkspace';
import { axis, C, Card, LegendRow, reduceMotion, Tip } from '../TeacherAnalyticsTab';
import { DTP_CODE, DTP_FIELDS } from './AdminControlTab';


const MONTHS = 6;

type Props = { projects: Project[]; achievements: UnifiedAchievement[]; onOpenProjects: () => void; onOpenPrestasi: () => void };

const AdminOverviewCharts: React.FC<Props> = ({ projects, achievements, onOpenProjects, onOpenPrestasi }) => {
  const submitted = projects.filter((p) => p.status !== 'draft');

  // A. Karya masuk vs dinilai, last 6 calendar months (YYYY-MM keys).
  const now = new Date();
  const months = Array.from({ length: MONTHS }, (_, i) => new Date(now.getFullYear(), now.getMonth() - (MONTHS - 1 - i), 1));
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const flow = months.map((m) => {
    const k = key(m);
    return {
      name: m.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }),
      Masuk: submitted.filter((p) => p.createdAt?.startsWith(k)).length,
      Dinilai: submitted.filter((p) => p.assessment?.gradedAt?.startsWith(k)).length
    };
  });
  const flowIn = flow.reduce((s, f) => s + f.Masuk, 0);
  const flowGraded = flow.reduce((s, f) => s + f.Dinilai, 0);

  // B. Status karya per DTP.
  const byDtp = DTP_FIELDS.map((field) => {
    const xs = submitted.filter((p) => p.category === field);
    return {
      name: DTP_CODE[field],
      field,
      Menunggu: xs.filter((p) => p.status === 'in_review').length,
      Revisi: xs.filter((p) => p.status === 'needs_revision').length,
      Terverifikasi: xs.filter((p) => p.status === 'approved').length
    };
  });
  const busiest = [...byDtp].sort((a, b) => b.Menunggu - a.Menunggu)[0];

  // C. Prestasi tervalidasi per tingkat.
  const ok = achievements.filter((a) => a.status === 'approved');
  const levels = TINGKAT_JUARA_LEVELS.map((lv, i) => ({ name: lv, Prestasi: ok.filter((a) => normalizeTingkatJuara(a.level) === lv).length, color: C.ramp[i] }));
  const intl = levels[levels.length - 1].Prestasi;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
      <Card
        title="Karya masuk vs dinilai"
        summary={`${MONTHS} bulan terakhir: ${flowIn} masuk, ${flowGraded} dinilai.`}
        empty={flowIn || flowGraded ? undefined : `Belum ada karya masuk dalam ${MONTHS} bulan terakhir.`}
        legend={<LegendRow items={[{ label: 'Masuk', color: C.brand }, { label: 'Dinilai', color: C.ink, dashed: true }]} />}
        table={{ head: ['Bulan', 'Masuk', 'Dinilai'], rows: flow.map((f) => [f.name, f.Masuk, f.Dinilai]) }}
      >
        <ResponsiveContainer>
          <LineChart data={flow} margin={{ right: 12, top: 8 }}>
            <CartesianGrid vertical={false} stroke={C.grid} />
            <XAxis dataKey="name" {...axis} />
            <YAxis allowDecimals={false} width={28} {...axis} />
            <Tooltip content={<Tip />} cursor={{ stroke: C.muted }} />
            <Line dataKey="Masuk" stroke={C.brand} strokeWidth={2} dot={{ r: 4, fill: C.brand, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={!reduceMotion} />
            <Line dataKey="Dinilai" stroke={C.ink} strokeWidth={2} strokeDasharray="6 4" dot={{ r: 4, fill: C.ink, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={!reduceMotion} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <Card
        title="Status karya per DTP"
        summary={busiest?.Menunggu ? `Antrean terbanyak: ${busiest.field} (${busiest.Menunggu} menunggu).` : 'Tidak ada karya yang menunggu nilai.'}
        empty={submitted.length ? undefined : 'Belum ada karya yang dikirim.'}
        action={{ label: 'Buka daftar karya', onClick: onOpenProjects }}
        legend={
          <LegendRow
            items={[
              { label: 'Menunggu', color: C.warning },
              { label: 'Revisi', color: C.error },
              { label: 'Terverifikasi', color: C.success }
            ]}
          />
        }
        table={{ head: ['Bidang', 'Menunggu', 'Revisi', 'Terverifikasi'], rows: byDtp.map((d) => [d.field, d.Menunggu, d.Revisi, d.Terverifikasi]) }}
      >
        <ResponsiveContainer>
          <BarChart data={byDtp} margin={{ right: 8 }} barCategoryGap="25%">
            <CartesianGrid vertical={false} stroke={C.grid} />
            <XAxis dataKey="name" {...axis} />
            <YAxis allowDecimals={false} width={28} {...axis} />
            <Tooltip
              content={({ active, payload, label }) => (
                <Tip active={active} payload={payload as never} label={byDtp.find((d) => d.name === label)?.field ?? label} />
              )}
              cursor={{ fill: '#F2F4F7' }}
            />
            <Bar dataKey="Menunggu" stackId="s" fill={C.warning} isAnimationActive={!reduceMotion} />
            <Bar dataKey="Revisi" stackId="s" fill={C.error} isAnimationActive={!reduceMotion} />
            <Bar dataKey="Terverifikasi" stackId="s" fill={C.success} radius={[4, 4, 0, 0]} isAnimationActive={!reduceMotion} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card
        title="Prestasi per tingkat"
        summary={`${ok.length} prestasi tervalidasi${intl ? `, ${intl} tingkat internasional` : ''}.`}
        empty={ok.length ? undefined : 'Belum ada prestasi tervalidasi.'}
        action={{ label: 'Buka daftar prestasi', onClick: onOpenPrestasi }}
        table={{ head: ['Tingkat', 'Prestasi'], rows: levels.map((l) => [l.name, l.Prestasi]) }}
      >
        <ResponsiveContainer>
          <BarChart data={levels} margin={{ right: 8, top: 18 }} barCategoryGap="30%">
            <CartesianGrid vertical={false} stroke={C.grid} />
            <XAxis dataKey="name" {...axis} />
            <YAxis allowDecimals={false} width={28} {...axis} />
            <Tooltip content={<Tip />} cursor={{ fill: '#F2F4F7' }} />
            <Bar dataKey="Prestasi" radius={[4, 4, 0, 0]} label={{ position: 'top', fill: C.ink, fontSize: 12 }} isAnimationActive={!reduceMotion}>
              {levels.map((l) => (
                <Cell key={l.name} fill={l.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
};

export default AdminOverviewCharts;
