// Self-check for Sira's recommendation filter: unknown ids and bad tabs are dropped, titles come from data.
import assert from 'node:assert/strict';
import { siraRecommendations } from '../siraServer';

const students = new Map([['u1', { name: 'Fajar Nugroho', dtp: 'Software Developer', batch: 'Angkatan 6', karya: 2 }]]);
const projects = new Map([['p1', { title: 'Kasir Pintar', author: 'Fajar Nugroho', dtp: 'Software Developer', score: 90 }]]);
const prestasi = new Map([['a1', { title: 'Juara 1 LKS', author: 'Fajar Nugroho', level: 'Nasional', badge: 'Juara 1' }]]);

const out = siraRecommendations(
  {
    recommendations: [
      { type: 'student', id: 'u1', title: 'Nama palsu' },
      { type: 'student', id: 'siswa_muhammad_rizky' },
      { type: 'project', id: 'p1' },
      { type: 'prestasi', id: 'a1' },
      { type: 'tab', target: 'admin' },
      { type: 'tab', target: 'students' }
    ]
  },
  students,
  projects,
  prestasi
) as any[];

assert.equal(out.length, 4);
assert.deepEqual(out.map((r) => r.id ?? r.target), ['u1', 'p1', 'a1', 'students']);
assert.equal(out[0].title, 'Fajar Nugroho');
assert.equal(out[1].badge, 'Nilai 90');
assert.equal(out[2].type, 'achievement');
assert.deepEqual(siraRecommendations({ recommendations: 'rusak' }, students, projects, prestasi), []);
console.log('check-sira: ok');
