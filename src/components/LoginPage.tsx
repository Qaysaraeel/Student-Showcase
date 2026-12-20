import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { GridHover } from './GridHover';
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
  const [showPassword, setShowPassword] = useState(false);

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
      <div className="w-full lg:w-[48%] xl:w-[45%] flex flex-col p-6 sm:p-10 lg:p-12 min-h-screen">

        {/* Top bar: logo + way back */}
        <div className="flex items-center justify-between">
          <img src={telkomBrandLogo} alt="SMK Telkom Sidoarjo" className="h-8 w-auto object-contain cursor-pointer" onClick={onBack} />
          <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />Beranda
          </button>
        </div>

        {/* Center: Main Form Content */}
        <div className="my-auto py-10 max-w-[380px] w-full mx-auto">
          
          {/* Header Title & Subtitle */}
          <div className="mb-8">
            <p className="font-mono text-[11px] uppercase tracking-widest text-brand">Showcase Skomda</p>
            <h1 className="mt-2 text-3xl sm:text-[34px] font-semibold text-zinc-900 tracking-tight leading-tight">
              Selamat datang kembali.
            </h1>
            <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
              Siswa, guru, dan Tim Hubin masuk memakai email sekolah.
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
              <label htmlFor="login-email" className="block text-sm font-medium text-zinc-800 mb-2">Email sekolah</label>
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
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="login-password" className="text-sm font-medium text-zinc-800">Password</label>
                <button type="button" onClick={handleForgotPassword} className="text-xs font-medium text-zinc-500 hover:text-brand cursor-pointer">
                  Lupa password?
                </button>
              </div>
              <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-12 pl-4 pr-12 bg-zinc-100 hover:bg-[#EEF0F2] focus:bg-white border border-transparent focus:border-brand rounded-card text-sm text-zinc-900 focus:outline-none focus:ring-4 focus:ring-red-500/10 transition-all"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                className="absolute right-1.5 top-1.5 w-9 h-9 rounded-full grid place-items-center text-zinc-400 hover:text-zinc-900 cursor-pointer">
                {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
              </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-pixel flex w-full cursor-pointer !mt-7"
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
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {([['siswa', 'siswa'], ['guru', 'guru'], ['tim hubin', 'guru'], ['admin', 'admin']] as const).map(([role, r]) => {
                  const persona = INITIAL_USERS.find((u) => u.role === r && (role === 'tim hubin') === (u.specialization === 'Hubin'));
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
        <p className="text-xs text-zinc-400 text-center">© 2026 SMK Telkom Sidoarjo · Hak cipta dilindungi undang-undang</p>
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

          {/* Grid cells light up under the cursor, same as the other red panels */}
          <GridHover cell={40} />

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

          {/* Top CTA text */}
          <div className="relative z-10 pt-2 sm:pt-4">
            <h2 className="text-2xl sm:text-3xl lg:text-[38px] xl:text-[44px] font-semibold text-white leading-[1.15] tracking-tight max-w-2xl">
              <span className="block whitespace-nowrap">
                Setiap karya <span className="italic font-light">tercatat</span>,
              </span>
              <span className="block whitespace-nowrap mt-1">
                setiap langkah <span className="italic font-light">terlihat</span>.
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
