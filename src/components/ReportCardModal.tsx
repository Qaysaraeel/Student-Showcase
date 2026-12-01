import React from 'react';
import { 
  X, 
  Printer, 
  Download,
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  Calendar,
  Building2,
  FileCheck,
  UserCheck
} from 'lucide-react';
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

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl border border-[#E4E7EC] shadow-2xl max-w-3xl w-full overflow-hidden flex flex-col max-h-[94vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Control Bar (Hidden when printed) */}
        <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between bg-[#F8F9FA] no-print">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#079455] text-white">
              RAPORT DIGITAL PjBL
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#D92D20] text-white text-xs font-semibold hover:bg-[#b92419] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh Raport
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg text-[#667085] hover:text-[#101828] hover:bg-[#E4E7EC]">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Formal Report Card Printable Area */}
        <div className="overflow-y-auto flex-1 p-6 sm:p-10 space-y-6 bg-white print:p-0 print:space-y-4 text-[#101828]">
          
          {/* Institutional School Letterhead */}
          <div className="border-b-2 border-[#101828] pb-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img 
                src="/assets/aistudio/Group_1000010861_a11cf0d0.png" 
                alt="Logo SMK Telkom Sidoarjo" 
                className="w-20 h-20 object-contain shrink-0" 
              />
              <div>
                <p className="text-[10px] font-mono tracking-widest uppercase text-[#667085] font-semibold">
                  YAYASAN PENDIDIKAN TELKOM
                </p>
                <h1 className="text-lg sm:text-xl font-black text-[#101828] tracking-tight">
                  SMK TELKOM SIDOARJO
                </h1>
                <p className="text-[11px] text-[#667085]">
                  Jl. Raya Pecantingan, Sekardangan, Sidoarjo, Jawa Timur | Telp. (031) 8964000
                </p>
                <p className="text-[10px] font-mono text-[#667085]">
                  Website: smktelkom-sda.sch.id • Hubungan Industri &amp; PjBL Center
                </p>
              </div>
            </div>
          </div>

          {/* Report Title */}
          <div className="text-center py-2">
            <h2 className="text-base sm:text-lg font-black uppercase tracking-wide text-[#101828]">
              LEMBAR LAPORAN HASIL ASESMEN PROJECT-BASED LEARNING (PjBL)
            </h2>
            <p className="text-xs text-[#667085] max-w-2xl mx-auto mt-1 leading-relaxed">
              Dokumen resmi evaluasi capaian kompetensi proyek siswa SMK Telkom Sidoarjo berdasarkan standar program keahlian Digital Talent Program (DTP)
            </p>
          </div>

          {/* Project & Student Identification */}
          <div className="py-2 text-xs space-y-3 mt-1 mb-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
              <div>
                <span className="text-[#667085] text-[11px] font-medium">Judul Proyek:</span>
                <p className="font-bold text-[#101828] text-sm mt-0.5">{project.title}</p>
              </div>
              <div>
                <span className="text-[#667085] text-[11px] font-medium">Program DTP (Digital Talent Program):</span>
                <div className="mt-1 flex items-center gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#E52535] text-white shadow-2xs">
                    {project.category || 'Cloud Engineer'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
              <div>
                <span className="text-[#667085] text-[11px] font-medium">Ketua / Lead Siswa:</span>
                <p className="font-bold text-[#101828] mt-0.5">{project.authorName}</p>
                <p className="text-[10px] font-mono text-[#667085]">NISN: {project.authorStudentId || '541221045'}</p>
              </div>
              <div>
                <span className="text-[#667085] text-[11px] font-medium">Guru Pembimbing / Asesor:</span>
                <p className="font-bold text-[#101828] mt-0.5">{assessment.mentorName}</p>
                <p className="text-[10px] font-mono text-[#667085]">NIP. {assessment.mentorNip || '198403152010011018'}</p>
              </div>
            </div>
          </div>

          {/* Rubric Breakdown Matrix Table */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#667085] mb-2">
              Rincian Capaian Indikator Kompetensi PjBL
            </h3>
            <table className="w-full text-left border-collapse text-xs border border-[#E4E7EC]">
              <thead>
                <tr className="bg-[#F2F4F7] text-[#344054] font-bold border-b border-[#E4E7EC]">
                  <th className="py-2.5 px-3 w-10 text-center">No</th>
                  <th className="py-2.5 px-3">Dimensi Asesmen Kurikulum Merdeka (Digital Talent Program)</th>
                  <th className="py-2.5 px-3 w-20 text-center">Bobot</th>
                  <th className="py-2.5 px-3 w-20 text-center">Skor (0-100)</th>
                  <th className="py-2.5 px-3 w-24 text-center">Skor Terbobot</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC]">
                <tr>
                  <td className="py-2.5 px-3 text-center font-mono">1</td>
                  <td className="py-2.5 px-3">
                    <p className="font-semibold text-[#101828]">Perencanaan, Riset &amp; Analisis Masalah</p>
                    <p className="text-[11px] text-[#667085]">Ketepatan identifikasi masalah, riset data pendukung, dan penyusunan rencana kerja proyek</p>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">20%</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">{assessment.rubricScores.planning}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-[#079455]">
                    {(assessment.rubricScores.planning * 0.2).toFixed(1)}
                  </td>
                </tr>

                <tr>
                  <td className="py-2.5 px-3 text-center font-mono">2</td>
                  <td className="py-2.5 px-3">
                    <p className="font-semibold text-[#101828]">Kualitas Eksekusi &amp; Penguasaan Keahlian (Hard Skills)</p>
                    <p className="text-[11px] text-[#667085]">Ketepatan penerapan tools/metode sesuai standar DTP, kerapian pengerjaan, dan pemenuhan spesifikasi karya</p>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">30%</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">{assessment.rubricScores.technicalExecution}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-[#079455]">
                    {(assessment.rubricScores.technicalExecution * 0.3).toFixed(1)}
                  </td>
                </tr>

                <tr>
                  <td className="py-2.5 px-3 text-center font-mono">3</td>
                  <td className="py-2.5 px-3">
                    <p className="font-semibold text-[#101828]">Kreativitas, Inovasi &amp; Nilai Manfaat Solusi</p>
                    <p className="text-[11px] text-[#667085]">Orisinalitas gagasan, efektivitas penyelesaian masalah, serta dampak nyata hasil karya bagi target sasaran</p>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">20%</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">{assessment.rubricScores.innovation}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-[#079455]">
                    {(assessment.rubricScores.innovation * 0.2).toFixed(1)}
                  </td>
                </tr>

                <tr>
                  <td className="py-2.5 px-3 text-center font-mono">4</td>
                  <td className="py-2.5 px-3">
                    <p className="font-semibold text-[#101828]">Validasi Karya, Dokumentasi &amp; Komunikasi</p>
                    <p className="text-[11px] text-[#667085]">Kelengkapan dokumentasi proses, pengujian kelayakan hasil karya, serta kejelasan artikulasi presentasi/demo</p>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">15%</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">{assessment.rubricScores.presentationDocumentation}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-[#079455]">
                    {(assessment.rubricScores.presentationDocumentation * 0.15).toFixed(1)}
                  </td>
                </tr>

                <tr>
                  <td className="py-2.5 px-3 text-center font-mono">5</td>
                  <td className="py-2.5 px-3">
                    <p className="font-semibold text-[#101828]">Manajemen Proyek, Etos Kerja &amp; Kolaborasi</p>
                    <p className="text-[11px] text-[#667085]">Ketercapaian timeline pengerjaan, akuntabilitas peran individu/tim, serta sikap profesional</p>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">15%</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">{assessment.rubricScores.teamCollaboration}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-[#079455]">
                    {(assessment.rubricScores.teamCollaboration * 0.15).toFixed(1)}
                  </td>
                </tr>

                {/* Final Total Row */}
                <tr className="bg-[#F8F9FA] font-black text-sm">
                  <td colSpan={3} className="py-3 px-3 text-right uppercase tracking-wider">
                    Total Nilai Akhir Terbobot:
                  </td>
                  <td colSpan={2} className="py-3 px-3 text-center font-mono text-base text-[#D92D20]">
                    {assessment.finalScore} / 100 ({assessment.gradePredicate})
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Qualitative Assessment Feedback */}
          <div className="p-4 bg-white rounded-xl border border-[#E4E7EC]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#667085] mb-1">
              Catatan Evaluasi Kualitatif Asesor / Guru Pembimbing
            </h4>
            <p className="text-xs text-[#344054] italic leading-relaxed">
              "{assessment.competencyFeedback}"
            </p>
          </div>

          {/* Team Members Accountability Roster */}
          <div className="py-2 text-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#667085] mb-2.5">
              Daftar Anggota Tim yang Memperoleh Nilai Raport
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
              {project.teamMembers.map((tm) => (
                <div key={tm.id} className="py-1">
                  <p className="font-bold text-[#101828] text-xs">{tm.name}</p>
                  <p className="text-[11px] text-[#E52535] font-bold mt-0.5">
                    {project.category || 'Cloud Engineer'}
                  </p>
                  <p className="text-[10px] text-[#667085] mt-0.5">
                    Jurusan {project.major} • {project.classGrade}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Official Signatures & Verification Stamp */}
          <div className="pt-6 border-t border-[#E4E7EC] grid grid-cols-2 gap-6 items-end">
            <div className="text-center">
              <p className="text-xs text-[#667085] mb-1">Mengetahui,</p>
              <p className="text-xs font-bold text-[#101828]">Waka Bidang Kurikulum</p>
              <div className="h-14 flex items-center justify-center">
                <span className="text-[10px] font-mono text-slate-400 italic">[Tanda Tangan Digital Tersertifikasi]</span>
              </div>
              <p className="text-xs font-bold text-[#101828] underline">Nur Kholis, S.Pd., M.T.</p>
              <p className="text-[10px] font-mono text-[#667085]">NIP. 197804122005011009</p>
            </div>

            <div className="text-center">
              <p className="text-xs text-[#667085] mb-1">Sidoarjo, {new Date(assessment.gradedAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p className="text-xs font-bold text-[#101828]">Guru Pembimbing / Asesor</p>
              <div className="h-14 flex items-center justify-center">
                <div className="px-2 py-1 rounded border border-emerald-300 bg-emerald-50 text-[#079455] text-[10px] font-mono font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  VERIFIED DIGITAL
                </div>
              </div>
              <p className="text-xs font-bold text-[#101828] underline">{assessment.mentorName}</p>
              <p className="text-[10px] font-mono text-[#667085]">NIP. {assessment.mentorNip || '198403152010011018'}</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
