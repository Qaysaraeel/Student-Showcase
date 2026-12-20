import { useEffect, useRef, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { AgentProposal } from '../types';
import { INITIAL_AGENT_PROPOSALS, SHOW_SEED } from '../data/mockSeed';

const seedFor = (uid: string) => (SHOW_SEED ? INITIAL_AGENT_PROPOSALS.filter((p) => p.uid === uid) : []);
// Plans from the old 4-week format have no kind; they stay hidden.
const isPlan = (p: AgentProposal) => p.kind === 'projectPlan';
const newestFirst = (a: AgentProposal, b: AgentProposal) => b.createdAt.localeCompare(a.createdAt);

// The signed-in student's project plans with Kiki (agentProposals, private to them).
export function useAgentProposals(uid: string | undefined) {
  const [proposals, setProposals] = useState<AgentProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataUid, setDataUid] = useState<string | undefined>();
  const latest = useRef<AgentProposal[]>([]);
  latest.current = proposals;

  useEffect(() => {
    if (!uid) {
      setProposals([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    return onSnapshot(
      query(collection(db, 'agentProposals'), where('uid', '==', uid)),
      (snap) => {
        const docs = snap.docs.map((d) => ({ ...(d.data() as Omit<AgentProposal, 'id'>), id: d.id }));
        setProposals((docs.length ? docs : seedFor(uid)).filter(isPlan).sort(newestFirst));
        setDataUid(uid);
        setLoading(false);
      },
      (err) => {
        console.warn('Agent proposals listener failed:', err);
        setProposals(seedFor(uid));
        setDataUid(uid);
        setLoading(false);
      }
    );
  }, [uid]);

  // shortcut: the dev "masuk sebagai" mock session has no Firebase sign-in, so its plans stay in memory until reload.
  const local = !auth.currentUser;
  const create = async (p: Omit<AgentProposal, 'id'>): Promise<string> => {
    if (local) {
      const id = `local_${Date.now()}`;
      setProposals((x) => [{ ...p, id }, ...x]);
      return id;
    }
    try {
      return (await addDoc(collection(db, 'agentProposals'), JSON.parse(JSON.stringify(p)))).id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'agentProposals');
    }
  };

  // Writes progress and status together; local state follows the snapshot, so a failed write leaves it unchanged.
  const update = async (id: string, data: Pick<AgentProposal, 'progress' | 'status'>) => {
    if (local) return setProposals((x) => x.map((p) => (p.id === id ? { ...p, ...data } : p)));
    try {
      await updateDoc(doc(db, 'agentProposals', id), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `agentProposals/${id}`);
    }
  };

  const remove = async (id: string) => {
    if (local) return setProposals((x) => x.filter((p) => p.id !== id));
    try {
      await deleteDoc(doc(db, 'agentProposals', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `agentProposals/${id}`);
    }
  };

  const get = (id: string) => latest.current.find((p) => p.id === id);

  // Data from the previous student still counts as loading after a persona switch.
  return { plans: proposals, loading: loading || dataUid !== uid, create, update, remove, get };
}
