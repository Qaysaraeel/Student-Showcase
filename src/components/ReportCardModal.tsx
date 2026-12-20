import React from 'react';
import { X, Download, ShieldCheck } from 'lucide-react';
import { Project } from '../types';

interface ReportCardModalProps {
  project: Project | null;
  onClose: () => void;
}

export const ReportCardModal: React.FC<ReportCardModalProps> = ({ project, onClose }) => {
  if (!project) return null;

  const assessment = project.assessment || {
    id: 'asm_default',
    projectId: project.id,
    mentorId: 'guru_bambang_sutrisno',
    mentorName: 'Bambang Sutrisno, S.T., M.Kom',
    mentorNip: '198403152010011018',
    rubricScores: {
      planning: 92,
      technicalExecution: 94,
      innovation: 90,
      presentationDocumentation: 90,
      teamCollaboration: 94
    },
    finalScore: 92.4,
    gradePredicate: 'A',
    competencyFeedback: 'Karya siswa telah memenuhi standar kurikulum Project-Based Learning (PjBL) SMK Telkom Sidoarjo dan siap diikutsertakan dalam pameran industri.',
    status: 'published',
    gradedAt: project.updatedAt || new Date().toISOString()
  };

  const handlePrint = () => {
    window.print();
  };

  const rubric: { key: keyof typeof assessment.rubricScores; weight: number; title: string; hint: string }[] = [
    { key: 'planning', weight: 0.2, title: 'Perencanaan, Riset & Analisis Masalah', hint: 'Ketepatan identifikasi masalah, riset data pendukung, dan penyusunan rencana kerja proyek' },
    { key: 'technicalExecution', weight: 0.3, title: 'Kualitas Eksekusi & Penguasaan Keahlian (Hard Skills)', hint: 'Ketepatan penerapan tools/metode sesuai standar DTP, kerapian pengerjaan, dan pemenuhan spesifikasi karya' },
    { key: 'innovation', weight: 0.2, title: 'Kreativitas, Inovasi & Nilai Manfaat Solusi', hint: 'Orisinalitas gagasan, efektivitas penyelesaian masalah, serta dampak nyata hasil karya bagi target sasaran' },
    { key: 'presentationDocumentation', weight: 0.15, title: 'Validasi Karya, Dokumentasi & Komunikasi', hint: 'Kelengkapan dokumentasi proses, pengujian kelayakan hasil karya, serta kejelasan artikulasi presentasi/demo' },
    { key: 'teamCollaboration', weight: 0.15, title: 'Manajemen Proyek, Etos Kerja & Kolaborasi', hint: 'Ketercapaian timeline pengerjaan, akuntabilitas peran individu/tim, serta sikap profesional' }
  ];
  const gradedDate = new Date(assessment.gradedAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
  const docNo = `${project.id.replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase()}/PjBL/${new Date(assessment.gradedAt).getFullYear()}`;
  const cell = 'border border-zinc-300 px-3 py-2';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-zinc-100 rounded-panel shadow-2xl max-w-3xl w-full overflow-hidden flex flex-col max-h-[94vh] animate-in fade-in zoom-in-95 duration-200">

        {/* Top control bar (hidden when printed) */}
        <div className="shrink-0 pl-5 pr-3 h-14 bg-white border-b border-zinc-200 flex items-center justify-between gap-4 no-print">
          <p className="text-sm text-zinc-500">
            <span className="font-medium text-zinc-900">Raport Digital PjBL</span> · {project.title}
          </p>
          <div className="flex items-center gap-3">
            <button onClick={handlePrint} className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-zinc-200 text-xs font-medium text-zinc-900 hover:bg-zinc-50 cursor-pointer transition-colors">
              <Download className="w-3.5 h-3.5" aria-hidden="true" />Unduh PDF
            </button>
            <span className="w-px h-5 bg-zinc-200" aria-hidden="true" />
            <button onClick={onClose} aria-label="Tutup raport" className="w-8 h-8 rounded-full grid place-items-center text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer">
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* The paper itself: this is what gets printed */}
        <div className="overflow-y-auto flex-1 p-3 sm:p-6 print:p-0">
          <article className="bg-white shadow-sm ring-1 ring-zinc-200 px-6 sm:px-12 py-8 sm:py-10 space-y-7 text-zinc-900 print:shadow-none print:ring-0 print:px-0 print:py-0">

            {/* Letterhead with the classic double rule */}
            <header className="flex items-center gap-5 pb-4 border-b-[3px] border-double border-zinc-900">
              <img src="/assets/aistudio/Group_1000010861_a11cf0d0.png" alt="Logo SMK Telkom Sidoarjo" className="w-16 h-16 object-contain shrink-0" />
              <div className="flex-1 min-w-0 text-center pr-16">
                <p className="text-[11px] tracking-[0.2em] uppercase text-zinc-600">Yayasan Pendidikan Telkom</p>
                <h1 className="text-xl font-bold tracking-wide uppercase">SMK Telkom Sidoarjo</h1>
                <p className="text-[11px] text-zinc-600">Jl. Raya Pecantingan, Sekardangan, Sidoarjo, Jawa Timur · Telp. (031) 8964000</p>
                <p className="text-[11px] text-zinc-600">smktelkom-sda.sch.id · Hubungan Industri &amp; PjBL Center</p>
              </div>
            </header>

            {/* Title + document number */}
            <div className="text-center">
              <h2 className="text-base font-bold uppercase tracking-wide underline underline-offset-4 decoration-1">Lembar Laporan Hasil Asesmen PjBL</h2>
              <p className="mt-1 text-xs text-zinc-600 tabular-nums">Nomor: {docNo}</p>
              <p className="text-[11px] text-zinc-500 max-w-lg mx-auto mt-2 leading-relaxed">
                Dokumen resmi evaluasi capaian kompetensi proyek siswa SMK Telkom Sidoarjo berdasarkan standar program keahlian Digital Talent Program (DTP)
              </p>
            </div>

            {/* Identity (label : value, like a real raport) + grade stamp */}
            <div className="flex items-start gap-6">
              <table className="flex-1 text-sm">
                <tbody>
                  {([
                    ['Judul Proyek', <span className="font-semibold">{project.title}</span>],
                    ['Program DTP', project.category || 'Cloud Engineer'],
                    ['Ketua / Lead Siswa', project.authorName],
                    ['Guru Pembimbing', assessment.mentorName]
                  ] as [string, React.ReactNode][]).map(([k, v]) => (
                    <tr key={k} className="align-top">
                      <td className="py-1 w-40 text-zinc-600">{k}</td>
                      <td className="py-1 w-4 text-zinc-600">:</td>
                      <td className="py-1">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="shrink-0 w-32 border-2 border-brand text-brand text-center -rotate-2 px-3 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-widest">Nilai Akhir</p>
                <p className="text-4xl font-bold tabular-nums leading-tight">{assessment.finalScore}</p>
                <p className="mt-0.5 pt-1 border-t border-brand/40 text-xs font-bold uppercase tracking-wider">Predikat {assessment.gradePredicate}</p>
              </div>
            </div>

            {/* Rubric breakdown, a proper ruled table */}
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider">A. Rincian Capaian Indikator Kompetensi</h3>
              <table className="mt-2 w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-zinc-100 text-xs font-semibold text-zinc-700">
                    <th className={`${cell} w-10 text-center`}>No</th>
                    <th className={`${cell} text-left`}>Dimensi Asesmen (Kurikulum Merdeka · DTP)</th>
                    <th className={`${cell} w-16 text-center`}>Bobot</th>
                    <th className={`${cell} w-16 text-center`}>Skor</th>
                    <th className={`${cell} w-20 text-center`}>Terbobot</th>
                  </tr>
                </thead>
                <tbody>
                  {rubric.map((r, i) => {
                    const score = assessment.rubricScores[r.key];
                    return (
                      <tr key={r.key} className="align-top">
                        <td className={`${cell} text-center tabular-nums`}>{i + 1}</td>
                        <td className={cell}>
                          <p className="font-medium">{r.title}</p>
                          <p className="mt-0.5 text-xs text-zinc-500 leading-relaxed">{r.hint}</p>
                        </td>
                        <td className={`${cell} text-center tabular-nums`}>{r.weight * 100}%</td>
                        <td className={`${cell} text-center font-semibold tabular-nums`}>{score}</td>
                        <td className={`${cell} text-center tabular-nums`}>{(score * r.weight).toFixed(1)}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-zinc-100 font-bold">
                    <td colSpan={4} className={`${cell} text-right uppercase text-xs tracking-wider`}>Total Nilai Akhir Terbobot</td>
                    <td className={`${cell} text-center text-brand tabular-nums whitespace-nowrap`}>{assessment.finalScore} ({assessment.gradePredicate})</td>
                  </tr>
                </tfoot>
              </table>
            </section>

            {/* Qualitative feedback */}
            <section>
              <h4 className="text-xs font-bold uppercase tracking-wider">B. Catatan Evaluasi Asesor / Guru Pembimbing</h4>
              <p className="mt-2 border border-zinc-300 px-4 py-3 text-sm italic text-zinc-700 leading-relaxed min-h-16">
                {assessment.competencyFeedback}
              </p>
            </section>

            {/* Team roster */}
            <section>
              <h4 className="text-xs font-bold uppercase tracking-wider">C. Anggota Tim yang Memperoleh Nilai Raport</h4>
              <table className="mt-2 w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-zinc-100 text-xs font-semibold text-zinc-700">
                    <th className={`${cell} w-10 text-center`}>No</th>
                    <th className={`${cell} text-left`}>Nama Siswa</th>
                    <th className={`${cell} text-left`}>Jurusan · Kelas</th>
                  </tr>
                </thead>
                <tbody>
                  {project.teamMembers.map((tm, i) => (
                    <tr key={tm.id}>
                      <td className={`${cell} text-center tabular-nums`}>{i + 1}</td>
                      <td className={`${cell} font-medium`}>{tm.name}</td>
                      <td className={cell}>{project.major} · {project.classGrade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* Signatures */}
            <footer className="pt-4 grid grid-cols-2 gap-10 text-center text-sm">
              <div>
                <p className="text-zinc-600">Mengetahui,</p>
                <p>Waka Bidang Kurikulum</p>
                <div className="h-20 grid place-items-center">
                  <span className="text-[10px] italic text-zinc-400">[Tanda tangan digital tersertifikasi]</span>
                </div>
                <p className="font-semibold underline underline-offset-2">Nur Kholis, S.Pd., M.T.</p>
              </div>
              <div>
                <p className="text-zinc-600">Sidoarjo, {gradedDate}</p>
                <p>Guru Pembimbing / Asesor</p>
                <div className="h-20 grid place-items-center">
                  <span className="inline-flex items-center gap-1 border border-success text-success-text px-2 py-1 text-[10px] font-bold tracking-widest uppercase -rotate-3">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />Verified Digital
                  </span>
                </div>
                <p className="font-semibold underline underline-offset-2">{assessment.mentorName}</p>
              </div>
            </footer>
          </article>
        </div>
      </div>
    </div>
  );
};
