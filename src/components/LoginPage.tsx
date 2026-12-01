import React, { useState } from 'react';
import { 
  Eye, 
  EyeOff, 
  AlertCircle,
  HelpCircle,
  X,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NavPageTab } from './Navbar';
import telkomBrandLogo from '../assets/images/assets/aistudio/telkom_schools_brand.png';

interface LoginPageProps {
  onNavigateTab: (tab: NavPageTab) => void;
  onBack: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigateTab,
  onBack
}) => {
  const { loginWithCredentials } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!identifier.trim()) {
      setErrorMessage('Harap masukkan Email, NISN, atau NIP Anda.');
      return;
    }

    if (!password) {
      setErrorMessage('Harap masukkan kata sandi akun Anda.');
      return;
    }

    setIsLoading(true);
    const result = await loginWithCredentials(identifier, password);
    setIsLoading(false);

    if (result.success) {
      const lower = identifier.toLowerCase();
      if (lower.includes('guru') || lower.includes('bambang')) {
        onNavigateTab('assessment');
      } else if (lower.includes('admin') || lower.includes('qaysar')) {
        onNavigateTab('admin');
      } else {
        onNavigateTab('workspace');
      }
    } else {
      setErrorMessage(result.error || 'Identitas atau kata sandi tidak cocok.');
    }
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#101828] font-sans flex flex-col lg:flex-row select-none">
      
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
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#111827] tracking-tight leading-tight">
              Selamat datang kembali.
            </h1>
            <p className="text-sm sm:text-base text-zinc-500 mt-2 font-normal leading-relaxed">
              Masuk ke akun Showcase SMK Telkom Anda untuk melanjutkan.
            </p>
          </div>

          {/* Error Notice */}
          {errorMessage && (
            <div className="mb-6 p-3.5 bg-red-50 border border-red-200/90 rounded-2xl flex items-start gap-3 text-xs text-red-700 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold block">Gagal Masuk</span>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Field 1: Email Address */}
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-zinc-800 mb-2">
                Email Address
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@company.com"
                required
                className="w-full h-12 px-4 bg-[#F3F4F6] hover:bg-[#EEF0F2] focus:bg-white border border-transparent focus:border-[#E52535] rounded-xl text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-4 focus:ring-red-500/10 transition-all font-sans"
              />
            </div>

            {/* Field 2: Password */}
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-zinc-800 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full h-12 pl-4 pr-11 bg-[#F3F4F6] hover:bg-[#EEF0F2] focus:bg-white border border-transparent focus:border-[#E52535] rounded-xl text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-4 focus:ring-red-500/10 transition-all font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors cursor-pointer"
                  title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Row: Ingat saya checkbox & Lupa kata sandi? link */}
            <div className="flex items-center justify-between pt-1 text-xs sm:text-sm">
              <label className="inline-flex items-center gap-2.5 cursor-pointer text-zinc-700 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-[#E52535] rounded-xs border-zinc-300 focus:ring-[#E52535] accent-[#E52535] cursor-pointer"
                />
                <span className="font-medium">Ingat saya</span>
              </label>

              <button
                type="button"
                onClick={() => setIsForgotPasswordOpen(true)}
                className="font-semibold text-[#E52535] hover:underline cursor-pointer"
              >
                Lupa kata sandi?
              </button>
            </div>

            {/* Primary Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] active:scale-[0.99] text-white font-bold text-sm shadow-md shadow-red-500/25 flex items-center justify-center transition-all cursor-pointer disabled:opacity-70 mt-3"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Masuk Akun</span>
              )}
            </button>

            {/* Quick Demo Accounts Selection */}
            <div className="pt-4 mt-4 border-t border-zinc-100">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block mb-2.5">
                Uji Coba Akun Demo (Klik untuk Isi Otomatis):
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier('rizky.syahputra@smktelkom-sda.sch.id');
                    setPassword('123456');
                  }}
                  className="p-2.5 bg-zinc-50 hover:bg-red-50/60 border border-zinc-200 hover:border-[#E52535]/30 rounded-xl text-left transition-all cursor-pointer group"
                >
                  <span className="block text-xs font-bold text-zinc-900 group-hover:text-[#E52535]">Siswa</span>
                  <span className="block text-[10px] text-zinc-500 truncate mt-0.5">Rizky (SIJA)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIdentifier('bambang.s@smktelkom-sda.sch.id');
                    setPassword('123456');
                  }}
                  className="p-2.5 bg-zinc-50 hover:bg-red-50/60 border border-zinc-200 hover:border-[#E52535]/30 rounded-xl text-left transition-all cursor-pointer group"
                >
                  <span className="block text-xs font-bold text-zinc-900 group-hover:text-[#E52535]">Guru</span>
                  <span className="block text-[10px] text-zinc-500 truncate mt-0.5">Bambang, S.T.</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIdentifier('qaysaraqeel71@gmail.com');
                    setPassword('123456');
                  }}
                  className="p-2.5 bg-zinc-50 hover:bg-red-50/60 border border-zinc-200 hover:border-[#E52535]/30 rounded-xl text-left transition-all cursor-pointer group"
                >
                  <span className="block text-xs font-bold text-zinc-900 group-hover:text-[#E52535]">Admin</span>
                  <span className="block text-[10px] text-zinc-500 truncate mt-0.5">Skada Hub</span>
                </button>
              </div>
            </div>
          </form>

        </div>

        {/* Bottom Copyright Notice */}
        <div className="flex items-center justify-between text-xs text-zinc-400 pt-4 border-t border-zinc-100">
          <span>© 2026 SMK Telkom Sidoarjo. Hak Cipta Dilindungi Undang-Undang.</span>
          <button 
            onClick={onBack}
            className="hover:text-[#E52535] transition-colors cursor-pointer font-medium"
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
          className="w-full h-full min-h-[500px] lg:min-h-0 flex-1 rounded-[28px] sm:rounded-[36px] lg:rounded-[40px] relative overflow-hidden flex flex-col justify-between pt-10 sm:pt-14 px-8 sm:px-12 lg:px-14 text-white shadow-2xl"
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
          </div>

        </div>

      </div>

      {/* Forgot Password Help Modal */}
      {isForgotPasswordOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-zinc-200 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsForgotPasswordOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-500 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-red-100 text-[#E52535] flex items-center justify-center mb-4 font-bold">
              <HelpCircle className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-zinc-900 mb-2">
              Bantuan Kata Sandi Akun
            </h3>
            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mb-4">
              Untuk menjaga integritas data portofolio dan raport kejuruan, reset kata sandi dilakukan melalui verifikasi oleh pihak sekolah:
            </p>

            <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-3.5 space-y-2 mb-5 text-xs text-zinc-700">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#E52535] shrink-0 mt-0.5" />
                <span><strong>Siswa:</strong> Hubungi Wali Kelas atau Unit ICT Siakad SMK Telkom Sidoarjo.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#E52535] shrink-0 mt-0.5" />
                <span><strong>Pendidik / Mentor:</strong> Hubungi Koordinator Kurikulum & PjBL Sekolah.</span>
              </div>
            </div>

            <button
              onClick={() => setIsForgotPasswordOpen(false)}
              className="w-full py-2.5 rounded-full bg-[#E52535] text-white text-xs sm:text-sm font-bold hover:bg-[#cf1d2d] transition-colors cursor-pointer shadow-xs"
            >
              Saya Mengerti
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
