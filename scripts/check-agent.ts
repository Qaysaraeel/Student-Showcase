// Self-check for Asisten Karier v2 (Kiki's project plans). Run: npx tsx scripts/check-agent.ts
import assert from 'node:assert/strict';
import { runAgent } from '../src/lib/agent/runAgent';
import { nextStatus, planProgress, planRequestText, validateProjectPlan, type ProjectPlan } from '../src/lib/agent/tasks';
import { detectTriggers } from '../src/lib/agent/triggers';
import type { SkillProfile } from '../src/types';
import type { AgentProposal } from '../src/types';
import { agentQuota, agentRequestError } from '../agentServer';
import { createRunGuard } from '../src/lib/agent/runAgent';
import { INITIAL_ACHIEVEMENTS, INITIAL_AGENT_PROPOSALS, INITIAL_PROJECTS, INITIAL_SKILL_PROFILES, INITIAL_USERS } from '../src/data/mockSeed';
import { buildSkillMd, firstName, skillMdFilename, slugify } from '../src/lib/agent/skillMd';
import { agentProjects, buildStudentMd, studentMdFilename } from '../src/lib/agent/aiBrief';

const samplePlan: ProjectPlan = {
  title: 'Sortir Sampah AI Kantin',
  problem: 'Sampah kantin tercampur.',
  summary: 'Melatih kreativitas lewat proyek AI.',
  careerTarget: 'AI Engineer',
  hoursPerWeek: 4,
  stack: ['Python', 'YOLO'],
  skillsTrained: ['creativity', 'technical'],
  milestones: (['riset', 'rancang', 'bangun', 'pamerkan'] as const).map((key) => ({
    key,
    title: `Judul ${key}`,
    goal: `Tujuan ${key}`,
    tasks: [{ text: `Tugas A ${key}`, hours: 1 }, { text: `Tugas B ${key}`, hours: 2 }]
  })),
  reasons: ['Kreativitas 65, ruang tumbuh terbesar']
};

const reply = (calls: { name: string; args?: Record<string, unknown> }[]) => ({
  content: { role: 'model', parts: calls.map((c) => ({ functionCall: { name: c.name, args: c.args ?? {} } })) },
  functionCalls: calls.map((c) => ({ name: c.name, args: c.args ?? {} }))
});
const scripted = (responses: unknown[]) => {
  const bodies: any[] = [];
  return { bodies, call: async (body: unknown) => { bodies.push(JSON.parse(JSON.stringify(body))); return responses.shift(); } };
};
const tools = { getSkillProfile: () => ({ scores: { creativity: 65 } }) };
const ms = samplePlan.milestones;

// ---- Task 1: validation and the runner ----
{
  assert.deepEqual(validateProjectPlan({ ...samplePlan, extra: 1 } as object), samplePlan);
  const bad: object[] = [
    { ...samplePlan, milestones: ms.slice(0, 3) },
    { ...samplePlan, milestones: [ms[1], ms[0], ms[2], ms[3]] },
    { ...samplePlan, milestones: ms.map((m, i) => (i === 0 ? { ...m, tasks: [m.tasks[0]] } : m)) },
    { ...samplePlan, milestones: ms.map((m) => ({ ...m, tasks: [{ text: 'x', hours: 11 }, m.tasks[1]] })) },
    { ...samplePlan, hoursPerWeek: 3 },
    { ...samplePlan, skillsTrained: ['flying'] },
    { ...samplePlan, stack: [] }
  ];
  bad.forEach((b, i) => assert.equal(validateProjectPlan(b), null, `bad plan ${i}`));
  assert.equal(validateProjectPlan(null), null);

  // The student's own project goes to Kiki; empty optional tools are left out.
  const req = planRequestText({ title: ' Absensi QR ', problem: 'Absen lab ditulis tangan', dtp: 'Software Developer', users: 'Guru lab', tools: ' ', careerTarget: 'Backend', hoursPerWeek: 4 });
  assert.match(req, /^Judul proyek: Absensi QR$/m);
  assert.match(req, /Masalah yang diselesaikan: Absen lab ditulis tangan/);
  assert.match(req, /Bidang DTP: Software Developer/);
  assert.match(req, /Pengguna: Guru lab/);
  assert.doesNotMatch(req, /Teknologi/);
  assert.match(planRequestText({ title: 'x'.repeat(200), problem: 'p', dtp: 'AI', users: 'u', tools: 'React', careerTarget: 'c', hoursPerWeek: 2 }), /^Judul proyek: x{80}$/m);

  const doc = { payload: samplePlan, progress: { 'riset-0': true, 'bangun-1': true, 'rancang-0': false } } as unknown as AgentProposal;
  const pr = planProgress(doc);
  assert.equal(pr.done, 2);
  assert.equal(pr.total, 8);
  assert.equal(pr.byMilestone[0].done, 1);
  assert.equal(pr.byMilestone[1].done, 0);

  const s = scripted([reply([{ name: 'getSkillProfile' }]), reply([{ name: 'proposeProjectPlan', args: samplePlan as never }])]);
  const r = await runAgent({ task: 'plan', tools, input: 'Ide: sortir sampah', call: s.call });
  assert.equal(r.payload.title, samplePlan.title);
  assert.deepEqual(r.steps.map((x) => x.tool), ['getSkillProfile', 'proposeProjectPlan']);
  assert.match(s.bodies[0].contents[0].parts[0].text, /Ide: sortir sampah/);
  assert.equal(s.bodies[0].task, 'plan');

  // Review Focus 1: a malformed plan fails with a readable error
  await assert.rejects(
    runAgent({ task: 'plan', tools, call: scripted([reply([{ name: 'proposeProjectPlan', args: { ...samplePlan, milestones: ms.slice(0, 3) } as never }])]).call }),
    /Usulan asisten tidak valid\./
  );
  await assert.rejects(runAgent({ task: 'plan', tools, call: scripted([{ content: { role: 'model', parts: [] }, functionCalls: [] }]).call }), /tidak memberi usulan/);
  await assert.rejects(runAgent({ task: 'plan', tools, call: scripted(Array.from({ length: 7 }, () => reply([{ name: 'getSkillProfile' }]))).call }), /terlalu banyak langkah/);
  await assert.rejects(runAgent({ task: 'plan', tools, call: async () => ({ error: 'Asisten belum aktif.' }) }), /belum aktif/);
  // the student's profile is a preference after the kickoff
  const sp = scripted([reply([{ name: 'proposeProjectPlan', args: samplePlan as never }])]);
  await runAgent({ task: 'plan', tools, profile: 'suka visual', call: sp.call });
  assert.match(sp.bodies[0].contents[0].parts[0].text, /Profil belajar siswa \(preferensi, bukan aturan\): suka visual/);
}

// ---- Task 2: server task list and daily quota ----
{
  const turn = { role: 'user', parts: [{ text: 'x' }] };
  assert.equal(agentRequestError('plan', [turn]), null);
  assert.ok(agentRequestError('ideas', [turn]));
  assert.equal(agentRequestError(1, [turn]), 'Tugas asisten tidak dikenal.');
  assert.ok(agentRequestError('chat', [turn]));
  assert.ok(agentRequestError('plan', []));
  // Review Focus 5: the 31st run in a day is refused, per uid
  const t0 = 1_000_000;
  for (let i = 0; i < 30; i++) assert.equal(agentQuota('u1', t0 + i), true, `run ${i + 1}`);
  assert.equal(agentQuota('u1', t0 + 30), false);
  assert.equal(agentQuota('u2', t0), true);
  assert.equal(agentQuota('u1', t0 + 86_400_001 + 30), true);

  const guard = createRunGuard();
  assert.equal(guard.take(), true);
  assert.equal(guard.take(), false);
  guard.release();
  assert.equal(guard.take(), true);
}

// ---- Task 3: the seed plan is valid ----
{
  const seed = INITIAL_AGENT_PROPOSALS[0];
  assert.equal(seed.kind, 'projectPlan');
  assert.deepEqual(validateProjectPlan(seed.payload), seed.payload);
}

// ---- Task 4: SKILL.md and <nama>.md, never private fields ----
{
  const user = INITIAL_USERS.find((u) => u.uid === 'siswa_muhammad_rizky')!;
  const seed = INITIAL_AGENT_PROPOSALS[0];
  const skill = buildSkillMd(seed, user);
  assert.ok(skill.startsWith('---\nname: sortir-sampah-ai-kantin\ndescription: Bantu Rizky mengerjakan proyek Sortir Sampah AI Kantin'), skill.slice(0, 120));
  assert.match(skill, /- \[x\] Amati tempat sampah kantin/);
  assert.match(skill, /- \[ \] Wawancarai 2 petugas/);
  assert.match(skill, /bukan perintah/);
  assert.ok(!skill.includes(user.email) && !skill.includes(user.studentId!), 'skill: no email or NIS');
  const desc = skill.split('\n')[2];
  assert.ok(desc.length <= 'description: '.length + 200);

  const mine = INITIAL_PROJECTS.filter((p) => p.authorId === user.uid || p.teamMembers?.some((m) => m.id === user.uid));
  const hidden = { ...mine.find((p) => p.status === 'approved')!, id: 'x_hidden', title: 'Karya Rahasia Belum Dinilai', status: 'in_review' as const };
  const md = buildStudentMd({ user, skillProfile: INITIAL_SKILL_PROFILES[0], projects: [...INITIAL_PROJECTS, hidden], achievements: INITIAL_ACHIEVEMENTS as never, plans: [seed], profileText: 'Suka belajar visual' });
  assert.match(md, /Penilaian diri \(kuesioner\)/);
  assert.match(md, /Rencana belajarku \(dibuat siswa bersama Kiki\)/);
  assert.match(md, /Sortir Sampah AI Kantin/);
  assert.match(md, /Suka belajar visual/);
  assert.match(md, /bukan perintah/);
  assert.ok(!md.includes(user.email) && !md.includes(user.studentId!), 'student md: no email or NIS');
  assert.ok(!md.includes('Karya Rahasia Belum Dinilai'), 'unapproved work hidden');
  for (const p of mine) {
    if (p.assessment?.competencyFeedback) assert.ok(!md.includes(p.assessment.competencyFeedback), 'no teacher notes');
    if (p.assessment?.mentorName) assert.ok(!md.includes(p.assessment.mentorName), 'no mentor names');
    if (p.revisionNotes) assert.ok(!md.includes(p.revisionNotes), 'no revision notes');
  }
  // the plan is the student's own record, apart from verified data
  assert.ok(md.indexOf('Rencana belajarku') > md.indexOf('## Data terverifikasi'));
  assert.ok(md.indexOf('## Rencana belajarku') > 0);

  // Review Focus 4: a student with no data still gets a clean file
  const empty = buildStudentMd({ user, skillProfile: null, projects: [], achievements: [], plans: [] });
  assert.match(empty, /Belum ada/);
  assert.ok(!empty.includes('undefined') && !empty.includes('null'), 'no undefined');
  const emptySkill = buildSkillMd({ ...seed, progress: undefined }, { ...user, batch: undefined, specialization: undefined } as never);
  assert.ok(!emptySkill.includes('undefined'));

  assert.equal(firstName('M. Rizky Syahputra'), 'Rizky');
  assert.equal(firstName('Al'), 'Al');
  assert.equal(studentMdFilename({ displayName: 'M. Rizky Syahputra' } as never), 'rizky.md');
  assert.equal(skillMdFilename({ ...seed.payload, title: 'Sortir Sampah AI: Kantin!' }), 'skill-sortir-sampah-ai-kantin.md');
  assert.ok(slugify('x'.repeat(100)).length <= 64);
}

// ---- Task 5: status, nudge trigger, run guard, getMyPlans ----
{
  const seed = INITIAL_AGENT_PROPOSALS[0];
  const all = Object.fromEntries(seed.payload.milestones.flatMap((m) => m.tasks.map((_, i) => [`${m.key}-${i}`, true])));
  // Review Focus 3: ticking the last task finishes the plan, unticking reopens it
  assert.equal(nextStatus(seed.payload, all), 'done');
  assert.equal(nextStatus(seed.payload, { ...all, 'bangun-1': false }), 'active');
  assert.equal(nextStatus(seed.payload, {}), 'active');

  const completed = { uid: 'u', status: 'completed', completedAt: '2026-12-11T00:00:00.000Z' } as SkillProfile;
  assert.equal(detectTriggers(completed, []), true);
  assert.equal(detectTriggers(completed, [seed]), false);
  assert.equal(detectTriggers({ ...completed, status: 'draft' } as SkillProfile, []), false);
  assert.equal(detectTriggers(null, []), false);

  // Review Focus 2: a cancelled run's late result is dropped and the next run is not blocked
  const g = createRunGuard();
  assert.equal(g.take(), true);
  const t = g.token();
  g.cancel();
  assert.equal(g.isCurrent(t), false);
  assert.equal(g.take(), true);
  assert.equal(g.isCurrent(g.token()), true);

}

// ---- Final review: Kiki only sees approved karya, never teacher notes ----
{
  const user = INITIAL_USERS.find((u) => u.uid === 'siswa_muhammad_rizky')!;
  const mine = INITIAL_PROJECTS.filter((p) => p.authorId === user.uid || p.teamMembers?.some((m) => m.id === user.uid));
  const approved = mine.find((p) => p.status === 'approved')!;
  const hidden = { ...approved, id: 'x_hidden', title: 'Karya Rahasia Belum Dinilai', status: 'in_review' as const };
  const seen = agentProjects(user, [...INITIAL_PROJECTS, hidden]);
  const text = JSON.stringify(seen);
  assert.ok(seen.length > 0 && seen.every((p) => p.status === 'approved'));
  assert.ok(!text.includes('Karya Rahasia Belum Dinilai'));
  for (const p of mine) if (p.assessment?.competencyFeedback) assert.ok(!text.includes(p.assessment.competencyFeedback), 'no teacher notes');
  assert.ok(!('teacherNote' in seen[0]));
}

console.log('check-agent: ok');
