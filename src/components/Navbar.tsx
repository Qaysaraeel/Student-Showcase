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
    signInWithGoogle, 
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
    { label: 'Software Developer', icon: PixelSoftwareDeveloperIcon },
    { label: 'Internet of Things', icon: PixelIoTIcon },
    { label: 'Digital Marketing', icon: PixelDigitalMarketingIcon },
    { label: 'Visual Communication Designer', icon: PixelVisualDesignIcon },
    { label: 'Artificial Intelligence', icon: PixelAIIcon },
    { label: 'Cloud Engineer', icon: PixelCloudIcon },
    { label: 'Cyber Security', icon: PixelCyberSecurityIcon },
    { label: 'System Administrator', icon: PixelSystemAdminIcon },
    { label: 'Network Infrastructure', icon: PixelNetworkInfrastructureIcon }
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
                ? 'text-[#E52535] font-semibold'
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
                ? 'text-[#E52535] font-semibold'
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
                ? 'text-[#E52535] font-semibold'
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
                ? 'text-[#E52535] font-semibold'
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
                  ? 'text-[#E52535] font-semibold'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <span>Digital Talent Program</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isProgramDropdownOpen ? 'rotate-180 text-[#E52535]' : 'text-zinc-400'}`} />
            </button>

            {/* 9 DTP Categories Sub-Navigation Dropdown */}
            {isProgramDropdownOpen && (
              <div className="absolute top-full -left-12 sm:-left-16 pt-3 w-80 sm:w-88 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="bg-white/95 backdrop-blur-xl border border-zinc-200/90 rounded-2xl p-2.5 shadow-2xl ring-1 ring-black/5">
                  <div className="px-3 py-2 mb-1.5 border-b border-zinc-100 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#E52535]" />
                      <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                        9 Kategori Konsentrasi DTP
                      </span>
                    </div>
                    <span className="font-mono text-[10px] bg-[#FEF3F2] text-[#E52535] px-2 py-0.5 rounded-full font-bold border border-red-100">
                      Skomda
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-1 max-h-[75vh] overflow-y-auto pr-1">
                    {projectCategories.map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <button
                          key={cat.label}
                          onClick={() => handleDtpCategoryClick(cat.label)}
                          className="w-full text-left px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-[#FEF3F2] hover:text-[#E52535] rounded-xl flex items-center gap-3 transition-all cursor-pointer group"
                        >
                          <div className="w-7 h-7 rounded-lg bg-zinc-100 group-hover:bg-[#E52535] text-zinc-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors shadow-xs">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="truncate font-bold text-zinc-800 group-hover:text-[#E52535]">{cat.label}</span>
                            <span className="text-[10px] text-zinc-400 group-hover:text-[#E52535]/80 font-normal">Keahlian & Produk Siswa</span>
                          </div>
                        </button>
                      );
                    })}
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
                <div className="w-6 h-6 rounded-full bg-[#E52535] text-white font-bold flex items-center justify-center text-[10px]">
                  {currentUser.displayName ? currentUser.displayName.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="truncate max-w-[100px] sm:max-w-[120px] font-bold">{currentUser.displayName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-3 w-60 bg-white/95 backdrop-blur-xl border border-zinc-200/90 rounded-2xl p-2.5 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150 font-sans ring-1 ring-black/5">
                  <div className="px-3 py-2 border-b border-zinc-100 mb-1.5 bg-zinc-50/80 rounded-xl">
                    <p className="text-xs font-bold text-zinc-900 truncate">{currentUser.displayName}</p>
                    <p className="text-[11px] text-zinc-500 truncate">{currentUser.email}</p>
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
                          className="w-full text-left px-3 py-2 text-xs text-zinc-700 hover:bg-[#FEF3F2] hover:text-[#E52535] rounded-xl flex items-center gap-2.5 cursor-pointer font-medium transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#E52535]" />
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
                          className="w-full text-left px-3 py-2 text-xs text-zinc-700 hover:bg-[#FEF3F2] hover:text-[#E52535] rounded-xl flex items-center gap-2.5 cursor-pointer font-medium transition-colors"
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
                          className="w-full text-left px-3 py-2 text-xs text-zinc-700 hover:bg-[#FEF3F2] hover:text-[#E52535] rounded-xl flex items-center gap-2.5 cursor-pointer font-medium transition-colors"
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
                            className="w-full text-left px-3 py-2 text-xs text-zinc-700 hover:bg-[#FEF3F2] hover:text-[#E52535] rounded-xl flex items-center gap-2.5 cursor-pointer font-medium transition-colors"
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
                      className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-xl flex items-center gap-2.5 font-bold cursor-pointer transition-colors"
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
              className="inline-flex items-center gap-2.5 pl-4 sm:pl-5 pr-1.5 py-1.5 bg-gradient-to-r from-[#E52535] to-[#c81e2c] text-white rounded-full hover:from-[#d11f2e] hover:to-[#b01724] transition-all shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95 group cursor-pointer"
            >
              <span className="font-bold text-xs sm:text-sm tracking-tight">Masuk</span>
              <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white text-[#E52535] flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-sm">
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
        <div className="md:hidden mt-2 max-w-6xl mx-auto bg-white/95 backdrop-blur-xl border border-zinc-200/90 rounded-3xl p-4 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200 font-sans pointer-events-auto">
          <div className="flex flex-col gap-1.5">
            <button
              onClick={() => handleNavClick('beranda')}
              className={`w-full text-left px-4 py-2.5 rounded-2xl text-sm font-bold transition-all ${
                currentTab === 'beranda'
                  ? 'bg-[#FEF3F2] text-[#E52535] shadow-xs'
                  : 'text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              Beranda
            </button>
            <button
              onClick={() => handleNavClick('projects')}
              className={`w-full text-left px-4 py-2.5 rounded-2xl text-sm font-bold transition-all ${
                currentTab === 'projects'
                  ? 'bg-[#FEF3F2] text-[#E52535] shadow-xs'
                  : 'text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              Proyek
            </button>
            <button
              onClick={() => handleNavClick('students')}
              className={`w-full text-left px-4 py-2.5 rounded-2xl text-sm font-bold transition-all ${
                currentTab === 'students'
                  ? 'bg-[#FEF3F2] text-[#E52535] shadow-xs'
                  : 'text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              Siswa
            </button>
            <button
              onClick={() => handleNavClick('prestasi')}
              className={`w-full text-left px-4 py-2.5 rounded-2xl text-sm font-bold transition-all ${
                currentTab === 'prestasi'
                  ? 'bg-[#FEF3F2] text-[#E52535] shadow-xs'
                  : 'text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              Prestasi
            </button>

            <div className="pt-1 border-t border-zinc-100 mt-1">
              <button
                onClick={() => handleNavClick('talent-program')}
                className={`w-full text-left px-4 py-2.5 rounded-2xl text-sm font-bold transition-all ${
                  currentTab === 'talent-program'
                    ? 'bg-[#FEF3F2] text-[#E52535] shadow-xs'
                    : 'text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                Digital Talent Program
              </button>
              <div className="pl-3 pr-1 my-2 space-y-1 border-l-2 border-[#E52535]/30 ml-4 max-h-60 overflow-y-auto">
                {projectCategories.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.label}
                      onClick={() => handleDtpCategoryClick(cat.label)}
                      className="w-full text-left px-3 py-2 text-xs text-zinc-700 hover:text-[#E52535] font-semibold flex items-center gap-2.5 transition-colors rounded-xl hover:bg-red-50/50"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#E52535] shrink-0" />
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
