import React, { useEffect, useRef, useState } from 'react';
import { MoreHorizontal, CheckCircle2, Clock, AlertTriangle, Award, Plus } from 'lucide-react';

export type ItemStatus = 'approved' | 'in_review' | 'needs_revision';

const STATUS: Record<ItemStatus, { label: string; className: string; Icon: React.ComponentType<{ className?: string }> }> = {
  approved: { label: 'Terverifikasi', className: 'bg-success', Icon: CheckCircle2 },
  in_review: { label: 'Menunggu validasi', className: 'bg-warning', Icon: Clock },
  needs_revision: { label: 'Perlu revisi', className: 'bg-error', Icon: AlertTriangle }
};

export interface ItemAction {
  label: string;
  onClick: () => void;
  danger?: boolean;
}

export interface WorkspaceItem {
  id: string;
  title: string;
  subtitle?: string;
  thumbnailUrl?: string;
  status: ItemStatus;
  revisionNotes?: string;
  date?: string;
  score?: number; // final grade, shown in the Nilai column when the list has one
  tag?: { label: string; className: string }; // e.g. tingkat juara, shown in the tag column when the list has one
  missingThumb?: string; // when there is no thumbnail, show a warning placeholder with this hint instead of the initial
  onOpen: () => void;
  actions: ItemAction[];
}

// ISO or free text ("Oktober 2024") -> "Okt 2024" when parseable, else as written.
export function formatItemDate(value?: string): string {
  if (!value) return '';
  if (/^\d{4}$/.test(value.trim())) return value.trim(); // year only: don't invent "1 Jan"
  const d = new Date(value);
  return isNaN(d.getTime()) ? value : d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
}

const RowMenu: React.FC<{ title: string; actions: ItemAction[] }> = ({ title, actions }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Aksi untuk ${title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors cursor-pointer"
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-10 z-20 w-44 py-1.5 bg-white rounded-card border border-zinc-200 shadow-lg">
          {actions.map((a) => (
            <button
              key={a.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                a.onClick();
              }}
              className={`w-full text-left px-3.5 py-2 text-sm transition-colors cursor-pointer ${
                a.danger ? 'text-error hover:bg-error-subtle' : 'text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// Card grid, same pattern as the CV library: cover image, status on the cover, details and action menu below.
export const WorkspaceItemList: React.FC<{ items: WorkspaceItem[]; addCard?: { label: string; hint: string; onClick: () => void } }> = ({ items, addCard }) => (
  <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
    {items.map((it) => {
      const s = STATUS[it.status] ?? STATUS.in_review;
      const meta = [formatItemDate(it.date), it.score != null ? `Nilai ${it.score}` : ''].filter(Boolean).join(' · ');
      return (
        <li key={it.id} className="bg-white rounded-panel p-3 flex flex-col">
          <button type="button" onClick={it.onOpen} aria-label={`Buka ${it.title}`} className="relative block h-44 rounded-card bg-zinc-100 overflow-hidden cursor-pointer group">
            {!it.thumbnailUrl && it.missingThumb ? (
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-zinc-500">
                <AlertTriangle className="w-6 h-6 text-warning" aria-hidden="true" />{it.missingThumb}
              </span>
            ) : (
              <span className="absolute inset-0 flex items-center justify-center text-4xl font-medium text-zinc-400" aria-hidden="true">
                {it.title.charAt(0).toUpperCase()}
              </span>
            )}
            {/* Initial shows behind; the image covers it, and hides itself if it fails to load */}
            {it.thumbnailUrl && (
              <img src={it.thumbnailUrl} alt="" onError={(e) => (e.currentTarget.style.display = 'none')} className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
            )}
            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-white/95 text-xs font-medium text-zinc-800 shadow-xs">
              <span className={`w-2 h-2 rounded-full ${s.className}`} aria-hidden="true" />{s.label}
            </span>
          </button>
          <div className="mt-3 px-1 flex items-start gap-2 flex-1">
            <div className="min-w-0 flex-1">
              <button type="button" onClick={it.onOpen} className="block max-w-full truncate text-left text-base font-medium text-zinc-900 hover:text-brand transition-colors cursor-pointer">
                {it.title}
              </button>
              {it.subtitle && <p className="text-sm text-zinc-600 truncate">{it.subtitle}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {it.tag && (
                  <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full border ${it.tag.className}`}>
                    <Award className="w-3 h-3" aria-hidden="true" />{it.tag.label}
                  </span>
                )}
                {meta && <span className="text-xs text-zinc-500 tabular-nums">{meta}</span>}
              </div>
              {it.status === 'needs_revision' && it.revisionNotes && (
                <p className="mt-2 text-xs text-error-text bg-error-subtle rounded-card px-3 py-2">
                  <span className="font-medium">Catatan guru:</span> {it.revisionNotes}
                </p>
              )}
            </div>
            <RowMenu title={it.title} actions={it.actions} />
          </div>
        </li>
      );
    })}
    {addCard && (
      <li>
        <button type="button" onClick={addCard.onClick} className="w-full h-full min-h-[18rem] rounded-panel border-2 border-dashed border-zinc-300 hover:border-zinc-400 hover:bg-white/60 flex flex-col items-center justify-center gap-2 text-zinc-600 transition-colors cursor-pointer">
          <span className="w-11 h-11 rounded-full bg-white flex items-center justify-center"><Plus className="w-5 h-5" aria-hidden="true" /></span>
          <span className="text-sm font-medium text-zinc-900">{addCard.label}</span>
          <span className="text-xs text-zinc-500 max-w-[14rem] text-center">{addCard.hint}</span>
        </button>
      </li>
    )}
  </ul>
);
