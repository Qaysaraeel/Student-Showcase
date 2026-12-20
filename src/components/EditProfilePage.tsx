import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import type { UserProfile } from '../types';
import { useProjects } from '../context/ProjectContext';
import { DockNav } from './DockNav';
import { Field, FormSection, FormActions, PrimaryButton, SecondaryButton, inputClass, textareaClass } from './FormKit';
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

// Fields the owner may write to users/{uid}; major, batch, specialization and email are admin-managed (firestore.rules).
export const profileFields = (d: ProfileData) => ({
  displayName: d.displayName,
  bio: d.bio,
  skills: d.skills,
  avatarUrl: d.avatarUrl,
  bannerUrl: d.bannerUrl,
  githubUrl: d.githubUrl,
  linkedinUrl: d.linkedinUrl,
  portfolioUrl: d.portfolioUrl,
  instagramUrl: d.instagramUrl
});

// Form state from the stored profile; empty strings where nothing is set.
export const toProfileData = (u: UserProfile): ProfileData => ({
  displayName: u.displayName,
  specialization: u.specialization || '',
  major: u.major || '',
  batch: u.batch || '',
  studentId: u.studentId || '',
  bio: u.bio || '',
  skills: u.skills || [],
  avatarUrl: u.avatarUrl || '',
  bannerUrl: u.bannerUrl || '',
  email: u.email || '',
  githubUrl: u.githubUrl || '',
  linkedinUrl: u.linkedinUrl || '',
  portfolioUrl: u.portfolioUrl || '',
  instagramUrl: u.instagramUrl || ''
});

interface EditProfilePageProps {
  initialData: ProfileData;
  onBack: () => void;
  onSave: (updatedData: ProfileData) => Promise<void>;
  showSidebar?: boolean;
  onNavigateHome?: () => void;
}

// Images live inline in the user doc (Firestore caps a doc at 1MB), so downscale to JPEG first.
// shortcut: no Firebase Storage in this project; move images there if docs approach the cap.
const shrinkImage = (file: File, maxW: number) =>
  new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });

const btnGrey = 'inline-flex items-center gap-2 h-10 px-4 rounded-full bg-zinc-100 hover:bg-zinc-200 text-sm font-medium text-zinc-900 transition-colors cursor-pointer';
const btnLink = 'h-10 px-3 rounded-full text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer';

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
    initialData.skills || []
  );
  const [newSkillInput, setNewSkillInput] = useState('');
  const [email, setEmail] = useState(initialData.email || '');
  const [githubUrl, setGithubUrl] = useState(initialData.githubUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState(initialData.linkedinUrl || '');
  const [portfolioUrl, setPortfolioUrl] = useState(initialData.portfolioUrl || '');
  const [instagramUrl, setInstagramUrl] = useState(initialData.instagramUrl || '');

  // Profile completeness: what makes a profile (and its CV) credible to DUDI.
  const { activePersona } = useAuth();
  const { projects } = useProjects();
  const uid = activePersona?.uid;
  const checklist = [
    { label: 'Foto profil', done: !!avatarUrl },
    { label: 'Bio minimal 40 karakter', done: bio.trim().length >= 40 },
    { label: 'Minimal 3 keahlian', done: skills.length >= 3 },
    { label: 'Minimal 1 tautan', done: !!(githubUrl || linkedinUrl || portfolioUrl) },
    { label: '1 karya terverifikasi', done: projects.some((p) => p.status === 'approved' && (p.authorId === uid || p.teamMembers?.some((m) => m.id === uid))) }
  ];
  const doneCount = checklist.filter((c) => c.done).length;

  // Upload URL toggle visibility
  const [showBannerUrlInput, setShowBannerUrlInput] = useState(false);
  const [showAvatarUrlInput, setShowAvatarUrlInput] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [isSavedFeedback, setIsSavedFeedback] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'error'>('idle');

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
      shrinkImage(file, 1600).then((url) => {
        setBannerUrl(url);
        setUploadNotice('Gambar banner berhasil dimuat!');
        setTimeout(() => setUploadNotice(null), 2500);
      }).catch(() => setUploadNotice('Gambar tidak bisa dibaca. Coba file lain.'));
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
      shrinkImage(file, 480).then((url) => {
        setAvatarUrl(url);
        setUploadNotice('Foto profil berhasil dimuat!');
        setTimeout(() => setUploadNotice(null), 2500);
      }).catch(() => setUploadNotice('Gambar tidak bisa dibaca. Coba file lain.'));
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


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalData: ProfileData = {
      displayName: displayName.trim() || initialData.displayName,
      specialization: specialization.trim() || 'Software Developer',
      major: major.trim() || 'SIJA',
      batch: batch.trim() || 'Angkatan 6',
      studentId: studentId.trim(),
      bio: bio.trim(),
      skills,
      avatarUrl: avatarUrl.trim(),
      bannerUrl: bannerUrl.trim(),
      email: email.trim(),
      githubUrl: githubUrl.trim(),
      linkedinUrl: linkedinUrl.trim(),
      portfolioUrl: portfolioUrl.trim(),
      instagramUrl: instagramUrl.trim(),
    };

    setSaveState('saving');
    try {
      await onSave(finalData);
      setIsSavedFeedback(true);
      setTimeout(() => {
        setIsSavedFeedback(false);
        onBack();
      }, 500);
    } catch (err) {
      console.error('Gagal menyimpan profil:', err);
      setSaveState('error');
    }
  };



  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 font-sans flex flex-col selection:bg-brand selection:text-white relative">
      
      {/* =========================================================================
          [PERMANENT FLOATING VERTICAL ICON DOCK SIDEBAR (Preserved on Edit Profile)]
         ========================================================================= */}
      {showSidebar && (
        <DockNav
          onLogo={onBack}
          items={[{ id: 'profile', label: 'Profil Saya', icon: User, active: true, onClick: onBack }]}
        />
      )}

      {/* =========================================================================
          [MAIN FORM BIASA - TANPA CONTAINER, URUTAN SESUAI PERMINTAAN]
         ========================================================================= */}
      <main className={`max-w-5xl mx-auto w-full flex-1 ${showSidebar ? 'px-4 sm:px-8 lg:px-10 pt-8 sm:pt-10 pb-24 lg:pb-0 lg:pl-[112px]' : ''}`}>
        
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-zinc-500">
          <button type="button" onClick={onBack} className="hover:text-zinc-900 transition-colors cursor-pointer">Profil Saya</button>
          <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
          <span className="text-zinc-900">Sunting profil</span>
        </nav>
        <h1 className="mt-2 text-[28px] lg:text-[34px] font-medium text-zinc-900 tracking-tight leading-tight">Sunting profil</h1>
        <p className="text-sm text-zinc-600">Profil ini tampil di halaman publik Anda dan dipakai di CV.</p>

        <section className="mt-6 p-5 bg-white rounded-panel" aria-label="Kelengkapan profil">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-base font-medium text-zinc-900">Kelengkapan profil</h2>
            <span className="text-sm text-zinc-600 tabular-nums"><b className="font-medium text-zinc-900">{doneCount}</b> dari {checklist.length}</span>
          </div>
          <div className="mt-3 h-2.5 rounded-full overflow-hidden pixel-track" role="progressbar" aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={checklist.length}>
            <div className="h-full bg-brand transition-all" style={{ width: `${(doneCount / checklist.length) * 100}%` }} />
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {checklist.map((c) => (
              <li key={c.label} className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-sm ${c.done ? 'bg-success-subtle text-success-text' : 'bg-zinc-100 text-zinc-600'}`}>
                {c.done ? <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> : <span className="w-3.5 h-3.5 rounded-full border-2 border-zinc-300" aria-hidden="true" />}
                {c.label}
              </li>
            ))}
          </ul>
        </section>

        {uploadNotice && (
          <div className="mt-4 px-4 py-3 rounded-full bg-zinc-900 text-white text-sm font-medium flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
            <span>{uploadNotice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 pb-10">
          <FormSection title="Banner" description="Gambar lebar di atas profil. Disarankan rasio 3:1, maks 5MB.">
            <div className="relative w-full h-44 sm:h-52 rounded-card overflow-hidden bg-zinc-100">
              {bannerUrl ? (
                <img src={bannerUrl} alt="Banner profil" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-500">
                  <ImageIcon className="w-7 h-7 text-zinc-400" aria-hidden="true" />
                  <span className="text-xs">Belum ada gambar banner</span>
                </div>
              )}
              {bannerUrl && (
                <button
                  type="button"
                  onClick={() => setBannerUrl('')}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-error flex items-center justify-center hover:bg-white cursor-pointer transition-colors"
                  title="Hapus banner"
                  aria-label="Hapus banner"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <input ref={bannerFileInputRef} type="file" accept="image/*" onChange={handleBannerFileChange} className="hidden" />
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => bannerFileInputRef.current?.click()} className={btnGrey}>
                <Upload className="w-4 h-4" aria-hidden="true" />Unggah banner
              </button>
              <button type="button" onClick={() => setShowBannerUrlInput(!showBannerUrlInput)} className={btnLink}>
                {showBannerUrlInput ? 'Sembunyikan URL' : 'Pakai URL gambar'}
              </button>
            </div>
            {showBannerUrlInput && (
              <input type="url" value={bannerUrl} onChange={(e) => setBannerUrl(e.target.value)} placeholder="https://..." aria-label="URL banner" className={inputClass} />
            )}
          </FormSection>

          <FormSection title="Foto profil" description="JPG, PNG, atau WebP. Rasio 1:1, maks 5MB.">
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-full overflow-hidden bg-zinc-100 shrink-0 group">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Foto profil" className="w-full h-full object-cover" />
                ) : (
                  <span className="w-full h-full flex items-center justify-center text-xl font-medium text-zinc-600" aria-hidden="true">
                    {(displayName || '?').split(' ').slice(0, 2).map((w) => w[0]).join('')}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => avatarFileInputRef.current?.click()}
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                  title="Ganti foto profil"
                  aria-label="Ganti foto profil"
                >
                  <Camera className="w-5 h-5 text-white" aria-hidden="true" />
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => avatarFileInputRef.current?.click()} className={btnGrey}>
                  <Upload className="w-4 h-4" aria-hidden="true" />Unggah foto
                </button>
                <button type="button" onClick={() => setShowAvatarUrlInput(!showAvatarUrlInput)} className={btnLink}>
                  {showAvatarUrlInput ? 'Sembunyikan URL' : 'Pakai URL gambar'}
                </button>
              </div>
            </div>
            <input ref={avatarFileInputRef} type="file" accept="image/*" onChange={handleAvatarFileChange} className="hidden" />
            {showAvatarUrlInput && (
              <input type="url" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://..." aria-label="URL foto profil" className={inputClass} />
            )}
          </FormSection>

          <FormSection title="Data siswa" description="Jurusan, angkatan, dan DTP diatur oleh admin sekolah.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Nama lengkap" htmlFor="ep-name" required>
                <input id="ep-name" type="text" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Contoh: Muhammad Rizky Pratama" className={inputClass} />
              </Field>
              {[
                { label: 'Email akun', value: email },
                { label: 'NIS', value: studentId },
                { label: 'Jurusan · angkatan', value: [major, batch].filter(Boolean).join(' · ') },
                { label: 'DTP', value: specialization }
              ].map((f) => (
                <div key={f.label}>
                  <p className="mb-1.5 text-sm text-zinc-700">{f.label}</p>
                  <p className="h-11 px-4 rounded-card bg-zinc-100 text-sm text-zinc-700 flex items-center">
                    {f.value || '-'}<span className="ml-1.5 text-zinc-500">· diatur admin</span>
                  </p>
                </div>
              ))}
            </div>
          </FormSection>

          <FormSection title="Bio" description="Minat, pengalaman PjBL, atau bidang yang sedang Anda tekuni.">
            <div>
              <textarea rows={4} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Ceritakan tentang diri Anda..." aria-label="Bio" className={textareaClass} />
              <p className="mt-1.5 text-xs text-zinc-500 text-right tabular-nums">{bio.length} karakter</p>
            </div>
          </FormSection>

          <FormSection title="Keahlian" description="Kompetensi yang tampil sebagai tag di profil. Tekan Enter untuk menambah.">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={handleKeyDownSkill}
                placeholder="Contoh: React, MikroTik, Figma"
                aria-label="Keahlian baru"
                className={`${inputClass} flex-1`}
              />
              <button type="button" onClick={handleAddSkill} className={btnGrey}>
                <Plus className="w-4 h-4" aria-hidden="true" />Tambah
              </button>
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span key={skill} className="inline-flex items-center gap-1 h-8 pl-3.5 pr-1.5 rounded-full bg-zinc-100 text-sm text-zinc-800">
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="w-6 h-6 rounded-full flex items-center justify-center text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 cursor-pointer"
                      aria-label={`Hapus ${skill}`}
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </FormSection>

          <FormSection title="Tautan eksternal" description="Profil profesional yang bisa dibuka guru dan DUDI.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { id: 'ep-gh', label: 'GitHub', icon: Github, value: githubUrl, set: setGithubUrl, ph: 'https://github.com/username' },
                { id: 'ep-li', label: 'LinkedIn', icon: Linkedin, value: linkedinUrl, set: setLinkedinUrl, ph: 'https://linkedin.com/in/username' },
                { id: 'ep-web', label: 'Website portofolio', icon: Globe, value: portfolioUrl, set: setPortfolioUrl, ph: 'https://namaanda.dev' },
                { id: 'ep-ig', label: 'Instagram', icon: Instagram, value: instagramUrl, set: setInstagramUrl, ph: 'https://instagram.com/username' }
              ].map((l) => (
                <div key={l.id}>
                  <label htmlFor={l.id} className="mb-1.5 flex items-center gap-1.5 text-sm text-zinc-700">
                    <l.icon className="w-4 h-4" aria-hidden="true" />{l.label}
                  </label>
                  <input id={l.id} type="url" value={l.value} onChange={(e) => l.set(e.target.value)} placeholder={l.ph} className={inputClass} />
                </div>
              ))}
            </div>
          </FormSection>

          <FormActions>
            {saveState === 'error' ? (
              <span className="mr-auto pl-4 text-sm text-error-text" role="alert">Profil gagal disimpan. Coba lagi.</span>
            ) : (
              <span className="mr-auto pl-4 text-sm text-zinc-500 hidden sm:block">Perubahan baru tersimpan setelah Anda menekan Simpan.</span>
            )}
            <SecondaryButton type="button" onClick={onBack}>Batal</SecondaryButton>
            <PrimaryButton type="submit" disabled={saveState === 'saving'} icon={<Save className="w-4 h-4" aria-hidden="true" />}>{saveState === 'saving' ? 'Menyimpan...' : 'Simpan perubahan'}</PrimaryButton>
          </FormActions>
        </form>
      </main>

      {/* TOAST FEEDBACK SUCCESS */}
      {isSavedFeedback && (
        <div className="fixed top-6 right-6 z-50 bg-zinc-900 text-white px-5 py-3 rounded-full shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-200">
          <CheckCircle2 className="w-5 h-5 text-white" />
          <span className="text-xs sm:text-sm font-medium">Profil Berhasil Diperbarui!</span>
        </div>
      )}

    </div>
  );
};
