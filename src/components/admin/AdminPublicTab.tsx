import React, { useMemo, useState } from 'react';
import { Search, Star, X, Plus } from 'lucide-react';
import { Project } from '../../types';
import { DTP_FIELDS } from './AdminControlTab';

// Same rule as the beranda "Karya Pilihan" section (PopularProjectsSection): up to 3 featured
// approved projects, latest pick first; empty slots are filled with the newest approved projects.
export const PICK_SLOTS = 3;

const byRecent = (key: 'updatedAt' | 'createdAt') => (a: Project, b: Project) => (b[key] || '').localeCompare(a[key] || '');

export const pickedProjects = (projects: Project[]) =>
  projects.filter((p) => p.status === 'approved' && p.isFeatured).sort(byRecent('updatedAt'));

interface AdminPublicTabProps {
  projects: Project[];
  onToggle: (p: Project) => void;
  onOpenProject: (p: Project) => void;
}

const selectCls = 'px-3 py-2 bg-white border border-zinc-300 rounded-control text-xs text-zinc-800 focus:outline-none focus:border-zinc-500';

const Thumb: React.FC<{ p: Project }> = ({ p }) =>
  p.thumbnailUrl ? (
    <img src={p.thumbnailUrl} alt="" className="w-full h-full object-cover" />
  ) : (
    <div className="w-full h-full bg-zinc-100" />
  );

export const AdminPublicTab: React.FC<AdminPublicTabProps> = ({ projects, onToggle, onOpenProject }) => {
  const [search, setSearch] = useState('');
  const [dtp, setDtp] = useState('all');

  const approved = useMemo(() => projects.filter((p) => p.status === 'approved'), [projects]);
  const picked = useMemo(() => pickedProjects(projects), [projects]);
  const shown = picked.slice(0, PICK_SLOTS);
  const fillers = approved.filter((p) => !shown.includes(p)).sort(byRecent('createdAt')).slice(0, PICK_SLOTS - shown.length);
  const full = shown.length >= PICK_SLOTS;

  const q = search.trim().toLowerCase();
  const candidates = approved
    .filter((p) => !p.isFeatured)
    .filter((p) => dtp === 'all' || p.category === dtp)
    .filter((p) => !q || p.title.toLowerCase().includes(q) || p.authorName.toLowerCase().includes(q))
    .sort((a, b) => (b.assessment?.finalScore ?? 0) - (a.assessment?.finalScore ?? 0));

  return (
    <div className="space-y-6">
      {/* Slots */}
      <section className="bg-white rounded-card border border-zinc-200 shadow-2xs p-5">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-900">Karya Pilihan di beranda</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Pilih maksimal {PICK_SLOTS} karya terverifikasi. Slot kosong otomatis diisi karya terverifikasi terbaru.
            </p>
          </div>
          <span className="text-xs font-semibold text-zinc-600">
            {shown.length}/{PICK_SLOTS} dipilih
          </span>
        </div>
        {approved.length < PICK_SLOTS && (
          <p className="mb-4 px-3 py-2 rounded-control bg-warning-subtle text-warning text-xs font-semibold">
            Bagian ini disembunyikan di beranda sampai ada minimal {PICK_SLOTS} karya terverifikasi.
          </p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...shown.map((p) => ({ p, auto: false })), ...fillers.map((p) => ({ p, auto: true }))].map(({ p, auto }, i) => (
            <div key={p.id} className={`rounded-card border overflow-hidden ${auto ? 'border-dashed border-zinc-300' : 'border-zinc-200'}`}>
              <button onClick={() => onOpenProject(p)} className="block w-full aspect-video cursor-pointer" aria-label={`Lihat ${p.title}`}>
                <Thumb p={p} />
              </button>
              <div className="p-3 flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-zinc-500">
                    Slot {i + 1} · {auto ? 'Otomatis (terbaru)' : 'Dipilih admin'}
                  </p>
                  <p className="text-sm font-semibold text-zinc-900 truncate mt-0.5">{p.title}</p>
                  <p className="text-xs text-zinc-500 truncate">
                    {p.authorName} · {p.category}
                  </p>
                </div>
                {!auto && (
                  <button
                    onClick={() => onToggle(p)}
                    className="w-8 h-8 shrink-0 rounded-control flex items-center justify-center text-zinc-500 hover:bg-zinc-100 hover:text-error cursor-pointer"
                    title="Lepas dari Karya Pilihan"
                    aria-label={`Lepas ${p.title}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        {picked.length > PICK_SLOTS && (
          <div className="mt-4 text-xs text-zinc-600">
            <p className="font-semibold text-zinc-800 mb-1">Dipilih tapi tidak tampil (lebih dari {PICK_SLOTS}):</p>
            <ul className="flex flex-wrap gap-2">
              {picked.slice(PICK_SLOTS).map((p) => (
                <li key={p.id} className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-zinc-100">
                  {p.title}
                  <button onClick={() => onToggle(p)} className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-zinc-200 cursor-pointer" aria-label={`Lepas ${p.title}`}>
                    <X className="w-3 h-3" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Candidates */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-bold text-zinc-900 mr-auto">Karya terverifikasi</h2>
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul atau penulis"
              aria-label="Cari judul atau penulis"
              className="w-full pl-8 pr-3 py-2 bg-white border border-zinc-300 rounded-control text-xs text-zinc-900 focus:outline-none focus:border-zinc-500"
            />
          </div>
          <select value={dtp} onChange={(e) => setDtp(e.target.value)} className={selectCls} aria-label="DTP">
            <option value="all">Semua DTP</option>
            {DTP_FIELDS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
        <div className="bg-white rounded-card border border-zinc-200 shadow-2xs overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-xs text-zinc-500 uppercase tracking-wider">
              <tr>
                <th className="text-left font-semibold px-5 py-2.5">Karya</th>
                <th className="text-left font-semibold px-3 py-2.5">DTP</th>
                <th className="text-right font-semibold px-3 py-2.5">Nilai</th>
                <th className="text-right font-semibold px-5 py-2.5">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {candidates.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-sm text-zinc-500">
                    Tidak ada karya terverifikasi yang cocok.
                  </td>
                </tr>
              )}
              {candidates.map((p) => (
                <tr key={p.id} className="hover:bg-zinc-50">
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-9 rounded-control overflow-hidden shrink-0">
                        <Thumb p={p} />
                      </div>
                      <div className="min-w-0">
                        <button onClick={() => onOpenProject(p)} className="font-semibold text-zinc-900 truncate hover:text-brand cursor-pointer text-left block max-w-[320px]">
                          {p.title}
                        </button>
                        <p className="text-xs text-zinc-500 truncate">{p.authorName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-zinc-700 whitespace-nowrap">{p.category}</td>
                  <td className="px-3 py-2.5 text-right text-zinc-700">{p.assessment ? p.assessment.finalScore : '–'}</td>
                  <td className="px-5 py-2.5 text-right">
                    <button
                      onClick={() => onToggle(p)}
                      disabled={full}
                      title={full ? `Sudah ${PICK_SLOTS} karya dipilih. Lepas salah satu dulu.` : 'Jadikan Karya Pilihan'}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control border border-zinc-300 text-xs font-bold text-zinc-700 hover:bg-zinc-50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {full ? <Star className="w-3.5 h-3.5" aria-hidden="true" /> : <Plus className="w-3.5 h-3.5" aria-hidden="true" />}
                      Pilih
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
