// The companion in the bottom-right corner of the dashboard. A click (a "colek") gets a reaction and three choices.
import React, { useRef } from 'react';
import type { AgentPose } from '../pixel/engine';
import { PixelAgent } from '../pixel/PixelAgent';
import { useCompanionState } from './CompanionContext';

export interface CompanionTip { text: string; tab?: string; label?: string }

const REACTIONS: { pose: AgentPose; text: string }[] = [
  { pose: 'wave', text: 'Hai! Ada yang bisa kubantu?' },
  { pose: 'jump', text: 'Yeay, dicolek! Mau apa nih?' },
  { pose: 'think', text: 'Hmm… lagi mikirin karyamu. Ada perlu?' },
  { pose: 'wave', text: 'Halo lagi! Aku standby terus kok.' }
];

export const AgentCompanion: React.FC<{ tips: CompanionTip[]; progress: string; onOpen: (tab: string) => void; onEditAvatar: () => void }> = ({ tips, progress, onOpen, onEditAvatar }) => {
  const ctx = useCompanionState();
  const clicks = useRef<number[]>([]);
  const tipIdx = useRef(0);
  if (!ctx) return null;
  const { api, state } = ctx;

  const showTip = () => {
    const t = tips[tipIdx.current++ % tips.length];
    api.act('point', 2000);
    api.say(t.text, t.tab ? [{ label: t.label ?? 'Buka', onClick: () => { onOpen(t.tab!); api.act('wave', 1200); api.say('Ini dia!', [], 2000); } }] : [], 8000);
  };

  const poke = () => {
    const now = Date.now();
    clicks.current = [...clicks.current.filter((t) => now - t < 1500), now];
    if (clicks.current.length >= 5) {
      clicks.current = [];
      api.act('think', 2200);
      api.say('Aduh… pusing! Pelan-pelan dong.', [], 2500);
      return;
    }
    const r = REACTIONS[Math.floor(Math.random() * REACTIONS.length)];
    api.act(r.pose, 1500);
    api.say(r.text, [
      { label: 'Info buatku', onClick: showTip },
      { label: 'Cek progres', onClick: () => { api.act('think', 1500); api.say(progress, [], 7000); } },
      { label: 'Tos!', onClick: () => { api.act('jump', 1200); api.say('Tos! Semangat terus!', [], 2500); } },
      { label: 'Ubah avatar', onClick: () => { api.say('Mau ganti gaya? Siap!', [], 2000); onEditAvatar(); } }
    ]);
  };

  const left = state.x ?? window.innerWidth - 96;
  const right = left > window.innerWidth / 2;
  return (
    <div
      className="fixed bottom-2 z-40 -translate-x-1/2 pointer-events-none"
      style={{ left, transition: `left ${state.walkMs}ms linear` }}
    >
      <div aria-live="polite" className={`absolute bottom-full mb-2 w-max max-w-[300px] ${right ? 'right-0' : 'left-0'}`}>
        {state.bubble && (
          <div className="pointer-events-auto rounded-panel bg-white border border-zinc-200 p-4 shadow-lg shadow-zinc-900/5 animate-in fade-in slide-in-from-bottom-1 duration-150">
            <p className="text-sm text-zinc-900 leading-relaxed">{state.bubble.text}</p>
            {state.bubble.chips.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {state.bubble.chips.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={c.onClick}
                    className={`h-11 px-4 rounded-full text-sm cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 ${
                      state.bubble!.chips.length === 1 ? 'bg-zinc-900 text-white font-medium hover:bg-zinc-700' : 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={poke}
        aria-label={`Colek ${state.avatar.name}`}
        className="pointer-events-auto block cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-lg"
      >
        <PixelAgent avatar={state.avatar} pose={state.pose} scale={2} flip={state.facingLeft} />
      </button>
    </div>
  );
};
