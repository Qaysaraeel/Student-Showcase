// "Buat rencana": the student decides the project (idea, problem, DTP, users); Kiki designs the plan live.
import React, { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import type { AgentAvatar } from './pixel/engine';
import { PixelAgent } from './pixel/PixelAgent';
import type { AgentStep } from '../../lib/agent/runAgent';
import { PLAN_LIMITS, type PlanInput } from '../../lib/agent/tasks';
import { DTP_CODE } from '../admin/AdminControlTab';
import { Field, inputClass, PrimaryButton, textareaClass } from '../FormKit';
import { Modal } from './Modal';
import type { AsistenKarier } from './useAsistenKarier';

export const StepList: React.FC<{ steps: AgentStep[]; live?: boolean }> = ({ steps, live }) => (
  <ol className="space-y-2" aria-live="polite">
    {steps.map((s, i) => (
      <li key={i} className="flex items-center gap-3 text-sm text-zinc-700">
        <span className="w-5 h-5 rounded-full bg-zinc-900 text-white grid place-items-center shrink-0">
          <Check className="w-3 h-3" aria-hidden />
        </span>
        {s.summary}
      </li>
    ))}
    {live && (
      <li className="flex items-center gap-3 text-sm text-zinc-500">
        <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden />
        {steps.length ? 'Menganalisis…' : 'Memulai…'}
      </li>
    )}
  </ol>
);

const HOURS: PlanInput['hoursPerWeek'][] = [2, 4, 6];

export const PlanForm: React.FC<{
  agent: AsistenKarier;
  avatar: AgentAvatar;
  defaultTarget?: string;
  onClose: () => void;
  onCreated: (id: string) => void;
  onKiki?: (line: string) => void; // companion speech while Kiki works
}> = ({ agent, avatar, defaultTarget = '', onClose, onCreated, onKiki }) => {
  const [form, setForm] = useState<PlanInput>({
    title: '',
    problem: '',
    dtp: agent.ctx.user.specialization && DTP_CODE[agent.ctx.user.specialization] ? agent.ctx.user.specialization : '',
    users: '',
    tools: '',
    careerTarget: defaultTarget,
    hoursPerWeek: 4
  });
  const set = <K extends keyof PlanInput>(k: K) => (v: PlanInput[K]) => setForm((f) => ({ ...f, [k]: v }));
  const ready = [form.title, form.problem, form.dtp, form.users, form.careerTarget].every((x) => x.trim());

  const close = () => {
    agent.cancel(); // a late result is dropped, nothing is saved
    agent.clearError();
    onClose();
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || agent.running) return;
    onKiki?.('Aku rancang langkah-langkahnya…');
    const id = await agent.createPlan(form);
    if (id) {
      onKiki?.('Rencanamu jadi!');
      onCreated(id);
    }
  };

  return (
    <Modal
      onClose={close}
      title={
        <>
          <span className="w-9 h-9 rounded-full bg-zinc-100 flex justify-center overflow-hidden shrink-0 pt-1" aria-hidden>
            <PixelAgent avatar={avatar} pose={agent.running ? 'think' : 'idle'} scale={1} />
          </span>
          <span className="truncate">{avatar.name} merancang rencanamu</span>
        </>
      }
    >
      <div className="p-6 space-y-5">
        {agent.running ? (
          <div>
            <p className="text-sm text-zinc-600 mb-4">Menyusun milestone dan ceklis untuk “{form.title.trim()}”…</p>
            <StepList steps={agent.steps} live />
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <p className="text-sm text-zinc-600 leading-relaxed">
              Kamu yang menentukan proyeknya. {avatar.name} membantu memecahnya jadi 4 milestone dan ceklis tugas.
            </p>
            <Field label="Judul proyek" htmlFor="plan-title" required>
              <input id="plan-title" className={inputClass} required maxLength={PLAN_LIMITS.title} value={form.title} onChange={(e) => set('title')(e.target.value)} placeholder="Contoh: Absensi lab pakai QR" />
            </Field>
            <Field label="Masalah yang ingin diselesaikan" htmlFor="plan-problem" required hint="Siapa yang kesulitan, dan kenapa itu penting?">
              <textarea id="plan-problem" className={textareaClass} required maxLength={PLAN_LIMITS.problem} value={form.problem} onChange={(e) => set('problem')(e.target.value)} placeholder="Contoh: absensi lab masih ditulis tangan, sering hilang dan lama direkap guru." />
            </Field>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Bidang DTP" htmlFor="plan-dtp" required>
                <select id="plan-dtp" className={`${inputClass} cursor-pointer`} required value={form.dtp} onChange={(e) => set('dtp')(e.target.value)}>
                  <option value="" disabled>Pilih bidang</option>
                  {Object.keys(DTP_CODE).map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Siapa penggunanya?" htmlFor="plan-users" required>
                <input id="plan-users" className={inputClass} required maxLength={PLAN_LIMITS.users} value={form.users} onChange={(e) => set('users')(e.target.value)} placeholder="Contoh: guru dan siswa lab" />
              </Field>
              <Field label="Teknologi yang ingin dipakai" htmlFor="plan-tools" hint="Boleh kosong, nanti Kiki sarankan.">
                <input id="plan-tools" className={inputClass} maxLength={PLAN_LIMITS.tools} value={form.tools} onChange={(e) => set('tools')(e.target.value)} placeholder="Contoh: React, Firebase" />
              </Field>
              <Field label="Target karier" htmlFor="plan-target" required>
                <input id="plan-target" className={inputClass} required value={form.careerTarget} onChange={(e) => set('careerTarget')(e.target.value)} placeholder="Contoh: Frontend Developer" />
              </Field>
            </div>
            <fieldset>
              <legend className="text-sm font-medium text-zinc-900">Waktu per minggu</legend>
              <div className="mt-2 inline-flex rounded-full bg-zinc-100 p-1">
                {HOURS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    aria-pressed={form.hoursPerWeek === h}
                    onClick={() => set('hoursPerWeek')(h)}
                    className={`h-9 px-4 rounded-full text-sm cursor-pointer transition-colors ${form.hoursPerWeek === h ? 'bg-white text-zinc-900 shadow-xs font-medium' : 'text-zinc-600 hover:text-zinc-900'}`}
                  >
                    {h} jam
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="flex justify-end">
              <PrimaryButton type="submit" disabled={!ready}>Rancang rencana</PrimaryButton>
            </div>
          </form>
        )}
        {agent.error && !agent.running && (
          <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-card px-4 py-3">{agent.error}</p>
        )}
      </div>
    </Modal>
  );
};
