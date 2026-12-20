// Dashboard navigation shared by the student, guru and admin portals:
// a red vertical dock on desktop, a white bottom tab bar on mobile.
import React, { useEffect, useRef, useState } from 'react';
import { Globe, LogOut, type LucideIcon } from 'lucide-react';

export interface DockItem {
  id: string;
  label: string; // full name, used for the tooltip and screen readers
  icon: LucideIcon;
  active?: boolean;
  badge?: number;
  anchor?: string; // data-agent-anchor, so the pixel companion can walk to this item
  onClick: () => void;
}

export interface DockMenuItem {
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
  danger?: boolean;
}

interface DockNavProps {
  items: DockItem[];
  onLogo: () => void;
  onSite?: () => void; // public site; shown as its own item below a divider
  user?: { name: string; avatarUrl?: string; subtitle?: string };
  menu?: DockMenuItem[]; // account menu under the avatar
  onLogout?: () => void;
}

const LOGO = '/assets/aistudio/image_1__Traced__e4108878.png';

const initials = (name: string) => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

const Avatar: React.FC<{ name: string; url?: string; className: string }> = ({ name, url, className }) =>
  url ? (
    <img src={url} alt="" className={`${className} object-cover`} />
  ) : (
    <span className={`${className} flex items-center justify-center text-xs font-medium`} aria-hidden="true">{initials(name)}</span>
  );

const Badge: React.FC<{ n?: number; className: string }> = ({ n, className }) =>
  n && n > 0 ? (
    <span className={`absolute -top-1 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-medium tabular-nums flex items-center justify-center ${className}`}>
      {n > 99 ? '99+' : n}
    </span>
  ) : null;

// Account popover; closes on outside click or Escape.
const AccountMenu: React.FC<{
  user: NonNullable<DockNavProps['user']>;
  items: DockMenuItem[];
  trigger: (open: boolean, toggle: () => void) => React.ReactNode;
  panelClass: string;
}> = ({ user, items, trigger, panelClass }) => {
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
      {trigger(open, () => setOpen((v) => !v))}
      {open && (
        <div role="menu" className={`absolute z-50 w-60 bg-white rounded-card border border-zinc-200 shadow-lg py-1.5 animate-in fade-in duration-150 ${panelClass}`}>
          <div className="px-3.5 py-2.5 border-b border-zinc-100 mb-1">
            <p className="text-sm font-medium text-zinc-900 truncate">{user.name}</p>
            {user.subtitle && <p className="text-xs text-zinc-500 truncate">{user.subtitle}</p>}
          </div>
          {items.map((m) => (
            <button
              key={m.label}
              type="button"
              role="menuitem"
              onClick={() => { setOpen(false); m.onClick(); }}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-left transition-colors cursor-pointer ${m.danger ? 'text-error hover:bg-error-subtle' : 'text-zinc-700 hover:bg-zinc-100'}`}
            >
              {m.icon && <m.icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
              {m.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// Icon-only dock button; the name shows as a dark tooltip on hover or keyboard focus.
const DockButton: React.FC<{ label: string; icon: LucideIcon; active?: boolean; badge?: number; anchor?: string; onClick: () => void }> = ({ label, icon: Icon, active, badge, anchor, onClick }) => (
  <div className="relative group" data-agent-anchor={anchor}>
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer ${active ? 'bg-white text-brand' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}
    >
      <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
      <Badge n={badge} className="bg-zinc-900 text-white ring-2 ring-brand" />
    </button>
    <span className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1 rounded-full bg-zinc-900 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity z-50" aria-hidden="true">
      {label}
    </span>
  </div>
);

export const DockNav: React.FC<DockNavProps> = ({ items, onLogo, onSite, user, menu = [], onLogout }) => {
  const accountItems: DockMenuItem[] = [
    ...menu,
    ...(onSite ? [{ label: 'Lihat situs publik', icon: Globe, onClick: onSite }] : []),
    ...(onLogout ? [{ label: 'Keluar', icon: LogOut, onClick: onLogout, danger: true }] : [])
  ];

  return (
    <>
      {/* Desktop: red vertical dock */}
      <aside className="fixed left-5 top-5 bottom-5 w-[72px] bg-brand rounded-panel hidden lg:flex flex-col items-center py-4 z-40" aria-label="Navigasi dashboard">
        <button type="button" onClick={onLogo} title="SMK Telkom Sidoarjo · Beranda" aria-label="Ke beranda" className="w-10 h-10 rounded-card flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer">
          <img src={LOGO} alt="" className="w-8 h-8 object-contain" />
        </button>

        <nav className="mt-8 flex flex-col items-center gap-2">
          {items.map((it) => (
            <DockButton key={it.id} label={it.label} icon={it.icon} active={it.active} badge={it.badge} anchor={it.anchor} onClick={it.onClick} />
          ))}
          {onSite && (
            <>
              <span className="my-1 w-6 h-px bg-white/25" aria-hidden="true" />
              <DockButton label="Lihat situs publik" icon={Globe} onClick={onSite} />
            </>
          )}
        </nav>

        <div className="mt-auto">
          {user ? (
            <AccountMenu
              user={user}
              items={accountItems}
              panelClass="left-[56px] bottom-0"
              trigger={(open, toggle) => (
                <button type="button" onClick={toggle} aria-label={`Akun ${user.name}`} aria-haspopup="menu" aria-expanded={open} className={`w-10 h-10 rounded-full overflow-hidden ring-2 transition-shadow cursor-pointer ${open ? 'ring-white' : 'ring-white/40 hover:ring-white/80'}`}>
                  <Avatar name={user.name} url={user.avatarUrl} className="w-full h-full bg-white/20 text-white" />
                </button>
              )}
            />
          ) : onLogout ? (
            <button type="button" onClick={onLogout} aria-label="Keluar" title="Keluar" className="w-10 h-10 rounded-full flex items-center justify-center text-white/80 hover:bg-white/10 hover:text-white cursor-pointer">
              <LogOut className="w-5 h-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </aside>

      {/* Mobile: bottom tab bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-zinc-200 pb-[env(safe-area-inset-bottom)]" aria-label="Navigasi dashboard">
        <div className="flex items-stretch justify-around px-1">
          {items.map((it) => (
            <button key={it.id} type="button" onClick={it.onClick} aria-label={it.label} aria-current={it.active ? 'page' : undefined} className="flex-1 min-w-0 flex items-center justify-center py-3 cursor-pointer">
              <span className={`relative w-12 h-9 rounded-full flex items-center justify-center ${it.active ? 'bg-brand-subtle text-brand' : 'text-zinc-500'}`}>
                <it.icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                <Badge n={it.badge} className="bg-brand text-white ring-2 ring-white" />
              </span>
            </button>
          ))}
          {user && (
            <div className="flex-1 min-w-0 flex justify-center">
              <AccountMenu
                user={user}
                items={accountItems}
                panelClass="right-0 bottom-[56px]"
                trigger={(open, toggle) => (
                  <button type="button" onClick={toggle} aria-label={`Akun ${user.name}`} aria-haspopup="menu" aria-expanded={open} className="flex items-center justify-center py-3 cursor-pointer">
                    <span className="w-7 h-7 rounded-full overflow-hidden">
                      <Avatar name={user.name} url={user.avatarUrl} className="w-full h-full bg-zinc-200 text-zinc-700" />
                    </span>
                  </button>
                )}
              />
            </div>
          )}
        </div>
      </nav>
    </>
  );
};
