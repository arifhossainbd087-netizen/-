import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Student,
  HifzGraduate,
  AdmissionInquiry,
  Notice,
  GalleryImage,
  SiteSettings,
  EducationDepartment,
  CommitteeMember,
  AssistantMuhtamim,
  AdminUser,
  ActivityLog,
  StudentStatus
} from '../types';
import {
  addStudent,
  updateStudent,
  deleteStudent,
  addHifzGraduate,
  updateHifzGraduate,
  deleteHifzGraduate,
  updateInquiryStatus,
  deleteAdmissionInquiry,
  addNotice,
  updateNotice,
  deleteNotice,
  addGalleryImage,
  deleteGalleryImage,
  updateSiteSettings,
  addAssistantMuhtamim,
  updateAssistantMuhtamim,
  deleteAssistantMuhtamim,
  deleteCommitteeMember,
  addAdminUser,
  removeAdminUser,
  SUPER_ADMIN_EMAIL,
  DEFAULT_HERO_BANNER_URL,
  DEFAULT_COMMITTEE_MEMBERS
} from '../services/db';
import { compressAndResizeImage } from '../services/imageUtils';
import { uploadAndPersistImage, deleteStoredImage } from '../services/imageStorage';
import { StoredImage } from '../components/StoredImage';
import { MadrasaLogo } from '../components/MadrasaLogo';
import { PrintableIdCard } from '../components/PrintableIdCard';
import {
  LayoutDashboard,
  Users,
  Award,
  BookOpen,
  Bell,
  Image as ImageIcon,
  Settings,
  ShieldCheck,
  Download,
  Upload,
  History,
  LogOut,
  Plus,
  Edit2,
  Trash2,
  Search,
  Eye,
  CheckCircle2,
  AlertTriangle,
  X,
  CreditCard,
  UserPlus,
  FileSpreadsheet,
  Calendar,
  Lock,
  BarChart3,
  Printer,
  RotateCcw,
  MapPin,
  Sparkles,
  GraduationCap,
  ArrowUp,
  ArrowDown,
  EyeOff,
  UserCheck,
  Briefcase,
  Phone,
  Loader2
} from 'lucide-react';

interface AdminDashboardProps {
  currentAdminEmail: string;
  isSuperAdmin: boolean;
  onLogout: () => void;
  onViewWebsite?: () => void;
  students: Student[];
  graduates: HifzGraduate[];
  inquiries: AdmissionInquiry[];
  notices: Notice[];
  galleryImages: GalleryImage[];
  settings: SiteSettings;
  assistantMuhtamims?: AssistantMuhtamim[];
  admins: AdminUser[];
  activityLogs: ActivityLog[];
  onRefreshData: () => Promise<void>;
}

export type AdminModuleType =
  | 'overview'
  | 'banner'
  | 'students'
  | 'idcard'
  | 'graduates'
  | 'inquiries'
  | 'notices'
  | 'gallery'
  | 'reports'
  | 'committee'
  | 'settings'
  | 'admins'
  | 'backup'
  | 'logs';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentAdminEmail,
  isSuperAdmin,
  onLogout,
  onViewWebsite,
  students,
  graduates,
  inquiries,
  notices,
  galleryImages,
  settings,
  assistantMuhtamims = [],
  admins,
  activityLogs,
  onRefreshData
}) => {
  // Navigation active tab inside dashboard
  const [activeModule, setActiveModule] = useState<AdminModuleType>('overview');

  // Student Modals & Forms
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [idCardStudent, setIdCardStudent] = useState<Student | null>(null);
  const [idCardValidityYear, setIdCardValidityYear] = useState('২০২৪-২০২৫');
  const [idCardShowBlood, setIdCardShowBlood] = useState(true);
  const [idCardShowPhone, setIdCardShowPhone] = useState(false);
  const [studentForm, setStudentForm] = useState({
    studentId: '',
    fullName: '',
    photoUrl: '',
    bloodGroup: 'A+',
    classOrDepartment: settings.departments[0]?.name || 'হিফজুল কুরআন বিভাগ',
    fatherName: '',
    motherName: '',
    guardianPhone: '',
    fullAddress: '',
    admissionDate: new Date().toISOString().split('T')[0],
    dob: '',
    status: 'active' as StudentStatus,
    isHifzCompleted: false,
    hifzCompletionYear: '',
    achievementDetails: '',
    isPublicApproved: true,
    isCardApproved: true
  });

  // Notice Form
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null);
  const [noticeForm, setNoticeForm] = useState({
    title: '',
    content: '',
    publishDate: new Date().toISOString().split('T')[0],
    isImportant: false,
    isPublished: true,
    attachmentUrl: ''
  });

  // Graduate Form
  const [graduateModalOpen, setGraduateModalOpen] = useState(false);
  const [editingGraduate, setEditingGraduate] = useState<HifzGraduate | null>(null);
  const [graduateForm, setGraduateForm] = useState({
    fullName: '',
    studentId: '',
    photoUrl: '',
    completionYear: String(new Date().getFullYear()),
    certificateUrl: '',
    biography: '',
    isVerified: true
  });

  // Gallery Form
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'academic' as GalleryImage['category'],
    imageUrl: '',
    caption: '',
    orderIndex: galleryImages.length + 1
  });

  // Settings State
  const [settingsForm, setSettingsForm] = useState<SiteSettings>({ ...settings });

  // Homepage Hero Banner State
  const bannerFileInputRef = useRef<HTMLInputElement>(null);
  const [bannerForm, setBannerForm] = useState({
    heroBannerUrl: settings.heroBannerUrl || DEFAULT_HERO_BANNER_URL,
    madrasaName: settings.heroTitle || settings.madrasaName || 'ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা',
    location: settings.heroLocation || settings.location || 'ডিমলা, নীলফামারী',
    slogan: settings.heroSubtitle || settings.slogan || 'পবিত্র কুরআনের আলোয় গড়ি সুন্দর জীবন'
  });
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState<string | null>(null);
  const [bannerProcessing, setBannerProcessing] = useState(false);

  // Muhtamim Profile State
  const muhtamimPhotoInputRef = useRef<HTMLInputElement>(null);
  const [muhtamimForm, setMuhtamimForm] = useState({
    name: settings.principalName || '',
    designation: settings.principalDesignation || 'মুহতামিম ও শায়খুল হাদীস',
    qualifications: settings.principalQualifications || '',
    bio: settings.principalBio || '',
    message: settings.principalMessage || '',
    photoUrl: settings.principalPhotoUrl || ''
  });

  // Committee Management State
  const committeePhotoInputRef = useRef<HTMLInputElement>(null);
  const [committeeModalOpen, setCommitteeModalOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<CommitteeMember | null>(null);
  const [deletingCommitteeMemberId, setDeletingCommitteeMemberId] = useState<string | null>(null);
  const [editingCommitteeMember, setEditingCommitteeMember] = useState<CommitteeMember | null>(null);
  const [committeeMemberForm, setCommitteeMemberForm] = useState<CommitteeMember>({
    id: '',
    name: '',
    designation: 'সদস্য',
    photoUrl: '',
    bio: '',
    phone: '',
    orderIndex: 1,
    isPublished: true
  });

  const activeCommitteeMembers: CommitteeMember[] = Array.isArray(settingsForm.committeeMembers)
    ? settingsForm.committeeMembers
    : (Array.isArray(settings.committeeMembers) ? settings.committeeMembers : DEFAULT_COMMITTEE_MEMBERS);

  // Assistant Muhtamims Management State (Independent separate database records)
  const asstPhotoInputRef = useRef<HTMLInputElement>(null);
  const [asstModalOpen, setAsstModalOpen] = useState(false);
  const [editingAsst, setEditingAsst] = useState<AssistantMuhtamim | null>(null);
  const [asstForm, setAsstForm] = useState<AssistantMuhtamim>({
    id: '',
    name: '',
    designation: 'সহকারী মুহতামিম',
    photoUrl: '',
    qualifications: '',
    bio: '',
    phone: '',
    orderIndex: 1,
    isPublished: true
  });

  // Track pending image files for permanent storage upload
  const [bannerPhotoFile, setBannerPhotoFile] = useState<File | null>(null);
  const [muhtamimPhotoFile, setMuhtamimPhotoFile] = useState<File | null>(null);
  const [committeePhotoFile, setCommitteePhotoFile] = useState<File | null>(null);
  const [asstPhotoFile, setAsstPhotoFile] = useState<File | null>(null);

  useEffect(() => {
    setSettingsForm({ ...settings });
    if (!bannerPhotoFile) {
      setBannerForm({
        heroBannerUrl: settings.heroBannerUrl || DEFAULT_HERO_BANNER_URL,
        madrasaName: settings.heroTitle || settings.madrasaName || 'ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা',
        location: settings.heroLocation || settings.location || 'ডিমলা, নীলফামারী',
        slogan: settings.heroSubtitle || settings.slogan || 'পবিত্র কুরআনের আলোয় গড়ি সুন্দর জীবন'
      });
    }
    if (!muhtamimPhotoFile) {
      setMuhtamimForm({
        name: settings.principalName || '',
        designation: settings.principalDesignation || 'মুহতামিম ও শায়খুল হাদীস',
        qualifications: settings.principalQualifications || '',
        bio: settings.principalBio || '',
        message: settings.principalMessage || '',
        photoUrl: settings.principalPhotoUrl || ''
      });
    }
  }, [settings, bannerPhotoFile, muhtamimPhotoFile]);

  // Admin Invite State
  const [adminInviteEmail, setAdminInviteEmail] = useState('');
  const [adminInviteName, setAdminInviteName] = useState('');
  const [adminInviteRole, setAdminInviteRole] = useState<'admin' | 'superadmin'>('admin');

  // Search & Filters in Student Management
  const [studentSearch, setStudentSearch] = useState('');
  const [studentFilterDept, setStudentFilterDept] = useState('all');
  const [studentFilterStatus, setStudentFilterStatus] = useState('all');

  // CSV Import State
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreviewRows, setCsvPreviewRows] = useState<any[]>([]);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const [importingCsv, setImportingCsv] = useState(false);

  // Status & Notifications
  const [actionLoading, setActionLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showNotification = (text: string, type: 'success' | 'error' = 'success') => {
    setStatusMessage({ text, type });
    setTimeout(() => setStatusMessage(null), 5000);
  };

  // ---------------- STUDENT HANDLERS ----------------
  const handleOpenAddStudent = () => {
    setEditingStudent(null);
    const nextNum = students.length + 1;
    const formattedId = `MDR-${new Date().getFullYear()}-${String(nextNum).padStart(3, '0')}`;
    setStudentForm({
      studentId: formattedId,
      fullName: '',
      photoUrl: '',
      bloodGroup: 'A+',
      classOrDepartment: settings.departments[0]?.name || 'হিফজুল কুরআন বিভাগ',
      fatherName: '',
      motherName: '',
      guardianPhone: '',
      fullAddress: '',
      admissionDate: new Date().toISOString().split('T')[0],
      dob: '',
      status: 'active',
      isHifzCompleted: false,
      hifzCompletionYear: '',
      achievementDetails: '',
      isPublicApproved: true,
      isCardApproved: true
    });
    setStudentModalOpen(true);
  };

  const handleOpenEditStudent = (student: Student) => {
    setEditingStudent(student);
    setStudentForm({
      studentId: student.studentId,
      fullName: student.fullName,
      photoUrl: student.photoUrl || '',
      bloodGroup: student.bloodGroup || 'A+',
      classOrDepartment: student.classOrDepartment,
      fatherName: student.fatherName || '',
      motherName: student.motherName || '',
      guardianPhone: student.guardianPhone,
      fullAddress: student.fullAddress || '',
      admissionDate: student.admissionDate || '',
      dob: student.dob || '',
      status: student.status,
      isHifzCompleted: Boolean(student.isHifzCompleted),
      hifzCompletionYear: student.hifzCompletionYear || '',
      achievementDetails: student.achievementDetails || '',
      isPublicApproved: student.isPublicApproved,
      isCardApproved: student.isCardApproved
    });
    setStudentModalOpen(true);
  };

  const handleStudentPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAndResizeImage(file, 500, 500, 0.85);
      setStudentForm(prev => ({ ...prev, photoUrl: compressed }));
    } catch (err: any) {
      showNotification(err.message || 'ছবি প্রক্রিয়া করতে সমস্যা হয়েছে', 'error');
    }
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentForm.fullName.trim() || !studentForm.studentId.trim() || !studentForm.guardianPhone.trim()) {
      showNotification('শিক্ষার্থীর নাম, আইডি এবং অভিভাবকের মোবাইল নম্বর আবশ্যক।', 'error');
      return;
    }

    try {
      setActionLoading(true);
      if (editingStudent) {
        await updateStudent({
          ...editingStudent,
          ...studentForm
        }, currentAdminEmail);
        showNotification(`শিক্ষার্থী "${studentForm.fullName}" এর তথ্য সফলভাবে আপডেট হয়েছে।`);
      } else {
        await addStudent({
          ...studentForm
        }, currentAdminEmail);
        showNotification(`নতুন শিক্ষার্থী "${studentForm.fullName}" সফলভাবে নিবন্ধিত হয়েছে।`);
      }
      setStudentModalOpen(false);
      await onRefreshData();
    } catch (err: any) {
      showNotification(err.message || 'ডাটাবেজে সংরক্ষণ ব্যর্থ হয়েছে।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteStudent = async (student: Student) => {
    if (!currentAdminEmail) {
      showNotification('শিক্ষার্থী রেকর্ড মুছে ফেলার জন্য এডমিন হিসেবে লগইন থাকা আবশ্যক।', 'error');
      return;
    }
    if (actionLoading) return;

    if (!student || !student.id || typeof student.id !== 'string') {
      showNotification('শিক্ষার্থীর ডাটাবেজ রেকর্ড আইডি অনুপস্থিত।', 'error');
      return;
    }

    const isConfirmed = window.confirm(`আপনি কি নিশ্চিত যে শিক্ষার্থী "${student.fullName}" এর তথ্য মুছে ফেলতে চান?`);
    if (!isConfirmed) {
      return;
    }

    try {
      setActionLoading(true);

      await deleteStudent(student.id, student.fullName, currentAdminEmail);

      if (idCardStudent?.id === student.id) {
        setIdCardStudent(null);
      }
      if (viewingStudent?.id === student.id) {
        setViewingStudent(null);
      }
      if (editingStudent?.id === student.id) {
        setEditingStudent(null);
        setStudentModalOpen(false);
      }

      await onRefreshData();
      showNotification('তথ্য সফলভাবে মুছে ফেলা হয়েছে!');
    } catch (err: any) {
      console.error('Delete student operation failed:', err);
      showNotification(err.message || 'শিক্ষার্থী মুছে ফেলা সম্ভব হয়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ---------------- ADMISSION INQUIRY HANDLERS ----------------
  const handleEnrollInquiry = (inquiry: AdmissionInquiry) => {
    const nextNum = students.length + 1;
    const formattedId = `MDR-${new Date().getFullYear()}-${String(nextNum).padStart(3, '0')}`;
    setEditingStudent(null);
    setStudentForm({
      studentId: formattedId,
      fullName: inquiry.studentName,
      photoUrl: '',
      bloodGroup: 'A+',
      classOrDepartment: inquiry.desiredDepartment,
      fatherName: inquiry.guardianName,
      motherName: inquiry.motherName || '',
      guardianPhone: inquiry.phone,
      fullAddress: inquiry.address,
      admissionDate: new Date().toISOString().split('T')[0],
      dob: '',
      status: 'active',
      isHifzCompleted: false,
      hifzCompletionYear: '',
      achievementDetails: inquiry.previousMadrasa ? `পূর্ববর্তী প্রতিষ্ঠান: ${inquiry.previousMadrasa}` : '',
      isPublicApproved: true,
      isCardApproved: true
    });
    setStudentModalOpen(true);
  };

  const handleDeleteInquiry = async (inquiry: AdmissionInquiry) => {
    if (!currentAdminEmail) {
      showNotification('আবেদন মুছে ফেলার জন্য এডমিন হিসেবে লগইন থাকা আবশ্যক।', 'error');
      return;
    }
    if (actionLoading) return;
    if (!inquiry || !inquiry.id || typeof inquiry.id !== 'string') {
      showNotification('ভর্তি আবেদনের রেকর্ড আইডি অনুপস্থিত।', 'error');
      return;
    }

    const isConfirmed = window.confirm(`আপনি কি নিশ্চিত যে শিক্ষার্থী "${inquiry.studentName}" এর ভর্তি আবেদন মুছে ফেলতে চান?`);
    if (!isConfirmed) return;

    try {
      setActionLoading(true);
      await deleteAdmissionInquiry(inquiry.id, inquiry.studentName, currentAdminEmail);
      await onRefreshData();
      showNotification('তথ্য সফলভাবে মুছে ফেলা হয়েছে!');
    } catch (err: any) {
      console.error('Delete inquiry operation failed:', err);
      showNotification(err.message || 'ভর্তি আবেদন মুছে ফেলা সম্ভব হয়নি।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ---------------- NOTICE HANDLERS ----------------
  const handleSaveNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeForm.title.trim() || !noticeForm.content.trim()) {
      showNotification('নোটিশের শিরোনাম ও বিষয়বস্তু আবশ্যক।', 'error');
      return;
    }
    try {
      setActionLoading(true);
      if (editingNotice) {
        await updateNotice({
          ...editingNotice,
          ...noticeForm
        }, currentAdminEmail);
        showNotification('নোটিশ সফলভাবে হালনাগাদ করা হয়েছে।');
      } else {
        await addNotice(noticeForm, currentAdminEmail);
        showNotification('নতুন নোটিশ প্রকাশিত হয়েছে।');
      }
      setNoticeModalOpen(false);
      await onRefreshData();
    } catch (err: any) {
      showNotification(err.message || 'নোটিশ সংরক্ষণ করা যায়নি।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteNotice = async (notice: Notice) => {
    if (!currentAdminEmail) {
      showNotification('নোটিশ মুছে ফেলার জন্য এডমিন হিসেবে লগইন থাকা আবশ্যক।', 'error');
      return;
    }
    if (actionLoading) return;
    if (!notice || !notice.id || typeof notice.id !== 'string') {
      showNotification('নোটিশ আইডি অনুপস্থিত।', 'error');
      return;
    }

    if (!window.confirm(`আপনি কি নিশ্চিত যে নোটিশ "${notice.title}" মুছে ফেলতে চান?`)) return;
    try {
      setActionLoading(true);
      await deleteNotice(notice.id, notice.title, currentAdminEmail);
      await onRefreshData();
      showNotification('তথ্য সফলভাবে মুছে ফেলা হয়েছে!');
    } catch (err: any) {
      console.error('Delete notice operation failed:', err);
      showNotification(err.message || 'নোটিশ মুছে ফেলা যায়নি।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ---------------- GRADUATE HANDLERS ----------------
  const handleSaveGraduate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!graduateForm.fullName.trim() || !graduateForm.completionYear.trim()) {
      showNotification('হাফেজের নাম ও সমাপ্তির সাল আবশ্যক।', 'error');
      return;
    }
    try {
      setActionLoading(true);
      if (editingGraduate) {
        await updateHifzGraduate({
          ...editingGraduate,
          ...graduateForm
        }, currentAdminEmail);
        showNotification('হাফেজের বিবরণী আপডেট করা হয়েছে।');
      } else {
        await addHifzGraduate(graduateForm, currentAdminEmail);
        showNotification('নতুন হাফেজে কুরআন তালিকায় সফলভাবে যুক্ত হয়েছে।');
      }
      setGraduateModalOpen(false);
      await onRefreshData();
    } catch (err: any) {
      showNotification(err.message || 'সংরক্ষণ ব্যর্থ হয়েছে।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteGraduate = async (grad: HifzGraduate) => {
    if (!currentAdminEmail) {
      showNotification('হাফেজ রেকর্ড মুছে ফেলার জন্য এডমিন হিসেবে লগইন থাকা আবশ্যক।', 'error');
      return;
    }
    if (actionLoading) return;
    if (!grad || !grad.id || typeof grad.id !== 'string') {
      showNotification('হাফেজ রেকর্ড আইডি অনুপস্থিত।', 'error');
      return;
    }

    if (!window.confirm(`আপনি কি নিশ্চিত যে হাফেজ "${grad.fullName}" এর রেকর্ড তালিকা থেকে মুছে ফেলতে চান?`)) return;
    try {
      setActionLoading(true);
      await deleteHifzGraduate(grad.id, grad.fullName, currentAdminEmail);
      await onRefreshData();
      showNotification('তথ্য সফলভাবে মুছে ফেলা হয়েছে!');
    } catch (err: any) {
      console.error('Delete graduate operation failed:', err);
      showNotification(err.message || 'হাফেজ রেকর্ড মুছে ফেলা যায়নি।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ---------------- GALLERY HANDLERS ----------------
  const handleGalleryPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAndResizeImage(file, 1000, 750, 0.82);
      setGalleryForm(prev => ({ ...prev, imageUrl: compressed }));
    } catch (err: any) {
      showNotification(err.message || 'ছবি প্রসেস করা যায়নি', 'error');
    }
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryForm.title.trim() || !galleryForm.imageUrl) {
      showNotification('ছবির শিরোনাম এবং ছবি আপলোড আবশ্যক।', 'error');
      return;
    }
    try {
      setActionLoading(true);
      await addGalleryImage(galleryForm, currentAdminEmail);
      showNotification('নতুন ছবি গ্যালারিতে যুক্ত হয়েছে।');
      setGalleryModalOpen(false);
      await onRefreshData();
    } catch (err: any) {
      showNotification(err.message || 'ছবি সংরক্ষণ করা যায়নি।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteGallery = async (img: GalleryImage) => {
    if (!currentAdminEmail) {
      showNotification('ছবি মুছে ফেলার জন্য এডমিন হিসেবে লগইন থাকা আবশ্যক।', 'error');
      return;
    }
    if (actionLoading) return;
    if (!img || !img.id || typeof img.id !== 'string') {
      showNotification('ছবির আইডি অনুপস্থিত।', 'error');
      return;
    }

    if (!window.confirm(`আপনি কি নিশ্চিত যে গ্যালারির ছবি "${img.title}" মুছে ফেলতে চান?`)) return;
    try {
      setActionLoading(true);
      await deleteGalleryImage(img.id, img.title, currentAdminEmail);
      await onRefreshData();
      showNotification('তথ্য সফলভাবে মুছে ফেলা হয়েছে!');
    } catch (err: any) {
      console.error('Delete gallery operation failed:', err);
      showNotification(err.message || 'ছবি মোছা সম্ভব হয়নি।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ---------------- SETTINGS HANDLER ----------------
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      // Ensure existing principal info and committee members are never wiped out
      const mergedSettings: SiteSettings = {
        ...settings,
        ...settingsForm,
        principalPhotoUrl: settingsForm.principalPhotoUrl !== undefined ? settingsForm.principalPhotoUrl : (settings.principalPhotoUrl || ''),
        committeeMembers: Array.isArray(settingsForm.committeeMembers)
          ? settingsForm.committeeMembers
          : (Array.isArray(settings.committeeMembers) ? settings.committeeMembers : DEFAULT_COMMITTEE_MEMBERS)
      };
      await updateSiteSettings(mergedSettings, currentAdminEmail);
      setSettingsForm(mergedSettings);
      showNotification('ওয়েবসাইটের সকল তথ্য ও শিক্ষা বিভাগ সফলভাবে সংরক্ষিত হয়েছে।');
      await onRefreshData();
    } catch (err: any) {
      showNotification(err.message || 'তথ্য সংরক্ষণ করা যায়নি।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDepartmentUpdate = (index: number, field: keyof EducationDepartment, value: string) => {
    const currentDepts = [...(settingsForm.departments || [])];
    if (!currentDepts[0]) {
      currentDepts[0] = { id: 'noorani', name: 'নূরানী খানা', description: 'শিশুদের কুরআন শিক্ষার প্রাথমিক ধাপ।', features: [] };
    }
    if (!currentDepts[1]) {
      currentDepts[1] = { id: 'nazra', name: 'নাজরা খানা', description: 'সহিহ শুদ্ধ উচ্চারণ ও তাজবিদের নিয়মে কুরআন তিলাওয়াত শিক্ষা।', features: [] };
    }
    if (!currentDepts[2]) {
      currentDepts[2] = { id: 'hifz', name: 'হিফজ খানা', description: 'পবিত্র কুরআন মুখস্থ করার বিশেষ বিভাগ।', features: [] };
    }

    currentDepts[index] = {
      ...currentDepts[index],
      [field]: value
    };

    setSettingsForm(prev => ({
      ...prev,
      departments: currentDepts
    }));
  };

  // ---------------- HOMEPAGE BANNER HANDLERS ----------------
  const handleBannerImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate image format
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showNotification('অনুগ্রহ করে শুধুমাত্র JPG, PNG অথবা WebP ফরম্যাটের ছবি নির্বাচন করুন।', 'error');
      return;
    }

    try {
      setBannerProcessing(true);
      setBannerPhotoFile(file);
      // High-resolution banner optimization for responsive preview
      const compressedDataUrl = await compressAndResizeImage(file, 1600, 900, 0.85);
      setBannerForm(prev => ({ ...prev, heroBannerUrl: compressedDataUrl }));
      setBannerPreviewUrl(compressedDataUrl);
      showNotification('ব্যানার ছবি সফলভাবে নির্বাচন করা হয়েছে। প্রিভিউ যাচাই করে "পরিবর্তন সংরক্ষণ করুন" বাটনে চাপুন।');
    } catch (err: any) {
      showNotification(`ছবি প্রক্রিয়াকরণে ত্রুটি: ${err.message || 'ব্যর্থ হয়েছে'}`, 'error');
    } finally {
      setBannerProcessing(false);
      e.target.value = '';
    }
  };

  const handleSaveBannerSettings = async () => {
    if (!bannerForm.madrasaName.trim()) {
      showNotification('মাদ্রাসার নাম ফাঁকা রাখা যাবে না।', 'error');
      return;
    }
    if (!bannerForm.location.trim()) {
      showNotification('মাদ্রাসার অবস্থান/ঠিকানা প্রদান করুন।', 'error');
      return;
    }
    if (!bannerForm.slogan.trim()) {
      showNotification('প্রতিষ্ঠানিক স্লোগান প্রদান করুন।', 'error');
      return;
    }

    try {
      setActionLoading(true);
      let activeBannerImg = settings.heroBannerUrl || DEFAULT_HERO_BANNER_URL;
      if (bannerPhotoFile) {
        activeBannerImg = await uploadAndPersistImage(bannerPhotoFile, 'banner', currentAdminEmail);
      } else if (bannerPreviewUrl && bannerPreviewUrl.startsWith('data:')) {
        activeBannerImg = await uploadAndPersistImage(bannerPreviewUrl, 'banner', currentAdminEmail);
      } else if (bannerForm.heroBannerUrl) {
        activeBannerImg = bannerForm.heroBannerUrl;
      }

      const updatedSettings: SiteSettings = {
        ...settings,
        madrasaName: bannerForm.madrasaName.trim(),
        heroTitle: bannerForm.madrasaName.trim(),
        location: bannerForm.location.trim(),
        heroLocation: bannerForm.location.trim(),
        slogan: bannerForm.slogan.trim(),
        heroSubtitle: bannerForm.slogan.trim(),
        heroBannerUrl: activeBannerImg
      };

      await updateSiteSettings(updatedSettings, currentAdminEmail);
      setBannerPhotoFile(null);
      setSettingsForm(updatedSettings);
      setBannerPreviewUrl(null);
      await onRefreshData();
      showNotification('হোমপেজ ব্যানার ও তথ্য সফলভাবে ডাটাবেজে সংরক্ষিত হয়েছে! পরিবর্তন হোমপেজে তৎক্ষণাৎ কার্যকর হয়েছে।');
    } catch (err: any) {
      console.error('Failed to save banner settings:', err);
      showNotification(`ব্যানার সংরক্ষণ করতে সমস্যা হয়েছে: ${err.message || 'ডাটাবেজ ত্রুটি'}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelBannerEdit = () => {
    setBannerPhotoFile(null);
    setBannerForm({
      heroBannerUrl: settings.heroBannerUrl || DEFAULT_HERO_BANNER_URL,
      madrasaName: settings.heroTitle || settings.madrasaName || 'ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা',
      location: settings.heroLocation || settings.location || 'ডিমলা, নীলফামারী',
      slogan: settings.heroSubtitle || settings.slogan || 'পবিত্র কুরআনের আলোয় গড়ি সুন্দর জীবন'
    });
    setBannerPreviewUrl(null);
    showNotification('অসংরক্ষিত পরিবর্তন বাতিল করা হয়েছে।');
  };

  const handleRestoreDefaultBanner = async () => {
    const confirmed = window.confirm(
      'আপনি কি নিশ্চিত যে মূল ইসলামিক ব্যানার ও ডিফল্ট তথ্য পুনরুদ্ধার করতে চান?'
    );
    if (!confirmed) return;

    try {
      setActionLoading(true);
      const defaultTitle = 'ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা';
      const defaultLocation = 'ডিমলা, নীলফামারী';
      const defaultSlogan = 'পবিত্র কুরআনের আলোয় গড়ি সুন্দর জীবন';

      const restoredSettings: SiteSettings = {
        ...settings,
        madrasaName: defaultTitle,
        heroTitle: defaultTitle,
        location: defaultLocation,
        heroLocation: defaultLocation,
        slogan: defaultSlogan,
        heroSubtitle: defaultSlogan,
        heroBannerUrl: DEFAULT_HERO_BANNER_URL
      };

      await updateSiteSettings(restoredSettings, currentAdminEmail);
      setBannerPhotoFile(null);
      setSettingsForm(restoredSettings);
      setBannerForm({
        heroBannerUrl: DEFAULT_HERO_BANNER_URL,
        madrasaName: defaultTitle,
        location: defaultLocation,
        slogan: defaultSlogan
      });
      setBannerPreviewUrl(null);
      await onRefreshData();
      showNotification('মূল ডেমো ব্যানার ও ডিফল্ট তথ্য সফলভাবে পুনরুদ্ধার করা হয়েছে!');
    } catch (err: any) {
      console.error('Failed to restore default banner:', err);
      showNotification(`ডিফল্ট ব্যানার পুনরুদ্ধার করতে সমস্যা হয়েছে: ${err.message || 'ডাটাবেজ ত্রুটি'}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ---------------- MUHTAMIM HANDLERS ----------------
  const handleMuhtamimPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showNotification('অনুগ্রহ করে JPG, PNG অথবা WebP ফরম্যাটের ছবি নির্বাচন করুন।', 'error');
      return;
    }

    try {
      setActionLoading(true);
      setMuhtamimPhotoFile(file);
      const compressed = await compressAndResizeImage(file, 600, 600, 0.85);
      setMuhtamimForm(prev => ({ ...prev, photoUrl: compressed }));
      showNotification('মুহতামিম সাহেবের ছবি নির্বাচন করা হয়েছে। স্থায়ী করতে নিচে "মুহতামিম প্রোফাইল সংরক্ষণ করুন" বাটনে চাপুন।');
    } catch (err: any) {
      showNotification(`ছবি প্রসেসিংয়ে ত্রুটি: ${err.message || 'ব্যর্থ'}`, 'error');
    } finally {
      setActionLoading(false);
      e.target.value = '';
    }
  };

  const handleRemoveMuhtamimPhoto = () => {
    setMuhtamimPhotoFile(null);
    setMuhtamimForm(prev => ({ ...prev, photoUrl: '' }));
    showNotification('মুহতামিম সাহেবের ছবি সরানো হয়েছে। পরিবর্তন স্থায়ী করতে নিচে সংরক্ষণ বাটনে চাপুন।');
  };

  const handleSaveMuhtamimProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!muhtamimForm.name.trim()) {
      showNotification('মুহতামিম সাহেবের পূর্ণ নাম প্রদান করুন।', 'error');
      return;
    }

    try {
      setActionLoading(true);
      let finalPhotoUrl = settings.principalPhotoUrl || '';

      // Upload and persist image if a new photo was selected
      if (muhtamimForm.photoUrl && muhtamimForm.photoUrl.startsWith('data:')) {
        try {
          finalPhotoUrl = await uploadAndPersistImage(muhtamimForm.photoUrl, 'muhtamim', currentAdminEmail);
        } catch (uploadErr) {
          console.error('Muhtamim image persist error:', uploadErr);
          finalPhotoUrl = settings.principalPhotoUrl || '';
          showNotification('সংরক্ষণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।', 'error');
          return;
        }
      } else if (muhtamimPhotoFile) {
        try {
          finalPhotoUrl = await uploadAndPersistImage(muhtamimPhotoFile, 'muhtamim', currentAdminEmail);
        } catch (uploadErr) {
          console.error('Muhtamim image upload error:', uploadErr);
          // Preserve existing profile image on upload error
          finalPhotoUrl = settings.principalPhotoUrl || '';
          showNotification('সংরক্ষণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।', 'error');
          return;
        }
      } else if (muhtamimForm.photoUrl === '') {
        finalPhotoUrl = '';
      } else if (muhtamimForm.photoUrl) {
        finalPhotoUrl = muhtamimForm.photoUrl;
      }

      const updatedSettings: SiteSettings = {
        ...settings,
        principalName: muhtamimForm.name.trim(),
        principalDesignation: muhtamimForm.designation.trim() || 'মুহতামিম ও শায়খুল হাদীস',
        principalQualifications: muhtamimForm.qualifications.trim(),
        principalBio: muhtamimForm.bio.trim(),
        principalMessage: muhtamimForm.message.trim(),
        principalPhotoUrl: finalPhotoUrl
      };

      await updateSiteSettings(updatedSettings, currentAdminEmail);
      setMuhtamimPhotoFile(null);
      setMuhtamimForm(prev => ({ ...prev, photoUrl: finalPhotoUrl }));
      setSettingsForm(updatedSettings);
      await onRefreshData();
      showNotification('তথ্য সফলভাবে সংরক্ষণ হয়েছে!', 'success');
    } catch (err: any) {
      console.error('Failed to save muhtamim profile:', err);
      showNotification('সংরক্ষণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ---------------- COMMITTEE HANDLERS ----------------
  const handleOpenAddCommitteeMember = () => {
    setEditingCommitteeMember(null);
    const existingList = settings.committeeMembers || DEFAULT_COMMITTEE_MEMBERS;
    const nextOrder = existingList.length > 0
      ? Math.max(...existingList.map(m => m.orderIndex || 0)) + 1
      : 1;

    setCommitteeMemberForm({
      id: `cm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: '',
      designation: 'সদস্য',
      photoUrl: '',
      bio: '',
      phone: '',
      orderIndex: nextOrder,
      isPublished: true
    });
    setCommitteeModalOpen(true);
  };

  const handleOpenEditCommitteeMember = (member: CommitteeMember) => {
    setEditingCommitteeMember(member);
    setCommitteeMemberForm({ ...member });
    setCommitteeModalOpen(true);
  };

  const handleCommitteeMemberPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showNotification('অনুগ্রহ করে JPG, PNG অথবা WebP ফরম্যাটের ছবি নির্বাচন করুন।', 'error');
      return;
    }

    try {
      setActionLoading(true);
      setCommitteePhotoFile(file);
      const compressed = await compressAndResizeImage(file, 500, 500, 0.85);
      setCommitteeMemberForm(prev => ({ ...prev, photoUrl: compressed }));
      showNotification('সদস্যের ছবি সফলভাবে নির্বাচন করা হয়েছে।');
    } catch (err: any) {
      showNotification(`ছবি প্রসেসিংয়ে ত্রুটি: ${err.message || 'ব্যর্থ'}`, 'error');
    } finally {
      setActionLoading(false);
      e.target.value = '';
    }
  };

  const handleSaveCommitteeMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!committeeMemberForm.name.trim()) {
      showNotification('সদস্যের নাম পূরণ করুন।', 'error');
      return;
    }
    if (!committeeMemberForm.designation.trim()) {
      showNotification('সদস্যের পদবী নির্ধারণ করুন।', 'error');
      return;
    }

    try {
      setActionLoading(true);
      let finalPhotoUrl = committeeMemberForm.photoUrl || (editingCommitteeMember ? editingCommitteeMember.photoUrl : '') || '';
      if (committeeMemberForm.photoUrl && committeeMemberForm.photoUrl.startsWith('data:')) {
        try {
          finalPhotoUrl = await uploadAndPersistImage(committeeMemberForm.photoUrl, 'committee', currentAdminEmail);
        } catch (uploadErr) {
          console.error('Committee photo persist error:', uploadErr);
          finalPhotoUrl = editingCommitteeMember?.photoUrl || '';
          showNotification('সংরক্ষণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।', 'error');
          return;
        }
      } else if (committeePhotoFile) {
        try {
          finalPhotoUrl = await uploadAndPersistImage(committeePhotoFile, 'committee', currentAdminEmail);
        } catch (uploadErr) {
          console.error('Committee photo upload error:', uploadErr);
          finalPhotoUrl = editingCommitteeMember?.photoUrl || '';
          showNotification('সংরক্ষণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।', 'error');
          return;
        }
      }

      const currentList = [...(settings.committeeMembers || DEFAULT_COMMITTEE_MEMBERS)];
      let updatedList: CommitteeMember[];

      if (editingCommitteeMember) {
        updatedList = currentList.map(m =>
          m.id === editingCommitteeMember.id
            ? {
                ...committeeMemberForm,
                photoUrl: finalPhotoUrl,
                name: committeeMemberForm.name.trim(),
                designation: committeeMemberForm.designation.trim(),
                bio: committeeMemberForm.bio?.trim(),
                phone: committeeMemberForm.phone?.trim()
              }
            : m
        );
      } else {
        updatedList = [
          ...currentList,
          {
            ...committeeMemberForm,
            photoUrl: finalPhotoUrl,
            name: committeeMemberForm.name.trim(),
            designation: committeeMemberForm.designation.trim(),
            bio: committeeMemberForm.bio?.trim(),
            phone: committeeMemberForm.phone?.trim()
          }
        ];
      }

      // Sort by orderIndex
      updatedList.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

      const updatedSettings: SiteSettings = {
        ...settings,
        committeeMembers: updatedList
      };

      await updateSiteSettings(updatedSettings, currentAdminEmail);
      setCommitteePhotoFile(null);
      setSettingsForm(updatedSettings);
      setCommitteeModalOpen(false);
      await onRefreshData();
      showNotification('তথ্য সফলভাবে সংরক্ষণ হয়েছে!', 'success');
    } catch (err: any) {
      console.error('Failed to save committee member:', err);
      showNotification('সংরক্ষণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestDeleteCommitteeMember = (member: CommitteeMember) => {
    if (!currentAdminEmail) {
      showNotification('পরিচালনা কমিটির সদস্য মুছে ফেলার জন্য এডমিন হিসেবে লগইন থাকা আবশ্যক।', 'error');
      return;
    }
    if (actionLoading) return;
    if (!member || !member.id) {
      showNotification('সদস্য রেকর্ড আইডি অনুপস্থিত।', 'error');
      return;
    }
    setMemberToDelete(member);
  };

  const handleConfirmDeleteCommitteeMember = async (member: CommitteeMember) => {
    if (!currentAdminEmail) {
      showNotification('পরিচালনা কমিটির সদস্য মুছে ফেলার জন্য এডমিন হিসেবে লগইন থাকা আবশ্যক।', 'error');
      setMemberToDelete(null);
      return;
    }
    if (actionLoading) return;
    if (!member || !member.id) {
      showNotification('সদস্য রেকর্ড আইডি অনুপস্থিত।', 'error');
      setMemberToDelete(null);
      return;
    }

    try {
      setActionLoading(true);
      setDeletingCommitteeMemberId(member.id);

      // Call database service function to delete from Firestore (/siteSettings/general) and image storage
      await deleteCommitteeMember(member.id, member.name, currentAdminEmail, settings);

      // Immediately sync local component state
      const currentList = Array.isArray(settingsForm.committeeMembers)
        ? settingsForm.committeeMembers
        : (Array.isArray(settings.committeeMembers) ? settings.committeeMembers : DEFAULT_COMMITTEE_MEMBERS);
      const updatedList = currentList
        .filter(m => String(m.id).trim() !== String(member.id).trim())
        .map((m, idx) => ({ ...m, orderIndex: idx + 1 }));

      const updatedSettings: SiteSettings = {
        ...settings,
        ...settingsForm,
        committeeMembers: updatedList
      };

      setSettingsForm(updatedSettings);
      if (settings && Array.isArray(settings.committeeMembers)) {
        settings.committeeMembers = updatedList;
      }

      setMemberToDelete(null);
      await onRefreshData();
      showNotification('কমিটির সদস্যের তথ্য সফলভাবে মুছে ফেলা হয়েছে!', 'success');
    } catch (err: any) {
      console.error('Failed to delete committee member:', err);
      showNotification(err.message || 'কমিটির সদস্য মুছে ফেলা সম্ভব হয়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।', 'error');
    } finally {
      setActionLoading(false);
      setDeletingCommitteeMemberId(null);
    }
  };

  const handleDeleteCommitteeMember = (member: CommitteeMember) => {
    handleRequestDeleteCommitteeMember(member);
  };

  const handleMoveCommitteeMember = async (memberId: string, direction: 'up' | 'down') => {
    try {
      const currentList = [...(settings.committeeMembers || DEFAULT_COMMITTEE_MEMBERS)];
      currentList.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

      const currentIndex = currentList.findIndex(m => m.id === memberId);
      if (currentIndex < 0) return;

      const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      if (targetIndex < 0 || targetIndex >= currentList.length) return;

      // Swap their orderIndex
      const tempOrder = currentList[currentIndex].orderIndex;
      currentList[currentIndex].orderIndex = currentList[targetIndex].orderIndex;
      currentList[targetIndex].orderIndex = tempOrder;

      // Normalize sequence to 1, 2, 3...
      currentList.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
      currentList.forEach((m, idx) => {
        m.orderIndex = idx + 1;
      });

      setActionLoading(true);
      const updatedSettings: SiteSettings = {
        ...settings,
        committeeMembers: currentList
      };

      await updateSiteSettings(updatedSettings, currentAdminEmail);
      setSettingsForm(updatedSettings);
      await onRefreshData();
      showNotification('সদস্যদের ক্রমবিন্যাস সফলভাবে পরিবর্তন করা হয়েছে।');
    } catch (err: any) {
      showNotification(`ক্রম পরিবর্তনে সমস্যা: ${err.message || 'ত্রুটি'}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleTogglePublishCommitteeMember = async (member: CommitteeMember) => {
    try {
      setActionLoading(true);
      const currentList = settings.committeeMembers || DEFAULT_COMMITTEE_MEMBERS;
      const updatedList = currentList.map(m =>
        m.id === member.id ? { ...m, isPublished: !m.isPublished } : m
      );

      const updatedSettings: SiteSettings = {
        ...settings,
        committeeMembers: updatedList
      };

      await updateSiteSettings(updatedSettings, currentAdminEmail);
      setSettingsForm(updatedSettings);
      await onRefreshData();
      showNotification(
        `"${member.name}" এর স্ট্যাটাস "${!member.isPublished ? 'ওয়েবসাইটে প্রকাশিত' : 'অপ্রকাশিত'}" করা হয়েছে।`
      );
    } catch (err: any) {
      showNotification(`স্ট্যাটাস পরিবর্তনে সমস্যা: ${err.message || 'ত্রুটি'}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestoreDefaultCommittee = async () => {
    const confirmed = window.confirm(
      'আপনি কি নিশ্চিত যে পরিচালনা কমিটির ডিফল্ট তালিকা পুনরুদ্ধার করতে চান? আপনার নিজস্ব কাস্টমাইজেশন প্রতিস্থাপিত হবে।'
    );
    if (!confirmed) return;

    try {
      setActionLoading(true);
      const updatedSettings: SiteSettings = {
        ...settings,
        committeeMembers: DEFAULT_COMMITTEE_MEMBERS
      };

      await updateSiteSettings(updatedSettings, currentAdminEmail);
      setSettingsForm(updatedSettings);
      await onRefreshData();
      showNotification('পরিচালনা কমিটির ডিফল্ট তালিকা সফলভাবে পুনরুদ্ধার করা হয়েছে!');
    } catch (err: any) {
      showNotification(`পুনরুদ্ধারে সমস্যা: ${err.message || 'ত্রুটি'}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ---------------- ASSISTANT MUHTAMIM HANDLERS (INDEPENDENT SEPARATE RECORDS) ----------------
  const handleOpenAddAsst = () => {
    setEditingAsst(null);
    const nextOrder = assistantMuhtamims.length > 0
      ? Math.max(...assistantMuhtamims.map(a => a.orderIndex || 0)) + 1
      : 1;

    setAsstForm({
      id: '',
      name: '',
      designation: 'সহকারী মুহতামিম',
      photoUrl: '',
      qualifications: '',
      bio: '',
      phone: '',
      orderIndex: nextOrder,
      isPublished: true
    });
    setAsstModalOpen(true);
  };

  const handleOpenEditAsst = (asst: AssistantMuhtamim) => {
    setEditingAsst(asst);
    setAsstForm({ ...asst });
    setAsstModalOpen(true);
  };

  const handleAsstPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showNotification('অনুগ্রহ করে JPG, PNG অথবা WebP ফরম্যাটের ছবি নির্বাচন করুন।', 'error');
      return;
    }

    try {
      setActionLoading(true);
      setAsstPhotoFile(file);
      const compressed = await compressAndResizeImage(file, 500, 500, 0.85);
      setAsstForm(prev => ({ ...prev, photoUrl: compressed }));
      showNotification('সহকারী মুহতামিমের ছবি নির্বাচন করা হয়েছে।');
    } catch (err: any) {
      showNotification(`ছবি প্রসেসিংয়ে সমস্যা: ${err.message || 'ব্যর্থ'}`, 'error');
    } finally {
      setActionLoading(false);
      e.target.value = '';
    }
  };

  const handleRemoveAsstPhoto = () => {
    setAsstPhotoFile(null);
    setAsstForm(prev => ({ ...prev, photoUrl: '' }));
  };

  const handleSaveAsst = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!asstForm.name.trim()) {
      showNotification('সহকারী মুহতামিম সাহেবের পূর্ণ নাম প্রদান করুন।', 'error');
      return;
    }
    if (!asstForm.designation.trim()) {
      showNotification('পদবী প্রদান করুন (যেমন: নায়েবে মুহতামিম, সহকারী মুহতামিম)।', 'error');
      return;
    }

    try {
      setActionLoading(true);
      let finalPhotoUrl = asstForm.photoUrl || (editingAsst ? editingAsst.photoUrl : '') || '';
      if (asstForm.photoUrl && asstForm.photoUrl.startsWith('data:')) {
        try {
          finalPhotoUrl = await uploadAndPersistImage(asstForm.photoUrl, 'assistant', currentAdminEmail);
        } catch (uploadErr) {
          console.error('Assistant photo persist error:', uploadErr);
          finalPhotoUrl = editingAsst?.photoUrl || '';
          showNotification('সংরক্ষণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।', 'error');
          return;
        }
      } else if (asstPhotoFile) {
        try {
          finalPhotoUrl = await uploadAndPersistImage(asstPhotoFile, 'assistant', currentAdminEmail);
        } catch (uploadErr) {
          console.error('Assistant photo upload error:', uploadErr);
          finalPhotoUrl = editingAsst?.photoUrl || '';
          showNotification('সংরক্ষণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।', 'error');
          return;
        }
      }

      if (editingAsst) {
        await updateAssistantMuhtamim({
          ...asstForm,
          photoUrl: finalPhotoUrl,
          name: asstForm.name.trim(),
          designation: asstForm.designation.trim(),
          qualifications: asstForm.qualifications?.trim() || '',
          bio: asstForm.bio?.trim() || '',
          phone: asstForm.phone?.trim() || ''
        }, currentAdminEmail);
      } else {
        await addAssistantMuhtamim({
          name: asstForm.name.trim(),
          designation: asstForm.designation.trim(),
          photoUrl: finalPhotoUrl,
          qualifications: asstForm.qualifications?.trim() || '',
          bio: asstForm.bio?.trim() || '',
          phone: asstForm.phone?.trim() || '',
          orderIndex: Number(asstForm.orderIndex) || 1,
          isPublished: asstForm.isPublished !== false
        }, currentAdminEmail);
      }
      setAsstPhotoFile(null);
      setAsstModalOpen(false);
      await onRefreshData();
      showNotification('তথ্য সফলভাবে সংরক্ষণ হয়েছে!', 'success');
    } catch (err: any) {
      console.error('Failed to save assistant muhtamim:', err);
      showNotification('সংরক্ষণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteAsst = async (asst: AssistantMuhtamim) => {
    if (!currentAdminEmail) {
      showNotification('সহকারী মুহতামিম অপসারণের জন্য এডমিন হিসেবে লগইন থাকা আবশ্যক।', 'error');
      return;
    }
    if (actionLoading) return;
    if (!asst || !asst.id) {
      showNotification('সহকারী মুহতামিম রেকর্ড আইডি অনুপস্থিত।', 'error');
      return;
    }

    const confirmed = window.confirm(
      `আপনি কি নিশ্চিত যে সহকারী মুহতামিম "${asst.name}" (${asst.designation})-কে অপসারণ করতে চান?`
    );
    if (!confirmed) return;

    try {
      setActionLoading(true);
      await deleteAssistantMuhtamim(asst.id, asst.name, currentAdminEmail);
      await onRefreshData();
      showNotification('তথ্য সফলভাবে মুছে ফেলা হয়েছে!');
    } catch (err: any) {
      console.error('Failed to delete assistant muhtamim:', err);
      showNotification(`মুছতে সমস্যা হয়েছে: ${err.message || 'ত্রুটি'}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleTogglePublishAsst = async (asst: AssistantMuhtamim) => {
    try {
      setActionLoading(true);
      const newStatus = !asst.isPublished;
      await updateAssistantMuhtamim({
        ...asst,
        isPublished: newStatus
      }, currentAdminEmail);
      await onRefreshData();
      showNotification(`"${asst.name}" এর স্ট্যাটাস "${newStatus ? 'ওয়েবসাইটে প্রকাশিত' : 'অপ্রকাশিত'}" করা হয়েছে।`);
    } catch (err: any) {
      showNotification(`স্ট্যাটাস পরিবর্তনে সমস্যা: ${err.message || 'ত্রুটি'}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMoveAsst = async (asstId: string, direction: 'up' | 'down') => {
    try {
      const currentList = [...assistantMuhtamims];
      currentList.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

      const currentIndex = currentList.findIndex(a => a.id === asstId);
      if (currentIndex < 0) return;

      const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      if (targetIndex < 0 || targetIndex >= currentList.length) return;

      // Swap their orderIndex
      const tempOrder = currentList[currentIndex].orderIndex;
      currentList[currentIndex].orderIndex = currentList[targetIndex].orderIndex;
      currentList[targetIndex].orderIndex = tempOrder;

      // Normalize sequence to 1, 2, 3...
      currentList.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
      currentList.forEach((a, idx) => {
        a.orderIndex = idx + 1;
      });

      setActionLoading(true);
      await Promise.all([
        updateAssistantMuhtamim(currentList[currentIndex], currentAdminEmail),
        updateAssistantMuhtamim(currentList[targetIndex], currentAdminEmail)
      ]);
      await onRefreshData();
      showNotification('সহকারী মুহতামিমদের ক্রমবিন্যাস সফলভাবে পরিবর্তন করা হয়েছে।');
    } catch (err: any) {
      showNotification(`ক্রম পরিবর্তনে সমস্যা: ${err.message || 'ত্রুটি'}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ---------------- ADMIN MANAGEMENT HANDLERS ----------------
  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminInviteEmail.trim()) {
      showNotification('ইমেইল ঠিকানা দিন।', 'error');
      return;
    }
    try {
      setActionLoading(true);
      await addAdminUser(adminInviteEmail, adminInviteRole, adminInviteName, currentAdminEmail);
      showNotification(`এডমিন হিসেবে "${adminInviteEmail}" কে অনুমতি প্রদান করা হয়েছে।`);
      setAdminInviteEmail('');
      setAdminInviteName('');
      await onRefreshData();
    } catch (err: any) {
      showNotification(err.message || 'এডমিন যোগ করা যায়নি।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveAdmin = async (admin: AdminUser) => {
    if (!currentAdminEmail) {
      showNotification('প্রশাসক অপসারণের জন্য এডমিন হিসেবে লগইন থাকা আবশ্যক।', 'error');
      return;
    }
    if (actionLoading) return;
    if (!admin || !admin.id) {
      showNotification('এডমিন রেকর্ড আইডি অনুপস্থিত।', 'error');
      return;
    }

    if (!window.confirm(`আপনি কি নিশ্চিত যে প্রশাসক "${admin.displayName || admin.email}" এর অনুমতি বাতিল ও অপসারণ করতে চান?`)) return;
    try {
      setActionLoading(true);
      await removeAdminUser(admin.id, admin.email, currentAdminEmail);
      await onRefreshData();
      showNotification('তথ্য সফলভাবে মুছে ফেলা হয়েছে!');
    } catch (err: any) {
      showNotification(err.message || 'এডমিন অপসারণ সম্ভব হয়নি।', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ---------------- BACKUP & CSV EXPORT / IMPORT ----------------
  const handleExportCsv = () => {
    if (students.length === 0) {
      showNotification('এক্সপোর্ট করার মতো কোনো শিক্ষার্থী রেকর্ড নেই।', 'error');
      return;
    }
    const headers = [
      'studentId',
      'fullName',
      'classOrDepartment',
      'bloodGroup',
      'fatherName',
      'motherName',
      'guardianPhone',
      'fullAddress',
      'admissionDate',
      'dob',
      'status',
      'isHifzCompleted',
      'hifzCompletionYear'
    ];
    const rows = students.map(s => [
      `"${s.studentId}"`,
      `"${s.fullName}"`,
      `"${s.classOrDepartment}"`,
      `"${s.bloodGroup || ''}"`,
      `"${s.fatherName || ''}"`,
      `"${s.motherName || ''}"`,
      `"${s.guardianPhone || ''}"`,
      `"${(s.fullAddress || '').replace(/"/g, '""')}"`,
      `"${s.admissionDate || ''}"`,
      `"${s.dob || ''}"`,
      `"${s.status}"`,
      `"${s.isHifzCompleted ? 'true' : 'false'}"`,
      `"${s.hifzCompletionYear || ''}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `madrasa_students_backup_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification('শিক্ষার্থীদের CSV ফাইল সফলভাবে ডাউনলোড হয়েছে।');
  };

  const handleExportJson = () => {
    const backupData = {
      exportDate: new Date().toISOString(),
      institution: settings.madrasaName,
      students,
      graduates,
      notices,
      inquiries,
      galleryImages,
      settings
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `madrasa_full_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification('সম্পূর্ণ সিস্টেমের JSON ব্যাকআপ ডাউনলোড হয়েছে।');
  };

  // CSV File parser with duplicate ID check
  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFile(file);
    setCsvErrors([]);
    setCsvPreviewRows([]);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split(/\r\n|\n/).filter(line => line.trim().length > 0);
      if (lines.length < 2) {
        setCsvErrors(['CSV ফাইলে কোনো ডাটা সারি পাওয়া যায়নি।']);
        return;
      }
      const existingIds = new Set(students.map(s => s.studentId.trim().toLowerCase()));
      const seenIds = new Set<string>();
      const parsedRows: any[] = [];
      const errors: string[] = [];

      for (let i = 1; i < lines.length; i++) {
        // Simple CSV splitter
        const cols = lines[i].split(',').map(c => c.trim().replace(/^["']|["']$/g, ''));
        const [studentId, fullName, classOrDepartment, bloodGroup, fatherName, motherName, guardianPhone, fullAddress] = cols;

        if (!studentId || !fullName || !guardianPhone) {
          errors.push(`সারি ${i + 1}: শিক্ষার্থী আইডি, নাম এবং ফোন নম্বর আবশ্যক।`);
          continue;
        }

        const cleanId = studentId.trim();
        if (existingIds.has(cleanId.toLowerCase())) {
          errors.push(`সারি ${i + 1}: আইডি "${cleanId}" ইতোমধ্যে ডাটাবেজে বিদ্যমান।`);
          continue;
        }
        if (seenIds.has(cleanId.toLowerCase())) {
          errors.push(`সারি ${i + 1}: আইডি "${cleanId}" ফাইলের ভেতর একাধিকবার দেওয়া হয়েছে।`);
          continue;
        }
        seenIds.add(cleanId.toLowerCase());

        parsedRows.push({
          studentId: cleanId,
          fullName: fullName.trim(),
          classOrDepartment: classOrDepartment?.trim() || 'হিফজুল কুরআন বিভাগ',
          bloodGroup: bloodGroup?.trim() || 'A+',
          fatherName: fatherName?.trim() || '',
          motherName: motherName?.trim() || '',
          guardianPhone: guardianPhone?.trim(),
          fullAddress: fullAddress?.trim() || '',
          admissionDate: new Date().toISOString().split('T')[0],
          status: 'active',
          isPublicApproved: true,
          isCardApproved: true
        });
      }

      setCsvPreviewRows(parsedRows);
      setCsvErrors(errors);
    };
    reader.readAsText(file);
  };

  const handleConfirmCsvImport = async () => {
    if (csvPreviewRows.length === 0) return;
    try {
      setImportingCsv(true);
      for (const row of csvPreviewRows) {
        await addStudent(row, currentAdminEmail);
      }
      showNotification(`সফলভাবে ${csvPreviewRows.length} জন শিক্ষার্থী ইমপোর্ট সম্পন্ন হয়েছে!`);
      setCsvFile(null);
      setCsvPreviewRows([]);
      setCsvErrors([]);
      await onRefreshData();
    } catch (err: any) {
      showNotification(err.message || 'ইমপোর্ট করতে সমস্যা হয়েছে।', 'error');
    } finally {
      setImportingCsv(false);
    }
  };

  // Filtered Students list in Admin Table
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const q = studentSearch.toLowerCase().trim();
      const matchesSearch =
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.guardianPhone.includes(q);
      const matchesDept = studentFilterDept === 'all' || s.classOrDepartment === studentFilterDept;
      const matchesStatus = studentFilterStatus === 'all' || s.status === studentFilterStatus;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [students, studentSearch, studentFilterDept, studentFilterStatus]);

  // Memoized unique administrators list to guarantee no duplicate keys or duplicate entries
  const uniqueAdmins = useMemo(() => {
    const seenEmails = new Set<string>();
    const seenIds = new Set<string>();
    const result: AdminUser[] = [];
    for (const a of admins) {
      const emailKey = (a.email || '').trim().toLowerCase();
      const idKey = a.id || emailKey;
      if (emailKey && !seenEmails.has(emailKey) && !seenIds.has(idKey)) {
        seenEmails.add(emailKey);
        seenIds.add(idKey);
        result.push({
          ...a,
          id: idKey,
          email: emailKey
        });
      }
    }
    return result;
  }, [admins]);

  const pendingInquiriesCount = inquiries.filter(i => i.status === 'pending').length;

  const renderBannerSettings = () => (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-emerald-700/30 shadow-lg space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 py-0.5 px-3 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>হোমপেজ ব্যানার ব্যবস্থাপনা</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-emerald-950 flex items-center gap-2">
            <span>হোমপেজ ব্যানার সেটিংস</span>
          </h3>
          <p className="text-xs sm:text-sm text-stone-600">
            ওয়েবসাইটের শীর্ষ হিরো ব্যানার ছবি, মাদ্রাসার পূর্ণ নাম, অবস্থান ও প্রাতিষ্ঠানিক স্লোগান পরিবর্তন করুন
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* File Input for Banner */}
          <input
            type="file"
            ref={bannerFileInputRef}
            accept="image/jpeg,image/png,image/webp"
            onChange={handleBannerImageUpload}
            className="hidden"
          />

          <button
            type="button"
            disabled={bannerProcessing || actionLoading}
            onClick={() => bannerFileInputRef.current?.click()}
            className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow transition cursor-pointer flex items-center gap-2 border border-emerald-700 disabled:opacity-50"
          >
            <Upload className="w-4 h-4 text-amber-300" />
            <span>{bannerProcessing ? 'ছবি প্রক্রিয়া হচ্ছে...' : 'ব্যানার ছবি পরিবর্তন করুন'}</span>
          </button>

          <button
            type="button"
            disabled={actionLoading}
            onClick={handleRestoreDefaultBanner}
            className="bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-xs px-3.5 py-2.5 rounded-xl border border-amber-300 transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            title="মূল ইসলামিক ব্যানার ও ডিফল্ট তথ্য পুনরুদ্ধার করুন"
          >
            <RotateCcw className="w-4 h-4 text-amber-700" />
            <span>ডিফল্ট ব্যানার পুনরুদ্ধার</span>
          </button>
        </div>
      </div>

      {/* Live Visual Banner Preview */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-bold text-stone-700 text-xs sm:text-sm flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-emerald-700" />
            <span>ব্যানার লাইভ প্রিভিউ (Home Banner Live Preview)</span>
          </span>
          {bannerPreviewUrl ? (
            <span className="bg-amber-100 text-amber-900 font-bold px-3 py-1 rounded-full text-xs border border-amber-300 animate-pulse flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping inline-block" />
              <span>নতুন ছবি নির্বাচিত (সংরক্ষণ আবশ্যক)</span>
            </span>
          ) : (
            <span className="bg-emerald-100 text-emerald-800 font-semibold px-2.5 py-0.5 rounded-full text-[11px]">
              বর্তমানে হোমপেজে সক্রিয়
            </span>
          )}
        </div>

        {/* Live Banner Frame */}
        <div className="relative w-full aspect-[16/7] sm:aspect-[21/9] min-h-[220px] max-h-[380px] rounded-2xl overflow-hidden border-2 border-amber-400 shadow-xl bg-emerald-950">
          <img
            src={bannerPreviewUrl || bannerForm.heroBannerUrl || DEFAULT_HERO_BANNER_URL}
            alt="ব্যানার ছবি"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          {/* Overlay matching Homepage style */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#022c22] via-[#044e3b]/85 to-black/50" />
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />

          {/* Centered Preview Elements */}
          <div className="absolute inset-0 flex flex-col justify-center items-center text-center p-4 sm:p-8 text-white space-y-2 sm:space-y-3.5 z-10">
            <div className="inline-block py-0.5 px-3 bg-emerald-950/80 rounded-full border border-amber-400/50 text-amber-300 font-arabic text-xs sm:text-sm shadow">
              بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
            </div>
            <div className="p-1 rounded-full bg-emerald-950/70 border border-amber-400/40">
              <MadrasaLogo size="sm" lightText />
            </div>
            <h4 className="text-base sm:text-2xl md:text-3xl font-black text-white drop-shadow-lg line-clamp-2 max-w-2xl leading-tight">
              {bannerForm.madrasaName || 'ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা'}
            </h4>
            <div className="inline-flex items-center gap-1.5 py-0.5 px-3 rounded-full bg-emerald-900/80 border border-emerald-500/40 text-emerald-100 text-xs shadow-sm">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>{bannerForm.location || 'ডিমলা, নীলফামারী'}</span>
            </div>
            <div className="py-1 px-4 sm:px-6 rounded-xl bg-emerald-950/90 border border-amber-400/50 shadow-md">
              <p className="text-amber-300 font-bold text-xs sm:text-base tracking-wide">
                “{bannerForm.slogan || 'পবিত্র কুরআনের আলোয় গড়ি সুন্দর জীবন'}”
              </p>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-stone-500">
          * ফরম্যাট: JPG, PNG, WebP (প্রস্তাবিত মাপ ১৬:৯ অনুপাত, যেমন ১৯২০×১০৮০ পিক্সেল)। ছবি নির্বাচন করার পর প্রিভিউ যাচাই করে নিচে &quot;পরিবর্তন সংরক্ষণ করুন&quot; বাটনে ক্লিক করুন।
        </p>
      </div>

      {/* Editable Fields */}
      <div className="space-y-4 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="font-semibold text-stone-700 text-xs sm:text-sm">
              মাদ্রাসার নাম (ব্যানারে প্রদর্শিত নাম)
            </label>
            <input
              type="text"
              value={bannerForm.madrasaName}
              onChange={(e) => setBannerForm({ ...bannerForm, madrasaName: e.target.value })}
              placeholder="ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-stone-700 text-xs sm:text-sm">
              মাদ্রাসার অবস্থান (ঠিকানা)
            </label>
            <input
              type="text"
              value={bannerForm.location}
              onChange={(e) => setBannerForm({ ...bannerForm, location: e.target.value })}
              placeholder="ডিমলা, নীলফামারী"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-700"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="font-semibold text-stone-700 text-xs sm:text-sm">
            প্রতিষ্ঠানিক স্লোগান
          </label>
          <input
            type="text"
            value={bannerForm.slogan}
            onChange={(e) => setBannerForm({ ...bannerForm, slogan: e.target.value })}
            placeholder="পবিত্র কুরআনের আলোয় গড়ি সুন্দর জীবন"
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-700"
          />
        </div>
      </div>

      {/* Action Buttons: Save Changes, Cancel, Restore Default */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-200">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={actionLoading}
            onClick={handleSaveBannerSettings}
            className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl shadow-md transition cursor-pointer flex items-center gap-2 disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{actionLoading ? 'ডাটাবেজে সংরক্ষণ হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন (Save Changes)'}</span>
          </button>

          <button
            type="button"
            disabled={actionLoading}
            onClick={handleCancelBannerEdit}
            className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs sm:text-sm px-5 py-3 rounded-xl transition cursor-pointer flex items-center gap-1.5"
          >
            <X className="w-4 h-4 text-stone-500" />
            <span>বাতিল করুন (Cancel)</span>
          </button>
        </div>

        <button
          type="button"
          disabled={actionLoading}
          onClick={handleRestoreDefaultBanner}
          className="text-stone-500 hover:text-amber-800 text-xs font-semibold underline cursor-pointer flex items-center gap-1 py-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>ডিফল্ট ব্যানার পুনরুদ্ধার করুন (Restore Default)</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col">
      {/* Top Admin Bar */}
      <header className="bg-[#033426] text-white px-4 sm:px-6 py-3.5 border-b-2 border-amber-500 shadow flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveModule('overview')}
            title="ড্যাশবোর্ড ওভারভিউ"
            aria-label="ড্যাশবোর্ড ওভারভিউ"
            className="p-2 rounded-xl bg-emerald-900 border border-amber-400/50 hover:bg-emerald-800 hover:border-amber-400 transition cursor-pointer text-amber-300 shadow"
          >
            <LayoutDashboard className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveModule('overview')}
            className="text-left cursor-pointer group"
            title="ড্যাশবোর্ড ওভারভিউতে যান"
          >
            <h1 className="font-bold text-sm sm:text-base leading-tight flex items-center gap-2 group-hover:text-amber-300 transition">
              <span>মাদ্রাসা প্রশাসনিক প্যানেল</span>
              {isSuperAdmin && (
                <span className="bg-amber-400 text-emerald-950 font-bold text-[10px] px-2 py-0.5 rounded-full">
                  সুপার এডমিন
                </span>
              )}
            </h1>
            <p className="text-[11px] text-emerald-200">
              লগইনকৃত: <strong className="text-white">{currentAdminEmail}</strong>
            </p>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {onViewWebsite && (
            <button
              onClick={onViewWebsite}
              className="flex items-center gap-1.5 bg-emerald-800/80 hover:bg-emerald-700 text-emerald-100 hover:text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-emerald-600/60 transition cursor-pointer shadow-sm"
              title="ওয়েবসাইট মূল পাতায় ফিরে যান"
            >
              <Eye className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">ওয়েবসাইট দেখুন</span>
            </button>
          )}

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 bg-red-900/60 hover:bg-red-800 text-red-200 hover:text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-red-700/60 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>লগআউট</span>
          </button>
        </div>
      </header>

      {/* Status Notification Toast */}
      {statusMessage && (
        <div
          className={`fixed top-16 right-4 z-50 p-4 rounded-2xl shadow-2xl text-xs sm:text-sm font-semibold flex items-center gap-2 max-w-md animate-in slide-in-from-top-4 duration-200 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-900 text-amber-200 border-2 border-amber-400'
              : 'bg-red-900 text-white border-2 border-red-500'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-amber-400 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-red-300 flex-shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Main Dashboard Layout */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Sidebar Navigation */}
        <aside className="w-full md:w-64 bg-[#044e3b] text-emerald-100 p-4 space-y-1 flex-shrink-0 border-r border-emerald-800">
          <div className="px-3 py-2 text-[11px] font-bold text-amber-300 uppercase tracking-wider">
            ম্যানেজমেন্ট মেনু
          </div>

          <button
            onClick={() => setActiveModule('overview')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeModule === 'overview'
                ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                : 'hover:bg-emerald-800/60 text-emerald-100'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-amber-400" />
            <span>১. সারসংক্ষেপ ও রিপোর্ট</span>
          </button>

          <button
            onClick={() => setActiveModule('banner')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeModule === 'banner'
                ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                : 'hover:bg-emerald-800/60 text-emerald-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>হোমপেজ ব্যানার সেটিংস</span>
            </div>
            <span className="bg-amber-400/20 text-amber-300 px-1.5 py-0.5 rounded text-[10px] font-bold">
              ব্যানার
            </span>
          </button>

          <button
            onClick={() => setActiveModule('students')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeModule === 'students'
                ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                : 'hover:bg-emerald-800/60 text-emerald-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-amber-400" />
              <span>২. শিক্ষার্থী ব্যবস্থাপনা</span>
            </div>
            <span className="bg-emerald-950 px-2 py-0.5 rounded-full text-[10px] text-amber-300 font-bold">
              {students.length}
            </span>
          </button>

          <button
            onClick={() => setActiveModule('idcard')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeModule === 'idcard'
                ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                : 'hover:bg-emerald-800/60 text-emerald-100'
            }`}
          >
            <CreditCard className="w-4 h-4 text-amber-400" />
            <span>৩. ডিজিটাল আইডি ও প্রবেশপত্র</span>
          </button>

          <button
            onClick={() => setActiveModule('graduates')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeModule === 'graduates'
                ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                : 'hover:bg-emerald-800/60 text-emerald-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Award className="w-4 h-4 text-amber-400" />
              <span>৪. হাফেজে কুরআন গ্যালারি</span>
            </div>
            <span className="bg-emerald-950 px-2 py-0.5 rounded-full text-[10px] text-amber-300 font-bold">
              {graduates.length}
            </span>
          </button>

          <button
            onClick={() => setActiveModule('inquiries')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeModule === 'inquiries'
                ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                : 'hover:bg-emerald-800/60 text-emerald-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>৫. ভর্তি আবেদনসমূহ</span>
            </div>
            {pendingInquiriesCount > 0 && (
              <span className="bg-red-500 text-white px-2 py-0.5 rounded-full text-[10px] font-bold animate-pulse">
                {pendingInquiriesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveModule('notices')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeModule === 'notices'
                ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                : 'hover:bg-emerald-800/60 text-emerald-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-amber-400" />
              <span>৬. নোটিশ বোর্ড ব্যবস্থাপনা</span>
            </div>
            <span className="bg-emerald-950 px-2 py-0.5 rounded-full text-[10px] text-amber-300">
              {notices.length}
            </span>
          </button>

          <button
            onClick={() => setActiveModule('gallery')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeModule === 'gallery'
                ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                : 'hover:bg-emerald-800/60 text-emerald-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <ImageIcon className="w-4 h-4 text-amber-400" />
              <span>৭. স্থিরচিত্র গ্যালারি</span>
            </div>
            <span className="bg-emerald-950 px-2 py-0.5 rounded-full text-[10px] text-amber-300">
              {galleryImages.length}
            </span>
          </button>

          <button
            onClick={() => setActiveModule('reports')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeModule === 'reports'
                ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                : 'hover:bg-emerald-800/60 text-emerald-100'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-amber-400" />
            <span>৮. প্রাতিষ্ঠানিক রিপোর্ট ও পরিসংখ্যান</span>
          </button>

          <button
            onClick={() => setActiveModule('committee')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeModule === 'committee'
                ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                : 'hover:bg-emerald-800/60 text-emerald-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-amber-400" />
              <span>৯. পরিচালনা কমিটি ও মুহতামিম</span>
            </div>
            <span className="bg-emerald-950 px-2 py-0.5 rounded-full text-[10px] text-amber-300 font-bold">
              {activeCommitteeMembers.length}
            </span>
          </button>

          <button
            onClick={() => setActiveModule('settings')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeModule === 'settings'
                ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                : 'hover:bg-emerald-800/60 text-emerald-100'
            }`}
          >
            <Settings className="w-4 h-4 text-amber-400" />
            <span>১০. ওয়েবসাইট তথ্য সেটিংস</span>
          </button>

          {isSuperAdmin && (
            <button
              onClick={() => setActiveModule('admins')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeModule === 'admins'
                  ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                  : 'hover:bg-emerald-800/60 text-emerald-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>১১. এডমিন পারমিশন</span>
              </div>
              <span className="bg-emerald-950 px-2 py-0.5 rounded-full text-[10px] text-amber-300">
                {uniqueAdmins.length}
              </span>
            </button>
          )}

          <button
            onClick={() => setActiveModule('backup')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeModule === 'backup'
                ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                : 'hover:bg-emerald-800/60 text-emerald-100'
            }`}
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>১২. ব্যাকআপ ও CSV ইমপোর্ট</span>
          </button>

          <button
            onClick={() => setActiveModule('logs')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeModule === 'logs'
                ? 'bg-emerald-800 text-amber-300 shadow font-bold border border-amber-400/40'
                : 'hover:bg-emerald-800/60 text-emerald-100'
            }`}
          >
            <History className="w-4 h-4 text-amber-400" />
            <span>১৩. সিকিউরিটি অডিট লগ</span>
          </button>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-7xl">

          {/* ================= HOMEPAGE BANNER MODULE ================= */}
          {activeModule === 'banner' && (
            <div className="space-y-6 max-w-5xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
                  হোমপেজ ব্যানার সেটিংস ও ব্যবস্থাপনা
                </h2>
                <p className="text-xs sm:text-sm text-stone-500">
                  ওয়েবসাইটের মূল ইসলামিক ব্যানার ছবি, মাদ্রাসার পূর্ণ নাম, অবস্থান ও প্রাতিষ্ঠানিক স্লোগান পরিবর্তন ও কাস্টমাইজেশন
                </p>
              </div>

              {renderBannerSettings()}
            </div>
          )}

          {/* ================= 1. OVERVIEW MODULE ================= */}
          {activeModule === 'overview' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
                    সারসংক্ষেপ ও পরিসংখ্যান
                  </h2>
                  <p className="text-xs text-stone-500">
                    ডাটাবেজের বাস্তব তথ্যের ভিত্তিতে প্রস্তুতকৃত সরাসরি গণনা
                  </p>
                </div>
                <button
                  onClick={handleOpenAddStudent}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow"
                >
                  <Plus className="w-4 h-4 text-amber-300" />
                  <span>নতুন শিক্ষার্থী নিবন্ধন</span>
                </button>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-200 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-stone-500 font-medium">মোট শিক্ষার্থী</span>
                    <h3 className="text-2xl font-extrabold text-emerald-950 mt-1">{students.length}</h3>
                    <span className="text-[10px] text-emerald-700">নিয়মিত ডাটাবেজ রেকর্ড</span>
                  </div>
                  <div className="p-3 bg-emerald-100 text-emerald-800 rounded-xl">
                    <Users className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-200 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-stone-500 font-medium">হাফেজে কুরআন</span>
                    <h3 className="text-2xl font-extrabold text-amber-600 mt-1">{graduates.length}</h3>
                    <span className="text-[10px] text-stone-500">সনদপ্রাপ্ত ও যাচাইকৃত</span>
                  </div>
                  <div className="p-3 bg-amber-100 text-amber-800 rounded-xl">
                    <Award className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-200 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-stone-500 font-medium">ভর্তি আবেদন</span>
                    <h3 className="text-2xl font-extrabold text-emerald-950 mt-1">{inquiries.length}</h3>
                    <span className="text-[10px] text-red-600 font-semibold">
                      {pendingInquiriesCount} টি নতুন পর্যালোচনা প্রয়োজন
                    </span>
                  </div>
                  <div className="p-3 bg-blue-100 text-blue-800 rounded-xl">
                    <BookOpen className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-200 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-stone-500 font-medium">প্রকাশিত নোটিশ</span>
                    <h3 className="text-2xl font-extrabold text-emerald-950 mt-1">
                      {notices.filter(n => n.isPublished).length}
                    </h3>
                    <span className="text-[10px] text-stone-500">সর্বমোট নোটিশ: {notices.length}</span>
                  </div>
                  <div className="p-3 bg-purple-100 text-purple-800 rounded-xl">
                    <Bell className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Quick Jump & Recent Inquiries */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Admission Inquiries */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-200 space-y-3">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                    <h4 className="font-bold text-sm text-emerald-950 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-emerald-700" />
                      <span>সর্বশেষ ভর্তি আবেদনসমূহ</span>
                    </h4>
                    <button
                      onClick={() => setActiveModule('inquiries')}
                      className="text-xs text-emerald-700 font-semibold hover:underline"
                    >
                      সবগুলো দেখুন
                    </button>
                  </div>
                  {inquiries.length === 0 ? (
                    <p className="text-xs text-stone-400 py-4 text-center">কোনো আবেদন এখনো জমা পড়েনি।</p>
                  ) : (
                    <div className="space-y-2">
                      {inquiries.slice(0, 4).map(inq => (
                        <div key={inq.id} className="p-3 bg-stone-50 rounded-xl border border-stone-200/80 flex items-center justify-between text-xs">
                          <div>
                            <p className="font-bold text-stone-800">{inq.studentName}</p>
                            <p className="text-stone-500 text-[11px]">{inq.desiredDepartment} • {inq.phone}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            inq.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                            inq.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-700'
                          }`}>
                            {inq.status === 'pending' ? 'অপেক্ষমাণ' : inq.status === 'approved' ? 'অনুমোদিত' : inq.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Activity Log Snapshot */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-200 space-y-3">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                    <h4 className="font-bold text-sm text-emerald-950 flex items-center gap-1.5">
                      <History className="w-4 h-4 text-emerald-700" />
                      <span>সাম্প্রতিক প্রশাসনিক কার্যক্রম (Audit Log)</span>
                    </h4>
                    <button
                      onClick={() => setActiveModule('logs')}
                      className="text-xs text-emerald-700 font-semibold hover:underline"
                    >
                      সম্পূর্ণ লগ
                    </button>
                  </div>
                  {activityLogs.length === 0 ? (
                    <p className="text-xs text-stone-400 py-4 text-center">কোনো সাম্প্রতিক লগ রেকর্ড নেই।</p>
                  ) : (
                    <div className="space-y-2">
                      {activityLogs.slice(0, 4).map(log => (
                        <div key={log.id} className="p-2.5 bg-stone-50 rounded-xl border border-stone-200/60 text-xs">
                          <div className="flex items-center justify-between font-semibold text-emerald-950">
                            <span>{log.action}</span>
                            <span className="text-[10px] text-stone-400">{log.timestamp.split('T')[0]}</span>
                          </div>
                          <p className="text-[11px] text-stone-600 mt-0.5">{log.details}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= 2. STUDENTS MANAGEMENT MODULE ================= */}
          {activeModule === 'students' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
                    শিক্ষার্থী ডাটাবেজ ও প্রোফাইল ব্যবস্থাপনা
                  </h2>
                  <p className="text-xs text-stone-500">
                    শিক্ষার্থীদের পূর্ণাঙ্গ পারিবারিক তথ্য, রক্তের গ্রুপ, আইডি কার্ড ও পাবলিক ডিরেক্টরি নিয়ন্ত্রণ
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportCsv}
                    className="bg-stone-200 hover:bg-stone-300 text-stone-800 font-semibold text-xs px-3.5 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" />
                    <span>CSV ডাউনলোড</span>
                  </button>
                  <button
                    onClick={handleOpenAddStudent}
                    className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow"
                  >
                    <UserPlus className="w-4 h-4 text-amber-300" />
                    <span>নতুন শিক্ষার্থী যোগ করুন</span>
                  </button>
                </div>
              </div>

              {/* Search & Filter Bar */}
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-6 relative">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="নাম, আইডি নম্বর বা অভিভাবকের ফোন নম্বর দিয়ে খুঁজুন..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="w-full pl-9 pr-9 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                    {studentSearch && (
                      <button
                        type="button"
                        onClick={() => setStudentSearch('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5 rounded cursor-pointer"
                        title="অনুসন্ধান মুছুন"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="sm:col-span-3">
                    <select
                      value={studentFilterDept}
                      onChange={(e) => setStudentFilterDept(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 bg-white"
                    >
                      <option value="all">সকল বিভাগ</option>
                      {settings.departments.map(d => (
                        <option key={d.id} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <select
                      value={studentFilterStatus}
                      onChange={(e) => setStudentFilterStatus(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 bg-white"
                    >
                      <option value="all">সকল স্ট্যাটাস</option>
                      <option value="active">অধ্যয়নরত (Active)</option>
                      <option value="graduated">উত্তীর্ণ (Graduated)</option>
                      <option value="inactive">অব্যাহতিপ্রাপ্ত (Inactive)</option>
                    </select>
                  </div>
                </div>

                {/* Filter Status & Reset */}
                <div className="flex items-center justify-between text-xs text-stone-500 pt-1 border-t border-stone-100">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      মোট প্রাপ্ত ফলাফল: <strong className="text-emerald-900">{filteredStudents.length}</strong> জন
                    </span>
                    {(studentSearch || studentFilterDept !== 'all' || studentFilterStatus !== 'all') && (
                      <span className="text-[11px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium">
                        ফিল্টার সক্রিয়
                      </span>
                    )}
                  </div>
                  {(studentSearch || studentFilterDept !== 'all' || studentFilterStatus !== 'all') && (
                    <button
                      onClick={() => {
                        setStudentSearch('');
                        setStudentFilterDept('all');
                        setStudentFilterStatus('all');
                      }}
                      className="flex items-center gap-1 text-emerald-800 hover:text-emerald-950 font-semibold cursor-pointer text-[11px]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>রিসেট করুন</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Students Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#044e3b] text-white">
                      <tr>
                        <th className="p-3.5 font-bold">শিক্ষার্থী ও ছবি</th>
                        <th className="p-3.5 font-bold">আইডি ও বিভাগ</th>
                        <th className="p-3.5 font-bold">পিতা ও অভিভাবকের ফোন</th>
                        <th className="p-3.5 font-bold">অবস্থা</th>
                        <th className="p-3.5 font-bold text-center">পাবলিক ডিরেক্টরি</th>
                        <th className="p-3.5 font-bold text-right">কার্যক্রম</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200 text-stone-700">
                      {filteredStudents.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-stone-400">
                            কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি।
                          </td>
                        </tr>
                      ) : (
                        filteredStudents.map(student => (
                          <tr key={student.id} className="hover:bg-emerald-50/40 transition">
                            <td className="p-3.5">
                              <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-full bg-stone-200 overflow-hidden flex-shrink-0 flex items-center justify-center border border-amber-400 font-bold text-emerald-900">
                                  {student.photoUrl ? (
                                    <img src={student.photoUrl} alt="" className="w-full h-full object-cover" />
                                  ) : (
                                    student.fullName.charAt(0)
                                  )}
                                </div>
                                <div>
                                  <span className="font-bold text-emerald-950 block text-xs sm:text-sm">
                                    {student.fullName}
                                  </span>
                                  {student.bloodGroup && (
                                    <span className="text-[10px] text-red-600 font-semibold">
                                      রক্ত: {student.bloodGroup}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="p-3.5">
                              <span className="font-mono font-bold text-stone-900 block">
                                {student.studentId}
                              </span>
                              <span className="text-[11px] text-stone-500">
                                {student.classOrDepartment}
                              </span>
                            </td>

                            <td className="p-3.5">
                              <span className="text-stone-800 block">{student.fatherName || 'উল্লেখ নেই'}</span>
                              <span className="text-emerald-800 font-semibold">{student.guardianPhone}</span>
                            </td>

                            <td className="p-3.5">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                student.status === 'active' ? 'bg-emerald-100 text-emerald-800' :
                                student.status === 'graduated' ? 'bg-amber-100 text-amber-800' : 'bg-stone-200 text-stone-700'
                              }`}>
                                {student.status === 'active' ? 'অধ্যয়নরত' : student.status === 'graduated' ? 'উত্তীর্ণ' : 'অব্যাহতিপ্রাপ্ত'}
                              </span>
                            </td>

                            <td className="p-3.5 text-center">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                student.isPublicApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-500'
                              }`}>
                                {student.isPublicApproved ? 'অনুমোদিত' : 'অপ্রকাশিত'}
                              </span>
                            </td>

                            <td className="p-3.5 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => setViewingStudent(student)}
                                  title="সম্পূর্ণ প্রোফাইল দেখুন"
                                  className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    setIdCardStudent(student);
                                    setActiveModule('idcard');
                                  }}
                                  title="ডিজিটাল আইডি কার্ড তৈরি ও প্রিন্ট"
                                  className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 cursor-pointer"
                                >
                                  <CreditCard className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleOpenEditStudent(student)}
                                  title="সম্পাদনা"
                                  className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 cursor-pointer"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={actionLoading}
                                  onClick={() => handleDeleteStudent(student)}
                                  title="মুছে ফেলুন"
                                  className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 cursor-pointer disabled:opacity-40"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= 3. DIGITAL ID & EXAM CARD GENERATOR MODULE ================= */}
          {activeModule === 'idcard' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
                    শিক্ষার্থী ডিজিটাল আইডি কার্ড ও পরীক্ষার প্রবেশপত্র জেনারেটর
                  </h2>
                  <p className="text-xs text-stone-500">
                    ডাটাবেজে সংরক্ষিত যেকোনো শিক্ষার্থীর জন্য ডিজিটাল আইডি কার্ড ও পরীক্ষার প্রবেশপত্র (Admit Card) তৈরি ও প্রিন্ট
                  </p>
                </div>
                {idCardStudent && (
                  <button
                    onClick={() => setIdCardStudent(null)}
                    className="self-start sm:self-auto bg-stone-200 hover:bg-stone-300 text-stone-700 font-semibold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer"
                  >
                    তালিকা থেকে বাছাই
                  </button>
                )}
              </div>

              {/* ID Card Options & Student Switcher Bar */}
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200 flex flex-wrap items-center justify-between gap-4">
                <div className="flex-1 min-w-[240px]">
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">শিক্ষার্থী নির্বাচন / পরিবর্তন করুন:</label>
                  <select
                    value={idCardStudent?.id || ''}
                    onChange={(e) => {
                      const found = students.find(s => s.id === e.target.value);
                      if (found) setIdCardStudent(found);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white focus:ring-2 focus:ring-emerald-700 font-medium cursor-pointer"
                  >
                    <option value="" disabled>শিক্ষার্থী বাছাই করুন...</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.studentId} - {s.fullName} ({s.classOrDepartment})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="w-36">
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">শিক্ষাবর্ষ / সেশন:</label>
                  <input
                    type="text"
                    value={idCardValidityYear}
                    onChange={(e) => setIdCardValidityYear(e.target.value)}
                    placeholder="২০২৪-২০২৫"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs"
                  />
                </div>

                <div className="flex items-center gap-4 pt-4 sm:pt-0">
                  <label className="flex items-center gap-1.5 text-xs text-stone-700 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={idCardShowBlood}
                      onChange={(e) => setIdCardShowBlood(e.target.checked)}
                      className="rounded text-emerald-700 focus:ring-emerald-700"
                    />
                    <span>রক্তের গ্রুপ</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-stone-700 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={idCardShowPhone}
                      onChange={(e) => setIdCardShowPhone(e.target.checked)}
                      className="rounded text-emerald-700 focus:ring-emerald-700"
                    />
                    <span>অভিভাবক ফোন</span>
                  </label>
                </div>
              </div>

              {idCardStudent ? (
                <PrintableIdCard
                  student={idCardStudent}
                  validityYear={idCardValidityYear}
                  showBloodGroup={idCardShowBlood}
                  showGuardianPhone={idCardShowPhone}
                  settings={settings}
                  onClose={() => setIdCardStudent(null)}
                />
              ) : (
                <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-stone-200 text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
                    <CreditCard className="w-8 h-8" />
                  </div>
                  <h3 className="font-bold text-base text-emerald-950">
                    আইডি বা পরীক্ষার কার্ড তৈরির জন্য শিক্ষার্থী নির্বাচন করুন
                  </h3>
                  <p className="text-xs text-stone-500 max-w-md mx-auto">
                    উপরের ড্রপডাউন থেকে যেকোনো শিক্ষার্থী নির্বাচন করুন অথবা শিক্ষার্থী ব্যবস্থাপনা টেবিলে গিয়ে যেকোনো শিক্ষার্থীর পাশে থাকা আইডি কার্ড আইকনে ক্লিক করুন।
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ================= 4. HIFZ GRADUATES MANAGEMENT MODULE ================= */}
          {activeModule === 'graduates' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
                    হাফেজে কুরআন গ্যালারি পরিচালনা
                  </h2>
                  <p className="text-xs text-stone-500">
                    শুধুমাত্র কর্তৃপক্ষ কর্তৃক যাচাইকৃত সম্পন্নকারীদের তালিকাভুক্তি ও সনদ আপলোড
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingGraduate(null);
                    setGraduateForm({
                      fullName: '',
                      studentId: '',
                      photoUrl: '',
                      completionYear: String(new Date().getFullYear()),
                      certificateUrl: '',
                      biography: '',
                      isVerified: true
                    });
                    setGraduateModalOpen(true);
                  }}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow"
                >
                  <Plus className="w-4 h-4 text-amber-300" />
                  <span>নতুন হাফেজ যুক্ত করুন</span>
                </button>
              </div>

              {/* Graduates List Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {graduates.map(grad => (
                  <div key={grad.id} className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm flex items-start gap-3">
                    <div className="w-16 h-16 rounded-xl bg-stone-100 overflow-hidden flex-shrink-0 border border-amber-400 flex items-center justify-center">
                      {grad.photoUrl ? (
                        <img src={grad.photoUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Award className="w-8 h-8 text-amber-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                          {grad.completionYear} সাল
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingGraduate(grad);
                              setGraduateForm({
                                fullName: grad.fullName,
                                studentId: grad.studentId || '',
                                photoUrl: grad.photoUrl || '',
                                completionYear: grad.completionYear,
                                certificateUrl: grad.certificateUrl || '',
                                biography: grad.biography || '',
                                isVerified: grad.isVerified
                              });
                              setGraduateModalOpen(true);
                            }}
                            className="p-1 rounded hover:bg-stone-100 text-stone-600 cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handleDeleteGraduate(grad)}
                            title="হাফেজ রেকর্ড মুছে ফেলুন"
                            className="p-1 rounded hover:bg-red-50 text-red-600 cursor-pointer disabled:opacity-40"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <h4 className="font-bold text-sm text-emerald-950 truncate">{grad.fullName}</h4>
                      {grad.biography && (
                        <p className="text-[11px] text-stone-500 line-clamp-2">{grad.biography}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= 5. ADMISSION INQUIRIES MODULE ================= */}
          {activeModule === 'inquiries' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
                  অনলাইন ভর্তি আবেদন পর্যালোচনা
                </h2>
                <p className="text-xs text-stone-500">
                  ওয়েবসাইটের পাবলিক ফরম থেকে জমাকৃত আবেদনসমূহ। অনুমোদনের পর সরাসরি শিক্ষার্থী ডাটাবেজে অন্তর্ভুক্ত করতে পারবেন।
                </p>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#044e3b] text-white">
                      <tr>
                        <th className="p-3.5 font-bold">শিক্ষার্থীর নাম</th>
                        <th className="p-3.5 font-bold">পিতা/অভিভাবক ও ফোন</th>
                        <th className="p-3.5 font-bold">আকাঙ্ক্ষিত বিভাগ</th>
                        <th className="p-3.5 font-bold">ঠিকানা</th>
                        <th className="p-3.5 font-bold">অবস্থা</th>
                        <th className="p-3.5 font-bold text-right">পদক্ষেপ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200 text-stone-700">
                      {inquiries.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-stone-400">
                            কোনো নতুন ভর্তি আবেদন জমা নেই।
                          </td>
                        </tr>
                      ) : (
                        inquiries.map(inq => (
                          <tr key={inq.id} className="hover:bg-stone-50">
                            <td className="p-3.5 font-bold text-emerald-950">
                              {inq.studentName}
                            </td>
                            <td className="p-3.5">
                              <span className="block font-medium">{inq.guardianName}</span>
                              <span className="text-emerald-800 font-semibold">{inq.phone}</span>
                            </td>
                            <td className="p-3.5">{inq.desiredDepartment}</td>
                            <td className="p-3.5 text-stone-600 max-w-xs truncate">{inq.address}</td>
                            <td className="p-3.5">
                              <select
                                value={inq.status}
                                onChange={async (e) => {
                                  await updateInquiryStatus(inq.id, e.target.value as any, currentAdminEmail);
                                  await onRefreshData();
                                  showNotification('আবেদনের অবস্থা হালনাগাদ করা হয়েছে।');
                                }}
                                className="px-2 py-1 rounded-lg border border-stone-300 text-[11px] bg-white font-semibold"
                              >
                                <option value="pending">অপেক্ষমাণ (Pending)</option>
                                <option value="reviewed">পর্যালোচিত (Reviewed)</option>
                                <option value="approved">অনুমোদিত (Approved)</option>
                                <option value="rejected">বাতিল (Rejected)</option>
                              </select>
                            </td>
                            <td className="p-3.5 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleEnrollInquiry(inq)}
                                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer"
                                  title="ভর্তিকৃত শিক্ষার্থী হিসেবে রেজিস্টার করুন"
                                >
                                  ভর্তি চূড়ান্ত করুন
                                </button>
                                <button
                                  type="button"
                                  disabled={actionLoading}
                                  onClick={() => handleDeleteInquiry(inq)}
                                  title="ভর্তি আবেদন মুছে ফেলুন"
                                  className="p-1 rounded text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-40"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= 6. NOTICES MANAGEMENT MODULE ================= */}
          {activeModule === 'notices' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
                    নোটিশ ও বিজ্ঞপ্তি ব্যবস্থাপনা
                  </h2>
                  <p className="text-xs text-stone-500">
                    মাদ্রাসার অফিসিয়াল নোটিশ তৈরি, সংশোধন, প্রকাশ ও প্রত্যাহার
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingNotice(null);
                    setNoticeForm({
                      title: '',
                      content: '',
                      publishDate: new Date().toISOString().split('T')[0],
                      isImportant: false,
                      isPublished: true,
                      attachmentUrl: ''
                    });
                    setNoticeModalOpen(true);
                  }}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow"
                >
                  <Plus className="w-4 h-4 text-amber-300" />
                  <span>নতুন নোটিশ লিখুন</span>
                </button>
              </div>

              <div className="space-y-3">
                {notices.map(notice => (
                  <div key={notice.id} className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-stone-500">{notice.publishDate}</span>
                        {notice.isImportant && (
                          <span className="bg-red-100 text-red-700 font-bold text-[9px] px-2 py-0.5 rounded-full">
                            জরুরি
                          </span>
                        )}
                        <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full ${
                          notice.isPublished ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                        }`}>
                          {notice.isPublished ? 'ওয়েবসাইটে প্রকাশিত' : 'অপ্রকাশিত খসড়া'}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-emerald-950">{notice.title}</h4>
                      <p className="text-xs text-stone-600 line-clamp-2">{notice.content}</p>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={() => {
                          setEditingNotice(notice);
                          setNoticeForm({
                            title: notice.title,
                            content: notice.content,
                            publishDate: notice.publishDate,
                            isImportant: notice.isImportant,
                            isPublished: notice.isPublished,
                            attachmentUrl: notice.attachmentUrl || ''
                          });
                          setNoticeModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => handleDeleteNotice(notice)}
                        title="নোটিশটি মুছে ফেলুন"
                        className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 cursor-pointer disabled:opacity-40"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= 7. GALLERY MANAGEMENT MODULE ================= */}
          {activeModule === 'gallery' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
                    ফটো গ্যালারি পরিচালনা
                  </h2>
                  <p className="text-xs text-stone-500">
                    মাদ্রাসার কার্যক্রম, ভবন ও মাহফিলের স্থিরচিত্র আপলোড ও সাজানো
                  </p>
                </div>
                <button
                  onClick={() => {
                    setGalleryForm({
                      title: '',
                      category: 'academic',
                      imageUrl: '',
                      caption: '',
                      orderIndex: galleryImages.length + 1
                    });
                    setGalleryModalOpen(true);
                  }}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow"
                >
                  <Plus className="w-4 h-4 text-amber-300" />
                  <span>নতুন ছবি যুক্ত করুন</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {galleryImages.map(img => (
                  <div key={img.id} className="bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-sm relative group">
                    <div className="h-36 bg-stone-100 overflow-hidden">
                      <img src={img.imageUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="p-2.5">
                      <p className="font-bold text-xs text-emerald-950 truncate">{img.title}</p>
                      <span className="text-[10px] text-stone-400 capitalize">{img.category}</span>
                    </div>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() => handleDeleteGallery(img)}
                      title="ছবি মুছে ফেলুন"
                      className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition shadow cursor-pointer disabled:opacity-40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= 8. INSTITUTIONAL REPORTS & ANALYTICS MODULE ================= */}
          {activeModule === 'reports' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-emerald-950 flex items-center gap-2">
                    <BarChart3 className="w-6 h-6 text-emerald-700" />
                    <span>প্রাতিষ্ঠানিক রিপোর্ট ও পরিসংখ্যান (Reports)</span>
                  </h2>
                  <p className="text-xs text-stone-500">
                    বিভাগভিত্তিক শিক্ষার্থী বিশ্লেষণ, জরুরি রক্তের গ্রুপ ডোনার তালিকা এবং বাৎসরিক প্রতিবেদন
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow"
                    title="সম্পূর্ণ রিপোর্ট প্রিন্ট করুন"
                  >
                    <Printer className="w-4 h-4 text-amber-300" />
                    <span>রিপোর্ট প্রিন্ট করুন</span>
                  </button>
                  <button
                    onClick={handleExportCsv}
                    className="bg-stone-200 hover:bg-stone-300 text-stone-800 font-semibold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                    title="CSV ফরম্যাটে ডাটা ডাউনলোড করুন"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-800" />
                    <span>CSV ডাউনলোড</span>
                  </button>
                </div>
              </div>

              {/* Key Institutional Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                  <span className="text-[11px] text-stone-500 font-medium">মোট শিক্ষার্থী</span>
                  <p className="text-2xl font-bold text-emerald-950 mt-1">{students.length} জন</p>
                  <span className="text-[10px] text-emerald-700 font-semibold">নিবন্ধিত ডাটাবেজ</span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                  <span className="text-[11px] text-stone-500 font-medium">অধ্যয়নরত শিক্ষার্থী</span>
                  <p className="text-2xl font-bold text-emerald-800 mt-1">
                    {students.filter(s => s.status === 'active').length} জন
                  </p>
                  <span className="text-[10px] text-stone-500">
                    {students.length > 0
                      ? `${Math.round((students.filter(s => s.status === 'active').length / students.length) * 100)}% সক্রিয়`
                      : '০%'}
                  </span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                  <span className="text-[11px] text-stone-500 font-medium">হাফেজে কুরআন</span>
                  <p className="text-2xl font-bold text-amber-600 mt-1">{graduates.length} জন</p>
                  <span className="text-[10px] text-amber-700 font-semibold">যাচাইকৃত সনদপ্রাপ্ত</span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
                  <span className="text-[11px] text-stone-500 font-medium">ভর্তি আবেদন</span>
                  <p className="text-2xl font-bold text-blue-900 mt-1">{inquiries.length} টি</p>
                  <span className="text-[10px] text-blue-700 font-semibold">অনলাইন দাখিলকৃত</span>
                </div>
              </div>

              {/* Department-wise Enrollment Report */}
              <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
                <div className="p-4 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-emerald-950">বিভাগভিত্তিক শিক্ষার্থী বিশ্লেষণ ও বণ্টন</h3>
                    <p className="text-[11px] text-stone-500">প্রতিটি বিভাগে সক্রিয় ও উত্তীর্ণ শিক্ষার্থীর পরিসংখ্যান</p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#044e3b] text-white">
                      <tr>
                        <th className="p-3 font-bold">বিভাগের নাম</th>
                        <th className="p-3 font-bold text-center">মোট শিক্ষার্থী</th>
                        <th className="p-3 font-bold text-center">অধ্যয়নরত</th>
                        <th className="p-3 font-bold text-center">উত্তীর্ণ</th>
                        <th className="p-3 font-bold text-right">অনুপাত / হার</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200 text-stone-700">
                      {settings.departments.map(dept => {
                        const deptStudents = students.filter(s => s.classOrDepartment === dept.name);
                        const activeCount = deptStudents.filter(s => s.status === 'active').length;
                        const gradCount = deptStudents.filter(s => s.status === 'graduated').length;
                        const pct = students.length > 0 ? Math.round((deptStudents.length / students.length) * 100) : 0;
                        return (
                          <tr key={dept.id} className="hover:bg-stone-50">
                            <td className="p-3 font-semibold text-emerald-950">
                              <span>{dept.name}</span>
                              <span className="block text-[10px] text-stone-400 font-normal">{dept.description}</span>
                            </td>
                            <td className="p-3 text-center font-bold text-stone-900">{deptStudents.length} জন</td>
                            <td className="p-3 text-center text-emerald-800 font-semibold">{activeCount} জন</td>
                            <td className="p-3 text-center text-amber-700 font-semibold">{gradCount} জন</td>
                            <td className="p-3 text-right">
                              <span className="bg-emerald-100 text-emerald-900 font-bold px-2 py-0.5 rounded-full text-[11px]">
                                {pct}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Emergency Blood Donor Directory Report */}
              <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
                <div className="p-4 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-emerald-950 flex items-center gap-2">
                      <span className="text-red-600 font-bold">●</span>
                      <span>জরুরি রক্তের গ্রুপ ও ডোনার শিক্ষার্থী ডিরেক্টরি</span>
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      জরুরি চিকিৎসার প্রয়োজনে মাদ্রাসার শিক্ষার্থীদের রক্তের গ্রুপ ও অভিভাবকের জরুরি ফোন নম্বর
                    </p>
                  </div>
                </div>
                <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => {
                    const count = students.filter(s => s.bloodGroup === bg).length;
                    return (
                      <div key={bg} className="p-3 rounded-xl border border-stone-200 bg-stone-50/60 flex items-center justify-between">
                        <div>
                          <span className="text-sm font-black text-red-600">{bg}</span>
                          <p className="text-[10px] text-stone-500">গ্রুপের শিক্ষার্থী</p>
                        </div>
                        <span className="text-base font-bold text-stone-800">{count} জন</span>
                      </div>
                    );
                  })}
                </div>
                <div className="overflow-x-auto border-t border-stone-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-stone-100 text-stone-700">
                      <tr>
                        <th className="p-3 font-bold">শিক্ষার্থীর নাম ও আইডি</th>
                        <th className="p-3 font-bold">রক্তের গ্রুপ</th>
                        <th className="p-3 font-bold">বিভাগ</th>
                        <th className="p-3 font-bold">অভিভাবক ও যোগাযোগ ফোন</th>
                        <th className="p-3 font-bold">ঠিকানা</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200 text-stone-700">
                      {students.map(s => (
                        <tr key={s.id} className="hover:bg-stone-50">
                          <td className="p-3 font-medium text-emerald-950">
                            {s.fullName}
                            <span className="block font-mono text-[10px] text-stone-400">{s.studentId}</span>
                          </td>
                          <td className="p-3">
                            <span className="inline-block px-2 py-0.5 rounded-full font-bold text-[11px] bg-red-100 text-red-700">
                              {s.bloodGroup || 'অজানা'}
                            </span>
                          </td>
                          <td className="p-3 text-stone-600">{s.classOrDepartment}</td>
                          <td className="p-3">
                            <span className="font-semibold text-emerald-900 block">{s.guardianPhone}</span>
                            <span className="text-[10px] text-stone-500">{s.fatherName}</span>
                          </td>
                          <td className="p-3 text-stone-600 max-w-xs truncate">{s.fullAddress || 'ডিমলা, নীলফামারী'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Yearly Hifz Completion Report */}
              <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
                <div className="p-4 bg-stone-50 border-b border-stone-200">
                  <h3 className="font-bold text-sm text-emerald-950">সালভিত্তিক হিফজ সমাপনকারীদের প্রতিবেদন</h3>
                  <p className="text-[11px] text-stone-500">মাদ্রাসার গর্ব—কুরআন হিফজ সমাপ্তকারী হাফেজগণের বাৎসরিক তালিকা</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#044e3b] text-white">
                      <tr>
                        <th className="p-3 font-bold">সমাপ্তির বছর</th>
                        <th className="p-3 font-bold">হাফেজ সংখ্যা</th>
                        <th className="p-3 font-bold">হাফেজগণের নাম</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200 text-stone-700">
                      {Array.from(new Set(graduates.map(g => g.completionYear))).sort().reverse().map(year => {
                        const yearGrads = graduates.filter(g => g.completionYear === year);
                        return (
                          <tr key={year} className="hover:bg-stone-50">
                            <td className="p-3 font-bold text-amber-700 font-mono text-sm">{year} সাল</td>
                            <td className="p-3 font-bold text-stone-900">{yearGrads.length} জন</td>
                            <td className="p-3">
                              <div className="flex flex-wrap gap-1.5">
                                {yearGrads.map(g => (
                                  <span key={g.id} className="bg-stone-100 text-emerald-950 px-2 py-0.5 rounded-lg border border-stone-200 text-[11px] font-medium">
                                    {g.fullName}
                                  </span>
                                ))}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= 9. COMMITTEE & MUHTAMIM MANAGEMENT MODULE ================= */}
          {activeModule === 'committee' && (
            <div className="space-y-8 max-w-5xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-emerald-950 flex items-center gap-2">
                  <Users className="w-6 h-6 text-emerald-700" />
                  <span>পরিচালনা কমিটি ও মুহতামিম পরিচিতি ব্যবস্থাপনা</span>
                </h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  মাদ্রাসার সম্মানিত মুহতামিম সাহেবের প্রোফাইল এবং মসজিদ ও মাদ্রাসা পরিচালনা কমিটির সদস্যদের তথ্য, ছবি, ক্রম ও স্ট্যাটাস পরিচালনা করুন
                </p>
              </div>

              {/* PART 1: MUHTAMIM PROFILE SETTINGS */}
              <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-[#033426] text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-2xl bg-amber-400/20 text-amber-300 border border-amber-400/30">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-white">মুহতামিম সাহেবের পরিচিতি ও বার্তা</h3>
                      <p className="text-xs text-emerald-200">পরিচিতি পেজের শীর্ষ বিশেষ সেকশন</p>
                    </div>
                  </div>
                  <span className="text-xs bg-emerald-800/80 text-amber-300 px-3 py-1 rounded-full border border-amber-400/30">
                    পাবলিক পরিচিতি পেজে প্রদর্শিত
                  </span>
                </div>

                <form onSubmit={handleSaveMuhtamimProfile} className="p-6 sm:p-8 space-y-6 text-xs sm:text-sm">
                  {/* Photo & Core Information */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    {/* Photo Box */}
                    <div className="md:col-span-4 flex flex-col items-center text-center p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                      <div className="w-32 h-32 rounded-2xl overflow-hidden border-2 border-amber-400 bg-white shadow-md relative group flex items-center justify-center">
                        {muhtamimForm.photoUrl ? (
                          <StoredImage
                            src={muhtamimForm.photoUrl}
                            alt="মুহতামিম"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-emerald-950 text-white flex flex-col items-center justify-center p-2 text-center">
                            <UserCheck className="w-8 h-8 text-amber-300 mb-1" />
                            <span className="text-[10px] text-emerald-200">ছবি আপলোড করা নেই</span>
                          </div>
                        )}
                      </div>

                      <input
                        ref={muhtamimPhotoInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleMuhtamimPhotoUpload}
                        className="hidden"
                      />

                      <div className="flex flex-col gap-2 w-full">
                        <button
                          type="button"
                          onClick={() => muhtamimPhotoInputRef.current?.click()}
                          className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold py-2 px-3 rounded-xl cursor-pointer flex items-center justify-center gap-1.5 shadow"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{muhtamimForm.photoUrl ? 'ছবি পরিবর্তন করুন' : 'ছবি আপলোড করুন'}</span>
                        </button>
                        {muhtamimForm.photoUrl && (
                          <button
                            type="button"
                            onClick={handleRemoveMuhtamimPhoto}
                            className="text-stone-500 hover:text-red-600 text-xs py-1 transition cursor-pointer"
                          >
                            ছবি মুছে ফেলুন
                          </button>
                        )}
                      </div>
                      <p className="text-[10px] text-stone-500 leading-tight">
                        JPG, PNG অথবা WebP ফরম্যাট। স্বয়ংক্রিয় অপ্টিমাইজড।
                      </p>
                    </div>

                    {/* Inputs */}
                    <div className="md:col-span-8 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="font-semibold text-stone-700">মুহতামিম সাহেবের পূর্ণ নাম *</label>
                          <input
                            type="text"
                            required
                            value={muhtamimForm.name}
                            onChange={(e) => setMuhtamimForm({ ...muhtamimForm, name: e.target.value })}
                            placeholder="মাওলানা মুফতি মুহাম্মদ আব্দুল্লাহ"
                            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white focus:ring-2 focus:ring-emerald-700"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-semibold text-stone-700">পদবী *</label>
                          <input
                            type="text"
                            required
                            value={muhtamimForm.designation}
                            onChange={(e) => setMuhtamimForm({ ...muhtamimForm, designation: e.target.value })}
                            placeholder="মুহতামিম ও শায়খুল হাদীস"
                            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white focus:ring-2 focus:ring-emerald-700"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="font-semibold text-stone-700">শিক্ষাগত যোগ্যতা ও সনদ</label>
                        <input
                          type="text"
                          value={muhtamimForm.qualifications}
                          onChange={(e) => setMuhtamimForm({ ...muhtamimForm, qualifications: e.target.value })}
                          placeholder="দাওরায়ে হাদীস (মাস্টার্স), উলূমুল কুরআন ও ক্বিরাত বিশেষজ্ঞ"
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white focus:ring-2 focus:ring-emerald-700"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-semibold text-stone-700">সংক্ষিপ্ত জীবনী ও কর্মজীবন</label>
                        <textarea
                          rows={2}
                          value={muhtamimForm.bio}
                          onChange={(e) => setMuhtamimForm({ ...muhtamimForm, bio: e.target.value })}
                          placeholder="মুহতামিম সাহেবের সংক্ষিপ্ত দ্বীনি শিক্ষা ও কর্মজীবনের বিবরণ..."
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white focus:ring-2 focus:ring-emerald-700"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Message */}
                  <div className="space-y-1 pt-2">
                    <label className="font-semibold text-stone-700">মুহতামিম সাহেবের বাণী (Message)</label>
                    <textarea
                      rows={3}
                      value={muhtamimForm.message}
                      onChange={(e) => setMuhtamimForm({ ...muhtamimForm, message: e.target.value })}
                      placeholder="অভিভাবক ও শুভাকাঙ্ক্ষীদের উদ্দেশ্যে মুহতামিম সাহেবের বক্তব্য বা দিকনির্দেশনামূলক বাণী..."
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-stone-100">
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer shadow disabled:opacity-50"
                    >
                      {actionLoading ? 'সংরক্ষণ হচ্ছে...' : 'মুহতামিম প্রোফাইল সংরক্ষণ করুন'}
                    </button>
                    <span className="text-[11px] text-stone-400">
                      সংরক্ষণের সাথে সাথে পরিচিতি পেজ আপডেট হবে
                    </span>
                  </div>
                </form>
              </div>

              {/* PART 1.5: ASSISTANT MUHTAMIMS MANAGEMENT (সহকারী মুহতামিমগণ) */}
              <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden space-y-4 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-emerald-950 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-500" />
                      <span>সহকারী মুহতামিমগণ তালিকা ও ব্যবস্থাপনা</span>
                    </h3>
                    <p className="text-xs text-stone-500">
                      মাদ্রাসার সম্মানিত সহকারী ও নায়েবে মুহতামিমগণের প্রোফাইল ও দায়িত্ব পরিচালনা করুন (মূল মুহতামিম প্রোফাইল থেকে সম্পূর্ণ স্বতন্ত্র)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleOpenAddAsst}
                      disabled={actionLoading}
                      className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer shadow flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4 text-amber-300" />
                      <span>সহকারী মুহতামিম যোগ করুন</span>
                    </button>
                  </div>
                </div>

                {/* Assistant Muhtamims Table */}
                {assistantMuhtamims.length === 0 ? (
                  <div className="text-center py-10 text-stone-400 space-y-3">
                    <UserCheck className="w-12 h-12 mx-auto text-stone-300" />
                    <p className="text-xs sm:text-sm">বর্তমানে কোনো সহকারী মুহতামিমের তথ্য যুক্ত নেই।</p>
                    <button
                      type="button"
                      onClick={handleOpenAddAsst}
                      className="text-xs text-emerald-700 font-bold underline cursor-pointer"
                    >
                      সহকারী মুহতামিম যোগ করতে এখানে ক্লিক করুন
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-stone-50 text-stone-700 border-b border-stone-200">
                        <tr>
                          <th className="p-3 font-semibold text-center w-24">ক্রমবিন্যাস</th>
                          <th className="p-3 font-semibold w-16">ছবি</th>
                          <th className="p-3 font-semibold">নাম ও শিক্ষাগত যোগ্যতা</th>
                          <th className="p-3 font-semibold">পদবী</th>
                          <th className="p-3 font-semibold">মোবাইল</th>
                          <th className="p-3 font-semibold text-center">ওয়েবসাইট স্ট্যাটাস</th>
                          <th className="p-3 font-semibold text-center">অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {[...assistantMuhtamims]
                          .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0))
                          .map((asst, index, array) => (
                            <tr key={asst.id} className="hover:bg-stone-50/80 transition-colors">
                              {/* Order & Reordering buttons */}
                              <td className="p-3 text-center">
                                <div className="flex items-center justify-center gap-1">
                                  <span className="font-mono font-bold text-xs w-5 text-stone-600">
                                    {index + 1}
                                  </span>
                                  <div className="flex flex-col gap-0.5">
                                    <button
                                      type="button"
                                      disabled={index === 0 || actionLoading}
                                      onClick={() => handleMoveAsst(asst.id, 'up')}
                                      title="উপরে স্থানান্তর করুন"
                                      className="p-1 rounded hover:bg-stone-200 disabled:opacity-20 text-stone-600 cursor-pointer disabled:cursor-not-allowed"
                                    >
                                      <ArrowUp className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={index === array.length - 1 || actionLoading}
                                      onClick={() => handleMoveAsst(asst.id, 'down')}
                                      title="নিচে স্থানান্তর করুন"
                                      className="p-1 rounded hover:bg-stone-200 disabled:opacity-20 text-stone-600 cursor-pointer disabled:cursor-not-allowed"
                                    >
                                      <ArrowDown className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </td>

                              {/* Photo */}
                              <td className="p-3">
                                <div className="w-10 h-10 rounded-full overflow-hidden border border-amber-400 bg-stone-100 flex items-center justify-center shadow-sm">
                                  {asst.photoUrl ? (
                                    <StoredImage src={asst.photoUrl} alt={asst.name} className="w-full h-full object-cover" />
                                  ) : (
                                    <UserCheck className="w-4 h-4 text-emerald-800" />
                                  )}
                                </div>
                              </td>

                              {/* Name & Qualifications */}
                              <td className="p-3">
                                <div className="font-bold text-emerald-950">{asst.name}</div>
                                {asst.qualifications && (
                                  <p className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">
                                    {asst.qualifications}
                                  </p>
                                )}
                                {asst.bio && (
                                  <p className="text-[10px] text-stone-400 line-clamp-1 italic">
                                    {asst.bio}
                                  </p>
                                )}
                              </td>

                              {/* Designation */}
                              <td className="p-3">
                                <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                                  {asst.designation}
                                </span>
                              </td>

                              {/* Phone */}
                              <td className="p-3 text-stone-600 font-mono text-xs">
                                {asst.phone ? (
                                  <a href={`tel:${asst.phone}`} className="text-emerald-700 hover:underline">
                                    {asst.phone}
                                  </a>
                                ) : (
                                  <span className="text-stone-300">-</span>
                                )}
                              </td>

                              {/* Website Status Toggle */}
                              <td className="p-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleTogglePublishAsst(asst)}
                                  disabled={actionLoading}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                                    asst.isPublished !== false
                                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                      : 'bg-stone-200 text-stone-600 hover:bg-stone-300'
                                  }`}
                                  title="স্ট্যাটাস পরিবর্তন করতে ক্লিক করুন"
                                >
                                  {asst.isPublished !== false ? (
                                    <>
                                      <Eye className="w-3 h-3 text-emerald-700" />
                                      <span>প্রকাশিত</span>
                                    </>
                                  ) : (
                                    <>
                                      <EyeOff className="w-3 h-3 text-stone-500" />
                                      <span>অপ্রকাশিত</span>
                                    </>
                                  )}
                                </button>
                              </td>

                              {/* Action buttons */}
                              <td className="p-3 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditAsst(asst)}
                                    title="সম্পাদনা করুন"
                                    className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 transition cursor-pointer"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteAsst(asst)}
                                    title="মুছে ফেলুন"
                                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 transition cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* PART 2: MANAGING COMMITTEE MEMBERS */}
              <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden space-y-4 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-emerald-950 flex flex-wrap items-center gap-2">
                      <Users className="w-5 h-5 text-emerald-700" />
                      <span>মসজিদ ও মাদ্রাসা পরিচালনা কমিটি তালিকা</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold border border-emerald-300">
                        মোট সদস্য: {activeCommitteeMembers.length} জন
                      </span>
                    </h3>
                    <p className="text-xs text-stone-500">
                      সদস্য যুক্ত করুন, সম্পাদনা করুন, ক্রম পরিবর্তন করুন এবং প্রকাশনা নিয়ন্ত্রণ করুন
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRestoreDefaultCommittee}
                      disabled={actionLoading}
                      className="bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold px-3 py-2 rounded-xl border border-stone-200 transition cursor-pointer flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>ডিফল্ট তালিকা রিস্টোর</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenAddCommitteeMember}
                      disabled={actionLoading}
                      className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer shadow flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4 text-amber-300" />
                      <span>নতুন সদস্য যোগ করুন</span>
                    </button>
                  </div>
                </div>

                {/* Committee Members Table */}
                {activeCommitteeMembers.length === 0 ? (
                  <div className="text-center py-12 text-stone-400 space-y-3">
                    <Users className="w-12 h-12 mx-auto text-stone-300" />
                    <p className="text-xs sm:text-sm">কোনো পরিচালনা কমিটি সদস্য পাওয়া যায়নি।</p>
                    <button
                      type="button"
                      onClick={handleRestoreDefaultCommittee}
                      className="text-xs text-emerald-700 font-bold underline"
                    >
                      ডিফল্ট কমিটি তালিকা লোড করতে ক্লিক করুন
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-stone-50 text-stone-700 border-b border-stone-200">
                        <tr>
                          <th className="p-3 font-semibold text-center w-24">ক্রমবিন্যাস</th>
                          <th className="p-3 font-semibold w-16">ছবি</th>
                          <th className="p-3 font-semibold">নাম ও বিবরণ</th>
                          <th className="p-3 font-semibold">পদবী</th>
                          <th className="p-3 font-semibold">মোবাইল</th>
                          <th className="p-3 font-semibold text-center">ওয়েবসাইট স্ট্যাটাস</th>
                          <th className="p-3 font-semibold text-center">অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {[...activeCommitteeMembers]
                          .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0))
                          .map((member, index, array) => (
                            <tr key={member.id} className="hover:bg-stone-50/80 transition-colors">
                              {/* Order & Reordering buttons */}
                              <td className="p-3 text-center">
                                <div className="flex items-center justify-center gap-1">
                                  <span className="font-mono font-bold text-xs w-5 text-stone-600">
                                    {index + 1}
                                  </span>
                                  <div className="flex flex-col gap-0.5">
                                    <button
                                      type="button"
                                      disabled={index === 0 || actionLoading}
                                      onClick={() => handleMoveCommitteeMember(member.id, 'up')}
                                      title="উপরে স্থানান্তর করুন"
                                      className="p-1 rounded hover:bg-stone-200 disabled:opacity-20 text-stone-600 cursor-pointer disabled:cursor-not-allowed"
                                    >
                                      <ArrowUp className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={index === array.length - 1 || actionLoading}
                                      onClick={() => handleMoveCommitteeMember(member.id, 'down')}
                                      title="নিচে স্থানান্তর করুন"
                                      className="p-1 rounded hover:bg-stone-200 disabled:opacity-20 text-stone-600 cursor-pointer disabled:cursor-not-allowed"
                                    >
                                      <ArrowDown className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </td>

                              {/* Photo */}
                              <td className="p-3">
                                <div className="w-10 h-10 rounded-full overflow-hidden border border-amber-400 bg-stone-100 flex items-center justify-center shadow-sm">
                                  {member.photoUrl ? (
                                    <StoredImage src={member.photoUrl} alt={member.name} className="w-full h-full object-cover" />
                                  ) : (
                                    <Users className="w-4 h-4 text-emerald-800" />
                                  )}
                                </div>
                              </td>

                              {/* Name & Bio */}
                              <td className="p-3">
                                <div className="font-bold text-emerald-950 text-xs sm:text-sm">
                                  {member.name}
                                </div>
                                {member.bio && (
                                  <div className="text-[11px] text-stone-500 line-clamp-1 max-w-xs mt-0.5">
                                    {member.bio}
                                  </div>
                                )}
                              </td>

                              {/* Designation */}
                              <td className="p-3">
                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                  member.designation.includes('সভাপতি')
                                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                                    : member.designation.includes('সম্পাদক')
                                    ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                    : member.designation.includes('কোষাধ্যক্ষ')
                                    ? 'bg-orange-100 text-orange-900 border-orange-300'
                                    : 'bg-stone-100 text-stone-800 border-stone-200'
                                }`}>
                                  {member.designation}
                                </span>
                              </td>

                              {/* Phone */}
                              <td className="p-3 text-stone-600 text-xs font-mono">
                                {member.phone || '-'}
                              </td>

                              {/* Publish Status Toggle */}
                              <td className="p-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleTogglePublishCommitteeMember(member)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                                    member.isPublished !== false
                                      ? 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
                                      : 'bg-stone-200 text-stone-600 hover:bg-stone-300'
                                  }`}
                                  title="ক্লিক করে স্ট্যাটাস পরিবর্তন করুন"
                                >
                                  {member.isPublished !== false ? (
                                    <>
                                      <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                                      <span>প্রকাশিত</span>
                                    </>
                                  ) : (
                                    <>
                                      <EyeOff className="w-3 h-3 text-stone-500" />
                                      <span>অপ্রকাশিত</span>
                                    </>
                                  )}
                                </button>
                              </td>

                              {/* Actions */}
                              <td className="p-3 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditCommitteeMember(member)}
                                    title="সম্পাদনা করুন"
                                    className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50 transition cursor-pointer"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={actionLoading}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleRequestDeleteCommitteeMember(member);
                                    }}
                                    title="মুছে ফেলুন"
                                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer flex items-center justify-center"
                                  >
                                    {deletingCommitteeMemberId === member.id ? (
                                      <Loader2 className="w-4 h-4 animate-spin text-red-600 pointer-events-none" />
                                    ) : (
                                      <Trash2 className="w-4 h-4 pointer-events-none" />
                                    )}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= 10. WEBSITE SETTINGS MODULE ================= */}
          {activeModule === 'settings' && (
            <div className="space-y-6 max-w-4xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
                  ওয়েবসাইট তথ্য ও কন্টেন্ট সেটিংস
                </h2>
                <p className="text-xs text-stone-500">
                  কোড পরিবর্তন না করেই মাদ্রাসার নাম, স্লোগান, ইতিহাস, মিশন এবং যোগাযোগ তথ্য হালনাগাদ করুন
                </p>
              </div>

              {/* Homepage Hero Banner Section */}
              {renderBannerSettings()}

              <div className="pt-4 border-t border-stone-200">
                <h3 className="text-base sm:text-lg font-bold text-emerald-950 mb-1">
                  মাদ্রাসার সাধারণ প্রাতিষ্ঠানিক তথ্য
                </h3>
                <p className="text-xs text-stone-500 mb-4">
                  মাদ্রাসার আরবি নাম, যোগাযোগ তথ্য, ইতিহাস ও মিশন বিবরণী
                </p>
              </div>

              <form onSubmit={handleSaveSettings} className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-4 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">মাদ্রাসার নাম (বাংলা)</label>
                    <input
                      type="text"
                      value={settingsForm.madrasaName}
                      onChange={(e) => setSettingsForm({ ...settingsForm, madrasaName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">মাদ্রাসার নাম (আরবি)</label>
                    <input
                      type="text"
                      value={settingsForm.madrasaNameArabic}
                      onChange={(e) => setSettingsForm({ ...settingsForm, madrasaNameArabic: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm font-arabic focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">স্লোগান</label>
                    <input
                      type="text"
                      value={settingsForm.slogan}
                      onChange={(e) => setSettingsForm({ ...settingsForm, slogan: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">প্রতিষ্ঠা সাল</label>
                    <input
                      type="text"
                      value={settingsForm.establishedYear}
                      onChange={(e) => setSettingsForm({ ...settingsForm, establishedYear: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">মোবাইল নম্বর</label>
                    <input
                      type="text"
                      value={settingsForm.phone}
                      onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">হোয়াটসঅ্যাপ নম্বর</label>
                    <input
                      type="text"
                      value={settingsForm.whatsapp}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">ইমেইল ঠিকানা</label>
                    <input
                      type="email"
                      value={settingsForm.email}
                      onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">মাদ্রাসার ঠিকানা ও অবস্থান</label>
                  <input
                    type="text"
                    value={settingsForm.location}
                    onChange={(e) => setSettingsForm({ ...settingsForm, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">মাদ্রাসার ইতিহাস ও পটভূমি</label>
                  <textarea
                    rows={3}
                    value={settingsForm.history}
                    onChange={(e) => setSettingsForm({ ...settingsForm, history: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">লক্ষ্য (Mission)</label>
                    <textarea
                      rows={2}
                      value={settingsForm.mission}
                      onChange={(e) => setSettingsForm({ ...settingsForm, mission: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">রূপকল্প (Vision)</label>
                    <textarea
                      rows={2}
                      value={settingsForm.vision}
                      onChange={(e) => setSettingsForm({ ...settingsForm, vision: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">মুহতামিম সাহেবের নাম</label>
                    <input
                      type="text"
                      value={settingsForm.principalName}
                      onChange={(e) => setSettingsForm({ ...settingsForm, principalName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">মুহতামিমের বাণী</label>
                    <textarea
                      rows={2}
                      value={settingsForm.principalMessage}
                      onChange={(e) => setSettingsForm({ ...settingsForm, principalMessage: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                </div>

                {/* Educational Departments Management */}
                <div className="pt-6 border-t border-stone-200 space-y-4">
                  <div>
                    <h4 className="font-bold text-sm sm:text-base text-emerald-950 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-emerald-700" />
                      <span>মাদ্রাসার শিক্ষা কার্যক্রম ও বিভাগসমূহ সেটিংস</span>
                    </h4>
                    <p className="text-xs text-stone-500">
                      হোমপেজের ৩টি প্রধান শিক্ষা বিভাগের নাম ও বিবরণ এখান থেকে সরাসরি পরিবর্তন করা যাবে
                    </p>
                  </div>

                  <div className="space-y-4">
                    {/* Department 1: Noorani Khana */}
                    <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs sm:text-sm text-emerald-900 flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-emerald-800 text-amber-300 text-[11px] flex items-center justify-center font-bold">১</span>
                          <span>বিভাগ ০১ (নূরানী খানা)</span>
                        </span>
                        <span className="text-[10px] text-stone-500 bg-white px-2 py-0.5 rounded border border-stone-200 font-medium">প্রাথমিক ধাপ</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-stone-700">বিভাগের নাম</label>
                          <input
                            type="text"
                            value={settingsForm.departments?.[0]?.name || ''}
                            onChange={(e) => handleDepartmentUpdate(0, 'name', e.target.value)}
                            placeholder="নূরানী খানা"
                            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-emerald-700"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-stone-700">আরবি নাম (ঐচ্ছিক)</label>
                          <input
                            type="text"
                            value={settingsForm.departments?.[0]?.nameArabic || ''}
                            onChange={(e) => handleDepartmentUpdate(0, 'nameArabic', e.target.value)}
                            placeholder="قسم النوراني"
                            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm font-arabic focus:ring-2 focus:ring-emerald-700"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-stone-700">বিবরণ</label>
                        <input
                          type="text"
                          value={settingsForm.departments?.[0]?.description || ''}
                          onChange={(e) => handleDepartmentUpdate(0, 'description', e.target.value)}
                          placeholder="শিশুদের কুরআন শিক্ষার প্রাথমিক ধাপ।"
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-emerald-700"
                        />
                      </div>
                    </div>

                    {/* Department 2: Nazra Khana */}
                    <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs sm:text-sm text-emerald-900 flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-emerald-800 text-amber-300 text-[11px] flex items-center justify-center font-bold">২</span>
                          <span>বিভাগ ০২ (নাজরা খানা)</span>
                        </span>
                        <span className="text-[10px] text-stone-500 bg-white px-2 py-0.5 rounded border border-stone-200 font-medium">তাজবীদ ও তিলাওয়াত</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-stone-700">বিভাগের নাম</label>
                          <input
                            type="text"
                            value={settingsForm.departments?.[1]?.name || ''}
                            onChange={(e) => handleDepartmentUpdate(1, 'name', e.target.value)}
                            placeholder="নাজরা খানা"
                            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-emerald-700"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-stone-700">আরবি নাম (ঐচ্ছিক)</label>
                          <input
                            type="text"
                            value={settingsForm.departments?.[1]?.nameArabic || ''}
                            onChange={(e) => handleDepartmentUpdate(1, 'nameArabic', e.target.value)}
                            placeholder="قسم الناظرة"
                            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm font-arabic focus:ring-2 focus:ring-emerald-700"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-stone-700">বিবরণ</label>
                        <input
                          type="text"
                          value={settingsForm.departments?.[1]?.description || ''}
                          onChange={(e) => handleDepartmentUpdate(1, 'description', e.target.value)}
                          placeholder="সহিহ শুদ্ধ উচ্চারণ ও তাজবিদের নিয়মে কুরআন তিলাওয়াত শিক্ষা।"
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-emerald-700"
                        />
                      </div>
                    </div>

                    {/* Department 3: Hifz Khana */}
                    <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs sm:text-sm text-emerald-900 flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-emerald-800 text-amber-300 text-[11px] flex items-center justify-center font-bold">৩</span>
                          <span>বিভাগ ০৩ (হিফজ খানা)</span>
                        </span>
                        <span className="text-[10px] text-stone-500 bg-white px-2 py-0.5 rounded border border-stone-200 font-medium">হিফজুল কুরআন</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-stone-700">বিভাগের নাম</label>
                          <input
                            type="text"
                            value={settingsForm.departments?.[2]?.name || ''}
                            onChange={(e) => handleDepartmentUpdate(2, 'name', e.target.value)}
                            placeholder="হিফজ খানা"
                            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-emerald-700"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-stone-700">আরবি নাম (ঐচ্ছিক)</label>
                          <input
                            type="text"
                            value={settingsForm.departments?.[2]?.nameArabic || ''}
                            onChange={(e) => handleDepartmentUpdate(2, 'nameArabic', e.target.value)}
                            placeholder="قسم تحفيظ القرآن الكريم"
                            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm font-arabic focus:ring-2 focus:ring-emerald-700"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-stone-700">বিবরণ</label>
                        <input
                          type="text"
                          value={settingsForm.departments?.[2]?.description || ''}
                          onChange={(e) => handleDepartmentUpdate(2, 'description', e.target.value)}
                          placeholder="পবিত্র কুরআন মুখস্থ করার বিশেষ বিভাগ।"
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-emerald-700"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-6 py-3 rounded-xl transition cursor-pointer shadow disabled:opacity-50"
                  >
                    সেটিংস সংরক্ষণ করুন (Save Settings)
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ================= 10. ADMINS MANAGEMENT MODULE ================= */}
          {activeModule === 'admins' && isSuperAdmin && (
            <div className="space-y-6 max-w-4xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
                  প্রশাসনিক এক্সেস ও অনুমতি ব্যবস্থাপনা
                </h2>
                <p className="text-xs text-stone-500">
                  শুধুমাত্র সুপার এডমিন নতুন এডমিন যোগ বা বাতিল করতে পারেন
                </p>
              </div>

              {/* Add Admin Form */}
              <form onSubmit={handleAddAdmin} className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                <h4 className="font-bold text-sm text-emerald-950 flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-emerald-700" />
                  <span>নতুন এডমিন অনুমতি প্রদান</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="email"
                    required
                    placeholder="এডমিনের জিমেইল (Gmail)"
                    value={adminInviteEmail}
                    onChange={(e) => setAdminInviteEmail(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-700"
                  />
                  <input
                    type="text"
                    placeholder="নাম বা পদবী"
                    value={adminInviteName}
                    onChange={(e) => setAdminInviteName(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-700"
                  />
                  <select
                    value={adminInviteRole}
                    onChange={(e) => setAdminInviteRole(e.target.value as any)}
                    className="px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white"
                  >
                    <option value="admin">সাধারণ এডমিন (Admin)</option>
                    <option value="superadmin">সুপার এডমিন (Super Admin)</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs px-5 py-2 rounded-xl cursor-pointer"
                >
                  অনুমতি নিশ্চিত করুন
                </button>
              </form>

              {/* Admin List */}
              <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#044e3b] text-white">
                    <tr>
                      <th className="p-3 font-bold">ইমেইল ও নাম</th>
                      <th className="p-3 font-bold">রোল</th>
                      <th className="p-3 font-bold">যোগদানের তারিখ</th>
                      <th className="p-3 font-bold text-right">পদক্ষেপ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {uniqueAdmins.map(admin => (
                      <tr key={`${admin.id}_${admin.email}`} className="hover:bg-stone-50">
                        <td className="p-3">
                          <span className="font-bold text-emerald-950 block">{admin.email}</span>
                          <span className="text-[10px] text-stone-500">{admin.displayName || 'এডমিন'}</span>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            admin.role === 'superadmin' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {admin.role === 'superadmin' ? 'সুপার এডমিন' : 'সাধারণ এডমিন'}
                          </span>
                        </td>
                        <td className="p-3 text-stone-500">{admin.createdAt?.split('T')[0] || 'পূর্ববর্তী'}</td>
                        <td className="p-3 text-right">
                          {admin.email.toLowerCase() !== SUPER_ADMIN_EMAIL.toLowerCase() && (
                            <button
                              type="button"
                              disabled={actionLoading}
                              onClick={() => handleRemoveAdmin(admin)}
                              title="প্রশাসক অপসারণ করুন"
                              className="text-red-600 hover:text-red-800 font-semibold cursor-pointer text-[11px] disabled:opacity-40"
                            >
                              অপসারণ
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= 11. BACKUP & CSV IMPORT MODULE ================= */}
          {activeModule === 'backup' && (
            <div className="space-y-6 max-w-4xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
                  ডাটা ব্যাকআপ ও বাল্ক CSV ইমপোর্ট
                </h2>
                <p className="text-xs text-stone-500">
                  প্রতিষ্ঠানটির যাবতীয় তথ্যের ব্যাকআপ সংরক্ষণ ও এক্সেল বা স্প্রেডশিট থেকে একসাথে শিক্ষার্থী আপলোড
                </p>
              </div>

              {/* Export Box */}
              <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4">
                <h3 className="font-bold text-sm text-emerald-950 flex items-center gap-2">
                  <Download className="w-5 h-5 text-emerald-700" />
                  <span>ডাটাবেজ এক্সপোর্ট ও ব্যাকআপ ফাইল ডাউনলোড</span>
                </h3>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleExportCsv}
                    className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-2 shadow"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-amber-300" />
                    <span>শিক্ষার্থী তালিকা (CSV Format)</span>
                  </button>
                  <button
                    onClick={handleExportJson}
                    className="bg-stone-800 hover:bg-stone-900 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-2 shadow"
                  >
                    <Download className="w-4 h-4 text-emerald-300" />
                    <span>সম্পূর্ণ সাইট ব্যাকআপ (JSON Format)</span>
                  </button>
                </div>
              </div>

              {/* Bulk CSV Import */}
              <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4">
                <h3 className="font-bold text-sm text-emerald-950 flex items-center gap-2">
                  <Upload className="w-5 h-5 text-emerald-700" />
                  <span>বাল্ক CSV থেকে শিক্ষার্থী ইমপোর্ট</span>
                </h3>
                <p className="text-xs text-stone-600">
                  কলাম বিন্যাস: <code>studentId, fullName, classOrDepartment, bloodGroup, fatherName, motherName, guardianPhone, fullAddress</code>
                </p>

                <input
                  type="file"
                  accept=".csv"
                  onChange={handleCsvFileChange}
                  className="block w-full text-xs text-stone-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-100 file:text-emerald-900 hover:file:bg-emerald-200 cursor-pointer"
                />

                {csvErrors.length > 0 && (
                  <div className="bg-red-50 p-4 rounded-xl border border-red-200 text-red-700 text-xs space-y-1">
                    <p className="font-bold">সতর্কতা / ত্রুটিসমূহ:</p>
                    <ul className="list-disc list-inside">
                      {csvErrors.map((err, idx) => (
                        <li key={idx}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {csvPreviewRows.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="font-bold text-xs text-emerald-950">
                      ইমপোর্ট প্রিভিউ: {csvPreviewRows.length} জন শিক্ষার্থী প্রস্তুত
                    </h4>
                    <div className="max-h-48 overflow-y-auto border border-stone-200 rounded-xl">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-stone-100 text-stone-700 sticky top-0">
                          <tr>
                            <th className="p-2">আইডি</th>
                            <th className="p-2">নাম</th>
                            <th className="p-2">বিভাগ</th>
                            <th className="p-2">ফোন</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {csvPreviewRows.map((row, idx) => (
                            <tr key={idx}>
                              <td className="p-2 font-mono">{row.studentId}</td>
                              <td className="p-2 font-medium">{row.fullName}</td>
                              <td className="p-2">{row.classOrDepartment}</td>
                              <td className="p-2">{row.guardianPhone}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <button
                      onClick={handleConfirmCsvImport}
                      disabled={importingCsv}
                      className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs px-6 py-2.5 rounded-xl cursor-pointer shadow disabled:opacity-50"
                    >
                      {importingCsv ? 'ইমপোর্ট হচ্ছে...' : 'ইমপোর্ট নিশ্চিত করুন'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= 12. AUDIT & ACTIVITY LOGS MODULE ================= */}
          {activeModule === 'logs' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
                  সিকিউরিটি ও অ্যাক্টিভিটি অডিট লগ
                </h2>
                <p className="text-xs text-stone-500">
                  নিরাপত্তা বজায় রাখতে প্রতিটি প্রশাসনিক কাজের স্থায়ী টাইমস্ট্যাম্পযুক্ত ইতিহাস
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#044e3b] text-white">
                    <tr>
                      <th className="p-3 font-bold">তারিখ ও সময়</th>
                      <th className="p-3 font-bold">এডমিন ইমেইল</th>
                      <th className="p-3 font-bold">কার্যক্রম</th>
                      <th className="p-3 font-bold">বিস্তারিত বিবরণ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {activityLogs.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-stone-400">
                          কোনো লগ নেই।
                        </td>
                      </tr>
                    ) : (
                      activityLogs.map(log => (
                        <tr key={log.id} className="hover:bg-stone-50">
                          <td className="p-3 font-mono text-stone-500 text-[11px]">
                            {log.timestamp.replace('T', ' ').substring(0, 19)}
                          </td>
                          <td className="p-3 font-semibold text-emerald-950">{log.adminEmail}</td>
                          <td className="p-3 font-bold text-amber-800">{log.action}</td>
                          <td className="p-3 text-stone-600">{log.details}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* ================= STUDENT ADD/EDIT MODAL ================= */}
      {studentModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl border-2 border-emerald-600 flex flex-col animate-in zoom-in-95 duration-200">
            <div className="bg-[#044e3b] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editingStudent ? 'শিক্ষার্থীর তথ্য সম্পাদনা' : 'নতুন শিক্ষার্থী নিবন্ধন'}
              </h3>
              <button
                onClick={() => setStudentModalOpen(false)}
                className="p-1 rounded-full hover:bg-emerald-800 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">আইডি নম্বর (অনন্য) *</label>
                  <input
                    type="text"
                    required
                    value={studentForm.studentId}
                    onChange={(e) => setStudentForm({ ...studentForm, studentId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 font-mono font-bold focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">শিক্ষার্থীর পূর্ণ নাম *</label>
                  <input
                    type="text"
                    required
                    value={studentForm.fullName}
                    onChange={(e) => setStudentForm({ ...studentForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>

              {/* Photo Upload */}
              <div className="space-y-2 border p-3 rounded-2xl bg-stone-50 border-stone-200">
                <label className="font-semibold text-stone-700 block">শিক্ষার্থীর ছবি (Photograph)</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-stone-200 overflow-hidden border border-amber-400 flex items-center justify-center font-bold text-stone-500 flex-shrink-0">
                    {studentForm.photoUrl ? (
                      <img src={studentForm.photoUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      'ছবি নেই'
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleStudentPhotoUpload}
                      className="text-xs text-stone-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-100 file:text-emerald-800 hover:file:bg-emerald-200 cursor-pointer"
                    />
                    {studentForm.photoUrl && (
                      <button
                        type="button"
                        onClick={() => setStudentForm(prev => ({ ...prev, photoUrl: '' }))}
                        className="text-stone-500 hover:text-red-600 text-xs py-0.5 transition cursor-pointer self-start"
                      >
                        ছবি মুছে ফেলুন
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">শ্রেণি / বিভাগ *</label>
                  <select
                    value={studentForm.classOrDepartment}
                    onChange={(e) => setStudentForm({ ...studentForm, classOrDepartment: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                  >
                    {settings.departments.map(d => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">রক্তের গ্রুপ</label>
                  <select
                    value={studentForm.bloodGroup}
                    onChange={(e) => setStudentForm({ ...studentForm, bloodGroup: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">পিতার নাম</label>
                  <input
                    type="text"
                    value={studentForm.fatherName}
                    onChange={(e) => setStudentForm({ ...studentForm, fatherName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">মাতার নাম</label>
                  <input
                    type="text"
                    value={studentForm.motherName}
                    onChange={(e) => setStudentForm({ ...studentForm, motherName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">অভিভাবকের মোবাইল নম্বর *</label>
                  <input
                    type="tel"
                    required
                    value={studentForm.guardianPhone}
                    onChange={(e) => setStudentForm({ ...studentForm, guardianPhone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">ভর্তির তারিখ</label>
                  <input
                    type="date"
                    value={studentForm.admissionDate}
                    onChange={(e) => setStudentForm({ ...studentForm, admissionDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">সম্পূর্ণ ঠিকানা</label>
                <textarea
                  rows={2}
                  value={studentForm.fullAddress}
                  onChange={(e) => setStudentForm({ ...studentForm, fullAddress: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">শিক্ষার্থীর অবস্থা (Status)</label>
                  <select
                    value={studentForm.status}
                    onChange={(e) => setStudentForm({ ...studentForm, status: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                  >
                    <option value="active">অধ্যয়নরত (Active)</option>
                    <option value="graduated">হিফজ সম্পন্নকারী (Graduated)</option>
                    <option value="inactive">অব্যাহতিপ্রাপ্ত (Inactive)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">জন্মতারিখ (ঐচ্ছিক)</label>
                  <input
                    type="date"
                    value={studentForm.dob}
                    onChange={(e) => setStudentForm({ ...studentForm, dob: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                  />
                </div>
              </div>

              {/* Hifz Check */}
              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 space-y-2">
                <label className="flex items-center gap-2 font-bold text-amber-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={studentForm.isHifzCompleted}
                    onChange={(e) => setStudentForm({ ...studentForm, isHifzCompleted: e.target.checked })}
                    className="w-4 h-4 text-emerald-700 rounded"
                  />
                  <span>হিফজুল কুরআন সম্পন্ন করেছে (Hifz Completed)</span>
                </label>
                {studentForm.isHifzCompleted && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <input
                      type="text"
                      placeholder="সমাপ্তির বছর (যেমন: ২০২৪)"
                      value={studentForm.hifzCompletionYear}
                      onChange={(e) => setStudentForm({ ...studentForm, hifzCompletionYear: e.target.value })}
                      className="px-3 py-1.5 rounded-xl border border-stone-300 text-xs bg-white"
                    />
                    <input
                      type="text"
                      placeholder="সনদ বা অর্জনের বিবরণ"
                      value={studentForm.achievementDetails}
                      onChange={(e) => setStudentForm({ ...studentForm, achievementDetails: e.target.value })}
                      className="px-3 py-1.5 rounded-xl border border-stone-300 text-xs bg-white"
                    />
                  </div>
                )}
              </div>

              {/* Privacy Approvals */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <label className="flex items-center gap-2 text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={studentForm.isPublicApproved}
                    onChange={(e) => setStudentForm({ ...studentForm, isPublicApproved: e.target.checked })}
                    className="w-4 h-4 text-emerald-700 rounded"
                  />
                  <span className="font-semibold">পাবলিক ডিরেক্টরিতে প্রদর্শনযোগ্য</span>
                </label>
                <label className="flex items-center gap-2 text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={studentForm.isCardApproved}
                    onChange={(e) => setStudentForm({ ...studentForm, isCardApproved: e.target.checked })}
                    className="w-4 h-4 text-emerald-700 rounded"
                  />
                  <span className="font-semibold">ডিজিটাল আইডি কার্ড প্রিন্ট অনুমোদিত</span>
                </label>
              </div>

              <div className="pt-4 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStudentModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-6 py-2 rounded-xl cursor-pointer shadow disabled:opacity-50"
                >
                  {actionLoading ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= COMPLETE PRIVATE STUDENT PROFILE VIEW MODAL ================= */}
      {viewingStudent && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-hidden shadow-2xl border-2 border-emerald-600 flex flex-col animate-in zoom-in-95 duration-200">
            <div className="bg-[#044e3b] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">সম্পূর্ণ ব্যক্তিগত শিক্ষার্থী রেকর্ড</h3>
              <button
                onClick={() => setViewingStudent(null)}
                className="p-1 rounded-full hover:bg-emerald-800 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
              <div className="flex items-center gap-4 border-b border-stone-200 pb-4">
                <div className="w-24 h-28 rounded-2xl bg-stone-100 overflow-hidden border-2 border-amber-400 flex items-center justify-center font-bold text-xl text-emerald-900 p-1 flex-shrink-0">
                  {viewingStudent.photoUrl ? (
                    <img src={viewingStudent.photoUrl} alt="" className="w-full h-full object-contain object-top" />
                  ) : (
                    viewingStudent.fullName.charAt(0)
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-emerald-950">{viewingStudent.fullName}</h2>
                  <p className="font-mono text-xs text-amber-700 font-bold">আইডি: {viewingStudent.studentId}</p>
                  <p className="text-stone-500 text-xs">{viewingStudent.classOrDepartment}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <div>
                  <span className="text-stone-400 block text-[11px]">পিতার নাম</span>
                  <span className="font-semibold text-stone-800">{viewingStudent.fatherName || 'নেই'}</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[11px]">মাতার নাম</span>
                  <span className="font-semibold text-stone-800">{viewingStudent.motherName || 'নেই'}</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[11px]">অভিভাবকের মোবাইল</span>
                  <span className="font-bold text-emerald-800">{viewingStudent.guardianPhone}</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[11px]">রক্তের গ্রুপ</span>
                  <span className="font-bold text-red-600">{viewingStudent.bloodGroup || 'নেই'}</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[11px]">ভর্তির তারিখ</span>
                  <span className="text-stone-800">{viewingStudent.admissionDate}</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[11px]">জন্মতারিখ</span>
                  <span className="text-stone-800">{viewingStudent.dob || 'নেই'}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-stone-400 block text-[11px]">সম্পূর্ণ ঠিকানা</span>
                  <span className="text-stone-800">{viewingStudent.fullAddress || 'নেই'}</span>
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex justify-between items-center text-xs">
                <span>পাবলিক ডিরেক্টরিতে দৃশ্যমান:</span>
                <span className="font-bold text-emerald-900">{viewingStudent.isPublicApproved ? 'হ্যাঁ' : 'না'}</span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => {
                    const s = viewingStudent;
                    setViewingStudent(null);
                    setIdCardStudent(s);
                    setActiveModule('idcard');
                  }}
                  className="bg-amber-500 hover:bg-amber-600 text-emerald-950 font-bold px-4 py-2 rounded-xl cursor-pointer text-xs flex items-center gap-1.5"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>আইডি কার্ড প্রিন্ট</span>
                </button>
                <button
                  onClick={() => setViewingStudent(null)}
                  className="bg-stone-200 hover:bg-stone-300 text-stone-700 font-semibold px-4 py-2 rounded-xl cursor-pointer text-xs"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= NOTICE MODAL ================= */}
      {noticeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border-2 border-emerald-600 animate-in zoom-in-95 duration-200">
            <div className="bg-[#044e3b] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editingNotice ? 'নোটিশ সম্পাদনা' : 'নতুন নোটিশ তৈরি'}
              </h3>
              <button
                onClick={() => setNoticeModalOpen(false)}
                className="p-1 rounded-full hover:bg-emerald-800 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNotice} className="p-6 space-y-4 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="font-semibold text-stone-700">নোটিশের শিরোনাম *</label>
                <input
                  type="text"
                  required
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">প্রকাশের তারিখ *</label>
                <input
                  type="date"
                  required
                  value={noticeForm.publishDate}
                  onChange={(e) => setNoticeForm({ ...noticeForm, publishDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">নোটিশের বিবরণ / বিষয়বস্তু *</label>
                <textarea
                  required
                  rows={4}
                  value={noticeForm.content}
                  onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={noticeForm.isImportant}
                    onChange={(e) => setNoticeForm({ ...noticeForm, isImportant: e.target.checked })}
                    className="w-4 h-4 text-red-600 rounded"
                  />
                  <span>জরুরি নোটিশ হিসেবে চিহ্নিত করুন</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={noticeForm.isPublished}
                    onChange={(e) => setNoticeForm({ ...noticeForm, isPublished: e.target.checked })}
                    className="w-4 h-4 text-emerald-700 rounded"
                  />
                  <span>সরাসরি প্রকাশ করুন</span>
                </label>
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNoticeModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-6 py-2 rounded-xl cursor-pointer shadow disabled:opacity-50"
                >
                  {actionLoading ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= GRADUATE MODAL ================= */}
      {graduateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border-2 border-amber-400 animate-in zoom-in-95 duration-200">
            <div className="bg-[#044e3b] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editingGraduate ? 'হাফেজে কুরআন তথ্য সংশোধন' : 'নতুন হাফেজে কুরআন অন্তর্ভুক্তকরণ'}
              </h3>
              <button
                onClick={() => setGraduateModalOpen(false)}
                className="p-1 rounded-full hover:bg-emerald-800 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGraduate} className="p-6 space-y-4 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="font-semibold text-stone-700">হাফেজের পূর্ণ নাম *</label>
                <input
                  type="text"
                  required
                  value={graduateForm.fullName}
                  onChange={(e) => setGraduateForm({ ...graduateForm, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">হিফজ সমাপ্তির শিক্ষাবর্ষ / সাল *</label>
                <input
                  type="text"
                  required
                  value={graduateForm.completionYear}
                  onChange={(e) => setGraduateForm({ ...graduateForm, completionYear: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              {/* Photo Upload */}
              <div className="space-y-2 border p-3 rounded-2xl bg-stone-50 border-stone-200">
                <label className="font-semibold text-stone-700 block">হাফেজের ছবি</label>
                <div className="flex items-center gap-4">
                  {graduateForm.photoUrl && (
                    <div className="w-14 h-14 rounded-xl bg-stone-100 overflow-hidden border border-amber-400 flex items-center justify-center flex-shrink-0">
                      <img src={graduateForm.photoUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex flex-col gap-1.5 flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const comp = await compressAndResizeImage(file, 600, 600, 0.85);
                          setGraduateForm(prev => ({ ...prev, photoUrl: comp }));
                        }
                      }}
                      className="text-xs text-stone-500 file:mr-3 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-100 file:text-emerald-800 hover:file:bg-emerald-200 cursor-pointer"
                    />
                    {graduateForm.photoUrl && (
                      <button
                        type="button"
                        onClick={() => setGraduateForm(prev => ({ ...prev, photoUrl: '' }))}
                        className="text-stone-500 hover:text-red-600 text-xs py-0.5 transition cursor-pointer self-start"
                      >
                        ছবি মুছে ফেলুন
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Certificate Upload */}
              <div className="space-y-2 border p-3 rounded-2xl bg-stone-50 border-stone-200">
                <label className="font-semibold text-stone-700 block">সনদ বা সার্টিফিকেটের ছবি (ঐচ্ছিক)</label>
                <div className="flex items-center gap-4">
                  {graduateForm.certificateUrl && (
                    <div className="w-14 h-14 rounded-xl bg-stone-100 overflow-hidden border border-amber-400 flex items-center justify-center flex-shrink-0">
                      <img src={graduateForm.certificateUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex flex-col gap-1.5 flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const comp = await compressAndResizeImage(file, 1000, 800, 0.82);
                          setGraduateForm(prev => ({ ...prev, certificateUrl: comp }));
                        }
                      }}
                      className="text-xs text-stone-500 file:mr-3 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-amber-100 file:text-amber-800 hover:file:bg-amber-200 cursor-pointer"
                    />
                    {graduateForm.certificateUrl && (
                      <button
                        type="button"
                        onClick={() => setGraduateForm(prev => ({ ...prev, certificateUrl: '' }))}
                        className="text-stone-500 hover:text-red-600 text-xs py-0.5 transition cursor-pointer self-start"
                      >
                        সনদ মুছে ফেলুন
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">সংক্ষিপ্ত জীবনী বা কৃতিত্ব (ঐচ্ছিক)</label>
                <textarea
                  rows={2}
                  value={graduateForm.biography}
                  onChange={(e) => setGraduateForm({ ...graduateForm, biography: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setGraduateModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-6 py-2 rounded-xl cursor-pointer shadow disabled:opacity-50"
                >
                  {actionLoading ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= GALLERY IMAGE MODAL ================= */}
      {galleryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border-2 border-emerald-600 animate-in zoom-in-95 duration-200">
            <div className="bg-[#044e3b] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">নতুন ছবি আপলোড</h3>
              <button
                onClick={() => setGalleryModalOpen(false)}
                className="p-1 rounded-full hover:bg-emerald-800 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGallery} className="p-6 space-y-4 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="font-semibold text-stone-700">ছবির শিরোনাম / ক্যাপশন *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: হিফজ সমাপনী অনুষ্ঠান"
                  value={galleryForm.title}
                  onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">ক্যাটাগরি *</label>
                <select
                  value={galleryForm.category}
                  onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                >
                  <option value="academic">শিক্ষা কার্যক্রম</option>
                  <option value="quran_recitation">হিফজ ও কেরাত</option>
                  <option value="awards">পুরস্কার ও পাগড়ি প্রদান</option>
                  <option value="building">ভবন ও ক্যাম্পাস</option>
                  <option value="annual">বাৎসরিক অনুষ্ঠান</option>
                  <option value="general">সাধারণ</option>
                </select>
              </div>

              <div className="space-y-2 border p-3 rounded-2xl bg-stone-50 border-stone-200">
                <label className="font-semibold text-stone-700 block">ছবি ফাইল নির্বাচন করুন *</label>
                <input
                  type="file"
                  required
                  accept="image/*"
                  onChange={handleGalleryPhotoUpload}
                  className="text-xs text-stone-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-100 file:text-emerald-800 hover:file:bg-emerald-200 cursor-pointer"
                />
                {galleryForm.imageUrl && (
                  <div className="mt-2 h-32 rounded-xl overflow-hidden border border-stone-200">
                    <img src={galleryForm.imageUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">বিস্তারিত বিবরণ (ঐচ্ছিক)</label>
                <input
                  type="text"
                  value={galleryForm.caption}
                  onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setGalleryModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-6 py-2 rounded-xl cursor-pointer shadow disabled:opacity-50"
                >
                  {actionLoading ? 'আপলোড হচ্ছে...' : 'ছবি যুক্ত করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= COMMITTEE MEMBER MODAL ================= */}
      {committeeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-hidden shadow-2xl border-2 border-emerald-600 flex flex-col animate-in zoom-in-95 duration-200">
            <div className="bg-[#044e3b] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-300" />
                <span>
                  {editingCommitteeMember
                    ? 'পরিচালনা কমিটির সদস্য তথ্য সম্পাদনা'
                    : 'নতুন পরিচালনা কমিটি সদস্য যোগ করুন'}
                </span>
              </h3>
              <button
                onClick={() => setCommitteeModalOpen(false)}
                className="p-1 rounded-full hover:bg-emerald-800 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCommitteeMember} className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
              {/* Photo Upload */}
              <div className="space-y-2 border p-3 rounded-2xl bg-stone-50 border-stone-200">
                <label className="font-semibold text-stone-700 block">সদস্যের ছবি (ঐচ্ছিক)</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-stone-200 overflow-hidden border border-amber-400 flex items-center justify-center font-bold text-stone-500 shadow-sm flex-shrink-0">
                    {committeeMemberForm.photoUrl ? (
                      <StoredImage src={committeeMemberForm.photoUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Users className="w-6 h-6 text-stone-400" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <input
                      ref={committeePhotoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCommitteeMemberPhotoUpload}
                      className="hidden"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => committeePhotoInputRef.current?.click()}
                        className="bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-xs font-semibold px-3 py-1.5 rounded-xl cursor-pointer"
                      >
                        {committeeMemberForm.photoUrl ? 'ছবি পরিবর্তন' : 'ছবি নির্বাচন'}
                      </button>
                      {committeeMemberForm.photoUrl && (
                        <button
                          type="button"
                          onClick={() => setCommitteeMemberForm(prev => ({ ...prev, photoUrl: '' }))}
                          className="text-stone-500 hover:text-red-600 text-xs py-1.5 px-2 cursor-pointer"
                        >
                          ছবি মুছুন
                        </button>
                      )}
                    </div>
                    <span className="text-[10px] text-stone-500 block">JPG, PNG, WebP (স্বয়ংক্রিয় অপ্টিমাইজড)</span>
                  </div>
                </div>
              </div>

              {/* Name */}
              <div className="space-y-1">
                <label className="font-semibold text-stone-700">সদস্যের পূর্ণ নাম *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: আলহাজ্ব মোঃ রফিকুল ইসলাম"
                  value={committeeMemberForm.name}
                  onChange={(e) => setCommitteeMemberForm({ ...committeeMemberForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              {/* Designation */}
              <div className="space-y-1">
                <label className="font-semibold text-stone-700">পদবী *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={
                      ['সভাপতি', 'সহ-সভাপতি', 'সাধারণ সম্পাদক', 'যুগ্ম সাধারণ সম্পাদক', 'সাংগঠনিক সম্পাদক', 'কোষাধ্যক্ষ', 'প্রচার সম্পাদক', 'সদস্য', 'উপদেষ্টা'].includes(committeeMemberForm.designation)
                        ? committeeMemberForm.designation
                        : 'অন্যান্য'
                    }
                    onChange={(e) => {
                      if (e.target.value !== 'অন্যান্য') {
                        setCommitteeMemberForm({ ...committeeMemberForm, designation: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                  >
                    <option value="সভাপতি">সভাপতি</option>
                    <option value="সহ-সভাপতি">সহ-সভাপতি</option>
                    <option value="সাধারণ সম্পাদক">সাধারণ সম্পাদক</option>
                    <option value="যুগ্ম সাধারণ সম্পাদক">যুগ্ম সাধারণ সম্পাদক</option>
                    <option value="সাংগঠনিক সম্পাদক">সাংগঠনিক সম্পাদক</option>
                    <option value="কোষাধ্যক্ষ">কোষাধ্যক্ষ</option>
                    <option value="প্রচার সম্পাদক">প্রচার সম্পাদক</option>
                    <option value="সদস্য">সদস্য</option>
                    <option value="উপদেষ্টা">উপদেষ্টা</option>
                    <option value="অন্যান্য">অন্যান্য (নিজে লিখুন)</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="কাস্টম পদবী লিখুন"
                    value={committeeMemberForm.designation}
                    onChange={(e) => setCommitteeMemberForm({ ...committeeMemberForm, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>

              {/* Phone & Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">মোবাইল নম্বর (ঐচ্ছিক)</label>
                  <input
                    type="tel"
                    placeholder="যেমন: ০১৭১২-৩৪৫৬৭৮"
                    value={committeeMemberForm.phone || ''}
                    onChange={(e) => setCommitteeMemberForm({ ...committeeMemberForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">ক্রমিক নম্বর (Order Index)</label>
                  <input
                    type="number"
                    min="1"
                    value={committeeMemberForm.orderIndex || 1}
                    onChange={(e) => setCommitteeMemberForm({ ...committeeMemberForm, orderIndex: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
              </div>

              {/* Bio */}
              <div className="space-y-1">
                <label className="font-semibold text-stone-700">সংক্ষিপ্ত বিবরণ / পরিচিতি (ঐচ্ছিক)</label>
                <textarea
                  rows={2}
                  placeholder="যেমন: প্রতিষ্ঠাতা সভাপতি, বিশিষ্ট সমাজসেবক ও দানশীল ব্যক্তিত্ব"
                  value={committeeMemberForm.bio || ''}
                  onChange={(e) => setCommitteeMemberForm({ ...committeeMemberForm, bio: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              {/* Publish Toggle */}
              <div className="pt-2">
                <label className="flex items-center gap-2 font-semibold text-stone-800 cursor-pointer p-2.5 bg-stone-50 rounded-xl border border-stone-200">
                  <input
                    type="checkbox"
                    checked={committeeMemberForm.isPublished !== false}
                    onChange={(e) => setCommitteeMemberForm({ ...committeeMemberForm, isPublished: e.target.checked })}
                    className="w-4 h-4 text-emerald-700 rounded"
                  />
                  <span>ওয়েবসাইটে প্রকাশ্যে প্রদর্শন করুন (Published)</span>
                </label>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCommitteeModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-6 py-2 rounded-xl cursor-pointer shadow disabled:opacity-50"
                >
                  {actionLoading ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= COMMITTEE MEMBER DELETE CONFIRMATION MODAL ================= */}
      {memberToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-stone-200 overflow-hidden p-6 sm:p-7 space-y-5 animate-in zoom-in-95 duration-150">
            {/* Header / Question */}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0 border border-red-200 shadow-xs">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base sm:text-lg font-bold text-stone-900 leading-snug">
                  আপনি কি নিশ্চিত যে এই সদস্যকে তালিকা থেকে মুছে ফেলতে চান?
                </h3>
                <p className="text-xs text-stone-500">
                  এই পরিচালনা পরিষদ সদস্যের রেকর্ড ডাটাবেজ থেকে স্থায়ীভাবে মুছে ফেলা হবে।
                </p>
              </div>
            </div>

            {/* Member Details Preview */}
            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/80 flex items-center gap-3">
              <div className="w-12 h-12 rounded-full overflow-hidden border border-amber-400 bg-white flex items-center justify-center shrink-0 shadow-xs">
                {memberToDelete.photoUrl ? (
                  <StoredImage src={memberToDelete.photoUrl} alt={memberToDelete.name} className="w-full h-full object-cover" />
                ) : (
                  <Users className="w-6 h-6 text-emerald-800" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-stone-900 text-sm truncate">
                  {memberToDelete.name}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200">
                    {memberToDelete.designation}
                  </span>
                  {memberToDelete.phone && (
                    <span className="text-xs text-stone-500 font-mono">
                      {memberToDelete.phone}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-stone-400 font-mono mt-1">
                  ডাটাবেজ আইডি: {memberToDelete.id}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setMemberToDelete(null)}
                className="px-5 py-2.5 rounded-xl border border-stone-300 text-stone-700 font-semibold text-xs sm:text-sm hover:bg-stone-100 transition cursor-pointer disabled:opacity-50"
              >
                বাতিল
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => handleConfirmDeleteCommitteeMember(memberToDelete)}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm transition cursor-pointer shadow-sm disabled:opacity-50 flex items-center gap-2"
              >
                {actionLoading && deletingCommitteeMemberId === memberToDelete.id ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>মুছে ফেলা হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>হ্যাঁ, মুছে ফেলুন</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ASSISTANT MUHTAMIM MODAL ================= */}
      {asstModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-hidden shadow-2xl border-2 border-emerald-600 flex flex-col animate-in zoom-in-95 duration-200">
            <div className="bg-[#044e3b] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>
                  {editingAsst
                    ? 'সহকারী মুহতামিম তথ্য সম্পাদনা'
                    : 'নতুন সহকারী মুহতামিম যোগ করুন'}
                </span>
              </h3>
              <button
                onClick={() => setAsstModalOpen(false)}
                className="p-1 rounded-full hover:bg-emerald-800 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAsst} className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
              {/* Photo Upload */}
              <div className="space-y-2 border p-3 rounded-2xl bg-stone-50 border-stone-200">
                <label className="font-semibold text-stone-700 block">ছবি (ঐচ্ছিক)</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-stone-200 overflow-hidden border border-amber-400 flex items-center justify-center font-bold text-stone-500 shadow-sm flex-shrink-0">
                    {asstForm.photoUrl ? (
                      <StoredImage src={asstForm.photoUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <UserCheck className="w-6 h-6 text-stone-400" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <input
                      ref={asstPhotoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAsstPhotoUpload}
                      className="hidden"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => asstPhotoInputRef.current?.click()}
                        className="bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-xs font-semibold px-3 py-1.5 rounded-xl cursor-pointer"
                      >
                        {asstForm.photoUrl ? 'ছবি পরিবর্তন' : 'ছবি নির্বাচন'}
                      </button>
                      {asstForm.photoUrl && (
                        <button
                          type="button"
                          onClick={handleRemoveAsstPhoto}
                          className="text-stone-500 hover:text-red-600 text-xs py-1.5 px-2 cursor-pointer"
                        >
                          ছবি মুছুন
                        </button>
                      )}
                    </div>
                    <span className="text-[10px] text-stone-500 block">JPG, PNG, WebP (স্বয়ংক্রিয় অপ্টিমাইজড)</span>
                  </div>
                </div>
              </div>

              {/* Name */}
              <div className="space-y-1">
                <label className="font-semibold text-stone-700">পূর্ণ নাম *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: মাওলানা মুফতি আব্দুল হক"
                  value={asstForm.name}
                  onChange={(e) => setAsstForm({ ...asstForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              {/* Designation */}
              <div className="space-y-1">
                <label className="font-semibold text-stone-700">পদবী *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={
                      [
                        'নায়েবে মুহতামিম',
                        'সহকারী মুহতামিম',
                        'মুঈনে মুহতামিম',
                        'নায়েবে মুহতামিম ও প্রধান শিক্ষক',
                        'সহকারী মুহতামিম (হিফজ ও প্রশাসন)'
                      ].includes(asstForm.designation)
                        ? asstForm.designation
                        : 'অন্যান্য'
                    }
                    onChange={(e) => {
                      if (e.target.value !== 'অন্যান্য') {
                        setAsstForm({ ...asstForm, designation: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                  >
                    <option value="নায়েবে মুহতামিম">নায়েবে মুহতামিম</option>
                    <option value="সহকারী মুহতামিম">সহকারী মুহতামিম</option>
                    <option value="মুঈনে মুহতামিম">মুঈনে মুহতামিম</option>
                    <option value="নায়েবে মুহতামিম ও প্রধান শিক্ষক">নায়েবে মুহতামিম ও প্রধান শিক্ষক</option>
                    <option value="সহকারী মুহতামিম (হিফজ ও প্রশাসন)">সহকারী মুহতামিম (হিফজ ও প্রশাসন)</option>
                    <option value="অন্যান্য">অন্যান্য (নিজে লিখুন)</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="কাস্টম পদবী লিখুন"
                    value={asstForm.designation}
                    onChange={(e) => setAsstForm({ ...asstForm, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>

              {/* Qualifications */}
              <div className="space-y-1">
                <label className="font-semibold text-stone-700">শিক্ষাগত যোগ্যতা ও সনদ (ঐচ্ছিক)</label>
                <input
                  type="text"
                  placeholder="যেমন: দাওরায়ে হাদীস ও ইফতা, উলূমুল কুরআন ও ক্বিরাত বিশেষজ্ঞ"
                  value={asstForm.qualifications || ''}
                  onChange={(e) => setAsstForm({ ...asstForm, qualifications: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              {/* Bio & Responsibilities */}
              <div className="space-y-1">
                <label className="font-semibold text-stone-700">দায়িত্ব ও সংক্ষিপ্ত পরিচিতি (ঐচ্ছিক)</label>
                <textarea
                  rows={2}
                  placeholder="যেমন: শিক্ষা কারিকুলাম তত্ত্বাবধান, শিক্ষকগণের মূল্যায়ন ও পরিচালনা..."
                  value={asstForm.bio || ''}
                  onChange={(e) => setAsstForm({ ...asstForm, bio: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              {/* Phone & Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">মোবাইল নম্বর (ঐচ্ছিক)</label>
                  <input
                    type="tel"
                    placeholder="যেমন: ০১৭১২-৩৪৫৬৭৮"
                    value={asstForm.phone || ''}
                    onChange={(e) => setAsstForm({ ...asstForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">ক্রমিক নম্বর (Order Index)</label>
                  <input
                    type="number"
                    min="1"
                    value={asstForm.orderIndex || 1}
                    onChange={(e) => setAsstForm({ ...asstForm, orderIndex: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
              </div>

              {/* Publish Toggle */}
              <div className="pt-2">
                <label className="flex items-center gap-2 font-semibold text-stone-800 cursor-pointer p-2.5 bg-stone-50 rounded-xl border border-stone-200">
                  <input
                    type="checkbox"
                    checked={asstForm.isPublished !== false}
                    onChange={(e) => setAsstForm({ ...asstForm, isPublished: e.target.checked })}
                    className="w-4 h-4 text-emerald-700 rounded"
                  />
                  <span>পরিচিতি পেজে প্রকাশ্যে প্রদর্শন করুন (Published)</span>
                </label>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAsstModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-6 py-2 rounded-xl cursor-pointer shadow disabled:opacity-50"
                >
                  {actionLoading ? 'সংরক্ষণ হচ্ছে...' : (editingAsst ? 'তথ্য আপডেট করুন' : 'সহকারী মুহতামিম সংরক্ষণ করুন')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
