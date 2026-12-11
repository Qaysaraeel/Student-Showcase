import React, { useState, useRef, useEffect } from 'react';
import { 
  ChevronDown, 
  LogOut,
  FileText,
  GraduationCap,
  UserCheck,
  SlidersHorizontal,
  Menu,
  X,
  ArrowUpRight,
  Layers,
  Sparkles,
  Smartphone,
  Globe,
  Cpu,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import telkomBrandLogo from '../assets/images/assets/aistudio/telkom_schools_brand.png';
import { 
  PixelSoftwareDeveloperIcon,
  PixelIoTIcon,
  PixelDigitalMarketingIcon,
  PixelVisualDesignIcon,
  PixelAIIcon,
  PixelCloudIcon,
  PixelCyberSecurityIcon,
  PixelSystemAdminIcon,
  PixelNetworkInfrastructureIcon,
  PixelFolderIcon
} from './PixelIcons';
import { DtpPixelArt } from './dtp/DtpPixelArt';

export type NavPageTab = 'beranda' | 'projects' | 'students' | 'prestasi' | 'talent-program' | 'workspace' | 'assessment' | 'admin' | 'login' | 'submit-project' | 'ai-chat';

interface NavbarProps {
  currentTab: NavPageTab;
  setCurrentTab: (tab: NavPageTab) => void;
  onOpenSubmitModal: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenCVModal?: () => void;
  onSelectDtpCategory?: (code: string) => void;
}

const dtpLabelToCodeMap: Record<string, string> = {
  'Visual Communication Designer': 'VCD',
  'Digital Marketing': 'DM',
  'Artificial Intelligence': 'AI',
  'Software Developer': 'SD',
  'Cloud Engineer': 'CE',
  'Cyber Security': 'CS',
  'System Administrator': 'SA',
  'Internet of Things': 'IoT',
  'Network Infrastructure': 'NI'
};

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  setSearchQuery,
  onOpenCVModal,
  onSelectDtpCategory
}) => {
  const { 
    currentUser, 
    userProfile,
    activePersona,
    activeRole,
    setActiveRole, 
    signOut 
  } = useAuth();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProjectsDropdownOpen, setIsProjectsDropdownOpen] = useState(false);
  const [isProgramDropdownOpen, setIsProgramDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const projectsDropdownRef = useRef<HTMLDivElement>(null);
  const programDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentTab]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (projectsDropdownRef.current && !projectsDropdownRef.current.contains(e.target as Node)) {
        setIsProjectsDropdownOpen(false);
      }
      if (programDropdownRef.current && !programDropdownRef.current.contains(e.target as Node)) {
        setIsProgramDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (tab: NavPageTab) => {
    setCurrentTab(tab);
    setIsMobileMenuOpen(false);
    setIsProjectsDropdownOpen(false);
    setIsProgramDropdownOpen(false);
    
    if (tab === 'prestasi' && currentTab === 'beranda') {
      const element = document.getElementById('prestasi');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDtpCategoryClick = (categoryLabel: string) => {
    const code = dtpLabelToCodeMap[categoryLabel] || 'VCD';
    setIsProgramDropdownOpen(false);
    setIsMobileMenuOpen(false);

    if (onSelectDtpCategory) {
      onSelectDtpCategory(code);
    } else {
      handleNavClick('talent-program');
    }
  };

  const [dtpPreview, setDtpPreview] = useState('Visual Communication Designer');
  const projectCategories = [
    { label: 'Visual Communication Designer', hint: 'Identitas visual & UI', icon: PixelVisualDesignIcon },
    { label: 'Digital Marketing', hint: 'Konten, SEO & kampanye', icon: PixelDigitalMarketingIcon },
    { label: 'Artificial Intelligence', hint: 'Model & otomasi cerdas', icon: PixelAIIcon },
    { label: 'Software Developer', hint: 'Aplikasi web & mobile', icon: PixelSoftwareDeveloperIcon },
    { label: 'Cloud Engineer', hint: 'Infrastruktur & deployment', icon: PixelCloudIcon },
    { label: 'Cyber Security', hint: 'Keamanan sistem & data', icon: PixelCyberSecurityIcon },
    { label: 'System Administrator', hint: 'Server & otomasi sistem', icon: PixelSystemAdminIcon },
    { label: 'Internet of Things', hint: 'Perangkat & sensor pintar', icon: PixelIoTIcon },
    { label: 'Network Infrastructure', hint: 'Jaringan & topologi', icon: PixelNetworkInfrastructureIcon }
  ];

  const isScrollablePage = currentTab === 'projects' || currentTab === 'students';

  return (
    <header className="fixed top-4 sm:top-5 left-0 right-0 z-50 px-3 sm:px-6 no-print select-none">
      <div>
        <nav 
          className={`max-w-6xl mx-auto rounded-full px-5 sm:px-8 py-2.5 sm:py-3 flex items-center justify-between font-sans bg-white/95 backdrop-blur-md border border-zinc-200/70 transition-shadow duration-300 pointer-events-auto ${
            isScrolled ? 'shadow-[0_12px_40px_rgba(0,0,0,0.08)]' : 'shadow-[0_8px_30px_rgba(0,0,0,0.06)]'
          }`}
        >
        
        {/* Left: Official Brand Logo & Name (SMK Telkom Sidoarjo) */}
        <div 
          onClick={() => handleNavClick('beranda')}
          className="flex items-center cursor-pointer shrink-0 group transition-transform hover:scale-101"
        >
          <img 
            src="/assets/aistudio/Group_1000010865_7f07bd18.png" 
            alt="Showcase Skomda" 
            className="h-8 sm:h-9 w-auto object-contain select-none"
          />
        </div>

        {/* Center: Exact Navigation Links (Beranda, Proyek, Siswa, Prestasi, DTP) */}
        <div className="hidden md:flex items-center gap-7 lg:gap-9 text-sm font-medium">
          
          {/* 1. Beranda */}
          <button
            onClick={() => handleNavClick('beranda')}
            className={`transition-colors cursor-pointer ${
              currentTab === 'beranda'
                ? 'text-brand font-semibold'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Beranda
          </button>

          {/* 2. Proyek */}
          <button
            onClick={() => handleNavClick('projects')}
            className={`transition-colors cursor-pointer ${
              currentTab === 'projects'
                ? 'text-brand font-semibold'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Proyek
          </button>

          {/* 3. Siswa */}
          <button
            onClick={() => handleNavClick('students')}
            className={`transition-colors cursor-pointer ${
              currentTab === 'students'
                ? 'text-brand font-semibold'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Siswa
          </button>

          {/* 4. Prestasi */}
          <button
            onClick={() => handleNavClick('prestasi')}
            className={`transition-colors cursor-pointer ${
              currentTab === 'prestasi'
                ? 'text-brand font-semibold'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Prestasi
          </button>

          {/* 5. Digital Talent Program with Dropdown Chevron ⌄ */}
          <div 
            className="relative" 
            ref={programDropdownRef}
            onMouseEnter={() => setIsProgramDropdownOpen(true)}
            onMouseLeave={() => setIsProgramDropdownOpen(false)}
          >
            <button
              onClick={() => handleNavClick('talent-program')}
              className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                currentTab === 'talent-program'
                  ? 'text-brand font-semibold'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <span>Digital Talent Program</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isProgramDropdownOpen ? 'rotate-180 text-brand' : 'text-zinc-400'}`} />
            </button>

            {/* 9 DTP Categories Sub-Navigation: a pixel mega menu with a live preview of the hovered track */}
            {isProgramDropdownOpen && (() => {
              const preview = projectCategories.find((c) => c.label === dtpPreview) || projectCategories[0];
              const previewCode = dtpLabelToCodeMap[preview.label] || 'VCD';
              return (
                <div className="absolute top-full left-1/2 -translate-x-1/2 pt-4 w-[760px] z-50">
                  <div className="dtp-menu bg-white border-2 border-zinc-900 p-2 flex gap-2" style={{ boxShadow: '6px 6px 0 #1b1d24' }}>
                    {/* Preview */}
                    <div className="hero-panel relative w-[230px] shrink-0 overflow-hidden p-4 flex flex-col text-white" style={{ animation: 'none' }}>
                      <div className="hero-grid absolute inset-0" aria-hidden />
                      <span className="relative self-start px-2 py-0.5 bg-zinc-900 font-mono text-[11px] font-bold tracking-wider">{previewCode}</span>
                      <div key={previewCode} className="relative mt-3 mx-auto w-[120px] h-[120px] bg-white p-1.5 hero-pop">
                        <DtpPixelArt code={previewCode} />
                      </div>
                      <p className="relative mt-3 text-base font-bold leading-snug">{preview.label}</p>
                      <p className="relative mt-0.5 text-xs text-white/80">{preview.hint}</p>
                      <button
                        onClick={() => handleDtpCategoryClick(preview.label)}
                        className="btn-pixel btn-pixel--light relative mt-auto pt-4 inline-flex self-start cursor-pointer"
                      >
                        <span className="btn-pixel-face inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold">
                          Buka program <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    </div>
                    {/* Tracks */}
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="grid grid-cols-2 gap-1 p-1">
                        {projectCategories.map((cat, i) => {
                          const Icon = cat.icon;
                          const active = cat.label === preview.label;
                          return (
                            <button
                              key={cat.label}
                              onClick={() => handleDtpCategoryClick(cat.label)}
                              onMouseEnter={() => setDtpPreview(cat.label)}
                              onFocus={() => setDtpPreview(cat.label)}
                              style={{ animationDelay: `${i * 30}ms` }}
                              className={`dtp-menu-item group w-full text-left px-2.5 py-2 flex items-center gap-3 cursor-pointer transition-colors ${active ? 'bg-zinc-900 text-white' : 'hover:bg-zinc-100 text-zinc-900'}`}
                            >
                              <span className={`w-8 h-8 flex items-center justify-center shrink-0 ${active ? 'bg-brand text-white' : 'bg-brand-subtle text-brand'}`}>
                                <Icon className="w-5 h-5" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-[13px] font-semibold leading-tight">{cat.label}</span>
                                <span className={`block mt-0.5 font-mono text-[10px] ${active ? 'text-white/60' : 'text-zinc-400'}`}>{dtpLabelToCodeMap[cat.label]}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-auto mx-1 mb-1 pt-2.5 px-1.5 border-t-2 border-dashed border-zinc-200 flex items-center justify-between gap-4">
                        <p className="text-xs text-zinc-500">9 konsentrasi keahlian sejak kelas X.</p>
                        <button
                          onClick={() => handleNavClick('talent-program')}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900 hover:text-brand transition-colors cursor-pointer"
                        >
                          Lihat semua program
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

        </div>

        {/* Right Action: Exact Red Pill Masuk Button / User Profile Menu */}
        <div className="flex items-center gap-2">
          {currentUser ? (
            <div className="relative" ref={userMenuRef}>
              {(() => {
                const currentRole = userProfile?.role || activePersona?.role || activeRole || 'siswa';
                const name = currentUser.displayName || 'Pengguna';
                const initials = name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
                const go = (role: 'admin' | 'guru' | 'siswa', tab: NavPageTab) => {
                  setActiveRole(role);
                  setCurrentTab(tab);
                  setIsUserMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                };
                const items =
                  currentRole === 'admin'
                    ? [{ label: 'Pusat Kontrol', hint: 'Kelola akun, moderasi, dan beranda', icon: ShieldCheck, onClick: () => go('admin', 'admin') }]
                    : currentRole === 'guru'
                      ? [{ label: 'Portal Guru', hint: 'Nilai karya dan validasi prestasi', icon: UserCheck, onClick: () => go('guru', 'assessment') }]
                      : [
                          { label: 'Ruang Siswa', hint: 'Karya, prestasi, dan profil kamu', icon: GraduationCap, onClick: () => go('siswa', 'workspace') },
                          ...(onOpenCVModal ? [{ label: 'Lihat CV', hint: 'CV utama yang dilihat guru & DUDI', icon: FileText, onClick: () => { onOpenCVModal(); setIsUserMenuOpen(false); } }] : [])
                        ];
                const roleLabel = currentRole === 'admin' ? 'Admin' : currentRole === 'guru' ? 'Guru' : 'Siswa';
                return (
                  <>
                    <button
                      onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                      aria-expanded={isUserMenuOpen}
                      className={`inline-flex items-center gap-2 h-10 pl-1 pr-3 rounded-full border text-sm font-semibold text-zinc-900 transition-colors cursor-pointer ${isUserMenuOpen ? 'bg-zinc-100 border-zinc-300' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}
                    >
                      <span className="w-8 h-8 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center" aria-hidden="true">{initials}</span>
                      <span className="truncate max-w-[100px] sm:max-w-[140px]">{name}</span>
                      <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isUserMenuOpen && (
                      <div className="absolute right-0 top-full pt-3 w-80 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                        <div className="bg-white border border-zinc-200 rounded-panel p-2 shadow-[0_24px_60px_-20px_rgba(16,24,40,0.25)]">
                          <div className="flex items-center gap-3 p-3">
                            <span className="w-11 h-11 rounded-full bg-brand text-white text-sm font-bold flex items-center justify-center shrink-0" aria-hidden="true">{initials}</span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-zinc-900 truncate">{name}</p>
                              <p className="text-xs text-zinc-500 truncate">{currentUser.email}</p>
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-brand-subtle text-brand text-xs font-medium shrink-0">{roleLabel}</span>
                          </div>

                          <div className="mt-1 pt-1 border-t border-zinc-100">
                            {items.map((it) => {
                              const Icon = it.icon;
                              return (
                                <button
                                  key={it.label}
                                  onClick={it.onClick}
                                  className="group w-full text-left p-3 rounded-card flex items-center gap-3 hover:bg-zinc-50 transition-colors cursor-pointer"
                                >
                                  <span className="w-9 h-9 rounded-card bg-zinc-100 text-zinc-700 group-hover:bg-brand group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                                    <Icon className="w-[18px] h-[18px]" />
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-semibold text-zinc-900">{it.label}</span>
                                    <span className="block text-xs text-zinc-500 truncate">{it.hint}</span>
                                  </span>
                                  <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
                                </button>
                              );
                            })}
                          </div>

                          <div className="mt-1 pt-1 border-t border-zinc-100">
                            <button
                              onClick={() => {
                                signOut();
                                setIsUserMenuOpen(false);
                              }}
                              className="w-full text-left px-3 py-2.5 rounded-card flex items-center gap-3 text-sm font-medium text-zinc-600 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                            >
                              <LogOut className="w-4 h-4" />
                              Keluar
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          ) : (
            <button
              onClick={() => handleNavClick('login')}
              className="btn-pixel inline-flex cursor-pointer"
            >
              <span className="btn-pixel-face inline-flex items-center gap-2.5 pl-4 sm:pl-5 pr-1.5 py-1.5 text-white">
                <span className="font-bold text-xs sm:text-sm tracking-tight">Masuk</span>
                <span className="btn-pixel-chip w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center">
                  <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
              </span>
            </button>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-full text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100/80 transition-colors"
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </nav>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden mt-2 max-w-6xl mx-auto bg-white/95 backdrop-blur-xl border border-zinc-200/90 rounded-panel p-4 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200 font-sans pointer-events-auto">
          <div className="flex flex-col gap-1.5">
            <button
              onClick={() => handleNavClick('beranda')}
              className={`w-full text-left px-4 py-2.5 rounded-panel text-sm font-bold transition-all ${
                currentTab === 'beranda'
                  ? 'bg-brand-subtle text-brand shadow-xs'
                  : 'text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              Beranda
            </button>
            <button
              onClick={() => handleNavClick('projects')}
              className={`w-full text-left px-4 py-2.5 rounded-panel text-sm font-bold transition-all ${
                currentTab === 'projects'
                  ? 'bg-brand-subtle text-brand shadow-xs'
                  : 'text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              Proyek
            </button>
            <button
              onClick={() => handleNavClick('students')}
              className={`w-full text-left px-4 py-2.5 rounded-panel text-sm font-bold transition-all ${
                currentTab === 'students'
                  ? 'bg-brand-subtle text-brand shadow-xs'
                  : 'text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              Siswa
            </button>
            <button
              onClick={() => handleNavClick('prestasi')}
              className={`w-full text-left px-4 py-2.5 rounded-panel text-sm font-bold transition-all ${
                currentTab === 'prestasi'
                  ? 'bg-brand-subtle text-brand shadow-xs'
                  : 'text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              Prestasi
            </button>

            <div className="pt-1 border-t border-zinc-100 mt-1">
              <button
                onClick={() => handleNavClick('talent-program')}
                className={`w-full text-left px-4 py-2.5 rounded-panel text-sm font-bold transition-all ${
                  currentTab === 'talent-program'
                    ? 'bg-brand-subtle text-brand shadow-xs'
                    : 'text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                Digital Talent Program
              </button>
              <div className="pl-3 pr-1 my-2 space-y-1 border-l-2 border-brand/30 ml-4 max-h-60 overflow-y-auto">
                {projectCategories.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.label}
                      onClick={() => handleDtpCategoryClick(cat.label)}
                      className="w-full text-left px-3 py-2 text-xs text-zinc-700 hover:text-brand font-semibold flex items-center gap-2.5 transition-colors rounded-card hover:bg-red-50/50"
                    >
                      <Icon className="w-3.5 h-3.5 text-brand shrink-0" />
                      <span className="truncate">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </header>
  );
};
