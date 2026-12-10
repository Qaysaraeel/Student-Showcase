import { ProjectCategory, RubricCriteria } from '../../types';

export const DTP_CATEGORIES: ProjectCategory[] = [
  'Software Developer',
  'Internet of Things',
  'Digital Marketing',
  'Visual Communication Designer',
  'Artificial Intelligence',
  'Cloud Engineer',
  'Cyber Security',
  'System Administrator',
  'Network Infrastructure'
];

// PjBL rubric: weights must stay in sync with weightedFinalScore below.
export const RUBRIC: { key: keyof RubricCriteria; label: string; weight: number; hint: string }[] = [
  { key: 'planning', label: 'Perencanaan & metodologi', weight: 20, hint: 'Analisis kebutuhan, rencana kerja, dan pembagian tugas jelas.' },
  { key: 'technicalExecution', label: 'Kualitas eksekusi teknis', weight: 30, hint: 'Produk berjalan, kode atau karya rapi, sesuai standar DTP.' },
  { key: 'innovation', label: 'Inovasi & nilai tambah', weight: 20, hint: 'Solusi menjawab masalah nyata dan punya pembeda.' },
  { key: 'presentationDocumentation', label: 'Dokumentasi & presentasi', weight: 15, hint: 'README, laporan, atau demo mudah dipahami.' },
  { key: 'teamCollaboration', label: 'Kolaborasi & kontribusi tim', weight: 15, hint: 'Peran tiap anggota terlihat dan seimbang.' }
];
export const PASS_SCORE = 75; // gradeProject: >= 75 approves, below sends back for revision

export const getPredicate = (score: number): 'A' | 'B+' | 'B' | 'C' => {
  if (score >= 90) return 'A';
  if (score >= 82) return 'B+';
  if (score >= 75) return 'B';
  return 'C';
};
