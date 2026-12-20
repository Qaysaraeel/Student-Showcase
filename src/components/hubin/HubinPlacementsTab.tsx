// Hubin: PKL placement records per wave (batch + major), with the student's skill map beside the form.
import React, { Suspense, lazy, useMemo, useState } from 'react';
import { Archive, ArrowLeft, Check, ChevronLeft, ChevronRight, Trash2, Briefcase, Download, MoreHorizontal, ExternalLink, FileText, Pencil, Plus, Search } from 'lucide-react';
import type { Major, PklPlace, PklPlacement, PklWave, UserProfile } from '../../types';
import { useStudents } from '../../context/useStudents';
import { useSkillProfile } from '../../context/useSkillProfile';
import type { usePkl } from '../../context/usePkl';
import { effectivePeriod, formatPeriod, PKL_PATH_LABEL, PKL_STATUS_LABEL, placementStatus, rankPlaces, toCsv, waveTiming, type PklStatus } from '../../lib/pkl';
import { AXES, PKL_REGIONS, PLACE_TYPES } from '../../data/skillQuestionnaire';
import { useProjects } from '../../context/ProjectContext';
import { useAchievements } from '../../context/AchievementContext';
import { StudentProfileCVModal } from '../StudentProfileCVModal';
import { DTP_CODE } from '../admin/AdminControlTab';
import { Modal } from '../agent/Modal';
import { inputClass } from '../FormKit';

const SkillRadar = lazy(() => import('../skill/SkillRadar')); // keeps recharts out of the main bundle

export const PKL_STATUS_CLS: Record<PklStatus, string> = {
  belum: 'bg-zinc-100 text-zinc-700',
  menunggu: 'bg-warning-subtle text-warning',
  ditempatkan: 'bg-success-subtle text-success-text',
  selesai: 'bg-zinc-900 text-white'
};

export const PklStatusBadge: React.FC<{ status: PklStatus }> = ({ status }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${PKL_STATUS_CLS[status]}`}>{PKL_STATUS_LABEL[status]}</span>
);

const waveLabel = (w: PklWave) => `${w.batch} · ${w.major}`;
const slug = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const newId = (prefix: string) => `${prefix}_${Date.now().toString(36)}`;
const selectCls = 'h-10 px-3 rounded-full bg-white border border-zinc-200 text-sm text-zinc-900 cursor-pointer';
const STATUSES: PklStatus[] = ['ditempatkan', 'selesai', 'menunggu', 'belum'];
const BAR_CLS: Record<PklStatus, string> = { ditempatkan: 'bg-success', selesai: 'bg-zinc-900', menunggu: 'bg-warning', belum: 'bg-zinc-200' };

type Row = { s: UserProfile; p?: PklPlacement; status: PklStatus; place?: PklPlace };

export const HubinPlacementsTab: React.FC<{
  me: UserProfile;
  pkl: ReturnType<typeof usePkl>;
  notify: (msg: string) => void;
  onOpenProfile?: (student: UserProfile) => void;
}> = ({ me, pkl, notify, onOpenProfile }) => {
  const students = useStudents();
  const [waveId, setWaveId] = useState<string | null>(null);
  const [filter, setFilter] = useState<PklStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [openUid, setOpenUid] = useState<string | null>(null);
  const [waveForm, setWaveForm] = useState<PklWave | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);

  const rowsOf = (w: PklWave): Row[] =>
    students
      .filter((s) => s.batch === w.batch && s.major === w.major)
      .map((s) => {
        const p = pkl.placements.find((x) => x.uid === s.uid);
        return { s, p, status: placementStatus(p, w), place: pkl.places.find((x) => x.id === p?.placeId) };
      })
      .sort((a, b) => a.s.displayName.localeCompare(b.s.displayName));

  const wave = pkl.waves.find((w) => w.id === waveId);
  const rows = useMemo(() => (wave ? rowsOf(wave) : []), [wave, students, pkl.placements, pkl.places]);
  const batches = [...new Set(students.map((s) => s.batch).filter(Boolean) as string[])].sort();
  const blankWave = (): PklWave => ({ id: newId('wave'), batch: batches[0] ?? '', major: 'TJAT', startDate: '', endDate: '', active: true, createdAt: new Date().toISOString() });
  const waveModal = waveForm && (
    <WaveFormModal wave={waveForm} batches={batches} onClose={() => setWaveForm(null)}
      onSave={async (w) => { await pkl.saveWave(w); notify('Gelombang disimpan.'); setWaveForm(null); }} />
  );

  // ---------- level 3: one student ----------
  const openIdx = rows.findIndex((r) => r.s.uid === openUid);
  const open = rows[openIdx];
  if (open && wave) {
    return (
      <PlacementDetail
        key={open.s.uid}
        student={open.s}
        position={{
          index: openIdx,
          total: rows.length,
          onPrev: openIdx > 0 ? () => setOpenUid(rows[openIdx - 1].s.uid) : undefined,
          onNext: openIdx < rows.length - 1 ? () => setOpenUid(rows[openIdx + 1].s.uid) : undefined
        }}
        wave={wave}
        placement={open.p}
        places={pkl.places}
        onBack={() => setOpenUid(null)}
        onOpenProfile={onOpenProfile}
        onSavePlace={pkl.savePlace}
        onSave={async (p) => {
          await pkl.savePlacement({ ...p, updatedAt: new Date().toISOString(), updatedBy: me.uid });
          notify(`Penempatan ${open.s.displayName} disimpan.`);
        }}
      />
    );
  }

  // ---------- level 2: one wave ----------
  if (wave) {
    const q = query.trim().toLowerCase();
    const shown = rows
      .filter((r) => filter === 'all' || r.status === filter)
      .filter((r) => !q || r.s.displayName.toLowerCase().includes(q) || (r.s.studentId ?? '').includes(q) || (r.place?.name.toLowerCase().includes(q) ?? false));
    const exportCsv = () => {
      const csv = toCsv([
        ['Nama', 'NIS', 'DTP', 'Jalur', 'Status', 'Tempat', 'Kota', 'Mulai', 'Selesai', 'Pembimbing sekolah', 'Pembimbing perusahaan', 'HP pembimbing perusahaan'],
        ...rows.map(({ s, p, status, place }) => {
          const per = effectivePeriod(p, wave);
          return [s.displayName, s.studentId, s.specialization, p?.path ? PKL_PATH_LABEL[p.path] : '', PKL_STATUS_LABEL[status], place?.name, place?.city,
            place ? per.start : '', place ? per.end : '', p?.schoolMentor, p?.companyMentor?.name, p?.companyMentor?.phone];
        })
      ]);
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      Object.assign(document.createElement('a'), { href: url, download: `pkl-${slug(wave.batch)}-${wave.major.toLowerCase()}.csv` }).click();
      URL.revokeObjectURL(url);
    };

    return (
      <div className="space-y-5 animate-in fade-in duration-200">
        <button type="button" onClick={() => { setWaveId(null); setFilter('all'); setQuery(''); }} className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />Semua gelombang
        </button>
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[28px] lg:text-[34px] font-medium text-zinc-900 tracking-tight leading-tight">{waveLabel(wave)}</h1>
            <p className="text-sm text-zinc-600 mt-1">{formatPeriod(wave.startDate, wave.endDate)} · {waveTiming(wave).label} · {rows.length} siswa</p>
          </div>
          <button type="button" onClick={exportCsv} disabled={rows.length === 0}
            className="h-10 px-4 inline-flex items-center gap-2 rounded-full bg-white text-sm font-medium text-zinc-900 hover:bg-zinc-50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
            <Download className="w-4 h-4" aria-hidden="true" />Ekspor CSV
          </button>
        </header>

        <div role="tablist" aria-label="Status penempatan" className="inline-flex flex-wrap items-center gap-1 p-1 bg-white rounded-full">
          {(['all', 'belum', 'menunggu', 'ditempatkan', 'selesai'] as const).map((id) => {
            const count = id === 'all' ? rows.length : rows.filter((r) => r.status === id).length;
            const active = filter === id;
            return (
              <button key={id} type="button" role="tab" aria-selected={active} onClick={() => setFilter(id)}
                className={`px-4 h-9 rounded-full text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer ${active ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'}`}>
                {id === 'all' ? 'Semua' : PKL_STATUS_LABEL[id]}
                <span className={`min-w-[22px] px-1.5 py-0.5 rounded-full text-xs font-medium ${active ? 'bg-white/15 text-white' : 'bg-zinc-100 text-zinc-600'}`}>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 p-3 bg-white rounded-panel">
          <label className="relative flex-1 min-w-[260px]">
            <span className="sr-only">Cari siswa</span>
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama, NIS, atau tempat PKL"
              className="w-full h-10 pl-9 pr-3 rounded-full bg-white border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400" />
          </label>
        </div>

        <div className="overflow-x-auto rounded-panel bg-white">
          <table className="w-full text-left text-sm min-w-[860px]">
            <thead className="bg-zinc-100/70 text-zinc-500 text-sm [&_th]:font-normal">
              <tr>
                <th className="px-5 py-3">Siswa</th>
                <th className="px-4 py-3">Jalur</th>
                <th className="px-4 py-3">Tempat PKL</th>
                <th className="px-4 py-3">Periode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {shown.map(({ s, p, status, place }) => {
                const per = effectivePeriod(p, wave);
                const todo = status === 'belum' || status === 'menunggu';
                return (
                  <tr key={s.uid} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-zinc-900">{s.displayName}</p>
                      <p className="text-xs text-zinc-500">{s.studentId ?? '-'}{s.specialization ? ` · ${DTP_CODE[s.specialization] ?? s.specialization}` : ''}</p>
                    </td>
                    <td className="px-4 py-3.5 text-zinc-700 whitespace-nowrap">{p?.path ? PKL_PATH_LABEL[p.path] : '-'}</td>
                    <td className="px-4 py-3.5">
                      {place ? <><p className="font-medium text-zinc-900">{place.name}</p><p className="text-xs text-zinc-500">{place.city}</p></> : <span className="text-zinc-400">-</span>}
                    </td>
                    <td className="px-4 py-3.5 text-zinc-700 whitespace-nowrap">{place ? formatPeriod(per.start, per.end) : '-'}</td>
                    <td className="px-4 py-3.5"><PklStatusBadge status={status} /></td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button type="button" onClick={() => setOpenUid(s.uid)}
                        className={`h-9 px-3.5 inline-flex items-center gap-1.5 rounded-full text-sm font-medium cursor-pointer transition-colors ${todo ? 'bg-zinc-900 text-white hover:bg-zinc-700' : 'bg-white text-zinc-900 border border-zinc-200 hover:bg-zinc-50'}`}>
                        {todo ? 'Catat' : 'Ubah'}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-14 text-center">
                    <Briefcase className="w-8 h-8 mx-auto text-zinc-400" aria-hidden="true" />
                    <p className="mt-3 text-sm font-medium text-zinc-900">{rows.length === 0 ? `Belum ada siswa ${waveLabel(wave)}` : 'Tidak ada siswa yang cocok'}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ---------- level 1: wave cards ----------
  // Waves that still have students without a place come first, then the nearest start date.
  const cards = pkl.waves.map((w) => ({ w, rows: rowsOf(w) })).map((c) => ({ ...c, open: c.rows.filter((r) => r.status === 'belum' || r.status === 'menunggu').length }));
  const active = cards.filter((c) => c.w.active).sort((a, b) => Number(b.open > 0) - Number(a.open > 0) || a.w.startDate.localeCompare(b.w.startDate));
  const inactive = cards.filter((c) => !c.w.active);
  // A folder per wave: coloured back with a tab, student "files" peeking out, white front with the numbers.
  const card = ({ w, rows: rs, open: openCount }: (typeof cards)[number]) => {
    const t = waveTiming(w);
    const placed = rs.filter((r) => r.status === 'ditempatkan' || r.status === 'selesai').length;
    const back = w.major === 'TJAT' ? 'bg-brand' : 'bg-zinc-900';
    const files = [...rs].sort((a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status)).slice(0, 3);
    return (
      <li key={w.id} className="relative">
        <button type="button" onClick={() => setWaveId(w.id)} className="group relative block w-full text-left pt-8 cursor-pointer">
          {/* folder tab + back panel */}
          <span className={`absolute top-0 left-0 h-9 px-5 rounded-t-[18px] ${back} text-white font-mono text-[11px] uppercase tracking-widest flex items-center`}>{w.major}</span>
          <span className={`absolute top-8 inset-x-0 bottom-0 rounded-panel rounded-tl-none ${back}`} aria-hidden="true" />

          {/* student files peeking out; they lift on hover */}
          <span className="relative block h-24 mx-5" aria-hidden="true">
            {files.length === 0 && (
              <span className="absolute inset-x-0 top-4 h-28 rounded-card bg-white/90 px-4 pt-3 text-xs text-zinc-400">Belum ada siswa</span>
            )}
            {files.map((r, i) => (
              <span key={r.s.uid} className="absolute inset-x-0 top-4" style={{ transform: `translate(${(i - 1) * 10}px, ${i * 10}px) rotate(${(i - 1) * 2.5}deg)`, zIndex: 3 - i }}>
                <span className="block h-28 rounded-card bg-white shadow-sm px-4 pt-3 transition-transform duration-300 ease-out group-hover:-translate-y-3" style={{ transitionDelay: `${i * 40}ms` }}>
                  <span className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${BAR_CLS[r.status]}`} />
                    <span className="text-xs font-medium text-zinc-900 truncate">{r.s.displayName}</span>
                  </span>
                  <span className="mt-2 block h-1.5 w-2/3 rounded-full bg-zinc-100" />
                </span>
              </span>
            ))}
          </span>

          {/* front panel: a small spec sheet, labels in mono like the rest of the dashboard */}
          <span className="relative z-10 block -mt-2 rounded-panel bg-white p-5 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.25)] transition-transform duration-300 group-hover:translate-y-1">
            <span className="block text-xl font-medium text-zinc-900 tracking-tight group-hover:text-brand transition-colors pr-10">{w.batch}</span>
            <span className="mt-4 pt-4 border-t border-zinc-100 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
              <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">Periode</span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 text-right">Status</span>
              <span className="text-sm text-zinc-900 tabular-nums whitespace-nowrap">{formatPeriod(w.startDate, w.endDate)}</span>
              <span className="text-sm text-zinc-900 text-right whitespace-nowrap">{t.label}</span>
            </span>
            <span className="mt-4 flex items-center gap-3">
              <span className="flex-1 h-1 rounded-full bg-zinc-100 overflow-hidden">
                <span className="block h-full rounded-full bg-zinc-900" style={{ width: `${rs.length ? (placed / rs.length) * 100 : 0}%` }} />
              </span>
              <span className="text-xs text-zinc-500 tabular-nums"><span className={openCount ? 'font-medium text-brand' : 'text-zinc-900'}>{placed}/{rs.length}</span> punya tempat</span>
            </span>
          </span>
        </button>
        <div className="absolute right-3 top-[134px] z-20">
          <button type="button" aria-label={`Menu ${waveLabel(w)}`} aria-expanded={menuId === w.id} onClick={() => setMenuId(menuId === w.id ? null : w.id)}
            className="w-9 h-9 rounded-full grid place-items-center text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer">
            <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
          </button>
          {menuId === w.id && (
            <div className="absolute right-0 top-9 z-30 w-48 rounded-card bg-white shadow-lg border border-zinc-100 py-1" onMouseLeave={() => setMenuId(null)}>
              <button type="button" onClick={() => { setMenuId(null); setWaveForm(w); }} className="w-full flex items-center gap-2 px-3 h-10 text-sm text-zinc-700 hover:bg-zinc-50 cursor-pointer">
                <Pencil className="w-4 h-4" aria-hidden="true" />Edit
              </button>
              <button type="button" onClick={async () => { setMenuId(null); await pkl.saveWave({ ...w, active: !w.active }); notify(w.active ? 'Gelombang dinonaktifkan.' : 'Gelombang diaktifkan.'); }}
                className="w-full flex items-center gap-2 px-3 h-10 text-sm text-zinc-700 hover:bg-zinc-50 cursor-pointer">
                <Archive className="w-4 h-4" aria-hidden="true" />{w.active ? 'Nonaktifkan' : 'Aktifkan'}
              </button>
              <button type="button"
                onClick={async () => {
                  setMenuId(null);
                  const n = pkl.placements.filter((p) => p.waveId === w.id).length;
                  if (!confirm(`Buang gelombang ${waveLabel(w)}?${n ? ` ${n} catatan penempatan siswa di gelombang ini ikut terhapus.` : ''} Tidak bisa dibatalkan.`)) return;
                  await pkl.deleteWave(w.id);
                  notify('Gelombang dibuang.');
                }}
                className="w-full flex items-center gap-2 px-3 h-10 text-sm text-red-700 hover:bg-red-50 cursor-pointer">
                <Trash2 className="w-4 h-4" aria-hidden="true" />Buang
              </button>
            </div>
          )}
        </div>
      </li>
    );
  };
  const newCard = (
    <li className="pt-8">
      <button type="button" onClick={() => setWaveForm(blankWave())}
        className="w-full h-full min-h-56 rounded-panel border-2 border-dashed border-zinc-300 hover:border-zinc-900 text-zinc-500 hover:text-zinc-900 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors">
        <Plus className="w-6 h-6" aria-hidden="true" />
        <span className="text-sm font-medium">Gelombang baru</span>
      </button>
    </li>
  );

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] lg:text-[34px] font-medium text-zinc-900 tracking-tight leading-tight">Penempatan PKL</h1>
          <p className="text-sm text-zinc-600 mt-1">Satu kartu per gelombang. TJAT kelas XII 2–5 bulan, SIJA kelas XIII 8–9 bulan.</p>
        </div>
      </header>

      <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {active.map(card)}
        {newCard}
      </ul>

      {inactive.length > 0 && (
        <details>
          <summary className="cursor-pointer text-sm font-medium text-zinc-600 hover:text-zinc-900">Gelombang nonaktif ({inactive.length})</summary>
          <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">{inactive.map(card)}</ul>
        </details>
      )}
      {waveModal}
    </div>
  );
};

// ---------- detail: the student's competencies beside the placement form ----------

const label = 'font-mono text-[10px] uppercase tracking-widest text-zinc-400';

const PlacementDetail: React.FC<{
  student: UserProfile;
  wave: PklWave;
  placement?: PklPlacement;
  places: PklPlace[];
  position: { index: number; total: number; onPrev?: () => void; onNext?: () => void };
  onBack: () => void;
  onOpenProfile?: (student: UserProfile) => void;
  onSave: (p: PklPlacement) => Promise<void>;
  onSavePlace: (p: PklPlace) => Promise<void>;
}> = ({ student, wave, placement, places, position, onBack, onOpenProfile, onSave, onSavePlace }) => {
  const { profile } = useSkillProfile(student.uid);
  const { projects } = useProjects();
  const { achievements } = useAchievements();
  const sp = profile?.status === 'completed' ? profile : null;
  const initial = placement ?? { uid: student.uid, waveId: wave.id, updatedAt: '', updatedBy: '' };
  const [f, setF] = useState<PklPlacement>(initial);
  const [customDates, setCustomDates] = useState(!!(placement?.startDate || placement?.endDate));
  const [newPlace, setNewPlace] = useState<PklPlace | null>(null);
  const [saving, setSaving] = useState(false);
  const [cvOpen, setCvOpen] = useState(false);
  const set = (patch: Partial<PklPlacement>) => setF((x) => ({ ...x, ...patch }));
  const final = { ...f, ...(customDates ? {} : { startDate: undefined, endDate: undefined }) };
  const dirty = JSON.stringify(final) !== JSON.stringify({ ...initial, ...(placement?.startDate || placement?.endDate ? {} : { startDate: undefined, endDate: undefined }) });

  const ranked = rankPlaces(places, sp);
  const suggestions = ranked.filter((r) => r.score > 0).slice(0, 3);
  const regions = sp?.regions ?? [];
  const karya = projects.filter((p) => p.status === 'approved' && (p.authorId === student.uid || p.teamMembers?.some((m) => m.id === student.uid)));
  const prestasi = achievements.filter((a) => a.status === 'approved' && a.authorId === student.uid);
  const radar = sp?.scores ? AXES.map((a) => ({ axis: a.label.split(' ')[0], full: a.label, score: sp.scores![a.key], prev: 0, target: 0 })) : [];
  const status = placementStatus(placement, wave);
  const initials = student.displayName.split(' ').slice(0, 2).map((x) => x[0]).join('').toUpperCase();

  const save = async () => {
    setSaving(true);
    try {
      await onSave(final);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-in fade-in duration-200 space-y-5">
      {/* top bar: back + step through the wave */}
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />{waveLabel(wave)}
        </button>
        <div className="flex items-center gap-1 text-sm text-zinc-500 tabular-nums">
          <button type="button" onClick={position.onPrev} disabled={!position.onPrev} aria-label="Siswa sebelumnya" className="w-9 h-9 rounded-full grid place-items-center hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"><ChevronLeft className="w-4 h-4" aria-hidden="true" /></button>
          <span>{position.index + 1} / {position.total}</span>
          <button type="button" onClick={position.onNext} disabled={!position.onNext} aria-label="Siswa berikutnya" className="w-9 h-9 rounded-full grid place-items-center hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"><ChevronRight className="w-4 h-4" aria-hidden="true" /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] gap-5 items-start">
        {/* ---------- left: who the student is ---------- */}
        <article className="bg-white rounded-panel overflow-hidden min-w-0">
          <header className="p-6 flex flex-wrap items-center gap-4">
            {student.avatarUrl
              ? <img src={student.avatarUrl} alt="" className="w-16 h-16 rounded-full object-cover bg-zinc-100" />
              : <span className="w-16 h-16 rounded-full bg-zinc-900 text-white grid place-items-center text-lg font-medium" aria-hidden="true">{initials}</span>}
            <div className="min-w-0 flex-1">
              <PklStatusBadge status={status} />
              <h1 className="mt-1 text-2xl font-medium text-zinc-900 tracking-tight leading-tight truncate">{student.displayName}</h1>
              <p className="text-sm text-zinc-500 truncate">{student.studentId ?? '-'} · {student.specialization ?? 'Belum DTP'}</p>
            </div>
            <div className="flex gap-1">
              <button type="button" onClick={() => setCvOpen(true)} className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-full bg-zinc-100 text-sm font-medium text-zinc-900 hover:bg-zinc-200 cursor-pointer">
                <FileText className="w-4 h-4" aria-hidden="true" />CV
              </button>
              {onOpenProfile && (
                <button type="button" onClick={() => onOpenProfile(student)} className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-full bg-zinc-100 text-sm font-medium text-zinc-900 hover:bg-zinc-200 cursor-pointer">
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />Profil
                </button>
              )}
            </div>
          </header>

          {sp ? (
            <div className="border-t border-zinc-100 grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <section className="p-6 md:border-r border-zinc-100">
                <p className={label}>Profil kompetensi</p>
                <div className="h-[260px] -mx-2">
                  <Suspense fallback={<div className="h-full rounded-card bg-zinc-100 animate-pulse" aria-label="Memuat grafik" />}>
                    <SkillRadar data={radar} radius="58%" />
                  </Suspense>
                </div>
                <p className={label}>DTP paling cocok</p>
                <ol className="mt-2 space-y-1.5">
                  {(sp.dtpFit ?? []).slice(0, 3).map((d, i) => (
                    <li key={d.code} className="flex items-center gap-3 text-sm">
                      <span className="w-8 font-medium text-zinc-900">{d.code}</span>
                      <span className="flex-1 h-1 rounded-full bg-zinc-100 overflow-hidden"><span className={`block h-full ${i === 0 ? 'bg-brand' : 'bg-zinc-900'}`} style={{ width: `${d.score}%` }} /></span>
                      <span className="w-8 text-right text-zinc-500 tabular-nums">{d.score}</span>
                    </li>
                  ))}
                </ol>
              </section>
              <section className="p-6 border-t md:border-t-0 border-zinc-100 space-y-5">
                <div>
                  <p className={label}>Wilayah pilihan</p>
                  <ol className="mt-2 flex flex-wrap gap-1.5">
                    {regions.map((r, i) => (
                      <li key={r} className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-sm ${i === 0 ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-900'}`}>
                        <span className="font-mono text-[10px] opacity-60">{i + 1}</span>{r}
                      </li>
                    ))}
                  </ol>
                </div>
                <dl className="space-y-4">
                  {([['Jenis tempat', sp.placeTypes?.join(', ')], ['Target karier', sp.careerTarget], ['Kekhawatiran', sp.pklWorries]] as const).map(([k, v]) => (
                    <div key={k}>
                      <dt className={label}>{k}</dt>
                      <dd className="mt-1 text-sm text-zinc-900">{v || <span className="text-zinc-400">-</span>}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>
          ) : (
            <p className="mx-6 mb-6 p-4 rounded-card bg-zinc-50 text-sm text-zinc-600">Belum mengisi kuesioner Peta Kompetensi, jadi skor dan preferensi PKL-nya belum ada. Diskusikan langsung dengan siswa.</p>
          )}

          <section className="border-t border-zinc-100 grid sm:grid-cols-2">
            {([['Karya terverifikasi', karya.map((k) => k.title)], ['Prestasi tervalidasi', prestasi.map((a) => a.title)]] as const).map(([head, titles], i) => (
              <div key={head} className={`p-6 ${i ? 'sm:border-l border-t sm:border-t-0 border-zinc-100' : ''}`}>
                <p className={label}>{head}</p>
                <p className="mt-1 text-2xl font-medium text-zinc-900 tabular-nums">{titles.length}</p>
                {titles.length > 0 && (
                  <ul className="mt-2 space-y-1 text-sm text-zinc-600">
                    {titles.slice(0, 3).map((t) => <li key={t} className="truncate">{t}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </section>
        </article>

        {/* ---------- right: the placement record ---------- */}
        <aside className="lg:sticky lg:top-6 rounded-panel bg-white overflow-hidden">
          <div className="p-5 space-y-5">
            <p className={label}>Penempatan</p>

            <div role="radiogroup" aria-label="Jalur" className="grid grid-cols-2 p-1 rounded-full bg-zinc-100">
              {(['sekolah', 'mandiri'] as const).map((p) => (
                <button key={p} type="button" role="radio" aria-checked={f.path === p} onClick={() => set({ path: p })}
                  className={`h-9 rounded-full text-sm font-medium cursor-pointer transition-colors ${f.path === p ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500 hover:text-zinc-900'}`}>
                  {PKL_PATH_LABEL[p]}
                </button>
              ))}
            </div>

            {suggestions.length > 0 && (
              <div>
                <p className="text-sm font-medium text-zinc-900">Saran tempat</p>
                <ol className="mt-2 divide-y divide-zinc-100 rounded-card border border-zinc-100">
                  {suggestions.map(({ place, reasons }) => {
                    const on = f.placeId === place.id;
                    return (
                      <li key={place.id}>
                        <button type="button" onClick={() => set({ placeId: place.id })} aria-pressed={on}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 text-left cursor-pointer transition-colors ${on ? 'bg-zinc-50' : 'hover:bg-zinc-50'}`}>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium text-zinc-900 truncate">{place.name}</span>
                            <span className="block text-xs text-zinc-500 truncate">{reasons.join(' · ')}</span>
                          </span>
                          <span className={`w-5 h-5 rounded-full grid place-items-center shrink-0 ${on ? 'bg-zinc-900 text-white' : 'border border-zinc-300'}`}>{on && <Check className="w-3 h-3" aria-hidden="true" />}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            <div>
              <label htmlFor="pkl-place" className="text-sm font-medium text-zinc-900">Tempat PKL</label>
              <select id="pkl-place" value={f.placeId ?? ''} onChange={(e) => set({ placeId: e.target.value || undefined })} className={`${inputClass} mt-1.5 cursor-pointer`}>
                <option value="">Belum ada tempat</option>
                {ranked.map(({ place: p }) => <option key={p.id} value={p.id}>{p.name} ({p.city})</option>)}
              </select>
              {!newPlace ? (
                <button type="button" onClick={() => setNewPlace({ id: newId('place'), name: '', city: regions[0] ?? PKL_REGIONS[0], type: PLACE_TYPES[0], createdAt: new Date().toISOString() })}
                  className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer">
                  <Plus className="w-4 h-4" aria-hidden="true" />Tempat baru
                </button>
              ) : (
                <div className="mt-2 p-3 rounded-card bg-zinc-50 space-y-2">
                  <input aria-label="Nama tempat" placeholder="Nama perusahaan / instansi" value={newPlace.name} onChange={(e) => setNewPlace({ ...newPlace, name: e.target.value })} className={inputClass} />
                  <div className="grid grid-cols-2 gap-2">
                    <select aria-label="Kota" value={newPlace.city} onChange={(e) => setNewPlace({ ...newPlace, city: e.target.value })} className={`${inputClass} cursor-pointer`}>
                      {PKL_REGIONS.map((r) => <option key={r}>{r}</option>)}
                    </select>
                    <select aria-label="Jenis" value={newPlace.type} onChange={(e) => setNewPlace({ ...newPlace, type: e.target.value })} className={`${inputClass} cursor-pointer`}>
                      {PLACE_TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <DtpChips value={newPlace.dtp ?? []} onChange={(dtp) => setNewPlace({ ...newPlace, dtp })} />
                  <div className="flex gap-2">
                    <button type="button" disabled={!newPlace.name.trim()} onClick={async () => { const p = { ...newPlace, name: newPlace.name.trim() }; await onSavePlace(p); set({ placeId: p.id }); setNewPlace(null); }}
                      className="h-9 px-4 rounded-full bg-zinc-900 text-white text-sm font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">Tambah</button>
                    <button type="button" onClick={() => setNewPlace(null)} className="h-9 px-4 rounded-full bg-white text-sm font-medium text-zinc-900 cursor-pointer">Batal</button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-zinc-900">Periode</p>
                <button type="button" onClick={() => setCustomDates(!customDates)} className="text-xs font-medium text-zinc-500 hover:text-zinc-900 cursor-pointer">
                  {customDates ? 'Ikut gelombang' : 'Ubah tanggal'}
                </button>
              </div>
              {customDates ? (
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <input type="date" aria-label="Mulai" value={f.startDate ?? wave.startDate} onChange={(e) => set({ startDate: e.target.value })} className={inputClass} />
                  <input type="date" aria-label="Selesai" value={f.endDate ?? wave.endDate} onChange={(e) => set({ endDate: e.target.value })} className={inputClass} />
                </div>
              ) : (
                <p className="mt-1.5 h-11 px-4 rounded-card bg-zinc-50 text-sm text-zinc-700 flex items-center">{formatPeriod(wave.startDate, wave.endDate)}<span className="ml-auto text-xs text-zinc-400">ikut gelombang</span></p>
              )}
            </div>
          </div>

          <div className="p-5 border-t border-zinc-100 space-y-4">
            <p className={label}>Pembimbing</p>
            <div>
              <label htmlFor="pkl-mentor" className="text-sm font-medium text-zinc-900">Guru sekolah</label>
              <input id="pkl-mentor" value={f.schoolMentor ?? ''} onChange={(e) => set({ schoolMentor: e.target.value })} className={`${inputClass} mt-1.5`} />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-900">Perusahaan</p>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <input aria-label="Nama pembimbing perusahaan" placeholder="Nama" value={f.companyMentor?.name ?? ''} onChange={(e) => set({ companyMentor: { ...f.companyMentor, name: e.target.value } })} className={inputClass} />
                <input aria-label="Nomor HP pembimbing perusahaan" placeholder="No. HP" inputMode="tel" value={f.companyMentor?.phone ?? ''} onChange={(e) => set({ companyMentor: { ...f.companyMentor, phone: e.target.value } })} className={inputClass} />
              </div>
            </div>
          </div>

          <div className="p-5 border-t border-zinc-100">
            <label htmlFor="pkl-notes" className={label}>Catatan Hubin</label>
            <textarea id="pkl-notes" rows={3} value={f.notes ?? ''} onChange={(e) => set({ notes: e.target.value })} placeholder="Hanya untuk Tim Hubin"
              className="mt-2 w-full p-3 rounded-card border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400" />
          </div>

          {/* save bar stays in view while scrolling the form */}
          <div className="sticky bottom-0 p-4 bg-white/95 backdrop-blur border-t border-zinc-100 flex items-center gap-3">
            <p className="flex-1 text-xs text-zinc-500">{!f.path ? 'Pilih jalur dulu.' : dirty ? 'Ada perubahan belum disimpan.' : 'Tersimpan.'}</p>
            <button type="button" onClick={save} disabled={!f.path || !dirty || saving}
              className="h-10 px-5 rounded-full bg-zinc-900 hover:bg-zinc-700 text-white text-sm font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
              {saving ? 'Menyimpan…' : 'Simpan'}
            </button>
          </div>
        </aside>
      </div>

      {cvOpen && <StudentProfileCVModal user={student} onClose={() => setCvOpen(false)} />}
    </div>
  );
};

// DTP codes a place suits; feeds the placement suggestion.
export const DtpChips: React.FC<{ value: string[]; onChange: (v: string[]) => void }> = ({ value, onChange }) => (
  <fieldset>
    <legend className="text-xs text-zinc-500">Bidang DTP yang cocok (opsional)</legend>
    <div className="mt-1 flex flex-wrap gap-1.5">
      {Object.values(DTP_CODE).map((c) => {
        const on = value.includes(c);
        return (
          <button key={c} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== c) : [...value, c])}
            className={`h-8 px-3 rounded-full text-xs font-medium cursor-pointer transition-colors ${on ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-700 border border-zinc-200 hover:bg-zinc-50'}`}>
            {c}
          </button>
        );
      })}
    </div>
  </fieldset>
);

// ---------- wave form ----------

const WaveFormModal: React.FC<{ wave: PklWave; batches: string[]; onSave: (w: PklWave) => Promise<void>; onClose: () => void }> = ({ wave, batches, onSave, onClose }) => {
  const [edit, setEdit] = useState(wave);
  const ok = edit.batch && edit.startDate && edit.endDate && edit.endDate >= edit.startDate;
  return (
    <Modal title={edit.startDate ? `Ubah ${waveLabel(wave)}` : 'Gelombang baru'} onClose={onClose}>
      <div className="p-6 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <select aria-label="Angkatan" value={edit.batch} onChange={(e) => setEdit({ ...edit, batch: e.target.value })} className={selectCls}>
            {batches.map((b) => <option key={b}>{b}</option>)}
          </select>
          <select aria-label="Jurusan" value={edit.major} onChange={(e) => setEdit({ ...edit, major: e.target.value as Major })} className={selectCls}>
            <option value="TJAT">TJAT</option>
            <option value="SIJA">SIJA</option>
          </select>
          <label className="text-sm text-zinc-600">Mulai
            <input type="date" value={edit.startDate} onChange={(e) => setEdit({ ...edit, startDate: e.target.value })} className={`${inputClass} mt-1`} />
          </label>
          <label className="text-sm text-zinc-600">Selesai
            <input type="date" value={edit.endDate} onChange={(e) => setEdit({ ...edit, endDate: e.target.value })} className={`${inputClass} mt-1`} />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm text-zinc-900 cursor-pointer">
          <input type="checkbox" checked={edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} className="w-4 h-4 accent-zinc-900" />
          Aktif (tampil sebagai kartu utama)
        </label>
        <button type="button" disabled={!ok} onClick={() => onSave(edit)}
          className="h-10 px-5 rounded-full bg-zinc-900 text-white text-sm font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">Simpan</button>
      </div>
    </Modal>
  );
};
