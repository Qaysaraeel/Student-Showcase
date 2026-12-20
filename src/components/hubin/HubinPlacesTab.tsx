// Hubin: the reusable list of PKL places, with how many students each one takes.
import React, { useState } from 'react';
import { Building2, Plus, Search, Trash2 } from 'lucide-react';
import type { PklPlace } from '../../types';
import type { usePkl } from '../../context/usePkl';
import { useStudents } from '../../context/useStudents';
import { placementStatus } from '../../lib/pkl';
import { PKL_REGIONS, PLACE_TYPES } from '../../data/skillQuestionnaire';
import { Modal } from '../agent/Modal';
import { inputClass } from '../FormKit';
import { DtpChips, PklStatusBadge } from './HubinPlacementsTab';

const selectCls = 'h-10 px-3 rounded-full bg-white border border-zinc-200 text-sm text-zinc-900 cursor-pointer';

export const HubinPlacesTab: React.FC<{ pkl: ReturnType<typeof usePkl>; notify: (msg: string) => void }> = ({ pkl, notify }) => {
  const students = useStudents();
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('ALL');
  const [type, setType] = useState('ALL');
  const [edit, setEdit] = useState<PklPlace | null>(null);

  // Students in active waves only; finished waves stay out of the count.
  const activeWaves = pkl.waves.filter((w) => w.active);
  const at = (id: string) => pkl.placements.filter((p) => p.placeId === id && activeWaves.some((w) => w.id === p.waveId));

  const q = query.trim().toLowerCase();
  const shown = pkl.places
    .filter((p) => (city === 'ALL' || p.city === city) && (type === 'ALL' || p.type === type))
    .filter((p) => !q || p.name.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name));

  const placed = edit ? at(edit.id) : [];
  const isNew = edit && !pkl.places.some((p) => p.id === edit.id);

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] lg:text-[34px] font-medium text-zinc-900 tracking-tight leading-tight">Tempat PKL</h1>
          <p className="text-sm text-zinc-600 mt-1">Perusahaan dan instansi mitra. Ketik sekali, pakai untuk banyak siswa.</p>
        </div>
        <button type="button" onClick={() => setEdit({ id: `place_${Date.now().toString(36)}`, name: '', city: PKL_REGIONS[0], type: PLACE_TYPES[0], createdAt: new Date().toISOString() })}
          className="h-10 px-4 inline-flex items-center gap-2 rounded-full bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-700 cursor-pointer">
          <Plus className="w-4 h-4" aria-hidden="true" />Tempat baru
        </button>
      </header>

      <div className="flex flex-wrap items-center gap-2 p-3 bg-white rounded-panel">
        <label className="relative flex-1 min-w-[240px]">
          <span className="sr-only">Cari tempat</span>
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama tempat"
            className="w-full h-10 pl-9 pr-3 rounded-full bg-white border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400" />
        </label>
        <select aria-label="Kota" value={city} onChange={(e) => setCity(e.target.value)} className={selectCls}>
          <option value="ALL">Semua kota</option>
          {PKL_REGIONS.map((r) => <option key={r}>{r}</option>)}
        </select>
        <select aria-label="Jenis" value={type} onChange={(e) => setType(e.target.value)} className={selectCls}>
          <option value="ALL">Semua jenis</option>
          {PLACE_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-panel bg-white">
        <table className="w-full text-left text-sm min-w-[720px]">
          <thead className="bg-zinc-100/70 text-zinc-500 text-sm [&_th]:font-normal">
            <tr>
              <th className="px-5 py-3">Tempat</th>
              <th className="px-4 py-3">Kota</th>
              <th className="px-4 py-3">Jenis</th>
              <th className="px-4 py-3">Bidang DTP</th>
              <th className="px-4 py-3 text-right">Siswa</th>
              <th className="px-5 py-3 text-right"><span className="sr-only">Aksi</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {shown.map((p) => (
              <tr key={p.id} className="hover:bg-zinc-50 transition-colors">
                <td className="px-5 py-3.5">
                  <p className="font-medium text-zinc-900">{p.name}</p>
                  {p.address && <p className="text-xs text-zinc-500">{p.address}</p>}
                </td>
                <td className="px-4 py-3.5 text-zinc-700">{p.city}</td>
                <td className="px-4 py-3.5 text-zinc-700">{p.type}</td>
                <td className="px-4 py-3.5 text-zinc-700">{p.dtp?.join(', ') || <span className="text-zinc-400">-</span>}</td>
                <td className="px-4 py-3.5 text-right font-medium text-zinc-900 tabular-nums">{at(p.id).length}</td>
                <td className="px-5 py-3.5 text-right">
                  <button type="button" onClick={() => setEdit(p)} className="h-9 px-3.5 rounded-full border border-zinc-200 text-sm font-medium text-zinc-900 hover:bg-zinc-50 cursor-pointer">Ubah</button>
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-14 text-center">
                  <Building2 className="w-8 h-8 mx-auto text-zinc-400" aria-hidden="true" />
                  <p className="mt-3 text-sm font-medium text-zinc-900">{pkl.places.length === 0 ? 'Belum ada tempat PKL' : 'Tidak ada tempat yang cocok'}</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {edit && (
        <Modal title={isNew ? 'Tempat PKL baru' : edit.name} onClose={() => setEdit(null)}>
          <div className="p-6 space-y-3">
            <label className="block text-sm font-medium text-zinc-900">Nama
              <input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className={`${inputClass} mt-1.5`} />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block text-sm font-medium text-zinc-900">Kota
                <select value={edit.city} onChange={(e) => setEdit({ ...edit, city: e.target.value })} className={`${inputClass} mt-1.5 cursor-pointer`}>
                  {PKL_REGIONS.map((r) => <option key={r}>{r}</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium text-zinc-900">Jenis
                <select value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value })} className={`${inputClass} mt-1.5 cursor-pointer`}>
                  {PLACE_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
            </div>
            <DtpChips value={edit.dtp ?? []} onChange={(dtp) => setEdit({ ...edit, dtp })} />
            <label className="block text-sm font-medium text-zinc-900">Alamat <span className="font-normal text-zinc-500">(opsional)</span>
              <input value={edit.address ?? ''} onChange={(e) => setEdit({ ...edit, address: e.target.value })} className={`${inputClass} mt-1.5`} />
            </label>

            {!isNew && (
              <section className="pt-2">
                <p className="text-sm font-medium text-zinc-900">Siswa di sini ({placed.length})</p>
                <ul className="mt-2 divide-y divide-zinc-100 rounded-card border border-zinc-100">
                  {placed.map((pp) => (
                    <li key={pp.uid} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                      <span className="text-zinc-900">{students.find((s) => s.uid === pp.uid)?.displayName ?? pp.uid}</span>
                      <PklStatusBadge status={placementStatus(pp, pkl.waves.find((w) => w.id === pp.waveId))} />
                    </li>
                  ))}
                  {placed.length === 0 && <li className="px-4 py-2.5 text-sm text-zinc-500">Belum ada siswa di gelombang aktif.</li>}
                </ul>
              </section>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button type="button" disabled={!edit.name.trim()}
                onClick={async () => { await pkl.savePlace({ ...edit, name: edit.name.trim() }); notify('Tempat PKL disimpan.'); setEdit(null); }}
                className="h-10 px-5 rounded-full bg-zinc-900 text-white text-sm font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">Simpan</button>
              {/* Deleting a place in use would orphan placements, so it is only offered when nobody is there. */}
              {!isNew && !pkl.placements.some((p) => p.placeId === edit.id) && (
                <button type="button" onClick={async () => { await pkl.deletePlace(edit.id); notify('Tempat PKL dihapus.'); setEdit(null); }}
                  className="h-10 px-4 inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-brand hover:bg-brand-subtle cursor-pointer">
                  <Trash2 className="w-4 h-4" aria-hidden="true" />Hapus
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
