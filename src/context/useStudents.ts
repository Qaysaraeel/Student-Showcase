import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile } from '../types';
import { INITIAL_USERS, SHOW_SEED } from '../data/mockSeed';

const SEED_STUDENTS = SHOW_SEED ? INITIAL_USERS.filter((u) => u.role === 'siswa') : [];

// Real student profiles from Firestore (mock students only in local development).
export function useStudents(): UserProfile[] {
  const [students, setStudents] = useState<UserProfile[]>(SEED_STUDENTS);

  useEffect(() => {
    return onSnapshot(
      query(collection(db, 'users'), where('role', '==', 'siswa')),
      (snap) => {
        const real = snap.docs.map((d) => ({ ...(d.data() as UserProfile), uid: d.id }));
        setStudents(real.length > 0 ? real : SEED_STUDENTS);
      },
      (err) => console.warn('Students listener failed:', err)
    );
  }, []);

  return students;
}
