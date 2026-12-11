import React, { useEffect, useMemo, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Project, UserProfile } from '../types';

interface ContributorPodiumProps {
  students: UserProfile[];
  projects: Project[];
  onOpen: (student: UserProfile) => void;
  onSeeAll?: () => void;
}

const PixelCrownIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" fill="currentColor" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="12" width="12" height="2" />
    <rect x="1" y="10" width="14" height="2" />
    <rect x="2" y="4" width="2" height="6" />
    <rect x="7" y="4" width="2" height="6" />
    <rect x="12" y="4" width="2" height="6" />
    <rect x="2" y="2" width="2" height="2" fill="#FACC15" />
    <rect x="7" y="0" width="2" height="2" fill="#FACC15" />
    <rect x="12" y="2" width="2" height="2" fill="#FACC15" />
  </svg>
);

const initials = (s: string) => s.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

const Avatar: React.FC<{ s: UserProfile; className: string }> = ({ s, className }) =>
  s.avatarUrl ? (
    <img src={s.avatarUrl} alt="" className={`${className} rounded-full object-cover bg-zinc-100`} />
  ) : (
    <span aria-hidden="true" className={`${className} rounded-full bg-brand text-white font-semibold flex items-center justify-center`}>{initials(s.displayName)}</span>
  );

// Podium order left→right is #2, #1, #3; the block height carries the rank.
// Pixel blocks: flat face, light left edge, dark right edge and a lighter top step.
// `delay` raises #3, then #2, then #1.
const PODIUM = [
  { idx: 1, block: 'h-24 sm:h-32', face: '#C9CED6', top: '#E4E7EC', dark: '#98A2B3', num: '#475467', ring: '#98A2B3', delay: 0.15, avatar: 'w-14 h-14 sm:w-16 sm:h-16 text-base' },
  { idx: 0, block: 'h-32 sm:h-44', face: '#F5B70A', top: '#FDE68A', dark: '#B7791F', num: '#78350F', ring: '#F5B70A', delay: 0.3, avatar: 'w-16 h-16 sm:w-20 sm:h-20 text-lg' },
  { idx: 2, block: 'h-16 sm:h-24', face: '#D9884B', top: '#F2B88A', dark: '#9A4E1C', num: '#5C2A0B', ring: '#D9884B', delay: 0, avatar: 'w-14 h-14 sm:w-16 sm:h-16 text-base' }
];
const STEP = 'polygon(0 8px, 8px 8px, 8px 0, calc(100% - 8px) 0, calc(100% - 8px) 8px, 100% 8px, 100% 100%, 0 100%)';

export const ContributorPodium: React.FC<ContributorPodiumProps> = ({ students, projects, onOpen, onSeeAll }) => {
  // Rank by verified projects (solo or team), then average grade.
  const ranked = useMemo(
    () =>
      students
        .map((s) => {
          const mine = projects.filter((p) => p.status === 'approved' && (p.authorId === s.uid || p.teamMembers?.some((m) => m.id === s.uid)));
          const scores = mine.map((p) => p.assessment?.finalScore).filter((n): n is number => n != null);
          return {
            s,
            count: mine.length,
            avg: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null
          };
        })
        .filter((r) => r.count > 0)
        .sort((a, b) => b.count - a.count || (b.avg ?? 0) - (a.avg ?? 0))
        .slice(0, 11), // podium top 3 + table of 8
    [students, projects]
  );

  // The podium rises the first time it scrolls into view.
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [ranked.length]);

  if (ranked.length < 3) return null;

  const stat = (r: (typeof ranked)[number]) =>
    [`${r.count} karya`, r.avg != null ? `Nilai ${r.avg}` : ''].filter(Boolean);

  return (
    <div className="mt-12 sm:mt-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-8 sm:mb-10">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight leading-tight">
          Kontributor <span className="text-brand">Terpopuler</span>
        </h2>
        <p className="text-sm text-zinc-500 max-w-xs md:text-right">Peringkat dari jumlah karya terverifikasi, lalu rata-rata nilai.</p>
      </div>

      {/* Podium */}
      <div ref={stage} className="podium grid grid-cols-3 items-end max-w-3xl mx-auto">
        {PODIUM.map(({ idx, block, face, top, dark, num, ring, delay, avatar }) => {
          const r = ranked[idx];
          const rank = idx + 1;
          return (
            <button key={r.s.uid} type="button" onClick={() => onOpen(r.s)} aria-label={`Peringkat ${rank}: ${r.s.displayName}`} className="podium-col group flex flex-col items-center min-w-0 cursor-pointer" style={{ '--d': `${delay}s` } as React.CSSProperties}>
              <div className="podium-who px-2 flex flex-col items-center text-center min-w-0 w-full">
                {rank === 1 && <span className="podium-crown mb-1"><PixelCrownIcon className="w-9 h-9 text-brand" /></span>}
                <span className="relative p-1" style={{ background: ring, clipPath: STEP.replace(/8px/g, '6px') }}>
                  <Avatar s={r.s} className={`${avatar} !rounded-none`} />
                </span>
                <p className="mt-2.5 text-sm sm:text-base font-semibold text-zinc-900 truncate max-w-full group-hover:text-brand transition-colors">{r.s.displayName}</p>
                <p className="text-xs sm:text-sm text-zinc-500 truncate max-w-full">{r.s.specialization || r.s.major}</p>
                <p className="hidden sm:block mt-1 text-xs text-zinc-600 tabular-nums">{stat(r).slice(0, 2).join(' · ')}</p>
              </div>
              <div className="podium-block w-full mt-3 relative flex justify-center pt-5 sm:pt-6" style={{ background: face, clipPath: STEP }}>
                <span aria-hidden className="absolute inset-x-0 top-0 h-2 sm:h-3" style={{ background: top }} />
                <span aria-hidden className="absolute left-0 top-2 bottom-0 w-2" style={{ background: top, opacity: 0.6 }} />
                <span aria-hidden className="absolute right-0 top-2 bottom-0 w-2" style={{ background: dark, opacity: 0.5 }} />
                <span className={`${block} relative text-4xl sm:text-5xl font-extrabold leading-none tabular-nums`} style={{ color: num, textShadow: `3px 3px 0 ${top}` }}>{rank}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Ranks 4–11 */}
      {ranked.length > 3 && (
        <ol className="max-w-3xl mx-auto mt-8 sm:mt-10 bg-white rounded-panel border border-zinc-200 divide-y divide-zinc-100 overflow-hidden">
          {ranked.slice(3).map((r, i) => (
            <li key={r.s.uid}>
              <button type="button" onClick={() => onOpen(r.s)} className="group w-full flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-2.5 text-left hover:bg-zinc-50 transition-colors cursor-pointer">
                <span className="w-7 h-7 shrink-0 bg-zinc-100 font-mono text-xs font-bold text-zinc-600 tabular-nums flex items-center justify-center group-hover:bg-brand group-hover:text-white transition-colors" style={{ clipPath: 'polygon(0 3px,3px 3px,3px 0,calc(100% - 3px) 0,calc(100% - 3px) 3px,100% 3px,100% calc(100% - 3px),calc(100% - 3px) calc(100% - 3px),calc(100% - 3px) 100%,3px 100%,3px calc(100% - 3px),0 calc(100% - 3px))' }}>{i + 4}</span>
                <Avatar s={r.s} className="w-9 h-9 text-xs shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-zinc-900 truncate">{r.s.displayName}</span>
                  <span className="block text-xs text-zinc-500 truncate">{r.s.specialization || r.s.major}</span>
                </span>
                <span className="hidden sm:block text-sm text-zinc-600 tabular-nums whitespace-nowrap">{stat(r).slice(0, 2).join(' · ')}</span>
                <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-brand transition-colors shrink-0" />
              </button>
            </li>
          ))}
        </ol>
      )}

      {onSeeAll && (
        <div className="mt-6 mb-12 sm:mb-16 flex justify-center">
          <button type="button" onClick={onSeeAll} className="btn-pixel btn-pixel--dark inline-flex cursor-pointer">
            <span className="btn-pixel-face inline-flex items-center gap-2 h-11 pl-5 pr-2 text-white text-sm font-medium">
              Lihat semua siswa
              <span className="btn-pixel-chip w-7 h-7 flex items-center justify-center"><ArrowUpRight className="w-4 h-4" /></span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
