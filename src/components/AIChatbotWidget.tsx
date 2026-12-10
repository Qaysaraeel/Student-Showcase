import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  UserCheck, 
  FolderKanban, 
  Trophy, 
  ExternalLink, 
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
}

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
  const sizeClasses = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-14 h-14',
    hero: 'w-32 h-32'
  }[size];

  const eyeGapClasses = {
    sm: 'gap-1',
    md: 'gap-1.5',
    lg: 'gap-2.5',
    hero: 'gap-5'
  }[size];

  const eyePillClasses = {
    sm: 'w-1 h-2',
    md: 'w-1.25 h-2.5',
    lg: 'w-1.75 h-4',
    hero: 'w-3.5 h-8'
  }[size];

  const offsetMultiplier = size === 'hero' ? 2.3 : 1;

  return (
    <div className={`relative ${sizeClasses} rounded-full flex items-center justify-center shrink-0 select-none group`}>
      {/* Outer ambient glowing pulse aura (Red + White shimmer) */}
      <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-red-600/40 via-zinc-400/20 to-white/30 blur-sm animate-pulse opacity-80 group-hover:opacity-100 transition-opacity" />
      
      {/* 3D Orb sphere container with black/gray/red gradient */}
      <div className="relative w-full h-full rounded-full overflow-hidden shadow-[inset_0_-5px_10px_rgba(0,0,0,0.95),_inset_0_2px_4px_rgba(255,255,255,0.7)] flex items-center justify-center bg-gradient-to-b from-zinc-800 via-zinc-950 to-black border border-zinc-700/50">
        
        {/* Radial gradient core overlay (black, dark gray, dark red, white highlights) */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_25%,_rgba(255,255,255,0.3)_0%,_rgba(185,28,28,0.45)_35%,_rgba(24,24,27,0.95)_75%)]" />

        {/* Specular glass reflection on top curved edge */}
        <div className="absolute top-1 left-3 w-1/2 h-1/3 rounded-full bg-gradient-to-b from-white/70 via-white/20 to-transparent blur-[0.3px]" />

        {/* Bottom subtle red glow accent */}
        <div className="absolute bottom-0 inset-x-0 h-2/5 bg-gradient-to-t from-red-600/35 to-transparent blur-xs" />

        {/* Interactive Eyes Container with smooth translate following mouse cursor */}
        <div
          className="relative z-10 flex items-center justify-center transition-transform duration-75 ease-out"
          style={{
            transform: `translate3d(${eyeOffset.x * offsetMultiplier}px, ${eyeOffset.y * offsetMultiplier}px, 0px)`
          }}
        >
          <div className={`flex items-center ${eyeGapClasses} transition-transform duration-100 ${isBlinking ? 'scale-y-10' : 'scale-y-100'}`}>
            {/* Left Eye */}
            <span className={`${eyePillClasses} bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,1),_0_0_2px_rgba(255,255,255,0.9)]`} />
            {/* Right Eye */}
            <span className={`${eyePillClasses} bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,1),_0_0_2px_rgba(255,255,255,0.9)]`} />
          </div>
        </div>

        {/* Subtle iris ring highlight */}
        <div className="absolute inset-0 rounded-full ring-1 ring-white/10" />
      </div>
    </div>
  );
};

export const AIChatbotWidget: React.FC<AIChatbotWidgetProps> = ({
  onSelectStudent,
  onSelectProject,
  onSelectPrestasi,
  onNavigateTab,
  allStudents,
  allProjects,
  allPrestasi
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

  const quickPrompts = [
    'Proyek dengan Like Terbanyak',
    'Siswa Upload Proyek Terbanyak',
    'Proyek Nilai Rubrik Terbaik',
    'Rekomendasi Fullstack Developer SIJA',
    'Prestasi LKS & Cyber Security'
  ];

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
      // Calculate dynamic site statistics from live app state props
      const sortedByLikes = [...allProjects].sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0));
      const topLikedProject = sortedByLikes[0] || null;

      const studentUploadCounts: Record<string, { student: UserProfile; count: number }> = {};
      allStudents.forEach(s => {
        studentUploadCounts[s.uid] = { student: s, count: s.projectsCount || 0 };
      });
      allProjects.forEach(p => {
        if (p.authorId && studentUploadCounts[p.authorId]) {
          studentUploadCounts[p.authorId].count += 1;
        }
      });

      const topAuthorEntry = Object.values(studentUploadCounts).sort((a, b) => b.count - a.count)[0];

      const siteContext = {
        topLikedProject,
        topAuthorStudent: topAuthorEntry ? {
          uid: topAuthorEntry.student.uid,
          displayName: topAuthorEntry.student.displayName,
          projectsCount: topAuthorEntry.count
        } : null,
        totalProjects: allProjects.length,
        totalStudents: allStudents.length,
        totalPrestasi: allPrestasi.length,
        allProjects: allProjects.map(p => ({
          id: p.id,
          title: p.title,
          category: p.category,
          authorName: p.authorName,
          authorId: p.authorId,
          likesCount: p.likesCount || 0,
          score: p.assessment?.finalScore
        })),
        allStudents: allStudents.map(s => ({
          uid: s.uid,
          displayName: s.displayName,
          specialization: s.specialization || s.major,
          projectsCount: s.projectsCount || 0
        })),
        allPrestasi: allPrestasi.map(a => ({
          id: a.id,
          title: a.title,
          authorName: a.authorName,
          level: a.level,
          badge: a.badge
        }))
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
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: `assistant_${Date.now()}`,
        role: 'assistant',
        text: data.text || 'Berikut adalah rekomendasi yang relevan untuk Anda:',
        recommendations: data.recommendations || [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      // Fallback response
      const fallbackMsg: ChatMessage = {
        id: `assistant_${Date.now()}`,
        role: 'assistant',
        text: 'Maaf, terjadi gangguan koneksi AI saat ini. Namun Anda dapat menjelajahi rekomendasi di bawah ini:',
        recommendations: [
          { type: 'student', id: 'siswa_muhammad_rizky', title: 'M. Rizky Syahputra', subtitle: 'Software Developer • SIJA', badge: 'Top Uploader' },
          { type: 'project', id: 'proj_telkom_kantin_smart', title: 'E-Kantin Telkom', subtitle: '94 Likes • Cashless System', badge: 'Top Liked' },
          { type: 'tab', target: 'projects', title: 'Jelajah Semua Proyek', subtitle: 'Halaman Showcase Proyek' }
        ],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecommendationClick = (item: RecommendationItem) => {
    if (item.type === 'student') {
      const found = allStudents.find(
        (s) =>
          s.uid === item.id ||
          s.displayName.toLowerCase().includes((item.id || item.title).toLowerCase()) ||
          item.title.toLowerCase().includes(s.displayName.toLowerCase())
      );
      if (found) {
        onSelectStudent(found);
      } else if (allStudents.length > 0) {
        onSelectStudent(allStudents[0]);
      }
    } else if (item.type === 'project') {
      const found = allProjects.find(
        (p) =>
          p.id === item.id ||
          p.title.toLowerCase().includes((item.title || '').toLowerCase()) ||
          item.title.toLowerCase().includes(p.title.toLowerCase()) ||
          p.slug === item.id
      );
      if (found) {
        onSelectProject(found);
      } else if (allProjects.length > 0) {
        onSelectProject(allProjects[0]);
      }
    } else if (item.type === 'achievement' || item.type === 'prestasi') {
      const found = allPrestasi.find(
        (a) =>
          a.id === item.id ||
          a.title.toLowerCase().includes((item.title || '').toLowerCase()) ||
          item.title.toLowerCase().includes(a.title.toLowerCase())
      );
      if (found) {
        onSelectPrestasi(found);
      } else if (allPrestasi.length > 0) {
        onSelectPrestasi(allPrestasi[0]);
      }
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
          className="relative transition-transform duration-300 transform hover:scale-110 active:scale-95 focus:outline-none cursor-pointer flex items-center justify-center group"
          aria-label="Toggle AI Chatbot"
        >
          {isOpen ? (
            <div className="w-14 h-14 rounded-full bg-zinc-950 text-white border border-zinc-800/80 flex items-center justify-center transition-all duration-300 shadow-xl">
              <X className="w-6 h-6 text-zinc-300 group-hover:text-white transition-colors" />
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
          className={`fixed z-50 bg-white border border-slate-200 flex flex-col overflow-hidden transition-all duration-300 ease-out ${
            isExpanded 
              ? 'inset-3 sm:inset-6 md:inset-x-12 lg:inset-x-1/5 md:inset-y-6 max-w-5xl mx-auto rounded-panel shadow-2xl animate-in fade-in zoom-in-95' 
              : 'bottom-22 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-[410px] max-h-[630px] h-[80vh] rounded-panel animate-in fade-in slide-in-from-bottom-5 shadow-xl'
          }`}
        >
          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-white no-scrollbar relative flex flex-col">
            {/* Top Action Buttons (Enlarge / Shrink Popup) */}
            <div className="absolute right-3 top-3 z-10 flex items-center gap-1">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-full transition cursor-pointer"
                title={isExpanded ? 'Kecilkan Chat' : 'Perbesar Chat'}
              >
                {isExpanded ? (
                  <Minimize2 className="w-4 h-4 text-slate-600" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {/* Center Hero Welcome (Vertically centered) */}
            {messages.length === 0 && (
              <div className="my-auto py-2 text-center flex flex-col items-center justify-center animate-in fade-in duration-300 w-full">
                <div className="mb-4 my-2 flex items-center justify-center">
                  <AIInteractiveOrb eyeOffset={eyeOffset} size="hero" isBlinking={isBlinking} />
                </div>
                
                <h4 className="font-bold text-lg text-slate-900 tracking-tight mt-1">
                  Tanyakan apapun pada Asisten AI
                </h4>

                {/* Flat Quick Prompts List */}
                <div className="grid grid-cols-1 gap-1.5 mt-5 w-full text-left">
                  {quickPrompts.slice(0, 5).map((promptText, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(promptText)}
                      disabled={isLoading}
                      className="px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 rounded-card text-xs font-medium text-slate-700 hover:text-slate-900 transition flex items-center justify-between group active:scale-98 cursor-pointer"
                    >
                      <span>{promptText}</span>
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
                  className={`max-w-[88%] rounded-panel p-3.5 text-xs ${
                    msg.role === 'user'
                      ? 'bg-slate-900 text-white rounded-br-xs font-medium'
                      : 'bg-slate-100/90 text-slate-800 rounded-bl-xs'
                  }`}
                >
                  <p className="whitespace-pre-line leading-relaxed">{cleanAIText(msg.text)}</p>

                  <span
                    className={`block text-xs mt-1.5 text-right ${
                      msg.role === 'user' ? 'text-slate-400' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>

                {/* Interactive Navigation Recommendation Action Buttons */}
                {msg.role === 'assistant' && msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="mt-2.5 w-full max-w-[92%] flex flex-col gap-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
                    <span className="text-xs font-bold text-slate-400 tracking-wider uppercase px-1">
                      Rekomendasi Navigasi:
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
                            className="p-2.5 rounded-card bg-slate-50 hover:bg-red-50/80 border border-slate-200/80 hover:border-red-200 text-left transition-all cursor-pointer flex items-center justify-between group active:scale-98"
                          >
                            <div className="flex items-center gap-2.5 min-w-0 pr-2">
                              <div className={`w-7 h-7 rounded-control flex items-center justify-center shrink-0 ${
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
                                <h5 className="font-bold text-xs text-slate-800 group-hover:text-red-600 transition-colors truncate">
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
                                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-200/80 text-slate-700 group-hover:bg-red-600 group-hover:text-white transition-colors">
                                  {rec.badge}
                                </span>
                              )}
                              <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-red-600 transition-colors" />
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
              <div className="flex items-center gap-2 text-slate-500 text-xs p-2.5 bg-slate-100 rounded-card w-fit animate-pulse">
                <Sparkles className="w-3.5 h-3.5 text-red-500 animate-spin" />
                <span>Memproses jawaban & analisis website...</span>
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
            className="p-3 bg-white border-t border-slate-100 shrink-0"
          >
            <div className="bg-slate-100 focus-within:bg-white border border-slate-200 focus-within:border-slate-400 rounded-full px-4 py-1.5 flex items-center gap-2 transition-all">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Message..."
                className="flex-1 bg-transparent border-none text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isLoading}
                className="w-8 h-8 rounded-full bg-slate-900 hover:bg-red-600 disabled:opacity-30 text-white flex items-center justify-center transition shrink-0 active:scale-90 cursor-pointer"
                title="Kirim pesan"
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
