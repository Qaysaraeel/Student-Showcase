import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Search,
  ExternalLink,
  Award,
  Eye,
  Trophy,
  Check,
  RotateCcw,
  ArrowLeft
} from 'lucide-react';
import { ProjectStatus, Major } from '../../types';
import { StatusBadge } from '../TeacherStudentsTab';
import { useStudents } from '../../context/useStudents';
import { AchievementItem, normalizeTingkatJuara } from '../StudentWorkspace';

interface TeacherPrestasiTabProps {
  achievements: AchievementItem[];
  prestasiFilter: 'all' | 'in_review' | 'needs_revision' | 'approved';
  setPrestasiFilter: React.Dispatch<React.SetStateAction<'all' | 'in_review' | 'needs_revision' | 'approved'>>;
  selectedAchId: string | null;
  setSelectedAchId: React.Dispatch<React.SetStateAction<string | null>>;
  studentOf: (uid?: string) => ReturnType<typeof useStudents>[number] | undefined;
  searchPrestasiQuery: string;
  setSearchPrestasiQuery: React.Dispatch<React.SetStateAction<string>>;
  prestasiMajorFilter: 'ALL' | Major;
  setPrestasiMajorFilter: React.Dispatch<React.SetStateAction<'ALL' | Major>>;
  revisionAchNotes: string;
  setRevisionAchNotes: React.Dispatch<React.SetStateAction<string>>;
  approveAchNotes: string;
  setApproveAchNotes: React.Dispatch<React.SetStateAction<string>>;
  setPreviewCertUrl: React.Dispatch<React.SetStateAction<string | null>>;
  handleApproveAchievement: (ach: AchievementItem, notes?: string) => void;
  handleRequestAchievementRevision: (ach: AchievementItem, notes: string) => void;
  filteredPrestasi: AchievementItem[];
}

export const getConsistentTingkatJuaraBadgeStyle = (tingkat: string) => {
  if (tingkat === 'Internasional' || tingkat === 'Nasional') {
    return 'bg-red-50 text-brand border-red-200/70';
  }
  return 'bg-zinc-100 text-zinc-700 border-zinc-200/70';
};

export const TeacherPrestasiTab = ({
  achievements,
  prestasiFilter,
  setPrestasiFilter,
  selectedAchId,
  setSelectedAchId,
  studentOf,
  searchPrestasiQuery,
  setSearchPrestasiQuery,
  prestasiMajorFilter,
  setPrestasiMajorFilter,
  revisionAchNotes,
  setRevisionAchNotes,
  approveAchNotes,
  setApproveAchNotes,
  setPreviewCertUrl,
  handleApproveAchievement,
  handleRequestAchievementRevision,
  filteredPrestasi
}: TeacherPrestasiTabProps) => {
          const certOf = (ach: AchievementItem) => ach.certImageUrl || (ach.certUrl?.startsWith('http') ? ach.certUrl : null);
          const selectedAch = selectedAchId ? achievements.find((x) => x.id === selectedAchId) || null : null;

          if (selectedAch) {
            const ach = selectedAch;
            const st = studentOf(ach.authorId);
            const cert = certOf(ach);
            const tingkat = normalizeTingkatJuara(ach.level || ach.badge);
            const facts: [string, React.ReactNode][] = [
              ['Siswa', <>{ach.authorName || '-'}{st ? <span className="text-zinc-500"> · {st.major} · {st.batch}</span> : null}</>],
              ['Penyelenggara', ach.organizer || '-'],
              ['Tingkat', tingkat],
              ['Kategori', ach.category || '-'],
              ['Waktu', ach.date || ach.year || '-'],
              ...(ach.mentor ? [['Pembimbing', ach.mentor] as [string, React.ReactNode]] : [])
            ];
            return (
              <div className="animate-in fade-in duration-200">
                <button type="button" onClick={() => setSelectedAchId(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer">
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />Validasi Prestasi
                </button>

                <div className="mt-4 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-8 items-start">
                  <article className="space-y-6 min-w-0">
                    <header className="space-y-2">
                      <StatusBadge status={ach.status as ProjectStatus} kind="prestasi" />
                      <h1 className="text-2xl font-extrabold text-zinc-900 tracking-tight">{ach.title}</h1>
                    </header>

                    {/* Evidence first: the teacher's job is to check the certificate. */}
                    <section>
                      <h2 className="text-sm font-bold text-zinc-900 mb-2">Bukti sertifikat</h2>
                      {cert ? (
                        <button type="button" onClick={() => setPreviewCertUrl(cert)} className="block w-full rounded-card overflow-hidden border border-zinc-200 bg-zinc-100 cursor-zoom-in" aria-label="Perbesar sertifikat">
                          <img src={cert} alt={`Sertifikat ${ach.title}`} className="w-full max-h-[520px] object-contain" />
                        </button>
                      ) : (
                        <div className="p-6 rounded-card border border-dashed border-zinc-300 bg-zinc-50 text-center">
                          <AlertTriangle className="w-6 h-6 text-warning mx-auto" aria-hidden="true" />
                          <p className="mt-2 text-sm font-semibold text-zinc-900">Siswa belum melampirkan sertifikat</p>
                          <p className="text-sm text-zinc-600">Minta revisi agar siswa mengunggah bukti.</p>
                        </div>
                      )}
                      {ach.certUrl && !ach.certUrl.startsWith('data:') && (
                        <a href={ach.certUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-700 hover:text-brand">
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />Buka file asli
                        </a>
                      )}
                    </section>

                    <section>
                      <h2 className="text-sm font-bold text-zinc-900 mb-2">Data yang diklaim</h2>
                      <dl className="divide-y divide-zinc-100 border border-zinc-200 rounded-card bg-white">
                        {facts.map(([k, v]) => (
                          <div key={k} className="grid grid-cols-[140px_1fr] gap-3 px-4 py-2.5 text-sm">
                            <dt className="text-zinc-500">{k}</dt>
                            <dd className="text-zinc-900 font-medium">{v}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>

                    {ach.description && (
                      <section>
                        <h2 className="text-sm font-bold text-zinc-900 mb-2">Keterangan siswa</h2>
                        <p className="text-sm text-zinc-700 leading-relaxed whitespace-pre-line">{ach.description}</p>
                      </section>
                    )}

                    {ach.teamMembers && ach.teamMembers.length > 0 && (
                      <section>
                        <h2 className="text-sm font-bold text-zinc-900 mb-2">Anggota tim ({ach.teamMembers.length})</h2>
                        <ul className="flex flex-wrap gap-2">
                          {ach.teamMembers.map((m) => <li key={m.id || m.name} className="px-3 py-1.5 rounded-full bg-zinc-100 text-sm text-zinc-800">{m.name}</li>)}
                        </ul>
                      </section>
                    )}
                  </article>

                  <aside className="lg:sticky lg:top-6 rounded-panel border border-zinc-200 bg-white shadow-xs">
                    {ach.status === 'approved' ? (
                      <div className="p-5 space-y-2">
                        <p className="text-sm font-bold text-success-text flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" aria-hidden="true" />Sudah tervalidasi</p>
                        {ach.verifiedBy && <p className="text-sm text-zinc-700">Oleh {ach.verifiedBy}</p>}
                        {ach.mentorNotes && <p className="text-sm text-zinc-600 whitespace-pre-line">{ach.mentorNotes}</p>}
                      </div>
                    ) : (
                      <>
                        <div className="p-5 space-y-3">
                          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Keputusan</p>
                          <ul className="space-y-1.5 text-sm text-zinc-700">
                            {['Nama siswa di sertifikat sesuai', 'Penyelenggara dan tingkat sesuai klaim', 'Sertifikat terbaca dan tidak diubah'].map((c) => (
                              <li key={c} className="flex items-start gap-2"><Check className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" aria-hidden="true" />{c}</li>
                            ))}
                          </ul>
                          <label htmlFor="ach-approve" className="block text-sm font-semibold text-zinc-900 pt-1">Catatan untuk siswa <span className="font-normal text-zinc-500">(opsional)</span></label>
                          <textarea
                            id="ach-approve"
                            rows={2}
                            value={approveAchNotes}
                            onChange={(e) => setApproveAchNotes(e.target.value)}
                            placeholder="Misalnya ucapan selamat"
                            className="w-full p-3 rounded-control border border-zinc-300 text-sm text-zinc-900 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                          />
                          <button
                            type="button"
                            onClick={() => handleApproveAchievement(ach, approveAchNotes)}
                            disabled={!cert}
                            className="w-full h-11 rounded-control bg-brand hover:bg-brand-hover text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />Validasi prestasi
                          </button>
                          {!cert && <p className="text-xs text-warning">Tidak bisa divalidasi tanpa bukti sertifikat.</p>}
                        </div>
                        <div className="p-5 border-t border-zinc-200 bg-zinc-50 rounded-b-panel">
                          <label htmlFor="ach-revision" className="text-sm font-semibold text-zinc-900">Minta revisi</label>
                          <p className="text-xs text-zinc-500 mt-0.5">Prestasi kembali ke siswa dengan catatan ini.</p>
                          <textarea
                            id="ach-revision"
                            rows={2}
                            value={revisionAchNotes}
                            onChange={(e) => setRevisionAchNotes(e.target.value)}
                            placeholder="Misalnya: unggah scan sertifikat yang nomornya terbaca"
                            className="mt-2 w-full p-3 rounded-control border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                          />
                          <button
                            type="button"
                            onClick={() => handleRequestAchievementRevision(ach, revisionAchNotes)}
                            disabled={!revisionAchNotes.trim()}
                            className="mt-2 w-full h-10 rounded-control border border-zinc-300 bg-white text-sm font-semibold text-zinc-900 hover:bg-zinc-100 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <RotateCcw className="w-4 h-4" aria-hidden="true" />Kirim catatan revisi
                          </button>
                        </div>
                      </>
                    )}
                  </aside>
                </div>
              </div>
            );
          }

          return (
            <div className="space-y-5 animate-in fade-in duration-200">
              <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold text-zinc-900 tracking-tight">Validasi Prestasi</h1>
                  <p className="text-sm text-zinc-600 mt-1">Periksa bukti sertifikat sebelum prestasi tampil sebagai tervalidasi di profil dan CV siswa.</p>
                </div>
                <p className="text-sm text-zinc-600"><strong className="text-zinc-900">{achievements.length}</strong> prestasi</p>
              </header>

              <div role="tablist" aria-label="Status prestasi" className="flex items-center gap-1 border-b border-zinc-200">
                {([
                  { id: 'in_review', label: 'Menunggu validasi' },
                  { id: 'needs_revision', label: 'Perlu revisi' },
                  { id: 'approved', label: 'Tervalidasi' },
                  { id: 'all', label: 'Semua' }
                ] as const).map((tab) => {
                  const count = tab.id === 'all' ? achievements.length : achievements.filter((x) => x.status === tab.id).length;
                  const active = prestasiFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPrestasiFilter(tab.id)}
                      className={`relative -mb-px px-4 py-2.5 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${active ? 'border-brand text-zinc-900' : 'border-transparent text-zinc-500 hover:text-zinc-900'}`}
                    >
                      {tab.label}
                      <span className={`min-w-[22px] px-1.5 py-0.5 rounded-full text-xs font-bold ${active ? 'bg-brand text-white' : 'bg-zinc-100 text-zinc-600'}`}>{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="relative flex-1 min-w-[260px]">
                  <span className="sr-only">Cari prestasi</span>
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchPrestasiQuery}
                    onChange={(e) => setSearchPrestasiQuery(e.target.value)}
                    placeholder="Cari prestasi, penyelenggara, atau nama siswa"
                    className="w-full h-10 pl-9 pr-3 rounded-control bg-white border border-zinc-300 text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                  />
                </label>
                <label className="sr-only" htmlFor="ach-major">Jurusan</label>
                <select id="ach-major" value={prestasiMajorFilter} onChange={(e) => setPrestasiMajorFilter(e.target.value as any)} className="h-10 px-3 rounded-control bg-white border border-zinc-300 text-sm text-zinc-900 cursor-pointer">
                  <option value="ALL">Semua jurusan</option>
                  <option value="SIJA">SIJA</option>
                  <option value="TJAT">TJAT</option>
                </select>
              </div>

              <div className="overflow-x-auto rounded-card border border-zinc-200 bg-white">
                <table className="w-full text-left text-sm min-w-[860px]">
                  <thead className="bg-zinc-50 text-zinc-600 text-xs font-semibold uppercase tracking-wider border-b border-zinc-200">
                    <tr>
                      <th className="px-5 py-3">Prestasi</th>
                      <th className="px-4 py-3">Siswa</th>
                      <th className="px-4 py-3">Tingkat</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right"><span className="sr-only">Aksi</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredPrestasi.map((ach) => {
                      const st = studentOf(ach.authorId);
                      const cert = certOf(ach);
                      const tingkat = normalizeTingkatJuara(ach.level || ach.badge);
                      const waiting = ach.status === 'in_review';
                      return (
                        <tr key={ach.id} className="hover:bg-zinc-50 transition-colors">
                          <td className="px-5 py-3.5 max-w-[360px]">
                            <div className="flex items-center gap-3">
                              {cert
                                ? <img src={cert} alt="" className="w-16 h-11 object-cover rounded-control border border-zinc-200 shrink-0 bg-zinc-100" />
                                : <span className="w-16 h-11 rounded-control border border-dashed border-zinc-300 bg-zinc-50 shrink-0 flex items-center justify-center" title="Belum ada sertifikat"><AlertTriangle className="w-4 h-4 text-warning" aria-label="Belum ada sertifikat" /></span>}
                              <div className="min-w-0">
                                <p className="font-semibold text-zinc-900 truncate">{ach.title}</p>
                                <p className="text-xs text-zinc-500 truncate">{ach.organizer}{ach.date || ach.year ? ` · ${ach.date || ach.year}` : ''}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-zinc-900">{ach.authorName || '-'}</p>
                            <p className="text-xs text-zinc-500">{st ? `${st.major ?? '-'} · ${st.batch ?? '-'}` : '-'}</p>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getConsistentTingkatJuaraBadgeStyle(tingkat)}`}>
                              <Award className="w-3 h-3" aria-hidden="true" />{tingkat}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap"><StatusBadge status={ach.status as ProjectStatus} kind="prestasi" /></td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => { setSelectedAchId(ach.id); setApproveAchNotes(''); setRevisionAchNotes(ach.revisionNotes || ''); }}
                              className={`h-9 px-3.5 inline-flex items-center gap-1.5 rounded-control text-sm font-semibold cursor-pointer transition-colors ${waiting ? 'bg-brand text-white hover:bg-brand-hover' : 'bg-white text-zinc-900 border border-zinc-300 hover:bg-zinc-50'}`}
                            >
                              {waiting ? <><Eye className="w-4 h-4" aria-hidden="true" />Periksa</> : 'Lihat'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredPrestasi.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-14 text-center">
                          <Trophy className="w-8 h-8 mx-auto text-zinc-400" aria-hidden="true" />
                          <p className="mt-3 text-sm font-semibold text-zinc-900">
                            {searchPrestasiQuery || prestasiMajorFilter !== 'ALL' ? 'Tidak ada prestasi yang cocok' : prestasiFilter === 'in_review' ? 'Tidak ada prestasi yang menunggu validasi' : 'Belum ada prestasi di sini'}
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );
};
