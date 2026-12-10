import React, { useState, useMemo } from 'react';
import { 
  ArrowUpRight,
  ChevronRight,
  ChevronDown,
  X,
  CheckCircle2,
  Code,
  Globe,
  Database,
  Cpu,
  Palette,
  Wrench,
  Layers,
  Sparkles,
  Folder,
  Award,
  Terminal,
  Cloud,
  Shield,
  Radio,
  Briefcase,
  Sliders,
  Zap,
  Layout
} from 'lucide-react';
import { PixelEdge } from './PixelEdge';
import heroStudentImg from '../assets/images/assets/aistudio/hero_student_illustration.png';
import { DTPTickerMarquee } from './DTPTickerMarquee';
import { ProjectCard } from './ProjectCard';
import { INITIAL_PROJECTS, SHOW_SEED } from '../data/mockSeed';
import { useStudents } from '../context/useStudents';
import { Project, ProjectCategory } from '../types';
import {
  PixelVisualDesignIcon,
  PixelDigitalMarketingIcon,
  PixelAIIcon,
  PixelSoftwareDeveloperIcon,
  PixelCloudIcon,
  PixelCyberSecurityIcon,
  PixelSystemAdminIcon,
  PixelIoTIcon,
  PixelNetworkInfrastructureIcon
} from './PixelIcons';

interface DigitalTalentProgramProps {
  onExploreProjects?: () => void;
  onExploreStudents?: () => void;
  isFullPage?: boolean;
  projects?: Project[];
  onSelectProject?: (project: Project) => void;
  selectedCategoryCode?: string;
  onSelectTrack?: (code: string) => void;
}

// Track code -> DTP category as stored on projects (category) and students (specialization).
const DTP_CODE_TO_CATEGORY: Record<string, ProjectCategory> = {
  VCD: 'Visual Communication Designer',
  DM: 'Digital Marketing',
  AI: 'Artificial Intelligence',
  SD: 'Software Developer',
  CE: 'Cloud Engineer',
  CS: 'Cyber Security',
  SA: 'System Administrator',
  IoT: 'Internet of Things',
  NI: 'Network Infrastructure'
};

export interface DTPTrackFullData {
  id: string;
  code: string;
  num: string;
  titleFirst: string;
  titleSecond: string;
  description: string;
  learningFocus: string[];
  toolsAndTech: string[];
  skillsToBuild: { title: string; icon: React.ComponentType<{ className?: string }> }[];
  projectsToMake: { num: string; title: string }[];
  careerProspects: { title: string; sub: string; icon: React.ComponentType<{ className?: string }> }[];
  pixelSvgType?: string;
}

// Pixel Artwork Graphic Component for Track Overview Left Column
const PixelTrackArt: React.FC<{ code: string }> = ({ code }) => {
  return (
    <div className="relative w-full max-w-[320px] sm:max-w-[360px] aspect-square mx-auto flex items-center justify-center p-4">
      {code === 'VCD' && (
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-md select-none" fill="none">
          {/* Lightbulb (Idea) */}
          <rect x="75" y="25" width="50" height="50" fill="#E52535" />
          <rect x="70" y="30" width="60" height="40" fill="#E52535" />
          <rect x="80" y="20" width="40" height="60" fill="#E52535" />
          {/* Bulb Filament Inner Lines */}
          <path d="M90 40 L90 55 M110 40 L110 55 M90 55 Q100 65 110 55" stroke="black" strokeWidth="4" strokeLinecap="square" />
          <rect x="85" y="75" width="30" height="10" fill="#111827" />
          <rect x="90" y="85" width="20" height="8" fill="#111827" />
          {/* Outer Pixel Black Outlines */}
          <path d="M70 25 H130 V75 H70 Z" stroke="black" strokeWidth="4" strokeDasharray="8 8" fill="none" />
          
          {/* Left Cursor Arrow (Pixel Cursor) */}
          <g transform="translate(20, 60)">
            <path d="M10 10 L10 70 L28 52 L42 80 L52 75 L38 48 L60 48 Z" fill="white" stroke="black" strokeWidth="5" strokeLinejoin="miter" />
          </g>
          
          {/* Right Pencil (Pixel Pencil) */}
          <g transform="translate(110, 65) rotate(25)">
            <rect x="10" y="10" width="22" height="65" fill="#E52535" stroke="black" strokeWidth="4" />
            <polygon points="10,75 21,95 32,75" fill="#111827" stroke="black" strokeWidth="4" />
            <rect x="10" y="0" width="22" height="10" fill="#FDA29B" stroke="black" strokeWidth="4" />
          </g>
        </svg>
      )}

      {code === 'DM' && (
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-md select-none" fill="none">
          <polygon points="40,70 120,40 120,120 40,90" fill="#E52535" stroke="black" strokeWidth="5" />
          <rect x="20" y="70" width="20" height="20" fill="#111827" stroke="black" strokeWidth="4" />
          <rect x="60" y="85" width="20" height="40" fill="#111827" stroke="black" strokeWidth="4" transform="rotate(-15 60 85)" />
          <path d="M140 50 Q160 80 140 110" stroke="#E52535" strokeWidth="8" strokeLinecap="square" />
          <path d="M160 35 Q190 80 160 125" stroke="black" strokeWidth="8" strokeLinecap="square" />
        </svg>
      )}

      {code === 'AI' && (
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-md select-none" fill="none">
          <rect x="45" y="45" width="110" height="110" fill="#E52535" stroke="black" strokeWidth="6" />
          <rect x="65" y="65" width="70" height="70" fill="#111827" />
          <circle cx="85" cy="85" r="8" fill="white" />
          <circle cx="115" cy="85" r="8" fill="white" />
          <circle cx="100" cy="115" r="8" fill="white" />
          <line x1="85" y1="85" x2="115" y2="85" stroke="white" strokeWidth="4" />
          <line x1="85" y1="85" x2="100" y2="115" stroke="white" strokeWidth="4" />
          <line x1="115" y1="85" x2="100" y2="115" stroke="white" strokeWidth="4" />
          <rect x="25" y="60" width="20" height="10" fill="black" />
          <rect x="25" y="95" width="20" height="10" fill="black" />
          <rect x="25" y="130" width="20" height="10" fill="black" />
          <rect x="155" y="60" width="20" height="10" fill="black" />
          <rect x="155" y="95" width="20" height="10" fill="black" />
          <rect x="155" y="130" width="20" height="10" fill="black" />
        </svg>
      )}

      {code === 'SD' && (
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-md select-none" fill="none">
          <rect x="25" y="35" width="150" height="100" rx="8" fill="#111827" stroke="black" strokeWidth="6" />
          <rect x="35" y="45" width="130" height="80" rx="4" fill="#E52535" />
          <path d="M60 70 L45 85 L60 100" stroke="white" strokeWidth="7" strokeLinecap="square" strokeLinejoin="miter" />
          <path d="M140 70 L155 85 L140 100" stroke="white" strokeWidth="7" strokeLinecap="square" strokeLinejoin="miter" />
          <line x1="110" y1="65" x2="90" y2="105" stroke="white" strokeWidth="7" strokeLinecap="square" />
          <rect x="85" y="135" width="30" height="25" fill="#111827" stroke="black" strokeWidth="4" />
          <rect x="60" y="160" width="80" height="12" fill="#111827" stroke="black" strokeWidth="4" />
        </svg>
      )}

      {code === 'CE' && (
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-md select-none" fill="none">
          <path d="M50 120 A 30 30 0 0 1 70 65 A 40 40 0 0 1 140 65 A 30 30 0 0 1 160 120 Z" fill="#E52535" stroke="black" strokeWidth="6" />
          <rect x="65" y="85" width="70" height="16" fill="#111827" stroke="white" strokeWidth="2" />
          <rect x="65" y="105" width="70" height="16" fill="#111827" stroke="white" strokeWidth="2" />
          <circle cx="75" cy="93" r="3" fill="#E52535" />
          <circle cx="75" cy="113" r="3" fill="#E52535" />
        </svg>
      )}

      {code === 'CS' && (
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-md select-none" fill="none">
          <path d="M100 25 L160 50 V110 C160 150 100 175 100 175 C100 175 40 150 40 110 V50 Z" fill="#E52535" stroke="black" strokeWidth="6" />
          <rect x="75" y="90" width="50" height="40" rx="4" fill="#111827" stroke="white" strokeWidth="3" />
          <path d="M85 90 V75 A15 15 0 0 1 115 75 V90" stroke="#111827" strokeWidth="6" fill="none" />
          <circle cx="100" cy="105" r="5" fill="white" />
        </svg>
      )}

      {code === 'SA' && (
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-md select-none" fill="none">
          <rect x="40" y="30" width="120" height="140" rx="6" fill="#111827" stroke="black" strokeWidth="6" />
          <rect x="52" y="45" width="96" height="30" fill="#E52535" />
          <rect x="52" y="85" width="96" height="30" fill="#E52535" />
          <rect x="52" y="125" width="96" height="30" fill="#E52535" />
          <circle cx="68" cy="60" r="4" fill="white" />
          <circle cx="68" cy="100" r="4" fill="white" />
          <circle cx="68" cy="140" r="4" fill="white" />
        </svg>
      )}

      {code === 'IoT' && (
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-md select-none" fill="none">
          <rect x="50" y="50" width="100" height="100" rx="8" fill="#111827" stroke="black" strokeWidth="6" />
          <rect x="70" y="70" width="60" height="60" fill="#E52535" />
          <path d="M100 25 A 40 40 0 0 1 140 45" stroke="#E52535" strokeWidth="6" strokeLinecap="square" />
          <path d="M100 15 A 50 50 0 0 1 155 40" stroke="black" strokeWidth="6" strokeLinecap="square" />
        </svg>
      )}

      {code === 'NI' && (
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-md select-none" fill="none">
          <rect x="30" y="80" width="140" height="60" rx="8" fill="#111827" stroke="black" strokeWidth="6" />
          <rect x="45" y="95" width="110" height="30" fill="#E52535" />
          <rect x="55" y="30" width="10" height="50" fill="black" />
          <rect x="135" y="30" width="10" height="50" fill="black" />
          <circle cx="60" cy="110" r="4" fill="white" />
          <circle cx="80" cy="110" r="4" fill="white" />
          <circle cx="100" cy="110" r="4" fill="white" />
        </svg>
      )}
    </div>
  );
};

// 9 Comprehensive Master DTP Tracks Data
export const MASTER_DTP_TRACKS: DTPTrackFullData[] = [
  {
    id: 'vcd',
    code: 'VCD',
    num: '01',
    titleFirst: 'Visual Communication',
    titleSecond: 'Designer',
    description: 'Mengubah ide menjadi aplikasi dan solusi digital. Kenali cara merancang, membangun, menguji, dan mengembangkan perangkat lunak yang membantu kebutuhan sehari-hari.',
    learningFocus: ['Programming', 'Web Development', 'Database', 'UI/UX', 'API', 'Software Testing'],
    toolsAndTech: ['HTML & CSS', 'JavaScript', 'PHP', 'Python', 'SQL', 'Git', 'VS Code', 'Figma'],
    skillsToBuild: [
      { title: 'Logika Pemrograman', icon: Code },
      { title: 'Pengembangan Web', icon: Globe },
      { title: 'Pengelolaan Database', icon: Database },
      { title: 'Integrasi API', icon: Cpu },
      { title: 'Desain Antarmuka', icon: Palette },
      { title: 'Pengujian Aplikasi', icon: CheckCircle2 },
      { title: 'Debugging', icon: Wrench },
      { title: 'Kolaborasi Kode', icon: Layers }
    ],
    projectsToMake: [
      { num: '01', title: 'Website profil dan portofolio' },
      { num: '02', title: 'Aplikasi pengingat tugas' },
      { num: '03', title: 'Sistem inventaris barang' },
      { num: '04', title: 'Aplikasi peminjaman buku' },
      { num: '05', title: 'Dashboard pengelolaan data' },
      { num: '06', title: 'API sederhana untuk aplikasi' },
      { num: '07', title: 'Prototipe aplikasi layanan sekolah' }
    ],
    careerProspects: [
      { title: 'Software Development', sub: 'Software Developer · Application Developer', icon: Wrench },
      { title: 'Web Technology', sub: 'Frontend Developer · Backend Developer', icon: Globe },
      { title: 'Quality Assurance', sub: 'Software Tester · QA Engineer', icon: CheckCircle2 },
      { title: 'UI/UX & Product', sub: 'UI Designer · UX Designer', icon: Palette },
      { title: 'Data & Integration', sub: 'Database Developer · Integration Developer', icon: Cpu },
      { title: 'Entrepreneurship', sub: 'Jasa Pembuatan Website · Produk Digital', icon: Sparkles }
    ],
    pixelSvgType: 'vcd'
  },
  {
    id: 'dm',
    code: 'DM',
    num: '02',
    titleFirst: 'Digital',
    titleSecond: 'Marketing',
    description: 'Mengakselerasi pertumbuhan bisnis melalui strategi konten berbasis data, SEO, kampanye iklan digital, dan analisis perilaku konsumen digital.',
    learningFocus: ['Growth Hacking', 'SEO & SEM', 'Data Analytics', 'Social Media Campaign', 'Copywriting', 'E-commerce Funnel'],
    toolsAndTech: ['Google Analytics', 'Meta Ads Manager', 'SEMrush', 'TikTok Ads', 'Mailchimp', 'Canva', 'Looker Studio'],
    skillsToBuild: [
      { title: 'Riset Market & Funnel', icon: Globe },
      { title: 'Search Engine Optimization', icon: Code },
      { title: 'Social Media Management', icon: Sparkles },
      { title: 'A/B Testing Kampanye', icon: Cpu },
      { title: 'Copywriting & Content', icon: Palette },
      { title: 'Pemasaran E-Commerce', icon: Database },
      { title: 'Analisis Metrik Conversion', icon: CheckCircle2 },
      { title: 'Google & Meta Ads', icon: Wrench }
    ],
    projectsToMake: [
      { num: '01', title: 'Strategi Kampanye Media Sosial UMKM' },
      { num: '02', title: 'Audit SEO & Keyword Targeting' },
      { num: '03', title: 'Perancangan Funnel Iklan Meta Ads' },
      { num: '04', title: 'Email Marketing Newsletter System' },
      { num: '05', title: 'Dashboard Analytics Performance' },
      { num: '06', title: 'Konten Kalender TikTok & Instagram' },
      { num: '07', title: 'Optimasi Toko Online E-Commerce' }
    ],
    careerProspects: [
      { title: 'Growth Marketer', sub: 'Growth Hacker · Campaign Lead', icon: Sparkles },
      { title: 'SEO/SEM Specialist', sub: 'Search Engine Analyst · Content Strategist', icon: Globe },
      { title: 'Social Media Strategist', sub: 'Community Manager · Content Creator', icon: Palette },
      { title: 'Performance Marketer', sub: 'Paid Ads Specialist · Conversion Analyst', icon: Wrench },
      { title: 'E-commerce Manager', sub: 'Store Specialist · Digital Merchandiser', icon: Cpu },
      { title: 'Digital Agency Owner', sub: 'Consultant · Agency Founder', icon: CheckCircle2 }
    ],
    pixelSvgType: 'dm'
  },
  {
    id: 'ai',
    code: 'AI',
    num: '03',
    titleFirst: 'Artificial',
    titleSecond: 'Intelligence',
    description: 'Membangun model kecerdasan buatan, visi komputer, pemrosesan bahasa alami (NLP), dan integrasi agen LLM untuk otomatisasi cerdas.',
    learningFocus: ['Machine Learning', 'Computer Vision', 'NLP', 'Agentic AI', 'Python Data Science', 'TensorFlow'],
    toolsAndTech: ['Python', 'TensorFlow', 'PyTorch', 'OpenCV', 'LangChain', 'Scikit-learn', 'Jupyter Lab'],
    skillsToBuild: [
      { title: 'Pemrosesan Data Machine Learning', icon: Database },
      { title: 'Pelatihan Model Visi Komputer', icon: Cpu },
      { title: 'Natural Language Processing', icon: Code },
      { title: 'Integrasi LLM & Prompt Engineering', icon: Sparkles },
      { title: 'Pengembangan Agentic Workflow', icon: Layers },
      { title: 'Deploy Model API MLOps', icon: Globe },
      { title: 'Evaluasi Akurasi Algoritma', icon: CheckCircle2 },
      { title: 'Otomatisasi Script Python', icon: Wrench }
    ],
    projectsToMake: [
      { num: '01', title: 'Sistem Deteksi Masker & Wajah Realtime' },
      { num: '02', title: 'Chatbot AI Layanan Informasi Sekolah' },
      { num: '03', title: 'Prediksi Harga & Tren Berbasis ML' },
      { num: '04', title: 'Aplikasi Klasifikasi Sampah Otomatis' },
      { num: '05', title: 'Asisten AI Pemangkas Teks Dokumen' },
      { num: '06', title: 'Sistem Rekomendasi Buku Perpustakaan' },
      { num: '07', title: 'Analisis Sentimen Opini Publik' }
    ],
    careerProspects: [
      { title: 'AI/ML Engineer', sub: 'Machine Learning Developer · Model Engineer', icon: Cpu },
      { title: 'Prompt & LLM Engineer', sub: 'Agentic Architect · AI Integrator', icon: Sparkles },
      { title: 'Computer Vision Specialist', sub: 'Image Processing Developer', icon: Palette },
      { title: 'Data Scientist Analyst', sub: 'Data Analyst · Predictive Modeler', icon: Database },
      { title: 'MLOps Engineer', sub: 'Model Deployment · Cloud AI Operations', icon: Globe },
      { title: 'AI Solutions Consultant', sub: 'Automation Lead · AI Strategist', icon: CheckCircle2 }
    ],
    pixelSvgType: 'ai'
  },
  {
    id: 'sd',
    code: 'SD',
    num: '04',
    titleFirst: 'Software',
    titleSecond: 'Developer',
    description: 'Menguasai arsitektur perangkat lunak modern, pengembangan aplikasi web fullstack, mobile app, REST API, serta manajemen basis data tingkat lanjut.',
    learningFocus: ['Fullstack Web', 'Mobile App', 'REST & GraphQL API', 'Database Architecture', 'Microservices', 'Clean Code'],
    toolsAndTech: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Flutter', 'Tailwind CSS', 'Docker'],
    skillsToBuild: [
      { title: 'Arsitektur Frontend React', icon: Code },
      { title: 'Backend Node.js API Design', icon: Cpu },
      { title: 'Database Relasional PostgreSQL', icon: Database },
      { title: 'Mobile App Cross-Platform', icon: Globe },
      { title: 'State Management Async', icon: Layers },
      { title: 'Sistem Otentikasi JWT/OAuth', icon: Shield },
      { title: 'Unit Testing & Refactoring', icon: CheckCircle2 },
      { title: 'Git Flow & CI/CD Deployment', icon: Wrench }
    ],
    projectsToMake: [
      { num: '01', title: 'Platform E-Learning Sekolah Online' },
      { num: '02', title: 'Aplikasi Kasir POS Toko Ritel' },
      { num: '03', title: 'Sistem Manajemen Inventaris Logistik' },
      { num: '04', title: 'Aplikasi Absensi GPS Mobile' },
      { num: '05', title: 'Portal Showcase Karya Siswa' },
      { num: '06', title: 'Rest API Layanan Transportasi' },
      { num: '07', title: 'Sistem Booking Lapangan Olahraga' }
    ],
    careerProspects: [
      { title: 'Fullstack Web Engineer', sub: 'Frontend Specialist · Backend Architect', icon: Code },
      { title: 'Mobile App Developer', sub: 'Flutter Developer · Android Specialist', icon: Globe },
      { title: 'Backend API Developer', sub: 'Node.js Developer · Database Administrator', icon: Database },
      { title: 'Frontend UI Engineer', sub: 'React Specialist · Web Performance Lead', icon: Palette },
      { title: 'Software Architect Lead', sub: 'System Designer · Technical Lead', icon: Cpu },
      { title: 'SaaS Business Founder', sub: 'Tech Startup Owner · Independent Developer', icon: CheckCircle2 }
    ],
    pixelSvgType: 'sd'
  },
  {
    id: 'ce',
    code: 'CE',
    num: '05',
    titleFirst: 'Cloud',
    titleSecond: 'Engineer',
    description: 'Membangun infrastruktur komputasi awan yang terandalkan, kontainerisasi Docker & Kubernetes, serta otomatisasi CI/CD pipeline.',
    learningFocus: ['AWS / GCP / Cloud', 'Docker Container', 'Kubernetes', 'CI/CD Pipeline', 'Terraform IaC', 'High Availability'],
    toolsAndTech: ['AWS', 'Google Cloud', 'Docker', 'Kubernetes', 'Terraform', 'GitHub Actions', 'Nginx', 'Prometheus'],
    skillsToBuild: [
      { title: 'Infrastruktur Komputasi Awan', icon: Cloud },
      { title: 'Kontainerisasi Aplikasi Docker', icon: Layers },
      { title: 'Orkestrasi Kubernetes', icon: Cpu },
      { title: 'Otomatisasi CI/CD Deployment', icon: Wrench },
      { title: 'Infrastructure as Code (IaC)', icon: Code },
      { title: 'Monitoring & Log Analytics', icon: CheckCircle2 },
      { title: 'Cloud Security & Compliance', icon: Shield },
      { title: 'Load Balancing & Auto Scaling', icon: Globe }
    ],
    projectsToMake: [
      { num: '01', title: 'Deploy Cluster Kubernetes High Availability' },
      { num: '02', title: 'Otomatisasi Pipeline CI/CD GitHub Actions' },
      { num: '03', title: 'Provisioning VPC AWS via Terraform' },
      { num: '04', title: 'Sistem Monitoring Server Grafana' },
      { num: '05', title: 'Infrastruktur Server Web Nginx Multi-Node' },
      { num: '06', title: 'Otomatisasi Backup Data Cloud S3' },
      { num: '07', title: 'Arsitektur Disaster Recovery Plan' }
    ],
    careerProspects: [
      { title: 'Cloud Infrastructure Architect', sub: 'AWS Architect · GCP Engineer', icon: Cloud },
      { title: 'DevOps Specialist', sub: 'CI/CD Engineer · Automation Lead', icon: Wrench },
      { title: 'Site Reliability Engineer (SRE)', sub: 'Infrastructure Reliability · Monitoring Specialist', icon: CheckCircle2 },
      { title: 'Kubernetes Cluster Engineer', sub: 'Container Ops · Cloud Native Lead', icon: Layers },
      { title: 'Cloud Security Lead', sub: 'SecOps Engineer · Compliance Specialist', icon: Shield },
      { title: 'Cloud Solutions Consultant', sub: 'Migration Lead · Enterprise Specialist', icon: Globe }
    ],
    pixelSvgType: 'ce'
  },
  {
    id: 'cs',
    code: 'CS',
    num: '06',
    titleFirst: 'Cyber',
    titleSecond: 'Security',
    description: 'Melindungi aset digital, pengujian penetrasi etis (ethical hacking), pertahanan jaringan, forensic digital, serta keamanan ISO 27001.',
    learningFocus: ['Ethical Hacking', 'Penetration Testing', 'Network Defense', 'Incident Response', 'Digital Forensics', 'ISO 27001'],
    toolsAndTech: ['Kali Linux', 'Wireshark', 'Metasploit', 'Nmap', 'Burp Suite', 'Snort IDS', 'Autopsy'],
    skillsToBuild: [
      { title: 'Penetration Testing Etis', icon: Shield },
      { title: 'Analisis Kerentanan Web & Network', icon: Wrench },
      { title: 'Konfigurasi Firewall & IDS/IPS', icon: Terminal },
      { title: 'Investigasi Digital Forensics', icon: CheckCircle2 },
      { title: 'Penanganan Insiden Keamanan (SOC)', icon: Cpu },
      { title: 'Audit Kepatuhan ISO 27001', icon: Layers },
      { title: 'Analisis Lalu Lintas Wireshark', icon: Globe },
      { title: 'Kriptografi & Pengamanan API', icon: Code }
    ],
    projectsToMake: [
      { num: '01', title: 'Audit Kerentanan Aplikasi Web Sekolah' },
      { num: '02', title: 'Implementasi Firewall Snort & IDS' },
      { num: '03', title: 'Simulasi Hacking Etis & Laporan Penest' },
      { num: '04', title: 'Investigasi Bukti Digital Kasus Cyber' },
      { num: '05', title: 'Hardening Keamanan Linux Server' },
      { num: '06', title: 'Sistem Deteksi Phishing Realtime' },
      { num: '07', title: 'Dokumentasi Kebijakan ISO 27001' }
    ],
    careerProspects: [
      { title: 'Cyber Security Analyst', sub: 'SOC Analyst · Security Auditor', icon: Shield },
      { title: 'Ethical Hacker & PenTester', sub: 'Penetration Tester · Vulnerability Assessor', icon: Wrench },
      { title: 'Digital Forensic Investigator', sub: 'Evidence Analyst · Incident Handler', icon: CheckCircle2 },
      { title: 'Network Security Engineer', sub: 'Firewall Specialist · Defense Architect', icon: Terminal },
      { title: 'Information Security Officer', sub: 'ISO Compliance Manager · Security Lead', icon: Layers },
      { title: 'Cybersecurity Consultant', sub: 'Security Architect · Risk Advisor', icon: Globe }
    ],
    pixelSvgType: 'cs'
  },
  {
    id: 'sa',
    code: 'SA',
    num: '07',
    titleFirst: 'System',
    titleSecond: 'Administrator',
    description: 'Mengelola server Linux tingkat enterprise, virtualisasi server, skrip otomatisasi Shell, serta manajemen Active Directory & LDAP.',
    learningFocus: ['Enterprise Linux', 'Virtualization', 'Shell Scripting', 'Active Directory', 'Monitoring Prometheus', 'Bare-Metal Server'],
    toolsAndTech: ['Ubuntu Server', 'Debian', 'Bash Script', 'Proxmox VE', 'Active Directory', 'Grafana', 'Ansible'],
    skillsToBuild: [
      { title: 'Administrasi Server Linux', icon: Terminal },
      { title: 'Virtualisasi Bare-Metal Proxmox', icon: Cpu },
      { title: 'Otomatisasi Shell Bash Scripting', icon: Code },
      { title: 'Manajemen User Active Directory', icon: Shield },
      { title: 'Monitoring Metrics Prometheus', icon: CheckCircle2 },
      { title: 'Manajemen Configuration Ansible', icon: Wrench },
      { title: 'Manajemen Storage & Backup', icon: Database },
      { title: 'Konfigurasi Web Server Nginx/Apache', icon: Globe }
    ],
    projectsToMake: [
      { num: '01', title: 'Infrastruktur Server Proxmox VE Cluster' },
      { num: '02', title: 'Otomatisasi Script Backup Server Linux' },
      { num: '03', title: 'Domain Controller Active Directory' },
      { num: '04', title: 'Dashboard System Monitoring Grafana' },
      { num: '05', title: 'Provisioning Server Massal via Ansible' },
      { num: '06', title: 'Server Storage NAS OpenMediaVault' },
      { num: '07', title: 'Konfigurasi Web Server SSL HTTPS' }
    ],
    careerProspects: [
      { title: 'Linux System Administrator', sub: 'Server Operations · System Engineer', icon: Terminal },
      { title: 'Infrastructure Engineer', sub: 'Data Center Operator · Virtualization Architect', icon: Cpu },
      { title: 'Active Directory Specialist', sub: 'Identity Manager · Domain Administrator', icon: Shield },
      { title: 'Automated Operations Lead', sub: 'Ansible Specialist · Systems Auditor', icon: Wrench },
      { title: 'Enterprise IT Administrator', sub: 'Corporate IT Manager · Network Administrator', icon: Globe },
      { title: 'IT Support Systems Architect', sub: 'Technical Lead · Server Consultant', icon: CheckCircle2 }
    ],
    pixelSvgType: 'sa'
  },
  {
    id: 'iot',
    code: 'IoT',
    num: '08',
    titleFirst: 'Internet of',
    titleSecond: 'Things',
    description: 'Perancangan hardware mikrokontroler ESP32/STM32, protokol Nirkabel MQTT/LoRaWAN, Smart Agriculture, serta otomatisasi sensor IoT.',
    learningFocus: ['ESP32 & STM32', 'MQTT & LoRaWAN', 'Smart Campus / Agrikultur', 'Edge Computing', 'Sensor Wiring', 'IoT Dashboard'],
    toolsAndTech: ['ESP32', 'Arduino IDE', 'MQTT Broker', 'Blynk', 'Node-RED', 'Raspberry Pi', 'PlatformIO'],
    skillsToBuild: [
      { title: 'Wiring Hardware & Sensor', icon: Cpu },
      { title: 'Pemrograman Mikrokontroler C++', icon: Code },
      { title: 'Komunikasi Protokol MQTT/HTTP', icon: Radio },
      { title: 'Integrasi Wireless LoRaWAN', icon: Globe },
      { title: 'Pembuatan Dashboard Node-RED', icon: Palette },
      { title: 'Otomatisasi Relay & Actuator', icon: Wrench },
      { title: 'Edge Processing Raspberry Pi', icon: Layers },
      { title: 'Pengujian Kalibrasi Sensor', icon: CheckCircle2 }
    ],
    projectsToMake: [
      { num: '01', title: 'Smart Agriculture Sensor Kelembaban Otomatis' },
      { num: '02', title: 'Sistem Keamanan Pintu RFID & Telemetri' },
      { num: '03', title: 'Smart Home Energy Meter MQTT' },
      { num: '04', title: 'Monitoring Kualitas Udara Sekolah' },
      { num: '05', title: 'Sistem Tracking Kendaraan LoRaWAN' },
      { num: '06', title: 'Automatic Plant Watering Device' },
      { num: '07', title: 'Smart Trash Bin Notification System' }
    ],
    careerProspects: [
      { title: 'IoT Hardware Engineer', sub: 'Embedded Systems Developer · Firmware Lead', icon: Cpu },
      { title: 'Smart Automation Specialist', sub: 'Industrial Automation · Smart Home Engineer', icon: Radio },
      { title: 'LoRaWAN Telemetry Specialist', sub: 'Wireless Network Consultant · Sensor Engineer', icon: Globe },
      { title: 'Edge Computing Developer', sub: 'Raspberry Pi Specialist · Data Fusion Engineer', icon: Layers },
      { title: 'IoT Solutions Architect', sub: 'System Integrator · IoT Product Lead', icon: Wrench },
      { title: 'IoT Startup Founder', sub: 'Hardware Founder · Prototyping Specialist', icon: CheckCircle2 }
    ],
    pixelSvgType: 'iot'
  },
  {
    id: 'ni',
    code: 'NI',
    num: '09',
    titleFirst: 'Network',
    titleSecond: 'Infrastructure',
    description: 'Penyambungan Fiber Optik FTTH OSP, Mikrotik MTCNA, Cisco CCNA Routing & Switching, serta perencanaan jaringan nirkabel enterprise.',
    learningFocus: ['FTTH Fiber Optic', 'Mikrotik MTCNA', 'Cisco CCNA', 'WLAN Planning', 'VLAN & Routing', 'Telkom Standard'],
    toolsAndTech: ['Cisco Packet Tracer', 'Mikrotik Winbox', 'Fusion Splicer', 'OTDR', 'GNS3', 'Wireshark', 'Fluke Tester'],
    skillsToBuild: [
      { title: 'Splicing Fiber Optic FTTH', icon: Radio },
      { title: 'Konfigurasi Mikrotik RouterOS', icon: Terminal },
      { title: 'Cisco Routing & Switching', icon: Cpu },
      { title: 'Penyusunan VLAN & Subnetting', icon: Code },
      { title: 'Perancangan Wireless Enterprise', icon: Globe },
      { title: 'Pengujian Kabel OTDR & OPM', icon: Wrench },
      { title: 'Troubleshooting Jaringan WAN', icon: CheckCircle2 },
      { title: 'Manajemen Bandwidth Queue', icon: Layers }
    ],
    projectsToMake: [
      { num: '01', title: 'Desain Jaringan FTTH Perumahan OSP' },
      { num: '02', title: 'Konfigurasi Router Mikrotik Multi-WAN' },
      { num: '03', title: 'Topologi Cisco Core Routing & Switching' },
      { num: '04', title: 'Jaringan Wireless Hotspot Voucher Sekolah' },
      { num: '05', title: 'Pengukuran Redaman Kabel Optik OTDR' },
      { num: '06', title: 'Implementasi Inter-VLAN Routing' },
      { num: '07', title: 'Sistem Security Firewall RouterOS' }
    ],
    careerProspects: [
      { title: 'Fiber Optic Engineer', sub: 'Splicing Specialist · FTTH Network Planner', icon: Radio },
      { title: 'Network Infrastructure Lead', sub: 'Cisco Specialist · Mikrotik Engineer', icon: Terminal },
      { title: 'Telecommunication Planner', sub: 'OSP Engineer · Telkom Network Operator', icon: Globe },
      { title: 'Wireless Enterprise Specialist', sub: 'WLAN Engineer · Access Point Planner', icon: Cpu },
      { title: 'Network Administrator', sub: 'Core Network Engineer · Systems Operator', icon: Wrench },
      { title: 'ISP Technical Lead', sub: 'ISP Operations Manager · Broadband Specialist', icon: CheckCircle2 }
    ],
    pixelSvgType: 'ni'
  }
];

export const DigitalTalentProgram: React.FC<DigitalTalentProgramProps> = ({
  onExploreProjects,
  onExploreStudents,
  isFullPage = false,
  projects,
  onSelectProject,
  selectedCategoryCode,
  onSelectTrack
}) => {
  // Active Category Code State (Default 'VCD' matching reference design or selectedCategoryCode)
  const [activeCode, setActiveCode] = useState<string>(selectedCategoryCode || 'VCD');

  React.useEffect(() => {
    if (selectedCategoryCode) {
      setActiveCode(selectedCategoryCode);
    }
  }, [selectedCategoryCode]);
  
  // Active track full data object
  const activeTrack = MASTER_DTP_TRACKS.find(t => t.code === activeCode) || MASTER_DTP_TRACKS[0];

  // List of projects (using prop or fallback INITIAL_PROJECTS)
  const allProjects = (projects && projects.length > 0 ? projects : (SHOW_SEED ? INITIAL_PROJECTS : []))
    .filter(p => p.status === 'approved');

  // Real student preview avatars for the talent count display
  const students = useStudents();

  // Projects and students of the active track: exact match on the DTP category stored in the data.
  const trackCategory = DTP_CODE_TO_CATEGORY[activeTrack.code];
  const trackProjects = useMemo(
    () => allProjects.filter(p => p.category === trackCategory).slice(0, 6),
    [trackCategory, allProjects]
  );
  const trackStudents = useMemo(() => students.filter(u => u.specialization === trackCategory), [students, trackCategory]);
  const studentPreviewAvatars = useMemo(() => trackStudents.filter(u => u.avatarUrl).slice(0, 3), [trackStudents]);

  // Overview 9 Cards data for Beranda view
  const overviewCards = [
    {
      code: 'VCD',
      num: '01',
      title: 'Visual Communication Designer',
      icon: PixelVisualDesignIcon,
      description: 'Merancang identitas visual, ilustrasi, dan antarmuka yang komunikatif.',
      tools: ['Figma', 'Illustrator', 'Photoshop']
    },
    {
      code: 'DM',
      num: '02',
      title: 'Digital Marketing',
      icon: PixelDigitalMarketingIcon,
      description: 'Menyusun strategi konten, kampanye, dan analitik untuk pemasaran digital.',
      tools: ['Meta Ads', 'Canva', 'Google Analytics']
    },
    {
      code: 'AI',
      num: '03',
      title: 'Artificial Intelligence',
      icon: PixelAIIcon,
      description: 'Membangun model machine learning dan computer vision untuk masalah nyata.',
      tools: ['Python', 'TensorFlow', 'OpenCV']
    },
    {
      code: 'SD',
      num: '04',
      title: 'Software Developer',
      icon: PixelSoftwareDeveloperIcon,
      description: 'Mengembangkan aplikasi web dan mobile dari rancangan hingga rilis.',
      tools: ['JavaScript', 'React', 'Laravel']
    },
    {
      code: 'CE',
      num: '05',
      title: 'Cloud Engineer',
      icon: PixelCloudIcon,
      description: 'Men-deploy dan mengelola layanan di infrastruktur cloud yang andal.',
      tools: ['AWS', 'Docker', 'Kubernetes']
    },
    {
      code: 'CS',
      num: '06',
      title: 'Cyber Security',
      icon: PixelCyberSecurityIcon,
      description: 'Mengamankan sistem lewat pengujian penetrasi dan analisis ancaman.',
      tools: ['Kali Linux', 'Burp Suite', 'Wireshark']
    },
    {
      code: 'SA',
      num: '07',
      title: 'System Administrator',
      icon: PixelSystemAdminIcon,
      description: 'Mengelola server, layanan, dan otomasi operasional sistem.',
      tools: ['Linux', 'Bash', 'Ansible']
    },
    {
      code: 'IoT',
      num: '08',
      title: 'Internet of Things',
      icon: PixelIoTIcon,
      description: 'Merakit perangkat cerdas yang terhubung, dari sensor hingga dashboard.',
      tools: ['Arduino', 'ESP32', 'MQTT']
    },
    {
      code: 'NI',
      num: '09',
      title: 'Network Infrastructure',
      icon: PixelNetworkInfrastructureIcon,
      description: 'Merancang dan mengonfigurasi jaringan kabel, nirkabel, dan fiber.',
      tools: ['Cisco', 'MikroTik', 'Packet Tracer']
    }
  ];

  return (
    <div className="w-full bg-white select-none font-sans">
      
      {!isFullPage ? (
        /* =========================================================================
            BERANDA PREVIEW VIEW: ORIGINAL 9 CARDS GRID OVERVIEW
           ========================================================================= */
        <section className="w-full bg-white pt-12 sm:pt-16 pb-0 select-none overflow-hidden" id="digital-talent">
          
          {/* Header Section */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
                Digital Talent <span className="text-brand">Program</span>
              </h2>
              <p className="text-zinc-500 text-sm mt-1.5">9 bidang keahlian yang ditekuni siswa sejak kelas X, lengkap dengan karya PjBL-nya.</p>
            </div>
            {onExploreProjects && (
              <button
                onClick={onExploreProjects}
                className="self-start md:self-auto inline-flex items-center gap-2 h-11 pl-5 pr-2 rounded-full bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-700 transition-colors cursor-pointer shrink-0"
              >
                Jelajah program
                <span className="w-7 h-7 rounded-full bg-white text-zinc-900 flex items-center justify-center">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </button>
            )}
          </div>

          {/* 9 DTP cards */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {overviewCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.code}
                  type="button"
                  id={`dtp-card-${card.code.toLowerCase()}`}
                  onClick={() => {
                    setActiveCode(card.code);
                    if (onSelectTrack) onSelectTrack(card.code);
                    else onExploreProjects?.();
                  }}
                  className="group text-left bg-white rounded-panel border border-zinc-200 p-6 flex flex-col cursor-pointer transition-[box-shadow,border-color,transform] duration-300 hover:border-zinc-300 hover:shadow-[0_16px_40px_-16px_rgba(16,24,40,0.18)] hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-11 h-11 rounded-card bg-brand-subtle text-brand flex items-center justify-center transition-colors group-hover:bg-brand group-hover:text-white">
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-zinc-100 text-xs font-medium text-zinc-600 font-mono">{card.code}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-zinc-900 tracking-tight">{card.title}</h3>
                  <p className="mt-1.5 text-sm text-zinc-500 leading-relaxed">{card.description}</p>
                  <div className="mt-auto pt-5 flex items-center gap-1.5">
                    {card.tools.map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded-full border border-zinc-200 text-xs text-zinc-600 whitespace-nowrap">{t}</span>
                    ))}
                    <span className="ml-auto w-8 h-8 shrink-0 rounded-full bg-zinc-100 text-zinc-900 flex items-center justify-center transition-colors group-hover:bg-brand group-hover:text-white" aria-hidden="true">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quote Banner: "Dari ide kecil untuk perubahan besar." */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 sm:mt-16">
            <img 
              src="/assets/aistudio/Container_55d34e35.png" 
              alt="Dari ide kecil untuk perubahan besar." 
              className="w-full h-auto block object-cover rounded-panel select-none"
            />
          </div>

          {/* Banner Gedung Sekolah SMK Telkom Sidoarjo (Full Image) */}
          <div className="relative w-full overflow-hidden select-none mt-8 sm:mt-12">
            <img 
              src="/assets/aistudio/magnific__bisakah-kamu-perluas-image-sekolah-smk-telkom-sido__54962_2_e370344b.png" 
              alt="Gedung SMK Telkom Sidoarjo & Siswa Upacara" 
              className="w-full h-auto block object-cover select-none"
            />
          </div>

        </section>
      ) : (
        /* =========================================================================
            DEDICATED FULL DTP PAGE: MAIN HERO, MARQUEE, & FULL INTERACTIVE TRACKS VIEW
           ========================================================================= */
        <>
          {/* MAIN HERO SECTION */}
          <section className="relative w-full bg-white overflow-hidden select-none">
            <div 
              className="absolute inset-0 pointer-events-none z-0 bg-grid-subtle"
              style={{
                maskImage: 'radial-gradient(ellipse 90% 80% at 50% 35%, #000 55%, transparent 100%)',
                WebkitMaskImage: 'radial-gradient(ellipse 90% 80% at 50% 35%, #000 55%, transparent 100%)'
              }}
            />

            <div className="absolute top-28 left-8 sm:left-20 w-8 h-8 bg-brand/[0.05] rounded-xs pointer-events-none" />
            <div className="absolute top-48 left-1/4 w-5 h-5 bg-zinc-900/[0.04] rounded-xs pointer-events-none" />
            <div className="absolute top-36 right-1/4 w-7 h-7 bg-brand/[0.06] rounded-xs pointer-events-none" />
            <div className="absolute bottom-32 right-12 sm:right-24 w-10 h-10 bg-brand/[0.04] rounded-xs pointer-events-none" />
            <div className="absolute bottom-48 left-12 w-6 h-6 bg-zinc-900/[0.03] rounded-xs pointer-events-none" />

            <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-28 sm:pt-36 lg:pt-40 pb-6 lg:pb-10">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-14">
                
                <div className="w-full lg:w-1/2 flex flex-col justify-center text-left font-sans">
                  
                  <div className="flex items-center gap-1.5 text-sm sm:text-[15px] mb-3 sm:mb-4 tracking-[-0.01em]">
                    <span className="font-semibold text-zinc-800">Program</span>
                    <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                    <span className="font-semibold text-brand">Digital Talent Program</span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl lg:text-[54px] xl:text-[60px] font-extrabold tracking-[-0.03em] leading-[1.1] text-zinc-900 mb-4 sm:mb-5">
                    <span className="text-brand block">9 Peminatan</span>
                    <span className="text-zinc-900">Keahlian Siswa</span>
                  </h1>

                  <p className="text-base sm:text-[17px] text-zinc-500 font-normal leading-[1.65] max-w-md mb-8 sm:mb-10 tracking-[-0.01em]">
                    Program keahlian unggulan dan wadah pengolahan bakat untuk mencetak talenta digital berdaya saing global.
                  </p>

                  <div className="flex flex-wrap items-center gap-6 sm:gap-8">
                    {onExploreProjects && (
                      <button 
                        onClick={onExploreProjects}
                        className="inline-flex items-center gap-3.5 pl-6 pr-2.5 py-2.5 sm:py-3 rounded-full bg-brand text-white text-sm sm:text-base font-bold tracking-[-0.01em] shadow-md shadow-red-500/20 hover:bg-brand-hover hover:shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer group"
                      >
                        <span>Eksplorasi Proyek</span>
                        <span className="w-8 h-8 rounded-full bg-white text-brand flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-2xs">
                          <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                        </span>
                      </button>
                    )}

                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-2">
                        <div className="w-8 h-8 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center ring-2 ring-white shadow-2xs">
                          09
                        </div>
                        <div className="w-8 h-8 rounded-full bg-[#FDA29B] text-[#912018] text-xs font-bold flex items-center justify-center ring-2 ring-white shadow-2xs">
                          DTP
                        </div>
                        <div className="w-8 h-8 rounded-full bg-zinc-800 text-white text-xs font-bold flex items-center justify-center ring-2 ring-white shadow-2xs">
                          EK
                        </div>
                      </div>
                      <span className="text-xs sm:text-sm font-medium text-zinc-600 whitespace-nowrap tracking-tight">
                        <strong className="font-bold text-zinc-900">9</strong> Track Keahlian Digital
                      </span>
                    </div>
                  </div>

                </div>

                <div className="w-full lg:w-1/2 flex items-center justify-center lg:justify-end">
                  <div className="relative w-full max-w-md lg:max-w-lg xl:max-w-xl flex items-center justify-center">
                    <img 
                      src={heroStudentImg} 
                      alt="Siswa SMK Telkom Digital Talent Program" 
                      className="w-full h-auto max-h-[500px] object-contain select-none pointer-events-none transition-transform hover:scale-101 duration-300"
                    />
                  </div>
                </div>

              </div>
            </div>

            <div className="w-full mt-4 sm:mt-6 overflow-hidden leading-none select-none pointer-events-none">
              <PixelEdge className="h-12 sm:h-[60px] lg:h-[72px]" />
            </div>
          </section>

          {/* MARQUEE TICKER (9 Nama DTP Looping Lambat Red Background + Black Dots) */}
          <DTPTickerMarquee />

          {/* STEPPED PIXEL DIVIDER */}
          <div className="w-full overflow-hidden leading-none select-none pointer-events-none relative z-10">
            <PixelEdge className="h-12 sm:h-[60px] lg:h-[72px]" flip />
          </div>

          {/* MAIN DTP INTERACTIVE CATEGORIES SECTION */}
          <section className="w-full bg-white pt-10 sm:pt-14 pb-0 select-none" id="digital-talent">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              
              {/* Top Title */}
              <div className="text-center mb-8">
                <p className="text-xs sm:text-sm font-medium text-zinc-500 tracking-wide uppercase mb-1">
                  Program Peminatan
                </p>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-zinc-900 tracking-tight">
                  9 Pilihan <span className="text-brand">Digital Talent Program</span>
                </h2>
              </div>

              {/* 9 FOLDER TABS BAR (100% PERSIS IMAGE REFERENCE) */}
              <div className="relative mb-12 select-none">
                {/* Continuous Horizontal Bottom Gray Line */}
                <div className="absolute bottom-0 inset-x-0 border-b-2 border-zinc-400 pointer-events-none z-0" />

                {/* Connected Folder Tabs Container */}
                <div className="relative z-10 flex items-end justify-center gap-2.5 sm:gap-3.5 overflow-x-auto pt-2 pb-0 scrollbar-none px-2">
                  {MASTER_DTP_TRACKS.map((t) => {
                    const isActive = t.code === activeCode;
                    return (
                      <button
                        key={t.code}
                        onClick={() => setActiveCode(t.code)}
                        className={`relative px-5 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-extrabold rounded-t-xl sm:rounded-t-2xl transition-all duration-200 cursor-pointer shrink-0 border-t-2 border-x-2 active:scale-95 ${
                          isActive
                            ? 'bg-brand text-white border-brand shadow-md shadow-red-500/20 z-10'
                            : 'bg-white text-zinc-600 border-zinc-400 hover:text-brand hover:border-zinc-500 z-0'
                        }`}
                      >
                        {t.code}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* DYNAMIC OVERVIEW SECTION FOR ACTIVE CATEGORY (NO CONTAINER / SEAMLESS BACKGROUND) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-8 sm:mb-12 py-2 sm:py-4">
                
                <div className="lg:col-span-5 flex items-center justify-center">
                  <PixelTrackArt code={activeTrack.code} />
                </div>

                <div className="lg:col-span-7 flex flex-col justify-center text-left">
                  <span className="text-xs sm:text-sm font-mono font-bold text-brand mb-2 tracking-wide block">
                    [ {activeTrack.num} ]
                  </span>

                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-zinc-900 tracking-tight leading-tight mb-3">
                    <span>{activeTrack.titleFirst} </span>
                    <span className="text-brand">{activeTrack.titleSecond}</span>
                  </h3>

                  <p className="text-sm sm:text-base text-zinc-600 leading-relaxed mb-6 font-normal">
                    {activeTrack.description}
                  </p>

                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2.5">
                    FOKUS PEMBELAJARAN
                  </p>

                  <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                    {activeTrack.learningFocus.map((focusItem, idx) => (
                      <span
                        key={idx}
                        className="bg-brand text-white text-xs font-semibold px-3 py-1.5 rounded-control shadow-2xs tracking-tight"
                      >
                        {focusItem}
                      </span>
                    ))}
                  </div>

                  {/* CTA: LIHAT TALENT & KETERANGAN JUMLAH SISWA */}
                  <div className="flex flex-wrap items-center gap-4 sm:gap-6 mt-6 sm:mt-8">
                    <button
                      type="button"
                      onClick={() => onExploreStudents?.()}
                      className="inline-flex items-center gap-2.5 sm:gap-3 pl-4 sm:pl-5 pr-1.5 sm:pr-2 py-1.5 sm:py-2 rounded-full bg-zinc-900 text-white text-xs sm:text-sm font-semibold tracking-[-0.01em] shadow-sm hover:bg-black hover:shadow-md transition-all transform hover:-translate-y-0.5 cursor-pointer group shrink-0 active:scale-95"
                    >
                      <span>Lihat Talent</span>
                      <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white text-zinc-900 flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-2xs">
                        <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.5]" />
                      </span>
                    </button>

                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-2">
                        {studentPreviewAvatars.map((stu, i) => (
                          <img
                            key={stu.uid || i}
                            src={stu.avatarUrl}
                            alt={stu.displayName}
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover ring-2 ring-white shadow-2xs"
                          />
                        ))}
                      </div>
                      <span className="text-xs sm:text-sm font-medium text-zinc-600 whitespace-nowrap tracking-tight">
                        <strong className="font-bold text-zinc-900">{trackStudents.length}</strong> Siswa Terdaftar
                      </span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

            {/* STEPPED PIXEL GRAPHIC DIVIDER (HIASAN WARNA MERAH SEPERTI PADA BAGIAN BAWAH HERO) */}
            <div className="w-full mt-4 sm:mt-8 overflow-hidden leading-none select-none pointer-events-none -mb-[1px]">
              <PixelEdge className="h-12 sm:h-[60px] lg:h-[72px]" />
            </div>
          </section>

          {/* =========================================================================
              GABUNGAN SECTION: SKILL & PROSPEK KARIER (FULL-WIDTH RED SECTION)
             ========================================================================= */}
          <section className="w-full bg-brand py-14 sm:py-16 text-white select-none relative overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none opacity-[0.12]"
              style={{
                backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
                maskImage: 'linear-gradient(transparent, #000 40px, #000 calc(100% - 40px), transparent)'
              }}
            />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Skill & prospek karier {activeTrack.code}</h3>
                  <p className="mt-1.5 text-sm text-white/80 max-w-xl">
                    Keahlian yang dilatih dan peran kerja yang terbuka bagi lulusan {activeTrack.titleFirst} {activeTrack.titleSecond}.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5">
                {/* Skills */}
                <div className="rounded-panel bg-white text-zinc-900 p-5 sm:p-6">
                  <div className="flex items-baseline justify-between gap-3 mb-4">
                    <h4 className="text-base font-semibold">Skill & kompetensi</h4>
                    <span className="text-xs text-zinc-500 tabular-nums">{activeTrack.skillsToBuild.length} keahlian</span>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {activeTrack.skillsToBuild.map((sk) => {
                      const Icon = sk.icon;
                      return (
                        <li key={sk.title} className="flex items-center gap-3 p-3 rounded-card bg-zinc-50">
                          <span className="w-9 h-9 rounded-full bg-brand-subtle text-brand flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="text-sm font-semibold leading-snug">{sk.title}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Careers */}
                <div className="rounded-panel bg-white text-zinc-900 p-5 sm:p-6">
                  <div className="flex items-baseline justify-between gap-3 mb-4">
                    <h4 className="text-base font-semibold">Prospek karier</h4>
                    <span className="text-xs text-zinc-500 tabular-nums">{activeTrack.careerProspects.length} peran</span>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {activeTrack.careerProspects.map((cp) => {
                      const Icon = cp.icon;
                      return (
                        <li key={cp.title} className="flex items-center gap-3 p-3 rounded-card bg-zinc-50">
                          <span className="w-9 h-9 rounded-full bg-zinc-900 text-white flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold truncate">{cp.title}</span>
                            <span className="block text-xs text-zinc-500 truncate">{cp.sub}</span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* =========================================================================
              SECTION PROYEK SISWA SESUAI ACTIVE DTP TRACK (PERSIS STYLE BERANDA, TANPA FILTER KATEGORI)
             ========================================================================= */}
          <section className="w-full bg-white select-none" id="dtp-track-projects">
            
            {/* STEPPED PIXEL GRAPHIC DIVIDER (HIASAN WARNA MERAH TRANSISI DARI SECTION MERAH DI ATASNYA) */}
            <div className="w-full overflow-hidden leading-none select-none pointer-events-none -mt-1 mb-8 sm:mb-12 relative z-10">
              <PixelEdge className="h-12 sm:h-[60px] lg:h-[72px]" flip />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-18">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
                    Karya siswa <span className="text-brand">{activeTrack.code}</span>
                  </h3>
                  <p className="mt-1.5 text-sm text-zinc-500 max-w-xl">
                    Proyek PjBL siswa {activeTrack.titleFirst} {activeTrack.titleSecond} yang sudah diverifikasi guru DTP.
                  </p>
                </div>
                {onExploreProjects && (
                  <button
                    onClick={onExploreProjects}
                    className="group inline-flex items-center gap-2 h-10 pl-4 pr-1.5 rounded-full bg-zinc-900 text-white text-sm font-semibold hover:bg-zinc-800 transition-colors cursor-pointer shrink-0 self-start md:self-auto"
                  >
                    Lihat semua karya
                    <span className="w-7 h-7 rounded-full bg-white text-zinc-900 flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </button>
                )}
              </div>

              {trackProjects.length === 0 && (
                <div className="border border-dashed border-zinc-300 rounded-panel p-10 text-center text-sm text-zinc-500">
                  Belum ada karya terverifikasi di bidang {trackCategory}.
                </div>
              )}

              {/* Grid 3-6 Project Cards (Tampilan Persis Beranda via ProjectCard Component, Tanpa Filter Kategori) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {trackProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onSelect={(proj) => {
                      if (onSelectProject) {
                        onSelectProject(proj);
                      } else if (onExploreProjects) {
                        onExploreProjects();
                      }
                    }}
                  />
                ))}
              </div>
            </div>


          </section>
        </>
      )}

    </div>
  );
};
