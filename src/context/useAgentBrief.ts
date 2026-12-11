import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

export const BRIEF_MAX = 2000;
export const BRIEF_TEMPLATE = `Gaya belajar:
Bahasa:
Tujuan jangka panjang:
Yang tidak kusukai:`;

// "Profil belajarku": the student's private brief (agentBriefs/{uid}), steering the site's agent and the exported .md.
export function useAgentBrief(uid: string | undefined) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setText('');
    setError(false);
    if (!uid) return setLoading(false);
    setLoading(true);
    return onSnapshot(
      doc(db, 'agentBriefs', uid),
      (snap) => {
        setText(snap.exists() ? String(snap.data().text ?? '') : '');
        setLoading(false);
      },
      (err) => {
        console.warn('Agent brief listener failed:', err);
        setError(true);
        setLoading(false);
      }
    );
  }, [uid]);

  const save = async (next: string) => {
    if (!uid) return;
    await setDoc(doc(db, 'agentBriefs', uid), { uid, text: next.slice(0, BRIEF_MAX), updatedAt: new Date().toISOString() });
  };

  return { text, loading, error, save };
}
