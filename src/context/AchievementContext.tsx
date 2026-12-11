import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  query
} from 'firebase/firestore';
import { db } from '../firebase';
import { TeamMember } from '../types';
import { INITIAL_ACHIEVEMENTS, SHOW_SEED } from '../data/mockSeed';
import { INITIAL_STUDENT_ACHIEVEMENTS, AchievementItem } from '../components/StudentWorkspace';

export type AchievementStatus = 'approved' | 'in_review' | 'needs_revision';

export interface UnifiedAchievement extends AchievementItem {
  id: string;
  title: string;
  organizer: string;
  year?: string;
  date?: string;
  category: string;
  description?: string;
  badge?: string;
  mentor?: string;
  tags?: string[];
  level?: string;
  status: AchievementStatus;
  certUrl?: string;
  certImageUrl?: string;
  verifiedBy?: string;
  revisionNotes?: string;
  mentorNotes?: string;
  authorId?: string;
  authorName?: string;
  authorClass?: string;
  teamMembers?: TeamMember[];
  likesCount?: number;
  galleryImages?: string[];
  fullContent?: string;
  highlights?: string[];
  createdAt?: string;
}

// Sample prestasi shown when running without the emulator (SHOW_SEED).
export const ALL_SEED_ACHIEVEMENTS = INITIAL_ACHIEVEMENTS as UnifiedAchievement[];

interface AchievementContextType {
  achievements: UnifiedAchievement[];
  isLoading: boolean;
  addAchievement: (achievementData: Partial<UnifiedAchievement>) => Promise<string>;
  updateAchievement: (id: string, updates: Partial<UnifiedAchievement>) => Promise<void>;
  approveAchievement: (id: string, verifiedBy: string, mentorNotes?: string) => Promise<void>;
  requestRevisionAchievement: (id: string, revisionNotes: string) => Promise<void>;
  deleteAchievement: (id: string) => Promise<void>;
}

const SEED_ACHIEVEMENTS: UnifiedAchievement[] = SHOW_SEED ? ALL_SEED_ACHIEVEMENTS : [];

const AchievementContext = createContext<AchievementContextType | undefined>(undefined);

export const AchievementProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [achievements, setAchievements] = useState<UnifiedAchievement[]>(SEED_ACHIEVEMENTS);

  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const achCol = collection(db, 'achievements');
    const q = query(achCol);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          const fetched: UnifiedAchievement[] = [];
          snapshot.forEach((docSnap) => {
            fetched.push({ id: docSnap.id, ...(docSnap.data() as any) } as UnifiedAchievement);
          });

          setAchievements(SHOW_SEED ? [...fetched, ...SEED_ACHIEVEMENTS.filter(seed => !fetched.some(f => f.id === seed.id))] : fetched);
        } else {
          setAchievements(SEED_ACHIEVEMENTS);
        }
        setIsLoading(false);
      },
      (error) => {
        console.warn('Achievement realtime listener fallback:', error);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const addAchievement = async (data: Partial<UnifiedAchievement>): Promise<string> => {
    const newId = data.id || 'ach_' + Date.now();
    const newAchievement: UnifiedAchievement = {
      id: newId,
      title: data.title || 'Prestasi Tanpa Judul',
      organizer: data.organizer || 'Lembaga Penyelenggara',
      year: data.year || new Date().getFullYear().toString(),
      date: data.date || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      category: data.category || 'Software Developer',
      description: data.description || '',
      badge: (data.badge || data.level || 'NASIONAL').toUpperCase(),
      level: data.level || 'Nasional',
      status: data.status || 'in_review', // Default status for teacher validation queue
      certImageUrl: data.certImageUrl || data.certUrl || 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=600',
      certUrl: data.certUrl || data.certImageUrl || 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=600',
      verifiedBy: data.verifiedBy || undefined,
      revisionNotes: data.revisionNotes || undefined,
      mentorNotes: data.mentorNotes || undefined,
      authorId: data.authorId || 'siswa_owner',
      authorName: data.authorName || 'Siswa SMK Telkom',
      authorClass: data.authorClass || 'XII SIJA 1',
      teamMembers: data.teamMembers || [],
      tags: data.tags || ['#PrestasiSiswa', '#SMKTelkomSidoarjo'],
      mentor: data.mentor || '',
      createdAt: new Date().toISOString()
    };

    // 1. Immediately update local state
    setAchievements(prev => {
      const updated = [newAchievement, ...prev.filter(item => item.id !== newId)];
      return updated;
    });

    // 2. Save to Firestore DB
    try {
      await setDoc(doc(db, 'achievements', newId), newAchievement);
    } catch (err) {
      console.warn('Achievement saved to local state fallback due to firestore error:', err);
    }

    return newId;
  };

  const updateAchievement = async (id: string, updates: Partial<UnifiedAchievement>): Promise<void> => {
    setAchievements(prev => {
      const updated = prev.map(item => item.id === id ? { ...item, ...updates } : item);
      return updated;
    });

    try {
      await updateDoc(doc(db, 'achievements', id), updates);
    } catch (err) {
      console.warn('Achievement updated locally:', err);
    }
  };

  const approveAchievement = async (id: string, verifiedBy: string, mentorNotes = 'Disetujui dan terverifikasi sesuai bukti sertifikat kejuaraan resmi.'): Promise<void> => {
    const updates: Partial<UnifiedAchievement> = {
      status: 'approved',
      verifiedBy,
      mentorNotes,
      revisionNotes: ''
    };
    await updateAchievement(id, updates);
  };

  const requestRevisionAchievement = async (id: string, revisionNotes: string): Promise<void> => {
    const updates: Partial<UnifiedAchievement> = {
      status: 'needs_revision',
      revisionNotes
    };
    await updateAchievement(id, updates);
  };

  const deleteAchievement = async (id: string): Promise<void> => {
    setAchievements(prev => {
      const updated = prev.filter(item => item.id !== id);
      return updated;
    });

    try {
      await deleteDoc(doc(db, 'achievements', id));
    } catch (err) {
      console.warn('Achievement deleted locally:', err);
    }
  };

  return (
    <AchievementContext.Provider
      value={{
        achievements,
        isLoading,
        addAchievement,
        updateAchievement,
        approveAchievement,
        requestRevisionAchievement,
        deleteAchievement
      }}
    >
      {children}
    </AchievementContext.Provider>
  );
};

export const useAchievements = () => {
  const context = useContext(AchievementContext);
  if (!context) {
    throw new Error('useAchievements must be used within an AchievementProvider');
  }
  return context;
};
