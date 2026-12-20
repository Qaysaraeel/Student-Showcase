// Beranda guru below the profile card: what needs the teacher's hand today.
import React from 'react';
import { ArrowUpRight, CheckCircle2, Clock, FileCheck, RotateCcw, Trophy, Users } from 'lucide-react';
import type { Project, UserProfile } from '../../types';
import type { UnifiedAchievement } from '../../context/AchievementContext';

const DAY = 86_400_000;
const STALE_DAYS = 7;
const ageDays = (iso?: string) => (iso ? Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / DAY)) : 0);
const isMine = (p: Project, uid: string) => p.authorId === uid || p.teamMembers?.some((m) => m.id === uid);

interface Props {
  canGradeProjects: boolean;
  canValidatePrestasi: boolean;
  projects: Project[]; // already scoped to the teacher's DTP
  achievements: UnifiedAchievement[];
  students: UserProfile[]; // already scoped to the teacher's DTP
  onOpenProject: (id: string) => void;
  onOpenPrestasi: (id: string) => void;
  onOpenTab: (tab: 'projects' | 'prestasi' | 'siswa') => void;
}

type Tile = { label: string; value: string | number; note: string; icon: typeof Clock; onClick?: () => void };
type QueueRow = { id: string; title: string; by: string; meta: string; age: number; open: () => void };

const AgeChip: React.FC<{ days: number }> = ({ days }) => (
  <span className={`inline-flex items-center gap-1.5 text-zinc-700 tabular-nums`}>
    <span className={`w-2 h-2 rounded-full ${days > STALE_DAYS ? 'bg-error' : days > 3 ? 'bg-warning' : 'bg-success'}`} aria-hidden="true" />
    {days === 0 ? 'Hari ini' : `${days} hari`}
  </span>
);

export const TeacherWorkDesk: React.FC<Props> = ({ canGradeProjects, canValidatePrestasi, projects, achievements, students, onOpenProject, onOpenPrestasi, onOpenTab }) => {
  const waitingProjects = projects.filter((p) => p.status === 'in_review').sort((a, b) => (a.updatedAt || a.createdAt).localeCompare(b.updatedAt || b.createdAt));
  const waitingPrestasi = achievements.filter((a) => a.status === 'in_review').sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
  const gradedRecently = projects.filter((p) => p.assessment?.gradedAt && ageDays(p.assessment.gradedAt) < 30).length;
  const withoutWork = students.filter((s) => !projects.some((p) => isMine(p, s.uid)));
  const withPrestasi = new Set(achievements.filter((a) => a.status === 'approved').map((a) => a.authorId));

  const oldest = (iso?: string) => (iso ? `tertua ${ageDays(iso)} hari` : 'Antrean kosong');
  const tiles: Tile[] = [
    ...(canGradeProjects
      ? [
          { label: 'Menunggu nilai', value: waitingProjects.length, note: oldest(waitingProjects[0]?.updatedAt || waitingProjects[0]?.createdAt), icon: Clock, onClick: () => onOpenTab('projects') },
          { label: 'Revisi di siswa', value: projects.filter((p) => p.status === 'needs_revision').length, note: 'Menunggu perbaikan siswa', icon: RotateCcw },
          { label: 'Dinilai 30 hari', value: gradedRecently, note: `${projects.filter((p) => p.status === 'approved').length} terverifikasi total`, icon: FileCheck },
          { label: 'Siswa aktif', value: `${students.length - withoutWork.length}/${students.length}`, note: 'Sudah mengirim karya', icon: Users, onClick: () => onOpenTab('siswa') }
        ]
      : []),
    ...(canValidatePrestasi
      ? [
          { label: 'Menunggu validasi', value: waitingPrestasi.length, note: oldest(waitingPrestasi[0]?.createdAt), icon: Trophy, onClick: () => onOpenTab('prestasi') },
          { label: 'Revisi di siswa', value: achievements.filter((a) => a.status === 'needs_revision').length, note: 'Menunggu perbaikan siswa', icon: RotateCcw },
          { label: 'Tervalidasi', value: achievements.filter((a) => a.status === 'approved').length, note: 'Tampil di profil siswa', icon: CheckCircle2 },
          { label: 'Cakupan siswa', value: students.length ? `${Math.round((withPrestasi.size / students.length) * 100)}%` : '–', note: 'Siswa dengan prestasi', icon: Users }
        ]
      : [])
  ];
  // Admin viewers can do both jobs; keep one accent tile per job and at most 4 tiles per row.
  const accentLabels = new Set(['Menunggu nilai', 'Menunggu validasi']);

  const queues: { key: string; title: string; empty: string; rows: QueueRow[]; metaHead: string; action: string; all: () => void; total: number }[] = [
    ...(canGradeProjects
      ? [{
          key: 'karya', title: 'Antrean penilaian', empty: 'Tidak ada karya yang menunggu nilai.', metaHead: 'Jurusan', action: 'Nilai', total: waitingProjects.length,
          all: () => onOpenTab('projects'),
          rows: waitingProjects.slice(0, 5).map((p) => ({ id: p.id, title: p.title, by: p.authorName, meta: [p.major, students.find((s) => s.uid === p.authorId)?.batch].filter(Boolean).join(' · ') || '–', age: ageDays(p.updatedAt || p.createdAt), open: () => onOpenProject(p.id) }))
        }]
      : []),
    ...(canValidatePrestasi
      ? [{
          key: 'prestasi', title: 'Antrean validasi prestasi', empty: 'Tidak ada prestasi yang menunggu validasi.', metaHead: 'Tingkat', action: 'Validasi', total: waitingPrestasi.length,
          all: () => onOpenTab('prestasi'),
          rows: waitingPrestasi.slice(0, 5).map((a) => ({ id: a.id, title: a.title, by: a.authorName || 'Siswa', meta: a.level || '–', age: ageDays(a.createdAt), open: () => onOpenPrestasi(a.id) }))
        }]
      : [])
  ];

  const card = 'bg-white rounded-panel';
  return (
    <div className="space-y-4">
      {[0, 4].filter((i) => i < tiles.length).map((start) => (
        <section key={start} className={`${card} p-3 grid grid-cols-2 lg:grid-cols-4 gap-3`}>
          {tiles.slice(start, start + 4).map((k) => {
            const accent = accentLabels.has(k.label);
            const Tag = k.onClick ? 'button' : 'div';
            return (
              <Tag
                key={k.label}
                onClick={k.onClick}
                className={`rounded-card p-4 text-left flex flex-col min-h-32 transition-colors ${k.onClick ? 'cursor-pointer' : ''} ${accent ? 'bg-brand text-white hover:bg-brand-pressed' : `bg-zinc-100 text-zinc-900 ${k.onClick ? 'hover:bg-zinc-200/70' : ''}`}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className={`text-sm ${accent ? 'text-white/90' : 'text-zinc-600'}`}>{k.label}</span>
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${accent ? 'bg-white/15' : 'bg-white border border-zinc-200 text-zinc-700'}`}>
                    <k.icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-auto text-[30px] leading-tight font-medium tracking-tight tabular-nums">{k.value}</p>
                <p className={`mt-1 text-xs ${accent ? 'text-white/80' : 'text-zinc-500'}`}>{k.note}</p>
              </Tag>
            );
          })}
        </section>
      ))}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-12 space-y-4">
          {queues.map((q) => (
            <section key={q.key} className={`${card} p-4`}>
              <div className="px-1 mb-4 flex items-center gap-3">
                <div className="mr-auto">
                  <h2 className="text-lg font-medium text-zinc-900">{q.title}</h2>
                  <p className="text-sm text-zinc-500">Paling lama menunggu di atas.</p>
                </div>
                <button onClick={q.all} className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-zinc-200 text-sm font-medium text-zinc-900 hover:bg-zinc-100 cursor-pointer transition-colors">
                  Lihat semua <span className="text-zinc-500">{q.total}</span>
                </button>
              </div>
              {q.rows.length === 0 ? (
                <p className="rounded-card bg-zinc-100 px-4 py-8 text-center text-sm text-zinc-600 flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success" aria-hidden="true" />
                  {q.empty}
                </p>
              ) : (
                <div className="rounded-card border border-zinc-200 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-zinc-100/70 text-zinc-500">
                      <tr>
                        <th className="text-left font-normal px-4 py-3">Judul</th>
                        <th className="text-left font-normal px-3 py-3">{q.metaHead}</th>
                        <th className="text-left font-normal px-3 py-3">Menunggu</th>
                        <th className="px-4 py-3"><span className="sr-only">Aksi</span></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {q.rows.map((r) => (
                        <tr key={r.id} className="hover:bg-zinc-50">
                          <td className="px-4 py-3 max-w-[280px]">
                            <p className="text-zinc-900 truncate">{r.title}</p>
                            <p className="text-xs text-zinc-500 truncate">{r.by}</p>
                          </td>
                          <td className="px-3 py-3 text-zinc-700 whitespace-nowrap">{r.meta}</td>
                          <td className="px-3 py-3 whitespace-nowrap"><AgeChip days={r.age} /></td>
                          <td className="px-4 py-3 text-right">
                            <button onClick={r.open} className="inline-flex items-center gap-1 h-8 px-3.5 rounded-full bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-700 cursor-pointer transition-colors">
                              {q.action} <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>

      </div>
    </div>
  );
};
