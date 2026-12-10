import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { SkillProfile } from '../types';
import { INITIAL_SKILL_PROFILES, SHOW_SEED } from '../data/mockSeed';
import { QUESTIONNAIRE_VERSION } from '../data/skillQuestionnaire';
import { completeProfile, type Answers } from '../lib/skillScoring';

const seedFor = (uid: string) => (SHOW_SEED ? INITIAL_SKILL_PROFILES.find((p) => p.uid === uid) ?? null : null);

// The signed-in student's skill-mapping questionnaire (skillProfiles/{uid}, private to them).
export function useSkillProfile(uid: string | undefined) {
  const [profile, setProfile] = useState<SkillProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    return onSnapshot(
      doc(db, 'skillProfiles', uid),
      (snap) => {
        setProfile(snap.exists() ? (snap.data() as SkillProfile) : seedFor(uid));
        setLoading(false);
      },
      (err) => {
        console.warn('Skill profile listener failed:', err);
        setProfile(seedFor(uid));
        setLoading(false);
      }
    );
  }, [uid]);

  const write = async (next: SkillProfile) => {
    if (!uid) return;
    const path = `skillProfiles/${uid}`;
    const data = { ...next, updatedAt: new Date().toISOString() };
    try {
      // Firestore rejects undefined fields.
      await setDoc(doc(db, 'skillProfiles', uid), JSON.parse(JSON.stringify(data)));
      setProfile(data);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const base = (): SkillProfile =>
    profile ?? { uid: uid!, questionnaireVersion: QUESTIONNAIRE_VERSION, status: 'draft', answers: {}, history: [] };

  // A retake keeps the completed result visible: its answers go to draftAnswers until submit.
  const saveDraft = (answers: Answers) => {
    const b = base();
    if (b.status === 'completed') return write({ ...b, draftAnswers: answers });
    return write({ ...b, status: 'draft', answers, consentAt: b.consentAt ?? new Date().toISOString() });
  };

  const submit = async (answers: Answers): Promise<SkillProfile> => {
    const next = completeProfile(profile, uid!, answers, new Date().toISOString());
    await write(next);
    return next;
  };

  return { profile, loading, saveDraft, submit };
}
