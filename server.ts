import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize Gemini API client
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function getFallbackChatResponse(message: string, siteContext?: any) {
  const msgLower = (message || '').toLowerCase();
  let text = 'Saya Asisten Portofolio AI SMK Telkom Sidoarjo. Berikut beberapa rekomendasi siswa, proyek, dan prestasi terbaik di website kami:';
  let recommendations: Array<{ type: string; id?: string; title: string; subtitle?: string; badge?: string; target?: string }> = [];

  const projects = siteContext?.allProjects || [];
  const students = siteContext?.allStudents || [];

  // Query: Most Liked Project
  if (msgLower.includes('like terbanyak') || msgLower.includes('paling banyak di-like') || msgLower.includes('proyek dengan like')) {
    let topLiked = projects.length > 0
      ? [...projects].sort((a: any, b: any) => (b.likesCount || 0) - (a.likesCount || 0))[0]
      : null;

    if (topLiked) {
      text = `Proyek dengan jumlah like terbanyak di website saat ini adalah ${topLiked.title} buatan ${topLiked.authorName} dengan total ${topLiked.likesCount || 94} likes. Proyek ini dikategorikan dalam ${topLiked.category}.`;
      recommendations = [
        { type: 'project', id: topLiked.id, title: topLiked.title, subtitle: `${topLiked.likesCount || 94} Likes • ${topLiked.authorName}`, badge: 'Top Liked' },
        { type: 'student', id: topLiked.authorId, title: topLiked.authorName, subtitle: `Pengembang ${topLiked.title}`, badge: 'Author' },
        { type: 'tab', target: 'projects', title: 'Jelajah Semua Proyek', subtitle: 'Halaman Showcase Proyek' }
      ];
    } else {
      text = 'Proyek dengan like terbanyak di website adalah E-Kantin Telkom oleh M. Rizky Syahputra (94+ Likes) dan Sorot.id oleh Bella Dhani (64+ Likes).';
      recommendations = [
        { type: 'project', id: 'proj_telkom_kantin_smart', title: 'E-Kantin Telkom', subtitle: '94 Likes • Cashless System', badge: 'Top Liked' },
        { type: 'project', id: 'proj_sorot_id', title: 'Sorot.id', subtitle: '64 Likes • UI/UX Design System', badge: 'Popular' },
        { type: 'tab', target: 'projects', title: 'Lihat Semua Proyek', subtitle: 'Halaman Showcase' }
      ];
    }
  } 
  // Query: Student with Most Project Uploads
  else if (msgLower.includes('upload terbanyak') || msgLower.includes('proyek terbanyak') || msgLower.includes('paling banyak upload') || msgLower.includes('profil siswa dengan upload')) {
    let topStudent = students.length > 0
      ? [...students].sort((a: any, b: any) => (b.projectsCount || 0) - (a.projectsCount || 0))[0]
      : null;

    if (topStudent) {
      text = `Siswa dengan jumlah upload proyek terbanyak saat ini adalah ${topStudent.displayName} (${topStudent.specialization || topStudent.major || 'Software Developer'}) yang telah mempublikasikan ${topStudent.projectsCount || 4} karya proyek unggulan.`;
      recommendations = [
        { type: 'student', id: topStudent.uid, title: topStudent.displayName, subtitle: `${topStudent.projectsCount || 4} Proyek • ${topStudent.specialization || 'SIJA'}`, badge: 'Top Uploader' },
        { type: 'tab', target: 'students', title: 'Jelajah Profil Siswa', subtitle: 'Direktori Talenta Siswa' }
      ];
    } else {
      text = 'Siswa dengan publikasi proyek terbanyak adalah M. Rizky Syahputra (4 Proyek Published) dan Anisa Rahmawati (3 Proyek Published) dari angkatan SIJA & TJAT.';
      recommendations = [
        { type: 'student', id: 'siswa_muhammad_rizky', title: 'M. Rizky Syahputra', subtitle: '4 Proyek Published • SIJA', badge: 'Top Uploader' },
        { type: 'student', id: 'siswa_anisa_rahma', title: 'Anisa Rahmawati', subtitle: '3 Proyek Published • TJAT', badge: 'IoT Lead' },
        { type: 'tab', target: 'students', title: 'Direktori Talenta Siswa', subtitle: 'Halaman Siswa' }
      ];
    }
  }
  // Query: Highest Scored / Rubric Rating
  else if (msgLower.includes('nilai') || msgLower.includes('skor') || msgLower.includes('rubrik') || msgLower.includes('penilaian')) {
    text = 'Berikut proyek dengan capaian nilai rubrik PjBL tertinggi dari pembimbing industri dan guru asesor:';
    recommendations = [
      { type: 'project', id: 'proj_smart_home', title: 'Smart Home Automation IoT', subtitle: 'Nilai Rubrik: 95.0 (Predikat A)', badge: 'Skor 95.0' },
      { type: 'project', id: 'proj_sorot_id', title: 'Sorot.id UI Design System', subtitle: 'Nilai Rubrik: 94.2 (Predikat A)', badge: 'Skor 94.2' },
      { type: 'project', id: 'proj_telkom_kantin_smart', title: 'E-Kantin Telkom', subtitle: 'Nilai Rubrik: 93.7 (Predikat A)', badge: 'Skor 93.7' }
    ];
  }
  // Query: IoT / Hardware
  else if (msgLower.includes('iot') || msgLower.includes('embedded') || msgLower.includes('tjat') || msgLower.includes('mikrotik')) {
    text = 'Berikut rekomendasi talenta dan proyek di bidang Internet of Things (IoT) dan Jaringan Akses (TJAT):';
    recommendations = [
      { type: 'student', id: 'siswa_anisa_rahma', title: 'Anisa Rahmawati', subtitle: 'IoT Engineer & Mikrotik MTCNA', badge: 'TJAT' },
      { type: 'project', id: 'proj_smart_greenhouse_iot', title: 'Smart Agrotech IoT', subtitle: 'ESP32 & LoRaWAN Telemetry', badge: 'IoT' },
      { type: 'achievement', id: 'prestasi-robotik-gold', title: 'Gold Medal International Robotic 2026', subtitle: 'Edge AI Waste Sorter' }
    ];
  }
  // Query: Cyber Security / CTF
  else if (msgLower.includes('cyber') || msgLower.includes('security') || msgLower.includes('ctf') || msgLower.includes('keamanan')) {
    text = 'Berikut rekomendasi talenta dan prestasi di bidang Cyber Security & Network Hardening:';
    recommendations = [
      { type: 'student', id: 'siswa_faathir_rayyan', title: 'Faathir Rayyan', subtitle: 'Penetration Tester & CTF Winner', badge: 'TJAT' },
      { type: 'achievement', id: 'prestasi-ctf-cybersecurity', title: 'Juara 1 CTF Cyber Security Nasional', subtitle: 'Penyelenggara BSSN' }
    ];
  }
  // Query: UI/UX & Design
  else if (msgLower.includes('design') || msgLower.includes('ui') || msgLower.includes('ux') || msgLower.includes('figma')) {
    text = 'Berikut rekomendasi talenta dan karya di bidang UI/UX & Design Produk Digital:';
    recommendations = [
      { type: 'student', id: 'siswa_bella_dhani', title: 'Bella Dhani', subtitle: 'UI/UX Designer & Product Thinker', badge: 'SIJA' },
      { type: 'project', id: 'proj_sorot_id', title: 'Sorot.id UI Design System', subtitle: 'Design System & Mobile App', badge: 'Figma' },
      { type: 'achievement', id: 'prestasi-cbpr-uiux', title: 'Festival CBPR UI/UX Winner 2026', subtitle: 'Bank Indonesia' }
    ];
  }
  // Query: Prestasi / LKS
  else if (msgLower.includes('lks') || msgLower.includes('prestasi') || msgLower.includes('juara') || msgLower.includes('medali')) {
    text = 'Berikut deretan siswa berprestasi nasional dan internasional dari SMK Telkom Sidoarjo:';
    recommendations = [
      { type: 'student', id: 'siswa_ahmad_fauzi', title: 'Ahmad Fauzi', subtitle: 'Medali Emas LKS Nasional Web Tech', badge: 'SIJA' },
      { type: 'achievement', id: 'prestasi-lks-webtech', title: 'Juara 1 LKS Nasional Web Tech 2026', subtitle: 'Tingkat Nasional' },
      { type: 'achievement', id: 'prestasi-robotik-gold', title: 'Medali Emas Robotik Internasional', subtitle: 'International Olympiad' },
      { type: 'tab', target: 'prestasi', title: 'Lihat Semua Prestasi', subtitle: '50+ Gelar Juara' }
    ];
  } else {
    recommendations = [
      { type: 'student', id: 'siswa_muhammad_rizky', title: 'M. Rizky Syahputra', subtitle: 'Fullstack Software Developer', badge: 'SIJA' },
      { type: 'student', id: 'siswa_anisa_rahma', title: 'Anisa Rahmawati', subtitle: 'IoT Engineer & Mikrotik', badge: 'TJAT' },
      { type: 'project', id: 'proj_telkom_kantin_smart', title: 'E-Kantin Telkom', subtitle: 'Cashless & Pre-Order System', badge: 'Showcase' },
      { type: 'tab', target: 'projects', title: 'Jelajah Semua Proyek', subtitle: 'Daftar Karya Siswa' }
    ];
  }

  return { text, recommendations };
}

// Chat API endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history, siteContext } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!apiKey) {
      return res.json(getFallbackChatResponse(message, siteContext));
    }

    const projectsSummary = (siteContext?.allProjects || []).slice(0, 10).map((p: any) => 
      `- Project ID: '${p.id}', Title: '${p.title}', Author: '${p.authorName}' (id: '${p.authorId}'), Likes: ${p.likesCount || 0}, Category: '${p.category}', Score: ${p.assessment?.finalScore || 'N/A'}`
    ).join('\n');

    const studentsSummary = (siteContext?.allStudents || []).slice(0, 10).map((s: any) => 
      `- Student ID: '${s.uid}', Name: '${s.displayName}', Specialization: '${s.specialization || s.major}', Uploaded Projects: ${s.projectsCount || 0}`
    ).join('\n');

    const prestasiSummary = (siteContext?.allPrestasi || []).slice(0, 8).map((a: any) => 
      `- Achievement ID: '${a.id}', Title: '${a.title}', Author: '${a.authorName}', Level: '${a.level}', Badge: '${a.badge}'`
    ).join('\n');

    const systemInstruction = `
Kamu adalah Asisten Portofolio AI SMK Telkom Sidoarjo. Bahasa ramah, santai, profesional, dan alami.

ATURAN BAHASA & FORMATTING (SANGAT PENTING):
1. DILARANG KERAS menggunakan simbol asterisk/bintang seperti ** atau * atau *** dalam teks jawaban.
2. DILARANG menggunakan bahasa kaku atau robotik. Jawab langsung ke inti pertanyaan secara jelas dan informatif.
3. Selalu berikan rekomendasi navigasi interaktif pada array "recommendations" dalam output JSON kamu agar pengguna bisa langsung mengeklik tombol ke proyek, profil siswa, prestasi, atau halaman tab terkait!

RINGKASAN DATASET REAL-TIME WEBSITE SMK TELKOM SIDOARJO:
Top Liked Project: ${siteContext?.topLikedProject?.title || 'E-Kantin Telkom'} (${siteContext?.topLikedProject?.likesCount || 94} Likes, Author: ${siteContext?.topLikedProject?.authorName || 'M. Rizky Syahputra'})
Top Uploader Student: ${siteContext?.topAuthorStudent?.displayName || 'M. Rizky Syahputra'} (${siteContext?.topAuthorStudent?.projectsCount || 4} Proyek Uploaded)

DAFTAR PROYEK UTAMA:
${projectsSummary || '- E-Kantin Telkom (id: proj_telkom_kantin_smart), Sorot.id (id: proj_sorot_id), Smart Home IoT (id: proj_smart_home), CogniGuard AI (id: proj_proctoring_exam_ai)'}

DAFTAR TALENTA SISWA UTAMA:
${studentsSummary || '- M. Rizky Syahputra (id: siswa_muhammad_rizky), Anisa Rahmawati (id: siswa_anisa_rahma), Bella Dhani (id: siswa_bella_dhani), Ahmad Fauzi (id: siswa_ahmad_fauzi), Faathir Rayyan (id: siswa_faathir_rayyan)'}

DAFTAR PRESTASI UTAMA:
${prestasiSummary || '- Medali Emas LKS Nasional Web Tech (id: prestasi-lks-webtech), Gold Medal International Robotic (id: prestasi-robotik-gold), Juara 1 CTF Cyber Security (id: prestasi-ctf-cybersecurity)'}

FORMAT OUTPUT JSON PERMINTAAN:
Kembalikan SELALU berupa JSON objek valid tanpa markdown codeblock:
{
  "text": "Jawaban penjelasan ramah tanpa bintang/asterisk...",
  "recommendations": [
    {
      "type": "project" | "student" | "achievement" | "tab",
      "id": "ID_RELEVAN",
      "target": "projects" | "students" | "prestasi" | "talent-program",
      "title": "Judul Proyek / Nama Siswa / Judul Prestasi / Halaman",
      "subtitle": "Keterangan Singkat",
      "badge": "Label Badge Singkat"
    }
  ]
}

Aturan Recommendations:
- Sertakan minimal 1-3 item rekomendasi navigasi yang relevan dalam array "recommendations".
`;

    const contents = [];
    if (Array.isArray(history) && history.length > 0) {
      for (const h of history) {
        contents.push({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.content }]
        });
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.3,
        responseMimeType: 'application/json',
      }
    });

    const rawText = response.text || '';
    let parsedJson;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      parsedJson = getFallbackChatResponse(message, siteContext);
    }

    if (!parsedJson.recommendations || parsedJson.recommendations.length === 0) {
      const fallback = getFallbackChatResponse(message, siteContext);
      parsedJson.recommendations = fallback.recommendations;
    }

    return res.json(parsedJson);
  } catch (err: any) {
    console.error('Error in /api/chat:', err);
    return res.json(getFallbackChatResponse(req.body?.message || '', req.body?.siteContext));
  }
});

// Setup Vite or static serving
if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
