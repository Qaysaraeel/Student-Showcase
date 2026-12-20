// Resets a REAL Firebase project to the demo data (for judging). Destructive: wipes the seeded collections first.
//   GOOGLE_APPLICATION_CREDENTIALS=~/key.json DEMO_PASSWORD=... npm run seed:demo -- <project-id>
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { INITIAL_USERS, INITIAL_PROJECTS, INITIAL_ACHIEVEMENTS, INITIAL_SKILL_PROFILES, INITIAL_AGENT_PROPOSALS, INITIAL_PKL_WAVES, INITIAL_PKL_PLACES, INITIAL_PKL_PLACEMENTS } from '../src/data/mockSeed';

const projectId = process.argv[2];
const password = process.env.DEMO_PASSWORD || '';
if (!projectId) throw new Error('Sebutkan project id: npm run seed:demo -- <project-id>');
if (projectId === 'hypnic-music-tln7n') throw new Error('Itu project AI Studio lama. Script ini hanya untuk project demo baru.');
if (password.length < 10) throw new Error('DEMO_PASSWORD minimal 10 karakter.');

const app = initializeApp({ projectId });
const auth = getAuth(app);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
db.settings({ ignoreUndefinedProperties: true });

const without = <T extends object>(o: T, key: string) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== key));
const data: Record<string, [string, object][]> = {
  users: INITIAL_USERS.map((u) => [u.uid, { ...u, mustChangePassword: false }]),
  projects: INITIAL_PROJECTS.map((p) => [p.id, p]),
  achievements: INITIAL_ACHIEVEMENTS.map((a) => [a.id, a]),
  skillProfiles: INITIAL_SKILL_PROFILES.map((s) => [s.uid, s]),
  pklWaves: INITIAL_PKL_WAVES.map((w) => [w.id, without(w, 'id')]),
  pklPlaces: INITIAL_PKL_PLACES.map((p) => [p.id, without(p, 'id')]),
  pklPlacements: INITIAL_PKL_PLACEMENTS.map((p) => [p.uid, p]),
  agentProposals: INITIAL_AGENT_PROPOSALS.map((a) => [a.id, without(a, 'id')])
};

async function main() {
  // Also clears what judges created in collections the seed does not fill.
  for (const col of await db.listCollections()) await db.recursiveDelete(col);
  for (const u of INITIAL_USERS) {
    const account = { email: u.email, password, displayName: u.displayName, emailVerified: true };
    await auth.updateUser(u.uid, account).catch((e) => {
      if (e.code !== 'auth/user-not-found') throw e;
      return auth.createUser({ uid: u.uid, ...account });
    });
  }
  for (const [col, docs] of Object.entries(data)) {
    for (const [id, doc] of docs) await db.collection(col).doc(id).set(doc);
  }
  console.log(`Seeded ${projectId}: ${INITIAL_USERS.length} accounts, ${INITIAL_PROJECTS.length} projects, ${INITIAL_ACHIEVEMENTS.length} achievements.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
