import React from 'react';
import { MapPin, Mail, Phone, Instagram, Youtube, Linkedin, Facebook } from 'lucide-react';
import telkomBrandLogo from '../assets/images/assets/aistudio/telkom_schools_brand.png';
import { DTPTickerMarquee } from './DTPTickerMarquee';
import { NavPageTab } from './Navbar';

// shortcut: sample social links, replace with the school's official accounts before launch.
const SOCIALS = [
  { label: 'Instagram', href: 'https://instagram.com/smktelkomsidoarjo', icon: Instagram },
  { label: 'YouTube', href: 'https://youtube.com/@smktelkomsidoarjo', icon: Youtube },
  { label: 'LinkedIn', href: 'https://linkedin.com/school/smktelkomsidoarjo', icon: Linkedin },
  { label: 'Facebook', href: 'https://facebook.com/smktelkomsidoarjo', icon: Facebook }
];

export interface FooterProps {
  onNavigateTab?: (tab: NavPageTab) => void;
  onOpenAuth?: () => void;
  showMarquee?: boolean;
  /** Rendered standing on top of the marquee strip (e.g. a student's pixel agent). */
  stroller?: React.ReactNode;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateTab,
  onOpenAuth,
  showMarquee = true,
  stroller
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
        <div className="relative">
          {stroller}
          <DTPTickerMarquee
            onTrackClick={() => {
              handleNavClick('talent-program');
            }}
          />
        </div>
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
              <p className="italic font-bold text-brand text-sm mt-3 tracking-wide">
                School of Digital Era
              </p>
              <p className="text-xs text-zinc-500 leading-relaxed max-w-sm">
                Institusi pendidikan di bawah naungan Telkom Indonesia yang mencetak talenta digital unggul, berkarakter, dan siap bersaing di tingkat global.
              </p>
              
              <div className="mt-5 space-y-3 pt-1">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                  <span className="text-zinc-600 leading-relaxed">
                    Jl. Raya Pecantingan Sekardangan, Kabupaten Sidoarjo, Jawa Timur
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-brand shrink-0" />
                  <a 
                    href="mailto:informasi@smktelkom-sda.sch.id" 
                    className="text-zinc-600 hover:text-brand transition-colors"
                  >
                    informasi@smktelkom-sda.sch.id
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-brand shrink-0" />
                  <a 
                    href="tel:08113021919" 
                    className="text-zinc-600 hover:text-brand transition-colors"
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
                    className="hover:text-brand transition-colors cursor-pointer text-left"
                  >
                    Beranda
                  </button>
                </li>
                <li>
                  <button 
                    type="button"
                    onClick={() => handleNavClick('projects')}
                    className="hover:text-brand transition-colors cursor-pointer text-left"
                  >
                    Proyek Siswa
                  </button>
                </li>
                <li>
                  <button 
                    type="button"
                    onClick={() => handleNavClick('students')}
                    className="hover:text-brand transition-colors cursor-pointer text-left"
                  >
                    Profil Siswa
                  </button>
                </li>
                <li>
                  <button 
                    type="button"
                    onClick={() => handleNavClick('talent-program')}
                    className="hover:text-brand transition-colors cursor-pointer text-left"
                  >
                    DTP
                  </button>
                </li>
                <li>
                  <button 
                    type="button"
                    onClick={() => handleNavClick('login')}
                    className="hover:text-brand transition-colors cursor-pointer text-left"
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
                    className="hover:text-brand transition-colors inline-block"
                  >
                    MyLMS
                  </a>
                </li>
                <li>
                  <a 
                    href="https://smktelkom-sda.sch.id" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="hover:text-brand transition-colors inline-block"
                  >
                    SMK Telkom Sidoarjo
                  </a>
                </li>
                <li>
                  <a 
                    href="https://siakad.smktelkom-sda.sch.id" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="hover:text-brand transition-colors inline-block"
                  >
                    Siakad
                  </a>
                </li>
                <li>
                  <a 
                    href="https://sigma.smktelkom-sda.sch.id" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="hover:text-brand transition-colors inline-block"
                  >
                    Sigma
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4: Ikuti Kami */}
            <div className="lg:col-span-2">
              <h4 className="font-bold text-zinc-900 text-sm mb-4">Ikuti Kami</h4>
              <ul className="space-y-2.5 text-xs text-zinc-600">
                {SOCIALS.map(({ label, href, icon: Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2.5 hover:text-brand transition-colors">
                      <span className="w-7 h-7 grid place-items-center bg-white border-2 border-zinc-900 text-zinc-900 group-hover:bg-brand group-hover:text-white transition-colors" style={{ boxShadow: '2px 2px 0 #1b1d24' }}>
                        <Icon className="w-3.5 h-3.5" aria-hidden />
                      </span>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 5: Lokasi Sekolah */}
            <div className="lg:col-span-2">
              <h4 className="font-bold text-zinc-900 text-sm mb-3">Lokasi Sekolah</h4>
              <div className="w-full aspect-[4/3] rounded-panel overflow-hidden bg-[#EBECEF] border border-zinc-200/90 relative shadow-2xs group">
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
                className="inline-block text-xs font-semibold text-brand hover:underline mt-2.5"
              >
                Buka di Google Maps
              </a>
            </div>

          </div>

          {/* Bottom Sub-Footer / Copyright Row */}
          <div className="border-t border-zinc-200/80 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
            <p>
              © 2026 <span className="font-semibold text-brand">SMK Telkom Sidoarjo</span>. All rights reserved.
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
