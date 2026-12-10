import React, { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Project, UserProfile } from '../types';
import { PixelEdge } from './PixelEdge';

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
// Gold, silver and bronze blocks, so only the crown and accents stay red.
const PODIUM = [
  { idx: 1, block: 'h-16 sm:h-20', color: 'text-[#D0D5DD]', num: 'text-zinc-700', avatar: 'w-14 h-14 sm:w-16 sm:h-16 text-base' },
  { idx: 0, block: 'h-24 sm:h-28', color: 'text-[#F5B70A]', num: 'text-amber-950', avatar: 'w-16 h-16 sm:w-20 sm:h-20 text-lg' },
  { idx: 2, block: 'h-12 sm:h-14', color: 'text-[#D9884B]', num: 'text-orange-950', avatar: 'w-14 h-14 sm:w-16 sm:h-16 text-base' }
];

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
            avg: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null,
            likes: mine.reduce((a, p) => a + (p.likesCount ?? 0), 0)
          };
        })
        .filter((r) => r.count > 0)
        .sort((a, b) => b.count - a.count || (b.avg ?? 0) - (a.avg ?? 0))
        .slice(0, 8),
    [students, projects]
  );

  if (ranked.length < 3) return null;

  const stat = (r: (typeof ranked)[number]) =>
    [`${r.count} karya`, r.avg != null ? `Nilai ${r.avg}` : '', r.likes > 0 ? `${r.likes} suka` : ''].filter(Boolean);

  return (
    <div className="mt-12 sm:mt-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-8 sm:mb-10">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight leading-tight">
          Kontributor <span className="text-brand">Terpopuler</span>
        </h2>
        <p className="text-sm text-zinc-500 max-w-xs md:text-right">Peringkat dari jumlah karya terverifikasi, lalu rata-rata nilai.</p>
      </div>

      {/* Podium */}
      <div className="grid grid-cols-3 items-end max-w-3xl mx-auto">
        {PODIUM.map(({ idx, block, color, num, avatar }) => {
          const r = ranked[idx];
          const rank = idx + 1;
          return (
            <button key={r.s.uid} type="button" onClick={() => onOpen(r.s)} aria-label={`Peringkat ${rank}: ${r.s.displayName}`} className="group flex flex-col items-center min-w-0 cursor-pointer">
              <div className="px-2 flex flex-col items-center text-center min-w-0 w-full transition-transform duration-300 group-hover:-translate-y-1">
                {rank === 1 && <PixelCrownIcon className="w-6 h-6 text-brand mb-1" />}
                <Avatar s={r.s} className={`${avatar} ring-4 ring-white shadow-[0_8px_24px_-8px_rgba(16,24,40,0.35)]`} />
                <p className="mt-2.5 text-sm sm:text-base font-semibold text-zinc-900 truncate max-w-full group-hover:text-brand transition-colors">{r.s.displayName}</p>
                <p className="text-xs sm:text-sm text-zinc-500 truncate max-w-full">{r.s.specialization || r.s.major}</p>
                <div className="hidden sm:flex flex-wrap justify-center gap-1.5 mt-2">
                  {stat(r).map((t) => (
                    <span key={t} className="px-2.5 py-0.5 rounded-full bg-white border border-zinc-200 text-xs text-zinc-600 whitespace-nowrap">{t}</span>
                  ))}
                </div>
              </div>
              <div className="w-full mt-3">
                <PixelEdge className={`h-[12px] sm:h-[18px] ${color}`} />
                <div className={`${block} ${color} bg-current flex justify-center pt-2 sm:pt-3`}>
                  <span className={`text-3xl sm:text-4xl font-extrabold leading-none tabular-nums ${num}`}>{rank}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Ranks 4–8 */}
      {ranked.length > 3 && (
        <ol className="max-w-3xl mx-auto mt-5 bg-white rounded-panel border border-zinc-200 divide-y divide-zinc-100 overflow-hidden">
          {ranked.slice(3).map((r, i) => (
            <li key={r.s.uid}>
              <button type="button" onClick={() => onOpen(r.s)} className="group w-full flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-2.5 text-left hover:bg-zinc-50 transition-colors cursor-pointer">
                <span className="w-6 font-mono text-sm text-zinc-400 tabular-nums">{i + 4}</span>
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
          <button type="button" onClick={onSeeAll} className="inline-flex items-center gap-2 h-11 pl-5 pr-2 rounded-full bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-700 transition-colors cursor-pointer">
            Lihat semua siswa
            <span className="w-7 h-7 rounded-full bg-white text-zinc-900 flex items-center justify-center"><ArrowUpRight className="w-4 h-4" /></span>
          </button>
        </div>
      )}
    </div>
  );
};
