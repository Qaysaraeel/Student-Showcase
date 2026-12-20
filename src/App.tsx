import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProjectProvider, useProjects } from './context/ProjectContext';
import { AchievementProvider, useAchievements } from './context/AchievementContext';
import { Navbar, NavPageTab } from './components/Navbar';
import { HeroShowcase } from './components/HeroShowcase';
import { PopularProjectsSection } from './components/PopularProjectsSection';
import { ShowcaseGallery } from './components/ShowcaseGallery';
import { StudentTalentGrid } from './components/StudentTalentGrid';
import { DigitalTalentProgram, MASTER_DTP_TRACKS } from './components/DigitalTalentProgram';
import { StudentPrestasiSection, PrestasiItem } from './components/StudentPrestasiSection';
import { Footer } from './components/Footer';
import { SchoolBirds } from './components/SchoolBirds';
import { StudentWorkspace } from './components/StudentWorkspace';
import { TeacherPortal } from './components/TeacherPortal';
import { AdminConsole } from './components/AdminConsole';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { PrestasiDetailPage } from './components/PrestasiDetailPage';
import { LoginPage } from './components/LoginPage';
import { StudentProfilePage } from './components/StudentProfilePage';
import { StudentProfileCVModal } from './components/StudentProfileCVModal';
import { ReportCardModal } from './components/ReportCardModal';
import { AIChatbotWidget } from './components/AIChatbotWidget';
import { Project, UserProfile } from './types';
import { ChangePasswordPage } from './components/ChangePasswordPage';
import { useStudents } from './context/useStudents';

function MainApp() {
  const { userProfile, activePersona } = useAuth();
  const { projects } = useProjects();
  const students = useStudents();
  const { achievements, addAchievement, updateAchievement } = useAchievements();

  // Navigation pages: 'beranda' (default) | 'projects' | 'students' | 'talent-program' | internal workspaces
  const [currentTab, setCurrentTab] = useState<NavPageTab>('beranda');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Modals & detail view state
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<UserProfile | null>(null);
  const [selectedPrestasi, setSelectedPrestasi] = useState<PrestasiItem | null>(null);
  const [reportCardProject, setReportCardProject] = useState<Project | null>(null);
  const [cvUser, setCvUser] = useState<UserProfile | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState<boolean>(false);

  // Prestasi State synced with Firestore
  const prestasiList: PrestasiItem[] = achievements.map(a => ({
    id: a.id,
    title: a.title,
    badge: (a.badge || a.level || 'NASIONAL').toUpperCase(),
    category: a.category || 'Software Developer',
    level: (a.level as any) || 'Nasional',
    date: a.date || `${a.year || '2024'}`,
    authorName: a.authorName || 'Siswa SMK Telkom',
    authorClass: a.authorClass || 'XII SIJA 1',
    authorId: a.authorId,
    image: a.certImageUrl || a.certUrl || 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=800',
    description: a.description || '',
    fullContent: a.fullContent || a.description,
    highlights: a.highlights || [`Kategori ${a.category}`, `Penyelenggara: ${a.organizer}`],
    organizer: a.organizer,
    mentor: a.mentor,
    verifiedBy: a.verifiedBy,
    revisionNotes: a.revisionNotes,
    status: a.status,
    tags: a.tags || ['#PrestasiSiswa', '#SMKTelkomSidoarjo'],
    likesCount: a.likesCount || 10,
    teamMembers: a.teamMembers || []
  }));

  const handleAddPrestasi = async (newPrestasi: PrestasiItem) => {
    await addAchievement({
      id: newPrestasi.id,
      title: newPrestasi.title,
      category: newPrestasi.category,
      level: newPrestasi.level,
      badge: newPrestasi.badge,
      date: newPrestasi.date,
      authorName: newPrestasi.authorName,
      authorClass: newPrestasi.authorClass,
      authorId: newPrestasi.authorId,
      certImageUrl: newPrestasi.image,
      certUrl: newPrestasi.image,
      description: newPrestasi.description,
      organizer: newPrestasi.organizer,
      mentor: newPrestasi.mentor,
      tags: newPrestasi.tags,
      teamMembers: newPrestasi.teamMembers,
      status: newPrestasi.status || 'in_review'
    });
  };

  // Determine current hero showcase project

  const handleOpenAuthorProfile = (authorId: string) => {
    const foundUser = students.find(u => u.uid === authorId);
    if (!foundUser) return; // never open someone else's profile as a fallback
    setSelectedStudent(foundUser);
    setSelectedProject(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectStudent = (student: UserProfile) => {
    setSelectedStudent(student);
    setSelectedProject(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: NavPageTab) => {
    setSelectedProject(null);
    setSelectedStudent(null);
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProject = (proj: Project) => {
    setSelectedProject(proj);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [selectedDtpCode, setSelectedDtpCode] = useState<string>('VCD');

  const handleSelectDtpCategory = (code: string) => {
    setSelectedDtpCode(code);
    setSelectedProject(null);
    setSelectedStudent(null);

    setCurrentTab('talent-program');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateExplore = (type: 'projects' | 'students') => {
    setSelectedProject(null);
    setSelectedStudent(null);
    setCurrentTab(type);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Admin-issued initial password must be replaced before using the app.
  if (userProfile?.mustChangePassword) return <ChangePasswordPage />;

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col font-sans selection:bg-brand selection:text-white">
      
      {/* Floating Top Navigation Bar with Dedicated Page Links */}
      {currentTab !== 'login' && currentTab !== 'workspace' && currentTab !== 'submit-project' && currentTab !== 'assessment' && currentTab !== 'admin' && currentTab !== 'ai-chat' && (
        <Navbar
          currentTab={currentTab}
          setCurrentTab={handleTabChange}
          onOpenSubmitModal={() => handleTabChange('submit-project')}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenCVModal={(u?: UserProfile) => setCvUser(u || activePersona)}
          onSelectDtpCategory={handleSelectDtpCategory}
        />
      )}

      {/* Main Content Pages */}
      <main className="flex-1 bg-white">
        
        {/* DEDICATED STUDENT WORKSPACE VIEW FOR SUBMIT PROJECT */}
        {currentTab === 'submit-project' || isSubmitModalOpen ? (
          <StudentWorkspace
            initialSubView="submit-project"
            onOpenSubmitModal={() => handleTabChange('submit-project')}
            onSelectProject={(proj) => setSelectedProject(proj)}
            onOpenReportCard={(proj) => setReportCardProject(proj)}
            onOpenCVModal={(u?: UserProfile) => setCvUser(u || activePersona)}
            onNavigateTab={handleTabChange}
          />
        ) : currentTab === 'login' ? (
          <LoginPage
            onNavigateTab={handleTabChange}
            onBack={() => handleTabChange('beranda')}
          />
        ) : selectedProject ? (
          <ProjectDetailPage
            project={selectedProject}
            allProjects={projects}
            onBack={() => {
              setSelectedProject(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectProject={handleSelectProject}
            onOpenReportCard={(proj) => setReportCardProject(proj)}
            onOpenAuthorProfile={handleOpenAuthorProfile}
            onNavigateTab={handleTabChange}
            onOpenAuth={() => handleTabChange('login')}
          />
        ) : selectedStudent ? (
          <StudentProfilePage
            student={selectedStudent}
            allProjects={projects}
            allPrestasi={prestasiList}
            onBack={() => {
              setSelectedStudent(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCVModal={(u) => setCvUser(u)}
            onSelectProject={handleSelectProject}
            onSelectPrestasi={(item) => setSelectedPrestasi(item)}
            onNavigateTab={handleTabChange}
            onOpenAuth={() => handleTabChange('login')}
            onAddPrestasi={handleAddPrestasi}
            currentUser={userProfile}
          />
        ) : (
          <>
        {currentTab === 'beranda' && (
          <>
            <HeroShowcase
              onSelectProject={(proj) => setSelectedProject(proj)}
              onOpenReportCard={(proj) => setReportCardProject(proj)}
              onNavigateExplore={handleNavigateExplore}
              approvedCount={projects.filter((p) => p.status === 'approved').length}
            />
            
            {/* 3 PROYEK TERPOPULER (Matching exact Figma design) */}
            <PopularProjectsSection
              projects={projects}
              onSelectProject={(proj) => setSelectedProject(proj)}
              onOpenAuthorProfile={handleOpenAuthorProfile}
              onNavigateAllProjects={() => {
                setCurrentTab('projects');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            <StudentTalentGrid
              onOpenCVModal={(u) => setCvUser(u)}
              onSelectStudent={handleSelectStudent}
              projects={projects}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              isHomepagePreview={true}
              onNavigateToFullPage={() => {
                setCurrentTab('students');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onSelectProject={(proj) => setSelectedProject(proj)}
              onNavigateToProjects={() => {
                setCurrentTab('projects');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* SECTION PRESTASI SISWA (Berada di bawah Section Kontributor Proyek Terpopuler) */}
            <StudentPrestasiSection
              onOpenAuthorProfile={handleOpenAuthorProfile}
              isFullPage={false}
              onNavigateToFullPage={() => {
                setCurrentTab('prestasi');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateTab={handleTabChange}
              onOpenAuth={() => handleTabChange('login')}
              prestasiList={prestasiList}
              onAddPrestasi={handleAddPrestasi}
              currentUser={activePersona}
            />

            <DigitalTalentProgram
              selectedCategoryCode={selectedDtpCode}
              onSelectTrack={handleSelectDtpCategory}
              onExploreProjects={() => {
                setCurrentTab('projects');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onExploreStudents={() => {
                setCurrentTab('students');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}

        {/* 2. HALAMAN PROJECT SISWA (DEDICATED FULL PAGE) */}
        {currentTab === 'projects' && (
          <div>
            <ShowcaseGallery
              projects={projects}
              onSelectProject={(proj) => setSelectedProject(proj)}
              onOpenReportCard={(proj) => setReportCardProject(proj)}
              onOpenAuthorProfile={handleOpenAuthorProfile}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              isHomepagePreview={false}
            />
            {/* Banner Gedung Sekolah SMK Telkom Sidoarjo (Full Image Above Footer) */}
            <div className="relative w-full overflow-hidden select-none mt-12 sm:mt-16">
              <img 
                src="/assets/aistudio/magnific__bisakah-kamu-perluas-image-sekolah-smk-telkom-sido__54962_2_e370344b.png" 
                alt="Gedung SMK Telkom Sidoarjo & Siswa Upacara" 
                className="w-full h-auto block object-cover select-none"
              />
              <SchoolBirds />
            </div>
          </div>
        )}

        {/* 3. HALAMAN PROFIL SISWA (DEDICATED FULL PAGE) */}
        {currentTab === 'students' && (
          <div>
            <StudentTalentGrid
              onOpenCVModal={(u) => setCvUser(u)}
              onSelectStudent={handleSelectStudent}
              projects={projects}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              isHomepagePreview={false}
              onSelectProject={(proj) => setSelectedProject(proj)}
              onNavigateToProjects={() => {
                setCurrentTab('projects');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            {/* Banner Gedung Sekolah SMK Telkom Sidoarjo (Full Image Above Footer) */}
            <div className="relative w-full overflow-hidden select-none mt-12 sm:mt-16">
              <img 
                src="/assets/aistudio/magnific__bisakah-kamu-perluas-image-sekolah-smk-telkom-sido__54962_2_e370344b.png" 
                alt="Gedung SMK Telkom Sidoarjo & Siswa Upacara" 
                className="w-full h-auto block object-cover select-none"
              />
              <SchoolBirds />
            </div>
          </div>
        )}

        {/* 4. HALAMAN PRESTASI SISWA (DEDICATED FULL PAGE) */}
        {currentTab === 'prestasi' && (
          <div>
            <StudentPrestasiSection
              onOpenAuthorProfile={handleOpenAuthorProfile}
              isFullPage={true}
              onNavigateTab={handleTabChange}
              onOpenAuth={() => handleTabChange('login')}
              prestasiList={prestasiList}
              onAddPrestasi={handleAddPrestasi}
              currentUser={activePersona}
            />
            {/* Banner Gedung Sekolah SMK Telkom Sidoarjo (Full Image Above Footer) */}
            <div className="relative w-full overflow-hidden select-none mt-12 sm:mt-16">
              <img 
                src="/assets/aistudio/magnific__bisakah-kamu-perluas-image-sekolah-smk-telkom-sido__54962_2_e370344b.png" 
                alt="Gedung SMK Telkom Sidoarjo & Siswa Upacara" 
                className="w-full h-auto block object-cover select-none"
              />
              <SchoolBirds />
            </div>
          </div>
        )}

        {/* 5. HALAMAN DIGITAL TALENT PROGRAM (DEDICATED FULL PAGE) */}
        {currentTab === 'talent-program' && (
          <div>
            <DigitalTalentProgram
              isFullPage={true}
              selectedCategoryCode={selectedDtpCode}
              projects={projects}
              onSelectProject={(proj) => setSelectedProject(proj)}
              onExploreProjects={() => {
                setCurrentTab('projects');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onExploreStudents={() => {
                setCurrentTab('students');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            {/* Banner Gedung Sekolah SMK Telkom Sidoarjo (Full Image Above Footer) */}
            <div className="relative w-full overflow-hidden select-none mt-12 sm:mt-16">
              <img 
                src="/assets/aistudio/magnific__bisakah-kamu-perluas-image-sekolah-smk-telkom-sido__54962_2_e370344b.png" 
                alt="Gedung SMK Telkom Sidoarjo & Siswa Upacara" 
                className="w-full h-auto block object-cover select-none"
              />
              <SchoolBirds />
            </div>
          </div>
        )}



        {/* 5. INTERNAL WORKSPACES */}
        {currentTab === 'workspace' && (
          <StudentWorkspace
            onOpenSubmitModal={() => handleTabChange('submit-project')}
            onSelectProject={(proj) => setSelectedProject(proj)}
            onOpenReportCard={(proj) => setReportCardProject(proj)}
            onOpenCVModal={(u?: UserProfile) => setCvUser(u || activePersona)}
            onNavigateTab={handleTabChange}
          />
        )}

        {currentTab === 'assessment' && (
          <TeacherPortal
            onOpenReportCard={(proj) => setReportCardProject(proj)}
            onSelectProject={(proj) => setSelectedProject(proj)}
            onNavigateTab={handleTabChange}
            onSelectStudent={handleSelectStudent}
          />
        )}

        {currentTab === 'admin' && (
          <AdminConsole
            onSelectProject={(proj) => setSelectedProject(proj)}
            onOpenReportCard={(proj) => setReportCardProject(proj)}
            onNavigateTab={handleTabChange}
            prestasiList={prestasiList}
            onSelectPrestasi={(item) => setSelectedPrestasi(item)}
          />
        )}
          </>
        )}
      </main>

      {/* Footer matching reference design */}
      {currentTab !== 'login' && currentTab !== 'workspace' && currentTab !== 'submit-project' && currentTab !== 'assessment' && currentTab !== 'admin' && !selectedStudent && (
        <Footer
          onNavigateTab={handleTabChange}
          onOpenAuth={() => handleTabChange('login')}
        />
      )}

      {/* Modals Layer */}
      <ReportCardModal
        project={reportCardProject}
        onClose={() => setReportCardProject(null)}
      />

      <StudentProfileCVModal
        user={cvUser}
        onClose={() => setCvUser(null)}
        onSelectProject={(proj) => {
          setCvUser(null);
          setSelectedProject(proj);
        }}
      />

      {/* Global Prestasi Detail Modal / Page */}
      {selectedPrestasi && (
        <PrestasiDetailPage
          prestasi={selectedPrestasi}
          allPrestasi={prestasiList}
          onBack={() => {
            setSelectedPrestasi(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSelectPrestasi={(item) => {
            setSelectedPrestasi(item);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenAuthorProfile={handleOpenAuthorProfile}
          onNavigateTab={handleTabChange}
          onOpenAuth={() => handleTabChange('login')}
        />
      )}

      {/* Floating AI Assistant Chatbot Widget; signed-in students get their pixel agent in the dashboard instead */}
      {!(userProfile?.role === 'siswa' && (currentTab === 'workspace' || currentTab === 'submit-project')) && (
      <AIChatbotWidget
        onSelectStudent={handleSelectStudent}
        onSelectProject={handleSelectProject}
        onSelectPrestasi={(item) => {
          setSelectedPrestasi(item);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateTab={handleTabChange}
        allStudents={students}
        allProjects={projects}
        allPrestasi={prestasiList}
        page={(() => {
          if (selectedProject) return { tab: currentTab, kind: 'project' as const, id: selectedProject.id, label: selectedProject.title };
          if (selectedPrestasi) return { tab: currentTab, kind: 'prestasi' as const, id: selectedPrestasi.id, label: selectedPrestasi.title };
          if (selectedStudent) return { tab: currentTab, kind: 'student' as const, id: selectedStudent.uid, label: selectedStudent.displayName };
          const dtp = currentTab === 'talent-program' && MASTER_DTP_TRACKS.find((t) => t.code === selectedDtpCode);
          if (dtp) return { tab: currentTab, kind: 'dtp' as const, id: dtp.code, label: `${dtp.titleFirst} ${dtp.titleSecond}` };
          return { tab: currentTab };
        })()}
      />
      )}

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ProjectProvider>
        <AchievementProvider>
          <MainApp />
        </AchievementProvider>
      </ProjectProvider>
    </AuthProvider>
  );
}
