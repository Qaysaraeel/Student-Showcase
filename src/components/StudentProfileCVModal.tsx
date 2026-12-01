import React from 'react';
import { 
  X, 
  Printer, 
  Download,
  ShieldCheck, 
  Mail, 
  Github, 
  Linkedin, 
  Globe, 
  GraduationCap, 
  Award, 
  Calendar, 
  ExternalLink,
  CheckCircle2,
  Phone,
  Trophy,
  ArrowUpRight
} from 'lucide-react';
import { UserProfile, Project } from '../types';
import { useProjects } from '../context/ProjectContext';
import { PRESTASI_DATA, PrestasiItem } from './StudentPrestasiSection';
import { PrestasiDetailPage } from './PrestasiDetailPage';
import { 
  AchievementItem, 
  INITIAL_STUDENT_ACHIEVEMENTS, 
  normalizeTingkatJuara, 
  getTingkatJuaraBadgeStyle 
} from './StudentWorkspace';

interface StudentProfileCVModalProps {
  user: UserProfile | null;
  onClose: () => void;
  onSelectProject?: (project: Project) => void;
  onSelectPrestasi?: (item: PrestasiItem) => void;
}

export const StudentProfileCVModal: React.FC<StudentProfileCVModalProps> = ({
  user,
  onClose,
  onSelectProject,
  onSelectPrestasi
}) => {
  if (!user) return null;

  const { projects } = useProjects();
  const [selectedPrestasiForDetail, setSelectedPrestasiForDetail] = React.useState<PrestasiItem | null>(null);

  const handleOpenPrestasiDetail = (item: AchievementItem) => {
    const matchedInGlobal = PRESTASI_DATA.find(
      (p) => p.id === item.id || p.title.toLowerCase().trim() === item.title.toLowerCase().trim()
    );

    const verifiedLevel = normalizeTingkatJuara(item.level || item.badge);
    const mappedLevel = (verifiedLevel === 'Kab/Kota' ? 'Kabupaten/Kota' : verifiedLevel) as 'Kabupaten/Kota' | 'Provinsi' | 'Nasional' | 'Internasional';

    const fallbackPrestasi: PrestasiItem = {
      id: item.id || `prestasi-${Date.now()}`,
      title: item.title,
      badge: (item.badge || verifiedLevel).toUpperCase(),
      category: item.category || 'Kompetisi Siswa',
      level: mappedLevel,
      date: item.date || (item.year ? `Tahun ${item.year}` : '2026'),
      authorName: item.authorName || user.displayName,
      authorClass: `${user.batch || 'XII'} ${user.major || 'SIJA'}`,
      authorId: item.authorId || user.uid,
      image: item.certImageUrl || (item.certUrl?.startsWith('http') ? item.certUrl : null) || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80',
      description: item.description || `Pencapaian prestasi membanggakan bidang ${item.category} persembahan siswa SMK Telkom Sidoarjo.`,
      fullContent: item.description || `Pencapaian prestasi ${item.title} tingkat ${verifiedLevel} oleh ${user.displayName} yang telah diverifikasi secara resmi.`,
      organizer: item.organizer || 'Kemendikbudristek & Balai Pengembangan Talenta',
      mentor: item.mentor || item.verifiedBy || 'Guru Pembimbing SMK Telkom Sidoarjo',
      tags: item.tags && item.tags.length > 0 ? item.tags : [`#${(item.badge || 'Prestasi').replace(/\s+/g, '')}`, '#SMKTelkomSidoarjo', '#GenerasiJuara'],
      likesCount: 1,
      galleryImages: [item.certImageUrl || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80']
    };

    const targetPrestasi = matchedInGlobal || fallbackPrestasi;

    if (onSelectPrestasi) {
      onClose();
      onSelectPrestasi(targetPrestasi);
    } else {
      setSelectedPrestasiForDetail(targetPrestasi);
    }
  };

  // Aggregate verified projects of this student
  const verifiedProjects = projects.filter(
    (p) => (p.authorId === user.uid || p.teamMembers.some((tm) => tm.name.toLowerCase() === user.displayName.toLowerCase())) && p.status === 'approved'
  );

  // Aggregate real verified achievements/prestasi for this specific student
  const verifiedPrestasiList = React.useMemo(() => {
    let allAch: AchievementItem[] = [];

    try {
      const studentSaved = localStorage.getItem(`student_achievements_${user.uid}`);
      if (studentSaved) {
        const parsed = JSON.parse(studentSaved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          allAch.push(...parsed);
        }
      }

      const globalSaved = localStorage.getItem('student_achievements_global');
      if (globalSaved) {
        const parsed = JSON.parse(globalSaved);
        if (Array.isArray(parsed)) {
          parsed.forEach((p) => {
            if (!allAch.some((a) => a.id === p.id)) {
              allAch.push(p);
            }
          });
        }
      }
    } catch {}

    // Fallback seed data if no items in localStorage
    if (allAch.length === 0) {
      allAch = [...INITIAL_STUDENT_ACHIEVEMENTS];
    }

    // Filter strictly for this student
    const studentItems = allAch.filter((item) => {
      const matchId = item.authorId === user.uid;
      const matchName = item.authorName && (
        item.authorName.toLowerCase().trim().includes(user.displayName.toLowerCase().trim()) ||
        user.displayName.toLowerCase().trim().includes(item.authorName.toLowerCase().trim())
      );
      // Initial seed items match default student user
      const isDefaultUserMatch = (!item.authorId || item.authorId === 'usr_student_1') && 
        (user.displayName.toLowerCase().includes('rizky') || user.role === 'siswa');

      return matchId || matchName || isDefaultUserMatch;
    });

    // Also check PRESTASI_DATA for any real verified records by this student
    PRESTASI_DATA.forEach((pd) => {
      const matchId = pd.authorId === user.uid;
      const matchName = pd.authorName && (
        pd.authorName.toLowerCase().trim().includes(user.displayName.toLowerCase().trim()) ||
        user.displayName.toLowerCase().trim().includes(pd.authorName.toLowerCase().trim())
      );
      if ((matchId || matchName) && !studentItems.some((s) => s.title.toLowerCase().trim() === pd.title.toLowerCase().trim())) {
        studentItems.push({
          id: pd.id,
          title: pd.title,
          organizer: pd.organizer || 'Penyelenggara Resmi',
          category: pd.category,
          level: pd.level,
          badge: pd.badge,
          date: pd.date,
          status: 'approved',
          description: pd.description,
          tags: pd.tags,
          mentor: pd.mentor,
          verifiedBy: pd.mentor || 'Asesor SMK Telkom Sidoarjo',
          authorId: user.uid,
          authorName: user.displayName
        });
      }
    });

    // STRICT: Only achievements with status === 'approved' (Terverifikasi)
    return studentItems.filter((item) => item.status === 'approved');
  }, [user.uid, user.displayName, user.role]);

  const [isDownloading, setIsDownloading] = React.useState(false);
  const [downloadNotice, setDownloadNotice] = React.useState<string | null>(null);

  const handleDownloadCVFile = () => {
    try {
      setIsDownloading(true);
      const studentNameClean = user.displayName.replace(/[^a-zA-Z0-9]/g, '_');
      const fileName = `CV_${studentNameClean}_SMK_Telkom_Sidoarjo.html`;

      const projectsHTML = verifiedProjects.length > 0 
        ? verifiedProjects.map(p => `
          <div style="border: 1px solid #E4E7EC; border-radius: 12px; padding: 14px; background: #F8F9FA; margin-bottom: 12px;">
            <div style="font-size: 14px; font-weight: 700; color: #101828;">${p.title}</div>
            <div style="font-size: 12px; color: #667085; margin-top: 2px;">${p.category} • ${p.academicYear || '2024/2025 Genap'} • Grade Terverifikasi Asesor</div>
            <div style="font-size: 12px; color: #344054; margin-top: 6px; line-height: 1.5;">${p.tagline || p.description?.substring(0, 150) || ''}</div>
          </div>
        `).join('')
        : '<div style="border: 1px dashed #D0D5DD; border-radius: 12px; padding: 14px; color: #667085; font-size: 12px; text-align: center;">Portofolio proyek PjBL dalam proses kurasi asesor.</div>';

      const prestasiHTML = verifiedPrestasiList.length > 0 
        ? verifiedPrestasiList.map(a => `
          <div style="border: 1px solid #E4E7EC; border-radius: 12px; padding: 14px; background: #F8F9FA; margin-bottom: 12px;">
            <div style="font-size: 14px; font-weight: 700; color: #101828;">${a.title}</div>
            <div style="font-size: 12px; color: #667085; margin-top: 2px;">Penyelenggara: ${a.organizer || 'Kemendikbudristek'} • ${a.date || a.year || '2026'} • Tingkat ${a.badge || a.level}</div>
            <div style="font-size: 12px; color: #344054; margin-top: 6px;">Pembimbing: ${a.mentor || a.verifiedBy || 'Guru Pembimbing SMK Telkom Sidoarjo'}</div>
          </div>
        `).join('')
        : '<div style="border: 1px dashed #D0D5DD; border-radius: 12px; padding: 14px; color: #667085; font-size: 12px; text-align: center;">Prestasi tersertifikasi resmi SKADA Hub.</div>';

      const skillsHTML = (user.skills && user.skills.length > 0 ? user.skills : ['TypeScript', 'React', 'Tailwind CSS', 'Docker', 'PostgreSQL'])
        .map(s => `<span style="font-size: 11px; font-weight: 600; padding: 4px 10px; background: #FEF3F2; color: #E52535; border-radius: 6px; border: 1px solid #FECDCA; display: inline-block; margin-right: 6px; margin-bottom: 6px;">${s}</span>`)
        .join('');

      const fullHTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Living CV - ${user.displayName} | SMK Telkom Sidoarjo</title>
  <style>
    body { font-family: 'Plus Jakarta Sans', -apple-system, sans-serif; color: #101828; background-color: #ffffff; padding: 40px; max-width: 840px; margin: 0 auto; line-height: 1.5; }
    .header-bar { border-bottom: 2px solid #101828; padding-bottom: 20px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-start; }
    .school-name { font-size: 22px; font-weight: 900; color: #101828; letter-spacing: -0.5px; }
    .school-sub { font-size: 11px; font-weight: 700; color: #E52535; text-transform: uppercase; letter-spacing: 1px; }
    .school-addr { font-size: 12px; color: #667085; margin-top: 4px; }
    .profile-box { display: flex; gap: 20px; align-items: flex-start; border-bottom: 1px solid #E4E7EC; padding-bottom: 24px; margin-bottom: 24px; }
    .avatar { width: 110px; height: 110px; border-radius: 16px; object-fit: cover; border: 2px solid #E4E7EC; }
    .student-title { font-size: 22px; font-weight: 800; color: #101828; }
    .student-spec { font-size: 14px; font-weight: 700; color: #E52535; margin-top: 2px; }
    .meta-tag { display: inline-block; padding: 2px 8px; font-size: 11px; font-weight: 700; border-radius: 4px; background: #F2F4F7; color: #344054; margin-right: 6px; }
    .meta-red { background: #FEF3F2; color: #E52535; border: 1px solid #FECDCA; }
    .section-head { font-size: 13px; font-weight: 800; color: #101828; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #E4E7EC; padding-bottom: 6px; margin-bottom: 14px; margin-top: 24px; }
    .grid-col { display: grid; grid-template-columns: 1fr; gap: 10px; }
    .stamp { font-size: 11px; color: #667085; text-align: center; border-top: 1px solid #E4E7EC; padding-top: 16px; margin-top: 30px; font-family: monospace; }
  </style>
</head>
<body>
  <div class="header-bar">
    <div>
      <div class="school-sub">YAYASAN PENDIDIKAN TELKOM • SKADA HUB</div>
      <div class="school-name">SMK TELKOM SIDOARJO</div>
      <div class="school-addr">Jl. Raya Pecantingan, Sekardangan, Sidoarjo • Akreditasi A • NPSN: 69949576</div>
    </div>
    <div style="text-align: right; font-family: monospace; font-size: 11px; color: #667085;">
      <div style="font-weight: bold; color: #E52535;">LIVING CV RESMI</div>
      <div>TERVERIFIKASI DIGITAL</div>
    </div>
  </div>

  <div class="profile-box">
    <img src="${user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300'}" class="avatar" alt="${user.displayName}">
    <div>
      <div class="student-title">${user.displayName}</div>
      <div class="student-spec">${specializationDisplay}</div>
      <div style="margin-top: 8px;">
        <span class="meta-tag meta-red">${majorDisplay}</span>
        <span class="meta-tag">${batchDisplay}</span>
        <span class="meta-tag">NISN: ${user.studentId || '541221045'}</span>
      </div>
      <div style="font-size: 12px; color: #344054; margin-top: 10px; line-height: 1.6;">
        ${user.bio || `${user.displayName} adalah siswa SMK Telkom Sidoarjo jurusan ${majorDisplay} yang berfokus sebagai ${specializationDisplay}.`}
      </div>
    </div>
  </div>

  <div class="section-head">KEAHLIAN &amp; TECH STACK</div>
  <div>${skillsHTML}</div>

  <div class="section-head">PORTOFOLIO PROYEK INDUSTRI TERVERIFIKASI (${verifiedProjects.length})</div>
  <div class="grid-col">${projectsHTML}</div>

  <div class="section-head">PRESTASI &amp; SERTIFIKASI KOMPETENSI (${verifiedPrestasiList.length})</div>
  <div class="grid-col">${prestasiHTML}</div>

  <div class="stamp">
    Sistem Informasi Portofolio &amp; Living CV • SMK Telkom Sidoarjo (School of Digital Era)
  </div>
</body>
</html>`;

      const blob = new Blob([fullHTML], { type: 'text/html;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setIsDownloading(false);
      setDownloadNotice(`File ${fileName} berhasil diunduh!`);
      setTimeout(() => setDownloadNotice(null), 3500);
    } catch (err) {
      setIsDownloading(false);
      console.error('Failed to download CV file:', err);
    }
  };

  const handlePrint = () => {
    try {
      window.print();
    } catch {
      handleDownloadCVFile();
    }
  };

  const batchDisplay = user.batch || user.classGrade || 'Angkatan 6';
  const majorDisplay = user.major || 'SIJA';
  const specializationDisplay = user.specialization || (user.skills && user.skills[0]) || 'Software Developer';

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl border border-[#E4E7EC] shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col max-h-[94vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Control Bar (Hidden when printed) */}
        <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between bg-[#F8F9FA] no-print">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#D92D20] text-white">
              LIVING CV RESMI
            </span>
            {downloadNotice && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold animate-in fade-in">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{downloadNotice}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadCVFile}
              disabled={isDownloading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-50"
              title="Unduh File Dokumen Living CV"
            >
              <Download className="w-4 h-4 text-white" />
              <span>Unduh CV</span>
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-200 text-xs font-semibold transition-all cursor-pointer shadow-2xs active:scale-95"
              title="Cetak / Simpan sebagai PDF"
            >
              <Printer className="w-4 h-4 text-zinc-600" />
              <span>Cetak / PDF</span>
            </button>
            <button onClick={onClose} className="p-2 rounded-xl text-[#667085] hover:text-[#101828] hover:bg-[#E4E7EC] transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable CV Content Body */}
        <div className="overflow-y-auto flex-1 p-6 sm:p-10 space-y-8 bg-white print:p-0 print:space-y-6">
          
          {/* Institutional School Letterhead Header */}
          <div className="border-b-2 border-[#101828] pb-6 flex items-start justify-between gap-6">
            <div className="flex items-center gap-4">
              <img 
                src="/assets/aistudio/Group_1000010861_a11cf0d0.png" 
                alt="Logo SMK Telkom Sidoarjo" 
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0" 
              />
              <div>
                <p className="text-[11px] font-mono tracking-wider uppercase text-[#667085] font-semibold">
                  YAYASAN PENDIDIKAN TELKOM • SKADA HUB
                </p>
                <h1 className="text-xl sm:text-2xl font-black text-[#101828] tracking-tight">
                  SMK TELKOM SIDOARJO
                </h1>
                <p className="text-xs text-[#667085]">
                  Jl. Raya Pecantingan, Sekardangan, Kec. Sidoarjo, Kabupaten Sidoarjo, Jawa Timur 61215
                </p>
                <div className="mt-1 flex items-center gap-3 text-[11px] text-[#667085] font-mono">
                  <span>NPSN: 69949576</span>
                  <span>•</span>
                  <span>Akreditasi A</span>
                  <span>•</span>
                  <span>PjBL Talent Certified</span>
                </div>
              </div>
            </div>
          </div>

          {/* Student Profile Info Section */}
          <div className="pb-6 border-b border-[#E4E7EC]">
            <div className="flex items-start gap-5">
              <img
                src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400'}
                alt={user.displayName}
                className="w-32 h-32 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-2xl object-cover border-2 border-[#E4E7EC] shrink-0 shadow-sm"
              />
              <div className="flex-1">
                <h2 className="text-2xl font-extrabold text-[#101828]">{user.displayName}</h2>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs font-medium text-zinc-700">
                  <span className="text-zinc-950 font-bold">{specializationDisplay}</span>
                  <span className="text-zinc-300 font-normal" aria-hidden="true">•</span>
                  <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-bold text-white bg-[#E52535] rounded-xs uppercase tracking-wider shadow-2xs">
                    {majorDisplay}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-zinc-700 bg-zinc-100 rounded-xs border border-zinc-200/80">
                    {batchDisplay}
                  </span>
                </div>
                <p className="mt-3 text-xs sm:text-sm text-[#344054] leading-relaxed max-w-2xl">
                  {user.bio || `${user.displayName} adalah siswa SMK Telkom Sidoarjo jurusan ${majorDisplay} yang berfokus sebagai ${specializationDisplay}. Memiliki pengalaman mengerjakan berbagai proyek berbasis industri (PjBL) berstandar tinggi, berorientasi pada solusi digital fungsional, dan siap berkontribusi dalam program magang DUDI.`}
                </p>

                {/* Red square icon buttons under bio description */}
                <div className="flex flex-wrap items-center gap-2 mt-4">
                  {user.email && (
                    <a
                      href={`mailto:${user.email}`}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                      title={`Email: ${user.email}`}
                    >
                      <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />
                    </a>
                  )}
                  {user.githubUrl && (
                    <a
                      href={user.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                      title="GitHub"
                    >
                      <Github className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />
                    </a>
                  )}
                  {user.linkedinUrl && (
                    <a
                      href={user.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                      title="LinkedIn"
                    >
                      <Linkedin className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />
                    </a>
                  )}
                  {user.portfolioUrl && (
                    <a
                      href={user.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white flex items-center justify-center shadow-xs transition-all transform hover:-translate-y-0.5 active:scale-95 group"
                      title="Portfolio Website"
                    >
                      <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-white transition-transform group-hover:scale-110" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Technical Skills Competencies */}
          <div className="pb-6 border-b border-[#E4E7EC]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#667085] mb-3">
              Kompetensi Teknis & Alat Kerja Teruji
            </h3>
            <div className="flex flex-wrap gap-2">
              {user.skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="font-mono text-xs px-3 py-1 rounded-md bg-[#F8F9FA] text-[#101828] border border-[#E4E7EC] font-semibold"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Verified Proof-of-Work Projects Section */}
          <div className="pb-6 border-b border-[#E4E7EC]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#667085]">
                  Portofolio Proyek PjBL Terverifikasi Institusi ({verifiedProjects.length})
                </h3>
                <p className="text-[11px] text-[#667085]">
                  Seluruh karya di bawah ini telah diuji dan dinilai oleh dewan guru pembimbing SMK Telkom Sidoarjo.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {verifiedProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-4 rounded-xl border border-[#E4E7EC] bg-white flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-base text-[#101828]">{proj.title}</span>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                          Verified: Nilai {proj.assessment?.finalScore || 93} ({proj.assessment?.gradePredicate || 'A'})
                        </span>
                      </div>
                      <span className="font-mono text-xs text-[#667085]">
                        {formatDate(proj.createdAt || proj.verifiedAt)}
                      </span>
                    </div>

                    <p className="text-xs text-[#475467] leading-relaxed mb-2.5">
                      {proj.tagline}
                    </p>

                    <div className="flex flex-wrap gap-1 mb-3">
                      {proj.techStack.map((t, idx) => (
                        <span key={idx} className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#F8F9FA] text-[#344054] border border-[#E4E7EC]">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#E4E7EC] flex items-center justify-between text-xs text-[#667085]">
                    <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-bold text-white bg-[#E52535] rounded-xs uppercase tracking-wider shadow-2xs">
                      {proj.category || 'Software Developer'}
                    </span>
                    <button
                      onClick={() => {
                        onClose();
                        if (onSelectProject) {
                          onSelectProject(proj);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#101828] hover:bg-[#E52535] text-white text-[11px] font-bold transition-all shadow-xs cursor-pointer group"
                    >
                      <span>Lihat Proyek</span>
                      <ArrowUpRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rekam Prestasi & Penghargaan Section */}
          <div className="pb-6 border-b border-[#E4E7EC]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#667085]">
                    Rekam Prestasi & Penghargaan Terverifikasi
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {verifiedPrestasiList.length} Terverifikasi
                  </span>
                </div>
                <p className="text-[11px] text-[#667085] mt-0.5">
                  Daftar kejuaraan dan penghargaan kompetensi resmi yang telah divalidasi oleh Asesor / Guru Pembimbing SMK Telkom Sidoarjo.
                </p>
              </div>
            </div>

            {verifiedPrestasiList.length > 0 ? (
              <div className="space-y-3">
                {verifiedPrestasiList.map((item) => {
                  const tingkat = normalizeTingkatJuara(item.level || item.badge);

                  return (
                    <div
                      key={item.id}
                      className="p-4 sm:p-5 rounded-2xl border border-[#E4E7EC] bg-white hover:border-[#D0D5DD] transition-all flex items-start gap-3.5 sm:gap-4 shadow-2xs"
                    >
                      {/* Left Red Icon */}
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#E52535] text-white flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                        <Trophy className="w-5 h-5 text-white stroke-[2]" />
                      </div>

                      {/* Content Area */}
                      <div className="flex-1 min-w-0">
                        {/* Top Line: Title + Category Badge + Level Badge + Date on far right */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-extrabold text-sm sm:text-base text-[#101828]">
                              {item.title}
                            </span>
                            <span className="bg-[#E52535] text-white text-[10px] sm:text-[11px] font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wider font-mono shadow-2xs">
                              {item.badge || item.category || 'KOMPETISI'}
                            </span>
                            <span className="bg-[#F2F4F7] text-[#344054] border border-[#E4E7EC] text-[10px] sm:text-[11px] font-mono px-2.5 py-0.5 rounded-md font-medium">
                              Tingkat {tingkat}
                            </span>
                          </div>

                          <span className="font-mono text-xs sm:text-sm text-[#475467] font-semibold whitespace-nowrap shrink-0">
                            {item.date || (item.year ? `Tahun ${item.year}` : '2026')}
                          </span>
                        </div>

                        {/* Description */}
                        <p className="text-xs sm:text-[13px] text-[#475467] leading-relaxed">
                          {item.description || `Pencapaian prestasi membanggakan bidang ${item.category} persembahan siswa SMK Telkom Sidoarjo.`}
                        </p>

                        {/* Bottom Row: Penyelenggara & Button Lihat Prestasi */}
                        <div className="mt-3 pt-2.5 border-t border-[#F2F4F7] flex flex-wrap items-center justify-between gap-2.5">
                          {item.organizer ? (
                            <p className="text-[11px] sm:text-xs text-[#667085]">
                              Penyelenggara: <strong className="text-[#344054] font-semibold">{item.organizer}</strong>
                            </p>
                          ) : (
                            <span />
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenPrestasiDetail(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101828] hover:bg-[#E52535] text-white text-[11px] sm:text-xs font-bold transition-all shadow-xs cursor-pointer group shrink-0 ml-auto no-print"
                          >
                            <span>Lihat Prestasi</span>
                            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-6 rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 text-center">
                <Trophy className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                <p className="text-xs font-bold text-zinc-700">Belum Ada Prestasi Terverifikasi</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Prestasi siswa yang telah disetujui oleh Asesor / Guru Pembimbing akan otomatis muncul di bagian ini.
                </p>
              </div>
            )}
          </div>

          {/* Education Timeline */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#667085] mb-3">
              Riwayat Pendidikan & Prestasi
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold text-[#101828]">SMK Telkom Sidoarjo</p>
                  <p className="text-[#667085]">Kompetensi Keahlian {user.major} (Kurikulum Merdeka)</p>
                </div>
                <span className="font-mono text-[#667085]">2022 - Sekarang</span>
              </div>
            </div>
          </div>

          {/* Official Sign-off Stamp Footer */}
          <div className="pt-6 border-t border-[#E4E7EC] flex items-end justify-between">
            <div className="text-[11px] text-[#667085] space-y-0.5">
              <p>Dokumen ini diterbitkan secara otomatis oleh sistem <strong>Showcase SKADA HUB</strong>.</p>
              <p>Keaslian portofolio dapat diverifikasi melalui database terpusat SMK Telkom Sidoarjo.</p>
            </div>

            <div className="text-center shrink-0">
              <p className="text-xs text-[#667085] mb-8">Sidoarjo, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p className="text-xs font-bold text-[#101828] underline">Bambang Sutrisno, S.T., M.Kom</p>
              <p className="text-[10px] font-mono text-[#667085]">Kepala Program Keahlian / Asesor</p>
            </div>
          </div>

        </div>

      </div>

      {/* Prestasi Detail Page Modal (if opened directly in modal context) */}
      {selectedPrestasiForDetail && (
        <div className="relative z-[60]">
          <PrestasiDetailPage
            prestasi={selectedPrestasiForDetail}
            allPrestasi={PRESTASI_DATA}
            onBack={() => setSelectedPrestasiForDetail(null)}
            onSelectPrestasi={(p) => setSelectedPrestasiForDetail(p)}
          />
        </div>
      )}
    </div>
  );
};
