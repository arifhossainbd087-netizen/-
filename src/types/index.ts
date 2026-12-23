export type StudentStatus = 'active' | 'graduated' | 'inactive';
export type AdminRole = 'superadmin' | 'admin';
export type InquiryStatus = 'pending' | 'reviewed' | 'approved' | 'rejected';
export type GalleryCategory = 'building' | 'academic' | 'quran_recitation' | 'awards' | 'annual' | 'general';

export interface Student {
  id: string; // Firestore document ID
  studentId: string; // Institutional unique ID e.g. MDR-2024-001
  fullName: string; // শিক্ষার্থীর নাম
  photoUrl?: string; // শিক্ষার্থীর ছবি (URL or compressed base64)
  bloodGroup?: string; // রক্তের গ্রুপ
  classOrDepartment: string; // শ্রেণি বা বিভাগ
  fatherName?: string; // পিতার নাম
  motherName?: string; // মাতার নাম
  guardianPhone: string; // অভিভাবকের মোবাইল নম্বর
  fullAddress?: string; // সম্পূর্ণ ঠিকানা
  admissionDate: string; // ভর্তির তারিখ
  dob?: string; // জন্মতারিখ
  status: StudentStatus; // শিক্ষার্থীর অবস্থা
  isHifzCompleted?: boolean; // হিফজ সম্পন্ন হয়েছে কিনা
  hifzCompletionYear?: string; // হিফজ সমাপ্তির সাল
  achievementDetails?: string; // সনদ বা অর্জনের বিবরণ
  isPublicApproved: boolean; // পাবলিক ডিরেক্টরিতে প্রদর্শনযোগ্য কিনা
  isCardApproved: boolean; // ডিজিটাল আইডি কার্ড তৈরির জন্য অনুমোদিত কিনা
  createdAt: string;
  updatedAt: string;
}

export interface PublicStudent {
  id: string;
  studentId: string;
  fullName: string;
  photoUrl?: string;
  classOrDepartment: string;
  status: StudentStatus;
  isHifzCompleted?: boolean;
  hifzCompletionYear?: string;
  updatedAt: string;
}

export interface HifzGraduate {
  id: string;
  studentId?: string;
  fullName: string;
  photoUrl?: string;
  completionYear: string;
  certificateUrl?: string;
  biography?: string;
  isVerified: boolean;
  createdAt: string;
}

export interface AdmissionInquiry {
  id: string;
  studentName: string;
  guardianName: string;
  motherName?: string;
  phone: string;
  address: string;
  desiredDepartment: string;
  previousMadrasa?: string;
  message?: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  publishDate: string;
  isImportant: boolean;
  isPublished: boolean;
  expiryDate?: string;
  attachmentUrl?: string;
  createdAt: string;
}

export interface GalleryImage {
  id: string;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  caption?: string;
  orderIndex: number;
  createdAt: string;
}

export interface EducationDepartment {
  id: string;
  name: string;
  nameArabic?: string;
  description: string;
  duration?: string;
  features: string[];
}

export interface CommitteeMember {
  id: string;
  name: string;
  designation: string; // e.g. সভাপতি, সহ-সভাপতি, সাধারণ সম্পাদক, কোষাধ্যক্ষ, সদস্য
  photoUrl?: string;
  bio?: string;
  phone?: string;
  orderIndex: number;
  isPublished: boolean;
}

export interface AssistantMuhtamim {
  id: string;
  name: string;
  designation: string; // e.g. নায়েবে মুহতামিম, সহকারী মুহতামিম, মুঈনে মুহতামিম
  photoUrl?: string;
  qualifications?: string; // শিক্ষাগত যোগ্যতা
  bio?: string; // সংক্ষিপ্ত পরিচিতি ও দায়িত্ব
  phone?: string;
  orderIndex: number;
  isPublished: boolean;
  createdAt?: string;
}

export interface SiteSettings {
  madrasaName: string;
  madrasaNameArabic: string;
  slogan: string;
  location: string;
  phone: string;
  whatsapp: string;
  email: string;
  establishedYear: string;
  history: string;
  mission: string;
  vision: string;
  principalName: string;
  principalDesignation?: string;
  principalQualifications?: string;
  principalBio?: string;
  principalPhotoUrl?: string;
  principalMessage: string;
  committeeMembers?: CommitteeMember[];
  departments: EducationDepartment[];
  updatedAt: string;
  heroBannerUrl?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroLocation?: string;
}

export interface AdminUser {
  id: string; // uid or email
  email: string;
  role: AdminRole;
  displayName?: string;
  createdAt: string;
  addedBy?: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  adminEmail: string;
  details: string;
  timestamp: string;
}
