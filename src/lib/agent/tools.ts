// Read-only tools for Asisten Karier. Each closes over the signed-in student's own data only.
import type { AgentProposal, Project, SkillProfile, UserProfile } from '../../types';
import type { UnifiedAchievement } from '../../context/AchievementContext';
import { AXES } from '../../data/skillQuestionnaire';
import { computeValidation } from '../skillScoring';
import { MASTER_DTP_TRACKS } from '../../components/DigitalTalentProgram';
import { RUBRIC } from '../../components/teacher/rubric';
import type { ToolImpl } from './runAgent';
import { planProgress } from './tasks';
import { agentProjects } from './aiBrief';

export interface ToolContext {
  user: UserProfile;
  skillProfile: SkillProfile | null;
  projects: Project[];
  achievements: UnifiedAchievement[];
  plans: AgentProposal[]; // the student's project plans with Kiki
}

export function buildTools({ user, skillProfile: sp, projects, achievements, plans }: ToolContext): ToolImpl {
  return {
    getSkillProfile: () => {
      if (sp?.status !== 'completed' || !sp.scores) return { status: 'belum mengisi kuesioner', specialization: user.specialization };
      const evidence = computeValidation(sp.scores, user.uid, projects, achievements);
      return {
        specialization: user.specialization,
        competencies: AXES.map((a) => ({ name: a.label, key: a.key, score: sp.scores![a.key], evidence: evidence[a.key].status })),
        topDtp: sp.dtpFit?.slice(0, 3),
        careerTarget: sp.careerTarget,
        learnGoal: sp.learnGoal,
        pklWorries: sp.pklWorries,
        regions: sp.regions,
        placeTypes: sp.placeTypes
      };
    },
    getMyProjects: () => agentProjects(user, projects),
    getMyPrestasi: () =>
      achievements
        .filter((a) => a.authorId === user.uid && a.status === 'approved')
        .map((a) => ({ title: a.title, level: a.level, organizer: a.organizer, date: a.date })),
    getDtpTrack: ({ code }) => {
      const t = MASTER_DTP_TRACKS.find((x) => x.code.toLowerCase() === String(code).toLowerCase());
      if (!t) return { error: 'DTP tidak ditemukan' };
      return {
        name: `${t.titleFirst} ${t.titleSecond}`,
        learningFocus: t.learningFocus,
        tools: t.toolsAndTech,
        skillsToBuild: t.skillsToBuild.map((s) => s.title),
        exampleProjects: t.projectsToMake.map((p) => p.title),
        careers: t.careerProspects.map((c) => c.title)
      };
    },
    getRubric: () => RUBRIC.map(({ label, weight, hint }) => ({ label, weight, hint })),
    getMyPlans: () =>
      plans.map((p) => ({ title: p.payload.title, careerTarget: p.payload.careerTarget, status: p.status, ...planProgress(p) }))
  };
}
