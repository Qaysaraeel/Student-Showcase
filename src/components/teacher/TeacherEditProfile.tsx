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
      <div className="min-h-screen bg-[#F8F9FA] text-zinc-900 font-sans flex flex-col selection:bg-brand selection:text-white relative">
        {/* Floating Vertical Icon Dock Sidebar */}
        <aside className="fixed left-5 top-5 bottom-5 w-[72px] bg-brand border border-brand-pressed rounded-panel flex flex-col items-center justify-between py-5 z-40 hidden lg:flex shadow-md">
          {/* Top Logo */}
          <div className="flex flex-col items-center gap-1 group relative">
            <button
              type="button"
              onClick={() => {
                setIsEditProfileOpen(false);
                if (onNavigateTab) onNavigateTab('beranda');
              }}
              className="w-10 h-10 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
              title="Kembali ke Beranda"
            >
              <img
                src="/assets/aistudio/image_1__Traced__e4108878.png"
                alt="Logo Telkom Schools"
                className="w-full h-full object-contain"
              />
            </button>
            <div className="absolute left-[78px] top-2 hidden group-hover:flex items-center z-50 bg-white text-zinc-900 border border-zinc-200 text-xs font-bold px-3 py-1.5 rounded-card shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
              SMK Telkom Sidoarjo
            </div>
          </div>

          {/* Navigation Icons */}
          <nav className="flex flex-col items-center gap-3">
            {menuItems.map((menu) => {
              const Icon = menu.icon;
              const isActive = menu.id === 'overview';

              return (
                <div key={menu.id} className="relative group flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditProfileOpen(false);
                      setActiveTab(menu.id);
                      if (menu.id === 'projects') {
                        setSelectedProjectId(null);
                      }
                    }}
                    className={`w-[44px] h-[44px] rounded-card flex items-center justify-center transition-all cursor-pointer relative ${
                      isActive
                        ? 'bg-white shadow-md text-brand scale-105'
                        : 'text-white/80 hover:text-white hover:bg-white/10 border border-transparent'
                    }`}
                  >
                    <Icon className={`w-5 h-5 stroke-[2] ${isActive ? 'text-brand' : 'text-white'}`} />
                    {menu.badge && menu.badge > 0 ? (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 text-amber-950 font-bold text-xs rounded-full flex items-center justify-center shadow-xs">
                        {menu.badge}
                      </span>
                    ) : null}
                  </button>

                  <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-zinc-900 border border-zinc-200 text-xs font-bold px-3 py-1.5 rounded-card shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                    {menu.label}
                  </div>
                </div>
              );
            })}

            <div className="relative group flex items-center">
              <button
                type="button"
                onClick={() => {
                  setIsEditProfileOpen(false);
                  if (onNavigateTab) onNavigateTab('beranda');
                }}
                className="w-[44px] h-[44px] rounded-card flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer border border-transparent"
                title="Kembali ke Beranda"
              >
                <Globe className="w-5 h-5 stroke-[2]" />
              </button>
              <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-zinc-900 border border-zinc-200 text-xs font-bold px-3 py-1.5 rounded-card shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                Kembali ke Beranda
              </div>
            </div>
          </nav>

          {/* Bottom Logout */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative group flex items-center">
              <button
                type="button"
                onClick={handleLogout}
                className="w-[44px] h-[44px] rounded-card flex items-center justify-center text-white/90 hover:text-white hover:bg-white/20 transition-all cursor-pointer"
                title="Keluar dari Akun"
              >
                <LogOut className="w-5 h-5 stroke-[2]" />
              </button>
              <div className="absolute left-[68px] hidden group-hover:flex items-center z-50 bg-white text-zinc-900 border border-zinc-200 text-xs font-bold px-3 py-1.5 rounded-card shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                Keluar Akun
              </div>
            </div>
          </div>
        </aside>

        {/* Main Full Page Form */}
        <main className="max-w-3xl mx-auto px-4 sm:px-8 py-6 sm:py-8 w-full flex-1 lg:pl-[112px]">
          {/* Top Breadcrumb Row */}
          <div className="pb-6 border-b border-zinc-200">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm sm:text-base">
              <button
                type="button"
                onClick={() => {
                  setIsEditProfileOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="font-medium text-zinc-500 hover:text-brand transition-colors cursor-pointer"
              >
                Dashboard Guru
              </button>
              <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
              <span className="font-extrabold text-zinc-900">
                Sunting Profil
              </span>
            </nav>
          </div>

          {uploadNotice && (
            <div className="mt-4 p-3 rounded-card bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{uploadNotice}</span>
            </div>
          )}

          <form onSubmit={handleSaveTeacherProfile} className="mt-6 space-y-7 pb-20">
            {/* Banner Profil */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-extrabold text-zinc-900">
                  Banner Profil
                </label>
                <button
                  type="button"
                  onClick={() => setShowBannerUrlInput(!showBannerUrlInput)}
                  className="text-xs text-brand hover:underline font-semibold cursor-pointer"
                >
                  {showBannerUrlInput ? 'Sembunyikan URL' : 'Atau Masukkan URL'}
                </button>
              </div>

              <div className="relative w-full h-44 sm:h-56 rounded-panel overflow-hidden bg-zinc-100 border border-zinc-300 group">
                {editFormData.bannerUrl ? (
                  <img
                    src={editFormData.bannerUrl}
                    alt="Banner Profil"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-100 text-zinc-400 gap-2">
                    <ImageIcon className="w-8 h-8 text-zinc-300" />
                    <span className="text-xs font-medium text-zinc-500">Belum ada gambar banner</span>
                  </div>
                )}

                <div className="absolute inset-0 bg-black/40 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => bannerFileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white text-zinc-900 rounded-card text-xs font-bold shadow-md hover:bg-zinc-50 cursor-pointer transition-all active:scale-95"
                  >
                    <Upload className="w-4 h-4 text-brand" />
                    <span>Upload Gambar Banner</span>
                  </button>
                  {editFormData.bannerUrl && (
                    <button
                      type="button"
                      onClick={() => setEditFormData({ ...editFormData, bannerUrl: '' })}
                      className="p-2 bg-white text-red-600 rounded-card hover:bg-red-50 shadow-md cursor-pointer transition-all"
                      title="Hapus Banner"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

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
                  className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-card text-xs font-bold cursor-pointer transition-colors border border-zinc-200"
                >
                  <Upload className="w-3.5 h-3.5 text-brand" />
                  <span>Pilih File Banner dari Perangkat (Maks 5MB)</span>
                </button>
              </div>

              {showBannerUrlInput && (
                <input
                  type="url"
                  value={editFormData.bannerUrl || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, bannerUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-4 py-2.5 rounded-card border border-zinc-300 bg-white text-xs text-zinc-900 focus:outline-none focus:border-brand"
                />
              )}
            </div>

            <div className="border-t border-zinc-200" />

            {/* Foto Profil Guru */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-extrabold text-zinc-900">
                  Foto Profil Guru
                </label>
                <button
                  type="button"
                  onClick={() => setShowAvatarUrlInput(!showAvatarUrlInput)}
                  className="text-xs text-brand hover:underline font-semibold cursor-pointer"
                >
                  {showAvatarUrlInput ? 'Sembunyikan URL' : 'Atau Masukkan URL'}
                </button>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative w-24 h-24 rounded-full overflow-hidden bg-zinc-200 border-2 border-zinc-300 shrink-0 group">
                  <img
                    src={editFormData.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200'}
                    alt="Avatar Guru"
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
                    className="inline-flex items-center gap-2 px-4 py-2 bg-brand hover:bg-brand-pressed text-white rounded-card text-xs font-bold cursor-pointer transition-colors shadow-2xs"
                  >
                    <Upload className="w-3.5 h-3.5 text-white" />
                    <span>Upload Foto Profil Baru</span>
                  </button>
                  <p className="text-xs text-zinc-500">
                    Format JPG, PNG atau WebP (Rasio 1:1, Maks 5MB).
                  </p>
                </div>
              </div>

              <input
                ref={avatarFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFileChange}
                className="hidden"
              />

              {/* Preset Avatars */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs text-zinc-400 font-semibold">Preset Cepat:</span>
                {[
                  { label: 'Guru 1', url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200' },
                  { label: 'Guru 2', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200' },
                  { label: 'Guru 3', url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200' },
                ].map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setEditFormData({ ...editFormData, avatarUrl: p.url })}
                    className={`text-xs px-2.5 py-1 rounded-control border font-medium cursor-pointer transition-all ${
                      editFormData.avatarUrl === p.url
                        ? 'border-brand bg-red-50 text-brand font-bold'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {showAvatarUrlInput && (
                <input
                  type="url"
                  value={editFormData.avatarUrl || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, avatarUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-4 py-2.5 rounded-card border border-zinc-300 bg-white text-xs text-zinc-900 focus:outline-none focus:border-brand"
                />
              )}
            </div>

            <div className="border-t border-zinc-200" />

            {/* Nama Lengkap & NIP */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-extrabold text-zinc-900 mb-1.5">
                    Nama Lengkap & Gelar <span className="text-brand">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.displayName}
                    onChange={(e) => setEditFormData({ ...editFormData, displayName: e.target.value })}
                    placeholder="Contoh: Bambang Sutrisno, S.T., M.Kom"
                    className="w-full px-4 py-2.5 rounded-card border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand font-medium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-zinc-900 mb-1.5">
                    NIP / Identitas Pendidik <span className="text-brand">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.teacherNip}
                    onChange={(e) => setEditFormData({ ...editFormData, teacherNip: e.target.value })}
                    placeholder="Contoh: 198403152010011018"
                    className="w-full px-4 py-2.5 rounded-card border border-zinc-300 bg-white text-sm font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-extrabold text-zinc-900 mb-1.5">
                    Email Resmi <span className="text-brand">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    placeholder="bambang.sutrisno@smktelkom-sda.sch.id"
                    className="w-full px-4 py-2.5 rounded-card border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand font-medium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-zinc-900 mb-1.5">
                    Bidang tugas
                  </label>
                  <p className="w-full px-4 py-2.5 rounded-card border border-zinc-200 bg-zinc-50 text-sm text-zinc-700 font-medium">
                    {activePersona?.specialization || '-'} <span className="text-zinc-500">(diatur admin)</span>
                  </p>
                </div>
              </div>

            </div>

            <div className="border-t border-zinc-200" />

            {/* Deskripsi / Bio Ringkas Guru Pembimbing */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-extrabold text-zinc-900">
                  Deskripsi / Bio Ringkas Guru Pembimbing
                </label>
                <span className="text-xs text-zinc-400 font-medium">
                  {(editFormData.bio || '').length} karakter
                </span>
              </div>
              <textarea
                rows={4}
                value={editFormData.bio || ''}
                onChange={(e) => setEditFormData({ ...editFormData, bio: e.target.value })}
                placeholder="Deskripsikan fokus bimbingan, pengalaman industri, atau catatan untuk siswa..."
                className="w-full px-4 py-3 rounded-card border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand leading-relaxed font-medium"
              />
            </div>

            <div className="border-t border-zinc-200" />

            {/* Keahlian & Tag Kompetensi Guru Asesor */}
            <div className="space-y-3">
              <label className="block text-sm font-extrabold text-zinc-900">
                Keahlian &amp; Tag Kompetensi Guru Asesor
              </label>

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
                  placeholder="Ketik keahlian (contoh: Rubrik PjBL, Asesor BNSP) lalu tekan Enter"
                  className="flex-1 px-4 py-2.5 rounded-card border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand font-medium"
                />
                <button
                  type="button"
                  onClick={handleAddTeacherSkill}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-brand hover:bg-brand-pressed text-white text-xs font-bold rounded-card cursor-pointer transition-colors shadow-2xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {(editFormData.skills || []).map((skill: string, idx: number) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-100 border border-zinc-300 text-zinc-800 rounded-control text-xs font-semibold shadow-2xs"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTeacherSkill(skill)}
                      className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-zinc-300 text-zinc-500 hover:text-zinc-800 cursor-pointer"
                      title={`Hapus ${skill}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-zinc-200" />

            {/* Link External & Kontak */}
            <div className="space-y-4">
              <label className="block text-sm font-extrabold text-zinc-900">
                Link External &amp; Profil Profesional
              </label>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1 flex items-center gap-1.5">
                  <Github className="w-3.5 h-3.5 text-zinc-800" />
                  <span>Tautan Profil GitHub</span>
                </label>
                <input
                  type="url"
                  value={editFormData.githubUrl || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, githubUrl: e.target.value })}
                  placeholder="https://github.com/username"
                  className="w-full px-4 py-2.5 rounded-card border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-brand font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1 flex items-center gap-1.5">
                  <Linkedin className="w-3.5 h-3.5 text-blue-600" />
                  <span>Tautan Profil LinkedIn</span>
                </label>
                <input
                  type="url"
                  value={editFormData.linkedinUrl || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, linkedinUrl: e.target.value })}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full px-4 py-2.5 rounded-card border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-brand font-medium"
                />
              </div>
            </div>

            {/* Tombol Aksi Bawah */}
            <div className="pt-6 border-t border-zinc-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsEditProfileOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-5 py-2.5 rounded-card border border-zinc-300 bg-white text-xs sm:text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-card bg-brand hover:bg-brand-pressed text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer active:scale-95"
              >
                <Save className="w-4 h-4 text-white" />
                <span>Simpan Perubahan</span>
              </button>
            </div>
          </form>
        </main>
      </div>
    );
};
