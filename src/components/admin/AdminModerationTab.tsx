import React, { useMemo, useState } from 'react';
import { Search, Eye, FileText, Trash2, Download } from 'lucide-react';
import { Project, ProjectStatus } from '../../types';
import { UnifiedAchievement } from '../../context/AchievementContext';
import { StatusBadge } from '../TeacherStudentsTab';
import { normalizeTingkatJuara, TINGKAT_JUARA_LEVELS } from '../StudentWorkspace';
import { DTP_FIELDS } from './AdminControlTab';

export type ModerationKind = 'karya' | 'prestasi';
type StatusFilter = 'all' | Exclude<ProjectStatus, 'draft'>;

// A waiting item older than this is flagged, same threshold as Pusat Kontrol.
const STALE_DAYS = 7;
const DAY = 86_400_000;
const ageDays = (iso?: string) => (iso ? Math.floor((Date.now() - new Date(iso).getTime()) / DAY) : null);

interface AdminModerationTabProps {
  projects: Project[];
  achievements: UnifiedAchievement[];
  kind: ModerationKind;
  onKindChange: (kind: ModerationKind) => void;
  status: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
  dtp: string;
  onDtpChange: (dtp: string) => void;
  onExport: () => void;
  onOpenProject: (p: Project) => void;
  onOpenReport: (p: Project) => void;
  onDeleteProject: (p: Project) => void;
  onOpenPrestasi: (a: UnifiedAchievement) => void;
  onDeletePrestasi: (a: UnifiedAchievement) => void;
}

const selectCls = 'h-10 px-4 bg-white border border-zinc-200 rounded-full text-sm text-zinc-900 focus:outline-none focus:border-zinc-400 cursor-pointer';
const iconBtn = 'w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors cursor-pointer';

const Age: React.FC<{ days: number | null; waiting: boolean }> = ({ days, waiting }) =>
  days === null ? (
    <span className="text-zinc-400">–</span>
  ) : (
    <span className={waiting && days > STALE_DAYS ? 'text-error font-semibold' : 'text-zinc-600'}>{days} hari</span>
  );

export const AdminModerationTab: React.FC<AdminModerationTabProps> = ({
  projects,
  achievements,
  kind,
  onKindChange,
  status,
  onStatusChange,
  dtp,
  onDtpChange,
  onExport,
  onOpenProject,
  onOpenReport,
  onDeleteProject,
  onOpenPrestasi,
  onDeletePrestasi
}) => {
  const [search, setSearch] = useState('');
  const [staleOnly, setStaleOnly] = useState(false);
  const [level, setLevel] = useState('all');
  const q = search.trim().toLowerCase();

  const karya = useMemo(
    () =>
      projects
        .filter((p) => p.status !== 'draft')
        .map((p) => ({ p, age: ageDays(p.updatedAt || p.createdAt) }))
        .filter(({ p }) => status === 'all' || p.status === status)
        .filter(({ p }) => dtp === 'all' || p.category === dtp)
        .filter(({ p }) => !q || p.title.toLowerCase().includes(q) || p.authorName.toLowerCase().includes(q))
        .filter(({ p, age }) => !staleOnly || (p.status === 'in_review' && (age ?? 0) > STALE_DAYS))
        .sort((a, b) => (b.p.updatedAt || b.p.createdAt || '').localeCompare(a.p.updatedAt || a.p.createdAt || '')),
    [projects, status, dtp, q, staleOnly]
  );

  const prestasi = useMemo(
    () =>
      achievements
        .map((a) => ({ a, age: ageDays(a.createdAt) }))
        .filter(({ a }) => status === 'all' || a.status === status)
        .filter(({ a }) => level === 'all' || normalizeTingkatJuara(a.level) === level)
        .filter(({ a }) => !q || a.title.toLowerCase().includes(q) || (a.authorName || '').toLowerCase().includes(q))
        .filter(({ a, age }) => !staleOnly || (a.status === 'in_review' && (age ?? 0) > STALE_DAYS))
        .sort((x, y) => (y.a.createdAt || '').localeCompare(x.a.createdAt || '')),
    [achievements, status, level, q, staleOnly]
  );

  const counts = { karya: projects.filter((p) => p.status !== 'draft').length, prestasi: achievements.length };
  const rows = kind === 'karya' ? karya.length : prestasi.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-white rounded-full">
          {(
            [
              ['karya', 'Karya'],
              ['prestasi', 'Prestasi']
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => onKindChange(id)}
              className={`px-4 h-9 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                kind === id ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
              }`}
            >
              {label} <span className="text-zinc-400 font-semibold">{counts[id]}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-zinc-500">
          Penilaian karya oleh guru DTP, validasi prestasi oleh guru Kesiswaan. Admin memantau dan menghapus konten yang melanggar.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={kind === 'karya' ? 'Cari judul atau penulis' : 'Cari judul atau siswa'}
            aria-label="Cari"
            className="w-full h-10 pl-9 pr-3 bg-white border border-zinc-200 rounded-full text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400"
          />
        </div>
        <select value={status} onChange={(e) => onStatusChange(e.target.value as StatusFilter)} className={selectCls} aria-label="Status">
          <option value="all">Semua status</option>
          <option value="in_review">{kind === 'karya' ? 'Menunggu nilai' : 'Menunggu validasi'}</option>
          <option value="needs_revision">Perlu revisi</option>
          <option value="approved">{kind === 'karya' ? 'Terverifikasi' : 'Tervalidasi'}</option>
        </select>
        {kind === 'karya' ? (
          <select value={dtp} onChange={(e) => onDtpChange(e.target.value)} className={selectCls} aria-label="DTP">
            <option value="all">Semua DTP</option>
            {DTP_FIELDS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        ) : (
          <select value={level} onChange={(e) => setLevel(e.target.value)} className={selectCls} aria-label="Tingkat">
            <option value="all">Semua tingkat</option>
            {TINGKAT_JUARA_LEVELS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        )}
        <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer select-none">
          <input type="checkbox" checked={staleOnly} onChange={(e) => setStaleOnly(e.target.checked)} className="accent-brand" />
          Menunggu lebih dari {STALE_DAYS} hari
        </label>
        <button
          onClick={onExport}
          className="ml-auto inline-flex items-center gap-1.5 h-10 px-4 bg-white border border-zinc-200 hover:bg-zinc-100 text-zinc-900 rounded-full text-sm font-medium cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          Export CSV {kind}
        </button>
      </div>

      <div className="bg-white rounded-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-100/70 text-sm text-zinc-500">
              {kind === 'karya' ? (
                <tr>
                  <th className="text-left font-normal px-5 py-2.5">Karya</th>
                  <th className="text-left font-normal px-3 py-2.5">DTP</th>
                  <th className="text-left font-normal px-3 py-2.5">Status</th>
                  <th className="text-right font-normal px-3 py-2.5">Diperbarui</th>
                  <th className="text-right font-normal px-3 py-2.5">Nilai</th>
                  <th className="text-right font-normal px-5 py-2.5">Aksi</th>
                </tr>
              ) : (
                <tr>
                  <th className="text-left font-normal px-5 py-2.5">Prestasi</th>
                  <th className="text-left font-normal px-3 py-2.5">Tingkat</th>
                  <th className="text-left font-normal px-3 py-2.5">Status</th>
                  <th className="text-right font-normal px-3 py-2.5">Diajukan</th>
                  <th className="text-left font-normal px-3 py-2.5">Validator</th>
                  <th className="text-right font-normal px-5 py-2.5">Aksi</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-sm text-zinc-500">
                    Tidak ada {kind} yang cocok dengan filter.
                  </td>
                </tr>
              )}
              {kind === 'karya' &&
                karya.map(({ p, age }) => (
                  <tr key={p.id} className="hover:bg-zinc-50">
                    <td className="px-5 py-2.5 max-w-[340px]">
                      <p className="font-semibold text-zinc-900 truncate">{p.title}</p>
                      <p className="text-xs text-zinc-500 truncate">
                        {p.authorName} · {p.major}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-zinc-700 whitespace-nowrap">{p.category}</td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <Age days={age} waiting={p.status === 'in_review'} />
                    </td>
                    <td className="px-3 py-2.5 text-right text-zinc-700">{p.assessment ? `${p.assessment.finalScore} (${p.assessment.gradePredicate})` : '–'}</td>
                    <td className="px-5 py-2.5">
                      <div className="flex items-center justify-end gap-0.5">
                        <button onClick={() => onOpenProject(p)} className={iconBtn} title="Lihat karya" aria-label={`Lihat ${p.title}`}>
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {p.assessment && (
                          <button onClick={() => onOpenReport(p)} className={iconBtn} title="Lihat rapor nilai" aria-label={`Rapor ${p.title}`}>
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button onClick={() => onDeleteProject(p)} className={`${iconBtn} hover:text-error`} title="Hapus karya" aria-label={`Hapus ${p.title}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              {kind === 'prestasi' &&
                prestasi.map(({ a, age }) => (
                  <tr key={a.id} className="hover:bg-zinc-50">
                    <td className="px-5 py-2.5 max-w-[340px]">
                      <p className="font-semibold text-zinc-900 truncate">{a.title}</p>
                      <p className="text-xs text-zinc-500 truncate">
                        {a.authorName || 'Tanpa nama'} · {a.organizer}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-zinc-700 whitespace-nowrap">{normalizeTingkatJuara(a.level)}</td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={a.status} kind="prestasi" />
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <Age days={age} waiting={a.status === 'in_review'} />
                    </td>
                    <td className="px-3 py-2.5 text-zinc-700">{a.verifiedBy || '–'}</td>
                    <td className="px-5 py-2.5">
                      <div className="flex items-center justify-end gap-0.5">
                        <button onClick={() => onOpenPrestasi(a)} className={iconBtn} title="Lihat prestasi" aria-label={`Lihat ${a.title}`}>
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => onDeletePrestasi(a)} className={`${iconBtn} hover:text-error`} title="Hapus prestasi" aria-label={`Hapus ${a.title}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <p className="px-5 py-2.5 border-t border-zinc-100 text-xs text-zinc-500">
          {rows} {kind}
        </p>
      </div>
    </div>
  );
};
