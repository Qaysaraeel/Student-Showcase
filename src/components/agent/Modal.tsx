// Pop-up frame for Asisten Karier: backdrop and Esc close it, sticky header with an X.
import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const Modal: React.FC<{ title: React.ReactNode; onClose: () => void; wide?: boolean; children: React.ReactNode }> = ({ title, onClose, wide, children }) => {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-900/40 backdrop-blur-xs grid place-items-center p-4 animate-in fade-in duration-150"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div className={`w-full ${wide ? 'max-w-4xl' : 'max-w-xl'} max-h-[90vh] overflow-y-auto rounded-panel bg-white shadow-2xl`}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-6 py-3 bg-white border-b border-zinc-100">
          <div className="text-sm font-medium text-zinc-900 inline-flex items-center gap-2 min-w-0">{title}</div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="w-10 h-10 rounded-full bg-zinc-100 hover:bg-zinc-200 grid place-items-center cursor-pointer shrink-0">
            <X className="w-4 h-4" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

/** Copy and download for generated markdown. */
export const useMdActions = () => {
  const [copied, setCopied] = React.useState(false);
  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const download = (text: string, filename: string) => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: filename });
    a.click();
    URL.revokeObjectURL(url);
  };
  return { copied, copy, download };
};
