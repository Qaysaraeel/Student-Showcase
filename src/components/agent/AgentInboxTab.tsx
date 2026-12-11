// "Asisten Karier" dashboard tab: Kiki designs project plans; the student's plans and their <nama>.md.
import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import type { AgentAvatar } from './pixel/engine';
import { PixelAgent } from './pixel/PixelAgent';
import { AvatarPicker } from './AvatarPicker';
import { PageHeader, PrimaryButton } from '../FormKit';
import { PlanForm } from './PlanForm';
import { PlanDetail } from './PlanDetail';
import { PlanGrid } from './PlanGrid';
import { StudentMdCard } from './StudentMdCard';
import { MAX_PLANS, type AsistenKarier } from './useAsistenKarier';
import { useCompanion } from './companion/CompanionContext';

const DESCRIPTION = 'Kiki merancang rencana proyek untuk kariermu: 4 milestone dengan ceklis yang bisa kamu centang.';

export const AgentInboxTab: React.FC<{
  agent: AsistenKarier;
  avatar: AgentAvatar;
  hasAvatar: boolean;
  onSaveAvatar: (a: AgentAvatar) => Promise<void>;
  formRequested?: boolean; // the companion's "Ayo" opens the form
  onFormHandled?: () => void;
  onUpload?: () => void;
}> = ({ agent, avatar, hasAvatar, onSaveAvatar, formRequested, onFormHandled, onUpload }) => {
  const [formOpen, setFormOpen] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const companion = useCompanion();
  const user = agent.ctx.user;
  const openPlan = agent.plans.find((p) => p.id === openId);
  const newPlan = () => {
    agent.clearError();
    setFormOpen(true);
  };

  useEffect(() => {
    if (!formRequested) return;
    if (agent.canCreate) newPlan();
    onFormHandled?.();
  }, [formRequested]); // eslint-disable-line react-hooks/exhaustive-deps

  // The plan detail is its own page inside the tab, like a CV.
  useEffect(() => {
    if (openPlan) window.scrollTo({ top: 0 });
  }, [openPlan?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (hasAvatar && openPlan) return <PlanDetail agent={agent} plan={openPlan} user={user} onClose={() => setOpenId(null)} onUpload={onUpload} />;

  // First visit only; later edits open as a pop-up from the companion.
  if (!hasAvatar) {
    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        <PageHeader title="Asisten Karier" description={DESCRIPTION} />
        <AvatarPicker initial={avatar} onSave={onSaveAvatar} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader title="Asisten Karier" description={DESCRIPTION} />
        <div className="flex flex-col items-end gap-1">
          <PrimaryButton icon={<Plus className="w-4 h-4" aria-hidden />} disabled={!agent.canCreate || agent.running} onClick={newPlan}>
            Buat rencana
          </PrimaryButton>
          {!agent.canCreate && <span className="text-xs text-zinc-500">Sudah {MAX_PLANS} rencana. Hapus rencana lama dulu.</span>}
        </div>
      </div>

      <StudentMdCard agent={agent} user={user} />

      {agent.loading ? (
        <p className="text-sm text-zinc-500">Memuat rencana…</p>
      ) : agent.plans.length ? (
        <PlanGrid agent={agent} user={user} onOpen={setOpenId} onNew={newPlan} />
      ) : (
        <section className="bg-white rounded-panel p-8 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          <div className="w-32 h-36 shrink-0 rounded-card bg-zinc-50 grid place-items-center overflow-hidden" style={{ backgroundImage: 'radial-gradient(#e4e7ec 1px, transparent 1px)', backgroundSize: '12px 12px' }}>
            <PixelAgent avatar={avatar} pose="wave" scale={2} />
          </div>
          <div className="flex-1">
            <p className="text-lg font-medium text-zinc-900">Belum ada rencana. Mau kurancang proyek pertamamu?</p>
            <p className="mt-1 text-sm text-zinc-600">{avatar.name} membaca peta kompetensi, karya, dan DTP-mu, lalu menyusun proyek dengan 4 milestone.</p>
            <PrimaryButton className="mt-4" icon={<Plus className="w-4 h-4" aria-hidden />} disabled={agent.running} onClick={newPlan}>Buat rencana</PrimaryButton>
          </div>
        </section>
      )}

      {agent.error && !formOpen && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-card px-4 py-3">{agent.error}</p>}

      {formOpen && (
        <PlanForm
          agent={agent}
          avatar={avatar}
          defaultTarget={agent.ctx.skillProfile?.careerTarget}
          onClose={() => setFormOpen(false)}
          onKiki={(line) => companion.say(line, [], 2500)}
          onCreated={(id) => {
            setFormOpen(false);
            setOpenId(id);
            companion.act('jump', 1200);
          }}
        />
      )}
    </div>
  );
};
