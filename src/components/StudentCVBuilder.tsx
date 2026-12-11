// "CV Saya": a library of CVs (one is the main CV shown on the profile); each opens an editor
// with the form on the left and the real A4 CV updating live on the right.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, Github, Globe, Instagram, Linkedin, Lock, MoreHorizontal, Plus, Printer, Save, Star, Trash2 } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { useAchievements } from '../context/AchievementContext';
import { useAuth } from '../context/AuthContext';
import type { CvConfig, CvEducation, CvExperience, UserProfile } from '../types';
import { PageHeader, PrimaryButton, SecondaryButton, inputClass, textareaClass } from './FormKit';
import { CVDocument, MAX_CVS, ScaledPage, getCvs, getMainCv, printCv, selectCvItems } from './CVDocument';

type Item = { id: string; title: string; meta: string };

const EXPERIENCE_TYPES = ['Magang', 'Organisasi', 'Kepanitiaan', 'Freelance', 'Relawan', 'Lainnya'];
const newId = () => Math.random().toString(36).slice(2, 10);
const swap = <T,>(arr: T[], i: number, j: number) => {
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};

const iconBtn = 'w-8 h-8 rounded-full flex items-center justify-center text-zinc-600 hover:bg-white disabled:opacity-30 cursor-pointer disabled:cursor-default transition-colors';
const btnGrey = 'inline-flex items-center gap-2 h-10 px-4 rounded-full bg-zinc-100 hover:bg-zinc-200 text-sm font-medium text-zinc-900 transition-colors cursor-pointer';

const Toggle: React.FC<{ label: string; checked: boolean; onChange: (v: boolean) => void }> = ({ label, checked, onChange }) => (
  <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
    <span className="text-xs text-zinc-600">{label}</span>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only peer" />
    <span className="relative w-9 h-5 rounded-full bg-zinc-200 peer-checked:bg-zinc-900 transition-colors after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" aria-hidden="true" />
  </label>
);

const Panel: React.FC<{ title: string; desc: string; aside?: React.ReactNode; children: React.ReactNode }> = ({ title, desc, aside, children }) => (
  <section className="bg-white rounded-panel p-5">
    <div className="flex items-start gap-3">
      <div className="mr-auto min-w-0">
        <h2 className="text-base font-medium text-zinc-900">{title}</h2>
        <p className="text-sm text-zinc-500">{desc}</p>
      </div>
      {aside}
    </div>
    <div className="mt-4 space-y-3">{children}</div>
  </section>
);

// Up/down/remove controls for a row in an editable list.
const RowControls: React.FC<{ index: number; count: number; label: string; onMove: (dir: -1 | 1) => void; onRemove?: () => void }> = ({ index, count, label, onMove, onRemove }) => (
  <div className="flex items-center shrink-0">
    <button type="button" onClick={() => onMove(-1)} disabled={index === 0} aria-label={`Naikkan ${label}`} className={iconBtn}><ArrowUp className="w-4 h-4" aria-hidden="true" /></button>
    <button type="button" onClick={() => onMove(1)} disabled={index === count - 1} aria-label={`Turunkan ${label}`} className={iconBtn}><ArrowDown className="w-4 h-4" aria-hidden="true" /></button>
    {onRemove && (
      <button type="button" onClick={onRemove} aria-label={`Hapus ${label}`} className={`${iconBtn} hover:text-error`}><Trash2 className="w-4 h-4" aria-hidden="true" /></button>
    )}
  </div>
);

// Checklist with ordering. `chosen` holds ids in display order.
const ItemPicker: React.FC<{ items: Item[]; chosen: string[]; onChange: (ids: string[]) => void; empty: string }> = ({ items, chosen, onChange, empty }) => {
  if (items.length === 0) return <p className="rounded-card bg-zinc-100 px-4 py-6 text-center text-sm text-zinc-600">{empty}</p>;
  const byId = new Map(items.map((i) => [i.id, i]));
  const live = chosen.filter((id) => byId.has(id));
  const ordered = [...live.map((id) => byId.get(id)!), ...items.filter((i) => !live.includes(i.id))];
  const toggle = (id: string) => onChange(live.includes(id) ? live.filter((x) => x !== id) : [...live, id]);
  return (
    <ul className="space-y-2">
      {ordered.map((it) => {
        const pos = live.indexOf(it.id);
        const on = pos >= 0;
        return (
          <li key={it.id} className={`flex items-center gap-3 rounded-card px-3 py-2.5 transition-colors ${on ? 'bg-zinc-100' : 'bg-white ring-1 ring-zinc-200'}`}>
            <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
              <input type="checkbox" checked={on} onChange={() => toggle(it.id)} className="w-4 h-4 accent-zinc-900 cursor-pointer shrink-0" />
              <span className="min-w-0">
                <span className={`block text-sm truncate ${on ? 'text-zinc-900' : 'text-zinc-500'}`}>{it.title}</span>
                <span className="block text-xs text-zinc-500 truncate">{it.meta}</span>
              </span>
            </label>
            {on && <RowControls index={pos} count={live.length} label={it.title} onMove={(d) => onChange(swap(live, pos, pos + d))} />}
          </li>
        );
      })}
    </ul>
  );
};

// Editor for one CV of the library.
const CVEditor: React.FC<{
  user: UserProfile;
  cv: CvConfig;
  isMain: boolean;
  onBack: () => void;
  onSave: (cv: CvConfig, links: Pick<UserProfile, 'githubUrl' | 'linkedinUrl' | 'portfolioUrl' | 'instagramUrl'>) => Promise<void>;
  onMakeMain: () => Promise<void>;
}> = ({ user, cv, isMain, onBack, onSave, onMakeMain }) => {
  const { projects } = useProjects();
  const { achievements } = useAchievements();
  const verified = useMemo(() => selectCvItems(user, undefined, projects, achievements), [user, projects, achievements]);

  const projectItems: Item[] = [...verified.allProjects]
    .sort((a, b) => (b.assessment?.finalScore ?? 0) - (a.assessment?.finalScore ?? 0))
    .map((p) => ({ id: p.id, title: p.title, meta: [p.category, p.assessment ? `Nilai ${p.assessment.finalScore}` : ''].filter(Boolean).join(' · ') }));
  const prestasiItems: Item[] = verified.allPrestasi.map((a) => ({ id: a.id, title: a.title, meta: [a.level, a.organizer, a.year].filter(Boolean).join(' · ') }));

  const saved = cv;
  const [name, setName] = useState(cv.name ?? '');
  const [role, setRole] = useState(cv.role ?? '');
  const [links, setLinks] = useState({
    githubUrl: user.githubUrl ?? '',
    linkedinUrl: user.linkedinUrl ?? '',
    portfolioUrl: user.portfolioUrl ?? '',
    instagramUrl: user.instagramUrl ?? ''
  });
  const [headline, setHeadline] = useState(saved?.headline ?? '');
  // null = not chosen yet: default to the 4 best-scored projects and every prestasi (data may still be loading).
  const [projectChoice, setProjectIds] = useState<string[] | null>(saved?.projectIds ?? null);
  const [prestasiChoice, setPrestasiIds] = useState<string[] | null>(saved?.prestasiIds ?? null);
  const projectIds = projectChoice ?? projectItems.slice(0, 4).map((i) => i.id);
  const prestasiIds = prestasiChoice ?? prestasiItems.map((i) => i.id);
  const [skills, setSkills] = useState<string[]>(saved?.skills ?? user.skills ?? []);
  const [experiences, setExperiences] = useState<CvExperience[]>(saved?.experiences ?? []);
  const [education, setEducation] = useState<CvEducation[]>(saved?.education ?? []);
  const [showContact, setShowContact] = useState(!saved?.hideContact);
  const [showEducation, setShowEducation] = useState(!saved?.hideEducation);
  const [showExperience, setShowExperience] = useState(!saved?.hideExperience);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');

  const config: CvConfig = {
    id: cv.id,
    name: name.trim() || 'CV tanpa nama',
    role: role.trim(),
    headline: headline.trim(),
    projectIds,
    prestasiIds,
    skills,
    experiences,
    education,
    hideContact: !showContact,
    hideEducation: !showEducation,
    hideExperience: !showExperience
  };
  const draftUser: UserProfile = { ...user, ...links };
  const selected = selectCvItems(draftUser, config, projects, achievements);

  // Compare against what is stored, to flag unsaved work.
  const snapshot = () => JSON.stringify([links, config]);
  const [savedSnapshot, setSavedSnapshot] = useState(snapshot);
  const dirty = snapshot() !== savedSnapshot;

  const leave = () => {
    if (!dirty || window.confirm('Perubahan CV belum disimpan. Tinggalkan halaman ini?')) onBack();
  };

  const save = async () => {
    setStatus('saving');
    try {
      await onSave(config, links);
      setSavedSnapshot(snapshot());
      setStatus('saved');
      setTimeout(() => setStatus('idle'), 2500);
    } catch (err) {
      console.error('Gagal menyimpan CV:', err);
      setStatus('error');
    }
  };

  const setExp = (i: number, patch: Partial<CvExperience>) => setExperiences((prev) => prev.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  const setEdu = (i: number, patch: Partial<CvEducation>) => setEducation((prev) => prev.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  const allSkills = [...new Set([...(user.skills ?? []), ...skills])];

  const editor = (
    <div className="space-y-4">
      <Panel title="Identitas" desc="Role dan ringkasan tampil di bagian atas CV.">
        <div>
          <label htmlFor="cv-name" className="mb-1.5 block text-sm text-zinc-700">Nama CV</label>
          <input id="cv-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Magang Frontend" maxLength={40} className={inputClass} />
          <p className="mt-1.5 text-xs text-zinc-500">Hanya terlihat oleh Anda, untuk membedakan CV di library.</p>
        </div>
        <div>
          <label htmlFor="cv-role" className="mb-1.5 block text-sm text-zinc-700">Role Anda</label>
          <input id="cv-role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Contoh: Frontend Developer, UI/UX Enthusiast" maxLength={60} className={inputClass} />
          <p className="mt-1.5 text-xs text-zinc-500">Role yang disasar CV ini. {isMain ? 'Karena ini CV utama, role ini juga tampil di profil publik.' : 'Tampil di profil publik bila CV ini dijadikan utama.'}</p>
        </div>
        <div>
          <label htmlFor="cv-summary" className="mb-1.5 block text-sm text-zinc-700">Ringkasan diri</label>
          <textarea id="cv-summary" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder={user.bio || 'Siswa SIJA yang fokus di pengembangan web...'} maxLength={500} className={textareaClass} />
          <p className="mt-1 text-xs text-zinc-500 flex justify-between gap-3"><span>Kosongkan untuk memakai bio profil.</span><span className="tabular-nums">{headline.length}/500</span></p>
        </div>
      </Panel>

      <Panel title="Kontak" desc="Tautan ini juga mengubah profil publik Anda." aside={<Toggle label="Tampilkan" checked={showContact} onChange={setShowContact} />}>
        <p className="flex items-center gap-2 h-11 px-4 rounded-card bg-zinc-100 text-sm text-zinc-700">
          <Lock className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden="true" />{user.email}<span className="text-zinc-500">· email akun</span>
        </p>
        {[
          { key: 'githubUrl' as const, label: 'GitHub', icon: Github, ph: 'https://github.com/username' },
          { key: 'linkedinUrl' as const, label: 'LinkedIn', icon: Linkedin, ph: 'https://linkedin.com/in/username' },
          { key: 'portfolioUrl' as const, label: 'Website portofolio', icon: Globe, ph: 'https://namaanda.dev' },
          { key: 'instagramUrl' as const, label: 'Instagram', icon: Instagram, ph: 'https://instagram.com/username' }
        ].map((l) => (
          <div key={l.key} className="relative">
            <l.icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" aria-hidden="true" />
            <input type="url" value={links[l.key]} onChange={(e) => setLinks({ ...links, [l.key]: e.target.value })} placeholder={l.ph} aria-label={l.label} className={`${inputClass} pl-11`} />
          </div>
        ))}
      </Panel>

      <Panel title="Pengalaman" desc="Magang, organisasi, kepanitiaan, atau proyek lepas." aside={<Toggle label="Tampilkan" checked={showExperience} onChange={setShowExperience} />}>
        {experiences.map((e, i) => (
          <div key={e.id} className="rounded-card bg-zinc-100 p-3 space-y-2">
            <div className="flex items-center gap-2">
              <p className="mr-auto text-sm text-zinc-700 truncate">{e.title || `Pengalaman ${i + 1}`}</p>
              <RowControls index={i} count={experiences.length} label={e.title || `pengalaman ${i + 1}`} onMove={(d) => setExperiences(swap(experiences, i, i + d))} onRemove={() => setExperiences(experiences.filter((_, j) => j !== i))} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input value={e.title} onChange={(ev) => setExp(i, { title: ev.target.value })} placeholder="Posisi, mis. Frontend Intern" aria-label="Posisi" className={inputClass} />
              <input value={e.org} onChange={(ev) => setExp(i, { org: ev.target.value })} placeholder="Tempat / organisasi" aria-label="Tempat atau organisasi" className={inputClass} />
              <select value={e.type} onChange={(ev) => setExp(i, { type: ev.target.value })} aria-label="Jenis pengalaman" className={`${inputClass} cursor-pointer`}>
                {EXPERIENCE_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input type="month" value={e.start} onChange={(ev) => setExp(i, { start: ev.target.value })} aria-label="Mulai" className={inputClass} />
                <input type="month" value={e.end} onChange={(ev) => setExp(i, { end: ev.target.value })} aria-label="Selesai (kosongkan jika masih berjalan)" title="Kosongkan jika masih berjalan" className={inputClass} />
              </div>
            </div>
            <textarea value={e.description} onChange={(ev) => setExp(i, { description: ev.target.value })} placeholder="Apa yang Anda kerjakan dan hasilnya" aria-label="Deskripsi" rows={2} maxLength={300} className={textareaClass} />
          </div>
        ))}
        <button type="button" onClick={() => setExperiences([...experiences, { id: newId(), title: '', org: '', type: 'Magang', start: '', end: '', description: '' }])} className={btnGrey}>
          <Plus className="w-4 h-4" aria-hidden="true" />Tambah pengalaman
        </button>
        {experiences.length > 0 && <p className="text-xs text-zinc-500">Kosongkan tanggal selesai jika masih berjalan. Bagian ini diisi sendiri, jadi tidak bertanda terverifikasi.</p>}
      </Panel>

      <Panel title="Pendidikan" desc="SMK diisi otomatis dari data sekolah." aside={<Toggle label="Tampilkan" checked={showEducation} onChange={setShowEducation} />}>
        <p className="flex items-center gap-2 px-4 py-3 rounded-card bg-zinc-100 text-sm text-zinc-700">
          <Lock className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden="true" />
          SMK Telkom Sidoarjo<span className="text-zinc-500">· {[user.major, user.batch].filter(Boolean).join(' · ')}</span>
        </p>
        {education.map((e, i) => (
          <div key={e.id} className="rounded-card ring-1 ring-zinc-200 p-3 space-y-2">
            <div className="flex items-center gap-2">
              <input value={e.school} onChange={(ev) => setEdu(i, { school: ev.target.value })} placeholder="Nama sekolah / lembaga" aria-label="Nama sekolah" className={`${inputClass} flex-1`} />
              <RowControls index={i} count={education.length} label={e.school || `pendidikan ${i + 1}`} onMove={(d) => setEducation(swap(education, i, i + d))} onRemove={() => setEducation(education.filter((_, j) => j !== i))} />
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_5.5rem_5.5rem] gap-2">
              <input value={e.program} onChange={(ev) => setEdu(i, { program: ev.target.value })} placeholder="Jurusan / program (opsional)" aria-label="Program" className={inputClass} />
              <input inputMode="numeric" maxLength={4} value={e.start} onChange={(ev) => setEdu(i, { start: ev.target.value.replace(/\D/g, '') })} placeholder="Mulai" aria-label="Tahun mulai" className={inputClass} />
              <input inputMode="numeric" maxLength={4} value={e.end} onChange={(ev) => setEdu(i, { end: ev.target.value.replace(/\D/g, '') })} placeholder="Selesai" aria-label="Tahun selesai" className={inputClass} />
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setEducation([...education, { id: newId(), school: '', program: '', start: '', end: '' }])} className={btnGrey}>
          <Plus className="w-4 h-4" aria-hidden="true" />Tambah pendidikan
        </button>
      </Panel>

      <Panel title="Karya" desc="Centang yang masuk CV, lalu atur urutannya. Disarankan 3–5 karya.">
        <ItemPicker items={projectItems} chosen={projectIds} onChange={setProjectIds} empty="Belum ada karya terverifikasi. Karya muncul di sini setelah dinilai guru DTP." />
      </Panel>

      <Panel title="Prestasi" desc="Prestasi yang sudah divalidasi guru Kesiswaan.">
        <ItemPicker items={prestasiItems} chosen={prestasiIds} onChange={setPrestasiIds} empty="Belum ada prestasi tervalidasi." />
      </Panel>

      <Panel title="Keahlian" desc="Pilih yang relevan dengan posisi yang Anda lamar. Tambah keahlian baru di Sunting Profil.">
        {allSkills.length === 0 ? (
          <p className="rounded-card bg-zinc-100 px-4 py-6 text-center text-sm text-zinc-600">Belum ada keahlian di profil.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {allSkills.map((sk) => {
              const on = skills.includes(sk);
              return (
                <button key={sk} type="button" onClick={() => setSkills(on ? skills.filter((x) => x !== sk) : [...skills, sk])} aria-pressed={on} className={`h-9 px-4 rounded-full text-sm transition-colors cursor-pointer ${on ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'}`}>
                  {sk}
                </button>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <PageHeader
        title={name.trim() || 'CV tanpa nama'}
        description={isMain ? 'CV utama: ini yang dibuka guru dan DUDI dari profil Anda.' : 'Atur isi CV dan lihat hasilnya langsung.'}
        backLabel="CV Saya"
        onBack={leave}
        action={
          <div className="flex flex-wrap items-center justify-end gap-2">
            {status === 'saved' ? (
              <span className="inline-flex items-center gap-1.5 text-sm text-success-text" role="status"><CheckCircle2 className="w-4 h-4" aria-hidden="true" />Tersimpan</span>
            ) : status === 'error' ? (
              <span className="text-sm text-error-text" role="alert">Gagal menyimpan. Coba lagi.</span>
            ) : dirty ? (
              <span className="inline-flex items-center gap-1.5 text-sm text-zinc-600"><span className="w-2 h-2 rounded-full bg-warning" aria-hidden="true" />Belum disimpan</span>
            ) : null}
            {!isMain && (
              <SecondaryButton type="button" onClick={onMakeMain} disabled={dirty} title={dirty ? 'Simpan perubahan dulu' : undefined}>
                <Star className="w-4 h-4" aria-hidden="true" />Jadikan utama
              </SecondaryButton>
            )}
            <SecondaryButton type="button" onClick={printCv}>
              <Printer className="w-4 h-4" aria-hidden="true" />Cetak / PDF
            </SecondaryButton>
            <PrimaryButton type="button" onClick={save} disabled={status === 'saving' || !dirty} icon={<Save className="w-4 h-4" aria-hidden="true" />}>
              {status === 'saving' ? 'Menyimpan...' : 'Simpan CV'}
            </PrimaryButton>
          </div>
        }
      />

      <div className="lg:hidden inline-flex p-1 rounded-full bg-white">
        {(['edit', 'preview'] as const).map((v) => (
          <button key={v} type="button" onClick={() => setMobileView(v)} aria-pressed={mobileView === v} className={`h-9 px-4 rounded-full text-sm cursor-pointer ${mobileView === v ? 'bg-zinc-900 text-white' : 'text-zinc-600'}`}>
            {v === 'edit' ? 'Edit' : 'Pratinjau'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className={`lg:col-span-5 ${mobileView === 'preview' ? 'hidden lg:block' : ''}`}>{editor}</div>
        <div className={`lg:col-span-7 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto rounded-panel bg-zinc-200/60 p-3 ${mobileView === 'edit' ? 'hidden lg:block' : ''}`}>
          <ScaledPage>
            <CVDocument user={draftUser} config={config} projects={selected.projects} prestasi={selected.prestasi} />
          </ScaledPage>
        </div>
      </div>
    </div>
  );
};

// Action menu on a library card.
const CardMenu: React.FC<{ label: string; actions: { label: string; onClick: () => void; danger?: boolean; disabled?: boolean }[] }> = ({ label, actions }) => {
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
    <div ref={ref} className="relative shrink-0">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-label={`Aksi untuk ${label}`} aria-haspopup="menu" aria-expanded={open} className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors cursor-pointer">
        <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 bottom-10 z-20 w-48 py-1.5 bg-white rounded-card border border-zinc-200 shadow-lg">
          {actions.map((a) => (
            <button
              key={a.label}
              type="button"
              role="menuitem"
              disabled={a.disabled}
              onClick={() => { setOpen(false); a.onClick(); }}
              className={`w-full text-left px-3.5 py-2 text-sm transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${a.danger ? 'text-error hover:bg-error-subtle' : 'text-zinc-700 hover:bg-zinc-100'}`}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const fmtUpdated = (v?: string) =>
  v ? `Diubah ${new Date(v).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}` : 'Belum pernah diubah';

export const StudentCVBuilder: React.FC<{ user: UserProfile; onPreview: (u: UserProfile) => void }> = ({ user, onPreview }) => {
  const { projects } = useProjects();
  const { achievements } = useAchievements();
  const { saveProfile } = useAuth();
  const cvs = getCvs(user);
  const main = getMainCv(user);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const verified = useMemo(() => selectCvItems(user, undefined, projects, achievements), [user, projects, achievements]);

  // Every library change writes the whole list; the main CV's role is mirrored to the profile.
  const persist = async (nextCvs: CvConfig[], nextMainId = main?.id ?? nextCvs[0]?.id, extra: Partial<UserProfile> = {}) => {
    setError(null);
    const mainCv = nextCvs.find((c) => c.id === nextMainId) ?? nextCvs[0];
    try {
      await saveProfile(user.uid, { cvs: nextCvs, mainCvId: mainCv?.id ?? '', customRole: mainCv?.role ?? '', ...extra });
    } catch (err) {
      console.error('Gagal menyimpan library CV:', err);
      setError('Perubahan gagal disimpan. Coba lagi.');
      throw err;
    }
  };

  const createCv = async () => {
    if (cvs.length >= MAX_CVS) return;
    const base: CvConfig = main
      ? { ...main, name: `${main.name || 'CV'} (salinan)` }
      : {
          name: 'CV Utama',
          projectIds: [...verified.allProjects].sort((a, b) => (b.assessment?.finalScore ?? 0) - (a.assessment?.finalScore ?? 0)).slice(0, 4).map((p) => p.id),
          prestasiIds: verified.allPrestasi.map((a) => a.id),
          skills: user.skills ?? []
        };
    const cv = { ...base, id: newId(), updatedAt: new Date().toISOString() };
    await persist([...cvs, cv]).catch(() => undefined);
    setEditingId(cv.id ?? null);
  };

  const duplicate = (cv: CvConfig) =>
    persist([...cvs, { ...cv, id: newId(), name: `${cv.name || 'CV'} (salinan)`, updatedAt: new Date().toISOString() }]).catch(() => undefined);

  const remove = (cv: CvConfig) => {
    if (!window.confirm(`Hapus "${cv.name}"? CV yang dihapus tidak bisa dikembalikan.`)) return;
    persist(cvs.filter((c) => c.id !== cv.id)).catch(() => undefined);
  };

  const makeMain = (cv: CvConfig) => persist(cvs, cv.id);

  const editing = cvs.find((c) => c.id === editingId);
  if (editing) {
    return (
      <CVEditor
        key={editing.id}
        user={user}
        cv={editing}
        isMain={editing.id === main?.id}
        onBack={() => setEditingId(null)}
        onMakeMain={() => makeMain(editing)}
        onSave={(cv, links) => persist(cvs.map((c) => (c.id === cv.id ? { ...cv, updatedAt: new Date().toISOString() } : c)), undefined, links)}
      />
    );
  }

  const ordered = [...cvs].sort((a, b) => (a.id === main?.id ? -1 : b.id === main?.id ? 1 : 0));

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <PageHeader
        title="CV Saya"
        description={`Buat CV berbeda untuk tiap role yang Anda sasar (maks ${MAX_CVS}). CV utama yang dibuka guru dan DUDI dari profil Anda.`}
        action={
          <PrimaryButton type="button" onClick={createCv} disabled={cvs.length >= MAX_CVS} icon={<Plus className="w-4 h-4" aria-hidden="true" />}>
            Buat CV baru
          </PrimaryButton>
        }
      />
      {error && <p className="px-4 py-3 bg-error-subtle rounded-full text-sm font-medium text-error-text" role="alert">{error}</p>}

      <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {ordered.map((cv) => {
          const isMain = cv.id === main?.id;
          const items = selectCvItems(user, cv, projects, achievements);
          const counts = [
            `${items.projects.length} karya`,
            `${items.prestasi.length} prestasi`,
            cv.experiences?.length ? `${cv.experiences.length} pengalaman` : ''
          ].filter(Boolean).join(' · ');
          return (
            <li key={cv.id} className="bg-white rounded-panel p-3 flex flex-col">
              <button type="button" onClick={() => setEditingId(cv.id ?? null)} aria-label={`Edit ${cv.name}`} className="relative block h-56 rounded-card bg-zinc-100 overflow-hidden cursor-pointer group">
                {/* Real first page of the CV, scaled down; inert so its links are not focusable. */}
                <div className="absolute inset-x-6 top-6 text-left pointer-events-none rounded-t-[6px] overflow-hidden shadow-[0_1px_3px_rgba(16,24,40,0.12)]" inert>
                  <ScaledPage>
                    <CVDocument id="" user={user} config={cv} projects={items.projects} prestasi={items.prestasi} />
                  </ScaledPage>
                </div>
                <span className="absolute inset-0 bg-zinc-900/0 group-hover:bg-zinc-900/5 transition-colors" />
                {isMain && (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 h-7 px-3 rounded-full bg-brand text-white text-xs font-medium">
                    <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />Utama
                  </span>
                )}
              </button>
              <div className="mt-3 px-1 flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-medium text-zinc-900 truncate">{cv.name || 'CV tanpa nama'}</h3>
                  <p className="text-sm text-zinc-600 italic truncate">{cv.role || 'Role belum diisi'}</p>
                  <p className="mt-2 text-xs text-zinc-500">{counts}</p>
                  <p className="text-xs text-zinc-500">{fmtUpdated(cv.updatedAt)}</p>
                </div>
                <CardMenu
                  label={cv.name || 'CV'}
                  actions={[
                    { label: 'Edit', onClick: () => setEditingId(cv.id ?? null) },
                    { label: 'Lihat & cetak', onClick: () => onPreview({ ...user, cvs, mainCvId: cv.id }) },
                    ...(isMain ? [] : [{ label: 'Jadikan utama', onClick: () => makeMain(cv).catch(() => undefined) }]),
                    { label: 'Duplikat', onClick: () => duplicate(cv), disabled: cvs.length >= MAX_CVS },
                    ...(isMain ? [] : [{ label: 'Hapus', danger: true, onClick: () => remove(cv) }])
                  ]}
                />
              </div>
            </li>
          );
        })}

        {cvs.length < MAX_CVS && (
          <li>
            <button type="button" onClick={createCv} className="w-full h-full min-h-[22rem] rounded-panel border-2 border-dashed border-zinc-300 hover:border-zinc-400 hover:bg-white/60 flex flex-col items-center justify-center gap-2 text-zinc-600 transition-colors cursor-pointer">
              <span className="w-11 h-11 rounded-full bg-white flex items-center justify-center"><Plus className="w-5 h-5" aria-hidden="true" /></span>
              <span className="text-sm font-medium text-zinc-900">Buat CV baru</span>
              <span className="text-xs text-zinc-500 max-w-[14rem] text-center">{main ? 'Dimulai dari salinan CV utama Anda.' : 'Dimulai dari karya dan prestasi terbaik Anda.'}</span>
            </button>
          </li>
        )}
      </ul>
      {main && <p className="text-xs text-zinc-500">CV utama tidak bisa dihapus. Jadikan CV lain utama terlebih dahulu.</p>}
    </div>
  );
};
