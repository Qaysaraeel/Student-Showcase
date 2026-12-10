import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Search,
  ExternalLink,
  Github,
  Figma,
  Sliders,
  X,
  FileCheck,
  FolderGit2,
  RotateCcw,
  ArrowLeft
} from 'lucide-react';
import { Project, RubricCriteria, Major, ProjectCategory } from '../../types';
import { StatusBadge } from '../TeacherStudentsTab';
import { DTP_CATEGORIES, RUBRIC, PASS_SCORE, getPredicate } from './rubric';

interface TeacherProjectsTabProps {
  onOpenReportCard: (project: Project) => void;
  myDtp: string | null;
  projects: Project[];
  filterQueue: 'all' | 'in_review' | 'needs_revision' | 'approved';
  setFilterQueue: React.Dispatch<React.SetStateAction<'all' | 'in_review' | 'needs_revision' | 'approved'>>;
  setSelectedProjectId: React.Dispatch<React.SetStateAction<string | null>>;
  searchProjectQuery: string;
  setSearchProjectQuery: React.Dispatch<React.SetStateAction<string>>;
  filterMajor: 'ALL' | Major;
  setFilterMajor: React.Dispatch<React.SetStateAction<'ALL' | Major>>;
  filterCategory: 'ALL' | ProjectCategory;
  setFilterCategory: React.Dispatch<React.SetStateAction<'ALL' | ProjectCategory>>;
  rubricScores: RubricCriteria;
  setRubricScores: React.Dispatch<React.SetStateAction<RubricCriteria>>;
  competencyFeedback: string;
  setCompetencyFeedback: React.Dispatch<React.SetStateAction<string>>;
  revisionNotesInput: string;
  setRevisionNotesInput: React.Dispatch<React.SetStateAction<string>>;
  isSubmittingScore: boolean;
  isNominateHero: boolean;
  setIsNominateHero: React.Dispatch<React.SetStateAction<boolean>>;
  selectedProject: Project | null;
  handleSelectProjectForGrading: (proj: Project) => void;
  weightedFinalScore: number;
  handleSaveAndApprove: () => void;
  handleSendRevision: () => void;
  queueProjects: Project[];
}

export const TeacherProjectsTab = ({
  onOpenReportCard,
  myDtp,
  projects,
  filterQueue,
  setFilterQueue,
  setSelectedProjectId,
  searchProjectQuery,
  setSearchProjectQuery,
  filterMajor,
  setFilterMajor,
  filterCategory,
  setFilterCategory,
  rubricScores,
  setRubricScores,
  competencyFeedback,
  setCompetencyFeedback,
  revisionNotesInput,
  setRevisionNotesInput,
  isSubmittingScore,
  isNominateHero,
  setIsNominateHero,
  selectedProject,
  handleSelectProjectForGrading,
  weightedFinalScore,
  handleSaveAndApprove,
  handleSendRevision,
  queueProjects
}: TeacherProjectsTabProps) => {
  return (
          !selectedProject ? (
            /* =========================================================================
               [VIEW A: TABEL PENILAIAN PROYEK SISWA (HANYA TABEL + BUTTON NILAI)]
               ========================================================================= */
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Header */}
              <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold text-zinc-900 tracking-tight">Validasi Proyek</h1>
                  <p className="text-sm text-zinc-600 mt-1">
                    {myDtp ? <>Proyek siswa DTP <strong className="text-zinc-900">{myDtp}</strong>. Yang paling lama menunggu tampil paling atas.</> : 'Proyek siswa semua DTP.'}
                  </p>
                </div>
                <p className="text-sm text-zinc-600"><strong className="text-zinc-900">{projects.length}</strong> proyek</p>
              </header>

              {/* Status tabs: queue first */}
              <div role="tablist" aria-label="Status proyek" className="flex items-center gap-1 border-b border-zinc-200">
                {([
                  { id: 'in_review', label: 'Menunggu nilai' },
                  { id: 'needs_revision', label: 'Perlu revisi' },
                  { id: 'approved', label: 'Terverifikasi' },
                  { id: 'all', label: 'Semua' }
                ] as const).map((tab) => {
                  const count = tab.id === 'all' ? projects.length : projects.filter((p) => p.status === tab.id).length;
                  const active = filterQueue === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilterQueue(tab.id)}
                      className={`relative -mb-px px-4 py-2.5 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
                        active ? 'border-brand text-zinc-900' : 'border-transparent text-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      {tab.label}
                      <span className={`min-w-[22px] px-1.5 py-0.5 rounded-full text-xs font-bold ${active ? 'bg-brand text-white' : 'bg-zinc-100 text-zinc-600'}`}>{count}</span>
                    </button>
                  );
                })}
              </div>

              {/* Toolbar */}
              <div className="flex flex-wrap items-center gap-2">
                <label className="relative flex-1 min-w-[260px]">
                  <span className="sr-only">Cari proyek</span>
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchProjectQuery}
                    onChange={(e) => setSearchProjectQuery(e.target.value)}
                    placeholder="Cari judul proyek atau nama siswa"
                    className="w-full h-10 pl-9 pr-9 rounded-control bg-white border border-zinc-300 text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                  />
                  {searchProjectQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchProjectQuery('')}
                      aria-label="Hapus pencarian"
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-zinc-900 rounded-full hover:bg-zinc-100 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </label>
                <label className="sr-only" htmlFor="proj-major">Jurusan</label>
                <select
                  id="proj-major"
                  value={filterMajor}
                  onChange={(e) => setFilterMajor(e.target.value as any)}
                  className="h-10 px-3 rounded-control bg-white border border-zinc-300 text-sm text-zinc-900 cursor-pointer"
                >
                  <option value="ALL">Semua jurusan</option>
                  <option value="SIJA">SIJA</option>
                  <option value="TJAT">TJAT</option>
                </select>
                {myDtp === null && (
                  <>
                    <label className="sr-only" htmlFor="proj-dtp">DTP</label>
                    <select
                      id="proj-dtp"
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value as any)}
                      className="h-10 px-3 rounded-control bg-white border border-zinc-300 text-sm text-zinc-900 cursor-pointer"
                    >
                      <option value="ALL">Semua DTP</option>
                      {DTP_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </>
                )}
              </div>

              {/* Table */}
              <div className="overflow-x-auto rounded-card border border-zinc-200 bg-white">
                <table className="w-full text-left text-sm min-w-[880px]">
                  <thead className="bg-zinc-50 text-zinc-600 text-xs font-semibold uppercase tracking-wider border-b border-zinc-200">
                    <tr>
                      <th className="px-5 py-3">Proyek</th>
                      <th className="px-4 py-3">Siswa</th>
                      <th className="px-4 py-3">Diperbarui</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Nilai</th>
                      <th className="px-5 py-3 text-right"><span className="sr-only">Aksi</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {[...queueProjects]
                      // Waiting work first, oldest first; everything else newest first.
                      .sort((a, b) => {
                        const wa = a.status === 'in_review' ? 0 : 1;
                        const wb = b.status === 'in_review' ? 0 : 1;
                        if (wa !== wb) return wa - wb;
                        return wa === 0 ? a.updatedAt.localeCompare(b.updatedAt) : b.updatedAt.localeCompare(a.updatedAt);
                      })
                      .map((p) => {
                        const score = p.assessment?.finalScore;
                        const predicate = p.assessment?.gradePredicate || (score ? getPredicate(score) : null);
                        const team = [{ name: p.authorName, avatarUrl: p.authorAvatar }, ...(p.teamMembers || []).filter((m) => m.name !== p.authorName)];
                        const days = Math.max(0, Math.floor((Date.now() - new Date(p.updatedAt).getTime()) / 86400000));
                        const waitingLong = p.status === 'in_review' && days >= 7;
                        return (
                          <tr key={p.id} className="hover:bg-zinc-50 transition-colors">
                            <td className="px-5 py-3.5 max-w-[340px]">
                              <div className="flex items-center gap-3">
                                <img src={p.thumbnailUrl} alt="" className="w-16 h-11 object-cover rounded-control border border-zinc-200 shrink-0 bg-zinc-100" />
                                <div className="min-w-0">
                                  <p className="font-semibold text-zinc-900 truncate">{p.title}</p>
                                  <p className="text-xs text-zinc-500 truncate">{p.tagline || p.description}</p>
                                  {(p.demoUrl || p.githubUrl) && (
                                    <div className="flex items-center gap-3 mt-1">
                                      {p.demoUrl && (
                                        <a href={p.demoUrl} target="_blank" rel="noreferrer" className="text-xs font-medium text-zinc-600 hover:text-brand inline-flex items-center gap-1">
                                          <ExternalLink className="w-3 h-3" aria-hidden="true" />Demo
                                        </a>
                                      )}
                                      {p.githubUrl && (
                                        <a href={p.githubUrl} target="_blank" rel="noreferrer" className="text-xs font-medium text-zinc-600 hover:text-zinc-900 inline-flex items-center gap-1">
                                          <Github className="w-3 h-3" aria-hidden="true" />Repo
                                        </a>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2.5">
                                <div className="flex -space-x-2 shrink-0" aria-hidden="true">
                                  {team.slice(0, 3).map((m, i) => (
                                    m.avatarUrl
                                      ? <img key={i} src={m.avatarUrl} alt="" className="w-7 h-7 rounded-full object-cover ring-2 ring-white" />
                                      : <span key={i} className="w-7 h-7 rounded-full bg-zinc-200 text-zinc-700 text-xs font-bold flex items-center justify-center ring-2 ring-white">{m.name[0]}</span>
                                  ))}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-medium text-zinc-900 truncate">{p.authorName}</p>
                                  <p className="text-xs text-zinc-500">
                                    {p.major}{team.length > 1 ? ` · +${team.length - 1} anggota` : ''}{myDtp === null ? ` · ${p.category}` : ''}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <p className={waitingLong ? 'font-semibold text-warning' : 'text-zinc-700'}>
                                {new Date(p.updatedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </p>
                              {/* Waiting time matters only for the queue and only while it is recent enough to read at a glance. */}
                              {p.status === 'in_review' && (
                                <p className={`text-xs ${waitingLong ? 'text-warning' : 'text-zinc-500'}`}>
                                  {days === 0 ? 'Masuk hari ini' : `Menunggu ${days} hari`}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap"><StatusBadge status={p.status} /></td>
                            <td className="px-4 py-3.5 text-right whitespace-nowrap">
                              {score ? (
                                <>
                                  <p className="text-base font-bold text-zinc-900">{score}</p>
                                  <p className="text-xs text-zinc-500">Predikat {predicate}</p>
                                </>
                              ) : (
                                <span className="text-zinc-400" aria-label="Belum dinilai">–</span>
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                {p.status === 'approved' && p.assessment && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenReportCard(p)}
                                    aria-label={`Raport nilai ${p.title}`}
                                    title="Raport nilai"
                                    className="w-9 h-9 inline-flex items-center justify-center rounded-control border border-zinc-200 text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                                  >
                                    <FileCheck className="w-4 h-4" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleSelectProjectForGrading(p)}
                                  className={`h-9 px-3.5 inline-flex items-center gap-1.5 rounded-control text-sm font-semibold cursor-pointer transition-colors ${
                                    p.status === 'in_review'
                                      ? 'bg-brand text-white hover:bg-brand-hover'
                                      : 'bg-white text-zinc-900 border border-zinc-300 hover:bg-zinc-50'
                                  }`}
                                >
                                  {p.status === 'in_review' ? <><Sliders className="w-4 h-4" aria-hidden="true" />Nilai</> : 'Lihat'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                    {queueProjects.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-6 py-14 text-center">
                          <FolderGit2 className="w-8 h-8 mx-auto text-zinc-400" aria-hidden="true" />
                          <p className="mt-3 text-sm font-semibold text-zinc-900">
                            {searchProjectQuery || filterMajor !== 'ALL' || filterCategory !== 'ALL'
                              ? 'Tidak ada proyek yang cocok'
                              : filterQueue === 'in_review' ? 'Tidak ada proyek yang menunggu nilai' : 'Belum ada proyek di sini'}
                          </p>
                          {(searchProjectQuery || filterMajor !== 'ALL' || filterCategory !== 'ALL') && (
                            <button
                              type="button"
                              onClick={() => { setSearchProjectQuery(''); setFilterMajor('ALL'); setFilterCategory('ALL'); }}
                              className="mt-3 inline-flex items-center gap-1.5 h-9 px-3 rounded-control border border-zinc-300 text-sm font-semibold text-zinc-900 hover:bg-zinc-50 cursor-pointer"
                            >
                              <RotateCcw className="w-4 h-4" aria-hidden="true" />Reset filter
                            </button>
                          )}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          ) : (
            /* =========================================================================
               [VIEW B: SCREEN PENILAIAN RUBRIK (HALAMAN BERBEDA NAMUN TETAP DASHBOARD)]
               ========================================================================= */
            (() => {
              const p = selectedProject;
              const allScored = RUBRIC.every((c) => rubricScores[c.key] >= 60);
              const passes = weightedFinalScore >= PASS_SCORE;
              const team = p.teamMembers?.length ? p.teamMembers : [{ id: p.authorId, name: p.authorName, studentId: p.authorStudentId || '', role: 'Pembuat proyek', contribution: '', avatarUrl: p.authorAvatar }];
              const images = [p.thumbnailUrl, ...(p.galleryUrls || [])].filter(Boolean);
              return (
                <div className="animate-in fade-in duration-200">
                  <button
                    type="button"
                    onClick={() => setSelectedProjectId(null)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />Validasi Proyek
                  </button>

                  <div className="mt-4 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] gap-8 items-start">
                    {/* Left: the evidence */}
                    <article className="space-y-6 min-w-0">
                      <header className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={p.status} />
                          <span className="text-xs font-semibold text-zinc-600">{p.major} · {p.category}{p.academicYear ? ` · ${p.academicYear}` : ''}</span>
                        </div>
                        <h1 className="text-2xl font-extrabold text-zinc-900 tracking-tight">{p.title}</h1>
                        {p.tagline && <p className="text-base text-zinc-600">{p.tagline}</p>}
                      </header>

                      <div className="space-y-2">
                        <div className="aspect-[16/9] w-full rounded-card overflow-hidden border border-zinc-200 bg-zinc-100">
                          <img src={images[0]} alt={`Tampilan ${p.title}`} className="w-full h-full object-cover" />
                        </div>
                        {images.length > 1 && (
                          <div className="flex gap-2 overflow-x-auto">
                            {images.slice(1).map((src, i) => (
                              <img key={src + i} src={src} alt={`Galeri ${i + 1}`} className="w-28 h-16 object-cover rounded-control border border-zinc-200 shrink-0" />
                            ))}
                          </div>
                        )}
                      </div>

                      {(p.demoUrl || p.githubUrl || p.figmaUrl) && (
                        <div className="flex flex-wrap gap-2">
                          {[
                            { url: p.demoUrl, label: 'Buka demo', icon: ExternalLink },
                            { url: p.githubUrl, label: 'Repository', icon: Github },
                            { url: p.figmaUrl, label: 'Figma', icon: Figma }
                          ].filter((l) => l.url).map((l) => (
                            <a
                              key={l.label}
                              href={l.url}
                              target="_blank"
                              rel="noreferrer"
                              className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-control border border-zinc-300 bg-white text-sm font-semibold text-zinc-900 hover:bg-zinc-50"
                            >
                              <l.icon className="w-4 h-4" aria-hidden="true" />{l.label}
                            </a>
                          ))}
                        </div>
                      )}

                      <section>
                        <h2 className="text-sm font-bold text-zinc-900 mb-2">Deskripsi</h2>
                        <p className="text-sm text-zinc-700 leading-relaxed whitespace-pre-line">{p.description}</p>
                      </section>

                      {p.techStack?.length > 0 && (
                        <section>
                          <h2 className="text-sm font-bold text-zinc-900 mb-2">Teknologi</h2>
                          <div className="flex flex-wrap gap-1.5">
                            {p.techStack.map((t) => <span key={t} className="px-2.5 py-1 rounded-full bg-zinc-100 text-xs font-medium text-zinc-700">{t}</span>)}
                          </div>
                        </section>
                      )}

                      <section>
                        <h2 className="text-sm font-bold text-zinc-900 mb-2">Tim ({team.length})</h2>
                        <ul className="divide-y divide-zinc-100 border border-zinc-200 rounded-card bg-white">
                          {team.map((m) => (
                            <li key={m.id || m.name} className="flex items-start gap-3 px-4 py-3">
                              {m.avatarUrl
                                ? <img src={m.avatarUrl} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
                                : <span className="w-9 h-9 rounded-full bg-zinc-100 text-zinc-700 font-bold flex items-center justify-center shrink-0" aria-hidden="true">{m.name[0]}</span>}
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-zinc-900">{m.name}{m.studentId ? <span className="font-normal text-zinc-500"> · {m.studentId}</span> : null}</p>
                                <p className="text-xs text-zinc-600">{m.role}</p>
                                {m.contribution && <p className="text-xs text-zinc-500 mt-0.5">{m.contribution}</p>}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </section>

                      {p.revisionNotes && p.status !== 'approved' && (
                        <section className="p-4 rounded-card bg-warning-subtle border border-warning/20">
                          <h2 className="text-sm font-bold text-warning flex items-center gap-1.5"><AlertTriangle className="w-4 h-4" aria-hidden="true" />Catatan revisi sebelumnya</h2>
                          <p className="text-sm text-zinc-800 mt-1 whitespace-pre-line">{p.revisionNotes}</p>
                        </section>
                      )}
                    </article>

                    {/* Right: the grading sheet, sticky while the teacher reads the evidence */}
                    <aside className="lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto rounded-panel border border-zinc-200 bg-white shadow-xs">
                      <div className="p-5 border-b border-zinc-200">
                        <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Lembar penilaian</p>
                        <div className="mt-2 flex items-end justify-between gap-3">
                          <div>
                            <p className="text-4xl font-black text-zinc-900 tracking-tight leading-none">{allScored ? weightedFinalScore : '–'}</p>
                            <p className="text-xs text-zinc-500 mt-1">Nilai akhir terbobot</p>
                          </div>
                          {allScored && (
                            <div className="text-right">
                              <p className="text-lg font-bold text-zinc-900">Predikat {getPredicate(weightedFinalScore)}</p>
                              <p className={`text-xs font-semibold flex items-center gap-1 justify-end ${passes ? 'text-success-text' : 'text-warning'}`}>
                                {passes ? <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> : <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />}
                                {passes ? 'Lulus, proyek terverifikasi' : `Di bawah ${PASS_SCORE}, kembali ke siswa`}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="p-5 space-y-5">
                        {RUBRIC.map((c) => {
                          const v = rubricScores[c.key];
                          const set = v >= 60;
                          return (
                            <div key={c.key}>
                              <div className="flex items-start justify-between gap-3">
                                <label htmlFor={`rb-${c.key}`} className="text-sm font-semibold text-zinc-900">
                                  {c.label} <span className="font-normal text-zinc-500">{c.weight}%</span>
                                </label>
                                <input
                                  type="number"
                                  min={60}
                                  max={100}
                                  value={set ? v : ''}
                                  placeholder="–"
                                  aria-label={`Nilai ${c.label}`}
                                  onChange={(e) => setRubricScores({ ...rubricScores, [c.key]: Math.min(100, Number(e.target.value) || 0) })}
                                  className="w-16 h-8 px-2 text-right rounded-control border border-zinc-300 text-sm font-bold text-zinc-900 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                                />
                              </div>
                              <p className="text-xs text-zinc-500 mt-0.5">{c.hint}</p>
                              <input
                                id={`rb-${c.key}`}
                                type="range"
                                min={60}
                                max={100}
                                value={set ? v : 60}
                                onChange={(e) => setRubricScores({ ...rubricScores, [c.key]: Number(e.target.value) })}
                                className={`w-full mt-2 cursor-pointer ${set ? 'accent-brand' : 'accent-zinc-300 opacity-60'}`}
                              />
                            </div>
                          );
                        })}

                        <div>
                          <label htmlFor="rb-feedback" className="text-sm font-semibold text-zinc-900">Umpan balik untuk siswa</label>
                          <textarea
                            id="rb-feedback"
                            rows={3}
                            value={competencyFeedback}
                            onChange={(e) => setCompetencyFeedback(e.target.value)}
                            placeholder="Apa yang sudah baik dan apa yang bisa ditingkatkan"
                            className="mt-1.5 w-full p-3 rounded-control border border-zinc-300 text-sm text-zinc-900 leading-relaxed focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                          />
                        </div>

                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input type="checkbox" checked={isNominateHero} onChange={(e) => setIsNominateHero(e.target.checked)} className="mt-0.5 w-4 h-4 accent-brand cursor-pointer" />
                          <span className="text-sm">
                            <span className="font-semibold text-zinc-900">Tampilkan di beranda</span>
                            <span className="block text-xs text-zinc-500">Jadikan proyek unggulan di bagian atas beranda.</span>
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={handleSaveAndApprove}
                          disabled={isSubmittingScore || !allScored}
                          className="w-full h-11 rounded-control bg-brand hover:bg-brand-hover text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          {!allScored ? 'Isi kelima kriteria dulu' : passes ? `Simpan nilai ${weightedFinalScore}` : `Simpan nilai ${weightedFinalScore} (perlu revisi)`}
                        </button>
                        {p.status === 'approved' && p.assessment && (
                          <button
                            type="button"
                            onClick={() => onOpenReportCard(p)}
                            className="w-full h-10 rounded-control border border-zinc-300 text-sm font-semibold text-zinc-900 hover:bg-zinc-50 flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <FileCheck className="w-4 h-4" aria-hidden="true" />Lihat raport nilai
                          </button>
                        )}
                      </div>

                      {/* Revision: a separate decision, kept apart from scoring */}
                      <div className="p-5 border-t border-zinc-200 bg-zinc-50 rounded-b-panel">
                        <label htmlFor="rb-revision" className="text-sm font-semibold text-zinc-900">Minta revisi tanpa nilai</label>
                        <p className="text-xs text-zinc-500 mt-0.5">Proyek kembali ke siswa dengan catatan ini.</p>
                        <textarea
                          id="rb-revision"
                          rows={2}
                          value={revisionNotesInput}
                          onChange={(e) => setRevisionNotesInput(e.target.value)}
                          placeholder="Bagian mana yang perlu diperbaiki"
                          className="mt-2 w-full p-3 rounded-control border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                        />
                        <button
                          type="button"
                          onClick={handleSendRevision}
                          disabled={!revisionNotesInput.trim()}
                          className="mt-2 w-full h-10 rounded-control border border-zinc-300 bg-white text-sm font-semibold text-zinc-900 hover:bg-zinc-100 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <RotateCcw className="w-4 h-4" aria-hidden="true" />Kirim catatan revisi
                        </button>
                      </div>
                    </aside>
                  </div>
                </div>
              );
            })()
          )
  );
};
