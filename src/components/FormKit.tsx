import React from 'react';
import { ChevronLeft } from 'lucide-react';

// Shared layout pieces for the student workspace (page headers and forms), so every
// page uses the same type scale, spacing and input style.

export const inputClass =
  'w-full h-11 px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 ' +
  'focus:outline-none focus:border-[#E52535] focus:ring-4 focus:ring-[#E52535]/10 transition-colors';
export const textareaClass = inputClass.replace('h-11', 'min-h-28 py-2.5 leading-relaxed');

export const PageHeader: React.FC<{
  title: string;
  description?: string;
  backLabel?: string;
  onBack?: () => void;
  action?: React.ReactNode;
}> = ({ title, description, backLabel, onBack, action }) => (
  <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200">
    <div className="min-w-0">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-zinc-500 hover:text-[#E52535] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          {backLabel || 'Kembali'}
        </button>
      )}
      <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-zinc-950">{title}</h1>
      {description && <p className="mt-1.5 text-sm text-zinc-500 max-w-2xl leading-relaxed">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </header>
);

export const PrimaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { icon?: React.ReactNode }> = ({
  icon,
  children,
  className = '',
  ...props
}) => (
  <button
    {...props}
    className={`inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#E52535] hover:bg-[#cf1d2d] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E52535]/25 ${className}`}
  >
    {icon}
    {children}
  </button>
);

export const SecondaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, className = '', ...props }) => (
  <button
    {...props}
    className={`inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl border border-zinc-300 bg-white text-zinc-800 text-sm font-semibold hover:bg-zinc-50 transition-colors cursor-pointer ${className}`}
  >
    {children}
  </button>
);

// Section card: title + short explanation on the left, fields on the right (stacks on mobile).
export const FormSection: React.FC<{ title: string; description?: string; children: React.ReactNode }> = ({
  title,
  description,
  children
}) => (
  <section className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] py-8 border-b border-zinc-200 last:border-b-0">
    <div>
      <h2 className="text-base font-semibold text-zinc-900">{title}</h2>
      {description && <p className="mt-1 text-sm text-zinc-500 leading-relaxed">{description}</p>}
    </div>
    <div className="space-y-5 min-w-0">{children}</div>
  </section>
);

export const Field: React.FC<{ label: string; htmlFor?: string; required?: boolean; hint?: string; children: React.ReactNode }> = ({
  label,
  htmlFor,
  required,
  hint,
  children
}) => (
  <div>
    <label htmlFor={htmlFor} className="block text-sm font-medium text-zinc-800 mb-1.5">
      {label}
      {required && <span className="text-[#E52535] ml-0.5">*</span>}
    </label>
    {children}
    {hint && <p className="mt-1.5 text-xs text-zinc-500">{hint}</p>}
  </div>
);

// Sticky bottom bar so the save action is always reachable on long forms.
export const FormActions: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="sticky bottom-0 z-10 -mx-4 sm:mx-0 mt-2 px-4 sm:px-0 py-4 bg-white/95 backdrop-blur border-t border-zinc-200 flex items-center justify-end gap-3">
    {children}
  </div>
);

// Underlined status tabs with counts (Semua / Menunggu / Perlu revisi / Terverifikasi).
export const StatusTabs: React.FC<{
  tabs: { id: string; label: string; count: number }[];
  value: string;
  onChange: (id: string) => void;
}> = ({ tabs, value, onChange }) => (
  <div role="tablist" className="flex items-center gap-6 border-b border-zinc-200 overflow-x-auto">
    {tabs.map((t) => {
      const active = t.id === value;
      return (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(t.id)}
          className={`-mb-px flex items-center gap-2 py-3 border-b-2 text-sm whitespace-nowrap transition-colors cursor-pointer ${
            active ? 'border-[#E52535] text-zinc-950 font-semibold' : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          {t.label}
          <span className={`min-w-5 px-1.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${active ? 'bg-[#E52535] text-white' : 'bg-zinc-100 text-zinc-600'}`}>
            {t.count}
          </span>
        </button>
      );
    })}
  </div>
);
