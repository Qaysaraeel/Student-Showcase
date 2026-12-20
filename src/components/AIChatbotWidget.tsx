import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  UserCheck, 
  FolderKanban, 
  Trophy, 
  RotateCcw,
  MessageSquare,
  ChevronRight,
  Compass,
  Zap,
  ArrowUp,
  Maximize2,
  Minimize2,
  Heart,
  Award
} from 'lucide-react';
import { Project, UserProfile } from '../types';
import { PrestasiItem } from './StudentPrestasiSection';
import { NavPageTab } from './Navbar';

interface RecommendationItem {
  type: 'student' | 'project' | 'achievement' | 'tab' | string;
  id?: string;
  target?: NavPageTab;
  title: string;
  subtitle?: string;
  badge?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendations?: RecommendationItem[];
  timestamp: string;
}

interface AIChatbotWidgetProps {
  onSelectStudent: (student: UserProfile) => void;
  onSelectProject: (project: Project) => void;
  onSelectPrestasi: (prestasi: PrestasiItem) => void;
  onNavigateTab: (tab: NavPageTab) => void;
  allStudents: UserProfile[];
  allProjects: Project[];
  allPrestasi: PrestasiItem[];
  /** What the visitor is looking at, so Sira can tailor answers and suggestions. */
  page?: { tab: string; label?: string; id?: string; kind?: 'student' | 'project' | 'prestasi' | 'dtp' };
}

// Sira's face: a 16x16 pixel orb (eyes drawn separately so they can track and blink).
const ORB = [
  '....KKKKKKKK....', '..KKrrrrrrrrKK..', '.KrrhhrrrrrrrRK.', '.KrhhrrrrrrrrRK.',
  'KrrhrrrrrrrrrrRK', 'KrrrrrrrrrrrrrRK', 'KrrrrrrrrrrrrrRK', 'KrrrrrrrrrrrrrRK',
  'KrrrrrrrrrrrrrRK', 'KrrrrrrrrrrrrRRK', 'KRrrrrrrrrrrrRRK', '.KRrrrrrrrrrRRK.',
  '.KRRrrrrrrRRRRK.', '..KKRRRRRRRRKK..', '....KKKKKKKK....'
];
const ORB_COLORS: Record<string, string | undefined> = { K: '#1b1d24', R: '#a8141f', r: '#e52535', h: '#ff8a8f' };

interface AIInteractiveOrbProps {
  eyeOffset: { x: number; y: number };
  size?: 'sm' | 'md' | 'lg' | 'hero';
  isBlinking?: boolean;
}

const AIInteractiveOrb: React.FC<AIInteractiveOrbProps> = ({
  eyeOffset,
  size = 'lg',
  isBlinking = false
}) => {
  const px = { sm: 28, md: 36, lg: 56, hero: 128 }[size];
  // Eyes shift by whole pixels toward the cursor; a blink squashes them to one row.
  const dx = Math.round(eyeOffset.x / 4), dy = Math.round(eyeOffset.y / 4);
  return (
    <svg viewBox="0 0 16 16" width={px} height={px} shapeRendering="crispEdges" aria-hidden className="shrink-0 select-none" style={{ imageRendering: 'pixelated' }}>
      {ORB.map((row, y) => [...row].map((ch, x) => ORB_COLORS[ch] && <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={ORB_COLORS[ch]} />))}
      {[5, 9].map((ex) => (
        <rect key={ex} x={ex + dx} y={(isBlinking ? 7 : 5) + dy} width={2} height={isBlinking ? 1 : 3} fill="#fff" />
      ))}
    </svg>
  );
};

export const AIChatbotWidget: React.FC<AIChatbotWidgetProps> = ({
  onSelectStudent,
  onSelectProject,
  onSelectPrestasi,
  onNavigateTab,
  allStudents,
  allProjects,
  allPrestasi,
  page = { tab: 'beranda' }
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!buttonRef.current) return;
      const rect = buttonRef.current.getBoundingClientRect();
      const buttonCenterX = rect.left + rect.width / 2;
      const buttonCenterY = rect.top + rect.height / 2;
      
      const deltaX = e.clientX - buttonCenterX;
      const deltaY = e.clientY - buttonCenterY;
      const distance = Math.hypot(deltaX, deltaY);
      
      const maxOffset = 4.5;
      if (distance === 0) {
        setEyeOffset({ x: 0, y: 0 });
      } else {
        const clampedDistance = Math.min(distance / 50, 1);
        setEyeOffset({
          x: (deltaX / distance) * maxOffset * clampedDistance,
          y: (deltaY / distance) * maxOffset * clampedDistance,
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 140);
    }, 3800);
    return () => clearInterval(interval);
  }, []);

  const cleanAIText = (text: string) => {
    if (!text) return '';
    return text
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/🤖/g, '')
      .replace(/💥/g, '')
      .replace(/🚀/g, '')
      .replace(/⭐/g, '')
      .trim();
  };

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Suggestions follow the page; the general ones serve HRD first, then the public.
  const first = page.label?.split(' ')[0];
  const quickPrompts = [
    ...(page.kind === 'student' && page.label ? [`Ringkas profil ${first} untuk HRD`, `Apa keunggulan ${first} dibanding siswa lain di bidangnya?`] : []),
    ...(page.kind === 'project' && page.label ? [`Jelaskan karya "${page.label}" secara singkat`, 'Siapa saja pembuat karya ini?'] : []),
    ...(page.kind === 'dtp' && page.label ? [`Siapa siswa ${page.label} terbaik?`, `Karya ${page.label} dengan nilai tertinggi`] : []),
    ...(page.tab === 'prestasi' ? ['Prestasi tingkat internasional apa saja?'] : []),
    'Carikan 3 kandidat Software Developer terbaik',
    'Siswa yang punya prestasi nasional',
    'Karya dengan nilai guru tertinggi',
    'Apa itu Digital Talent Program?'
  ].slice(0, 5);

  const handleSendMessage = async (textToSend?: string) => {
    const queryText = (textToSend || inputMessage).trim();
    if (!queryText || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setIsLoading(true);

    try {
      // Public, approved data only (same as the pages show). No email, NIS, teacher notes or mentors.
      const approved = allProjects.filter((p) => p.status === 'approved');
      const siteContext = {
        page,
        students: allStudents.map((s) => {
          const mine = approved.filter((p) => p.authorId === s.uid || p.teamMembers?.some((m) => m.id === s.uid));
          const scores = mine.map((p) => p.assessment?.finalScore).filter((n): n is number => n != null);
          return {
            id: s.uid,
            name: s.displayName,
            dtp: s.specialization,
            major: s.major,
            batch: s.batch,
            skills: s.skills || [],
            karya: mine.length,
            avg: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null
          };
        }),
        projects: approved.map((p) => ({
          id: p.id,
          title: p.title,
          dtp: p.category,
          authorId: p.authorId,
          author: p.authorName,
          tech: p.techStack || [],
          score: p.assessment?.finalScore ?? null
        })),
        prestasi: allPrestasi
          .filter((a) => !a.status || a.status === 'approved')
          .map((a) => ({ id: a.id, title: a.title, level: a.level, badge: a.badge, authorId: a.authorId, author: a.authorName }))
      };

      const chatHistory = messages
        .filter((m) => m.id !== 'welcome_1')
        .slice(-6)
        .map((m) => ({
          role: m.role,
          content: m.text
        }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: queryText,
          history: chatHistory,
          siteContext
        })
      });

      if (!res.ok) {
        if (res.status !== 429) throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: `assistant_${Date.now()}`,
        role: 'assistant',
        text: data.text || 'Berikut yang relevan:',
        recommendations: data.recommendations || [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      const fallbackMsg: ChatMessage = {
        id: `assistant_${Date.now()}`,
        role: 'assistant',
        text: 'Maaf, Sira sedang tidak bisa terhubung. Kamu tetap bisa menjelajah langsung:',
        recommendations: [
          { type: 'tab', target: 'students', title: 'Direktori siswa', subtitle: 'Cari talenta per DTP dan angkatan' },
          { type: 'tab', target: 'projects', title: 'Karya siswa', subtitle: 'Karya yang sudah dinilai guru' }
        ],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Exact id only: the server already dropped anything that isn't real, so a miss means do nothing.
  const handleRecommendationClick = (item: RecommendationItem) => {
    if (item.type === 'student') {
      const found = allStudents.find((s) => s.uid === item.id);
      if (found) onSelectStudent(found);
    } else if (item.type === 'project') {
      const found = allProjects.find((p) => p.id === item.id);
      if (found) onSelectProject(found);
    } else if (item.type === 'achievement' || item.type === 'prestasi') {
      const found = allPrestasi.find((a) => a.id === item.id);
      if (found) onSelectPrestasi(found);
    } else if (item.type === 'tab' && item.target) {
      onNavigateTab(item.target);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <div className="fixed bottom-24 lg:bottom-6 right-6 z-50 flex items-center gap-3">
        <button
          ref={buttonRef}
          onClick={() => setIsOpen(!isOpen)}
          className="hero-bob relative transition-transform duration-150 hover:-translate-y-1 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand cursor-pointer flex items-center justify-center group"
          aria-label={isOpen ? "Tutup Sira" : "Buka asisten Sira"}
        >
          {isOpen ? (
            <div className="w-12 h-12 rounded-full bg-zinc-900 text-white flex items-center justify-center shadow-lg">
              <X className="w-6 h-6" />
            </div>
          ) : (
            <AIInteractiveOrb eyeOffset={eyeOffset} size="lg" isBlinking={isBlinking} />
          )}
        </button>
      </div>

      {/* Backdrop overlay when enlarged */}
      {isOpen && isExpanded && (
        <div 
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-40 transition-opacity animate-in fade-in duration-200"
          onClick={() => setIsExpanded(false)}
        />
      )}

      {/* Chat Window Modal / Panel (Flat, Clean, Shadowless, Headerless) */}
      {isOpen && (
        <div 
          className={`dtp-menu fixed z-50 bg-white border border-zinc-200 rounded-2xl shadow-[0_24px_60px_-20px_rgba(16,24,40,0.35)] flex flex-col overflow-hidden ${
            isExpanded
              ? 'inset-3 sm:inset-6 md:inset-x-12 lg:inset-x-1/5 md:inset-y-6 max-w-5xl mx-auto'
              : 'bottom-22 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-[410px] max-h-[630px] h-[80vh]'
          }`}
        >
          {/* Header */}
          <div className="shrink-0 flex items-center gap-2.5 px-4 py-3 border-b border-zinc-100">
            <AIInteractiveOrb eyeOffset={eyeOffset} size="md" isBlinking={isBlinking} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold leading-tight text-zinc-900">Sira</p>
              <p className="text-xs text-zinc-500 inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-[#22c55e] hero-blink" aria-hidden /> Asisten Showcase Skomda
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-9 h-9 rounded-lg grid place-items-center text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
              aria-label={isExpanded ? 'Kecilkan chat' : 'Perbesar chat'}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 no-scrollbar relative flex flex-col">
            {/* Center Hero Welcome (Vertically centered) */}
            {messages.length === 0 && (
              <div className="my-auto py-2 text-center flex flex-col items-center justify-center animate-in fade-in duration-300 w-full">
                <div className="mb-4 my-2 flex items-center justify-center">
                  <AIInteractiveOrb eyeOffset={eyeOffset} size="hero" isBlinking={isBlinking} />
                </div>
                
                <h4 className="font-bold text-lg text-zinc-900 tracking-tight mt-1">Halo, aku Sira</h4>
                <p className="mt-1 text-xs text-zinc-500">Aku bantu cari talenta siswa, karya, dan prestasi SMK Telkom Sidoarjo. Semua jawabanku dari data yang sudah diverifikasi guru.</p>

                {/* Flat Quick Prompts List */}
                <div className="grid grid-cols-1 gap-1.5 mt-5 w-full text-left">
                  {quickPrompts.slice(0, 5).map((promptText, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(promptText)}
                      disabled={isLoading}
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 text-xs font-medium text-zinc-700 hover:text-zinc-900 flex items-center justify-between group cursor-pointer transition-colors"
                    >
                      <span><span className="font-mono text-brand mr-1.5">&gt;</span>{promptText}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 transition-colors" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat Timeline */}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] px-3.5 py-2.5 text-[13px] rounded-2xl ${
                    msg.role === 'user' ? 'bg-zinc-900 text-white rounded-br-md' : 'bg-zinc-50 border border-zinc-100 text-zinc-800 rounded-bl-md'
                  }`}
                >
                  <p className="whitespace-pre-line leading-relaxed">{cleanAIText(msg.text)}</p>

                  <span
                    className="block text-[11px] mt-1 text-right text-zinc-400"
                  >
                    {msg.timestamp}
                  </span>
                </div>

                {/* Interactive Navigation Recommendation Action Buttons */}
                {msg.role === 'assistant' && msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="mt-2.5 w-full max-w-[92%] flex flex-col gap-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
                    <span className="font-mono text-[11px] text-zinc-400 px-1 inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-brand" aria-hidden /> Buka langsung
                    </span>
                    <div className="grid grid-cols-1 gap-1.5">
                      {msg.recommendations.map((rec, rIdx) => {
                        const isStudent = rec.type === 'student';
                        const isProject = rec.type === 'project';
                        const isAchievement = rec.type === 'achievement' || rec.type === 'prestasi';
                        
                        return (
                          <button
                            key={rIdx}
                            onClick={() => handleRecommendationClick(rec)}
                            className="p-2.5 rounded-xl bg-white border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 text-left cursor-pointer flex items-center justify-between group transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0 pr-2">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                isStudent ? 'bg-blue-100 text-blue-700' :
                                isProject ? 'bg-amber-100 text-amber-700' :
                                isAchievement ? 'bg-red-100 text-red-700' : 'bg-zinc-100 text-zinc-700'
                              }`}>
                                {isStudent && <UserCheck className="w-3.5 h-3.5" />}
                                {isProject && <FolderKanban className="w-3.5 h-3.5" />}
                                {isAchievement && <Trophy className="w-3.5 h-3.5" />}
                                {!isStudent && !isProject && !isAchievement && <Compass className="w-3.5 h-3.5" />}
                              </div>

                              <div className="min-w-0 flex-1">
                                <h5 className="font-bold text-xs text-slate-800 truncate">
                                  {rec.title}
                                </h5>
                                {rec.subtitle && (
                                  <p className="text-xs text-slate-500 truncate">
                                    {rec.subtitle}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              {rec.badge && (
                                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-zinc-100 text-zinc-600">
                                  {rec.badge}
                                </span>
                              )}
                              <ChevronRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-700 transition-colors" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2.5 text-zinc-500 text-xs px-3 py-2 rounded-2xl rounded-bl-md bg-zinc-50 border border-zinc-100 w-fit">
                <AIInteractiveOrb eyeOffset={{ x: 0, y: 0 }} size="sm" isBlinking={isBlinking} />
                <span className="flex gap-1" aria-hidden>
                  {[0, 0.2, 0.4].map((d) => <span key={d} className="w-1.5 h-1.5 bg-brand hero-blink" style={{ animationDelay: `${d}s` }} />)}
                </span>
                <span>Sira sedang menyiapkan jawaban…</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Pill Input Bar with Circular Action Button */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-zinc-100 shrink-0"
          >
            <div className="bg-zinc-50 border border-zinc-200 rounded-xl focus-within:border-zinc-400 focus-within:bg-white pl-3.5 pr-1.5 py-1.5 flex items-center gap-2 transition-colors">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Tanya Sira…"
                aria-label="Pesan untuk Sira"
                className="flex-1 bg-transparent border-none text-[13px] text-zinc-800 placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isLoading}
                className="w-8 h-8 rounded-lg bg-brand hover:bg-zinc-900 disabled:bg-zinc-200 disabled:text-zinc-400 text-white flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Kirim pesan"
              >
                <ArrowUp className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
