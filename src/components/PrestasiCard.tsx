import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { PrestasiItem } from './StudentPrestasiSection';

interface PrestasiCardProps {
  item: PrestasiItem;
  onSelect: (item: PrestasiItem) => void;
  onOpenAuthorProfile?: (authorId: string) => void;
}

// Shared achievement card: prestasi list, student profile, and "Prestasi Lainnya".
export const PrestasiCard: React.FC<PrestasiCardProps> = ({ item, onSelect, onOpenAuthorProfile }) => {
  const year = item.date.match(/\d{4}/)?.[0] ?? item.date;
  return (
    <article
      onClick={() => onSelect(item)}
      className="group bg-white rounded-panel border border-zinc-200 p-2 flex flex-col cursor-pointer transition-[box-shadow,border-color,transform] duration-300 hover:border-zinc-300 hover:shadow-[0_16px_40px_-16px_rgba(16,24,40,0.18)] hover:-translate-y-0.5"
    >
      <div className="relative aspect-[16/9] rounded-card overflow-hidden bg-zinc-100">
        {item.image && (
          <img src={item.image} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
        )}
        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur text-zinc-900 text-xs font-medium">
          <span className={`w-1.5 h-1.5 rounded-full ${item.level === 'Internasional' || item.level === 'Nasional' ? 'bg-brand' : 'bg-zinc-400'}`} />
          {item.level}
        </span>
      </div>
      <div className="px-3 pt-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="font-medium text-zinc-900">{item.badge}</span>
            <span className="ml-auto tabular-nums">{year}</span>
          </div>
          <h3 className="mt-1.5 text-base font-semibold text-zinc-900 leading-snug line-clamp-2">{item.title}</h3>
          {item.organizer && <p className="mt-1 text-sm text-zinc-500 truncate">{item.organizer}</p>}
        </div>
      </div>

      <div className="mt-auto px-3 pt-4 pb-1">
        <div className="pt-3 border-t border-zinc-100 flex items-center gap-3">
          <button
            type="button"
            onClick={(e) => {
              if (!item.authorId || !onOpenAuthorProfile) return;
              e.stopPropagation();
              onOpenAuthorProfile(item.authorId);
            }}
            className="flex items-center gap-2 min-w-0 cursor-pointer group/author"
          >
            <span className="w-7 h-7 rounded-full bg-brand text-white text-[11px] font-medium flex items-center justify-center shrink-0" aria-hidden="true">
              {item.authorName.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
            </span>
            <span className="text-sm font-medium text-zinc-900 truncate group-hover/author:underline">{item.authorName}</span>
            {item.teamMembers && item.teamMembers.length > 0 && (
              <span className="text-xs text-zinc-500 whitespace-nowrap">+{item.teamMembers.length} tim</span>
            )}
          </button>
          <span className="ml-auto w-9 h-9 shrink-0 rounded-full bg-zinc-100 text-zinc-900 flex items-center justify-center transition-colors group-hover:bg-brand group-hover:text-white" aria-hidden="true">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </article>
  );
};
