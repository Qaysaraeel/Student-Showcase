// When the companion nudges the student to plan their first project with Kiki.
import type { AgentProposal, SkillProfile } from '../../types';

/** True once the questionnaire is done and the student has no project plan yet. */
export const detectTriggers = (p: SkillProfile | null, plans: AgentProposal[]) => p?.status === 'completed' && plans.length === 0;
