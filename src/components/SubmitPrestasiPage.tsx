import React, { useState } from 'react';
import { 
  ChevronRight, 
  ArrowLeft, 
  Check, 
  Trash2, 
  Upload, 
  Trophy, 
  Award, 
  ImageIcon, 
  CheckCircle2, 
  Tag, 
  Calendar,
  Building2,
  Users,
  Search,
  UserCheck,
  Plus,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NavPageTab } from './Navbar';
import { AchievementItem, TingkatJuara, TINGKAT_JUARA_LEVELS } from './StudentWorkspace';
import { TeamMember, UserProfile } from '../types';
import { useStudents } from '../context/useStudents';

interface SubmitPrestasiPageProps {
  initialAchievement?: AchievementItem | null;
  onBack: () => void;
  onSuccess: (achievement: AchievementItem) => void;
  onNavigateTab?: (tab: NavPageTab) => void;
  embeddedInWorkspace?: boolean;
}

const CATEGORIES_LIST = [
  'Software Developer',
  'Internet of Things',
  'Digital Marketing',
  'Visual Communication Designer',
  'Artificial Intelligence',
  'Cloud Engineer',
  'Cyber Security',
  'System Administrator',
  'Network Infrastructure',
  'Sains & Teknologi',
  'Seni & Olahraga',
  'Lainnya'
];

export const SubmitPrestasiPage: React.FC<SubmitPrestasiPageProps> = ({
  initialAchievement,
  onBack,
  onSuccess,
  onNavigateTab,
  embeddedInWorkspace = false
}) => {
  const { activePersona } = useAuth();

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showSuccessNotice, setShowSuccessNotice] = useState<boolean>(false);

  // 1. Certificate / Achievement Images
  const [images, setImages] = useState<string[]>(() => {
    if (initialAchievement?.certImageUrl) {
      return [initialAchievement.certImageUrl];
    }
    return ['https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=800&auto=format&fit=crop&q=80'];
  });

  // 2. Title & Basic Meta
  const [title, setTitle] = useState(initialAchievement?.title || '');
  const [level, setLevel] = useState<TingkatJuara>((initialAchievement?.level as TingkatJuara) || 'Nasional');
  const [category, setCategory] = useState(initialAchievement?.category || 'Software Developer');

  // 3. Organizer & Mentor
  const [organizer, setOrganizer] = useState(initialAchievement?.organizer || '');
  const [mentor, setMentor] = useState(initialAchievement?.mentor || 'Bambang Sutrisno, S.T., M.Kom');
  const [date, setDate] = useState(() => {
    if (initialAchievement?.date) return initialAchievement.date;
    const today = new Date();
    return today.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  });

  // 4. Description
  const [description, setDescription] = useState(initialAchievement?.description || '');

  // 5. Hashtags
  const [hashtagInput, setHashtagInput] = useState('');
  const [hashtags, setHashtags] = useState<string[]>(() => {
    if (initialAchievement?.tags && initialAchievement.tags.length > 0) {
      return initialAchievement.tags.map(t => t.startsWith('#') ? t : '#' + t);
    }
    return ['#LKS2026', '#SMKTelkomSidoarjo', '#JuaraPrestasi'];
  });

  // 6. Anggota Siswa Penerima Prestasi
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() => {
    if (initialAchievement?.teamMembers && initialAchievement.teamMembers.length > 0) {
      return initialAchievement.teamMembers;
    }
    return [
      {
        id: initialAchievement?.authorId || activePersona.uid, // keyed by account uid
        name: initialAchievement?.authorName || activePersona.displayName,
        studentId: activePersona.studentId || '541221045',
        role: activePersona.major || 'SIJA',
        contribution: activePersona.batch || activePersona.classGrade || 'Angkatan 6',
        avatarUrl: activePersona.avatarUrl
      }
    ];
  });

  // Student Account Search state
  const [studentSearchQuery, setStudentSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<UserProfile | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Available registered students
  const registeredStudents = useStudents();

  const filteredStudentResults = registeredStudents.filter(s => {
    if (!studentSearchQuery.trim()) return true;
    const q = studentSearchQuery.toLowerCase();
    return (
      s.displayName.toLowerCase().includes(q) ||
      (s.studentId && s.studentId.toLowerCase().includes(q)) ||
      (s.email && s.email.toLowerCase().includes(q)) ||
      (s.major && s.major.toLowerCase().includes(q)) ||
      (s.specialization && s.specialization.toLowerCase().includes(q))
    );
  });

  const handleSelectStudentAccount = (student: UserProfile) => {
    setSelectedStudent(student);
    setIsSearchOpen(false);
  };

  const handleAddSelectedStudent = () => {
    if (!selectedStudent) return;
    if (teamMembers.some(m => m.studentId === selectedStudent.studentId || m.name === selectedStudent.displayName)) {
      alert(`${selectedStudent.displayName} sudah terdaftar dalam anggota prestasi ini.`);
      return;
    }

    const memberMajor = selectedStudent.major || 'SIJA';
    const memberBatch = selectedStudent.batch || selectedStudent.classGrade || 'Angkatan 6';

    const newMember: TeamMember = {
      id: selectedStudent.uid,
      name: selectedStudent.displayName,
      studentId: selectedStudent.studentId || '541221' + Math.floor(100 + Math.random() * 899),
      role: memberMajor,
      contribution: memberBatch,
      avatarUrl: selectedStudent.avatarUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80`
    };

    setTeamMembers([...teamMembers, newMember]);
    setSelectedStudent(null);
    setStudentSearchQuery('');
  };

  const handleRemoveTeamMember = (id: string) => {
    if (teamMembers.length <= 1) {
      alert('Minimal 1 anggota siswa peraih prestasi.');
      return;
    }
    setTeamMembers(teamMembers.filter(m => m.id !== id));
  };

  // Image Upload Handlers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = 5 - images.length;
    if (remainingSlots <= 0) {
      alert('Maksimal unggah 5 foto dokumentasi sertifikat/prestasi.');
      return;
    }

    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    filesToProcess.forEach(file => {
      if (!file.type.startsWith('image/')) {
        alert('File harus berupa gambar (JPG, PNG, GIF, WebP, dll).');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImages(prev => {
            if (prev.length >= 5) return prev;
            return [...prev, event.target!.result as string];
          });
        }
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const handleRemoveImage = (index: number) => {
    if (images.length <= 1) {
      alert('Minimal sediakan 1 foto dokumentasi / sertifikat.');
      return;
    }
    setImages(images.filter((_, i) => i !== index));
  };

  // Hashtag Handlers
  const handleAddHashtag = () => {
    let clean = hashtagInput.trim();
    if (!clean) return;
    if (!clean.startsWith('#')) {
      clean = '#' + clean;
    }
    if (!hashtags.includes(clean)) {
      setHashtags([...hashtags, clean]);
      setHashtagInput('');
    }
  };

  const handleRemoveHashtag = (tagToRemove: string) => {
    setHashtags(hashtags.filter(h => h !== tagToRemove));
  };

  // Form Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Judul prestasi wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    try {
      const yearMatch = date.match(/\d{4}/)?.[0] || '2024';
      const mainImage = images[0] || 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=800';

      const finalAchievement: AchievementItem = {
        id: initialAchievement?.id || 'ach_' + Date.now(),
        title: title.trim(),
        category,
        date: date.trim(),
        year: yearMatch,
        description: description.trim(),
        organizer: organizer.trim() || 'Penyelenggara Resmi',
        level,
        badge: level.toUpperCase(),
        tags: hashtags,
        mentor: mentor.trim() || 'Guru Pembimbing',
        verifiedBy: mentor.trim() || 'Guru Pembimbing DTP',
        status: initialAchievement?.status || 'in_review',
        certImageUrl: mainImage,
        certUrl: mainImage,
        authorId: activePersona.uid,
        authorName: activePersona.displayName,
        teamMembers: teamMembers
      };

      setShowSuccessNotice(true);
      setTimeout(() => {
        onSuccess(finalAchievement);
      }, 1000);
    } catch (err) {
      console.error('Error saving achievement:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isEditing = !!initialAchievement;

  return (
    <div className={embeddedInWorkspace ? "w-full font-sans selection:bg-[#E52535] selection:text-white animate-in fade-in duration-200" : "min-h-screen bg-[#F8F9FA] pt-24 pb-16 px-4 sm:px-6 lg:px-8 font-sans selection:bg-[#E52535] selection:text-white"}>
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Top Breadcrumb Section strictly showing: Prestasi > Ajukan Prestasi */}
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500">
          <button 
            type="button"
            onClick={onBack} 
            className="hover:text-[#E52535] transition-colors cursor-pointer"
          >
            Prestasi
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
          <span className="text-[#E52535] font-bold">
            {isEditing ? 'Sunting Prestasi' : 'Ajukan Prestasi'}
          </span>
        </div>

        {/* Header Title Section */}
        <div className="pb-4 border-b border-zinc-200/80">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
              {isEditing ? 'Sunting Data Prestasi' : 'Ajukan Prestasi Baru'}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1 max-w-2xl">
              Isi data lengkap pencapaian kejuaraan, sertifikasi industri, atau sertifikat perlombaan Anda.
            </p>
          </div>
        </div>

        {/* Success Alert Banner */}
        {showSuccessNotice && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs sm:text-sm font-bold text-emerald-800 flex items-center gap-3 animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Data prestasi berhasil disimpan dan dikirim untuk verifikasi Guru Pembimbing!</span>
          </div>
        )}

        {/* Single Consolidated Form Container */}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* 1. UPLOAD FOTO SERTIFIKAT / DOKUMENTASI */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-800 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#E52535]" />
                <span>Foto Sertifikat / Dokumentasi Prestasi *</span>
                <span className="text-[11px] font-normal text-zinc-400">(Maksimal 5 Foto)</span>
              </label>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                {images.length}/5 Foto
              </span>
            </div>

            {/* Photo Previews Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {images.map((url, idx) => (
                <div key={idx} className="relative group rounded-xl overflow-hidden border border-zinc-200 aspect-video sm:aspect-square bg-zinc-100 shadow-2xs">
                  <img src={url} alt={`Dokumentasi ${idx + 1}`} className="w-full h-full object-cover" />
                  {idx === 0 && (
                    <span className="absolute top-1.5 left-1.5 bg-[#E52535] text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow">
                      Sertifikat Utama
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1.5 right-1.5 bg-black/70 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 cursor-pointer"
                    title="Hapus foto"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {images.length < 5 && (
                <label className="border-2 border-dashed border-zinc-300 hover:border-[#E52535] rounded-xl p-3 flex flex-col items-center justify-center text-center bg-zinc-50 hover:bg-red-50/30 transition-colors aspect-video sm:aspect-square cursor-pointer group">
                  <Upload className="w-5 h-5 text-zinc-400 group-hover:text-[#E52535] mb-1 transition-colors" />
                  <span className="text-[11px] font-bold text-zinc-700 group-hover:text-[#E52535] transition-colors">Tambah Foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* 2. JUDUL PRESTASI */}
          <div>
            <label className="block text-xs font-bold text-zinc-800 mb-1.5">
              Judul Prestasi / Kejuaraan / Sertifikasi *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Juara 1 LKS Nasional Bidang Web Technologies 2026"
              className="w-full text-xs sm:text-sm px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] focus:ring-1 focus:ring-[#E52535] bg-zinc-50/50 font-medium text-zinc-900 placeholder:text-zinc-400"
            />
          </div>

          {/* 3. TINGKAT KEJUARAAN & KATEGORI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-[#E52535]" />
                <span>Tingkat Kejuaraan / Sertifikasi *</span>
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as TingkatJuara)}
                className="w-full text-xs sm:text-sm px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] focus:ring-1 focus:ring-[#E52535] bg-zinc-50/50 font-medium text-zinc-900 cursor-pointer"
              >
                {TINGKAT_JUARA_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    Tingkat {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#E52535]" />
                <span>Kategori Bidang *</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-xs sm:text-sm px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] focus:ring-1 focus:ring-[#E52535] bg-zinc-50/50 font-medium text-zinc-900 cursor-pointer"
              >
                {CATEGORIES_LIST.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4. PENYELENGGARA & GURU PEMBIMBING */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-zinc-600" />
                <span>Penyelenggara / Lembaga</span>
              </label>
              <input
                type="text"
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                placeholder="misal: Kemendikbudristek / Google Cloud"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50/50 text-zinc-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1.5">
                Guru Pembimbing / Pendamping
              </label>
              <input
                type="text"
                value={mentor}
                onChange={(e) => setMentor(e.target.value)}
                placeholder="misal: Bambang Sutrisno, S.T., M.Kom"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50/50 text-zinc-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-zinc-600" />
                <span>Tanggal / Tahun Perolehan</span>
              </label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="misal: 15 September 2026"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50/50 text-zinc-900"
              />
            </div>
          </div>

          {/* 5. DESKRIPSI PRESTASI */}
          <div>
            <label className="block text-xs font-bold text-zinc-800 mb-1.5">
              Deskripsi Ringkas Pencapaian
            </label>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Uraikan detail pencapaian, jumlah peserta, tantangan, serta manfaat sertifikasi/kejuaraan ini..."
              className="w-full text-xs sm:text-sm p-4 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] focus:ring-1 focus:ring-[#E52535] bg-zinc-50/50 font-medium text-zinc-900 leading-relaxed"
            />
          </div>

          {/* 6. TAGAR / KATA KUNCI */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-zinc-800">
              Tagar / Kata Kunci
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={hashtagInput}
                onChange={(e) => setHashtagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddHashtag();
                  }
                }}
                placeholder="Ketik tagar (e.g. #LKS2026, #JuaraEmas) lalu tekan Enter"
                className="flex-1 text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] bg-zinc-50/50 text-zinc-900"
              />
              <button
                type="button"
                onClick={handleAddHashtag}
                className="px-4 py-2.5 bg-zinc-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0"
              >
                + Tagar
              </button>
            </div>

            <div className="flex flex-wrap gap-2 p-3 bg-zinc-50 rounded-xl border border-zinc-200 min-h-[46px]">
              {hashtags.map(tag => (
                <span
                  key={tag}
                  className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white text-[#E52535] border border-red-200 flex items-center gap-1.5 shadow-2xs"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveHashtag(tag)}
                    className="text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* 7. ANGGOTA SISWA PENERIMA PRESTASI */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-zinc-800">
                Anggota Siswa Penerima Prestasi
              </label>
              <span className="text-[11px] font-semibold text-zinc-500">
                {teamMembers.length} Anggota Siswa
              </span>
            </div>

            {/* List Current Team Members */}
            <div className="space-y-2">
              {teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-zinc-200 overflow-hidden shrink-0 border border-zinc-300">
                      <img src={member.avatarUrl} alt={member.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-zinc-900 text-xs sm:text-sm">{member.name}</span>
                        <span className="font-mono text-[10px] bg-zinc-200/80 px-2 py-0.5 rounded text-zinc-700 font-bold">
                          NISN: {member.studentId}
                        </span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-red-50 text-[#E52535] border border-red-200">
                          {member.role} ({member.contribution})
                        </span>
                      </div>
                    </div>
                  </div>

                  {teamMembers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTeamMember(member.id)}
                      className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer self-end sm:self-center"
                      title="Hapus Anggota"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Direct Student Account Search Input */}
            {!selectedStudent ? (
              /* Search Field & Live Dropdown */
              <div className="relative space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={studentSearchQuery}
                    onFocus={() => setIsSearchOpen(true)}
                    onChange={(e) => {
                      setStudentSearchQuery(e.target.value);
                      setIsSearchOpen(true);
                    }}
                    placeholder="Cari & tambah anggota siswa (e.g. Rizky, Anisa, 541221...)"
                    className="w-full text-xs sm:text-sm pl-9 pr-4 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#E52535] bg-zinc-50/50 text-zinc-900 font-medium"
                  />
                </div>

                {/* Search Results Menu */}
                {isSearchOpen && (
                  <div className="border border-zinc-200 rounded-xl bg-white shadow-lg overflow-hidden max-h-56 overflow-y-auto space-y-0.5 p-1 z-20">
                    {filteredStudentResults.length > 0 ? (
                      filteredStudentResults.map((student) => {
                        const isAlreadyInTeam = teamMembers.some(
                          m => m.studentId === student.studentId || m.name === student.displayName
                        );
                        return (
                          <button
                            key={student.uid}
                            type="button"
                            disabled={isAlreadyInTeam}
                            onClick={() => handleSelectStudentAccount(student)}
                            className="w-full p-2.5 rounded-lg text-left hover:bg-zinc-50 flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:opacity-50 disabled:bg-zinc-50/50 disabled:cursor-not-allowed"
                          >
                            <div className="flex items-center gap-2.5">
                              <img
                                src={student.avatarUrl}
                                alt={student.displayName}
                                className="w-8 h-8 rounded-full object-cover border border-zinc-200"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-extrabold text-zinc-900">{student.displayName}</span>
                                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-100 text-zinc-600 font-bold">
                                    NISN: {student.studentId}
                                  </span>
                                </div>
                                <div className="text-[10px] text-zinc-500 font-medium flex items-center gap-2 mt-0.5">
                                  <span>Jurusan: {student.major || 'SIJA'}</span>
                                  <span>•</span>
                                  <span>{student.batch || student.classGrade || 'Angkatan 6'}</span>
                                </div>
                              </div>
                            </div>

                            {isAlreadyInTeam ? (
                              <span className="text-[10px] font-bold text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded">
                                Sudah di Tim
                              </span>
                            ) : (
                              <span className="text-[10px] font-extrabold text-[#E52535] bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg transition-colors">
                                Pilih Siswa
                              </span>
                            )}
                          </button>
                        );
                      })
                    ) : (
                      <div className="p-3 text-center text-xs text-zinc-400 font-medium">
                        Tidak ditemukan akun siswa terdaftar dengan kata kunci tersebut.
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* Selected Student Profile Card */
              <div className="p-3.5 bg-red-50/40 border border-red-200/80 rounded-xl space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={selectedStudent.avatarUrl}
                      alt={selectedStudent.displayName}
                      className="w-10 h-10 rounded-full object-cover border border-red-200 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs sm:text-sm font-extrabold text-zinc-900">{selectedStudent.displayName}</span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded flex items-center gap-1">
                          <UserCheck className="w-3 h-3 text-emerald-600" />
                          <span>Terdaftar</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap mt-1">
                        <span className="text-[10px] font-mono font-bold bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded">
                          NISN: {selectedStudent.studentId}
                        </span>
                        <span className="text-[10px] font-bold text-[#E52535] bg-red-100 px-2 py-0.5 rounded">
                          Jurusan: {selectedStudent.major || 'SIJA'}
                        </span>
                        <span className="text-[10px] font-bold text-zinc-700 bg-zinc-200/80 px-2 py-0.5 rounded">
                          {selectedStudent.batch || selectedStudent.classGrade || 'Angkatan 6'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStudent(null);
                      setIsSearchOpen(true);
                    }}
                    className="text-xs text-zinc-500 hover:text-zinc-800 font-bold underline cursor-pointer shrink-0"
                  >
                    Batal / Cari Lain
                  </button>
                </div>

                <div className="pt-2 border-t border-red-200/60 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-zinc-600">
                    Siswa ini akan ditambahkan sebagai penerima prestasi ini.
                  </span>
                  <button
                    type="button"
                    onClick={handleAddSelectedStudent}
                    className="px-4 py-2 text-xs font-extrabold text-white bg-[#E52535] hover:bg-[#cf1d2d] rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambahkan ke Prestasi</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Form Action Controls Row */}
          <div className="pt-6 border-t border-zinc-200/80 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-zinc-200 bg-white hover:bg-zinc-50 text-xs sm:text-sm font-bold text-zinc-700 transition-all cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Batal</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs sm:text-sm font-extrabold shadow-md transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isSubmitting ? 'Menyimpan...' : (isEditing ? 'Simpan Perubahan' : 'Simpan & Ajukan Prestasi')}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
