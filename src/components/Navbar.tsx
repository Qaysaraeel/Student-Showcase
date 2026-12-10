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

            {/* 9 DTP Categories Sub-Navigation Dropdown */}
            {isProgramDropdownOpen && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-4 w-[680px] z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="bg-white border border-zinc-200 rounded-panel p-3 shadow-[0_24px_60px_-20px_rgba(16,24,40,0.25)]">
                  <div className="grid grid-cols-3 gap-1">
                    {projectCategories.map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <button
                          key={cat.label}
                          onClick={() => handleDtpCategoryClick(cat.label)}
                          className="group w-full text-left p-3 rounded-card flex items-start gap-3 transition-colors cursor-pointer hover:bg-zinc-50"
                        >
                          <span className="w-9 h-9 rounded-card bg-brand-subtle text-brand group-hover:bg-brand group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                            <Icon className="w-5 h-5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-zinc-900 leading-snug">{cat.label}</span>
                            <span className="block mt-0.5 text-xs text-zinc-500">{cat.hint}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-2 pt-3 px-3 pb-1 border-t border-zinc-100 flex items-center justify-between gap-4">
                    <p className="text-xs text-zinc-500">9 konsentrasi keahlian siswa SMK Telkom Sidoarjo.</p>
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
            )}
          </div>

        </div>

        {/* Right Action: Exact Red Pill Masuk Button / User Profile Menu */}
        <div className="flex items-center gap-2">
          {currentUser ? (
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="inline-flex items-center gap-2 text-xs font-semibold pl-2 pr-3 py-1.5 bg-zinc-100/90 text-zinc-800 border border-zinc-200/80 rounded-full hover:bg-zinc-200/80 transition-all cursor-pointer shadow-xs hover:shadow-sm"
              >
                <div className="w-6 h-6 rounded-full bg-brand text-white font-bold flex items-center justify-center text-xs">
                  {currentUser.displayName ? currentUser.displayName.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="truncate max-w-[100px] sm:max-w-[120px] font-bold">{currentUser.displayName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-3 w-60 bg-white/95 backdrop-blur-xl border border-zinc-200/90 rounded-panel p-2.5 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150 font-sans ring-1 ring-black/5">
                  <div className="px-3 py-2 border-b border-zinc-100 mb-1.5 bg-zinc-50/80 rounded-card">
                    <p className="text-xs font-bold text-zinc-900 truncate">{currentUser.displayName}</p>
                    <p className="text-xs text-zinc-500 truncate">{currentUser.email}</p>
                  </div>

                  {(() => {
                    const currentRole = userProfile?.role || activePersona?.role || activeRole || 'siswa';
                    const isAdmin = currentRole === 'admin';
                    const isGuru = currentRole === 'guru';

                    if (isAdmin) {
                      return (
                        <button
                          onClick={() => {
                            setActiveRole('admin');
                            setCurrentTab('admin');
                            setIsUserMenuOpen(false);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full text-left px-3 py-2 text-xs text-zinc-700 hover:bg-brand-subtle hover:text-brand rounded-card flex items-center gap-2.5 cursor-pointer font-medium transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-brand" />
                          <span className="font-bold">Dashboard Admin</span>
                        </button>
                      );
                    }

                    if (isGuru) {
                      return (
                        <button
                          onClick={() => {
                            setActiveRole('guru');
                            setCurrentTab('assessment');
                            setIsUserMenuOpen(false);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full text-left px-3 py-2 text-xs text-zinc-700 hover:bg-brand-subtle hover:text-brand rounded-card flex items-center gap-2.5 cursor-pointer font-medium transition-colors"
                        >
                          <UserCheck className="w-4 h-4 text-emerald-600" />
                          <span className="font-bold">Portal Guru</span>
                        </button>
                      );
                    }

                    // Default: Siswa role
                    return (
                      <>
                        <button
                          onClick={() => {
                            setActiveRole('siswa');
                            setCurrentTab('workspace');
                            setIsUserMenuOpen(false);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full text-left px-3 py-2 text-xs text-zinc-700 hover:bg-brand-subtle hover:text-brand rounded-card flex items-center gap-2.5 cursor-pointer font-medium transition-colors"
                        >
                          <GraduationCap className="w-4 h-4 text-blue-600" />
                          <span className="font-bold">Ruang Siswa</span>
                        </button>

                        {onOpenCVModal && (
                          <button
                            onClick={() => {
                              onOpenCVModal();
                              setIsUserMenuOpen(false);
                            }}
                            className="w-full text-left px-3 py-2 text-xs text-zinc-700 hover:bg-brand-subtle hover:text-brand rounded-card flex items-center gap-2.5 cursor-pointer font-medium transition-colors"
                          >
                            <FileText className="w-4 h-4 text-zinc-500" />
                            <span className="font-bold">Lihat CV Profile</span>
                          </button>
                        )}
                      </>
                    );
                  })()}

                  <div className="pt-1 mt-1 border-t border-zinc-100">
                    <button
                      onClick={() => {
                        signOut();
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-card flex items-center gap-2.5 font-bold cursor-pointer transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar Account</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => handleNavClick('login')}
              className="inline-flex items-center gap-2.5 pl-4 sm:pl-5 pr-1.5 py-1.5 bg-gradient-to-r from-brand to-[#c81e2c] text-white rounded-full hover:from-[#d11f2e] hover:to-[#b01724] transition-all shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95 group cursor-pointer"
            >
              <span className="font-bold text-xs sm:text-sm tracking-tight">Masuk</span>
              <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white text-brand flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-sm">
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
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
