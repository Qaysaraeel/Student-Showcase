import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  User as FirebaseUser,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updatePassword,
  signOut as firebaseSignOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc,
  updateDoc
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { UserProfile, Role, Project } from '../types';
import { INITIAL_USERS } from '../data/mockSeed';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  activeRole: Role;
  setActiveRole: (role: Role) => void;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
  authError: string | null;
  loginAsUser: (user: UserProfile) => void;
  signOut: () => Promise<void>;
  isLoading: boolean;
  activePersona: UserProfile;
  switchPersona: (personaId: string) => void;
  availablePersonas: UserProfile[];
  patchProfile: (fields: Partial<UserProfile>) => void;
  saveProfile: (uid: string, fields: Partial<UserProfile>) => Promise<void>; // write to users/{uid}, then sync memory if it is the signed-in user // keep the in-memory profile in step after a Firestore write
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const BOOTSTRAP_ADMIN_EMAIL = 'qaysaraqeel71@gmail.com';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [activeRole, setActiveRole] = useState<Role>('dudi'); // Default view is public / DUDI showcase
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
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
            setAuthError(null);
          } else if (user.email === BOOTSTRAP_ADMIN_EMAIL) {
            // shortcut: first admin bootstraps its own profile (allowed by firestore.rules isAdmin email check).
            const adminProfile: UserProfile = {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName || user.email,
              role: 'admin',
              skills: [],
              createdAt: new Date().toISOString()
            };
            await setDoc(userDocRef, adminProfile);
            setUserProfile(adminProfile);
            setActiveRole('admin');
          } else {
            // Accounts exist only through the admin roster import.
            setAuthError('Akun belum terdaftar. Hubungi admin sekolah.');
            await firebaseSignOut(auth);
          }
        } catch (error) {
          console.error('Error loading user profile:', error);
          setAuthError('Gagal memuat profil akun. Coba lagi.');
          await firebaseSignOut(auth);
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    setAuthError(null);
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const resetPassword = (email: string) => sendPasswordResetEmail(auth, email.trim());

  // First-login (or voluntary) password change; clears the admin-set flag.
  const changePassword = async (newPassword: string) => {
    if (!auth.currentUser) throw new Error('Belum masuk.');
    await updatePassword(auth.currentUser, newPassword);
    if (userProfile?.mustChangePassword) {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), { mustChangePassword: false });
      setUserProfile({ ...userProfile, mustChangePassword: false });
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

  const patchProfile = (fields: Partial<UserProfile>) => {
    setUserProfile((prev) => (prev ? { ...prev, ...fields } : prev));
    setActivePersona((prev) => ({ ...prev, ...fields }));
  };

  const saveProfile = async (uid: string, fields: Partial<UserProfile>) => {
    // shortcut: the dev "masuk sebagai" mock session has no Firebase sign-in, so its edits stay in memory until reload.
    if (!auth.currentUser) return patchProfile(fields);
    await updateDoc(doc(db, 'users', uid), fields);
    if (uid === (userProfile?.uid ?? activePersona.uid)) patchProfile(fields);
  };

  const effectivePersona: UserProfile = userProfile || activePersona;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        activeRole,
        setActiveRole,
        signInWithEmail,
        resetPassword,
        changePassword,
        authError,
        loginAsUser,
        signOut,
        isLoading,
        activePersona: effectivePersona,
        switchPersona,
        availablePersonas: INITIAL_USERS,
        patchProfile,
        saveProfile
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
