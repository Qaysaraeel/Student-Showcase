// Kiki's project plans as a card grid (same frame as the CV library); a card opens its detail.
import React, { useState } from 'react';
import { Download, MoreHorizontal, Plus, Trash2 } from 'lucide-react';
import type { AgentProposal, UserProfile } from '../../types';
import { MILESTONES, planProgress } from '../../lib/agent/tasks';
import { buildSkillMd, skillMdFilename } from '../../lib/agent/skillMd';
import { useMdActions } from './Modal';
import type { AsistenKarier } from './useAsistenKarier';

const date = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

const PlanCard: React.FC<{ agent: AsistenKarier; plan: AgentProposal; user: UserProfile; onOpen: () => void }> = ({ agent, plan, user, onOpen }) => {
  const [menu, setMenu] = useState(false);
  const md = useMdActions();
  const pr = planProgress(plan);
  const done = plan.status === 'done';
  return (
    <li className="relative">
      <button type="button" onClick={onOpen} className="group w-full h-full text-left bg-white rounded-panel p-3 flex flex-col cursor-pointer">
        <span className="relative block h-40 rounded-card bg-zinc-50 overflow-hidden" style={{ backgroundImage: 'radial-gradient(#e4e7ec 1px, transparent 1px)', backgroundSize: '12px 12px' }}>
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-white text-xs font-medium text-zinc-800 shadow-xs">
            <span className={`w-2 h-2 rounded-full ${done ? 'bg-emerald-500' : 'bg-brand'}`} aria-hidden />{done ? 'Selesai' : 'Berjalan'}
          </span>
          {/* One pixel column per milestone: filled blocks are finished tasks */}
          <span className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3" aria-hidden>
            {pr.byMilestone.map((m, mi) => (
              <span key={m.key} className="flex-1 flex flex-col items-center gap-1.5">
                <span className="flex flex-col-reverse gap-1">
                  {Array.from({ length: m.total }, (_, i) => (
                    <span key={i} className={`w-5 h-3 transition-transform duration-200 group-hover:-translate-y-0.5 ${i < m.done ? 'bg-brand' : 'bg-zinc-200'}`} style={{ transitionDelay: `${i * 30}ms` }} />
                  ))}
                </span>
                <span className="font-mono text-[10px] text-zinc-400">{MILESTONES[mi].label}</span>
              </span>
            ))}
          </span>
        </span>
        <span className="mt-3 px-1 block">
          <span className="block text-xs text-zinc-500 truncate">{plan.payload.careerTarget} · {date(plan.createdAt)}</span>
          <span className="mt-0.5 block text-base font-medium text-zinc-900 group-hover:text-brand transition-colors truncate pr-8">{plan.payload.title}</span>
          <span className="mt-2 flex items-center gap-2">
            <span className="flex-1 h-1.5 rounded-full bg-zinc-100 overflow-hidden">
              <span className="block h-full bg-zinc-900 rounded-full" style={{ width: `${pr.total ? (pr.done / pr.total) * 100 : 0}%` }} />
            </span>
            <span className="text-xs text-zinc-500 tabular-nums">{pr.done}/{pr.total} tugas</span>
          </span>
        </span>
      </button>
      <div className="absolute right-4 top-[11.5rem]">
        <button type="button" aria-label="Menu rencana" aria-expanded={menu} onClick={() => setMenu((m) => !m)} className="w-9 h-9 rounded-full hover:bg-zinc-100 grid place-items-center cursor-pointer">
          <MoreHorizontal className="w-4 h-4 text-zinc-500" aria-hidden />
        </button>
        {menu && (
          <div className="absolute right-0 bottom-10 z-10 w-48 rounded-card bg-white shadow-lg border border-zinc-100 py-1" onMouseLeave={() => setMenu(false)}>
            <button
              type="button"
              onClick={() => { md.download(buildSkillMd(plan, user), skillMdFilename(plan.payload)); setMenu(false); }}
              className="w-full flex items-center gap-2 px-3 h-10 text-sm text-zinc-700 hover:bg-zinc-50 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden /> Unduh SKILL.md
            </button>
            <button
              type="button"
              onClick={() => { setMenu(false); if (confirm(`Hapus rencana "${plan.payload.title}"? Tidak bisa dibatalkan.`)) agent.removePlan(plan.id); }}
              className="w-full flex items-center gap-2 px-3 h-10 text-sm text-red-700 hover:bg-red-50 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden /> Hapus
            </button>
          </div>
        )}
      </div>
    </li>
  );
};

export const PlanGrid: React.FC<{ agent: AsistenKarier; user: UserProfile; onOpen: (id: string) => void; onNew: () => void }> = ({ agent, user, onOpen, onNew }) => (
  <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
    {agent.plans.map((p) => <PlanCard key={p.id} agent={agent} plan={p} user={user} onOpen={() => onOpen(p.id)} />)}
    {agent.canCreate && (
      <li>
        <button
          type="button"
          onClick={onNew}
          disabled={agent.running}
          className="w-full h-full min-h-60 rounded-panel border-2 border-dashed border-zinc-200 hover:border-zinc-900 text-zinc-500 hover:text-zinc-900 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Plus className="w-6 h-6" aria-hidden />
          <span className="text-sm font-medium">Buat rencana</span>
        </button>
      </li>
    )}
  </ul>
);
