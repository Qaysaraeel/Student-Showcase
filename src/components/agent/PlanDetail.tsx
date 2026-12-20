// One project plan as a page: milestones as a vertical stepper with checklists, progress, reasons, and its SKILL.md.
import React, { useState } from 'react';
import { Check, ChevronDown, Copy, Download, Upload } from 'lucide-react';
import type { AgentProposal, UserProfile } from '../../types';
import { AXES } from '../../data/skillQuestionnaire';
import { MILESTONES, planProgress, taskKey } from '../../lib/agent/tasks';
import { buildSkillMd, skillMdFilename } from '../../lib/agent/skillMd';
import { PageHeader, PrimaryButton, SecondaryButton } from '../FormKit';
import { useMdActions } from './Modal';
import type { AsistenKarier } from './useAsistenKarier';

const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-flex items-center h-7 px-3 rounded-full bg-zinc-100 text-xs text-zinc-700">{children}</span>
);

export const PlanDetail: React.FC<{ agent: AsistenKarier; plan: AgentProposal; user: UserProfile; onClose: () => void; onUpload?: () => void }> = ({
  agent,
  plan,
  user,
  onClose,
  onUpload
}) => {
  const p = plan.payload;
  const pr = planProgress(plan);
  const current = Math.max(0, pr.byMilestone.findIndex((m) => m.done < m.total));
  const [open, setOpen] = useState<number[]>([current]);
  const md = useMdActions();
  const skill = () => buildSkillMd(plan, user);

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <PageHeader
        title={p.title}
        description={p.problem}
        backLabel="Asisten Karier"
        onBack={onClose}
        action={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <SecondaryButton type="button" onClick={() => md.copy(skill())}>
              <Copy className="w-4 h-4" aria-hidden /> {md.copied ? 'Tersalin' : 'Salin SKILL.md'}
            </SecondaryButton>
            <PrimaryButton type="button" icon={<Download className="w-4 h-4" aria-hidden />} onClick={() => md.download(skill(), skillMdFilename(p))}>
              Unduh SKILL.md
            </PrimaryButton>
          </div>
        }
      />

      {agent.error && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-card px-4 py-3">{agent.error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Milestones: vertical stepper with checklists */}
        <section className="lg:col-span-8 bg-white rounded-panel p-6">
          <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">Milestone</p>
          <p className="mt-1 mb-5 text-sm text-zinc-600 leading-relaxed">{p.summary}</p>
          <ol className="space-y-2">
            {p.milestones.map((m, mi) => {
              const stat = pr.byMilestone[mi];
              const finished = stat.done === stat.total;
              const isCurrent = mi === current && !finished;
              const isOpen = open.includes(mi);
              return (
                <li key={m.key} className={`rounded-card border transition-colors ${isOpen ? 'border-zinc-200' : 'border-zinc-100'}`}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen((o) => (isOpen ? o.filter((x) => x !== mi) : [...o, mi]))}
                    className="w-full flex items-center gap-4 px-4 py-3.5 text-left rounded-card hover:bg-zinc-50 cursor-pointer"
                  >
                    <span className={`shrink-0 w-9 h-9 grid place-items-center font-mono text-xs ${finished ? 'bg-zinc-900 text-white' : isCurrent ? 'bg-brand text-white' : 'bg-zinc-100 text-zinc-500'}`} aria-hidden>
                      {finished ? <Check className="w-4 h-4" /> : String(mi + 1).padStart(2, '0')}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                        {MILESTONES[mi].label}
                        {isCurrent && <span className="text-brand">· Berjalan</span>}
                        {finished && <span>· Selesai</span>}
                      </span>
                      <span className="block mt-0.5 text-[15px] font-medium text-zinc-900 truncate">{m.title}</span>
                    </span>
                    <span className="hidden sm:flex gap-1" aria-hidden>
                      {m.tasks.map((_, i) => (
                        <span key={i} className={`w-2.5 h-2.5 ${plan.progress?.[taskKey(m.key, i)] ? (finished ? 'bg-zinc-900' : 'bg-brand') : 'bg-zinc-200'}`} />
                      ))}
                    </span>
                    <span className="w-8 text-right text-xs text-zinc-500 tabular-nums">{stat.done}/{stat.total}</span>
                    <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
                  </button>
                  {isOpen && (
                    <div className="border-t border-zinc-100 px-4 pt-4 pb-3 sm:pl-[68px]">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">Tujuan</p>
                      <p className="mt-1 text-sm text-zinc-700">{m.goal}</p>
                      <ul className="mt-3 divide-y divide-zinc-100">
                        {m.tasks.map((t, i) => {
                          const done = !!plan.progress?.[taskKey(m.key, i)];
                          return (
                            <li key={i}>
                              <label className="group flex items-center gap-3 py-2.5 cursor-pointer">
                                <span className="relative shrink-0 w-4 h-4">
                                  <input
                                    type="checkbox"
                                    checked={done}
                                    aria-label={t.text}
                                    onChange={(e) => agent.toggleTask(plan.id, m.key, i, e.target.checked)}
                                    className="peer appearance-none absolute inset-0 border border-zinc-300 bg-white checked:bg-zinc-900 checked:border-zinc-900 group-hover:border-zinc-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 cursor-pointer"
                                  />
                                  <Check className="absolute inset-0.5 w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" strokeWidth={3} aria-hidden />
                                </span>
                                <span className={`flex-1 text-sm ${done ? 'text-zinc-400 line-through' : 'text-zinc-800'}`}>{t.text}</span>
                                <span className="font-mono text-[11px] text-zinc-400 tabular-nums">{t.hours}j</span>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                      {m.key === 'pamerkan' && onUpload && (
                        <div className="mt-3">
                          <SecondaryButton type="button" onClick={onUpload}>
                            <Upload className="w-4 h-4" aria-hidden /> Unggah ke Showcase
                          </SecondaryButton>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        {/* Side: progress, project facts, reasons */}
        <aside className="lg:col-span-4 lg:sticky lg:top-6 space-y-4">
          <section className="bg-zinc-900 text-white rounded-panel p-6">
            <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">Progres</p>
            <p className="mt-2 text-4xl font-medium tracking-tight tabular-nums">
              {pr.done}<span className="text-zinc-500">/{pr.total}</span>
            </p>
            <p className="text-sm text-zinc-400">tugas selesai{plan.status === 'done' ? ' · rencana selesai' : ''}</p>
            <ul className="mt-4 grid grid-cols-4 gap-1.5" aria-label="Progres per milestone">
              {pr.byMilestone.map((m, i) => (
                <li key={m.key}>
                  <span className="block h-1.5 bg-white/10">
                    <span className={`block h-full ${m.done === m.total ? 'bg-white' : 'bg-brand'}`} style={{ width: `${(m.done / m.total) * 100}%` }} />
                  </span>
                  <span className="mt-1.5 block text-[11px] text-zinc-400">{MILESTONES[i].label}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-white rounded-panel p-6">
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-zinc-500">Target karier</dt>
                <dd className="mt-1 font-medium text-zinc-900">{p.careerTarget}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Waktu</dt>
                <dd className="mt-1 font-medium text-zinc-900">{p.hoursPerWeek} jam/minggu</dd>
              </div>
            </dl>
            <p className="mt-5 text-xs text-zinc-500">Teknologi</p>
            <div className="mt-2 flex flex-wrap gap-2">{p.stack.map((s) => <Chip key={s}>{s}</Chip>)}</div>
            <p className="mt-5 text-xs text-zinc-500">Kompetensi yang dilatih</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {p.skillsTrained.map((k) => (
                <span key={k} className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full border border-zinc-200 text-xs text-zinc-700">
                  <span className="w-1.5 h-1.5 bg-brand" aria-hidden />{AXES.find((a) => a.key === k)?.label ?? k}
                </span>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-panel p-6">
            <h2 className="text-sm font-medium text-zinc-900">Kenapa rencana ini</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-zinc-600 list-disc pl-5">
              {p.reasons.map((r) => <li key={r}>{r}</li>)}
            </ul>
            <p className="mt-4 pt-4 border-t border-zinc-100 text-xs text-zinc-500 leading-relaxed">
              SKILL.md: bawa proyek ini ke AI lain agar ia membimbingmu sesuai milestone.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};
