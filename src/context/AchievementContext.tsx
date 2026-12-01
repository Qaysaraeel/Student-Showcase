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

// Initial combined seed data
export const ALL_SEED_ACHIEVEMENTS: UnifiedAchievement[] = [
  ...INITIAL_STUDENT_ACHIEVEMENTS.map(item => ({
    ...item,
    status: item.status || ('approved' as AchievementStatus),
    date: item.date || `${item.year || '2024'}`,
    certImageUrl: item.certImageUrl || 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=600',
    createdAt: new Date().toISOString()
  })),
  {
    id: 'prestasi-cbpr-uiux',
    title: 'Festival CBPR: Saat Generasi Muda Makin Cinta Rupiah',
    organizer: 'Bank Indonesia (Festival CBPR Wilayah Jatim)',
    year: '2026',
    date: '21 Agustus 2026',
    category: 'Desain Antarmuka & Gamifikasi',
    level: 'Provinsi',
    badge: 'UIUX',
    description: 'Karya desain antarmuka aplikasi literasi keuangan siswa berbasis gamifikasi meraih penghargaan utama dalam Festival CBPR 2026 Bank Indonesia.',
    fullContent: 'Dalam ajang Festival Cinta Bangga Paham Rupiah (CBPR) 2026 yang diselenggarakan oleh Bank Indonesia, tim desainer muda SMK Telkom Sidoarjo menghadirkan inovasi prototype aplikasi edukasi keuangan interaktif berbasis gamifikasi UI/UX.',
    highlights: [
      'Juara 1 Kategori Best UI/UX Student Innovation 2026',
      'Penghargaan Khusus Kurasi Bank Indonesia',
      'Prototype Terpilih untuk Program Inkubasi Fintech'
    ],
    mentor: 'Pak Dimas Wahyu, S.Kom',
    status: 'approved',
    verifiedBy: 'Bank Indonesia & Skada Hub',
    tags: ['#UIUXDesign', '#BankIndonesia', '#GamifikasiKeuangan', '#SMKTelkomSidoarjo', '#Juara1'],
    certImageUrl: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop&q=80',
    authorName: 'Bella Dhani',
    authorClass: 'XI SIJA 1',
    authorId: 'siswa_bella_dhani',
    likesCount: 64,
    teamMembers: [
      {
        id: 'tm_prestasi_1',
        name: 'Bella Dhani',
        studentId: '541221012',
        role: 'SIJA',
        contribution: 'Angkatan 7',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      },
      {
        id: 'tm_prestasi_2',
        name: 'M. Rizky Syahputra',
        studentId: '541221045',
        role: 'SIJA',
        contribution: 'Angkatan 6',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 'prestasi-lks-webtech',
    title: 'Juara 1 LKS Nasional Web Technologies 2026',
    organizer: 'Kemendikbudristek & Balai Pengembangan Talenta Indonesia',
    year: '2026',
    date: '15 September 2026',
    category: 'Rekayasa Perangkat Lunak',
    level: 'Nasional',
    badge: 'LKS NASIONAL',
    description: 'Siswa SMK Telkom sukses mengukir prestasi emas dalam Lomba Kompetensi Siswa (LKS) tingkat Nasional bidang Web Technologies dengan skor tertinggi.',
    fullContent: 'Siswa SMK Telkom Sidoarjo, Ahmad Fauzi, mendominasi kompetisi Lomba Kompetensi Siswa (LKS) SMK Tingkat Nasional 2026 pada bidang Web Technologies.',
    highlights: [
      'Medali Emas LKS SMK Tingkat Nasional 2026',
      'Skor Tertinggi Modul Full-Stack Architecture (98.5/100)',
      'Representatif Indonesia di AseanSkills & WorldSkills Asia'
    ],
    mentor: 'Pak Eko Prasetyo, M.Kom',
    status: 'approved',
    verifiedBy: 'Bambang Sutrisno, S.T., M.Kom',
    tags: ['#LKSNasional', '#WebTechnologies', '#EmasNasional', '#WorldSkills', '#FullStackDev'],
    certImageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80',
    authorName: 'Ahmad Fauzi',
    authorClass: 'XII SIJA 2',
    authorId: 'siswa_ahmad_fauzi',
    likesCount: 92,
    teamMembers: [
      {
        id: 'tm_prestasi_3',
        name: 'Ahmad Fauzi',
        studentId: '541221004',
        role: 'SIJA',
        contribution: 'Angkatan 6',
        avatarUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150&auto=format&fit=crop&q=80'
      }
    ],
    createdAt: new Date().toISOString()
  }
];

interface AchievementContextType {
  achievements: UnifiedAchievement[];
  isLoading: boolean;
  addAchievement: (achievementData: Partial<UnifiedAchievement>) => Promise<string>;
  updateAchievement: (id: string, updates: Partial<UnifiedAchievement>) => Promise<void>;
  approveAchievement: (id: string, verifiedBy?: string, mentorNotes?: string) => Promise<void>;
  requestRevisionAchievement: (id: string, revisionNotes: string) => Promise<void>;
  deleteAchievement: (id: string) => Promise<void>;
}

const AchievementContext = createContext<AchievementContextType | undefined>(undefined);

export const AchievementProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [achievements, setAchievements] = useState<UnifiedAchievement[]>(() => {
    try {
      const saved = localStorage.getItem('global_skada_achievements');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return ALL_SEED_ACHIEVEMENTS;
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Sync to localStorage as backup
  const saveToLocalBackup = (list: UnifiedAchievement[]) => {
    try {
      localStorage.setItem('global_skada_achievements', JSON.stringify(list));
      localStorage.setItem('student_achievements_global', JSON.stringify(list));
      localStorage.setItem('telkom_skada_prestasi_list', JSON.stringify(list));
    } catch (e) {
      console.warn('Local storage backup error:', e);
    }
  };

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

          // Merge fetched items with seed items (preferring fetched for duplicates)
          const fetchedIds = new Set(fetched.map(f => f.id));
          const merged = [
            ...fetched,
            ...ALL_SEED_ACHIEVEMENTS.filter(seed => !fetchedIds.has(seed.id))
          ];

          setAchievements(merged);
          saveToLocalBackup(merged);
        } else {
          // If firestore is empty, seed it
          setAchievements(ALL_SEED_ACHIEVEMENTS);
          saveToLocalBackup(ALL_SEED_ACHIEVEMENTS);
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
      mentor: data.mentor || 'Bambang Sutrisno, S.T., M.Kom',
      createdAt: new Date().toISOString()
    };

    // 1. Immediately update local state
    setAchievements(prev => {
      const updated = [newAchievement, ...prev.filter(item => item.id !== newId)];
      saveToLocalBackup(updated);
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
      saveToLocalBackup(updated);
      return updated;
    });

    try {
      await updateDoc(doc(db, 'achievements', id), updates);
    } catch (err) {
      console.warn('Achievement updated locally:', err);
    }
  };

  const approveAchievement = async (id: string, verifiedBy = 'Bambang Sutrisno, S.T., M.Kom', mentorNotes = 'Disetujui dan terverifikasi sesuai bukti sertifikat kejuaraan resmi.'): Promise<void> => {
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
      saveToLocalBackup(updated);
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
