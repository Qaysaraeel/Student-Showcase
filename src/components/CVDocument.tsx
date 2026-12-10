// The CV as one A4 page. Shared by the live preview in "CV Saya", the CV modal and printing,
// so what the student sees is exactly what guru/DUDI see and print.
import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Github, Globe, Instagram, Linkedin, Mail, ShieldCheck, Trophy } from 'lucide-react';
import type { CvConfig, Project, UserProfile } from '../types';
import type { UnifiedAchievement } from '../context/AchievementContext';
import { normalizeTingkatJuara } from './StudentWorkspace';

export const A4_WIDTH = 794; // px at 96dpi
export const MAX_CVS = 5;

// The student's CV library. Older accounts stored one `cvConfig`; it becomes the first, main CV.
// Every student always has at least one CV: a default built from their profile and verified work
// (empty config = show everything verified). It is saved for real the first time they edit it.
export function getCvs(user: UserProfile): CvConfig[] {
  if (user.cvs?.length) return user.cvs;
  if (!user.cvConfig && !user.customRole) return [{ id: 'cv-default', name: 'CV Utama', role: user.specialization || undefined }];
  return [{ ...user.cvConfig, id: user.cvConfig?.id || 'cv-1', name: user.cvConfig?.name || 'CV Utama', role: user.cvConfig?.role ?? user.customRole }];
}

export function getMainCv(user: UserProfile): CvConfig | undefined {
  const cvs = getCvs(user);
  return cvs.find((c) => c.id === user.mainCvId) ?? cvs[0];
}

// Verified items for this student, filtered and ordered by the CV config.
export function selectCvItems(user: UserProfile, cfg: CvConfig | undefined, projects: Project[], achievements: UnifiedAchievement[]) {
  const allProjects = projects.filter(
    (p) => p.status === 'approved' && (p.authorId === user.uid || p.teamMembers?.some((m) => m.id === user.uid))
  );
  const allPrestasi = achievements.filter((a) => a.authorId === user.uid && a.status === 'approved');
  const pick = <T extends { id: string }>(all: T[], ids?: string[]) =>
    ids ? ids.map((id) => all.find((x) => x.id === id)).filter((x): x is T => !!x) : all;
  return { allProjects, allPrestasi, projects: pick(allProjects, cfg?.projectIds), prestasi: pick(allPrestasi, cfg?.prestasiIds) };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const month = (v: string) => {
  const [y, m] = v.split('-');
  return m ? `${MONTHS[Number(m) - 1] ?? ''} ${y}` : y;
};
const period = (start: string, end: string, fmt: (v: string) => string) =>
  start ? `${fmt(start)} – ${end ? fmt(end) : 'Sekarang'}` : end ? fmt(end) : '';

export const CVDocument: React.FC<{
  user: UserProfile;
  config?: CvConfig;
  projects: Project[];
  prestasi: UnifiedAchievement[];
  onOpenProject?: (p: Project) => void;
  id?: string; // printCv looks up 'cv-doc'; thumbnails pass '' so only the real page carries it
}> = ({ user, config: cfg, projects, prestasi, onOpenProject, id = 'cv-doc' }) => {
  const role = cfg?.role?.trim();
  const summary = cfg?.headline?.trim() || user.bio;
  const skills = cfg?.skills ?? user.skills ?? [];
  const experiences = cfg?.hideExperience ? [] : (cfg?.experiences ?? []).filter((e) => e.title || e.org);
  const contacts = [
    { icon: Mail, value: user.email, href: user.email && `mailto:${user.email}` },
    { icon: Github, value: user.githubUrl, href: user.githubUrl },
    { icon: Linkedin, value: user.linkedinUrl, href: user.linkedinUrl },
    { icon: Globe, value: user.portfolioUrl, href: user.portfolioUrl },
    { icon: Instagram, value: user.instagramUrl, href: user.instagramUrl }
  ].filter((c) => c.value);
  const education = [
    { id: 'smk', school: 'SMK Telkom Sidoarjo', program: [user.major && `Kompetensi Keahlian ${user.major}`, user.batch].filter(Boolean).join(' · '), start: '', end: '', verified: true },
    ...(cfg?.education ?? []).filter((e) => e.school).map((e) => ({ ...e, verified: false }))
  ];

  const H = 'text-xs font-bold uppercase tracking-wider text-zinc-500';
  const brandBadge = 'inline-flex items-center px-2 py-0.5 text-xs font-bold text-white bg-brand rounded-xs uppercase tracking-wider shadow-2xs';
  // Month and year only; a bare year or free text stays as written.
  const fmtDate = (v?: string) => {
    if (!v || /^\d{4}$/.test(v.trim())) return v || '';
    const d = new Date(v);
    return isNaN(d.getTime()) ? v : d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
  };

  return (
    <article id={id || undefined} className="bg-white text-zinc-900 font-sans space-y-8" style={{ width: A4_WIDTH, minHeight: 1123, padding: 40 }}>
      {/* Institutional school letterhead */}
      <div className="border-b-2 border-zinc-900 pb-6 flex items-center gap-4">
        <img src="/assets/aistudio/Group_1000010861_a11cf0d0.png" alt="Logo SMK Telkom Sidoarjo" className="w-20 h-20 object-contain shrink-0" />
        <div>
          <p className="text-xs font-mono tracking-wider uppercase text-zinc-500 font-semibold">YAYASAN PENDIDIKAN TELKOM • SKADA HUB</p>
          <h1 className="text-2xl font-black text-zinc-900 tracking-tight">SMK TELKOM SIDOARJO</h1>
          <p className="text-xs text-zinc-500">Jl. Raya Pecantingan, Sekardangan, Kec. Sidoarjo, Kabupaten Sidoarjo, Jawa Timur 61215</p>
          <div className="mt-1 flex items-center gap-3 text-xs text-zinc-500 font-mono">
            <span>NPSN: 69949576</span><span>•</span><span>Akreditasi A</span><span>•</span><span>PjBL Talent Certified</span>
          </div>
        </div>
      </div>

      {/* Student profile */}
      <div className="pb-6 border-b border-zinc-200 flex items-start gap-5">
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt={user.displayName} className="w-36 h-36 rounded-panel object-cover border-2 border-zinc-200 shrink-0 shadow-sm" />
        ) : (
          <span className="w-36 h-36 rounded-panel border-2 border-zinc-200 bg-zinc-100 shrink-0 flex items-center justify-center text-4xl font-bold text-zinc-500" aria-hidden="true">
            {user.displayName.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('')}
          </span>
        )}
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-extrabold text-zinc-900">
            {user.displayName}
            {role && <span className="font-normal italic text-zinc-500"> – {role}</span>}
          </h2>
          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs font-medium text-zinc-700">
            {user.specialization && <span className="text-zinc-950 font-bold">{user.specialization}</span>}
            {user.specialization && <span className="text-zinc-300 font-normal" aria-hidden="true">•</span>}
            {user.major && <span className={brandBadge}>{user.major}</span>}
            {user.batch && <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold text-zinc-700 bg-zinc-100 rounded-xs border border-zinc-200/80">{user.batch}</span>}
          </div>
          {summary && <p className="mt-3 text-sm text-zinc-700 leading-relaxed">{summary}</p>}
          {!cfg?.hideContact && contacts.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-4">
              {contacts.map((c) => (
                <a key={c.value} href={c.href} target="_blank" rel="noopener noreferrer" title={c.value} className="w-10 h-10 rounded-card bg-brand hover:bg-brand-hover text-white flex items-center justify-center shadow-xs transition-colors">
                  <c.icon className="w-5 h-5 text-white" aria-hidden="true" />
                  <span className="sr-only">{c.value}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {skills.length > 0 && (
        <div className="pb-6 border-b border-zinc-200">
          <h3 className={`${H} mb-3`}>Kompetensi Teknis & Alat Kerja Teruji</h3>
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <span key={s} className="font-mono text-xs px-3 py-1 rounded-control bg-[#F8F9FA] text-zinc-900 border border-zinc-200 font-semibold">{s}</span>
            ))}
          </div>
        </div>
      )}

      {experiences.length > 0 && (
        <div className="pb-6 border-b border-zinc-200">
          <h3 className={H}>Pengalaman</h3>
          <p className="text-xs text-zinc-500 mb-4">Pengalaman magang, organisasi, dan kegiatan yang dicantumkan oleh siswa.</p>
          <div className="space-y-3">
            {experiences.map((e) => (
              <div key={e.id} className="p-4 rounded-card border border-zinc-200 bg-white break-inside-avoid">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-base text-zinc-900">{e.title}</span>
                    {e.type && <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200 font-medium">{e.type}</span>}
                  </div>
                  <span className="font-mono text-xs text-zinc-500">{period(e.start, e.end, month)}</span>
                </div>
                {e.org && <p className="text-xs font-semibold text-zinc-700">{e.org}</p>}
                {e.description && <p className="mt-1.5 text-xs text-zinc-600 leading-relaxed whitespace-pre-line">{e.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {projects.length > 0 && (
        <div className="pb-6 border-b border-zinc-200">
          <h3 className={H}>Portofolio Proyek PjBL Terverifikasi Institusi ({projects.length})</h3>
          <p className="text-xs text-zinc-500 mb-4">Seluruh karya di bawah ini telah diuji dan dinilai oleh dewan guru pembimbing SMK Telkom Sidoarjo.</p>
          <div className="space-y-4">
            {projects.map((p) => (
              <div key={p.id} className="p-4 rounded-card border border-zinc-200 bg-white break-inside-avoid">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-base text-zinc-900">{p.title}</span>
                    {p.assessment && (
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-success-subtle text-success-text border border-success/30 font-semibold">
                        Verified: Nilai {p.assessment.finalScore}{p.assessment.gradePredicate ? ` (${p.assessment.gradePredicate})` : ''}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-xs text-zinc-500">{fmtDate(p.verifiedAt || p.createdAt)}</span>
                </div>
                {(p.tagline || p.description) && <p className="text-xs text-zinc-600 leading-relaxed mb-2.5 line-clamp-3">{p.tagline || p.description}</p>}
                {p.techStack?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {p.techStack.map((t) => (
                      <span key={t} className="font-mono text-xs px-1.5 py-0.5 rounded bg-[#F8F9FA] text-zinc-700 border border-zinc-200">{t}</span>
                    ))}
                  </div>
                )}
                <div className="mt-3 pt-2 border-t border-zinc-200 flex items-center justify-between">
                  <span className={brandBadge}>{p.category}</span>
                  {onOpenProject && (
                    <button type="button" onClick={() => onOpenProject(p)} className="no-print inline-flex items-center gap-1 px-2.5 py-1 rounded-control bg-zinc-900 hover:bg-brand text-white text-xs font-bold transition-colors cursor-pointer">
                      Lihat Proyek<ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {prestasi.length > 0 && (
        <div className="pb-6 border-b border-zinc-200">
          <div className="flex items-center gap-2">
            <h3 className={H}>Rekam Prestasi & Penghargaan Terverifikasi</h3>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-success-subtle text-success-text">{prestasi.length} Terverifikasi</span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5 mb-4">Kejuaraan dan penghargaan yang telah divalidasi oleh guru pembimbing SMK Telkom Sidoarjo.</p>
          <div className="space-y-3">
            {prestasi.map((a) => (
              <div key={a.id} className="p-4 rounded-panel border border-zinc-200 bg-white flex items-start gap-4 shadow-2xs break-inside-avoid">
                <div className="w-11 h-11 rounded-panel bg-brand text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Trophy className="w-5 h-5 text-white" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-base text-zinc-900">{a.title}</span>
                      {(a.badge || a.category) && <span className="bg-brand text-white text-xs font-bold px-2.5 py-0.5 rounded-control uppercase tracking-wider font-mono">{a.badge || a.category}</span>}
                      <span className="bg-zinc-100 text-zinc-700 border border-zinc-200 text-xs font-mono px-2.5 py-0.5 rounded-control font-medium">Tingkat {normalizeTingkatJuara(a.level || a.badge)}</span>
                    </div>
                    <span className="font-mono text-sm text-zinc-600 font-semibold whitespace-nowrap shrink-0">{fmtDate(a.date || a.year)}</span>
                  </div>
                  {a.description && <p className="text-[13px] text-zinc-600 leading-relaxed">{a.description}</p>}
                  {a.organizer && (
                    <p className="mt-3 pt-2.5 border-t border-zinc-100 text-xs text-zinc-500">
                      Penyelenggara: <strong className="text-zinc-700 font-semibold">{a.organizer}</strong>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!cfg?.hideEducation && (
        <div>
          <h3 className={`${H} mb-3`}>Riwayat Pendidikan</h3>
          <div className="space-y-3 text-xs">
            {education.map((e) => (
              <div key={e.id} className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-bold text-zinc-900 inline-flex items-center gap-1.5">
                    {e.school}
                    {e.verified && <ShieldCheck className="w-3.5 h-3.5 text-success" aria-label="Terverifikasi sekolah" />}
                  </p>
                  {e.program && <p className="text-zinc-500">{e.program}</p>}
                </div>
                <span className="font-mono text-zinc-500 whitespace-nowrap">{e.verified ? 'Sekarang' : period(e.start, e.end, (v) => v)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Official sign-off footer */}
      <div className="pt-6 border-t border-zinc-200 flex items-end justify-between gap-6">
        <div className="text-xs text-zinc-500 space-y-0.5">
          <p>Dokumen ini diterbitkan secara otomatis oleh sistem <strong>Showcase SKADA HUB</strong>.</p>
          <p>Karya, prestasi, dan pendidikan SMK diverifikasi sekolah; pengalaman dan pendidikan lain diisi oleh siswa.</p>
        </div>
        <p className="text-xs text-zinc-500 shrink-0">Sidoarjo, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>
    </article>
  );
};

// Fits the fixed-width A4 page into whatever width its container has.
export const ScaledPage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ scale: 1, height: 0 });
  useEffect(() => {
    const measure = () => {
      if (!outer.current || !inner.current) return;
      const scale = Math.min(1, outer.current.clientWidth / A4_WIDTH);
      setBox({ scale, height: inner.current.offsetHeight * scale });
    };
    const ro = new ResizeObserver(measure);
    if (outer.current) ro.observe(outer.current);
    if (inner.current) ro.observe(inner.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} className="w-full overflow-hidden" style={{ height: box.height || undefined }}>
      <div ref={inner} className="origin-top-left shadow-sm" style={{ width: A4_WIDTH, transform: `scale(${box.scale})` }}>
        {children}
      </div>
    </div>
  );
};

// Prints only the CV: copies it with the app's styles into a hidden iframe, so no app chrome leaks into the PDF.
export function printCv() {
  const doc = document.getElementById('cv-doc');
  if (!doc) return;
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(frame);
  const styles = [...document.querySelectorAll('style, link[rel="stylesheet"]')].map((n) => n.outerHTML).join('');
  const d = frame.contentDocument!;
  d.open();
  d.write(`<!doctype html><html><head><meta charset="utf-8"><title>CV</title>${styles}<style>@page{size:A4;margin:0}html,body{margin:0;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.no-print{display:none!important}</style></head><body>${doc.outerHTML}</body></html>`);
  d.close();
  // Give images and fonts a moment to load before the print dialog snapshots the page.
  setTimeout(() => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    setTimeout(() => frame.remove(), 1000);
  }, 600);
}
