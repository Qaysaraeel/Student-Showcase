import React, { useState } from 'react';
import { 
  X, 
  Trophy, 
  Award, 
  Medal, 
  Calendar, 
  User, 
  GraduationCap, 
  Building2, 
  Sparkles, 
  CheckCircle2, 
  Image as ImageIcon,
  Tag,
  FileCheck,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { PrestasiItem } from './StudentPrestasiSection';
import { UserProfile } from '../types';

interface SubmitPrestasiModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newPrestasi: PrestasiItem) => void;
  currentUser?: UserProfile | null;
  defaultAuthorId?: string;
  defaultAuthorName?: string;
  defaultAuthorClass?: string;
}

const PRESET_IMAGES = [
  {
    label: 'Medali Emas & Podium Juara',
    url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80'
  },
  {
    label: 'Trophy & Sertifikat Penghargaan',
    url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop&q=80'
  },
  {
    label: 'Kompetisi Robotik & Sains',
    url: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80'
  },
  {
    label: 'Cyber Security & Hackathon',
    url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80'
  },
  {
    label: 'IoT & Perangkat Cerdas',
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80'
  },
  {
    label: 'Desain Grafis & UI/UX',
    url: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800&auto=format&fit=crop&q=80'
  }
];

export const SubmitPrestasiModal: React.FC<SubmitPrestasiModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  currentUser,
  defaultAuthorId,
  defaultAuthorName,
  defaultAuthorClass
}) => {
  const authorId = defaultAuthorId || currentUser?.uid || 'siswa_bella_dhani';
  const initialName = defaultAuthorName || currentUser?.displayName || 'Bella Dhani';
  const initialClass = defaultAuthorClass || (currentUser ? `${currentUser.batch || 'XII'} ${currentUser.major || 'SIJA'}` : 'XI SIJA 1');

  const [title, setTitle] = useState('');
  const [level, setLevel] = useState<'Kabupaten/Kota' | 'Provinsi' | 'Nasional' | 'Internasional'>('Nasional');
  const [category, setCategory] = useState('Rekayasa Perangkat Lunak');
  const [badge, setBadge] = useState('LKS NASIONAL');
  const [authorName, setAuthorName] = useState(initialName);
  const [authorClass, setAuthorClass] = useState(initialClass);
  const [organizer, setOrganizer] = useState('');
  const [mentor, setMentor] = useState('');
  const [date, setDate] = useState(() => {
    const today = new Date();
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
    return today.toLocaleDateString('id-ID', options);
  });
  const [description, setDescription] = useState('');
  const [highlightsInput, setHighlightsInput] = useState('');
  const [imageUrl, setImageUrl] = useState(PRESET_IMAGES[0].url);
  const [customImage, setCustomImage] = useState('');
  const [tagsInput, setTagsInput] = useState('#JuaraPrestasi #SMKTelkomSidoarjo');
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const tagsArray = badge.trim().startsWith('#')
      ? [badge.trim()]
      : [`#${badge.trim().replace(/\s+/g, '')}`];

    const finalImage = PRESET_IMAGES[Math.floor(Math.random() * PRESET_IMAGES.length)].url;

    const newPrestasi: PrestasiItem = {
      id: `prestasi-${Date.now()}`,
      title: title.trim(),
      level: 'Nasional',
      category: category.trim() || 'Rekayasa Perangkat Lunak',
      badge: badge.trim().toUpperCase(),
      authorName: authorName.trim(),
      authorClass: authorClass.trim(),
      authorId: authorId,
      organizer: organizer.trim() || 'Kemendikbudristek & Balai Talenta',
      mentor: mentor.trim() || 'Bambang Sutrisno, S.T., M.Kom',
      date: date.trim() || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      image: finalImage,
      description: description.trim(),
      fullContent: `${description.trim()} Diselenggarakan oleh ${organizer || 'penyelenggara resmi'} dengan bimbingan ${mentor || 'guru pembimbing'}.`,
      highlights: [
        `Juara Kategori ${category || 'Kompetensi'}`,
        `Penyelenggara: ${organizer || 'Kemendikbudristek & Balai Talenta'}`,
        `Pembimbing: ${mentor || 'Bambang Sutrisno, S.T., M.Kom'}`
      ],
      tags: tagsArray.length > 0 ? tagsArray : ['#PrestasiSiswa', '#SMKTelkomSidoarjo'],
      likesCount: 1,
      galleryImages: [finalImage],
      teamMembers: [
        {
          id: 'tm_' + (authorId || 'owner'),
          name: authorName.trim(),
          studentId: currentUser?.studentId || '541221045',
          role: currentUser?.major || 'SIJA',
          contribution: currentUser?.batch || authorClass.trim() || 'Angkatan 6',
          avatarUrl: currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
        }
      ]
    };

    onSubmit(newPrestasi);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200 font-sans">
      <div 
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-zinc-200/90 my-8 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Banner with Red Accent */}
        <div className="relative bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 text-white px-6 sm:px-8 pt-6 pb-5 overflow-hidden">
          {/* Stepped pixel decor at top */}
          <div className="absolute top-0 inset-x-0 h-1.5 bg-[#E52535]" />
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#E52535]/20 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E52535] text-white flex items-center justify-center shadow-md shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                    Unggah Prestasi Siswa
                  </h2>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-[#E52535] text-white rounded uppercase tracking-wider">
                    Siswa Skada
                  </span>
                </div>
                <p className="text-xs text-zinc-300 mt-0.5">
                  Isi informasi prestasi sesuai dengan tampilan halaman detail prestasi.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              title="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Success Alert */}
        {isSuccess ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-zinc-900 mb-2">
              Prestasi Berhasil Diunggah!
            </h3>
            <p className="text-sm text-zinc-600 max-w-md mx-auto">
              Gelar juara Anda telah berhasil ditautkan ke profil siswa dan kini dapat dilihat oleh publik serta industri.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4 max-h-[80vh] overflow-y-auto">
            
            {/* 1. Nama Juara / Judul Kejuaraan */}
            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1">
                Nama Juara / Judul Kejuaraan <span className="text-[#E52535]">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Juara 1 LKS Nasional Web Technologies 2026"
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-xs sm:text-sm focus:outline-none focus:border-[#E52535] focus:ring-2 focus:ring-red-100 transition-all font-medium bg-zinc-50 focus:bg-white"
              />
            </div>

            {/* 2 & 3. Kategori Lomba & Tanggal */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1">
                  Kategori Lomba <span className="text-[#E52535]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Contoh: Rekayasa Perangkat Lunak, UI/UX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-xs sm:text-sm focus:outline-none focus:border-[#E52535] focus:ring-2 focus:ring-red-100 transition-all font-medium bg-zinc-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1">
                  Tanggal <span className="text-[#E52535]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="Contoh: 15 September 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-xs sm:text-sm focus:outline-none focus:border-[#E52535] focus:ring-2 focus:ring-red-100 transition-all font-medium bg-zinc-50 focus:bg-white"
                />
              </div>
            </div>

            {/* 4 & 5. Penyelenggara & Guru Pembimbing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1">
                  Penyelenggara <span className="text-[#E52535]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={organizer}
                  onChange={(e) => setOrganizer(e.target.value)}
                  placeholder="Contoh: Kemendikbudristek & Balai Talenta"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-xs sm:text-sm focus:outline-none focus:border-[#E52535] focus:ring-2 focus:ring-red-100 transition-all font-medium bg-zinc-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1">
                  Guru Pembimbing <span className="text-[#E52535]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={mentor}
                  onChange={(e) => setMentor(e.target.value)}
                  placeholder="Contoh: Bambang Sutrisno, S.T., M.Kom"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-xs sm:text-sm focus:outline-none focus:border-[#E52535] focus:ring-2 focus:ring-red-100 transition-all font-medium bg-zinc-50 focus:bg-white"
                />
              </div>
            </div>

            {/* 6. Badge Keahlian atau Tagar */}
            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1">
                Badge Keahlian atau Tagar <span className="text-[#E52535]">*</span>
              </label>
              <input
                type="text"
                required
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="Contoh: LKS NASIONAL atau #WebTech #FullStack"
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-xs sm:text-sm focus:outline-none focus:border-[#E52535] focus:ring-2 focus:ring-red-100 transition-all font-medium uppercase bg-zinc-50 focus:bg-white"
              />
            </div>

            {/* 7. Deskripsi Prestasi */}
            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1">
                Deskripsi <span className="text-[#E52535]">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ceritakan tentang kompetisi yang diikuti, inovasi atau karya yang dilombakan, serta capaian perolehan..."
                className="w-full p-3 rounded-xl border border-zinc-200 text-xs sm:text-sm focus:outline-none focus:border-[#E52535] focus:ring-2 focus:ring-red-100 transition-all leading-relaxed bg-zinc-50 focus:bg-white"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-zinc-600 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded-full transition-colors cursor-pointer"
              >
                Batal
              </button>
              
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#E52535] hover:bg-[#cf1d2d] text-white text-xs sm:text-sm font-bold rounded-full transition-all shadow-md shadow-red-500/20 hover:shadow-lg cursor-pointer active:scale-95"
              >
                <Trophy className="w-4 h-4" />
                <span>Simpan &amp; Publikasikan Prestasi</span>
              </button>
            </div>

          </form>
        )}
      </div>
    </div>
  );
};
