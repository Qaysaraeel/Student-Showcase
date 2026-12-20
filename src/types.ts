export type Role = 'siswa' | 'guru' | 'admin' | 'dudi';

export type Major = 'SIJA' | 'TJAT';

export type ProjectStatus = 'draft' | 'in_review' | 'needs_revision' | 'approved';

export type ProjectCategory = 
  | 'Software Developer'
  | 'Internet of Things'
  | 'Digital Marketing'
  | 'Visual Communication Designer'
  | 'Artificial Intelligence'
  | 'Cloud Engineer'
  | 'Cyber Security'
  | 'System Administrator'
  | 'Network Infrastructure';

// Teacher specialization for the guru kesiswaan, who validates prestasi and organisasi.
// Every other teacher's specialization is the DTP field whose projects they grade.
export const KESISWAAN = 'Kesiswaan';
// Teacher specialization for Hubin (hubungan industri), who records PKL placements.
export const HUBIN = 'Hubin';

export interface TeamMember {
  id: string;
  name: string;
  studentId: string; // NISN or NIS
  role: string; // e.g. Fullstack Engineer, Hardware Lead, UI Designer
  contribution: string; // Specific milestone accountability
  avatarUrl?: string;
}

export interface RubricCriteria {
  planning: number; // 0-100 (Weight: 20%)
  technicalExecution: number; // 0-100 (Weight: 30%)
  innovation: number; // 0-100 (Weight: 20%)
  presentationDocumentation: number; // 0-100 (Weight: 15%)
  teamCollaboration: number; // 0-100 (Weight: 15%)
}

export interface IndividualAttribution {
  studentName: string;
  studentId: string;
  role: string;
  score: number;
  note: string;
}

export interface ProjectAssessment {
  id: string;
  projectId: string;
  mentorId: string;
  mentorName: string;
  mentorNip?: string;
  rubricScores: RubricCriteria;
  finalScore: number;
  gradePredicate: 'A' | 'B+' | 'B' | 'C' | 'D';
  competencyFeedback: string;
  individualAttributions?: IndividualAttribution[];
  status: 'draft' | 'published';
  gradedAt: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  major: Major;
  category: ProjectCategory;
  academicYear: string; // e.g. "2024/2025 Genap"
  classGrade: string; // e.g. "XII RPL 1"
  thumbnailUrl: string;
  galleryUrls?: string[];
  demoUrl?: string;
  githubUrl?: string;
  figmaUrl?: string;
  extraLinks?: { label: string; url: string }[]; // student-defined links beyond GitHub/Figma/demo
  techStack: string[];
  status: ProjectStatus;
  isFeatured: boolean;
  isHeroShowcase: boolean;
  isIllustration?: boolean;
  likesCount?: number;
  viewsCount?: number;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  authorStudentId?: string;
  teamMembers: TeamMember[];
  mentorId: string;
  mentorName: string;
  revisionNotes?: string;
  verifiedAt?: string;
  verificationBadgeNumber?: string;
  assessment?: ProjectAssessment;
  createdAt: string;
  updatedAt: string;
}

// Self-reported CV entries. Not verified by the school, and the CV marks them that way.
export interface CvExperience {
  id: string;
  title: string; // position, e.g. "Frontend Developer Intern"
  org: string;
  type: string; // Magang, Organisasi, Kepanitiaan, Freelance, Relawan
  start: string; // "YYYY-MM"
  end: string; // "YYYY-MM", or '' while ongoing
  description: string;
}

export interface CvEducation {
  id: string;
  school: string;
  program: string;
  start: string; // year
  end: string; // year, or '' while ongoing
}

// Student-curated CV. Absent fields fall back to "show everything verified".
export interface CvConfig {
  id?: string;
  name?: string; // private label, e.g. "Magang Frontend"
  role?: string; // role this CV targets; the main CV's role is mirrored to UserProfile.customRole
  updatedAt?: string;
  headline?: string; // replaces the profile bio on the CV
  projectIds?: string[]; // chosen verified projects, in display order
  prestasiIds?: string[]; // chosen verified achievements, in display order
  skills?: string[];
  experiences?: CvExperience[];
  education?: CvEducation[]; // extra entries; the SMK row always comes from admin data
  hideEducation?: boolean;
  hideContact?: boolean;
  hideExperience?: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
  major?: Major;
  studentId?: string; // NIS / NISN
  teacherNip?: string;
  classGrade?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  bio?: string;
  skills: string[];
  cvConfig?: CvConfig; // legacy single CV; read once as the first entry of `cvs`
  cvs?: CvConfig[]; // CV library, max 5
  mainCvId?: string; // the CV guru/DUDI open from the profile
  customRole?: string; // student's own title, e.g. "UI/UX Enthusiast"; separate from the admin-set DTP
  specialization?: string; // DTP field (siswa, guru DTP) or KESISWAAN (guru kesiswaan); e.g. "Software Developer", "Cloud Engineer", "Artificial Intellegence"
  batch?: string; // e.g. "Angkatan 6", "Angkatan 8"
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  instagramUrl?: string;
  projectsCount?: number;
  verifiedBadgesCount?: number;
  agentAvatar?: import('./components/agent/pixel/engine').AgentAvatar; // the student's pixel Asisten Karier
  mustChangePassword?: boolean; // set by admin import; cleared after the first-login password change
  createdAt?: string;
}

// Student Skill Mapping (Peta Kompetensi). Stored privately in skillProfiles/{uid}.
export type SkillAxis = 'technical' | 'problemSolving' | 'creativity' | 'communication' | 'teamwork' | 'planning' | 'learning';

export interface SkillProfile {
  uid: string;
  questionnaireVersion: number;
  consentAt?: string;
  status: 'draft' | 'completed';
  answers: Record<string, number | string | string[]>; // raw, autosaved
  draftAnswers?: Record<string, number | string | string[]>; // retake in progress; the completed result stays until submit
  scores?: Record<SkillAxis, number>; // 0-100, from the questionnaire only
  dtpFit?: { code: string; score: number; reason: string }[]; // all 9, sorted desc
  regions?: string[]; // 3 PKL regions, priority order
  placeTypes?: string[];
  careerTarget?: string;
  learnGoal?: string;
  pklWorries?: string;
  completedAt?: string;
  updatedAt?: string;
  history: { completedAt: string; scores: Record<SkillAxis, number>; topDtp: string[]; regions?: string[] }[];
}

// A project plan Kiki designed with the student (agentProposals/{id}); private to the student.
export interface AgentProposal {
  id: string;
  uid: string;
  kind: 'projectPlan';
  status: 'active' | 'done';
  steps: { tool: string; summary: string }[];
  payload: import('./lib/agent/tasks').ProjectPlan;
  createdAt: string;
  progress?: Record<string, boolean>; // "<milestoneKey>-<taskIndex>" -> done
}

// PKL placement records, kept by Hubin. A wave is one batch + major going on PKL together.
export interface PklWave {
  id: string;
  batch: string; // 'Angkatan 8'
  major: Major;
  startDate: string; // YYYY-MM-DD, default period for the wave
  endDate: string;
  active: boolean;
  createdAt: string;
}

export interface PklPlace {
  id: string;
  name: string;
  city: string; // one of PKL_REGIONS
  type: string; // one of PLACE_TYPES
  dtp?: string[]; // DTP codes the place suits (DTP_CODE values); feeds the placement suggestion
  address?: string;
  createdAt: string;
}

// pklPlacements/{studentUid}. Status is derived (src/lib/pkl.ts), never stored.
export interface PklPlacement {
  uid: string;
  waveId: string;
  path?: 'mandiri' | 'sekolah';
  placeId?: string;
  startDate?: string; // empty = the wave's dates
  endDate?: string;
  schoolMentor?: string;
  companyMentor?: { name?: string; phone?: string };
  notes?: string; // Hubin only in the UI
  updatedAt: string;
  updatedBy: string;
}
