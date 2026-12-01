import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Project } from '../types';

interface HeroShowcaseProps {
  heroProject?: Project | undefined;
  onSelectProject?: (project: Project) => void;
  onOpenReportCard?: (project: Project) => void;
  onNavigateExplore: (type: 'projects' | 'students') => void;
}

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  onNavigateExplore
}) => {
  return (
    <section className="relative w-full bg-white overflow-hidden select-none">
      {/* SUBTLE LOW-OPACITY GRID PATTERN (KOTAK-KOTAK MINIMALIS OPACITY RENDAH) */}
      <div 
        className="absolute inset-0 pointer-events-none z-0 bg-grid-subtle"
        style={{
          maskImage: 'radial-gradient(ellipse 90% 80% at 50% 35%, #000 55%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 80% at 50% 35%, #000 55%, transparent 100%)'
        }}
      />

      {/* SUBTLE FLOATING SQUARE PIXELS (OPACITY RENDAH TELKOM MODULAR) */}
      <div className="absolute top-28 left-8 sm:left-20 w-8 h-8 bg-[#E52535]/[0.05] rounded-xs pointer-events-none" />
      <div className="absolute top-48 left-1/4 w-5 h-5 bg-[#101828]/[0.04] rounded-xs pointer-events-none" />
      <div className="absolute top-36 right-1/4 w-7 h-7 bg-[#E52535]/[0.06] rounded-xs pointer-events-none" />
      <div className="absolute bottom-32 right-12 sm:right-24 w-10 h-10 bg-[#E52535]/[0.04] rounded-xs pointer-events-none" />
      <div className="absolute bottom-48 left-12 w-6 h-6 bg-[#101828]/[0.03] rounded-xs pointer-events-none" />

      {/* MAIN HERO CONTAINER (CLEAN FIGMA UI REDESIGN) */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-28 sm:pt-36 lg:pt-40 pb-6 lg:pb-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-14">
          
          {/* LEFT COLUMN: TITLE, HEADLINE, SUBTITLE, CTA & AVATAR BADGES */}
          <div className="w-full lg:w-1/2 flex flex-col justify-center text-left font-sans">
            

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] xl:text-[60px] font-extrabold tracking-[-0.03em] leading-[1.1] text-zinc-900 mb-4 sm:mb-5">
              <span className="text-[#E52535] block">Wujudkan Inovasi,</span>
              <span className="text-zinc-900">Tunjukkan Karyamu</span>
              <span className="block text-zinc-900">pada Dunia!</span>
            </h1>

            {/* Subtitle Description */}
            <p className="text-base sm:text-[17px] text-zinc-500 font-normal leading-[1.65] max-w-md mb-8 sm:mb-10 tracking-[-0.01em]">
              Terhubung, berkembang, dan terus menjadi bagian dari keluarga besar SMK Telkom Sidoarjo.
            </p>

            {/* Action Row: Red Pill Button + Avatars Stack */}
            <div className="flex flex-wrap items-center gap-6 sm:gap-8">
              
              {/* Primary "Jelajah Proyek" Button */}
              <button 
                onClick={() => onNavigateExplore('projects')}
                className="inline-flex items-center gap-3.5 pl-6 pr-2.5 py-2.5 sm:py-3 rounded-full bg-[#E52535] text-white text-sm sm:text-base font-bold tracking-[-0.01em] shadow-md shadow-red-500/20 hover:bg-[#cf1d2d] hover:shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer group"
              >
                <span>Jelajah Proyek</span>
                <span className="w-8 h-8 rounded-full bg-white text-[#E52535] flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-2xs">
                  <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                </span>
              </button>

              {/* Overlapping Avatar Stack with Project Count */}
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-[#E52535] text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white shadow-2xs">
                    TW
                  </div>
                  <div className="w-8 h-8 rounded-full bg-[#FDA29B] text-[#912018] text-[11px] font-bold flex items-center justify-center ring-2 ring-white shadow-2xs">
                    RP
                  </div>
                  <div className="w-8 h-8 rounded-full bg-[#1D2939] text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white shadow-2xs">
                    NS
                  </div>
                </div>
                <span className="text-xs sm:text-sm font-medium text-zinc-600 whitespace-nowrap tracking-tight">
                  <strong className="font-bold text-zinc-900">125+</strong> Project Terupload
                </span>
              </div>

            </div>

          </div>

          {/* RIGHT COLUMN: FULL HERO ILLUSTRATION IMAGE */}
          <div className="w-full lg:w-1/2 flex items-center justify-center lg:justify-end">
            <div className="relative w-full max-w-xl lg:max-w-2xl flex items-center justify-center overflow-hidden rounded-2xl">
              <img 
                src="/assets/aistudio/Image__Siswa_SMK_Telkom_Sidoarjo_Berkarya__bd91c0a9.png" 
                alt="Siswa SMK Telkom Sidoarjo Berkarya" 
                className="w-full h-auto object-cover select-none transition-transform hover:scale-101 duration-300"
              />
            </div>
          </div>

        </div>
      </div>

      {/* RED STEPPED PIXEL GRAPHIC DIVIDER AT BOTTOM OF HERO */}
      <div className="w-full overflow-hidden leading-none select-none pointer-events-none relative z-10 pt-2 pb-0">
        <img 
          src="/assets/aistudio/Image__Telkom_Stepped_Pixel_Graphic_Divider__transform_311df167.png" 
          alt="Telkom Stepped Pixel Graphic Divider" 
          className="w-full h-6 sm:h-10 md:h-12 object-cover object-bottom"
        />
      </div>
    </section>
  );
};

