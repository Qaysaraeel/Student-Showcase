// Self-check for src/lib/pkl.ts: `npx tsx scripts/check-pkl.ts`.
import assert from 'node:assert/strict';
import { placementStatus, effectivePeriod } from '../src/lib/pkl';
import type { PklPlacement, PklWave } from '../src/types';

const w = { id: 'w', batch: 'Angkatan 8', major: 'TJAT', startDate: '2027-01-04', endDate: '2027-05-28', active: true, createdAt: '' } as PklWave;
const base = { uid: 'u', waveId: 'w', updatedAt: '', updatedBy: '' } as PklPlacement;
assert.equal(placementStatus(undefined, w), 'belum');
assert.equal(placementStatus({ ...base }, w), 'belum');
assert.equal(placementStatus({ ...base, path: 'mandiri' }, w), 'menunggu');
assert.equal(placementStatus({ ...base, path: 'sekolah', placeId: 'p' }, w, '2027-05-28'), 'ditempatkan');
assert.equal(placementStatus({ ...base, path: 'sekolah', placeId: 'p' }, w, '2027-05-29'), 'selesai');
assert.equal(placementStatus({ ...base, path: 'sekolah', placeId: 'p', endDate: '2027-06-30' }, w, '2027-06-01'), 'ditempatkan');
assert.deepEqual(effectivePeriod({ ...base, startDate: '2027-02-01' }, w), { start: '2027-02-01', end: '2027-05-28' });
console.log('pkl ok');

import { waveTiming, rankPlaces, toCsv } from '../src/lib/pkl';
assert.equal(waveTiming(w, '2026-12-11').label, 'Mulai 24 hari lagi');
assert.equal(waveTiming(w, '2027-01-04').label, 'Berjalan · bulan 1/5');
assert.equal(waveTiming(w, '2027-05-29').phase, 'done');
const places = [
  { id: 'a', city: 'Surabaya', type: 'Startup', dtp: ['SD'] },
  { id: 'b', city: 'Sidoarjo', type: 'UMKM', dtp: ['IoT', 'NI'] },
  { id: 'c', city: 'Bali', type: 'Instansi' }
];
const ranked = rankPlaces(places, { regions: ['Sidoarjo', 'Surabaya'], placeTypes: ['Startup'], dtpFit: [{ code: 'IoT' }, { code: 'SD' }, { code: 'NI' }] });
assert.deepEqual(ranked.map((r) => [r.place.id, r.score]), [['b', 5], ['a', 4], ['c', 0]]);
assert.deepEqual(ranked[0].reasons, ['Wilayah 1', 'cocok IoT']);
assert.equal(rankPlaces(places, null)[0].score, 0);
assert.equal(toCsv([['a,b', 'x"y']]), '﻿"a,b","x""y"');
console.log('pkl v2 ok');
