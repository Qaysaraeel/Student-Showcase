// <nama>.md: one file with everything the platform knows about the student, for any AI.
import React, { useState } from 'react';
import { Copy, Download, Eye, PenLine } from 'lucide-react';
import type { UserProfile } from '../../types';
import { buildStudentMd, studentMdFilename } from '../../lib/agent/aiBrief';
import { BRIEF_MAX, BRIEF_TEMPLATE } from '../../context/useAgentBrief';
import { PrimaryButton, SecondaryButton, textareaClass } from '../FormKit';
import { Modal, useMdActions } from './Modal';
import type { AsistenKarier } from './useAsistenKarier';

export const StudentMdCard: React.FC<{ agent: AsistenKarier; user: UserProfile }> = ({ agent, user }) => {
  const [view, setView] = useState<'preview' | 'edit' | null>(null);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const md = useMdActions();
  const filename = studentMdFilename(user);
  const { skillProfile, projects, achievements } = agent.ctx;
  const build = () => buildStudentMd({ user, skillProfile, projects, achievements, plans: agent.plans, profileText: agent.brief.text });
  const briefOff = agent.brief.loading || agent.brief.error;

  const save = async () => {
    setSaving(true);
    try {
      await agent.brief.save(draft);
      setView(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="bg-white rounded-panel p-6 space-y-5">
      <div className="flex items-start gap-5">
        <div className="w-14 h-16 shrink-0 rounded-card bg-zinc-50 border border-zinc-200 relative grid place-items-center font-mono text-[10px] text-zinc-500" aria-hidden>
          <span className="absolute top-0 right-0 w-3 h-3 bg-brand" />
          .md
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-mono text-sm text-zinc-900">{filename}</p>
          <p className="mt-1 text-sm text-zinc-600 max-w-2xl">Otak AI-mu: preferensi, penilaian diri, karya dan prestasi terverifikasi, serta rencanamu. Berikan ke AI mana pun agar ia langsung mengenalmu.</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <SecondaryButton type="button" onClick={() => setView('preview')}><Eye className="w-4 h-4" aria-hidden /> Lihat</SecondaryButton>
        <SecondaryButton type="button" onClick={() => md.copy(build())}><Copy className="w-4 h-4" aria-hidden /> {md.copied ? 'Tersalin' : 'Salin'}</SecondaryButton>
        <SecondaryButton type="button" disabled={!!briefOff} onClick={() => { setDraft(agent.brief.text || BRIEF_TEMPLATE); setView('edit'); }}>
          <PenLine className="w-4 h-4" aria-hidden /> Edit preferensi
        </SecondaryButton>
        <PrimaryButton type="button" icon={<Download className="w-4 h-4" aria-hidden />} onClick={() => md.download(build(), filename)}>Unduh</PrimaryButton>
      </div>

      {view === 'preview' && (
        <Modal wide onClose={() => setView(null)} title={<span className="font-mono">{filename}</span>}>
          <pre className="p-6 text-xs leading-relaxed text-zinc-800 whitespace-pre-wrap font-mono">{build()}</pre>
        </Modal>
      )}
      {view === 'edit' && (
        <Modal onClose={() => setView(null)} title="Edit preferensi">
          <div className="p-6 space-y-4">
            <p className="text-sm text-zinc-600">Cara belajar, minat, dan gaya jawaban yang kamu suka. Kiki dan AI lain memakainya sebagai preferensi, bukan aturan.</p>
            <textarea className={`${textareaClass} min-h-56`} maxLength={BRIEF_MAX} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Preferensi belajar" />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-zinc-400 tabular-nums">{draft.length}/{BRIEF_MAX}</span>
              <PrimaryButton type="button" disabled={saving} onClick={save}>{saving ? 'Menyimpan…' : 'Simpan'}</PrimaryButton>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
};
