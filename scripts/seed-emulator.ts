// Seeds the LOCAL Firebase emulators with sample data. Never points at production:
// it only talks to 127.0.0.1 and the demo- project id, which has no real backend.
import firebaseConfig from '../firebase-applet-config.json';
import { INITIAL_USERS, INITIAL_PROJECTS, INITIAL_ACHIEVEMENTS, INITIAL_SKILL_PROFILES, INITIAL_AGENT_PROPOSALS, INITIAL_PKL_WAVES, INITIAL_PKL_PLACES, INITIAL_PKL_PLACEMENTS, SAMPLE_PASSWORD } from '../src/data/mockSeed';

const PROJECT = 'demo-showcase-skomda';
const DB = firebaseConfig.firestoreDatabaseId;
// emulators:exec exports these hosts; defaults match firebase.json.
const FS_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
const AUTH_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
const FS = `http://${FS_HOST}/v1/projects/${PROJECT}/databases/${DB}/documents`;
const AUTH = `http://${AUTH_HOST}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}`;
const OWNER = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' }; // emulator-only rules bypass


type FsValue = Record<string, unknown>;
function encode(v: unknown): FsValue {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'string') return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encode) } };
  return { mapValue: { fields: encodeFields(v as Record<string, unknown>) } };
}
function encodeFields(o: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, encode(v)]));
}

async function call(url: string, method: string, body?: unknown) {
  const res = await fetch(url, { method, headers: OWNER, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status} ${await res.text()}`);
}
const putDoc = (col: string, id: string, data: Record<string, unknown>) =>
  call(`${FS}/${col}/${id}`, 'PATCH', { fields: encodeFields(data) });

const FIRST_LOGIN_UID = 'siswa_nadya_poetri';


async function main() {
  // Start clean so the seed is repeatable.
  await call(`http://${FS_HOST}/emulator/v1/projects/${PROJECT}/databases/${DB}/documents`, 'DELETE');
  await call(`http://${AUTH_HOST}/emulator/v1/projects/${PROJECT}/accounts`, 'DELETE');

  // Every sample user (68) gets a login account with the shared sample password.
  for (const u of INITIAL_USERS) {
    await call(`${AUTH}/accounts`, 'POST', { localId: u.uid, email: u.email, password: SAMPLE_PASSWORD, displayName: u.displayName, emailVerified: true });
    // One sample student still has the admin-issued password, to demo the first-login change.
    await putDoc('users', u.uid, { ...u, mustChangePassword: u.uid === FIRST_LOGIN_UID });
  }
  for (const p of INITIAL_PROJECTS) await putDoc('projects', p.id, p as unknown as Record<string, unknown>);
  for (const a of INITIAL_ACHIEVEMENTS) await putDoc('achievements', a.id, a);
  for (const sp of INITIAL_SKILL_PROFILES) await putDoc('skillProfiles', sp.uid, sp as unknown as Record<string, unknown>);
  for (const { id, ...w } of INITIAL_PKL_WAVES) await putDoc('pklWaves', id, w);
  for (const { id, ...pl } of INITIAL_PKL_PLACES) await putDoc('pklPlaces', id, pl);
  for (const pp of INITIAL_PKL_PLACEMENTS) await putDoc('pklPlacements', pp.uid, pp as unknown as Record<string, unknown>);
  for (const { id, ...ap } of INITIAL_AGENT_PROPOSALS) await putDoc('agentProposals', id, ap as unknown as Record<string, unknown>);

  console.log(`Seeded emulator: ${INITIAL_USERS.length} accounts, ${INITIAL_PROJECTS.length} projects, ${INITIAL_ACHIEVEMENTS.length} achievements. Password: ${SAMPLE_PASSWORD}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
