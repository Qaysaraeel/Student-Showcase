// "Karya masuk vs dinilai" chart on the admin Pusat Kontrol. Loaded lazily so recharts stays out of the main bundle.
import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Project } from '../../types';
import { axis, C, reduceMotion, Tip } from '../TeacherAnalyticsTab';

const MONTHS = 6;

const AdminFlowChart: React.FC<{ projects: Project[] }> = ({ projects }) => {
  const submitted = projects.filter((p) => p.status !== 'draft');
  const now = new Date();
  const flow = Array.from({ length: MONTHS }, (_, i) => {
    const m = new Date(now.getFullYear(), now.getMonth() - (MONTHS - 1 - i), 1);
    const k = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`;
    return {
      name: m.toLocaleDateString('id-ID', { month: 'short' }),
      Masuk: submitted.filter((p) => p.createdAt?.startsWith(k)).length,
      Dinilai: submitted.filter((p) => p.assessment?.gradedAt?.startsWith(k)).length
    };
  });
  const total = flow.reduce((s, f) => s + f.Masuk, 0);

  return (
    <div className="mt-4 flex-1 flex flex-col rounded-card bg-zinc-100 p-3">
      <ul className="flex items-center gap-4 text-xs text-zinc-600 mb-2">
        <li className="mr-auto font-medium text-zinc-900">Arus penilaian</li>
        <li className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs pixel-brand" aria-hidden="true" />
          Masuk
        </li>
        <li className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-zinc-900" aria-hidden="true" />
          Dinilai
        </li>
      </ul>
      {total === 0 ? (
        <p className="flex-1 min-h-44 flex items-center justify-center text-sm text-zinc-500">Belum ada karya masuk.</p>
      ) : (
        <div className="flex-1 min-h-44">
          <ResponsiveContainer>
            <BarChart data={flow} margin={{ top: 4, right: 4, left: -8, bottom: 0 }} barGap={3} barCategoryGap="22%">
              <defs>
                {/* Telkom stepped-pixel fill */}
                <pattern id="admin-pixel" width="6" height="6" patternUnits="userSpaceOnUse">
                  <rect width="6" height="6" fill={C.brand} />
                  <rect width="3" height="3" fill="#fff" fillOpacity={0.35} />
                  <rect x="3" y="3" width="3" height="3" fill="#fff" fillOpacity={0.35} />
                </pattern>
              </defs>
              <CartesianGrid vertical={false} stroke={C.grid} strokeDasharray="3 3" />
              <XAxis dataKey="name" {...axis} />
              <YAxis allowDecimals={false} width={28} {...axis} />
              <Tooltip content={<Tip />} cursor={{ fill: '#fff', fillOpacity: 0.6 }} />
              <Bar dataKey="Masuk" fill="url(#admin-pixel)" radius={[4, 4, 0, 0]} isAnimationActive={!reduceMotion} />
              <Bar dataKey="Dinilai" fill="#18181B" radius={[4, 4, 0, 0]} isAnimationActive={!reduceMotion} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default AdminFlowChart;
