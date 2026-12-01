import React from 'react';
import { MapPin, Mail, Phone } from 'lucide-react';
import telkomBrandLogo from '../assets/images/assets/aistudio/telkom_schools_brand.png';
import { DTPTickerMarquee } from './DTPTickerMarquee';
import { NavPageTab } from './Navbar';

export interface FooterProps {
  onNavigateTab?: (tab: NavPageTab) => void;
  onOpenAuth?: () => void;
  showMarquee?: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateTab,
  onOpenAuth,
  showMarquee = true
}) => {
  const handleNavClick = (tab: NavPageTab) => {
    if (onNavigateTab) {
      onNavigateTab(tab);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full shrink-0 select-none">
      {/* =========================================================================
          DTP TICKER MARQUEE SECTION (HORIZONTAL RUNNING LOOP STRIP ABOVE FOOTER)
         ========================================================================= */}
      {showMarquee && (
        <DTPTickerMarquee
          onTrackClick={() => {
            handleNavClick('talent-program');
          }}
        />
      )}

      {/* Main Footer matching reference design */}
      <footer className="bg-[#F8F9FA] border-t border-zinc-200/80 text-xs text-zinc-600 no-print w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8">
            
            {/* Column 1: School Profile & Contacts */}
            <div className="lg:col-span-4 space-y-3.5">
              <div className="flex items-center gap-3">
                <img 
                  src="/assets/aistudio/Group_1000010865_7f07bd18.png" 
                  alt="Showcase Skomda" 
                  className="h-10 sm:h-11 w-auto object-contain"
                />
              </div>
              <p className="italic font-bold text-[#E52535] text-sm mt-3 tracking-wide">
                School of Digital Era
              </p>
              <p className="text-xs text-zinc-500 leading-relaxed max-w-sm">
                Institusi pendidikan di bawah naungan Telkom Indonesia yang mencetak talenta digital unggul, berkarakter, dan siap bersaing di tingkat global.
              </p>
              
              <div className="mt-5 space-y-3 pt-1">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#E52535] shrink-0 mt-0.5" />
                  <span className="text-zinc-600 leading-relaxed">
                    Jl. Raya Pecantingan Sekardangan, Kabupaten Sidoarjo, Jawa Timur
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#E52535] shrink-0" />
                  <a 
                    href="mailto:informasi@smktelkom-sda.sch.id" 
                    className="text-zinc-600 hover:text-[#E52535] transition-colors"
                  >
                    informasi@smktelkom-sda.sch.id
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#E52535] shrink-0" />
                  <a 
                    href="tel:08113021919" 
                    className="text-zinc-600 hover:text-[#E52535] transition-colors"
                  >
                    0811-3021-919
                  </a>
                </div>
              </div>
            </div>

            {/* Column 2: Menu Utama */}
            <div className="lg:col-span-2">
              <h4 className="font-bold text-zinc-900 text-sm mb-4">Menu Utama</h4>
              <ul className="space-y-3 text-xs text-zinc-600">
                <li>
                  <button 
                    type="button"
                    onClick={() => handleNavClick('beranda')}
                    className="hover:text-[#E52535] transition-colors cursor-pointer text-left"
                  >
                    Beranda
                  </button>
                </li>
                <li>
                  <button 
                    type="button"
                    onClick={() => handleNavClick('projects')}
                    className="hover:text-[#E52535] transition-colors cursor-pointer text-left"
                  >
                    Proyek Siswa
                  </button>
                </li>
                <li>
                  <button 
                    type="button"
                    onClick={() => handleNavClick('students')}
                    className="hover:text-[#E52535] transition-colors cursor-pointer text-left"
                  >
                    Profil Siswa
                  </button>
                </li>
                <li>
                  <button 
                    type="button"
                    onClick={() => handleNavClick('talent-program')}
                    className="hover:text-[#E52535] transition-colors cursor-pointer text-left"
                  >
                    DTP
                  </button>
                </li>
                <li>
                  <button 
                    type="button"
                    onClick={() => handleNavClick('login')}
                    className="hover:text-[#E52535] transition-colors cursor-pointer text-left"
                  >
                    Masuk
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Aplikasi Siswa */}
            <div className="lg:col-span-2">
              <h4 className="font-bold text-zinc-900 text-sm mb-4">Aplikasi Siswa</h4>
              <ul className="space-y-3 text-xs text-zinc-600">
                <li>
                  <a 
                    href="https://mylms.smktelkom-sda.sch.id" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="hover:text-[#E52535] transition-colors inline-block"
                  >
                    MyLMS
                  </a>
                </li>
                <li>
                  <a 
                    href="https://smktelkom-sda.sch.id" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="hover:text-[#E52535] transition-colors inline-block"
                  >
                    SMK Telkom Sidoarjo
                  </a>
                </li>
                <li>
                  <a 
                    href="https://siakad.smktelkom-sda.sch.id" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="hover:text-[#E52535] transition-colors inline-block"
                  >
                    Siakad
                  </a>
                </li>
                <li>
                  <a 
                    href="https://sigma.smktelkom-sda.sch.id" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="hover:text-[#E52535] transition-colors inline-block"
                  >
                    Sigma
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4: Pengunjung Website */}
            <div className="lg:col-span-2">
              <h4 className="font-bold text-zinc-900 text-sm mb-4">Pengunjung Website</h4>
              <ul className="space-y-3 text-xs text-zinc-600">
                <li className="flex items-center gap-1.5">
                  <span>Pengunjung Hari ini : 46</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span>Pengunjung Bulan ini : 1.243</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span>Pengunjung Tahun ini : 44.620</span>
                </li>
              </ul>
            </div>

            {/* Column 5: Lokasi Sekolah */}
            <div className="lg:col-span-2">
              <h4 className="font-bold text-zinc-900 text-sm mb-3">Lokasi Sekolah</h4>
              <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#EBECEF] border border-zinc-200/90 relative shadow-2xs group">
                <iframe
                  title="Lokasi SMK Telkom Sidoarjo"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3956.273617304193!2d112.72120027588383!3d-7.434937292576023!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd7e6ae5c404eb5%3A0x6fbbf562e245a49!2sSMK%20Telkom%20Sidoarjo!5e0!3m2!1sid!2sid!4v1700000000000!5m2!1sid!2sid"
                  className="w-full h-full border-0 grayscale-[25%] group-hover:grayscale-0 transition-all duration-300"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <a 
                href="https://maps.google.com/?q=SMK+Telkom+Sidoarjo" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-block text-xs font-semibold text-[#E52535] hover:underline mt-2.5"
              >
                Buka di Google Maps
              </a>
            </div>

          </div>

          {/* Bottom Sub-Footer / Copyright Row */}
          <div className="border-t border-zinc-200/80 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
            <p>
              © 2026 <span className="font-semibold text-[#E52535]">SMK Telkom Sidoarjo</span>. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <a href="#privacy" className="hover:text-zinc-900 transition-colors">Privacy Policy</a>
              <a href="#terms" className="hover:text-zinc-900 transition-colors">Terms</a>
              <a href="#support" className="hover:text-zinc-900 transition-colors">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
