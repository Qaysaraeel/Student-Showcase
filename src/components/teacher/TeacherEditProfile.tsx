import React from 'react';
import {
  CheckCircle2,
  Github,
  X,
  ChevronRight,
  LayoutDashboard,
  Globe,
  LogOut,
  Plus,
  Camera,
  Upload,
  Image as ImageIcon,
  Save,
  Linkedin,
  Trash2
} from 'lucide-react';
import { DockNav } from '../DockNav';
import { TEACHER_ICON } from '../TeacherPortal';
import { useAuth } from '../../context/AuthContext';
import { NavPageTab } from '../Navbar';
import type { TeacherSidebarTab } from '../TeacherPortal';

interface TeacherEditProfileProps {
  onNavigateTab: ((tab: NavPageTab) => void) | undefined;
  activePersona: ReturnType<typeof useAuth>['activePersona'];
  setActiveTab: React.Dispatch<React.SetStateAction<TeacherSidebarTab>>;
  setSelectedProjectId: React.Dispatch<React.SetStateAction<string | null>>;
  setIsEditProfileOpen: React.Dispatch<React.SetStateAction<boolean>>;
  editFormData: any;
  setEditFormData: React.Dispatch<React.SetStateAction<any>>;
  bannerFileInputRef: React.RefObject<HTMLInputElement | null>;
  avatarFileInputRef: React.RefObject<HTMLInputElement | null>;
  showBannerUrlInput: boolean;
  setShowBannerUrlInput: React.Dispatch<React.SetStateAction<boolean>>;
  showAvatarUrlInput: boolean;
  setShowAvatarUrlInput: React.Dispatch<React.SetStateAction<boolean>>;
  uploadNotice: string | null;
  newTeacherSkillInput: string;
  setNewTeacherSkillInput: React.Dispatch<React.SetStateAction<string>>;
  handleBannerFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleAvatarFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleAddTeacherSkill: () => void;
  handleRemoveTeacherSkill: (skillToRemove: string) => void;
  handleSaveTeacherProfile: (e: React.FormEvent) => void;
  handleLogout: () => void;
  menuItems: { id: TeacherSidebarTab; label: string; icon: typeof LayoutDashboard; badge?: number }[];
}

export const TeacherEditProfile = ({
  onNavigateTab,
  activePersona,
  setActiveTab,
  setSelectedProjectId,
  setIsEditProfileOpen,
  editFormData,
  setEditFormData,
  bannerFileInputRef,
  avatarFileInputRef,
  showBannerUrlInput,
  setShowBannerUrlInput,
  showAvatarUrlInput,
  setShowAvatarUrlInput,
  uploadNotice,
  newTeacherSkillInput,
  setNewTeacherSkillInput,
  handleBannerFileChange,
  handleAvatarFileChange,
  handleAddTeacherSkill,
  handleRemoveTeacherSkill,
  handleSaveTeacherProfile,
  handleLogout,
  menuItems
}: TeacherEditProfileProps) => {
    return (
      <div className="min-h-screen bg-zinc-100 text-zinc-900 font-sans flex flex-col selection:bg-brand selection:text-white relative">
        {/* Floating Vertical Icon Dock Sidebar */}
        <DockNav
          onLogo={() => onNavigateTab?.('beranda')}
          onSite={() => onNavigateTab?.('beranda')}
          items={menuItems.map((m) => ({
            ...m,
            icon: TEACHER_ICON[m.id],
            onClick: () => {
              setIsEditProfileOpen(false);
              setActiveTab(m.id);
              if (m.id === 'projects') setSelectedProjectId(null);
            }
          }))}
          user={{ name: activePersona.displayName, avatarUrl: activePersona.avatarUrl, subtitle: activePersona.specialization ? `Guru ${activePersona.specialization}` : 'Guru' }}
          onLogout={handleLogout}
        />

        {/* Main Full Page Form */}
        <main className="max-w-5xl mx-auto px-4 sm:px-8 lg:px-10 pt-8 sm:pt-10 w-full flex-1 lg:pl-[112px] pb-28 lg:pb-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-zinc-500">
            <button
              type="button"
              onClick={() => {
                setIsEditProfileOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-zinc-900 transition-colors cursor-pointer"
            >
              Beranda
            </button>
            <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
            <span className="text-zinc-900">Sunting profil</span>
          </nav>
          <h1 className="mt-2 text-[28px] lg:text-[34px] font-medium text-zinc-900 tracking-tight leading-tight">Sunting profil</h1>
          <p className="text-sm text-zinc-600">Profil ini tampil di beranda guru dan di rapor nilai siswa.</p>

          {uploadNotice && (
            <div className="mt-4 px-4 py-3 rounded-full bg-zinc-900 text-white text-sm font-medium flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
              <span>{uploadNotice}</span>
            </div>
          )}

          <form onSubmit={handleSaveTeacherProfile} className="mt-6 space-y-4 pb-10">
            <EditSection title="Banner" desc="Gambar lebar di atas profil. Disarankan rasio 3:1, maks 5MB.">
              <div className="relative w-full h-44 sm:h-52 rounded-card overflow-hidden bg-zinc-100 group">
                {editFormData.bannerUrl ? (
                  <img src={editFormData.bannerUrl} alt="Banner profil" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-500">
                    <ImageIcon className="w-7 h-7 text-zinc-400" aria-hidden="true" />
                    <span className="text-xs">Belum ada gambar banner</span>
                  </div>
                )}
                {editFormData.bannerUrl && (
                  <button
                    type="button"
                    onClick={() => setEditFormData({ ...editFormData, bannerUrl: '' })}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-error flex items-center justify-center hover:bg-white cursor-pointer transition-colors"
                    title="Hapus banner"
                    aria-label="Hapus banner"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <input ref={bannerFileInputRef} type="file" accept="image/*" onChange={handleBannerFileChange} className="hidden" />
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => bannerFileInputRef.current?.click()} className={btnGrey}>
                  <Upload className="w-4 h-4" aria-hidden="true" />Unggah banner
                </button>
                <button type="button" onClick={() => setShowBannerUrlInput(!showBannerUrlInput)} className={btnLink}>
                  {showBannerUrlInput ? 'Sembunyikan URL' : 'Pakai URL gambar'}
                </button>
              </div>
              {showBannerUrlInput && (
                <input
                  type="url"
                  value={editFormData.bannerUrl || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, bannerUrl: e.target.value })}
                  placeholder="https://..."
                  aria-label="URL banner"
                  className={`${inputCls} mt-3`}
                />
              )}
            </EditSection>

            <EditSection title="Foto profil" desc="JPG, PNG, atau WebP. Rasio 1:1, maks 5MB.">
              <div className="flex items-center gap-4">
                <div className="relative w-20 h-20 rounded-full overflow-hidden bg-zinc-100 shrink-0 group">
                  {editFormData.avatarUrl ? (
                    <img src={editFormData.avatarUrl} alt="Foto profil" className="w-full h-full object-cover" />
                  ) : (
                    <span className="w-full h-full flex items-center justify-center text-xl font-medium text-zinc-600" aria-hidden="true">
                      {(editFormData.displayName || '?').split(' ').slice(0, 2).map((w: string) => w[0]).join('')}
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
                <input
                  type="url"
                  value={editFormData.avatarUrl || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, avatarUrl: e.target.value })}
                  placeholder="https://..."
                  aria-label="URL foto profil"
                  className={`${inputCls} mt-3`}
                />
              )}
            </EditSection>

            <EditSection title="Data pendidik" desc="Nama dan NIP tampil di rapor nilai yang Anda tandatangani.">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Nama lengkap & gelar" required>
                  <input
                    type="text"
                    required
                    value={editFormData.displayName}
                    onChange={(e) => setEditFormData({ ...editFormData, displayName: e.target.value })}
                    placeholder="Contoh: Bambang Sutrisno, S.T., M.Kom"
                    className={inputCls}
                  />
                </Field>
                <Field label="NIP / identitas pendidik" required>
                  <input
                    type="text"
                    required
                    value={editFormData.teacherNip}
                    onChange={(e) => setEditFormData({ ...editFormData, teacherNip: e.target.value })}
                    placeholder="Contoh: 198403152010011018"
                    className={`${inputCls} font-mono`}
                  />
                </Field>
                <Field label="Email resmi" required>
                  <input
                    type="email"
                    required
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    placeholder="nama@smktelkom-sda.sch.id"
                    className={inputCls}
                  />
                </Field>
                <Field label="Bidang tugas">
                  <p className="h-11 px-4 rounded-card bg-zinc-100 text-sm text-zinc-700 flex items-center">
                    {activePersona?.specialization || '-'}<span className="ml-1.5 text-zinc-500">· diatur admin</span>
                  </p>
                </Field>
              </div>
            </EditSection>

            <EditSection title="Bio" desc="Fokus bimbingan, pengalaman industri, atau pesan untuk siswa.">
              <textarea
                rows={4}
                value={editFormData.bio || ''}
                onChange={(e) => setEditFormData({ ...editFormData, bio: e.target.value })}
                placeholder="Deskripsikan fokus bimbingan Anda..."
                aria-label="Bio"
                className="w-full px-4 py-3 rounded-card border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 leading-relaxed focus:outline-none focus:border-zinc-400"
              />
              <p className="mt-1.5 text-xs text-zinc-500 text-right tabular-nums">{(editFormData.bio || '').length} karakter</p>
            </EditSection>

            <EditSection title="Keahlian" desc="Kompetensi yang tampil sebagai tag di profil. Tekan Enter untuk menambah.">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newTeacherSkillInput}
                  onChange={(e) => setNewTeacherSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTeacherSkill();
                    }
                  }}
                  placeholder="Contoh: Rubrik PjBL, Asesor BNSP"
                  aria-label="Keahlian baru"
                  className={`${inputCls} flex-1`}
                />
                <button type="button" onClick={handleAddTeacherSkill} className={btnGrey}>
                  <Plus className="w-4 h-4" aria-hidden="true" />Tambah
                </button>
              </div>
              {(editFormData.skills || []).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {(editFormData.skills || []).map((skill: string) => (
                    <span key={skill} className="inline-flex items-center gap-1 h-8 pl-3.5 pr-1.5 rounded-full bg-zinc-100 text-sm text-zinc-800">
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveTeacherSkill(skill)}
                        className="w-6 h-6 rounded-full flex items-center justify-center text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 cursor-pointer"
                        aria-label={`Hapus ${skill}`}
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </EditSection>

            <EditSection title="Tautan eksternal" desc="Profil profesional yang bisa dibuka siswa dan pengunjung.">
              <div className="space-y-4">
                <Field label="GitHub" icon={<Github className="w-4 h-4" aria-hidden="true" />}>
                  <input
                    type="url"
                    value={editFormData.githubUrl || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, githubUrl: e.target.value })}
                    placeholder="https://github.com/username"
                    className={inputCls}
                  />
                </Field>
                <Field label="LinkedIn" icon={<Linkedin className="w-4 h-4" aria-hidden="true" />}>
                  <input
                    type="url"
                    value={editFormData.linkedinUrl || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, linkedinUrl: e.target.value })}
                    placeholder="https://linkedin.com/in/username"
                    className={inputCls}
                  />
                </Field>
              </div>
            </EditSection>

            {/* Sticky action bar */}
            <div className="sticky bottom-24 lg:bottom-4 z-10 flex items-center justify-end gap-2 p-2 rounded-full bg-white shadow-lg ring-1 ring-zinc-200/70">
              <span className="mr-auto pl-4 text-sm text-zinc-500 hidden sm:block">Perubahan baru tersimpan setelah Anda menekan Simpan.</span>
              <button
                type="button"
                onClick={() => {
                  setIsEditProfileOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="h-11 px-5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-sm font-medium text-zinc-900 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button type="submit" className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-zinc-900 hover:bg-zinc-700 text-white text-sm font-medium transition-colors cursor-pointer">
                <Save className="w-4 h-4" aria-hidden="true" />Simpan perubahan
              </button>
            </div>
          </form>
        </main>
      </div>
    );
};

const inputCls = 'w-full h-11 px-4 rounded-card border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400';
const btnGrey = 'inline-flex items-center gap-2 h-10 px-4 rounded-full bg-zinc-100 hover:bg-zinc-200 text-sm font-medium text-zinc-900 transition-colors cursor-pointer';
const btnLink = 'h-10 px-3 rounded-full text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer';

// Settings-page section: what it is on the left, the fields on the right.
const EditSection: React.FC<{ title: string; desc: string; children: React.ReactNode }> = ({ title, desc, children }) => (
  <section className="bg-white rounded-panel p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-4 lg:gap-8">
    <div>
      <h2 className="text-base font-medium text-zinc-900">{title}</h2>
      <p className="mt-1 text-sm text-zinc-500">{desc}</p>
    </div>
    <div className="min-w-0">{children}</div>
  </section>
);

const Field: React.FC<{ label: string; required?: boolean; icon?: React.ReactNode; children: React.ReactNode }> = ({ label, required, icon, children }) => (
  <label className="block">
    <span className="mb-1.5 flex items-center gap-1.5 text-sm text-zinc-700">
      {icon}
      {label}
      {required && <span className="text-brand" aria-hidden="true">*</span>}
    </span>
    {children}
  </label>
);
