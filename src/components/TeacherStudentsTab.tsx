import React, { useMemo, useState } from 'react';
import { ChevronDown, Clock, RotateCcw, CheckCircle, Search, Users } from 'lucide-react';
import { Project, ProjectStatus, UserProfile } from '../types';
import { useStudents } from '../context/useStudents';

const STATUS: Record<ProjectStatus, { label: string; icon: typeof Clock; cls: string; dot: string }> = {
  draft: { label: 'Draf', icon: Clock, cls: 'bg-zinc-100 text-zinc-700', dot: 'bg-zinc-400' },
  in_review: { label: 'Menunggu nilai', icon: Clock, cls: 'bg-warning-subtle text-warning', dot: 'bg-warning' },
  needs_revision: { label: 'Perlu revisi', icon: RotateCcw, cls: 'bg-brand-subtle text-brand-pressed', dot: 'bg-error' },
  approved: { label: 'Terverifikasi', icon: CheckCircle, cls: 'bg-success-subtle text-success-text', dot: 'bg-success' }
};

// Prestasi are validated, not graded: same states, different words.
const PRESTASI_LABEL: Partial<Record<ProjectStatus, string>> = { in_review: 'Menunggu validasi', approved: 'Tervalidasi' };

export const StatusBadge: React.FC<{ status: ProjectStatus; kind?: 'proyek' | 'prestasi' }> = ({ status, kind = 'proyek' }) => {
  const s = { ...STATUS[status], label: (kind === 'prestasi' && PRESTASI_LABEL[status]) || STATUS[status].label };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.cls}`}>
      <s.icon className="w-3 h-3" aria-hidden="true" />
      {s.label}
    </span>
  );
};

const isMine = (p: Project, uid: string) => p.authorId === uid || p.teamMembers?.some((m) => m.id === uid);

type Row = { student: UserProfile; projects: Project[]; waiting: number; revision: number; approved: number; avg: number | null; last: string | null };

// Students of the teacher's DTP field with their project progress. dtp null = all students (admin view).
export const TeacherStudentsTab: React.FC<{
  dtp: string | null;
  projects: Project[];
  onSelectProject: (p: Project) => void;
}> = ({ dtp, projects, onSelectProject }) => {
  const students = useStudents();
  const [query, setQuery] = useState('');
  const [major, setMajor] = useState('ALL');
  const [batch, setBatch] = useState('ALL');
  const [open, setOpen] = useState<string | null>(null);

  const mine = useMemo(() => students.filter((s) => dtp === null || s.specialization === dtp), [students, dtp]);
  const batches = useMemo(() => [...new Set(mine.map((s) => s.batch).filter(Boolean) as string[])].sort(), [mine]);

  const rows: Row[] = useMemo(
    () =>
      mine
        .filter((s) => (major === 'ALL' || s.major === major) && (batch === 'ALL' || s.batch === batch))
        .filter((s) => !query.trim() || `${s.displayName} ${s.studentId ?? ''}`.toLowerCase().includes(query.toLowerCase()))
        .map((student) => {
          const ps = projects.filter((p) => isMine(p, student.uid));
          const scored = ps.filter((p) => p.status === 'approved' && p.assessment?.finalScore);
          return {
            student,
            projects: ps,
            waiting: ps.filter((p) => p.status === 'in_review').length,
            revision: ps.filter((p) => p.status === 'needs_revision').length,
            approved: ps.filter((p) => p.status === 'approved').length,
            avg: scored.length ? scored.reduce((a, p) => a + (p.assessment?.finalScore || 0), 0) / scored.length : null,
            last: ps.map((p) => p.updatedAt).sort().pop() ?? null
          };
        })
        // Students with work waiting for the teacher come first.
        .sort((a, b) => b.waiting - a.waiting || a.student.displayName.localeCompare(b.student.displayName)),
    [mine, projects, major, batch, query]
  );

  const select = 'h-10 px-4 rounded-full border border-zinc-200 bg-white text-sm text-zinc-900 cursor-pointer focus:outline-none focus:border-zinc-400';

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] lg:text-[34px] font-medium text-zinc-900 tracking-tight leading-tight">Siswa DTP Saya</h1>
          <p className="text-sm text-zinc-600 mt-1">
            {dtp ? <>Semua siswa DTP <strong className="text-zinc-900">{dtp}</strong> dan perkembangan proyeknya.</> : 'Semua siswa.'}
          </p>
        </div>
        <p className="text-sm text-zinc-600"><strong className="text-zinc-900">{mine.length}</strong> siswa</p>
      </header>

      <div className="flex flex-wrap gap-2 p-3 bg-white rounded-panel">
        <label className="relative flex-1 min-w-[240px]">
          <span className="sr-only">Cari siswa</span>
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama atau NIS"
            className="w-full h-10 pl-9 pr-3 rounded-full border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400"
          />
        </label>
        <label className="sr-only" htmlFor="f-major">Jurusan</label>
        <select id="f-major" value={major} onChange={(e) => setMajor(e.target.value)} className={select}>
          <option value="ALL">Semua jurusan</option>
          <option value="SIJA">SIJA</option>
          <option value="TJAT">TJAT</option>
        </select>
        <label className="sr-only" htmlFor="f-batch">Angkatan</label>
        <select id="f-batch" value={batch} onChange={(e) => setBatch(e.target.value)} className={select}>
          <option value="ALL">Semua angkatan</option>
          {batches.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-panel overflow-hidden">
        {rows.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="w-8 h-8 text-zinc-400 mx-auto" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-zinc-900">{mine.length === 0 ? 'Belum ada siswa di DTP ini' : 'Tidak ada siswa yang cocok'}</p>
            <p className="text-sm text-zinc-600">{mine.length === 0 ? 'Siswa muncul di sini setelah admin mengatur DTP mereka.' : 'Ubah pencarian atau filter.'}</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-zinc-100/70 text-zinc-500 text-sm [&_th]:font-normal">
              <tr>
                <th className="text-left px-5 py-3">Siswa</th>
                <th className="text-left px-3 py-3">Jurusan · Angkatan</th>
                <th className="text-center px-3 py-3">Proyek</th>
                <th className="text-center px-3 py-3">Menunggu</th>
                <th className="text-center px-3 py-3">Revisi</th>
                <th className="text-center px-3 py-3">Terverifikasi</th>
                <th className="text-center px-3 py-3">Rata-rata</th>
                <th className="px-3 py-3"><span className="sr-only">Detail</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const isOpen = open === r.student.uid;
                return (
                  <React.Fragment key={r.student.uid}>
                    <tr className="border-b border-zinc-100 hover:bg-zinc-50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {r.student.avatarUrl
                            ? <img src={r.student.avatarUrl} alt="" className="w-9 h-9 rounded-full object-cover" />
                            : <span className="w-9 h-9 rounded-full bg-zinc-100 text-zinc-700 font-medium flex items-center justify-center" aria-hidden="true">{r.student.displayName[0]}</span>}
                          <div>
                            <p className="font-medium text-zinc-900">{r.student.displayName}</p>
                            <p className="text-xs text-zinc-500">{r.last ? `Aktif ${new Date(r.last).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}` : 'Belum ada proyek'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-zinc-700">{r.student.major ?? '-'} · {r.student.batch ?? '-'}</td>
                      <td className="px-3 py-3 text-center font-medium text-zinc-900">{r.projects.length}</td>
                      <td className="px-3 py-3 text-center">{r.waiting ? <span className="font-medium text-warning">{r.waiting}</span> : <span className="text-zinc-500">0</span>}</td>
                      <td className="px-3 py-3 text-center text-zinc-700">{r.revision}</td>
                      <td className="px-3 py-3 text-center text-zinc-700">{r.approved}</td>
                      <td className="px-3 py-3 text-center font-medium text-zinc-900">{r.avg === null ? '–' : r.avg.toFixed(1)}</td>
                      <td className="px-3 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setOpen(isOpen ? null : r.student.uid)}
                          aria-expanded={isOpen}
                          aria-label={`Lihat proyek ${r.student.displayName}`}
                          className="w-9 h-9 rounded-full inline-flex items-center justify-center text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                        >
                          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-zinc-50 border-b border-zinc-200">
                        <td colSpan={8} className="px-5 py-4">
                          {r.projects.length === 0 ? (
                            <p className="text-sm text-zinc-600">Siswa ini belum mengirim proyek di DTP ini.</p>
                          ) : (
                            <ul className="space-y-2">
                              {r.projects.map((p) => (
                                <li key={p.id}>
                                  <button
                                    type="button"
                                    onClick={() => onSelectProject(p)}
                                    className="w-full flex items-center justify-between gap-4 px-4 py-3 bg-white border border-zinc-200 rounded-control hover:border-zinc-200 text-left cursor-pointer"
                                  >
                                    <span className="min-w-0">
                                      <span className="block font-medium text-zinc-900 truncate">{p.title}</span>
                                      <span className="block text-xs text-zinc-500 truncate">{p.tagline}</span>
                                    </span>
                                    <span className="flex items-center gap-3 shrink-0">
                                      {p.assessment?.finalScore ? <span className="text-sm font-medium text-zinc-900">{p.assessment.finalScore}</span> : null}
                                      <StatusBadge status={p.status} />
                                    </span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
