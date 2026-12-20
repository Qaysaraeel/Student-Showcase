// The student's pixel agent pacing along the red DTP strip on their public profile.
// Tap it to get a greeting with a few chips. It only says things already public on the profile.
import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { PixelAgent } from './pixel/PixelAgent';
import { normalizeAvatar, type AgentPose } from './pixel/engine';

interface Props {
  avatar: unknown;
  studentName: string;
  specialization?: string;
  karyaCount: number;
  prestasiCount: number;
  onOpenCV?: () => void;
  onShowKarya?: () => void;
}

const SPEED = 70; // px per second
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const ProfileStroller: React.FC<Props> = ({ avatar, studentName, specialization, karyaCount, prestasiCount, onOpenCV, onShowKarya }) => {
  const av = normalizeAvatar(avatar);
  const first = studentName.split(' ')[0] || studentName;
  const laneRef = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(0.2); // fraction of lane width
  const [walkMs, setWalkMs] = useState(0);
  const [facingLeft, setFacingLeft] = useState(false);
  const [pose, setPose] = useState<AgentPose>('idle');
  const [bubble, setBubble] = useState<string | null>(null);
  const [chatting, setChatting] = useState(false);
  const xRef = useRef(x);
  xRef.current = x;

  // Wander: walk to a random spot, rest, sometimes wave. Stops while the visitor is chatting.
  useEffect(() => {
    if (chatting || reduced()) return;
    let t = 0;
    const step = () => {
      const w = laneRef.current?.clientWidth || 800;
      const to = 0.06 + Math.random() * 0.88;
      const ms = (Math.abs(to - xRef.current) * w * 1000) / SPEED;
      setFacingLeft(to < xRef.current);
      setPose('walk');
      setWalkMs(ms);
      setX(to);
      t = window.setTimeout(() => {
        const wave = Math.random() < 0.35;
        setPose(wave ? 'wave' : 'idle');
        if (wave) setBubble('Halo!');
        t = window.setTimeout(() => { setBubble(null); step(); }, 2200 + Math.random() * 2500);
      }, ms);
    };
    t = window.setTimeout(step, 1200);
    return () => window.clearTimeout(t);
  }, [chatting]);

  const freeze = () => {
    // Stop the walk where the agent currently is on screen.
    const lane = laneRef.current, el = lane?.querySelector<HTMLElement>('[data-agent]');
    if (lane && el) {
      const lr = lane.getBoundingClientRect(), er = el.getBoundingClientRect();
      setWalkMs(0);
      setX((er.left + er.width / 2 - lr.left) / lr.width);
    }
  };

  const greet = () => {
    freeze();
    setChatting(true);
    setFacingLeft(false);
    setPose('wave');
    setBubble(`Hai! Aku agen pixel ${first}. Mau kenalan?`);
  };
  const say = (text: string, p: AgentPose) => { setPose(p); setBubble(text); };
  const close = () => { setBubble(null); setPose('idle'); setChatting(false); };

  const chips: { label: string; run: () => void }[] = [
    {
      label: `Siapa ${first}?`,
      run: () =>
        say(
          `${first} siswa ${specialization || 'SMK Telkom Sidoarjo'} dengan ${karyaCount} karya terverifikasi dan ${prestasiCount} prestasi.`,
          'point'
        )
    },
    ...(onShowKarya && karyaCount > 0 ? [{ label: 'Lihat karya', run: () => { onShowKarya(); close(); } }] : []),
    ...(onOpenCV ? [{ label: 'Buka CV', run: () => { onOpenCV(); close(); } }] : []),
    { label: 'Tos!', run: () => say(`Tos! Terima kasih sudah mampir ke profil ${first}.`, 'jump') }
  ];

  return (
    <div ref={laneRef} className="absolute inset-x-0 bottom-full h-0 pointer-events-none z-20" aria-label={`Agen pixel ${first}`}>
      <div
        data-agent
        className="absolute bottom-0 -translate-x-1/2"
        style={{ left: `${x * 100}%`, transition: `left ${walkMs}ms linear` }}
      >
        <div aria-live="polite" className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[300px]">
          {bubble && (
            <div className="pointer-events-auto relative rounded-panel bg-white border border-zinc-200 p-4 shadow-lg shadow-zinc-900/5 animate-in fade-in slide-in-from-bottom-1 duration-150">
              <p className={`text-sm text-zinc-900 leading-relaxed ${chatting ? 'pr-7' : ''}`}>{bubble}</p>
              {chatting && (
                <>
                  <button type="button" onClick={close} aria-label="Tutup sapaan" className="absolute top-2 right-2 w-8 h-8 rounded-full grid place-items-center text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer transition-colors">
                    <X className="w-4 h-4" aria-hidden />
                  </button>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {chips.map((c) => (
                      <button key={c.label} type="button" onClick={c.run} className="h-11 px-4 rounded-full bg-zinc-100 text-zinc-900 text-sm hover:bg-zinc-200 cursor-pointer transition-colors">
                        {c.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        <button type="button" onClick={chatting ? close : greet} aria-label={chatting ? 'Tutup sapaan' : `Sapa agen ${first}`} className="pointer-events-auto block cursor-pointer -mb-[2px]">
          <PixelAgent avatar={av} pose={pose} scale={2} flip={facingLeft} />
        </button>
      </div>
    </div>
  );
};
