// Dashboard-level moments for the companion: the greeting and the questionnaire-done nudge.
import { useEffect, useRef } from 'react';
import type { AgentProposal, SkillProfile } from '../../../types';
import { detectTriggers } from '../../../lib/agent/triggers';
import { useCompanion } from './CompanionContext';

const HELLO_KEY = 'agentHello';
const DISMISSED_KEY = 'agentNudgeDismissed';

export function CompanionMoments({
  name,
  enabled,
  ready,
  skillProfile,
  plans,
  onAcceptPlan
}: {
  name: string;
  enabled: boolean; // only the real signed-in student
  ready: boolean; // plans loaded
  skillProfile: SkillProfile | null;
  plans: AgentProposal[];
  onAcceptPlan: () => void;
}) {
  const c = useCompanion();
  const nudged = useRef(false);

  useEffect(() => {
    if (!enabled || sessionStorage.getItem(HELLO_KEY)) return;
    sessionStorage.setItem(HELLO_KEY, '1');
    c.act('wave', 1800);
    c.say(`Halo, aku ${name}!`);
  }, [enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  // Questionnaire done and no plan yet: offer, never run Gemini on our own.
  useEffect(() => {
    if (!enabled || !ready) return;
    if (nudged.current || sessionStorage.getItem(DISMISSED_KEY) || !detectTriggers(skillProfile, plans)) return;
    nudged.current = true;
    const timer = setTimeout(async () => {
      await c.goTo('dock-agent');
      c.act('point', 2500);
      c.say('Mau kurancang proyek pertamamu?', [
        { label: 'Ayo', onClick: () => { c.say('Oke, isi dulu sebentar ya', [], 3000); onAcceptPlan(); } },
        { label: 'Nanti', onClick: () => { sessionStorage.setItem(DISMISSED_KEY, '1'); c.say('Siap, panggil aku kapan saja', [], 2500); } }
      ]);
    }, 2200);
    return () => clearTimeout(timer);
  }, [enabled, ready, skillProfile, plans]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
