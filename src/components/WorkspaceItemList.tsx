import React, { useEffect, useRef, useState } from 'react';
import { MoreHorizontal, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

export type ItemStatus = 'approved' | 'in_review' | 'needs_revision';

const STATUS: Record<ItemStatus, { label: string; className: string; Icon: React.ComponentType<{ className?: string }> }> = {
  approved: { label: 'Terverifikasi', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200', Icon: CheckCircle2 },
  in_review: { label: 'Menunggu validasi', className: 'bg-amber-50 text-amber-700 ring-amber-200', Icon: Clock },
  needs_revision: { label: 'Perlu revisi', className: 'bg-red-50 text-red-700 ring-red-200', Icon: AlertTriangle }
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
  onOpen: () => void;
  actions: ItemAction[];
}

// ISO or free text ("Oktober 2024") -> "22 Okt 2024" when parseable, else as written.
export function formatItemDate(value?: string): string {
  if (!value) return '';
  if (/^\d{4}$/.test(value.trim())) return value.trim(); // year only: don't invent "1 Jan"
  const d = new Date(value);
  return isNaN(d.getTime()) ? value : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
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
        className="w-9 h-9 rounded-control flex items-center justify-center text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors cursor-pointer"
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
                a.danger ? 'text-red-600 hover:bg-red-50' : 'text-zinc-700 hover:bg-zinc-50'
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

// Compact rows: thumbnail + title + category | status (+ revision note) | date | action menu.
// On small screens the status and date stack under the title.
export const WorkspaceItemList: React.FC<{ items: WorkspaceItem[] }> = ({ items }) => (
  <ul className="bg-white rounded-panel border border-zinc-200 divide-y divide-zinc-100">
    {items.map((it) => {
      const s = STATUS[it.status] ?? STATUS.in_review;
      return (
        <li key={it.id} className="flex items-start sm:items-center gap-4 px-4 sm:px-5 py-4 hover:bg-zinc-50/70 transition-colors">
          <button type="button" onClick={it.onOpen} className="shrink-0 cursor-pointer" aria-label={`Buka ${it.title}`}>
            {/* Initial shows behind; the image covers it, and hides itself if it fails to load */}
            <span className="relative w-16 h-12 rounded-control overflow-hidden bg-red-50 text-brand font-bold flex items-center justify-center">
              {it.title.charAt(0).toUpperCase()}
              {it.thumbnailUrl && (
                <img
                  src={it.thumbnailUrl}
                  alt=""
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
            </span>
          </button>

          <div className="flex-1 min-w-0 sm:grid sm:grid-cols-[minmax(0,1fr)_11rem_7rem] sm:items-center sm:gap-6">
            <div className="min-w-0">
              <button
                type="button"
                onClick={it.onOpen}
                className="block max-w-full truncate text-left font-semibold text-sm text-zinc-900 hover:text-brand transition-colors cursor-pointer"
              >
                {it.title}
              </button>
              {it.subtitle && <p className="text-xs text-zinc-500 truncate mt-0.5">{it.subtitle}</p>}
            </div>

            <div className="mt-2 sm:mt-0">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ring-inset ${s.className}`}>
                <s.Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {s.label}
              </span>
            </div>

            <p className="mt-1 sm:mt-0 text-xs text-zinc-500 tabular-nums">{formatItemDate(it.date)}</p>

            {it.status === 'needs_revision' && it.revisionNotes && (
              <p className="sm:col-span-3 mt-2 text-xs text-red-700 bg-red-50 rounded-control px-3 py-2">
                <span className="font-semibold">Catatan guru:</span> {it.revisionNotes}
              </p>
            )}
          </div>

          <RowMenu title={it.title} actions={it.actions} />
        </li>
      );
    })}
  </ul>
);
