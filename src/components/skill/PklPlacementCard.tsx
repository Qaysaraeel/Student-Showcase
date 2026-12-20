// The student's PKL placement as Hubin recorded it (read-only). Hidden until Hubin picks a path.
import React from 'react';
import { useMyPkl } from '../../context/usePkl';
import { effectivePeriod, formatPeriod, placementStatus } from '../../lib/pkl';
import { PklStatusBadge } from '../hubin/HubinPlacementsTab';

export const PklPlacementCard: React.FC<{ uid: string }> = ({ uid }) => {
  const { placement, wave, place } = useMyPkl(uid);
  if (!placement?.path) return null;
  const status = placementStatus(placement, wave);
  const per = effectivePeriod(placement, wave);
  const mentor = placement.companyMentor;
  const rows: [string, string][] = [
    ['Periode', formatPeriod(per.start, per.end)],
    ['Pembimbing sekolah', placement.schoolMentor || '-'],
    ['Pembimbing perusahaan', [mentor?.name, mentor?.phone].filter(Boolean).join(' · ') || '-']
  ];
  return (
    <section className="bg-white rounded-panel p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">Penempatan PKL</p>
        <PklStatusBadge status={status} />
      </div>
      {place ? (
        <>
          <h2 className="mt-2 text-xl font-medium text-zinc-900">{place.name}</h2>
          <p className="text-sm text-zinc-600">{place.city} · {place.type}</p>
          <dl className="mt-4 grid sm:grid-cols-3 gap-3">
            {rows.map(([k, v]) => (
              <div key={k} className="px-4 py-3 rounded-card bg-zinc-50">
                <dt className="text-xs text-zinc-500">{k}</dt>
                <dd className="mt-1 text-sm font-medium text-zinc-900">{v}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <p className="mt-2 text-sm text-zinc-600">
          {placement.path === 'mandiri' ? 'Kamu mencari tempat PKL sendiri. Kabari Hubin begitu ada perusahaan yang menerima.' : 'Hubin sedang mencarikan tempat PKL untukmu.'}
        </p>
      )}
    </section>
  );
};
