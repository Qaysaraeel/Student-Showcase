import React, { useState } from 'react';
import { PageHeader, FormSection, FormActions, PrimaryButton, SecondaryButton, inputClass, textareaClass } from './FormKit';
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
import { Major, Project, ProjectCategory, TeamMember, UserProfile } from '../types';
import { useAuth } from '../context/AuthContext';
import { useProjects } from '../context/ProjectContext';
import { useStudents } from '../context/useStudents';
import { NavPageTab } from './Navbar';

interface ProjectSubmissionPageProps {
  project?: Project; // edit mode when given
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
  project,
  onBack,
  onSuccess,
  onNavigateTab,
  embeddedInWorkspace = false
}) => {
  const { activePersona } = useAuth();
  const { addProject, updateProject } = useProjects();

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showSuccessNotice, setShowSuccessNotice] = useState<boolean>(false);

  // 1. Photo Upload (Up to 5 photos)
  const [photos, setPhotos] = useState<string[]>(project?.thumbnailUrl ? [project.thumbnailUrl, ...(project.galleryUrls || [])].slice(0, 5) : []);

  // 2. Project Title & Basic Meta
  const [title, setTitle] = useState(project?.title || '');
  const [tagline] = useState(project?.tagline || '');
  const [major, setMajor] = useState<Major>((activePersona.major as Major) || 'SIJA');
  const [classGrade, setClassGrade] = useState(activePersona.batch || activePersona.classGrade || 'Angkatan 6');
  const [academicYear, setAcademicYear] = useState('2024/2025 Genap');

  // 3. Category 9 DTP
  const [category, setCategory] = useState<ProjectCategory>(project?.category || 'Software Developer');

  // 4. Description
  const [description, setDescription] = useState(project?.description || '');

  // 5. Hashtags
  const [hashtagInput, setHashtagInput] = useState('');
  const [hashtags, setHashtags] = useState<string[]>(project?.techStack?.map((t) => (t.startsWith('#') ? t : '#' + t)) || []);

  // 6. External Links
  const [githubUrl, setGithubUrl] = useState(project?.githubUrl || '');
  const [figmaUrl, setFigmaUrl] = useState(project?.figmaUrl || '');
  const [websiteUrl, setWebsiteUrl] = useState(project?.demoUrl || '');
  const [extraLinks, setExtraLinks] = useState<{ label: string; url: string }[]>(project?.extraLinks || []);
  const setExtraLink = (i: number, patch: Partial<{ label: string; url: string }>) =>
    setExtraLinks((prev) => prev.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const cleanExtraLinks = () => extraLinks.map((l) => ({ label: l.label.trim(), url: l.url.trim() })).filter((l) => l.url);

  // 7. Team Members
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(project?.teamMembers?.length ? project.teamMembers : [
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
      const mainThumbnail = photos[0] || '';
      const techTags = hashtags.map(h => h.replace(/^#/, ''));

      if (project) {
        await updateProject(project.id, {
          // Any edit goes back to the teacher, so validated content cannot change silently.
          status: 'in_review',
          title,
          description,
          category,
          thumbnailUrl: mainThumbnail,
          galleryUrls: photos.slice(1),
          demoUrl: websiteUrl,
          githubUrl,
          figmaUrl,
          extraLinks: cleanExtraLinks(),
          techStack: techTags,
          teamMembers
        });
      } else await addProject({
        title,
        tagline: tagline || 'Solusi teknologi inovatif karya siswa SMK Telkom Sidoarjo.',
        description: description || 'Dokumentasi komprehensif pengerjaan proyek pembelajaran berbasis proyek (PjBL).',
        major,
        category,
        classGrade,
        academicYear,
        thumbnailUrl: mainThumbnail,
        galleryUrls: photos.slice(1),
        demoUrl: websiteUrl,
        githubUrl,
        figmaUrl,
        extraLinks: cleanExtraLinks(),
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
    <div className={embeddedInWorkspace ? "w-full font-sans selection:bg-brand selection:text-white animate-in fade-in duration-200" : "min-h-screen bg-[#F8F9FA] pt-24 pb-16 px-4 sm:px-6 lg:px-8 font-sans selection:bg-brand selection:text-white"}>
      <div className="max-w-5xl mx-auto">
        
        <PageHeader
          title={project ? 'Edit proyek' : 'Tambah proyek'}
          description={project
            ? 'Perubahan pada karya yang sudah divalidasi akan ditinjau ulang oleh guru.'
            : 'Ajukan karya PjBL Anda. Guru pembimbing memvalidasinya sebelum tampil di profil publik.'}
          backLabel="Proyek Saya"
          onBack={onBack}
        />

        {/* Success Alert Banner */}
        {showSuccessNotice && (
          <div className="mb-4 px-4 py-3 bg-zinc-900 rounded-full text-sm font-medium text-white flex items-center gap-2.5 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
            <span>{project ? 'Perubahan proyek tersimpan dan dikirim ulang ke guru.' : 'Proyek terkirim ke antrean penilaian guru DTP.'}</span>
          </div>
        )}

        {/* Single Consolidated Form Container */}
        <form onSubmit={handleSubmit}>
          
          <FormSection title="Foto proyek" description="Foto pertama menjadi sampul. Maksimal 5 foto.">
          {/* 1. UPLOAD FOTO */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm text-zinc-700 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-brand" />
                <span>Upload Foto Proyek *</span>
                <span className="text-xs font-normal text-zinc-400">(Maksimal 5 Foto)</span>
              </label>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                {photos.length}/5 Foto
              </span>
            </div>

            {/* Photo Previews Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {photos.map((url, idx) => (
                <div key={idx} className="relative group rounded-card overflow-hidden border border-zinc-200 aspect-video sm:aspect-square bg-zinc-100 shadow-2xs">
                  <img src={url} alt={`Foto Proyek ${idx + 1}`} className="w-full h-full object-cover" />
                  {idx === 0 && (
                    <span className="absolute top-1.5 left-1.5 bg-brand text-white text-xs font-medium px-1.5 py-0.5 rounded shadow">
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
                <label className="border-2 border-dashed border-zinc-200 hover:border-zinc-400 rounded-card p-3 flex flex-col items-center justify-center text-center bg-zinc-50 hover:bg-red-50/30 transition-colors aspect-video sm:aspect-square cursor-pointer group">
                  <Upload className="w-5 h-5 text-zinc-400 group-hover:text-brand mb-1 transition-colors" />
                  <span className="text-xs font-medium text-zinc-700 group-hover:text-brand transition-colors">Tambah Foto</span>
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

          </FormSection>

          <FormSection title="Informasi proyek" description="Judul, bidang DTP, dan penjelasan singkat tentang karya Anda.">
          {/* 2. JUDUL PROYEK */}
          <div>
            <label className="block text-sm font-medium text-zinc-800 mb-1.5">
              Judul Proyek / Produk PjBL *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: E-Kantin Telkom: Cashless & Pre-Order System"
              className={`${inputClass}`}
            />
          </div>

          {/* 3. KATEGORI DTP */}
          <div>
            <label className="block text-sm font-medium text-zinc-800 mb-1.5">
              Kategori DTP *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProjectCategory)}
              className={`${inputClass} cursor-pointer`}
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
            <label className="block text-sm font-medium text-zinc-800 mb-1.5">
              Deskripsi Proyek
            </label>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan latar belakang, fitur utama, arsitektur sistem, atau hasil akhir produk..."
              className={`${textareaClass}`}
            />
          </div>

          </FormSection>

          <FormSection title="Kata kunci" description="Bantu orang menemukan karya Anda lewat pencarian.">
          {/* 5. TAGAR */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-800">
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
                className={`${inputClass} flex-1`}
              />
              <button
                type="button"
                onClick={handleAddHashtag}
                className="h-11 px-4 rounded-card border border-zinc-200 bg-white text-sm font-medium text-zinc-800 hover:bg-zinc-50 transition-colors cursor-pointer shrink-0"
              >
                Tambah
              </button>
            </div>

            <div className={`flex flex-wrap gap-2 ${hashtags.length ? '' : 'hidden'}`}>
              {hashtags.map(tag => (
                <span
                  key={tag}
                  className="h-8 pl-3.5 pr-2 text-sm rounded-full bg-zinc-100 text-zinc-800 flex items-center gap-1.5"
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

          </FormSection>

          <FormSection title="Tautan eksternal" description="Repositori, prototipe, demo, atau tautan lain yang menunjukkan hasil karya.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { id: 'ps-gh', label: 'GitHub', icon: Github, value: githubUrl, set: setGithubUrl, ph: 'https://github.com/...' },
                { id: 'ps-figma', label: 'Figma', icon: Figma, value: figmaUrl, set: setFigmaUrl, ph: 'https://figma.com/file/...' },
                { id: 'ps-web', label: 'Website / live demo', icon: Globe, value: websiteUrl, set: setWebsiteUrl, ph: 'https://proyek-saya.com' }
              ].map((l) => (
                <div key={l.id}>
                  <label htmlFor={l.id} className="mb-1.5 flex items-center gap-1.5 text-sm text-zinc-700">
                    <l.icon className="w-4 h-4" aria-hidden="true" />{l.label}
                  </label>
                  <input id={l.id} type="url" value={l.value} onChange={(e) => l.set(e.target.value)} placeholder={l.ph} className={inputClass} />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-sm text-zinc-700">
                <ExternalLink className="w-4 h-4" aria-hidden="true" />Tautan lainnya
              </p>
              {extraLinks.map((l, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={l.label}
                    onChange={(e) => setExtraLink(i, { label: e.target.value })}
                    placeholder="Nama tautan, mis. Video demo"
                    aria-label={`Nama tautan ${i + 1}`}
                    className={`${inputClass} sm:max-w-[14rem]`}
                  />
                  <input
                    type="url"
                    value={l.url}
                    onChange={(e) => setExtraLink(i, { url: e.target.value })}
                    placeholder="https://..."
                    aria-label={`URL tautan ${i + 1}`}
                    className={`${inputClass} flex-1`}
                  />
                  <button
                    type="button"
                    onClick={() => setExtraLinks((prev) => prev.filter((_, j) => j !== i))}
                    className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-zinc-500 hover:bg-zinc-100 hover:text-error cursor-pointer transition-colors"
                    aria-label={`Hapus tautan ${i + 1}`}
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setExtraLinks((prev) => [...prev, { label: '', url: '' }])}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-zinc-100 hover:bg-zinc-200 text-sm font-medium text-zinc-900 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />Tambah tautan
              </button>
            </div>
          </FormSection>

          <FormSection title="Anggota tim" description="Tambahkan siswa lain yang ikut mengerjakan proyek ini.">
          {/* 7. ANGGOTA TIM */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-zinc-800">
                Anggota Tim Pengembang
              </label>
              <span className="text-xs font-medium text-zinc-500">
                {teamMembers.length} Anggota
              </span>
            </div>

            {/* List Current Team Members */}
            <div className="space-y-2">
              {teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="p-3 bg-zinc-50 rounded-card border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-zinc-200 overflow-hidden shrink-0 border border-zinc-200">
                      <img src={member.avatarUrl} alt={member.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-zinc-900 text-xs sm:text-sm">{member.name}</span>
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-white text-zinc-700 border border-zinc-200">
                          {member.role} ({member.contribution})
                        </span>
                      </div>
                    </div>
                  </div>

                  {teamMembers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTeamMember(member.id)}
                      className="p-1.5 text-zinc-400 hover:text-error hover:bg-error-subtle rounded-full transition-colors cursor-pointer self-end sm:self-center"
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
                    placeholder="Cari nama siswa untuk ditambahkan"
                    className={`${inputClass} pl-9`}
                  />
                </div>

                {/* Search Results Menu */}
                {isSearchOpen && (
                  <div className="border border-zinc-200 rounded-card bg-white shadow-lg overflow-hidden max-h-56 overflow-y-auto space-y-0.5 p-1 z-20">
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
                            className="w-full p-2.5 rounded-control text-left hover:bg-zinc-50 flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:opacity-50 disabled:bg-zinc-50/50 disabled:cursor-not-allowed"
                          >
                            <div className="flex items-center gap-2.5">
                              <img
                                src={student.avatarUrl}
                                alt={student.displayName}
                                className="w-8 h-8 rounded-full object-cover border border-zinc-200"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-medium text-zinc-900">{student.displayName}</span>
                                </div>
                                <div className="text-xs text-zinc-500 font-medium flex items-center gap-2 mt-0.5">
                                  <span>Jurusan: {student.major || 'SIJA'}</span>
                                  <span>•</span>
                                  <span>{student.batch || student.classGrade || 'Angkatan 6'}</span>
                                </div>
                              </div>
                            </div>

                            {isAlreadyInTeam ? (
                              <span className="text-xs font-medium text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded">
                                Sudah di Tim
                              </span>
                            ) : (
                              <span className="text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-700 px-3 py-1 rounded-full transition-colors">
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
              <div className="p-3.5 bg-zinc-100 rounded-card space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={selectedStudent.avatarUrl}
                      alt={selectedStudent.displayName}
                      className="w-10 h-10 rounded-full object-cover border border-red-200 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs sm:text-sm font-medium text-zinc-900">{selectedStudent.displayName}</span>
                        <span className="text-xs font-medium text-success-text bg-success-subtle px-2 py-0.5 rounded-full flex items-center gap-1">
                          <UserCheck className="w-3 h-3 text-success" />
                          <span>Terdaftar</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap mt-1">
                        <span className="text-xs font-medium text-brand bg-red-100 px-2 py-0.5 rounded">
                          Jurusan: {selectedStudent.major || 'SIJA'}
                        </span>
                        <span className="text-xs font-medium text-zinc-700 bg-zinc-200/80 px-2 py-0.5 rounded">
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
                    className="text-xs text-zinc-500 hover:text-zinc-800 font-medium underline cursor-pointer shrink-0"
                  >
                    Batal / Cari Lain
                  </button>
                </div>

                <div className="pt-2 border-t border-red-200/60 flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-600">
                    Siswa ini akan ditambahkan sebagai anggota tim proyek.
                  </span>
                  <button
                    type="button"
                    onClick={handleAddSelectedStudent}
                    className="px-4 py-2 text-xs font-medium text-white bg-brand hover:bg-brand-hover rounded-card transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambahkan ke Tim</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          </FormSection>

          <FormActions>
            <SecondaryButton type="button" onClick={() => (onNavigateTab && !project ? onNavigateTab('workspace') : onBack())}>Batal</SecondaryButton>
            <PrimaryButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Menyimpan...' : project ? 'Simpan & kirim ulang' : 'Simpan & ajukan proyek'}
            </PrimaryButton>
          </FormActions>
        </form>

      </div>
    </div>
  );
};
