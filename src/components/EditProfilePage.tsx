import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  User, 
  Camera, 
  Upload,
  Image as ImageIcon, 
  FileText, 
  Sparkles, 
  Mail, 
  Github, 
  Linkedin, 
  Globe, 
  Instagram, 
  Save, 
  CheckCircle2, 
  X, 
  Plus, 
  Info, 
  LogOut,
  Trash2,
  Link as LinkIcon,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

export interface ProfileData {
  displayName: string;
  specialization: string;
  major: string;
  batch: string;
  studentId: string;
  bio: string;
  skills: string[];
  avatarUrl: string;
  bannerUrl: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  instagramUrl: string;
}

interface EditProfilePageProps {
  initialData: ProfileData;
  onBack: () => void;
  onSave: (updatedData: ProfileData) => void;
  showSidebar?: boolean;
  onNavigateHome?: () => void;
}

export const EditProfilePage: React.FC<EditProfilePageProps> = ({
  initialData,
  onBack,
  onSave,
  showSidebar = true,
  onNavigateHome
}) => {
  // Form States
  const [bannerUrl, setBannerUrl] = useState(initialData.bannerUrl || '');
  const [avatarUrl, setAvatarUrl] = useState(initialData.avatarUrl || '');
  const [displayName, setDisplayName] = useState(initialData.displayName || '');
  const [specialization, setSpecialization] = useState(initialData.specialization || '');
  const [major, setMajor] = useState(initialData.major || 'SIJA');
  const [batch, setBatch] = useState(initialData.batch || 'Angkatan 6');
  const [studentId, setStudentId] = useState(initialData.studentId || '');
  const [bio, setBio] = useState(initialData.bio || '');
  const [skills, setSkills] = useState<string[]>(
    initialData.skills && initialData.skills.length > 0
      ? initialData.skills
      : ['TypeScript', 'React', 'Tailwind CSS', 'Docker', 'PostgreSQL']
  );
  const [newSkillInput, setNewSkillInput] = useState('');
  const [email, setEmail] = useState(initialData.email || '');
  const [githubUrl, setGithubUrl] = useState(initialData.githubUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState(initialData.linkedinUrl || '');
  const [portfolioUrl, setPortfolioUrl] = useState(initialData.portfolioUrl || '');
  const [instagramUrl, setInstagramUrl] = useState(initialData.instagramUrl || '');

  // Upload URL toggle visibility
  const [showBannerUrlInput, setShowBannerUrlInput] = useState(false);
  const [showAvatarUrlInput, setShowAvatarUrlInput] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [isSavedFeedback, setIsSavedFeedback] = useState(false);

  // File input refs
  const bannerFileInputRef = useRef<HTMLInputElement>(null);
  const avatarFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  // Handle banner file upload
  const handleBannerFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setUploadNotice('Ukuran file banner maksimal 5MB');
        setTimeout(() => setUploadNotice(null), 3000);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setBannerUrl(reader.result);
          setUploadNotice('Gambar banner berhasil dimuat!');
          setTimeout(() => setUploadNotice(null), 2500);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle avatar file upload
  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setUploadNotice('Ukuran file foto profil maksimal 5MB');
        setTimeout(() => setUploadNotice(null), 3000);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setAvatarUrl(reader.result);
          setUploadNotice('Foto profil berhasil dimuat!');
          setTimeout(() => setUploadNotice(null), 2500);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSkill = () => {
    const trimmed = newSkillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills(prev => [...prev, trimmed]);
      setNewSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(prev => prev.filter(s => s !== skillToRemove));
  };

  const handleKeyDownSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleQuickAddSkill = (skill: string) => {
    if (!skills.includes(skill)) {
      setSkills(prev => [...prev, skill]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalData: ProfileData = {
      displayName: displayName.trim() || initialData.displayName,
      specialization: specialization.trim() || 'Software Developer',
      major: major.trim() || 'SIJA',
      batch: batch.trim() || 'Angkatan 6',
      studentId: studentId.trim() || '541221045',
      bio: bio.trim(),
      skills: skills.length > 0 ? skills : ['TypeScript', 'React', 'Tailwind CSS'],
      avatarUrl: avatarUrl.trim(),
      bannerUrl: bannerUrl.trim(),
      email: email.trim(),
      githubUrl: githubUrl.trim(),
      linkedinUrl: linkedinUrl.trim(),
      portfolioUrl: portfolioUrl.trim(),
      instagramUrl: instagramUrl.trim(),
    };

    onSave(finalData);
    setIsSavedFeedback(true);
    setTimeout(() => {
      setIsSavedFeedback(false);
      onBack();
    }, 500);
  };

  const presetAvatars = [
    { label: 'Siswa 1', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300' },
    { label: 'Siswa 2', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300' },
    { label: 'Siswa 3', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300' },
    { label: 'Siswa 4', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300' },
  ];

  const popularSuggestedSkills = [
    'React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Node.js', 
    'Docker', 'PostgreSQL', 'Figma', 'Python', 'Flutter', 
    'MikroTik', 'Cisco Packet Tracer', 'Laravel', 'REST API'
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#101828] font-sans flex flex-col selection:bg-[#E52535] selection:text-white relative">
      
      {/* =========================================================================
          [PERMANENT FLOATING VERTICAL ICON DOCK SIDEBAR (Preserved on Edit Profile)]
         ========================================================================= */}
      {showSidebar && (
        <aside className="fixed left-5 top-5 bottom-5 w-[72px] bg-[#D92D20] border border-[#B91C1C] rounded-[20px] flex flex-col items-center justify-between py-5 z-40 hidden lg:flex shadow-md">
          {/* Top Logo */}
          <div className="flex flex-col items-center gap-1 group relative">
            <button
              type="button"
              onClick={onBack}
              className="w-10 h-10 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
              title="Kembali ke Profil"
            >
              <img
                src="/assets/aistudio/image_1__Traced__e4108878.png"
                alt="Logo Telkom Schools"
                className="w-full h-full object-contain"
              />
            </button>
            <div className="absolute left-[78px] top-2 hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
              SMK Telkom Sidoarjo
            </div>
          </div>

          {/* Navigation Icons */}
          <nav className="flex flex-col items-center gap-3">
            <div className="relative group flex items-center">
              <button
                type="button"
                onClick={onBack}
                className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center transition-all cursor-pointer bg-white shadow-md text-[#D92D20] scale-105"
                title="Kembali ke Halaman Profil"
              >
                <ArrowLeft className="w-5 h-5 stroke-[2] text-[#D92D20]" />
              </button>
              <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                Kembali ke Profil
              </div>
            </div>

            <div className="relative group flex items-center">
              <button
                type="button"
                onClick={() => {
                  if (onNavigateHome) onNavigateHome();
                  else onBack();
                }}
                className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer border border-transparent"
                title="Kembali ke Beranda"
              >
                <Globe className="w-5 h-5 stroke-[2]" />
              </button>
              <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                Kembali ke Beranda
              </div>
            </div>
          </nav>

          {/* Bottom Logout */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative group flex items-center">
              <button
                type="button"
                onClick={onBack}
                className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center text-white/90 hover:text-white hover:bg-white/20 transition-all cursor-pointer"
                title="Batalkan & Kembali"
              >
                <LogOut className="w-5 h-5 stroke-[2]" />
              </button>
              <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-[#101828] border border-[#E4E7EC] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                Batalkan & Kembali
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* =========================================================================
          [MAIN FORM BIASA - TANPA CONTAINER, URUTAN SESUAI PERMINTAAN]
         ========================================================================= */}
      <main className={`max-w-3xl mx-auto px-4 sm:px-8 py-6 sm:py-8 w-full flex-1 ${showSidebar ? 'lg:pl-[112px]' : ''}`}>
        
        {/* Top Breadcrumb Row */}
        <div className="pb-6 border-b border-zinc-200">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm sm:text-base">
            <button
              type="button"
              onClick={() => {
                if (onNavigateHome) onNavigateHome();
                else onBack();
              }}
              className="font-medium text-zinc-500 hover:text-[#E52535] transition-colors cursor-pointer"
            >
              Beranda
            </button>
            <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
            <span className="font-extrabold text-zinc-900">
              Sunting profil
            </span>
          </nav>
        </div>

        {uploadNotice && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{uploadNotice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-7 pb-20">
          
          {/* Banner */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-extrabold text-zinc-900">
                Banner Profil
              </label>
              <button
                type="button"
                onClick={() => setShowBannerUrlInput(!showBannerUrlInput)}
                className="text-xs text-[#E52535] hover:underline font-semibold cursor-pointer"
              >
                {showBannerUrlInput ? 'Sembunyikan URL' : 'Atau Masukkan URL'}
              </button>
            </div>

            {/* Banner Preview & Upload Area */}
            <div className="relative w-full h-44 sm:h-56 rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-300 group">
              {bannerUrl ? (
                <img
                  src={bannerUrl}
                  alt="Banner Profil"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-100 text-zinc-400 gap-2">
                  <ImageIcon className="w-8 h-8 text-zinc-300" />
                  <span className="text-xs font-medium text-zinc-500">Belum ada gambar banner</span>
                </div>
              )}

              {/* Upload Overlay Action Button */}
              <div className="absolute inset-0 bg-black/40 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => bannerFileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white text-zinc-900 rounded-xl text-xs font-bold shadow-md hover:bg-zinc-50 cursor-pointer transition-all active:scale-95"
                >
                  <Upload className="w-4 h-4 text-[#E52535]" />
                  <span>Upload Gambar Banner</span>
                </button>
                {bannerUrl && (
                  <button
                    type="button"
                    onClick={() => setBannerUrl('')}
                    className="p-2 bg-white text-red-600 rounded-xl hover:bg-red-50 shadow-md cursor-pointer transition-all"
                    title="Hapus Banner"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Hidden Banner File Input */}
            <input
              ref={bannerFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleBannerFileChange}
              className="hidden"
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => bannerFileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-xl text-xs font-bold cursor-pointer transition-colors border border-zinc-200"
              >
                <Upload className="w-3.5 h-3.5 text-[#E52535]" />
                <span>Pilih File Banner dari Perangkat (Maks 5MB)</span>
              </button>
            </div>

            {/* Optional URL Input */}
            {showBannerUrlInput && (
              <input
                type="url"
                value={bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-xs text-zinc-900 focus:outline-none focus:border-[#E52535]"
              />
            )}
          </div>

          <div className="border-t border-zinc-200" />

          {/* Foto Profil */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-extrabold text-zinc-900">
                Foto Profil
              </label>
              <button
                type="button"
                onClick={() => setShowAvatarUrlInput(!showAvatarUrlInput)}
                className="text-xs text-[#E52535] hover:underline font-semibold cursor-pointer"
              >
                {showAvatarUrlInput ? 'Sembunyikan URL' : 'Atau Masukkan URL'}
              </button>
            </div>

            {/* Avatar Preview & Upload Action */}
            <div className="flex items-center gap-4">
              <div className="relative w-24 h-24 rounded-full overflow-hidden bg-zinc-200 border-2 border-zinc-300 shrink-0 group">
                <img
                  src={avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300'}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => avatarFileInputRef.current?.click()}
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer"
                  title="Ganti Foto Profil"
                >
                  <Camera className="w-6 h-6 text-white" />
                </button>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => avatarFileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#E52535] hover:bg-[#cf1d2d] text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-2xs"
                >
                  <Upload className="w-3.5 h-3.5 text-white" />
                  <span>Upload Foto Profil Baru</span>
                </button>
                <p className="text-[11px] text-zinc-500">
                  Format JPG, PNG atau WebP (Rasio 1:1, Maks 5MB).
                </p>
              </div>
            </div>

            {/* Hidden Avatar File Input */}
            <input
              ref={avatarFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarFileChange}
              className="hidden"
            />

            {/* Preset Avatars */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] text-zinc-400 font-semibold">Preset Cepat:</span>
              {presetAvatars.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAvatarUrl(p.url)}
                  className={`text-xs px-2.5 py-1 rounded-lg border font-medium cursor-pointer transition-all ${
                    avatarUrl === p.url
                      ? 'border-[#E52535] bg-[#FEF3F2] text-[#E52535] font-bold'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Optional Avatar URL Input */}
            {showAvatarUrlInput && (
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-xs text-zinc-900 focus:outline-none focus:border-[#E52535]"
              />
            )}
          </div>

          <div className="border-t border-zinc-200" />

          {/* Nama Lengkap & Spesialisasi DTP */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-extrabold text-zinc-900 mb-1.5">
                Nama Lengkap Siswa <span className="text-[#E52535]">*</span>
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Contoh: Muhammad Rizky Pratama"
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535] font-medium"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-zinc-700">
                  Peminatan / Peran DTP (Digital Talent Program) <span className="text-[#E52535]">*</span>
                </label>
                <span className="text-[11px] font-semibold text-[#E52535] bg-[#FEF3F2] px-2 py-0.5 rounded-md">
                  Pilihan 9 DTP
                </span>
              </div>
              <div className="relative">
                <select
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535] font-medium cursor-pointer appearance-none pr-10"
                >
                  <option value="Software Developer">Software Developer (Web, Mobile, Backend & Full Stack)</option>
                  <option value="Internet of Things">Internet of Things (IoT, Embedded System & Robotika)</option>
                  <option value="Digital Marketing">Digital Marketing (Growth, SEO & Ads Strategy)</option>
                  <option value="Visual Communication Designer">Visual Communication Designer (UI/UX, 3D & Creative)</option>
                  <option value="Artificial Intelligence">Artificial Intelligence (Machine Learning & Data Science)</option>
                  <option value="Cloud Engineer">Cloud Engineer (DevOps, Kubernetes & Cloud Architecture)</option>
                  <option value="Cyber Security">Cyber Security (Penetration Testing & Network Defense)</option>
                  <option value="System Administrator">System Administrator (Server & System Operations)</option>
                  <option value="Network Infrastructure">Network Infrastructure (Routing, Switching & Telco)</option>
                  {specialization && ![
                    'Software Developer',
                    'Internet of Things',
                    'Digital Marketing',
                    'Visual Communication Designer',
                    'Artificial Intelligence',
                    'Cloud Engineer',
                    'Cyber Security',
                    'System Administrator',
                    'Network Infrastructure'
                  ].includes(specialization) && (
                    <option value={specialization}>{specialization} (Kustom)</option>
                  )}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-zinc-500">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
              <p className="mt-1 text-[11px] text-zinc-500">
                Pilih salah satu dari 9 bidang Digital Talent Program (DTP) SMK Telkom Sidoarjo.
              </p>
            </div>
          </div>

          <div className="border-t border-zinc-200" />

          {/* Jurusan */}
          <div>
            <label className="block text-sm font-extrabold text-zinc-900 mb-1.5">
              Jurusan (Kompetensi Keahlian) <span className="text-[#E52535]">*</span>
            </label>
            <select
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535] font-medium cursor-pointer"
            >
              <option value="SIJA">SIJA (Sistem Informatika, Jaringan, dan Aplikasi)</option>
              <option value="TJAT">TJAT (Teknik Jaringan Akses Telekomunikasi)</option>
            </select>
          </div>

          <div className="border-t border-zinc-200" />

          {/* Angkatan & Kelas */}
          <div>
            <label className="block text-sm font-extrabold text-zinc-900 mb-1.5">
              Angkatan &amp; Kelas <span className="text-[#E52535]">*</span>
            </label>
            <input
              type="text"
              required
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
              placeholder="Contoh: Angkatan 6 / XII SIJA 1"
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535] font-medium"
            />
          </div>

          <div className="border-t border-zinc-200" />

          {/* NISN */}
          <div>
            <label className="block text-sm font-extrabold text-zinc-900 mb-1.5">
              NISN (Nomor Induk Siswa Nasional / ID Siswa)
            </label>
            <input
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="Contoh: 541221045"
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535] font-mono"
            />
          </div>

          <div className="border-t border-zinc-200" />

          {/* Deskripsi */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-extrabold text-zinc-900">
                Deskripsi / Bio Ringkas Siswa
              </label>
              <span className="text-xs text-zinc-400 font-medium">
                {bio.length} karakter
              </span>
            </div>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tuliskan deskripsi diri, minat, pengalaman proyek industri (PjBL), atau keahlian yang sedang Anda tekuni..."
              className="w-full px-4 py-3 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535] leading-relaxed font-medium"
            />
          </div>

          <div className="border-t border-zinc-200" />

          {/* Keahlian & Tech Stack */}
          <div className="space-y-3">
            <label className="block text-sm font-extrabold text-zinc-900">
              Keahlian &amp; Tech Stack
            </label>
            
            {/* Input Tambah Keahlian */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={handleKeyDownSkill}
                placeholder="Ketik keahlian (contoh: TypeScript, Docker) lalu tekan Enter"
                className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#E52535]/20 focus:border-[#E52535] font-medium"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs font-bold rounded-xl cursor-pointer transition-colors shadow-2xs"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah</span>
              </button>
            </div>

            {/* List Skill Pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              {skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-100 border border-zinc-300 text-zinc-800 rounded-lg text-xs font-semibold shadow-2xs"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-zinc-300 text-zinc-500 hover:text-zinc-800 cursor-pointer"
                    title={`Hapus ${skill}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            {/* Saran Keahlian */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] text-zinc-400 font-semibold">Saran:</span>
              {popularSuggestedSkills.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickAddSkill(s)}
                  disabled={skills.includes(s)}
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border transition-all cursor-pointer ${
                    skills.includes(s)
                      ? 'bg-zinc-100 text-zinc-400 border-zinc-200 cursor-default opacity-50'
                      : 'bg-white hover:bg-[#FEF3F2] text-zinc-600 hover:text-[#E52535] border-zinc-200 hover:border-[#FECDCA]'
                  }`}
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-zinc-200" />

          {/* Link External & Kontak Sosial Media */}
          <div className="space-y-4">
            <label className="block text-sm font-extrabold text-zinc-900">
              Link External &amp; Kontak Sosial Media
            </label>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#E52535]" />
                <span>Alamat Email</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@smktelkom-sda.sch.id"
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#E52535] font-medium"
              />
            </div>

            {/* GitHub */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1 flex items-center gap-1.5">
                <Github className="w-3.5 h-3.5 text-zinc-800" />
                <span>Tautan Profil GitHub</span>
              </label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username"
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#E52535] font-medium"
              />
            </div>

            {/* LinkedIn */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1 flex items-center gap-1.5">
                <Linkedin className="w-3.5 h-3.5 text-blue-600" />
                <span>Tautan Profil LinkedIn</span>
              </label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#E52535] font-medium"
              />
            </div>

            {/* Website Portfolio */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                <span>Website Portofolio Mandiri</span>
              </label>
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://portofolio-kamu.dev"
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#E52535] font-medium"
              />
            </div>

            {/* Instagram */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1 flex items-center gap-1.5">
                <Instagram className="w-3.5 h-3.5 text-pink-600" />
                <span>Akun Instagram Siswa</span>
              </label>
              <input
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://instagram.com/username"
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#E52535] font-medium"
              />
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="pt-6 border-t border-zinc-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2.5 rounded-xl border border-zinc-300 bg-white text-xs sm:text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer active:scale-95"
            >
              <Save className="w-4 h-4 text-white" />
              <span>Simpan Perubahan</span>
            </button>
          </div>

        </form>

      </main>

      {/* TOAST FEEDBACK SUCCESS */}
      {isSavedFeedback && (
        <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-200">
          <CheckCircle2 className="w-5 h-5 text-white" />
          <span className="text-xs sm:text-sm font-bold">Profil Berhasil Diperbarui!</span>
        </div>
      )}

    </div>
  );
};
