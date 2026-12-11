// Moment-based pixel companion: features call say / act / goTo on meaningful moments only.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { AgentAvatar, AgentPose } from '../pixel/engine';

export interface CompanionChip { label: string; onClick: () => void }
export interface CompanionApi {
  say: (text: string, chips?: CompanionChip[], ms?: number) => void;
  act: (p: AgentPose, ms?: number) => void;
  goTo: (anchor: string) => Promise<boolean>;
}
export interface CompanionState { avatar: AgentAvatar; pose: AgentPose; x: number | null; walkMs: number; facingLeft: boolean; bubble: { text: string; chips: CompanionChip[] } | null }

const SPEED = 160; // px per second
const noop: CompanionApi = { say: () => {}, act: () => {}, goTo: async () => false };
const Ctx = createContext<{ api: CompanionApi; state: CompanionState } | null>(null);

/** Companion API; a no-op outside the student dashboard. */
export const useCompanion = (): CompanionApi => useContext(Ctx)?.api ?? noop;
export const useCompanionState = () => useContext(Ctx);

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const CompanionProvider: React.FC<{ avatar: AgentAvatar; children: React.ReactNode }> = ({ avatar, children }) => {
  const [pose, setPose] = useState<AgentPose>('idle');
  const [x, setX] = useState<number | null>(null);
  const [walkMs, setWalkMs] = useState(0);
  const [facingLeft, setFacingLeft] = useState(false);
  const [bubble, setBubble] = useState<CompanionState['bubble']>(null);
  const xRef = useRef<number | null>(null);
  const walkToken = useRef(0);
  const poseTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const bubbleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const goHomeRef = useRef<() => void>(() => {});

  useEffect(() => () => { clearTimeout(poseTimer.current); clearTimeout(bubbleTimer.current); }, []);

  const act = useCallback((p: AgentPose, ms = 1500) => {
    if (reducedMotion()) return;
    clearTimeout(poseTimer.current);
    setPose(p);
    if (ms > 0) poseTimer.current = setTimeout(() => setPose('idle'), ms);
  }, []);

  const say = useCallback((text: string, chips: CompanionChip[] = [], ms?: number) => {
    clearTimeout(bubbleTimer.current);
    setBubble({ text, chips });
    const life = ms ?? (chips.length ? 12000 : 3500);
    if (life > 0) bubbleTimer.current = setTimeout(() => { setBubble(null); goHomeRef.current(); }, life);
  }, []);

  const walkTo = useCallback(async (target: number) => {
    const token = ++walkToken.current;
    const from = xRef.current ?? window.innerWidth - 96;
    xRef.current = target;
    if (reducedMotion()) {
      setWalkMs(0);
      setX(target);
      return true;
    }
    const ms = Math.min(2500, (Math.abs(target - from) / SPEED) * 1000);
    clearTimeout(poseTimer.current);
    setFacingLeft(target < from);
    setPose('walk');
    setWalkMs(ms);
    setX(target);
    await sleep(ms);
    if (token !== walkToken.current) return false;
    setPose('idle');
    setFacingLeft(false);
    return true;
  }, []);

  /** Walk to the centre of [data-agent-anchor]. False (and no move) if it is missing or a newer walk took over. */
  const goTo = useCallback(async (anchor: string) => {
    const el = document.querySelector(`[data-agent-anchor="${anchor}"]`);
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return walkTo(Math.min(Math.max(r.left + r.width / 2, 48), window.innerWidth - 48));
  }, [walkTo]);

  // Home is the bottom-right corner; the agent walks back there once its bubble closes.
  const goHome = useCallback(() => {
    if (xRef.current !== null && Math.abs(xRef.current - (window.innerWidth - 96)) > 4) walkTo(window.innerWidth - 96);
  }, [walkTo]);
  goHomeRef.current = goHome;

  const api = useMemo(() => ({ say, act, goTo }), [say, act, goTo]);
  const state = { avatar, pose, x, walkMs, facingLeft, bubble };
  return <Ctx.Provider value={{ api, state }}>{children}</Ctx.Provider>;
};
