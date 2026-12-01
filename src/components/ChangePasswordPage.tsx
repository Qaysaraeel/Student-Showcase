import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const inputClass =
  'w-full h-12 px-4 bg-[#F3F4F6] focus:bg-white border border-transparent focus:border-[#E52535] rounded-xl text-sm text-zinc-900 focus:outline-none focus:ring-4 focus:ring-red-500/10 transition-all';

// Shown instead of the app while the admin-issued initial password is still in use.
export const ChangePasswordPage: React.FC = () => {
  const { changePassword, signOut, userProfile } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError('Password minimal 8 karakter.');
    if (password !== confirm) return setError('Konfirmasi password tidak sama.');
    setIsSaving(true);
    try {
      await changePassword(password);
    } catch (err: any) {
      setError(
        err?.code === 'auth/requires-recent-login'
          ? 'Sesi sudah lama. Keluar, lalu masuk lagi dengan password awal.'
          : 'Gagal menyimpan password baru. Coba lagi.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-5">
        <div>
          <h1 className="text-3xl font-extrabold text-[#111827] tracking-tight">Buat password baru</h1>
          <p className="text-sm text-zinc-500 mt-2">
            Halo {userProfile?.displayName}. Ini login pertama Anda, jadi ganti password awal dari sekolah dengan password milik Anda sendiri.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label htmlFor="new-password" className="block text-sm font-semibold text-zinc-800 mb-2">Password baru</label>
          <input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="confirm-password" className="block text-sm font-semibold text-zinc-800 mb-2">Ulangi password baru</label>
          <input id="confirm-password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full h-12 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white font-bold text-sm disabled:opacity-70 cursor-pointer"
        >
          {isSaving ? 'Menyimpan…' : 'Simpan password'}
        </button>
        <button type="button" onClick={signOut} className="w-full text-sm text-zinc-500 hover:text-[#E52535] cursor-pointer">
          Keluar
        </button>
      </form>
    </div>
  );
};
