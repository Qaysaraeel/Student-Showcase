import React, { useMemo, useState } from 'react';
import { Search, UserPlus, Download, Pencil, KeyRound, Trash2 } from 'lucide-react';
import { HUBIN, KESISWAAN, Major, Project, UserProfile } from '../../types';
import { UnifiedAchievement } from '../../context/AchievementContext';
import { DTP_FIELDS } from './AdminControlTab';

export type UserRoleTab = 'siswa' | 'guru' | 'admin';

interface AdminUsersTabProps {
  users: UserProfile[];
  projects: Project[];
  achievements: UnifiedAchievement[];
  role: UserRoleTab;
  onRoleChange: (role: UserRoleTab) => void;
  onAdd: () => void;
  onExport: () => void;
  onEdit: (user: UserProfile) => void;
  onResetPassword: (user: UserProfile) => void;
  onDelete: (user: UserProfile) => void;
}

const isAuthor = (p: Project, uid: string) => p.authorId === uid || p.teamMembers?.some((m) => m.id === uid);

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

const selectCls = 'h-10 px-4 bg-white border border-zinc-200 rounded-full text-sm text-zinc-900 focus:outline-none focus:border-zinc-400 cursor-pointer';
const iconBtn = 'w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors cursor-pointer';

export const AdminUsersTab: React.FC<AdminUsersTabProps> = ({
  users,
  projects,
  achievements,
  role,
  onRoleChange,
  onAdd,
  onExport,
  onEdit,
  onResetPassword,
  onDelete
}) => {
  const [search, setSearch] = useState('');
  const [major, setMajor] = useState<'all' | Major>('all');
  const [batch, setBatch] = useState('all');
  const [field, setField] = useState('all'); // DTP for siswa, bidang tugas for guru; 'none' = kosong

  const counts = useMemo(
    () => ({
      siswa: users.filter((u) => u.role === 'siswa').length,
      guru: users.filter((u) => u.role === 'guru').length,
      admin: users.filter((u) => u.role === 'admin').length
    }),
    [users]
  );

  const batches = useMemo(
    () => [...new Set(users.filter((u) => u.role === 'siswa' && u.batch).map((u) => u.batch!))].sort(),
    [users]
  );

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users
      .filter((u) => u.role === role)
      .filter((u) => !q || u.displayName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
      .filter((u) => role !== 'siswa' || major === 'all' || u.major === major)
      .filter((u) => role !== 'siswa' || batch === 'all' || u.batch === batch)
      .filter((u) => field === 'all' || (field === 'none' ? !u.specialization : u.specialization === field))
      .sort((a, b) => a.displayName.localeCompare(b.displayName))
      .map((u) => {
        const own = projects.filter((p) => isAuthor(p, u.uid));
        const ownPrestasi = achievements.filter((a) => a.authorId === u.uid);
        const isKesiswaan = u.specialization === KESISWAAN;
        return {
          user: u,
          karya: own.length,
          prestasi: ownPrestasi.length,
          // Guru: work waiting in their field, and what they have finished.
          queue: isKesiswaan
            ? achievements.filter((a) => a.status === 'in_review').length
            : projects.filter((p) => p.status === 'in_review' && p.category === u.specialization).length,
          done: isKesiswaan
            ? achievements.filter((a) => a.status === 'approved' && a.verifiedBy === u.displayName).length
            : projects.filter((p) => p.assessment?.mentorId === u.uid).length
        };
      });
  }, [users, projects, achievements, role, search, major, batch, field]);

  const switchRole = (r: UserRoleTab) => {
    setField('all');
    onRoleChange(r);
  };

  return (
    <div className="space-y-4">
      {/* Role tabs + actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-white rounded-full">
          {(
            [
              ['siswa', 'Siswa'],
              ['guru', 'Guru'],
              ['admin', 'Admin']
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => switchRole(id)}
              className={`px-4 h-9 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                role === id ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
              }`}
            >
              {label} <span className="text-zinc-400 font-semibold">{counts[id]}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onExport}
            className="inline-flex items-center gap-1.5 h-10 px-4 bg-white border border-zinc-200 hover:bg-zinc-100 text-zinc-900 rounded-full text-sm font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export CSV
          </button>
          <button
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 h-10 px-4 bg-zinc-900 hover:bg-zinc-700 text-white rounded-full text-sm font-medium cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
            Tambah akun
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau email"
            aria-label="Cari nama atau email"
            className="w-full h-10 pl-9 pr-3 bg-white border border-zinc-200 rounded-full text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400"
          />
        </div>
        {role === 'siswa' && (
          <>
            <select value={major} onChange={(e) => setMajor(e.target.value as 'all' | Major)} className={selectCls} aria-label="Jurusan">
              <option value="all">Semua jurusan</option>
              <option value="SIJA">SIJA</option>
              <option value="TJAT">TJAT</option>
            </select>
            <select value={batch} onChange={(e) => setBatch(e.target.value)} className={selectCls} aria-label="Angkatan">
              <option value="all">Semua angkatan</option>
              {batches.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </>
        )}
        {role !== 'admin' && (
          <select value={field} onChange={(e) => setField(e.target.value)} className={selectCls} aria-label={role === 'guru' ? 'Bidang tugas' : 'DTP'}>
            <option value="all">{role === 'guru' ? 'Semua bidang tugas' : 'Semua DTP'}</option>
            <option value="none">{role === 'guru' ? 'Belum ada bidang' : 'Belum DTP'}</option>
            {role === 'guru' && <option value={KESISWAAN}>Kesiswaan</option>}
            {role === 'guru' && <option value={HUBIN}>Tim Hubin</option>}
            {DTP_FIELDS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-100/70 text-sm text-zinc-500">
              <tr>
                <th className="text-left font-normal px-5 py-2.5">Nama</th>
                {role === 'siswa' && (
                  <>
                    <th className="text-left font-normal px-3 py-2.5">Jurusan</th>
                    <th className="text-left font-normal px-3 py-2.5">Angkatan</th>
                    <th className="text-left font-normal px-3 py-2.5">DTP</th>
                    <th className="text-right font-normal px-3 py-2.5">Karya</th>
                    <th className="text-right font-normal px-3 py-2.5">Prestasi</th>
                  </>
                )}
                {role === 'guru' && (
                  <>
                    <th className="text-left font-normal px-3 py-2.5">Bidang tugas</th>
                    <th className="text-right font-normal px-3 py-2.5">Antrean</th>
                    <th className="text-right font-normal px-3 py-2.5">Selesai</th>
                  </>
                )}
                <th className="text-right font-normal px-5 py-2.5">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-sm text-zinc-500">
                    Tidak ada akun yang cocok dengan filter.
                  </td>
                </tr>
              )}
              {rows.map(({ user: u, karya, prestasi, queue, done }) => (
                <tr key={u.uid} className="hover:bg-zinc-50">
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      {u.avatarUrl ? (
                        <img src={u.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                      ) : (
                        <span className="w-8 h-8 rounded-full bg-zinc-100 text-zinc-600 text-xs font-medium flex items-center justify-center shrink-0">
                          {initials(u.displayName)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-zinc-900 truncate">{u.displayName}</p>
                        <p className="text-xs text-zinc-500 truncate">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  {role === 'siswa' && (
                    <>
                      <td className="px-3 py-2.5">{u.major ?? <Missing />}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">{u.batch || <Missing />}</td>
                      <td className="px-3 py-2.5 text-zinc-700">{u.specialization || <span className="text-zinc-400">Belum DTP</span>}</td>
                      <td className="px-3 py-2.5 text-right text-zinc-700">{karya}</td>
                      <td className="px-3 py-2.5 text-right text-zinc-700">{prestasi}</td>
                    </>
                  )}
                  {role === 'guru' && (
                    <>
                      <td className="px-3 py-2.5 text-zinc-700">{u.specialization || <Missing label="Belum ada" />}</td>
                      <td className={`px-3 py-2.5 text-right font-semibold ${queue ? 'text-warning' : 'text-zinc-400'}`}>{u.specialization ? queue : '-'}</td>
                      <td className="px-3 py-2.5 text-right text-zinc-700">{u.specialization ? done : '-'}</td>
                    </>
                  )}
                  <td className="px-5 py-2.5">
                    <div className="flex items-center justify-end gap-0.5">
                      <button onClick={() => onEdit(u)} className={iconBtn} title="Edit akun" aria-label={`Edit ${u.displayName}`}>
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => onResetPassword(u)} className={iconBtn} title="Kirim email reset password" aria-label={`Reset password ${u.displayName}`}>
                        <KeyRound className="w-3.5 h-3.5" />
                      </button>
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => onDelete(u)}
                          className={`${iconBtn} hover:text-error`}
                          title="Hapus akun"
                          aria-label={`Hapus ${u.displayName}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="px-5 py-2.5 border-t border-zinc-100 text-xs text-zinc-500">{rows.length} akun</p>
      </div>
    </div>
  );
};

const Missing: React.FC<{ label?: string }> = ({ label = 'Kosong' }) => <span className="text-error font-semibold">{label}</span>;
