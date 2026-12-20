import { useEffect, useState } from 'react';
import { collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import type { PklPlace, PklPlacement, PklWave } from '../types';
import { INITIAL_PKL_PLACEMENTS, INITIAL_PKL_PLACES, INITIAL_PKL_WAVES, SHOW_SEED } from '../data/mockSeed';

const seed = <T,>(rows: T[]) => (SHOW_SEED ? rows : []);
const clean = (o: object) => JSON.parse(JSON.stringify(o)); // Firestore rejects undefined fields

// Live collection with seed fallback when it is empty (local dev without the emulator).
function useCol<T extends { id?: string }>(name: string, fallback: T[], enabled = true, idKey: keyof T = 'id' as keyof T) {
  const [rows, setRows] = useState<T[]>(fallback);
  useEffect(() => {
    if (!enabled) return;
    return onSnapshot(
      collection(db, name),
      (snap) => {
        const real = snap.docs.map((d) => ({ ...(d.data() as T), [idKey]: d.id }));
        setRows(real.length > 0 ? real : fallback);
      },
      (err) => console.warn(`${name} listener failed:`, err)
    );
  }, [name, enabled]);
  return [rows, setRows] as const;
}

// shortcut: the dev "masuk sebagai" mock session has no Firebase sign-in, so its edits stay in memory until reload.
async function persist<T>(name: string, id: string, data: T | null, setLocal: (fn: (rows: T[]) => T[]) => void, key: (r: T) => string) {
  setLocal((rows) => (data ? [...rows.filter((r) => key(r) !== id), data] : rows.filter((r) => key(r) !== id)));
  if (!auth.currentUser) return;
  if (data) await setDoc(doc(db, name, id), clean(data as object));
  else await deleteDoc(doc(db, name, id));
}

// Everything Hubin needs: waves, places and every placement.
export function usePkl() {
  const [waves, setWaves] = useCol<PklWave>('pklWaves', seed(INITIAL_PKL_WAVES));
  const [places, setPlaces] = useCol<PklPlace>('pklPlaces', seed(INITIAL_PKL_PLACES));
  const [placements, setPlacements] = useCol<PklPlacement & { id?: string }>('pklPlacements', seed(INITIAL_PKL_PLACEMENTS), true, 'uid');

  return {
    waves,
    places,
    placements: placements as PklPlacement[],
    saveWave: (w: PklWave) => persist('pklWaves', w.id, w, setWaves, (r) => r.id),
    // Removes the wave and its placement records (the UI confirms first).
    deleteWave: async (id: string) => {
      for (const p of placements.filter((x) => x.waveId === id)) await persist<PklPlacement>('pklPlacements', p.uid, null, setPlacements as never, (r) => r.uid);
      await persist<PklWave>('pklWaves', id, null, setWaves, (r) => r.id);
    },
    savePlace: (p: PklPlace) => persist('pklPlaces', p.id, p, setPlaces, (r) => r.id),
    deletePlace: (id: string) => persist<PklPlace>('pklPlaces', id, null, setPlaces, (r) => r.id),
    savePlacement: (p: PklPlacement) => persist<PklPlacement>('pklPlacements', p.uid, p, setPlacements as never, (r) => r.uid)
  };
}

// One student's own placement (read-only), with its wave and place.
export function useMyPkl(uid: string | undefined) {
  const [placement, setPlacement] = useState<PklPlacement | null>(null);
  const [waves] = useCol<PklWave>('pklWaves', seed(INITIAL_PKL_WAVES), !!uid);
  const [places] = useCol<PklPlace>('pklPlaces', seed(INITIAL_PKL_PLACES), !!uid);
  useEffect(() => {
    if (!uid) return;
    const fallback = seed(INITIAL_PKL_PLACEMENTS).find((p) => p.uid === uid) ?? null;
    setPlacement(fallback);
    return onSnapshot(
      doc(db, 'pklPlacements', uid),
      (snap) => setPlacement(snap.exists() ? (snap.data() as PklPlacement) : fallback),
      (err) => console.warn('PKL placement listener failed:', err)
    );
  }, [uid]);
  return {
    placement,
    wave: waves.find((w) => w.id === placement?.waveId),
    place: places.find((p) => p.id === placement?.placeId)
  };
}
