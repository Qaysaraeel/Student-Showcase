import React from 'react';
import { ChevronLeft } from 'lucide-react';

// Shared layout pieces for the student workspace (page headers and forms), so every
// page uses the same type scale, spacing and input style.

export const inputClass =
  'w-full h-11 px-4 rounded-card border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 ' +
  'focus:outline-none focus:border-zinc-400 transition-colors';
export const textareaClass = inputClass.replace('h-11', 'min-h-28 py-2.5 leading-relaxed');

export const PageHeader: React.FC<{
  title: string;
  description?: string;
  backLabel?: string;
  onBack?: () => void;
  action?: React.ReactNode;
}> = ({ title, description, backLabel, onBack, action }) => (
  <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6">
    <div className="min-w-0">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-2 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          {backLabel || 'Kembali'}
        </button>
      )}
      <h1 className="text-[28px] lg:text-[34px] font-medium tracking-tight leading-tight text-zinc-900">{title}</h1>
      {description && <p className="mt-0.5 text-sm text-zinc-600 max-w-2xl">{description}</p>}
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
    className={`inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-zinc-900 hover:bg-zinc-700 text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-zinc-900/20 ${className}`}
  >
    {icon}
    {children}
  </button>
);

export const SecondaryButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, className = '', ...props }) => (
  <button
    {...props}
    className={`inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-zinc-100 text-zinc-900 text-sm font-medium hover:bg-zinc-200 transition-colors cursor-pointer ${className}`}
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
  <section className="grid gap-4 lg:gap-8 lg:grid-cols-[14rem_minmax(0,1fr)] mb-4 p-5 sm:p-6 bg-white rounded-panel">
    <div>
      <h2 className="text-base font-medium text-zinc-900">{title}</h2>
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
    <label htmlFor={htmlFor} className="block text-sm text-zinc-700 mb-1.5">
      {label}
      {required && <span className="text-brand ml-0.5">*</span>}
    </label>
    {children}
    {hint && <p className="mt-1.5 text-xs text-zinc-500">{hint}</p>}
  </div>
);

// Sticky bottom bar so the save action is always reachable on long forms.
export const FormActions: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="sticky bottom-24 lg:bottom-4 z-10 mt-4 p-2 rounded-full bg-white shadow-lg ring-1 ring-zinc-200/70 flex items-center justify-end gap-2">
    {children}
  </div>
);

// Segmented status tabs with counts (Semua / Menunggu / Perlu revisi / Terverifikasi).
export const StatusTabs: React.FC<{
  tabs: { id: string; label: string; count: number }[];
  value: string;
  onChange: (id: string) => void;
}> = ({ tabs, value, onChange }) => (
  <div role="tablist" className="inline-flex max-w-full items-center gap-1 p-1 bg-white rounded-full overflow-x-auto">
    {tabs.map((t) => {
      const active = t.id === value;
      return (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(t.id)}
          className={`flex items-center gap-2 h-9 px-4 rounded-full text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
            active ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
          }`}
        >
          {t.label}
          <span className={`min-w-5 px-1.5 py-0.5 rounded-full text-xs font-semibold tabular-nums ${active ? 'bg-white/15 text-white' : 'bg-zinc-100 text-zinc-600'}`}>
            {t.count}
          </span>
        </button>
      );
    })}
  </div>
);
