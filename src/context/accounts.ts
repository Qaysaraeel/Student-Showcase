import { useEffect, useState } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, connectAuthEmulator, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { appConfig, db, USE_EMULATOR } from '../firebase';
import { UserProfile } from '../types';

// A second Firebase app instance creates accounts without signing the admin out of the main one.
function creatorAuth() {
  const name = 'account-creator';
  const app = getApps().find((a) => a.name === name) || initializeApp(appConfig, name);
  const auth = getAuth(app);
  if (USE_EMULATOR && !auth.emulatorConfig) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  return auth;
}

// Unambiguous characters (no 0/O, 1/l/I) so passwords copied from a spreadsheet are typed correctly.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
export function generatePassword(length = 10): string {
  const bytes = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

/**
 * Creates the Auth account (email + initial password) and the profile document.
 * The student must change the password on first login (mustChangePassword).
 * Requires the caller to be admin (firestore.rules: users create).
 */
export async function createAccount(profile: Omit<UserProfile, 'uid'>, password: string): Promise<string> {
  const auth = creatorAuth();
  const cred = await createUserWithEmailAndPassword(auth, profile.email, password);
  await signOut(auth);
  const uid = cred.user.uid;
  await setDoc(doc(db, 'users', uid), { ...profile, uid, mustChangePassword: true, createdAt: new Date().toISOString() });
  return uid;
}

// All profiles (every role) for the admin console.
export function useAllUsers(): UserProfile[] {
  const [users, setUsers] = useState<UserProfile[]>([]);
  useEffect(
    () =>
      onSnapshot(
        collection(db, 'users'),
        (snap) => setUsers(snap.docs.map((d) => ({ ...(d.data() as UserProfile), uid: d.id }))),
        (err) => console.warn('Users listener failed:', err)
      ),
    []
  );
  return users;
}

export function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((r) => r.map((c) => `"${(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
