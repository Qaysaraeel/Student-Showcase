import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  User as FirebaseUser,
  signInWithPopup, 
  signOut as firebaseSignOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc,
  collection,
  getDocs
} from 'firebase/firestore';
import { auth, googleProvider, db, handleFirestoreError, OperationType } from '../firebase';
import { UserProfile, Role, Project } from '../types';
import { INITIAL_USERS, INITIAL_PROJECTS } from '../data/mockSeed';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  activeRole: Role;
  setActiveRole: (role: Role) => void;
  signInWithGoogle: () => Promise<void>;
  loginAsUser: (user: UserProfile) => void;
  signOut: () => Promise<void>;
  isLoading: boolean;
  activePersona: UserProfile;
  switchPersona: (personaId: string) => void;
  availablePersonas: UserProfile[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [activeRole, setActiveRole] = useState<Role>('dudi'); // Default view is public / DUDI showcase
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activePersona, setActivePersona] = useState<UserProfile>(INITIAL_USERS[0]);

  // Sync role with activePersona if guest/demo mode
  const switchPersona = (personaId: string) => {
    const found = INITIAL_USERS.find(u => u.uid === personaId);
    if (found) {
      setActivePersona(found);
      setActiveRole(found.role);
    }
  };

  useEffect(() => {
    // Seed Firestore if empty on boot
    const initializeDatabase = async () => {
      try {
        const projSnapshot = await getDocs(collection(db, 'projects'));
        if (projSnapshot.empty) {
          console.info('Seeding initial Showcase projects to Firestore...');
          for (const proj of INITIAL_PROJECTS) {
            await setDoc(doc(db, 'projects', proj.id), proj);
          }
          for (const u of INITIAL_USERS) {
            await setDoc(doc(db, 'users', u.uid), u);
          }
        }
      } catch (err) {
        // Non-blocking catch to ensure app still loads in case of network latency
        console.warn('Initial seed check skipped or handled locally:', err);
      }
    };
    initializeDatabase();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setIsLoading(true);
      if (user) {
        setCurrentUser(user);
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userDocRef);
          
          if (userSnap.exists()) {
            const data = userSnap.data() as UserProfile;
            setUserProfile(data);
            setActiveRole(data.role);
          } else {
            // New user registered with Google
            // Self-registration is always 'siswa'; other roles are granted by admin (see firestore.rules).
            const isAdmin = user.email === 'qaysaraqeel71@gmail.com';
            const newRole: Role = isAdmin ? 'admin' : 'siswa';

            const newProfile: UserProfile = {
              uid: user.uid,
              email: user.email || '',
              displayName: user.displayName || 'Telkom Student',
              role: newRole,
              major: 'SIJA',
              studentId: '541221' + Math.floor(100 + Math.random() * 900),
              classGrade: 'XII SIJA 1',
              avatarUrl: user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
              bio: 'Siswa SMK Telkom Sidoarjo, Pengembang Perangkat Lunak & Antarmuka.',
              skills: ['JavaScript', 'React', 'HTML/CSS', 'Git', 'Tailwind CSS'],
              projectsCount: 1,
              verifiedBadgesCount: 1,
              createdAt: new Date().toISOString()
            };

            await setDoc(userDocRef, newProfile);
            setUserProfile(newProfile);
            setActiveRole(newProfile.role);
          }
        } catch (error) {
          console.error('Error fetching or creating user profile in Firestore:', error);
          // Fallback to local profile object
          const fallbackProfile: UserProfile = {
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || 'User',
            role: user.email === 'qaysaraqeel71@gmail.com' ? 'admin' : 'siswa',
            skills: ['React', 'TypeScript'],
            createdAt: new Date().toISOString()
          };
          setUserProfile(fallbackProfile);
          setActiveRole(fallbackProfile.role);
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      if (error?.code === 'auth/popup-closed-by-user' || error?.code === 'auth/cancelled-popup-request') {
        return;
      }
      throw error;
    }
  };

  const loginAsUser = (user: UserProfile) => {
    const mockFirebaseUser: any = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.avatarUrl,
      emailVerified: true
    };
    setCurrentUser(mockFirebaseUser);
    setUserProfile(user);
    setActiveRole(user.role);
    setActivePersona(user);
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      setCurrentUser(null);
      setUserProfile(null);
      setActiveRole('dudi');
    } catch (error) {
      console.error('Sign-out error:', error);
    }
  };

  const effectivePersona: UserProfile = userProfile || activePersona;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        activeRole,
        setActiveRole,
        signInWithGoogle,
        loginAsUser,
        signOut,
        isLoading,
        activePersona: effectivePersona,
        switchPersona,
        availablePersonas: INITIAL_USERS
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
