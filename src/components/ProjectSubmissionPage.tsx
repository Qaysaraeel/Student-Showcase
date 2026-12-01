import React, { useState } from 'react';
import { 
  ChevronRight, 
  ArrowLeft, 
  Check, 
  Plus, 
  Trash2, 
  Upload, 
  Layers, 
  Users, 
  Link as LinkIcon,
  Globe,
  Github,
  Figma,
  Image as ImageIcon,
  CheckCircle2,
  Tag,
  ExternalLink,
  Search,
  UserCheck,
  X
} from 'lucide-react';
import { Major, ProjectCategory, TeamMember, UserProfile } from '../types';
import { useAuth } from '../context/AuthContext';
import { useProjects } from '../context/ProjectContext';
import { useStudents } from '../context/useStudents';
import { NavPageTab } from './Navbar';

interface ProjectSubmissionPageProps {
  onBack: () => void;
  onSuccess: () => void;
  onNavigateTab?: (tab: NavPageTab) => void;
  embeddedInWorkspace?: boolean;
}

const CATEGORIES_9_DTP: { value: ProjectCategory; label: string; desc: string }[] = [
  { value: 'Software Developer', label: 'Software Developer', desc: 'Pengembangan Perangkat Lunak & Web/Mobile' },
  { value: 'Internet of Things', label: 'Internet of Things', desc: 'Sistem Tertanam, Sensor & Otomasi Hardware' },
  { value: 'Digital Marketing', label: 'Digital Marketing', desc: 'Pemasaran Digital, SEO, Branding & Analytics' },
  { value: 'Visual Communication Designer', label: 'Visual Communication Designer', desc: 'UI/UX Design, Grafis & Media Kreatif' },
  { value: 'Artificial Intelligence', label: 'Artificial Intelligence', desc: 'Kecerdasan Buatan, Machine Learning & NLP' },
  { value: 'Cloud Engineer', label: 'Cloud Engineer', desc: 'Infrastruktur Awan, DevOps & Virtualisasi' },
  { value: 'Cyber Security', label: 'Cyber Security', desc: 'Keamanan Siber, Pentesting & Audit Jaringan' },
  { value: 'System Administrator', label: 'System Administrator', desc: 'Pengelolaan Server, OS Linux & Service' },
  { value: 'Network Infrastructure', label: 'Network Infrastructure', desc: 'Arsitektur Jaringan, Routing & Switching' },
];

export const ProjectSubmissionPage: React.FC<ProjectSubmissionPageProps> = ({
  onBack,
  onSuccess,
  onNavigateTab,
  embeddedInWorkspace = false
}) => {
  const { activePersona } = useAuth();
  const { addProject } = useProjects();

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showSuccessNotice, setShowSuccessNotice] = useState<boolean>(false);

  // 1. Photo Upload (Up to 5 photos)
  const [photos, setPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80'
  ]);

  // 2. Project Title & Basic Meta
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [major, setMajor] = useState<Major>((activePersona.major as Major) || 'SIJA');
  const [classGrade, setClassGrade] = useState(activePersona.batch || activePersona.classGrade || 'Angkatan 6');
  const [academicYear, setAcademicYear] = useState('2024/2025 Genap');

  // 3. Category 9 DTP
  const [category, setCategory] = useState<ProjectCategory>('Software Developer');

  // 4. Description
  const [description, setDescription] = useState('');

  // 5. Hashtags
  const [hashtagInput, setHashtagInput] = useState('');
  const [hashtags, setHashtags] = useState<string[]>(['#SIJA', '#SMKTelkomSidoarjo', '#PjBL', '#React']);

  // 6. External Links
  const [githubUrl, setGithubUrl] = useState('');
  const [figmaUrl, setFigmaUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [extraLinkUrl, setExtraLinkUrl] = useState('');
  const [extraLinkLabel, setExtraLinkLabel] = useState('');

  // 7. Team Members
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    {
      id: activePersona.uid, // team members are keyed by account uid so profiles can count them
      name: activePersona.displayName,
      studentId: activePersona.studentId || '541221045',
      role: activePersona.major || 'SIJA',
      contribution: activePersona.batch || activePersona.classGrade || 'Angkatan 6',
      avatarUrl: activePersona.avatarUrl
    }
  ]);

  // Student Account Search state
  const [studentSearchQuery, setStudentSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<UserProfile | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Available registered students
  const registeredStudents = useStudents();

  const filteredStudentResults = registeredStudents.filter(s => {
    if (!studentSearchQuery.trim()) return true;
    const q = studentSearchQuery.toLowerCase();
    return (
      s.displayName.toLowerCase().includes(q) ||
      (s.studentId && s.studentId.toLowerCase().includes(q)) ||
      (s.email && s.email.toLowerCase().includes(q)) ||
      (s.major && s.major.toLowerCase().includes(q)) ||
      (s.specialization && s.specialization.toLowerCase().includes(q))
    );
  });

  const handleSelectStudentAccount = (student: UserProfile) => {
    setSelectedStudent(student);
    setIsSearchOpen(false);
  };

  const handleAddSelectedStudent = () => {
    if (!selectedStudent) return;
    if (teamMembers.some(m => m.studentId === selectedStudent.studentId || m.name === selectedStudent.displayName)) {
      alert(`${selectedStudent.displayName} sudah terdaftar dalam tim proyek ini.`);
      return;
    }

    const memberMajor = selectedStudent.major || 'SIJA';
    const memberBatch = selectedStudent.batch || selectedStudent.classGrade || 'Angkatan 6';

    const newMember: TeamMember = {
      id: selectedStudent.uid,
      name: selectedStudent.displayName,
      studentId: selectedStudent.studentId || '541221' + Math.floor(100 + Math.random() * 899),
      role: memberMajor,
      contribution: memberBatch,
      avatarUrl: selectedStudent.avatarUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80`
    };

    setTeamMembers([...teamMembers, newMember]);
    setSelectedStudent(null);
    setStudentSearchQuery('');
  };

  // Photo handlers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = 5 - photos.length;
    if (remainingSlots <= 0) {
      alert('Maksimal unggah 5 foto proyek.');
      return;
    }

    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    filesToProcess.forEach(file => {
      if (!file.type.startsWith('image/')) {
        alert('File harus berupa gambar (JPG, PNG, GIF, WebP, dll).');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotos(prev => {
            if (prev.length >= 5) return prev;
            return [...prev, event.target!.result as string];
          });
        }
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const handleRemovePhoto = (index: number) => {
    if (photos.length <= 1) {
      alert('Minimal sediakan 1 foto utama proyek.');
      return;
    }
    setPhotos(photos.filter((_, i) => i !== index));
  };

  // Hashtag handlers
  const handleAddHashtag = () => {
    let clean = hashtagInput.trim();
    if (!clean) return;
    if (!clean.startsWith('#')) {
      clean = '#' + clean;
    }
    if (!hashtags.includes(clean)) {
      setHashtags([...hashtags, clean]);
      setHashtagInput('');
    }
  };

  const handleRemoveHashtag = (tagToRemove: string) => {
    setHashtags(hashtags.filter(h => h !== tagToRemove));
  };



  const handleRemoveTeamMember = (id: string) => {
    if (teamMembers.length <= 1) {
      alert('Minimal 1 anggota tim pengembang proyek.');
      return;
    }
    setTeamMembers(teamMembers.filter(m => m.id !== id));
  };

  // Submission handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Judul proyek wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    try {
      const mainThumbnail = photos[0] || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80';
      const techTags = hashtags.map(h => h.replace(/^#/, ''));

      await addProject({
        title,
        tagline: tagline || 'Solusi teknologi inovatif karya siswa SMK Telkom Sidoarjo.',
        description: description || 'Dokumentasi komprehensif pengerjaan proyek pembelajaran berbasis proyek (PjBL).',
        major,
        category,
        classGrade,
        academicYear,
        thumbnailUrl: mainThumbnail,
        demoUrl: websiteUrl || extraLinkUrl,
        githubUrl,
        figmaUrl,
        techStack: techTags,
        teamMembers,
        authorId: activePersona.uid,
        authorName: activePersona.displayName,
        authorAvatar: activePersona.avatarUrl,
        authorStudentId: activePersona.studentId,
        // Validator is assigned by routing (MVP P1), not hardcoded here.
        mentorId: '',
        mentorName: ''
      });

      setShowSuccessNotice(true);
      setTimeout(() => {
        onSuccess();
      }, 1200);
    } catch (err) {
      console.error('Error submitting project:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={embeddedInWorkspace ? "w-full font-sans selection:bg-[#E52535] selection:text-white animate-in fade-in duration-200" : "min-h-screen bg-[#F8F9FA] pt-24 pb-16 px-4 sm:px-6 lg:px-8 font-sans selection:bg-[#E52535] selection:text-white"}>
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Top Breadcrumb Section strictly showing: Proyek > Buat Proyek */}
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500">
          <button 
            type="button"
            onClick={onBack} 
            className="hover:text-[#E52535] transition-colors cursor-pointer"
          >
            Proyek
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
          <span className="text-[#E52535] font-bold">Buat Proyek</span>
        </div>

        {/* Header Title Section */}
        <div className="pb-4 border-b border-zinc-200/80">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
              Buat Proyek Baru
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1 max-w-2xl">
              Isi data lengkap proyek Anda secara berurutan di bawah ini untuk dipublikasikan ke Showcase SMK Telkom Sidoarjo.
            </p>
          </div>
        </div>

        {/* Success Alert Banner */}
        {showSuccessNotice && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs sm:text-sm font-bold text-emerald-800 flex items-center gap-3 animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Proyek berhasil disimpan dan dikirim ke antrean verifikasi Guru Pembimbing DTP!</span>
          </div>
        )}

        {/* Single Consolidated Form Container */}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* 1. UPLOAD FOTO */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-800 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#E52535]" />
                <span>Upload Foto Proyek *</span>
                <span className="text-[11px] font-normal text-zinc-400">(Maksimal 5 Foto)</span>
              </label>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                {photos.length}/5 Foto
              </span>
            </div>

            {/* Photo Previews Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {photos.map((url, idx) => (
                <div key={idx} className="relative group rounded-xl overflow-hidden border border-zinc-200 aspect-video sm:aspect-square bg-zinc-100 shadow-2xs">
                  <img src={url} alt={`Foto Proyek ${idx + 1}`} className="w-full h-full object-cover" />
                  {idx === 0 && (
                    <span className="absolute top-1.5 left-1.5 bg-[#E52535] text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow">
                      Sampul
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(idx)}
                    className="absolute top-1.5 right-1.5 bg-black/70 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 cursor-pointer"
                    title="Hapus foto"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {photos.length < 5 && (
                <label className="border-2 border-dashed border-zinc-300 hover:border-[#E52535] rounded-xl p-3 flex flex-col items-center justify-center text-center bg-zinc-50 hover:bg-red-50/30 transition-colors aspect-video sm:aspect-square cursor-pointer group">
                  <Upload className="w-5 h-5 text-zinc-400 group-hover:text-[#E52535] mb-1 transition-colors" />
                  <span className="text-[11px] font-bold text-zinc-700 group-hover:text-[#E52535] transition-colors">Tambah Foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* 2. JUDUL PROYEK */}
          <div>
            <label className="block text-xs font-bold text-zinc-800 mb-1.5">
              Judul Proyek / Produk PjBL *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: E-Kantin Telkom: Cashless & Pre-Order System"
              className="w-full text-xs sm:text-sm px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] focus:ring-1 focus:ring-[#E52535] bg-zinc-50/50 font-medium text-zinc-900 placeholder:text-zinc-400"
            />
          </div>

          {/* 3. KATEGORI DTP */}
          <div>
            <label className="block text-xs font-bold text-zinc-800 mb-1.5">
              Kategori DTP *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProjectCategory)}
              className="w-full text-xs sm:text-sm px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] focus:ring-1 focus:ring-[#E52535] bg-zinc-50/50 font-medium text-zinc-900 cursor-pointer"
            >
              {CATEGORIES_9_DTP.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label} — {cat.desc}
                </option>
              ))}
            </select>
          </div>

          {/* 4. DESKRIPSI */}
          <div>
            <label className="block text-xs font-bold text-zinc-800 mb-1.5">
              Deskripsi Proyek
            </label>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan latar belakang, fitur utama, arsitektur sistem, atau hasil akhir produk..."
              className="w-full text-xs sm:text-sm p-4 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] focus:ring-1 focus:ring-[#E52535] bg-zinc-50/50 font-medium text-zinc-900 leading-relaxed"
            />
          </div>

          {/* 5. TAGAR */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-zinc-800">
              Tagar / Kata Kunci
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={hashtagInput}
                onChange={(e) => setHashtagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddHashtag();
                  }
                }}
                placeholder="Ketik tagar (e.g. #IoT, #React) lalu tekan Enter"
                className="flex-1 text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] bg-zinc-50/50 text-zinc-900"
              />
              <button
                type="button"
                onClick={handleAddHashtag}
                className="px-4 py-2.5 bg-zinc-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0"
              >
                + Tagar
              </button>
            </div>

            <div className="flex flex-wrap gap-2 p-3 bg-zinc-50 rounded-xl border border-zinc-200 min-h-[46px]">
              {hashtags.map(tag => (
                <span
                  key={tag}
                  className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white text-[#E52535] border border-red-200 flex items-center gap-1.5 shadow-2xs"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveHashtag(tag)}
                    className="text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* 6. TAUTAN EKSTERNAL */}
          <div className="space-y-3 pt-2">
            <label className="block text-xs font-bold text-zinc-800">
              Tautan Eksternal (Opsional)
            </label>

            <div className="space-y-3">
              <div>
                <div className="flex items-center gap-1.5 mb-1 text-xs font-bold text-zinc-700">
                  <Github className="w-3.5 h-3.5 text-zinc-800" />
                  <span>GitHub Repository</span>
                </div>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] bg-zinc-50/50 text-zinc-900 font-mono"
                />
              </div>

              <div>
                <div className="flex items-center gap-1.5 mb-1 text-xs font-bold text-zinc-700">
                  <Figma className="w-3.5 h-3.5 text-purple-600" />
                  <span>Figma Prototype</span>
                </div>
                <input
                  type="url"
                  value={figmaUrl}
                  onChange={(e) => setFigmaUrl(e.target.value)}
                  placeholder="https://figma.com/file/..."
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] bg-zinc-50/50 text-zinc-900 font-mono"
                />
              </div>

              <div>
                <div className="flex items-center gap-1.5 mb-1 text-xs font-bold text-zinc-700">
                  <Globe className="w-3.5 h-3.5 text-blue-600" />
                  <span>Website / Live Demo</span>
                </div>
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://proyek-saya.com"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] bg-zinc-50/50 text-zinc-900 font-mono"
                />
              </div>

              <div>
                <div className="flex items-center gap-1.5 mb-1 text-xs font-bold text-zinc-700">
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Tautan Lainnya</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={extraLinkLabel}
                    onChange={(e) => setExtraLinkLabel(e.target.value)}
                    placeholder="Label"
                    className="text-xs px-3 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50/50"
                  />
                  <input
                    type="url"
                    value={extraLinkUrl}
                    onChange={(e) => setExtraLinkUrl(e.target.value)}
                    placeholder="https://..."
                    className="col-span-2 text-xs px-3 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50/50 font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 7. ANGGOTA TIM */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-zinc-800">
                Anggota Tim Pengembang
              </label>
              <span className="text-[11px] font-semibold text-zinc-500">
                {teamMembers.length} Anggota
              </span>
            </div>

            {/* List Current Team Members */}
            <div className="space-y-2">
              {teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-zinc-200 overflow-hidden shrink-0 border border-zinc-300">
                      <img src={member.avatarUrl} alt={member.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-zinc-900 text-xs sm:text-sm">{member.name}</span>
                        <span className="font-mono text-[10px] bg-zinc-200/80 px-2 py-0.5 rounded text-zinc-700 font-bold">
                          NISN: {member.studentId}
                        </span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-red-50 text-[#E52535] border border-red-200">
                          {member.role} ({member.contribution})
                        </span>
                      </div>
                    </div>
                  </div>

                  {teamMembers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTeamMember(member.id)}
                      className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer self-end sm:self-center"
                      title="Hapus Anggota"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Direct Student Account Search Input */}
            {!selectedStudent ? (
              /* Search Field & Live Dropdown */
              <div className="relative space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={studentSearchQuery}
                    onFocus={() => setIsSearchOpen(true)}
                    onChange={(e) => {
                      setStudentSearchQuery(e.target.value);
                      setIsSearchOpen(true);
                    }}
                    placeholder="Cari & tambah anggota tim (e.g. Rizky, Anisa, 541221...)"
                    className="w-full text-xs sm:text-sm pl-9 pr-4 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] bg-zinc-50/50 text-zinc-900 font-medium"
                  />
                </div>

                {/* Search Results Menu */}
                {isSearchOpen && (
                  <div className="border border-zinc-200 rounded-xl bg-white shadow-lg overflow-hidden max-h-56 overflow-y-auto space-y-0.5 p-1 z-20">
                    {filteredStudentResults.length > 0 ? (
                      filteredStudentResults.map((student) => {
                        const isAlreadyInTeam = teamMembers.some(
                          m => m.studentId === student.studentId || m.name === student.displayName
                        );
                        return (
                          <button
                            key={student.uid}
                            type="button"
                            disabled={isAlreadyInTeam}
                            onClick={() => handleSelectStudentAccount(student)}
                            className="w-full p-2.5 rounded-lg text-left hover:bg-zinc-50 flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:opacity-50 disabled:bg-zinc-50/50 disabled:cursor-not-allowed"
                          >
                            <div className="flex items-center gap-2.5">
                              <img
                                src={student.avatarUrl}
                                alt={student.displayName}
                                className="w-8 h-8 rounded-full object-cover border border-zinc-200"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-extrabold text-zinc-900">{student.displayName}</span>
                                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-100 text-zinc-600 font-bold">
                                    NISN: {student.studentId}
                                  </span>
                                </div>
                                <div className="text-[10px] text-zinc-500 font-medium flex items-center gap-2 mt-0.5">
                                  <span>Jurusan: {student.major || 'SIJA'}</span>
                                  <span>•</span>
                                  <span>{student.batch || student.classGrade || 'Angkatan 6'}</span>
                                </div>
                              </div>
                            </div>

                            {isAlreadyInTeam ? (
                              <span className="text-[10px] font-bold text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded">
                                Sudah di Tim
                              </span>
                            ) : (
                              <span className="text-[10px] font-extrabold text-[#E52535] bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg transition-colors">
                                Pilih Siswa
                              </span>
                            )}
                          </button>
                        );
                      })
                    ) : (
                      <div className="p-3 text-center text-xs text-zinc-400 font-medium">
                        Tidak ditemukan akun siswa terdaftar dengan kata kunci tersebut.
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* Selected Student Profile Card */
              <div className="p-3.5 bg-red-50/40 border border-red-200/80 rounded-xl space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={selectedStudent.avatarUrl}
                      alt={selectedStudent.displayName}
                      className="w-10 h-10 rounded-full object-cover border border-red-200 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs sm:text-sm font-extrabold text-zinc-900">{selectedStudent.displayName}</span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded flex items-center gap-1">
                          <UserCheck className="w-3 h-3 text-emerald-600" />
                          <span>Terdaftar</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap mt-1">
                        <span className="text-[10px] font-mono font-bold bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded">
                          NISN: {selectedStudent.studentId}
                        </span>
                        <span className="text-[10px] font-bold text-[#E52535] bg-red-100 px-2 py-0.5 rounded">
                          Jurusan: {selectedStudent.major || 'SIJA'}
                        </span>
                        <span className="text-[10px] font-bold text-zinc-700 bg-zinc-200/80 px-2 py-0.5 rounded">
                          {selectedStudent.batch || selectedStudent.classGrade || 'Angkatan 6'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStudent(null);
                      setIsSearchOpen(true);
                    }}
                    className="text-xs text-zinc-500 hover:text-zinc-800 font-bold underline cursor-pointer shrink-0"
                  >
                    Batal / Cari Lain
                  </button>
                </div>

                <div className="pt-2 border-t border-red-200/60 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-zinc-600">
                    Siswa ini akan ditambahkan sebagai anggota tim proyek.
                  </span>
                  <button
                    type="button"
                    onClick={handleAddSelectedStudent}
                    className="px-4 py-2 text-xs font-extrabold text-white bg-[#E52535] hover:bg-[#cf1d2d] rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambahkan ke Tim</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Form Action Controls Row */}
          <div className="pt-6 border-t border-zinc-200/80 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigateTab ? onNavigateTab('workspace') : onBack()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-zinc-200 bg-white hover:bg-zinc-50 text-xs sm:text-sm font-bold text-zinc-700 transition-all cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Batal</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs sm:text-sm font-extrabold shadow-md transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isSubmitting ? 'Mengirim Data...' : 'Simpan & Ajukan Proyek'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
