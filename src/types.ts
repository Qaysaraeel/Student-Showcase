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
  specialization?: string; // DTP field (siswa, guru DTP) or KESISWAAN (guru kesiswaan); e.g. "Software Developer", "Cloud Engineer", "Artificial Intellegence"
  batch?: string; // e.g. "Angkatan 6", "Angkatan 8"
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  projectsCount?: number;
  verifiedBadgesCount?: number;
  mustChangePassword?: boolean; // set by admin import; cleared after the first-login password change
  createdAt?: string;
}
