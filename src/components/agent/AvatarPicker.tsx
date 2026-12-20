// Pick the look and name of the student's pixel agent, with a live waving preview.
import React, { useState } from 'react';
import { HAIRS, OUTFITS, TONE_SWATCHES, normalizeAvatar, type AgentAvatar, type AgentGender, type AgentPose } from './pixel/engine';
import { PixelAgent } from './pixel/PixelAgent';
import { PrimaryButton } from '../FormKit';

const POSES: [AgentPose, string][] = [['wave', 'Lambai'], ['jump', 'Lompat'], ['think', 'Mikir'], ['point', 'Tunjuk']];

export const AvatarPicker: React.FC<{
  initial: AgentAvatar;
  title?: string;
  onSave: (a: AgentAvatar) => Promise<void>;
  onCancel?: () => void;
}> = ({ initial, title = 'Kenalan dulu dengan agenmu', onSave, onCancel }) => {
  const [a, setA] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [pose, setPose] = useState<AgentPose>('wave');
  const [error, setError] = useState<string | null>(null);
  const set = (patch: Partial<AgentAvatar>) => setA((x) => normalizeAvatar({ ...x, ...patch }));

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await onSave(normalizeAvatar(a));
    } catch (e) {
      console.error('Avatar save failed:', e);
      setError('Avatar belum tersimpan. Coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  // Option tiles show the agent wearing that option, so the choice is visual.
  const tile = (on: boolean) =>
    `relative flex flex-col items-center gap-1 pt-2 pb-1.5 px-3 rounded-xl border cursor-pointer transition-colors ${on ? 'border-zinc-900 bg-white' : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300'}`;
  const mark = (on: boolean) => on && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand" aria-hidden />;
  const Mini = ({ patch }: { patch: Partial<AgentAvatar> }) => (
    <div className="h-[62px] overflow-hidden"><div className="scale-75 origin-top"><PixelAgent avatar={normalizeAvatar({ ...a, ...patch })} pose="idle" scale={1} /></div></div>
  );

  return (
    <section className="bg-white rounded-panel p-6 sm:p-8 grid md:grid-cols-[340px_1fr] gap-8 items-start">
      <div className="md:sticky md:top-6 space-y-3">
        <div className="relative rounded-2xl bg-zinc-50 border border-zinc-100 overflow-hidden h-[420px] grid place-items-center" style={{ backgroundImage: 'radial-gradient(#e4e7ec 1px, transparent 1px)', backgroundSize: '12px 12px' }}>
          <span className="absolute top-3 left-3 font-mono text-[11px] text-zinc-400">{(a.name || 'agen').toLowerCase()}.png</span>
          <span className="absolute top-3 right-3 w-2 h-2 bg-brand hero-blink" aria-hidden />
          <PixelAgent avatar={a} pose={pose} scale={4} />
        </div>
        <div className="flex gap-1.5" role="group" aria-label="Coba gerakan">
          {POSES.map(([p, label]) => (
            <button key={p} type="button" aria-pressed={pose === p} onClick={() => setPose(p)} className={`flex-1 h-9 rounded-full text-xs font-medium cursor-pointer transition-colors ${pose === p ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-medium text-zinc-900">{title}</h2>
          <p className="mt-1 text-sm text-zinc-600">Agen ini menemanimu di dashboard. Pilih tampilannya dan beri nama.</p>
        </div>
        <div>
          <label htmlFor="agent-name" className="text-xs font-medium text-zinc-500">Nama agen</label>
          <input
            id="agent-name"
            value={a.name}
            maxLength={20}
            onChange={(e) => setA((x) => ({ ...x, name: e.target.value }))}
            className="mt-2 block w-full max-w-xs h-11 rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-sm text-zinc-900 outline-none focus:border-zinc-900 focus:bg-white transition-colors"
          />
        </div>
        <fieldset>
          <legend className="text-xs font-medium text-zinc-500 mb-2">Gender</legend>
          <div className="inline-flex p-1 rounded-full bg-zinc-100">
            {([['m', 'Laki-laki'], ['f', 'Perempuan']] as [AgentGender, string][]).map(([g, label]) => (
              <button key={g} type="button" aria-pressed={a.gender === g} className={`h-9 px-5 rounded-full text-sm font-medium cursor-pointer transition-colors ${a.gender === g ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600 hover:text-zinc-900'}`} onClick={() => set({ gender: g, hair: HAIRS[g][0].id })}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-xs font-medium text-zinc-500 mb-2">Rambut</legend>
          <div className="flex flex-wrap gap-2">
            {HAIRS[a.gender].map((h) => (
              <button key={h.id} type="button" aria-pressed={a.hair === h.id} className={tile(a.hair === h.id)} onClick={() => set({ hair: h.id })}>
                {mark(a.hair === h.id)}
                <Mini patch={{ hair: h.id }} />
                <span className="text-xs font-medium text-zinc-800">{h.label}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-xs font-medium text-zinc-500 mb-2">Baju</legend>
          <div className="flex flex-wrap gap-2">
            {OUTFITS.map((o) => (
              <button key={o.id} type="button" aria-pressed={a.outfit === o.id} className={tile(a.outfit === o.id)} onClick={() => set({ outfit: o.id })}>
                {mark(a.outfit === o.id)}
                <Mini patch={{ outfit: o.id }} />
                <span className="text-xs font-medium text-zinc-800">{o.label}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-xs font-medium text-zinc-500 mb-2">Warna kulit</legend>
          <div className="flex gap-2">
            {TONE_SWATCHES.map((c, i) => (
              <button
                key={c}
                type="button"
                aria-pressed={a.tone === i}
                aria-label={['Kulit terang', 'Kulit sawo matang', 'Kulit gelap'][i]}
                onClick={() => set({ tone: i as AgentAvatar['tone'] })}
                className={`w-11 h-11 rounded-xl cursor-pointer ring-offset-2 transition-shadow ${a.tone === i ? 'ring-2 ring-zinc-900' : 'hover:ring-2 hover:ring-zinc-200'}`}
                style={{ background: c }}
              />
            ))}
          </div>
        </fieldset>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-2 pt-2 border-t border-zinc-100">
          <PrimaryButton disabled={saving} onClick={save} className="mt-4">
            {saving ? 'Menyimpan…' : 'Simpan avatar'}
          </PrimaryButton>
          {onCancel && (
            <button type="button" onClick={onCancel} className="mt-4 h-11 px-5 rounded-full text-sm font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer transition-colors">
              Batal
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
