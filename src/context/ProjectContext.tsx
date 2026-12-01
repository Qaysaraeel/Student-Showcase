import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  query,
  orderBy
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Project, ProjectAssessment, ProjectStatus, Major, ProjectCategory } from '../types';
import { INITIAL_PROJECTS } from '../data/mockSeed';

interface ProjectContextType {
  projects: Project[];
  isLoading: boolean;
  addProject: (projectData: Partial<Project>) => Promise<string>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  gradeProject: (projectId: string, assessmentData: Omit<ProjectAssessment, 'id' | 'projectId' | 'gradedAt'>) => Promise<void>;
  toggleHeroShowcase: (projectId: string) => Promise<void>;
  toggleFeatured: (projectId: string) => Promise<void>;
  requestRevision: (projectId: string, notes: string) => Promise<void>;
  approveProject: (projectId: string, feedback?: string) => Promise<void>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    const projectsCol = collection(db, 'projects');
    const q = query(projectsCol);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          const fetchedProjects: Project[] = [];
          snapshot.forEach((docSnap) => {
            fetchedProjects.push({ id: docSnap.id, ...(docSnap.data() as any) } as Project);
          });
          // Merge with any initial if necessary, or use fetched
          setProjects(fetchedProjects);
        } else {
          // If Firestore is still empty, keep initial projects
          setProjects(INITIAL_PROJECTS);
        }
        setIsLoading(false);
      },
      (error) => {
        console.warn('Realtime listener fallback to initial projects:', error);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const addProject = async (projectData: Partial<Project>): Promise<string> => {
    const newId = 'proj_' + Date.now();
    const newProject: Project = {
      id: newId,
      title: projectData.title || 'Untitled Project',
      slug: (projectData.title || 'project').toLowerCase().replace(/\s+/g, '-'),
      tagline: projectData.tagline || '',
      description: projectData.description || '',
      major: (projectData.major as Major) || 'RPL',
      category: (projectData.category as ProjectCategory) || 'Software Developer',
      academicYear: projectData.academicYear || '2024/2025 Genap',
      classGrade: projectData.classGrade || 'XII RPL 1',
      thumbnailUrl: projectData.thumbnailUrl || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80',
      galleryUrls: projectData.galleryUrls || [],
      demoUrl: projectData.demoUrl || '',
      githubUrl: projectData.githubUrl || '',
      figmaUrl: projectData.figmaUrl || '',
      techStack: projectData.techStack || ['React', 'TypeScript'],
      status: 'in_review', // default submission status is in_review for teacher
      isFeatured: false,
      isHeroShowcase: false,
      authorId: projectData.authorId || 'anonymous',
      authorName: projectData.authorName || 'Siswa SMK Telkom Sidoarjo',
      authorAvatar: projectData.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      authorStudentId: projectData.authorStudentId || '541221000',
      teamMembers: projectData.teamMembers || [],
      mentorId: projectData.mentorId || 'guru_bambang_sutrisno',
      mentorName: projectData.mentorName || 'Bambang Sutrisno, S.T., M.Kom',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'projects', newId), newProject);
    } catch (err) {
      console.warn('Saved to local state due to firestore error:', err);
    }

    // Always update local state for immediate feedback
    setProjects(prev => [newProject, ...prev]);
    return newId;
  };

  const updateProject = async (id: string, updates: Partial<Project>): Promise<void> => {
    const updatedPayload = { ...updates, updatedAt: new Date().toISOString() };
    try {
      await updateDoc(doc(db, 'projects', id), updatedPayload);
    } catch (err) {
      console.warn('Local update fallback:', err);
    }
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updatedPayload } : p));
  };

  const deleteProject = async (id: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, 'projects', id));
    } catch (err) {
      console.warn('Local delete fallback:', err);
    }
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const gradeProject = async (
    projectId: string, 
    assessmentData: Omit<ProjectAssessment, 'id' | 'projectId' | 'gradedAt'>
  ): Promise<void> => {
    const assessmentId = 'asm_' + Date.now();
    const fullAssessment: ProjectAssessment = {
      id: assessmentId,
      projectId,
      ...assessmentData,
      status: 'published',
      gradedAt: new Date().toISOString()
    };

    const isPass = fullAssessment.finalScore >= 75;
    const projectUpdates: Partial<Project> = {
      status: isPass ? 'approved' : 'needs_revision',
      assessment: fullAssessment,
      verifiedAt: isPass ? new Date().toISOString() : undefined,
      verificationBadgeNumber: isPass ? `SKADA-VERIFIED-${Date.now().toString().slice(-6)}` : undefined,
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'assessments', assessmentId), fullAssessment);
      await updateDoc(doc(db, 'projects', projectId), projectUpdates);
    } catch (err) {
      console.warn('Local assessment fallback:', err);
    }

    setProjects(prev => prev.map(p => p.id === projectId ? { ...p, ...projectUpdates } : p));
  };

  const toggleHeroShowcase = async (projectId: string): Promise<void> => {
    const current = projects.find(p => p.id === projectId);
    if (!current) return;
    const newHeroState = !current.isHeroShowcase;
    
    // When activating hero showcase, demote any other hero showcase project to maintain one primary hero banner
    const updatedList = projects.map(p => {
      if (p.id === projectId) {
        return { ...p, isHeroShowcase: newHeroState, isFeatured: true, updatedAt: new Date().toISOString() };
      }
      if (newHeroState && p.isHeroShowcase) {
        return { ...p, isHeroShowcase: false, updatedAt: new Date().toISOString() };
      }
      return p;
    });

    setProjects(updatedList);

    try {
      await updateDoc(doc(db, 'projects', projectId), { 
        isHeroShowcase: newHeroState, 
        isFeatured: true,
        updatedAt: new Date().toISOString() 
      });
    } catch (err) {
      console.warn('Firestore hero toggle synced locally:', err);
    }
  };

  const toggleFeatured = async (projectId: string): Promise<void> => {
    const current = projects.find(p => p.id === projectId);
    if (!current) return;
    const newFeatured = !current.isFeatured;
    await updateProject(projectId, { isFeatured: newFeatured });
  };

  const requestRevision = async (projectId: string, notes: string): Promise<void> => {
    await updateProject(projectId, {
      status: 'needs_revision',
      revisionNotes: notes
    });
  };

  const approveProject = async (projectId: string, feedback?: string): Promise<void> => {
    const current = projects.find(p => p.id === projectId);
    const existingAssessment = current?.assessment || {
      id: 'asm_' + Date.now(),
      projectId,
      mentorId: 'guru_bambang_sutrisno',
      mentorName: 'Bambang Sutrisno, S.T., M.Kom',
      rubricScores: {
        planning: 90,
        technicalExecution: 92,
        innovation: 90,
        presentationDocumentation: 88,
        teamCollaboration: 90
      },
      finalScore: 90.2,
      gradePredicate: 'A',
      competencyFeedback: feedback || 'Karya memenuhi standar kompetensi industri dan diverifikasi secara resmi.',
      status: 'published',
      gradedAt: new Date().toISOString()
    };

    await updateProject(projectId, {
      status: 'approved',
      revisionNotes: '',
      verifiedAt: new Date().toISOString(),
      verificationBadgeNumber: `SKADA-VERIFIED-${Date.now().toString().slice(-6)}`,
      assessment: existingAssessment
    });
  };

  return (
    <ProjectContext.Provider
      value={{
        projects,
        isLoading,
        addProject,
        updateProject,
        deleteProject,
        gradeProject,
        toggleHeroShowcase,
        toggleFeatured,
        requestRevision,
        approveProject
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
};
