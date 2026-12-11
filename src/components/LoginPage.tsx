import React, { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NavPageTab } from './Navbar';
import { INITIAL_USERS, SAMPLE_PASSWORD, ADMIN_SAMPLE_EMAIL } from '../data/mockSeed';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, USE_EMULATOR } from '../firebase';
import { UserProfile } from '../types';
import telkomBrandLogo from '../assets/images/assets/aistudio/telkom_schools_brand.png';
import { SchoolBirds } from './SchoolBirds';

interface LoginPageProps {
  onNavigateTab: (tab: NavPageTab) => void;
  onBack: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigateTab,
  onBack
}) => {
  const { signInWithEmail, resetPassword, authError, loginAsUser, userProfile } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Profile arrives via onAuthStateChanged after sign-in; route by the role stored in Firestore.
  useEffect(() => {
    if (!userProfile) return;
    if (userProfile.role === 'admin') onNavigateTab('admin');
    else if (userProfile.role === 'guru') onNavigateTab('assessment');
    else onNavigateTab('workspace');
  }, [userProfile]);

  // Emulator: real sign-in to a seeded account (writes go through firestore.rules). Otherwise UI-only mock session.
  const devSignIn = async (persona: UserProfile) => {
    if (!USE_EMULATOR) return loginAsUser(persona);
    const email = persona.role === 'admin' ? ADMIN_SAMPLE_EMAIL : persona.email;
    try {
      await signInWithEmailAndPassword(auth, email, SAMPLE_PASSWORD);
    } catch {
      setErrorMessage('Akun sample tidak ditemukan. Jalankan ulang npm run dev:local.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setNotice(null);
    if (!email.trim() || !password) {
      setErrorMessage('Masukkan email sekolah dan password.');
      return;
    }
    setIsLoading(true);
    try {
      await signInWithEmail(email, password);
    } catch (err: any) {
      setErrorMessage(
        err?.code === 'auth/too-many-requests'
          ? 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.'
          : 'Email atau password salah.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMessage(null);
    if (!email.trim()) {
      setErrorMessage('Isi email sekolah dulu, lalu klik "Lupa password?".');
      return;
    }
    try {
      await resetPassword(email);
    } catch {
      // Same message either way so the form does not reveal which emails are registered.
    }
    setNotice('Jika email terdaftar, link untuk mengatur ulang password sudah dikirim ke email sekolah Anda.');
  };

  return (
    <div className="min-h-screen w-full bg-white text-zinc-900 font-sans flex flex-col lg:flex-row select-none">
      
      {/* =========================================================================
          LEFT SIDE: CLEAN WHITE LOGIN FORM CONTAINER (EXACT MATCH TO IMG1)
         ========================================================================= */}
      <div className="w-full lg:w-[48%] xl:w-[45%] flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 min-h-screen">
        
        {/* Top Spacer */}
        <div />

        {/* Center: Main Form Content */}
        <div className="my-auto py-6 max-w-md w-full mx-auto">
          
          {/* Logo moved to left top above "Selamat datang kembali." */}
          <div className="mb-6 flex items-center gap-2.5">
            <img 
              src={telkomBrandLogo} 
              alt="SMK Telkom Sidoarjo" 
              className="h-8 sm:h-9 w-auto object-contain cursor-pointer"
              onClick={onBack}
            />
          </div>

          {/* Header Title & Subtitle */}
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-zinc-900 tracking-tight leading-tight">
              Selamat datang kembali.
            </h1>
            <p className="text-sm sm:text-base text-zinc-500 mt-2 font-normal leading-relaxed">
              Masuk ke akun Showcase SMK Telkom Anda untuk melanjutkan.
            </p>
          </div>

          {/* Error Notice */}
          {(errorMessage || authError) && (
            <div className="mb-6 p-3.5 bg-red-50 border border-red-200/90 rounded-panel flex items-start gap-3 text-xs text-red-700 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold block">Gagal Masuk</span>
                <span>{errorMessage || authError}</span>
              </div>
            </div>
          )}
          {notice && (
            <div className="mb-6 p-3.5 bg-emerald-50 border border-emerald-200 rounded-panel text-xs text-emerald-800">{notice}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email" className="block text-xs sm:text-sm font-semibold text-zinc-800 mb-2">Email sekolah</label>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@smktelkom-sda.sch.id"
                className="w-full h-12 px-4 bg-zinc-100 hover:bg-[#EEF0F2] focus:bg-white border border-transparent focus:border-brand rounded-card text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-4 focus:ring-red-500/10 transition-all"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="block text-xs sm:text-sm font-semibold text-zinc-800 mb-2">Password</label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-12 px-4 bg-zinc-100 hover:bg-[#EEF0F2] focus:bg-white border border-transparent focus:border-brand rounded-card text-sm text-zinc-900 focus:outline-none focus:ring-4 focus:ring-red-500/10 transition-all"
              />
            </div>
            <div className="flex justify-end text-xs sm:text-sm">
              <button type="button" onClick={handleForgotPassword} className="font-semibold text-brand hover:underline cursor-pointer">
                Lupa password?
              </button>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-pixel flex w-full cursor-pointer"
            >
              <span className="btn-pixel-face flex w-full h-12 items-center justify-center text-white font-bold text-sm">
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Masuk</span>
                )}
              </span>
            </button>
          </form>

          {/* Dev-only role switcher: stripped from production builds. Mock sessions are not Firebase-authenticated, so writes are rejected by firestore.rules. */}
          {import.meta.env.DEV && (
            <div className="pt-4 mt-6 border-t border-zinc-100">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-2.5">
                Mode development: masuk sebagai
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['siswa', 'guru', 'admin'] as const).map((role) => {
                  const persona = INITIAL_USERS.find((u) => u.role === role);
                  if (!persona) return null;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => devSignIn(persona)}
                      className="p-2.5 bg-zinc-50 hover:bg-red-50/60 border border-zinc-200 hover:border-brand/30 rounded-card text-left transition-all cursor-pointer"
                    >
                      <span className="block text-xs font-bold text-zinc-900 capitalize">{role}</span>
                      <span className="block text-xs text-zinc-500 truncate mt-0.5">{persona.displayName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Bottom Copyright Notice */}
        <div className="flex items-center justify-between text-xs text-zinc-400 pt-4 border-t border-zinc-100">
          <span>© 2026 SMK Telkom Sidoarjo. Hak Cipta Dilindungi Undang-Undang.</span>
          <button 
            onClick={onBack}
            className="hover:text-brand transition-colors cursor-pointer font-medium"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>

      {/* =========================================================================
          RIGHT SIDE: RED BANNER CARD WITH CTA TEXT & SCHOOL BUILDING IMAGE (IMG1 & IMG2)
         ========================================================================= */}
      <div className="w-full lg:w-[52%] xl:w-[55%] p-3 sm:p-5 lg:p-6 flex flex-col">
        
        {/* Large Rounded Red Floating Card Container */}
        <div 
          className="w-full h-full min-h-[500px] lg:min-h-0 flex-1 rounded-panel sm:rounded-panel lg:rounded-panel relative overflow-hidden flex flex-col justify-between pt-10 sm:pt-14 px-8 sm:px-12 lg:px-14 text-white shadow-2xl"
          style={{
            background: 'linear-gradient(150deg, #E52535 0%, #D31F2E 45%, #991B1B 100%)'
          }}
        >
          {/* 1. Blueprint Grid Overlay */}
          <div 
            className="absolute inset-0 pointer-events-none z-0"
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(255, 255, 255, 0.12) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(255, 255, 255, 0.12) 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px'
            }}
          />

          {/* 2. Soft Ambient Light Radial Glow */}
          <div 
            className="absolute inset-0 pointer-events-none z-0"
            style={{
              backgroundImage: `
                radial-gradient(circle 500px at 85% 15%, rgba(255, 255, 255, 0.2) 0%, transparent 65%),
                radial-gradient(circle 450px at 15% 85%, rgba(0, 0, 0, 0.25) 0%, transparent 70%)
              `
            }}
          />

          {/* Top CTA Text: "Temukan Talenta Kreatif, Wujudkan Ide Digital." */}
          <div className="relative z-10 pt-2 sm:pt-4">
            <h2 className="text-2xl sm:text-3xl lg:text-[38px] xl:text-[44px] font-black text-white leading-[1.18] tracking-tight max-w-2xl">
              <span className="block whitespace-nowrap">
                Temukan Talenta <span className="italic font-light">Kreatif</span>,
              </span>
              <span className="block whitespace-nowrap mt-1">
                Wujudkan <span className="italic font-light">Ide Digital</span>.
              </span>
            </h2>
          </div>

          {/* Bottom School Building Image (IMG2) */}
          <div className="relative z-10 mt-8 sm:mt-12 -mx-8 sm:-mx-12 lg:-mx-14 overflow-hidden pointer-events-none select-none">
            <img 
              src="/assets/aistudio/magnific__bisakah-kamu-perluas-image-sekolah-smk-telkom-sido__54962_2_e370344b.png" 
              alt="Gedung Sekolah SMK Telkom Sidoarjo" 
              className="w-full h-auto block object-cover object-bottom max-h-[380px] sm:max-h-[440px] lg:max-h-[480px]"
            />
            <SchoolBirds />
          </div>

        </div>

      </div>


    </div>
  );
};
