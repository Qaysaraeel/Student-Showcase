// Step-by-step skill-mapping questionnaire: consent, then 4 sections. Autosaves a draft on every step change.
import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock, ShieldCheck, Sparkles, X } from 'lucide-react';
import {
  ABILITY_ITEMS,
  INTEREST_ITEMS,
  PKL_REGIONS,
  PLACE_TYPES,
  SCALE_AGREE,
  SCALE_LIKE,
  SCENARIO_ITEMS
} from '../../data/skillQuestionnaire';
import { isSectionComplete, type Answers } from '../../lib/skillScoring';
import { PrimaryButton, SecondaryButton, inputClass, textareaClass } from '../FormKit';

interface Props {
  initial: Answers;
  hasConsent: boolean;
  onSaveDraft: (a: Answers) => Promise<void>;
  onSubmit: (a: Answers) => Promise<void>;
  onCancel: () => void;
}

const SECTIONS = [
  { title: 'Persetujuan', short: 'Mulai', hint: '' },
  { title: 'Minat bidang', short: 'Minat', hint: 'Seberapa suka kamu dengan kegiatan berikut? Jawab sesuai dirimu, bukan yang terdengar bagus.' },
  { title: 'Kemampuan diri', short: 'Kemampuan', hint: 'Seberapa setuju kamu dengan pernyataan tentang kebiasaanmu ini?' },
  { title: 'Situasi kerja', short: 'Situasi', hint: 'Bayangkan kamu di situasi ini. Pilih tindakan yang paling mungkin kamu lakukan.' },
  { title: 'Tujuan & PKL', short: 'Tujuan', hint: 'Bantu Hubin memahami tujuan dan wilayah PKL yang kamu inginkan.' }
] as const;

const SECTION_ITEMS: Record<1 | 2 | 3, { id: string }[]> = { 1: INTEREST_ITEMS, 2: ABILITY_ITEMS, 3: SCENARIO_ITEMS };

const Scale: React.FC<{ name: string; value: unknown; labels: string[]; onChange: (v: number) => void }> = ({ name, value, labels, onChange }) => (
  <div>
    <div className="grid grid-cols-5 gap-1.5 sm:gap-2" role="radiogroup">
      {labels.map((l, i) => {
        const v = i + 1;
        const on = value === v;
        return (
          <label
            key={v}
            title={l}
            className={`h-11 rounded-full flex items-center justify-center cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-zinc-900/30 ${on ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'}`}
          >
            <input type="radio" name={name} className="sr-only" checked={on} onChange={() => onChange(v)} aria-label={l} />
            <span className="text-sm font-medium">{v}</span>
          </label>
        );
      })}
    </div>
    <div className="flex justify-between mt-2 text-xs text-zinc-500">
      <span>{labels[0]}</span>
      <span>{labels[4]}</span>
    </div>
  </div>
);

const QuestionCard: React.FC<{ id: string; n: number; text: string; done: boolean; children: React.ReactNode }> = ({ id, n, text, done, children }) => (
  <fieldset id={`q-${id}`} className="bg-white rounded-panel p-5 sm:p-6 scroll-mt-24">
    <legend className="sr-only">Pertanyaan {n}</legend>
    <div className="flex items-start gap-3 mb-4">
      <span className={`text-sm tabular-nums w-6 shrink-0 pt-px ${done ? 'text-zinc-900' : 'text-zinc-400'}`} aria-hidden="true">
        {done ? <Check className="w-4 h-4 mt-0.5" /> : String(n).padStart(2, '0')}
      </span>
      <p className="text-base font-medium text-zinc-900 leading-snug">{text}</p>
    </div>
    {children}
  </fieldset>
);

const firstOpenStep = (a: Answers, hasConsent: boolean) => {
  if (!hasConsent) return 0;
  for (const s of [1, 2, 3, 4] as const) if (!isSectionComplete(s, a)) return s;
  return 4;
};

export const SkillQuestionnaire: React.FC<Props> = ({ initial, hasConsent, onSaveDraft, onSubmit, onCancel }) => {
  const [answers, setAnswers] = useState<Answers>(initial);
  const [step, setStep] = useState(() => firstOpenStep(initial, hasConsent));
  const [consent, setConsent] = useState(hasConsent);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (id: string, v: Answers[string]) => setAnswers((a) => ({ ...a, [id]: v }));
  const canNext = step === 0 ? consent : isSectionComplete(step as 1 | 2 | 3 | 4, answers);
  const regions = Array.isArray(answers.regions) ? (answers.regions as string[]) : ['', '', ''];
  const placeTypes = Array.isArray(answers.placeTypes) ? (answers.placeTypes as string[]) : [];
  const items = step >= 1 && step <= 3 ? SECTION_ITEMS[step as 1 | 2 | 3] : [];
  const answeredCount = items.filter((it) => typeof answers[it.id] === 'number').length;

  // Answer, then bring the next unanswered question into view.
  const answer = (id: string, v: number) => {
    const next = { ...answers, [id]: v };
    setAnswers(next);
    const open = items.find((it) => typeof next[it.id] !== 'number');
    if (open) setTimeout(() => document.getElementById(`q-${open.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 150);
  };

  const go = async (next: number) => {
    setBusy(true);
    setError(null);
    try {
      if (next > 4) await onSubmit(answers);
      else if (next < 0) {
        if (consent) await onSaveDraft(answers);
        onCancel();
      } else {
        await onSaveDraft(answers);
        setStep(next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch {
      setError('Gagal menyimpan jawaban. Periksa koneksi lalu coba lagi; jawabanmu masih ada di halaman ini.');
    } finally {
      setBusy(false);
    }
  };

  const card = 'bg-white rounded-panel p-5 sm:p-6';

  return (
    <div className="max-w-3xl mx-auto pb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-5">
        <div>
          <p className="text-sm text-zinc-500">Kuesioner Peta Kompetensi</p>
          <h2 className="text-[28px] lg:text-[34px] font-medium tracking-tight leading-tight text-zinc-900">{SECTIONS[step].title}</h2>
        </div>
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={busy}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-white text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" /> {consent ? 'Simpan & keluar' : 'Batal'}
        </button>
      </div>

      {/* Stepper */}
      {step > 0 && (
        <ol className="grid grid-cols-4 gap-2 mb-6">
          {([1, 2, 3, 4] as const).map((n) => {
            const done = n < step || (n !== step && isSectionComplete(n, answers));
            const active = n === step;
            return (
              <li key={n}>
                <div className={`h-1 rounded-full ${active ? 'bg-brand' : done ? 'bg-zinc-900' : 'bg-zinc-200'}`} />
                <p className={`mt-2 text-xs font-medium flex items-center gap-1 ${active ? 'text-brand' : done ? 'text-zinc-900' : 'text-zinc-400'}`}>
                  {done && <Check className="w-3 h-3" />}
                  <span className="hidden sm:inline">{n}.</span> {SECTIONS[n].short}
                </p>
              </li>
            );
          })}
        </ol>
      )}

      {SECTIONS[step].hint && (
        <div className="flex items-center justify-between gap-4 mb-4">
          <p className="text-sm text-zinc-600">{SECTIONS[step].hint}</p>
          {items.length > 0 && (
            <span className="shrink-0 px-3 py-1 rounded-full bg-white text-xs font-medium text-zinc-700 tabular-nums">
              {answeredCount}/{items.length} terjawab
            </span>
          )}
        </div>
      )}

      <div className="space-y-3">
        {step === 0 && (
          <div className={card}>
            <h3 className="text-xl font-medium text-zinc-900">Sebelum mulai</h3>
            <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
              Kuesioner ini membantumu mengenali minat, kebiasaan, dan tujuan PKL. Tidak ada jawaban benar atau salah.
            </p>
            <ul className="mt-5 space-y-3">
              {[
                { Icon: Clock, text: '±45 pertanyaan, sekitar 12 menit. Tersimpan setiap pindah bagian dan bisa dilanjutkan kapan saja.' },
                { Icon: ShieldCheck, text: 'Hanya kamu dan admin sekolah yang bisa melihat jawabanmu. Nanti Hubin juga dapat melihatnya untuk penempatan PKL.' },
                { Icon: Sparkles, text: 'Karya dan prestasimu hanya dipakai sebagai penanda bukti, tidak mengubah nilaimu.' }
              ].map(({ Icon, text }) => (
                <li key={text} className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-full bg-zinc-100 text-zinc-700 flex items-center justify-center shrink-0">
                    <Icon className="w-[18px] h-[18px]" />
                  </span>
                  <span className="text-sm text-zinc-700 leading-relaxed pt-2">{text}</span>
                </li>
              ))}
            </ul>
            <label className="flex items-start gap-3 mt-6 p-4 rounded-card bg-zinc-50 text-sm text-zinc-800 cursor-pointer">
              <input type="checkbox" className="mt-0.5 w-4 h-4 accent-brand" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              Saya mengerti dan setuju jawaban saya disimpan untuk keperluan di atas.
            </label>
          </div>
        )}

        {step === 1 &&
          INTEREST_ITEMS.map((it, i) => (
            <QuestionCard key={it.id} id={it.id} n={i + 1} text={it.text} done={typeof answers[it.id] === 'number'}>
              <Scale name={it.id} value={answers[it.id]} labels={SCALE_LIKE} onChange={(v) => answer(it.id, v)} />
            </QuestionCard>
          ))}

        {step === 2 &&
          ABILITY_ITEMS.map((it, i) => (
            <QuestionCard key={it.id} id={it.id} n={i + 1} text={it.text} done={typeof answers[it.id] === 'number'}>
              <Scale name={it.id} value={answers[it.id]} labels={SCALE_AGREE} onChange={(v) => answer(it.id, v)} />
            </QuestionCard>
          ))}

        {step === 3 &&
          SCENARIO_ITEMS.map((it, i) => (
            <QuestionCard key={it.id} id={it.id} n={i + 1} text={it.text} done={typeof answers[it.id] === 'number'}>
              <div className="space-y-2">
                {it.options.map((o, oi) => {
                  const on = answers[it.id] === oi;
                  return (
                    <label
                      key={oi}
                      className={`flex items-start gap-3 p-3.5 rounded-card text-sm cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-zinc-900/30 ${on ? 'bg-zinc-900 text-white' : 'bg-zinc-50 text-zinc-700 hover:bg-zinc-100'}`}
                    >
                      <input type="radio" name={it.id} className="sr-only" checked={on} onChange={() => answer(it.id, oi)} />
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium shrink-0 ${on ? 'bg-white text-zinc-900' : 'bg-white text-zinc-500'}`}
                        aria-hidden="true"
                      >
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <span className="pt-0.5 leading-relaxed">{o.text}</span>
                    </label>
                  );
                })}
              </div>
            </QuestionCard>
          ))}
        {step === 4 && (
          <>
            <div className={card}>
              <p className="text-base font-medium text-zinc-900">Wilayah PKL yang kamu inginkan</p>
              <p className="text-xs text-zinc-500 mt-1 mb-3">Pilih 3 wilayah berbeda, urut dari yang paling kamu inginkan.</p>
              <div className="grid sm:grid-cols-3 gap-3">
                {[0, 1, 2].map((i) => (
                  <label key={i} className="block">
                    <span className="text-xs font-medium text-zinc-600">Prioritas {i + 1}</span>
                    <select
                      className={`${inputClass} mt-1`}
                      value={regions[i] ?? ''}
                      onChange={(e) => {
                        const next = [...regions];
                        next[i] = e.target.value;
                        set('regions', next);
                      }}
                    >
                      <option value="">Pilih wilayah</option>
                      {PKL_REGIONS.map((r) => (
                        <option key={r} value={r} disabled={regions.includes(r) && regions[i] !== r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </div>

            <div className={card}>
              <p className="text-base font-medium text-zinc-900 mb-3">Jenis tempat PKL yang kamu minati <span className="text-sm font-normal text-zinc-500">(boleh lebih dari satu)</span></p>
              <div className="flex flex-wrap gap-2">
                {PLACE_TYPES.map((t) => {
                  const on = placeTypes.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={on}
                      onClick={() => set('placeTypes', on ? placeTypes.filter((x) => x !== t) : [...placeTypes, t])}
                      className={`h-10 px-4 rounded-full text-sm font-medium transition-colors cursor-pointer ${on ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'}`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={card + ' space-y-4'}>
              <label className="block">
                <span className="text-sm font-medium text-zinc-900">Target karier</span>
                <input
                  className={`${inputClass} mt-1.5`}
                  placeholder="Contoh: Frontend Developer"
                  value={String(answers.careerTarget ?? '')}
                  onChange={(e) => set('careerTarget', e.target.value)}
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-zinc-900">Hal yang ingin kamu pelajari saat PKL</span>
                <span className="text-xs text-zinc-500"> (opsional)</span>
                <textarea className={`${textareaClass} mt-1.5`} value={String(answers.learnGoal ?? '')} onChange={(e) => set('learnGoal', e.target.value)} />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-zinc-900">Kekhawatiranmu tentang PKL</span>
                <span className="text-xs text-zinc-500"> (opsional)</span>
                <textarea className={`${textareaClass} mt-1.5`} value={String(answers.pklWorries ?? '')} onChange={(e) => set('pklWorries', e.target.value)} />
              </label>
            </div>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-6 p-3 rounded-card bg-red-50 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Sticky action bar */}
      <div className="sticky bottom-4 z-10 mt-6 flex items-center justify-between gap-3 p-2 pl-5 rounded-full bg-white shadow-[0_16px_40px_-16px_rgba(16,24,40,0.25)]">
        <span className="text-xs text-zinc-500 truncate">
          {step === 0 ? 'Centang persetujuan untuk mulai' : canNext ? 'Bagian ini lengkap' : items.length ? `${items.length - answeredCount} pertanyaan lagi` : 'Lengkapi isian wajib'}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {step > 0 && (
            <SecondaryButton type="button" onClick={() => go(step - 1)} disabled={busy}>
              <ArrowLeft className="w-4 h-4" /> Kembali
            </SecondaryButton>
          )}
          <PrimaryButton type="button" onClick={() => go(step + 1)} disabled={!canNext || busy}>
            {step === 0 ? 'Mulai' : step === 4 ? 'Lihat hasil' : 'Lanjut'} <ArrowRight className="w-4 h-4" />
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
};
