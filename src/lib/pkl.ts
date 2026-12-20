import type { PklPlacement, PklWave } from '../types';

export type PklStatus = 'belum' | 'menunggu' | 'ditempatkan' | 'selesai';

export const PKL_STATUS_LABEL: Record<PklStatus, string> = {
  belum: 'Belum pilih jalur',
  menunggu: 'Menunggu tempat',
  ditempatkan: 'Ditempatkan',
  selesai: 'Selesai'
};

export const PKL_PATH_LABEL = { mandiri: 'Cari sendiri', sekolah: 'Dipilihkan sekolah' } as const;

// A placement's own dates win; otherwise the wave's.
export const effectivePeriod = (p: PklPlacement | undefined, w: PklWave | undefined) => ({
  start: p?.startDate || w?.startDate || '',
  end: p?.endDate || w?.endDate || ''
});

export function placementStatus(p: PklPlacement | undefined, w: PklWave | undefined, today = new Date().toISOString().slice(0, 10)): PklStatus {
  if (!p?.path) return 'belum';
  if (!p.placeId) return 'menunggu';
  const { end } = effectivePeriod(p, w);
  return end && today > end ? 'selesai' : 'ditempatkan';
}

export const formatPeriod = (start: string, end: string) => {
  if (!start || !end) return '-';
  const f = (d: string, year: boolean) => new Date(`${d}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) });
  return `${f(start, start.slice(0, 4) !== end.slice(0, 4))} – ${f(end, true)}`;
};

// Wave timing label for the cards: before start, running (month X of Y), or done.
export function waveTiming(w: PklWave, today = new Date().toISOString().slice(0, 10)) {
  const day = (d: string) => Date.parse(`${d}T00:00:00Z`) / 86_400_000;
  if (today < w.startDate) return { phase: 'soon' as const, label: `Mulai ${Math.ceil(day(w.startDate) - day(today))} hari lagi` };
  if (today > w.endDate) return { phase: 'done' as const, label: 'Selesai' };
  const months = Math.max(1, Math.round((day(w.endDate) - day(w.startDate)) / 30.4));
  const month = Math.min(months, Math.floor((day(today) - day(w.startDate)) / 30.4) + 1);
  return { phase: 'running' as const, label: `Berjalan · bulan ${month}/${months}` };
}

type PlaceLike = { id: string; city: string; type: string; dtp?: string[] };
type Prefs = { regions?: string[]; placeTypes?: string[]; dtpFit?: { code: string }[] };

// Suggestion score: region 1/2/3 = 3/2/1, wanted place type +1, DTP fit +2 (top) or +1 (2nd/3rd).
// A hint for Hubin, never a decision.
export function rankPlaces<P extends PlaceLike>(places: P[], prefs: Prefs | null) {
  const regions = prefs?.regions ?? [];
  const top = (prefs?.dtpFit ?? []).slice(0, 3).map((d) => d.code);
  return places
    .map((p) => {
      const reasons: string[] = [];
      let score = 0;
      const r = regions.indexOf(p.city);
      if (r >= 0 && r < 3) { score += 3 - r; reasons.push(`Wilayah ${r + 1}`); }
      if (prefs?.placeTypes?.includes(p.type)) { score += 1; reasons.push(p.type); }
      const d = top.findIndex((c) => p.dtp?.includes(c));
      if (d >= 0) { score += d === 0 ? 2 : 1; reasons.push(`cocok ${top[d]}`); }
      return { place: p, score, reasons };
    })
    .sort((a, b) => b.score - a.score);
}

// CSV with a BOM so Excel reads UTF-8; every cell quoted.
export const toCsv = (rows: (string | number | undefined)[][]) =>
  '﻿' + rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
