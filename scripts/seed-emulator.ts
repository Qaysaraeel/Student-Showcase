// Seeds the LOCAL Firebase emulators with sample data. Never points at production:
// it only talks to 127.0.0.1 and the demo- project id, which has no real backend.
import firebaseConfig from '../firebase-applet-config.json';
import { INITIAL_USERS, INITIAL_PROJECTS, SAMPLE_PASSWORD, ADMIN_SAMPLE_EMAIL } from '../src/data/mockSeed';
import { buildDemoAnalytics } from './demo-analytics';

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

const SAMPLE_ACHIEVEMENTS = [
  { id: 'ach_sample_lks', authorId: 'siswa_ahmad_fauzi', authorName: 'Ahmad Fauzi', title: 'Juara 1 LKS Kabupaten Sidoarjo - Web Technologies', organizer: 'Dinas Pendidikan Jawa Timur', level: 'Kabupaten/Kota', category: 'Software Developer', year: '2025', status: 'approved', verifiedBy: 'Bambang Sutrisno, S.T., M.Kom' },
  { id: 'ach_sample_ctf', authorId: 'siswa_faathir_rayyan', authorName: 'Faathir Rayyan', title: 'Juara 2 CTF Cyber Security Pelajar', organizer: 'Komunitas Keamanan Siber', level: 'Provinsi', category: 'Cyber Security', year: '2025', status: 'approved', verifiedBy: 'Bambang Sutrisno, S.T., M.Kom' },
  { id: 'ach_sample_uiux', authorId: 'siswa_bella_dhani', authorName: 'Bella Dhani', title: 'Juara 3 Lomba UI/UX Pelajar', organizer: 'Bank Indonesia Jawa Timur', level: 'Nasional', category: 'Visual Communication Designer', year: '2026', status: 'in_review' },
  { id: 'ach_sample_osis', authorId: 'siswa_muhammad_rizky', authorName: 'M. Rizky Syahputra', title: 'Ketua Divisi Teknologi OSIS', organizer: 'OSIS SMK Telkom Sidoarjo', level: 'Kabupaten/Kota', category: 'Software Developer', year: '2025', status: 'needs_revision', revisionNotes: 'Lampirkan SK kepengurusan.' },
];

async function main() {
  // Start clean so the seed is repeatable.
  await call(`http://${FS_HOST}/emulator/v1/projects/${PROJECT}/databases/${DB}/documents`, 'DELETE');
  await call(`http://${AUTH_HOST}/emulator/v1/projects/${PROJECT}/accounts`, 'DELETE');

  for (const u of INITIAL_USERS) {
    const email = u.role === 'admin' ? ADMIN_SAMPLE_EMAIL : u.email;
    await call(`${AUTH}/accounts`, 'POST', { localId: u.uid, email, password: SAMPLE_PASSWORD, displayName: u.displayName, emailVerified: true });
    // One sample student still has the admin-issued password, to demo the first-login change.
    await putDoc('users', u.uid, { ...u, email, mustChangePassword: u.uid === FIRST_LOGIN_UID });
  }
  for (const p of INITIAL_PROJECTS) await putDoc('projects', p.id, p as unknown as Record<string, unknown>);
  for (const a of SAMPLE_ACHIEVEMENTS) await putDoc('achievements', a.id, { ...a, createdAt: new Date().toISOString() });

  // Extra students/projects/prestasi (no login accounts) so the Analitik charts are not empty.
  const demo = buildDemoAnalytics();
  for (const u of demo.users) await putDoc('users', u.uid, u as unknown as Record<string, unknown>);
  for (const p of demo.projects) await putDoc('projects', p.id, p as unknown as Record<string, unknown>);
  for (const a of demo.achievements) await putDoc('achievements', a.id as string, a);

  console.log(`Seeded emulator: ${INITIAL_USERS.length} accounts, ${INITIAL_PROJECTS.length} projects, ${SAMPLE_ACHIEVEMENTS.length} achievements, plus demo ${demo.users.length} students / ${demo.projects.length} projects / ${demo.achievements.length} achievements. Password: ${SAMPLE_PASSWORD}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
