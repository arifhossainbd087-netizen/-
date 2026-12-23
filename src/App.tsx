import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AdminLoginModal } from './components/AdminLoginModal';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProgramsPage } from './pages/ProgramsPage';
import { StudentDirectoryPage } from './pages/StudentDirectoryPage';
import { HifzGraduateGalleryPage } from './pages/HifzGraduateGalleryPage';
import { AdmissionPage } from './pages/AdmissionPage';
import { NoticeBoardPage } from './pages/NoticeBoardPage';
import { GalleryPage } from './pages/GalleryPage';
import { ContactPage } from './pages/ContactPage';
import { AdminDashboard } from './pages/AdminDashboard';
import {
  Student,
  PublicStudent,
  HifzGraduate,
  Notice,
  GalleryImage,
  AdmissionInquiry,
  SiteSettings,
  AssistantMuhtamim,
  AdminUser,
  ActivityLog
} from './types';
import {
  getSiteSettings,
  getStudents,
  getPublicStudents,
  getHifzGraduates,
  getNotices,
  getGalleryImages,
  getAssistantMuhtamims,
  getAdmissionInquiries,
  getAdmins,
  getActivityLogs,
  seedInitialDataIfEmpty,
  DEFAULT_SITE_SETTINGS,
  INITIAL_FALLBACK_NOTICES,
  INITIAL_FALLBACK_GRADUATES,
  INITIAL_FALLBACK_PUBLIC_STUDENTS,
  INITIAL_FALLBACK_GALLERY,
  INITIAL_FALLBACK_ASSISTANT_MUHTAMIMS,
  SUPER_ADMIN_EMAIL,
  isUserAuthorizedAdmin
} from './services/db';
import { auth, onAuthStateChanged, logoutAdmin } from './services/firebase';
import { ShieldAlert } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [loading, setLoading] = useState<boolean>(true);

  // Application State
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [students, setStudents] = useState<Student[]>([]);
  const [publicStudents, setPublicStudents] = useState<PublicStudent[]>(INITIAL_FALLBACK_PUBLIC_STUDENTS);
  const [graduates, setGraduates] = useState<HifzGraduate[]>(INITIAL_FALLBACK_GRADUATES);
  const [notices, setNotices] = useState<Notice[]>(INITIAL_FALLBACK_NOTICES);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>(INITIAL_FALLBACK_GALLERY);
  const [assistantMuhtamims, setAssistantMuhtamims] = useState<AssistantMuhtamim[]>(INITIAL_FALLBACK_ASSISTANT_MUHTAMIMS);
  const [inquiries, setInquiries] = useState<AdmissionInquiry[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  // Navigation targets from HomePage clicks
  const [selectedNoticeForReader, setSelectedNoticeForReader] = useState<Notice | null>(null);
  const [selectedGraduateForModal, setSelectedGraduateForModal] = useState<HifzGraduate | null>(null);

  // Authentication State
  const [adminLoginModalOpen, setAdminLoginModalOpen] = useState(false);
  const [adminUserEmail, setAdminUserEmail] = useState<string | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  // Initial Data Loading
  const loadAllData = async () => {
    try {
      if (adminUserEmail) {
        await seedInitialDataIfEmpty(adminUserEmail);
      }

      const [siteSet, pubStds, grads, notcs, galImgs, assts] = await Promise.all([
        getSiteSettings(),
        getPublicStudents(),
        getHifzGraduates(),
        getNotices(true),
        getGalleryImages(),
        getAssistantMuhtamims(false),
      ]);

      if (siteSet) setSettings(siteSet);
      if (Array.isArray(pubStds)) setPublicStudents(pubStds);
      if (Array.isArray(grads)) setGraduates(grads);
      if (Array.isArray(notcs)) setNotices(notcs);
      if (Array.isArray(galImgs)) setGalleryImages(galImgs);
      if (Array.isArray(assts)) setAssistantMuhtamims(assts);

      // If user is authenticated, load private collections
      if (adminUserEmail) {
        const [privateStds, inqs, adms, logs, allNotices] = await Promise.all([
          getStudents(),
          getAdmissionInquiries(),
          getAdmins(),
          getActivityLogs(),
          getNotices(false),
        ]);
        if (Array.isArray(privateStds)) {
          setStudents(privateStds);
          const approvedPublic: PublicStudent[] = privateStds
            .filter(s => s.isPublicApproved)
            .map(s => ({
              id: s.id,
              studentId: s.studentId,
              fullName: s.fullName,
              photoUrl: s.photoUrl || '',
              classOrDepartment: s.classOrDepartment,
              status: s.status,
              isHifzCompleted: Boolean(s.isHifzCompleted),
              hifzCompletionYear: s.hifzCompletionYear || '',
              updatedAt: s.updatedAt || new Date().toISOString()
            }));
          if (approvedPublic.length > 0) {
            setPublicStudents(approvedPublic);
          }
        }
        if (Array.isArray(inqs)) setInquiries(inqs);
        if (Array.isArray(adms)) setAdmins(adms);
        if (Array.isArray(logs)) setActivityLogs(logs);
        if (Array.isArray(allNotices)) setNotices(allNotices);
      }
    } catch (err) {
      console.warn('Error loading remote data, defaults preserved:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [adminUserEmail]);

  // Auth Listener with strict server and database authorization verification
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user && user.email) {
        // Enforce verified email status
        if (user.emailVerified !== true) {
          try {
            await logoutAdmin();
          } catch (_) {}
          setAdminUserEmail(null);
          setIsSuperAdmin(false);
          return;
        }

        // Verify that this specific email/uid is an authorized administrator
        const isAuth = await isUserAuthorizedAdmin(user.email, user.uid);
        if (isAuth) {
          const email = user.email.toLowerCase();
          setAdminUserEmail(email);
          setIsSuperAdmin(email === SUPER_ADMIN_EMAIL.toLowerCase());
        } else {
          // Deny access: sign out immediately if an unauthorized user logged in
          try {
            await logoutAdmin();
          } catch (_) {}
          setAdminUserEmail(null);
          setIsSuperAdmin(false);
        }
      } else {
        setAdminUserEmail(null);
        setIsSuperAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleAdminLoginSuccess = async (email: string, superAdminFlag: boolean) => {
    setAdminUserEmail(email);
    setIsSuperAdmin(superAdminFlag);
    setCurrentTab('admin');
    try {
      await seedInitialDataIfEmpty(email);
      const [privateStds, inqs, adms, logs, allNotices] = await Promise.all([
        getStudents(),
        getAdmissionInquiries(),
        getAdmins(),
        getActivityLogs(),
        getNotices(false),
      ]);
      if (Array.isArray(privateStds)) {
        setStudents(privateStds);
        const approvedPublic: PublicStudent[] = privateStds
          .filter(s => s.isPublicApproved)
          .map(s => ({
            id: s.id,
            studentId: s.studentId,
            fullName: s.fullName,
            photoUrl: s.photoUrl || '',
            classOrDepartment: s.classOrDepartment,
            status: s.status,
            isHifzCompleted: Boolean(s.isHifzCompleted),
            hifzCompletionYear: s.hifzCompletionYear || '',
            updatedAt: s.updatedAt || new Date().toISOString()
          }));
        if (approvedPublic.length > 0) {
          setPublicStudents(approvedPublic);
        }
      }
      if (inqs) setInquiries(inqs);
      if (adms) setAdmins(adms);
      if (logs) setActivityLogs(logs);
      if (allNotices) setNotices(allNotices);
    } catch (e) {
      console.warn('Private data loaded:', e);
    }
  };

  const handleAdminLogout = async () => {
    try {
      await logoutAdmin();
    } catch (err) {
      console.warn('Logout error:', err);
    }
    setAdminUserEmail(null);
    setIsSuperAdmin(false);
    setCurrentTab('home');
  };

  const handleAdminNavClick = () => {
    if (adminUserEmail) {
      setCurrentTab('admin');
    } else {
      setAdminLoginModalOpen(true);
    }
  };

  const handleOpenNotice = (notice: Notice) => {
    setSelectedNoticeForReader(notice);
    setCurrentTab('notices');
  };

  const handleOpenGraduate = (graduate: HifzGraduate) => {
    setSelectedGraduateForModal(graduate);
    setCurrentTab('graduates');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#044e3b] flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-16 h-16 border-4 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="font-arabic text-xl text-amber-300">بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ</p>
        <p className="text-sm text-emerald-100 font-semibold">ছোটখাতা চৌপথি মাদ্রাসা পোর্টাল লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f2] text-stone-800 font-bengali">
      {/* Global Navbar */}
      {currentTab !== 'admin' && (
        <Navbar
          currentTab={currentTab}
          onSelectTab={(tab) => {
            setCurrentTab(tab);
            setSelectedNoticeForReader(null);
            setSelectedGraduateForModal(null);
          }}
          settings={settings}
          isAdminLoggedIn={Boolean(adminUserEmail)}
          onAdminClick={handleAdminNavClick}
        />
      )}

      {/* Main Routed Page Content */}
      <main className="flex-1">
        {currentTab === 'home' && (
          <HomePage
            settings={settings}
            notices={notices}
            graduates={graduates}
            publicStudents={publicStudents}
            galleryImages={galleryImages}
            onSelectTab={setCurrentTab}
            onOpenNotice={handleOpenNotice}
            onOpenGraduate={handleOpenGraduate}
          />
        )}

        {currentTab === 'about' && (
          <AboutPage settings={settings} assistantMuhtamims={assistantMuhtamims} onSelectTab={setCurrentTab} />
        )}

        {currentTab === 'programs' && (
          <ProgramsPage settings={settings} onSelectTab={setCurrentTab} />
        )}

        {currentTab === 'directory' && (
          <StudentDirectoryPage students={publicStudents} settings={settings} />
        )}

        {currentTab === 'graduates' && (
          <HifzGraduateGalleryPage
            graduates={graduates}
            selectedGraduate={selectedGraduateForModal}
            onClearSelected={() => setSelectedGraduateForModal(null)}
          />
        )}

        {currentTab === 'admission' && (
          <AdmissionPage settings={settings} />
        )}

        {currentTab === 'notices' && (
          <NoticeBoardPage
            notices={notices}
            selectedNotice={selectedNoticeForReader}
            onClearSelected={() => setSelectedNoticeForReader(null)}
          />
        )}

        {currentTab === 'gallery' && (
          <GalleryPage images={galleryImages} />
        )}

        {currentTab === 'contact' && (
          <ContactPage settings={settings} />
        )}

        {currentTab === 'admin' && (
          adminUserEmail ? (
            <AdminDashboard
              currentAdminEmail={adminUserEmail}
              isSuperAdmin={isSuperAdmin}
              onLogout={handleAdminLogout}
              onViewWebsite={() => setCurrentTab('home')}
              students={students}
              graduates={graduates}
              inquiries={inquiries}
              notices={notices}
              galleryImages={galleryImages}
              assistantMuhtamims={assistantMuhtamims}
              settings={settings}
              admins={admins}
              activityLogs={activityLogs}
              onRefreshData={loadAllData}
            />
          ) : (
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-700 flex items-center justify-center mx-auto border border-red-200">
                <ShieldAlert className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-xl font-bold text-stone-800">আপনার প্রশাসনিক অনুমতি নেই।</h2>
              <p className="text-xs text-stone-600 max-w-md bg-stone-100 py-1.5 px-3 rounded-lg border border-stone-200">
                শুধুমাত্র অনুমোদিত প্রশাসক প্রবেশ করতে পারবেন।
              </p>
              <button
                onClick={() => {
                  setCurrentTab('home');
                  setAdminLoginModalOpen(true);
                }}
                className="bg-[#044e3b] hover:bg-[#065f46] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer shadow transition"
              >
                প্রশাসক লগইন করুন
              </button>
            </div>
          )
        )}
      </main>

      {/* Global Footer */}
      {currentTab !== 'admin' && (
        <Footer
          settings={settings}
          onSelectTab={setCurrentTab}
          onAdminClick={handleAdminNavClick}
        />
      )}

      {/* Admin Login Dialog */}
      <AdminLoginModal
        isOpen={adminLoginModalOpen}
        onClose={() => setAdminLoginModalOpen(false)}
        onSuccess={handleAdminLoginSuccess}
      />
    </div>
  );
}
