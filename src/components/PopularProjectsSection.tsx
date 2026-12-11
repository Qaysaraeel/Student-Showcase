import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Project } from '../types';
import { GridHover } from './GridHover';
import { PICK_SLOTS, pickedProjects } from './admin/AdminPublicTab';

interface PopularProjectsSectionProps {
  projects?: Project[];
  onNavigateAllProjects?: () => void;
  onSelectProject?: (project: Project) => void;
  onOpenAuthorProfile?: (authorId: string) => void;
}

const AUTOPLAY_MS = 6000;
const INFO_H = 'h-[136px]'; // card info block; fixed so the stage can size itself
const MIN_CARDS = 3;

// Author photo, or the name's initial when the project has none (avoids a broken image).
const AuthorAvatar: React.FC<{ src?: string; name: string; className: string }> = ({ src, name, className }) =>
  src ? (
    <img src={src} alt="" className={`${className} object-cover`} />
  ) : (
    <span aria-hidden="true" className={`${className} inline-flex items-center justify-center bg-brand text-white text-xs font-medium`}>
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );

const useIsDesktop = () => {
  const query = '(min-width: 1024px)';
  const [desktop, setDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setDesktop(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return desktop;
};

// Coverflow position of a card relative to the active one: 0 centre, ±1 sides, ±2 parked behind.
const POSE = {
  desktop: { shift: 62, sideScale: 0.72, farScale: 0.6 }, // side cards stay fully inside the container
  mobile: { shift: 104, sideScale: 0.92, farScale: 0.85 }
};

export const PopularProjectsSection: React.FC<PopularProjectsSectionProps> = ({
  projects,
  onNavigateAllProjects,
  onSelectProject,
  onOpenAuthorProfile
}) => {
  // Admin picks first (latest pick first), topped up with the newest approved projects.
  const cards = useMemo(() => {
    const all = projects || [];
    const picked = pickedProjects(all).slice(0, PICK_SLOTS);
    const rest = all
      .filter((p) => p.status === 'approved' && !picked.includes(p))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    return [...picked, ...rest].slice(0, PICK_SLOTS);
  }, [projects]);

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const desktop = useIsDesktop();
  const pointerX = useRef<number | null>(null);
  const n = cards.length;

  const go = (i: number) => setActive(((i % n) + n) % n);

  if (n < MIN_CARDS) return null;

  const pose = desktop ? POSE.desktop : POSE.mobile;
  const relOf = (i: number) => {
    let r = (i - active + n) % n;
    if (r > n / 2) r -= n;
    return r;
  };

  return (
    <section id="karya" className="relative w-full bg-brand overflow-hidden py-12 sm:py-14 text-white font-sans selection:bg-white selection:text-brand">
      {/* Fine drafting grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.12]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)',
          // Fade the grid out at the edges so no line runs along the pixel-edge seam.
          maskImage: 'linear-gradient(transparent, #000 40px, #000 calc(100% - 40px), transparent)',
          backgroundSize: '48px 48px'
        }}
      />
      <GridHover />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">Karya Pilihan</h2>
            <p className="mt-1.5 text-white/80 text-sm max-w-md">Karya PjBL terbaik siswa yang sudah dinilai guru DTP.</p>
          </div>

          <div className="flex items-center gap-3">
            {onNavigateAllProjects && (
              <button type="button" onClick={onNavigateAllProjects} className="btn-pixel btn-pixel--light hidden sm:inline-flex cursor-pointer">
                <span className="btn-pixel-face inline-flex items-center gap-2 h-11 pl-5 pr-2 text-sm font-medium">
                  Lihat semua
                  <span className="btn-pixel-chip w-7 h-7 flex items-center justify-center">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Coverflow stage, clipped to the same content width as the header */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Prev / next sit on the outer edges of the side cards, outside the clipped stage */}
        <div className="absolute inset-y-0 left-4 right-4 sm:left-6 sm:right-6 lg:left-8 lg:right-8 z-30 pointer-events-none flex items-center justify-between">
          <div className="contents">
          <button
            type="button"
            onClick={() => go(active - 1)}
            aria-label="Karya sebelumnya"
            className="pointer-events-auto -translate-x-1/2 w-12 h-12 rounded-full bg-white text-zinc-900 shadow-lg shadow-black/20 flex items-center justify-center hover:bg-zinc-900 hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => go(active + 1)}
            aria-label="Karya berikutnya"
            className="pointer-events-auto translate-x-1/2 w-12 h-12 rounded-full bg-white text-zinc-900 shadow-lg shadow-black/20 flex items-center justify-center hover:bg-zinc-900 hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
          </div>
        </div>

      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Karya Pilihan"
        tabIndex={0}
        className="relative overflow-x-clip py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded-panel touch-pan-y"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setPaused(false)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') go(active - 1);
          if (e.key === 'ArrowRight') go(active + 1);
        }}
        onPointerDown={(e) => (pointerX.current = e.clientX)}
        onPointerUp={(e) => {
          const dx = pointerX.current == null ? 0 : e.clientX - pointerX.current;
          pointerX.current = null;
          if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
        }}
      >
        {/* Sizes the stage to one card: 16:9 image + fixed-height info block */}
        <div className="invisible mx-auto w-[84%] sm:w-[60%] lg:w-[50%] max-w-[600px] p-2" aria-hidden="true">
          <div className="aspect-[16/9]" />
          <div className={INFO_H} />
        </div>

        {cards.map((p, i) => {
          const rel = relOf(i);
          const isActive = rel === 0;
          const far = Math.abs(rel) > 1;
          const scale = isActive ? 1 : far ? pose.farScale : pose.sideScale;
          const score = p.assessment?.finalScore;
          return (
            <div
              key={p.id}
              aria-hidden={!isActive}
              inert={!isActive}
              onClick={() => (isActive ? onSelectProject?.(p) : go(i))}
              className="absolute top-0 left-1/2 w-[84%] sm:w-[60%] lg:w-[50%] max-w-[600px] p-2 rounded-panel bg-white text-zinc-900 cursor-pointer select-none transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]"
              style={{
                transform: `translateX(calc(-50% + ${rel * pose.shift}%)) scale(${scale})`,
                opacity: far ? 0 : 1,
                zIndex: 10 - Math.abs(rel),
                pointerEvents: far ? 'none' : undefined
              }}
            >
              <div className="relative aspect-[16/9] rounded-card overflow-hidden bg-zinc-800">
                {p.thumbnailUrl ? (
                  <img src={p.thumbnailUrl} alt="" draggable={false} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-zinc-700 to-zinc-900 flex items-center justify-center text-6xl font-extrabold text-white/15">
                    {p.title.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
                  </div>
                )}
                <span className="absolute top-3 left-3 max-w-[70%] truncate px-2.5 py-1 rounded-full bg-white/90 backdrop-blur text-zinc-900 text-xs font-medium">{p.category}</span>
              </div>

              <div className={`${INFO_H} px-3 pt-3.5 pb-1.5 flex flex-col`}>
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-success" />
                  Terverifikasi{score != null && ` · Nilai ${score}`}
                </div>
                <h3 className="mt-1 text-lg sm:text-xl font-semibold tracking-tight truncate">{p.title}</h3>
                {p.tagline && <p className="text-sm text-zinc-500 truncate">{p.tagline}</p>}
                <div className="mt-auto flex items-center gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (p.authorId) onOpenAuthorProfile?.(p.authorId);
                    }}
                    className="flex items-center gap-2 min-w-0 cursor-pointer group/author"
                  >
                    <AuthorAvatar src={p.authorAvatar || undefined} name={p.authorName} className="w-7 h-7 rounded-full shrink-0" />
                    <span className="text-sm font-medium truncate group-hover/author:underline">{p.authorName}</span>
                  </button>
                  <div className="hidden md:flex items-center gap-1.5 min-w-0 overflow-hidden">
                    {p.techStack.slice(0, 2).map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded-full bg-zinc-100 text-xs text-zinc-600 whitespace-nowrap">{t}</span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProject?.(p);
                    }}
                    className="btn-pixel btn-pixel--dark ml-auto shrink-0 inline-flex cursor-pointer"
                  >
                    <span className="btn-pixel-face inline-flex items-center gap-1.5 h-9 px-4 text-white text-sm font-medium">
                      Lihat karya
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </button>
                </div>
              </div>

              {/* Side cards sit dimmed behind the active one */}
              <div className={`absolute inset-0 rounded-panel bg-zinc-950/35 pointer-events-none transition-opacity duration-500 ${isActive ? 'opacity-0' : 'opacity-100'}`} />
            </div>
          );
        })}
      </div>

      </div>

      {/* Indicators; the active pill fills over AUTOPLAY_MS and advances when it ends */}
      <div className="relative mt-6 flex items-center justify-center gap-2">
        {cards.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => go(i)}
            aria-label={`Tampilkan karya ${i + 1}: ${p.title}`}
            aria-current={i === active}
            className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-300 cursor-pointer ${i === active ? 'w-12 bg-white/30' : 'w-4 bg-white/40 hover:bg-white/70'}`}
          >
            {i === active && (
              <span
                key={active}
                className="absolute inset-0 bg-white origin-left motion-reduce:hidden"
                style={{ animation: `karya-progress ${AUTOPLAY_MS}ms linear forwards`, animationPlayState: paused ? 'paused' : 'running' }}
                onAnimationEnd={() => go(active + 1)}
              />
            )}
          </button>
        ))}
      </div>

      {onNavigateAllProjects && (
        <div className="sm:hidden mt-8 flex justify-center">
          <button type="button" onClick={onNavigateAllProjects} className="btn-pixel btn-pixel--light inline-flex cursor-pointer">
            <span className="btn-pixel-face inline-flex items-center gap-2 h-11 pl-5 pr-2 text-sm font-medium">
              Lihat semua
              <span className="btn-pixel-chip w-7 h-7 flex items-center justify-center"><ArrowUpRight className="w-4 h-4" /></span>
            </span>
          </button>
        </div>
      )}
    </section>
  );
};
