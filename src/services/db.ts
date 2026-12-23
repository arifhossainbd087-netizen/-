import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  Student,
  PublicStudent,
  HifzGraduate,
  Notice,
  GalleryImage,
  AdmissionInquiry,
  SiteSettings,
  CommitteeMember,
  AssistantMuhtamim,
  AdminUser,
  ActivityLog
} from '../types';
import { promiseWithTimeout } from './imageUtils';
import { deleteStoredImage } from './imageStorage';

export const SUPER_ADMIN_EMAIL = 'arifislam9696@gmail.com';

/**
 * Remove undefined values from objects before writing to Firestore.
 * Firestore strictly throws runtime error if any field is undefined.
 */
export function cleanUndefined<T>(obj: T): T {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) {
    return obj
      .filter((item) => item !== undefined)
      .map((item) =>
        typeof item === 'object' && item !== null ? cleanUndefined(item) : item
      ) as any;
  }
  if (typeof obj === 'object') {
    const cleaned: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (value !== undefined) {
        cleaned[key] =
          typeof value === 'object' && value !== null
            ? cleanUndefined(value)
            : value;
      }
    }
    return cleaned;
  }
  return obj;
}

export const DEFAULT_HERO_BANNER_URL = '/src/assets/images/islamic_hero_banner_1792763684360.jpg';

export const DEFAULT_COMMITTEE_MEMBERS: CommitteeMember[] = [
  {
    id: 'cm_1',
    name: 'আলহাজ্ব মোঃ রফিকুল ইসলাম',
    designation: 'সভাপতি',
    bio: 'প্রতিষ্ঠাতা সভাপতি, বিশিষ্ট সমাজসেবক ও দানশীল ব্যক্তিত্ব',
    orderIndex: 1,
    isPublished: true
  },
  {
    id: 'cm_2',
    name: 'আলহাজ্ব মোঃ নজরুল ইসলাম',
    designation: 'সহ-সভাপতি',
    bio: 'শিক্ষানুরাগী, বিশিষ্ট ব্যবসায়ী ও মসজিদ কমিটির পৃষ্ঠপোষক',
    orderIndex: 2,
    isPublished: true
  },
  {
    id: 'cm_3',
    name: 'মাওলানা মোঃ আব্দুল খালেক',
    designation: 'সাধারণ সম্পাদক',
    bio: 'দ্বীনি ব্যক্তিত্ব, স্থানীয় জামে মসজিদের ইমাম ও খতীব',
    orderIndex: 3,
    isPublished: true
  },
  {
    id: 'cm_4',
    name: 'মোঃ শফিকুল ইসলাম (মাস্টার)',
    designation: 'কোষাধ্যক্ষ',
    bio: 'সাবেক প্রধান শিক্ষক ও নিষ্ঠাবান অর্থ নিয়ন্ত্রক',
    orderIndex: 4,
    isPublished: true
  },
  {
    id: 'cm_5',
    name: 'আলহাজ্ব মোঃ আমিনুল হক',
    designation: 'সদস্য',
    bio: 'সম্মানিত জমিদাতা ও মাদ্রাসা পরিচালনা পরিষদের আজীবন সদস্য',
    orderIndex: 5,
    isPublished: true
  },
  {
    id: 'cm_6',
    name: 'মোঃ জাহিদুল ইসলাম',
    designation: 'সদস্য',
    bio: 'সমাজকর্মী, উদ্যোক্তা ও যুবকল্যাণ সমন্বয়ক',
    orderIndex: 6,
    isPublished: true
  }
];

export const INITIAL_FALLBACK_ASSISTANT_MUHTAMIMS: AssistantMuhtamim[] = [
  {
    id: 'asst_seed_1',
    name: 'মাওলানা মুফতি আব্দুল হক',
    designation: 'নায়েবে মুহতামিম ও প্রধান শিক্ষক',
    qualifications: 'দাওরায়ে হাদীস ও ইফতা (মুফতি), দারুল উলূম দেওবন্দ সিলেবাস',
    bio: 'মাদ্রাসার শিক্ষা কারিকুলাম তত্ত্বাবধান, শিক্ষকগণের পাঠদান মূল্যায়ন এবং তাখাসসুস ও নাজেরা বিভাগের সার্বিক ব্যবস্থাপনায় নিয়োজিত।',
    phone: '০১৭১২-৩৪৫৬৭৮',
    orderIndex: 1,
    isPublished: true,
    createdAt: '2024-01-01T00:00:00.000Z'
  },
  {
    id: 'asst_seed_2',
    name: 'মাওলানা মুহাম্মাদ জুবায়ের আহমদ',
    designation: 'সহকারী মুহতামিম (হিফজ ও প্রশাসন)',
    qualifications: 'হাফেজে কুরআন ও দাওরায়ে হাদীস, তাজবীদে মুজাওয়াদ সনদপ্রাপ্ত',
    bio: 'হিফজুল কুরআন বিভাগের শিক্ষার্থী তিলাওয়াত নিরীক্ষণ, আবাসিক ও অনাবাসিক হোস্টেল পরিচালনা এবং প্রাতিষ্ঠানিক প্রশাসনিক সমন্বয়ক।',
    phone: '০১৭৯৮-৭৬৫৪৩২',
    orderIndex: 2,
    isPublished: true,
    createdAt: '2024-01-01T00:00:00.000Z'
  }
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  madrasaName: 'ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা',
  madrasaNameArabic: 'مدرسة دار السنة قرأة القرآن الحفظية',
  slogan: 'পবিত্র কুরআনের আলোয় গড়ি সুন্দর জীবন',
  location: 'ডিমলা, নীলফামারী',
  heroBannerUrl: DEFAULT_HERO_BANNER_URL,
  heroTitle: 'ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা',
  heroSubtitle: 'পবিত্র কুরআনের আলোয় গড়ি সুন্দর জীবন',
  heroLocation: 'ডিমলা, নীলফামারী',
  phone: '০১৭১২-৩৪৫৬৭৮',
  whatsapp: '+8801712345678',
  email: 'info@darussunnah-dimla.edu.bd',
  establishedYear: '২০০৮',
  history: 'আমাদের মাদ্রাসাটি ২০০৮ সালে দ্বীনি শিক্ষার প্রসারে ডিমলা উপজেলার ছোটখাতা চৌপথি এলাকায় প্রতিষ্ঠিত হয়। এলাকার ধর্মপ্রাণ ব্যক্তিবর্গের সার্বিক সহযোগিতা ও দোয়ায় মাদ্রাসাটি আজ একটি পূর্ণাঙ্গ হিফজুল কোরআন ও কেরাত শিক্ষা কেন্দ্রে রূপান্তরিত হয়েছে। শত শত শিক্ষার্থী এখান থেকে কুরআনের হাফেজ হয়ে দেশের বিভিন্ন প্রান্তে দ্বীনের খেদমতে নিয়োজিত রয়েছে।',
  mission: 'পবিত্র কুরআন ও সুন্নাহর সঠিক শিক্ষায় আদর্শ, চরিত্রবান, দেশপ্রেমিক ও যোগ্য হাফেজে কুরআন এবং দ্বীনি ব্যক্তিত্ব গড়ে তোলা।',
  vision: 'উত্তরবঙ্গের অন্যতম শ্রেষ্ঠ আন্তর্জাতিক মানের হিফজুল কোরআন ও তাজবীদ শিক্ষা প্রতিষ্ঠান হিসেবে গড়ে ওঠা।',
  principalName: 'মাওলানা মুফতি মুহাম্মদ আব্দুল্লাহ',
  principalDesignation: 'মুহতামিম ও শায়খুল হাদীস',
  principalQualifications: 'দাওরায়ে হাদীস (মাস্টার্স), উলূমুল কুরআন ও ক্বিরাত বিশেষজ্ঞ',
  principalBio: 'তিনি দেশ-বিদেশের খ্যাতনামা ইসলামী বিদ্যাপীঠ থেকে কুরআন-সুন্নাহ ও উলূমুল হাদিসের ওপর সর্বোচ্চ ডিগ্রি অর্জন করেছেন। গত ১৫ বছরেরও অধিক সময় ধরে পবিত্র কুরআন হিফজ ও তাজবীদভিত্তিক বিশুদ্ধ শিক্ষার প্রসারে নিবেদিতপ্রাণ। তার বলিষ্ঠ নেতৃত্বে অত্র মাদ্রাসা ডিমলা উপজেলার একটি অন্যতম শীর্ষ আদর্শ দ্বীনি শিক্ষাকেন্দ্র হিসেবে প্রতিষ্ঠা লাভ করেছে।',
  principalPhotoUrl: '',
  principalMessage: 'বিসমিল্লাহির রাহমানির রাহীম। সমস্ত প্রশংসা মহান আল্লাহর যিনি আমাদের পবিত্র কুরআনের খেদমতের তৌফিক দিয়েছেন। আমাদের মাদ্রাসায় তাজবীদভিত্তিক বিশুদ্ধ তিলাওয়াত ও সহীহ সুন্নাহর বাস্তব অনুশীলনের মাধ্যমে শিক্ষার্থীদের গড়ে তোলা হয়। প্রতিটি শিক্ষার্থীর প্রতি সার্বক্ষণিক তত্ত্বাবধান ও নৈতিক চরিত্র গঠনের প্রতি আমরা অঙ্গীকারবদ্ধ। আল্লাহ তাআলা আমাদের এই প্রচেষ্টাকে কবুল করুন।',
  committeeMembers: DEFAULT_COMMITTEE_MEMBERS,
  departments: [
    {
      id: 'noorani',
      name: 'নূরানী খানা',
      nameArabic: 'قسم النوراني',
      description: 'শিশুদের কুরআন শিক্ষার প্রাথমিক ধাপ।',
      duration: '১-২ বছর',
      features: ['সহজ পদ্ধতিতে মাখরাজ ও তাজবীদ শিক্ষা', 'দৈনন্দিন প্রয়োজনীয় মাসনুন দোয়া ও মাসায়েল', 'নৈতিক চরিত্র গঠন ও বুনিয়াদী আদব']
    },
    {
      id: 'nazra',
      name: 'নাজরা খানা',
      nameArabic: 'قسم الناظرة',
      description: 'সহিহ শুদ্ধ উচ্চারণ ও তাজবিদের নিয়মে কুরআন তিলাওয়াত শিক্ষা।',
      duration: '১ বছর',
      features: ['বিশুদ্ধ তারতীলের সাথে তিলাওয়াত অনুশীলন', 'মাখরাজ ও সিফাত সহ তাজবীদে ইত্তেকান', 'পবিত্র কুরআন শুদ্ধ ও সাবলীল পাঠ']
    },
    {
      id: 'hifz',
      name: 'হিফজ খানা',
      nameArabic: 'قسم تحفيظ القرآن الكريم',
      description: 'পবিত্র কুরআন মুখস্থ করার বিশেষ বিভাগ।',
      duration: '২-৩ বছর',
      features: ['আন্তর্জাতিক আধুনিক বিজ্ঞানসম্মত হেফজ পদ্ধতি', 'অভিজ্ঞ হাফেজগণের সার্বক্ষণিক নিবিড় তত্ত্বাবধান', 'দৈনিক সবক, সবকী ও আমপারা নিয়মিত রিভিশন']
    }
  ],
  updatedAt: new Date().toISOString()
};

export const INITIAL_FALLBACK_NOTICES: Notice[] = [
  {
    id: 'not_seed_1',
    title: 'নতুন শিক্ষাবর্ষে নূরানী, নাজেরা ও হিফজ বিভাগে ভর্তি চলছে',
    content: 'ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসায় নতুন শিক্ষাবর্ষে সকল বিভাগে সীমিত আসনে শিক্ষার্থী ভর্তি কার্যক্রম শুরু হয়েছে। আগ্রহী অভিভাবকগণ দ্রুত যোগাযোগ করে বা অনলাইন আবেদন ফরম পূরণ করে আসন নিশ্চিত করুন।',
    publishDate: '২০২৪-১১-০১',
    isImportant: true,
    isPublished: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'not_seed_2',
    title: 'বাৎসরিক হুসনুত তিলাওয়াত ও কিরাত মাহফিল সংক্রান্ত বিজ্ঞপ্তি',
    content: 'মাদ্রাসার সকল শুভাকাঙ্ক্ষী ও অভিভাবকদের সদয় অবগতির জন্য জানানো যাচ্ছে যে, আগামী মাসের প্রথম জুমাবার মাদ্রাসার বার্ষিক হুসনুত তিলাওয়াত ও হিফজ সমাপনী পাগড়ি প্রদান অনুষ্ঠান অনুষ্ঠিত হবে ইনশাআল্লাহ।',
    publishDate: '২০২৪-১০-২০',
    isImportant: false,
    isPublished: true,
    createdAt: new Date().toISOString()
  }
];

export const INITIAL_FALLBACK_GRADUATES: HifzGraduate[] = [
  {
    id: 'grad_seed_1',
    studentId: 'MDR-2024-001',
    fullName: 'হাফেজ মুহাম্মদ তামিম ইকবাল',
    completionYear: '২০২৪',
    biography: 'মাত্র ২ বছর ৪ মাসে অত্যন্ত সুন্দর তারতিল ও সহীহ তাজবীদের সাথে সম্পূর্ণ ৩০ পারা কুরআনুল কারীম হিফজ সমাপ্ত করেছেন।',
    isVerified: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'grad_seed_2',
    fullName: 'হাফেজ মাহমুদ হাসান',
    completionYear: '২০২৩',
    biography: '২০২৩ সালে অত্র মাদ্রাসা থেকে কৃতিত্বের সাথে হিফজুল কোরআন সম্পন্ন করে জেলা হিফজ প্রতিযোগিতায় পুরস্কার লাভ করেছেন।',
    isVerified: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'grad_seed_3',
    fullName: 'হাফেজ মোঃ সাদিকুল ইসলাম',
    completionYear: '২০২২',
    biography: '২০২২ সালের হিফজ সমাপনী ব্যাচের ছাত্র। বর্তমানে কেরাত ও দ্বীনিয়াত বিষয়ে উচ্চতর শিক্ষা গ্রহণ করছেন।',
    isVerified: true,
    createdAt: new Date().toISOString()
  }
];

export const INITIAL_FALLBACK_STUDENTS: Student[] = [
  {
    id: 'std_seed_1',
    studentId: 'MDR-2024-001',
    fullName: 'মুহাম্মদ তামিম ইকবাল',
    classOrDepartment: 'হিফজুল কুরআন বিভাগ',
    bloodGroup: 'A+',
    fatherName: 'মুহাম্মদ রফিকুল ইসলাম',
    motherName: 'তাহমিনা বেগম',
    guardianPhone: '০১৭১১২২৩৩৪৪',
    fullAddress: 'ছোটখাতা, ডিমলা, নীলফামারী',
    admissionDate: '২০২২-০১-১৫',
    dob: '২০১৩-০৩-১০',
    status: 'active',
    isHifzCompleted: true,
    hifzCompletionYear: '২০২৪',
    achievementDetails: 'সম্পূর্ণ ৩০ পারা হিফজ সফলভাবে সম্পন্ন ও উপজেলা পর্যায়ে কেরাতে ১ম স্থান',
    isPublicApproved: true,
    isCardApproved: true,
    createdAt: '2022-01-15T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'std_seed_2',
    studentId: 'MDR-2024-002',
    fullName: 'আব্দুর রহমান শাকিল',
    classOrDepartment: 'হিফজুল কুরআন বিভাগ',
    bloodGroup: 'B+',
    fatherName: 'মোঃ আব্দুল জলিল',
    motherName: 'ফাতেমা আক্তার',
    guardianPhone: '০১৭২২৩৩৪৪৫৫',
    fullAddress: 'ডিমলা সদর, নীলফামারী',
    admissionDate: '২০২৩-০১-১০',
    dob: '২০১৪-০৭-২৫',
    status: 'active',
    isHifzCompleted: false,
    isPublicApproved: true,
    isCardApproved: true,
    createdAt: '2023-01-10T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'std_seed_3',
    studentId: 'MDR-2024-003',
    fullName: 'মুহাম্মদ আব্দুল্লাহ আল মামুন',
    classOrDepartment: 'নূরানী ও নাজেরা বিভাগ',
    bloodGroup: 'O+',
    fatherName: 'মোঃ এনামুল হক',
    motherName: 'মরিয়ম বেগম',
    guardianPhone: '০১৭৩৩৪৪৫৫৬৬',
    fullAddress: 'চৌপথি বাজার, ডিমলা',
    admissionDate: '২০২৪-০১-০৫',
    dob: '২০১৬-১১-১২',
    status: 'active',
    isHifzCompleted: false,
    isPublicApproved: true,
    isCardApproved: true,
    createdAt: '2024-01-05T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  }
];

export const INITIAL_FALLBACK_PUBLIC_STUDENTS: PublicStudent[] = INITIAL_FALLBACK_STUDENTS.map(s => ({
  id: s.id,
  studentId: s.studentId,
  fullName: s.fullName,
  photoUrl: s.photoUrl || '',
  classOrDepartment: s.classOrDepartment,
  status: s.status,
  isHifzCompleted: Boolean(s.isHifzCompleted),
  hifzCompletionYear: s.hifzCompletionYear || '',
  updatedAt: s.updatedAt
}));

export const INITIAL_FALLBACK_GALLERY: GalleryImage[] = [
  {
    id: 'gal_seed_1',
    title: 'মাদ্রাসার শ্রেণিকক্ষে পবিত্র কুরআন তিলাওয়াত অনুশীলন',
    category: 'academic',
    imageUrl: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=800&q=80',
    caption: 'উস্তাদগণের সার্বক্ষণিক পরিচালনায় ছাত্ররা নিয়মিত সবক আদায় করছে',
    orderIndex: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: 'gal_seed_2',
    title: 'পবিত্র কুরআনুল কারীমের পাঠদান',
    category: 'quran_recitation',
    imageUrl: 'https://images.unsplash.com/photo-1584286595398-a59f21d313f5?auto=format&fit=crop&w=800&q=80',
    caption: 'সহীহ মাখরাজ ও তাজবীদের সাথে কুরআন পাঠ',
    orderIndex: 2,
    createdAt: new Date().toISOString()
  },
  {
    id: 'gal_seed_3',
    title: 'মাদ্রাসা ভবন ও প্রাঙ্গণ',
    category: 'building',
    imageUrl: 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&w=800&q=80',
    caption: 'মনোরম ও শান্ত পরিবেশে দ্বীনি শিক্ষার সুযোগ',
    orderIndex: 3,
    createdAt: new Date().toISOString()
  },
  {
    id: 'gal_seed_4',
    title: 'বার্ষিক হিফজ সমাপনী ও পাগড়ি প্রদান অনুষ্ঠান',
    category: 'awards',
    imageUrl: 'https://images.unsplash.com/photo-1574246604942-0397014b9131?auto=format&fit=crop&w=800&q=80',
    caption: 'নতুন হাফেজদের সম্মাননা সনদ ও পাগড়ি উপহার',
    orderIndex: 4,
    createdAt: new Date().toISOString()
  }
];

// LocalStorage helpers to guarantee persistence
function getLocalCache<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // Ignore
  }
  return fallback;
}

function setLocalCache<T>(key: string, data: T) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    // Ignore
  }
}

// Log Admin Action
export async function logActivity(action: string, adminEmail: string, details: string) {
  const newLog: ActivityLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    action,
    adminEmail,
    details,
    timestamp: new Date().toISOString()
  };

  const cached = getLocalCache<ActivityLog[]>('madrasa_activity_logs', []);
  setLocalCache('madrasa_activity_logs', [newLog, ...cached].slice(0, 100));

  try {
    const logRef = doc(db, 'activityLogs', newLog.id);
    await setDoc(logRef, cleanUndefined(newLog));
  } catch (error) {
    console.warn('Failed to write activity log to Firestore:', error);
  }
}

// ---------------- Site Settings ----------------
export function normalizeSiteSettings(data: SiteSettings): SiteSettings {
  let departments = data.departments;
  if (
    !departments ||
    departments.length === 0 ||
    (departments.length === 4 && departments[0]?.name === 'নূরানী ও নাজেরা বিভাগ')
  ) {
    departments = DEFAULT_SITE_SETTINGS.departments;
  }

  const committeeMembers =
    Array.isArray(data.committeeMembers)
      ? data.committeeMembers.map((m, idx) => ({
          ...m,
          id: m.id ? String(m.id) : `cm_gen_${idx + 1}`
        }))
      : DEFAULT_SITE_SETTINGS.committeeMembers;

  return {
    ...DEFAULT_SITE_SETTINGS,
    ...data,
    departments,
    committeeMembers,
    principalName: data.principalName !== undefined && data.principalName !== null ? data.principalName : DEFAULT_SITE_SETTINGS.principalName,
    principalDesignation: data.principalDesignation !== undefined && data.principalDesignation !== null ? data.principalDesignation : DEFAULT_SITE_SETTINGS.principalDesignation,
    principalQualifications: data.principalQualifications !== undefined && data.principalQualifications !== null ? data.principalQualifications : DEFAULT_SITE_SETTINGS.principalQualifications,
    principalBio: data.principalBio !== undefined && data.principalBio !== null ? data.principalBio : DEFAULT_SITE_SETTINGS.principalBio,
    principalPhotoUrl: data.principalPhotoUrl !== undefined && data.principalPhotoUrl !== null ? data.principalPhotoUrl : (DEFAULT_SITE_SETTINGS.principalPhotoUrl || ''),
    principalMessage: data.principalMessage !== undefined && data.principalMessage !== null ? data.principalMessage : DEFAULT_SITE_SETTINGS.principalMessage,
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const path = 'siteSettings';
  try {
    const settingsDoc = await promiseWithTimeout(
      getDoc(doc(db, path, 'general')),
      5000,
      'Settings read timed out'
    );
    if (settingsDoc.exists()) {
      const data = normalizeSiteSettings(settingsDoc.data() as SiteSettings);
      setLocalCache('madrasa_settings', data);
      return data;
    }
  } catch (error) {
    console.warn('Using cached or default site settings:', error);
  }
  const cached = getLocalCache<SiteSettings>('madrasa_settings', DEFAULT_SITE_SETTINGS);
  return normalizeSiteSettings(cached);
}

export async function updateSiteSettings(settings: SiteSettings, adminEmail: string): Promise<void> {
  const path = 'siteSettings';
  const updatedSettings = {
    ...settings,
    updatedAt: new Date().toISOString()
  };

  const cleaned = cleanUndefined(updatedSettings);

  try {
    await promiseWithTimeout(
      setDoc(doc(db, path, 'general'), cleaned),
      8000,
      'ডাটাবেজ সংযোগে সময় শেষ হয়েছে'
    );
    setLocalCache('madrasa_settings', updatedSettings);
    try {
      logActivity('ওয়েবসাইট তথ্য আপডেট', adminEmail, 'মাদ্রাসার সাধারণ তথ্য ও সেটিংস হালনাগাদ করা হয়েছে').catch(() => {});
    } catch {}
  } catch (error: any) {
    console.error('Failed to save settings remotely:', error);
    throw new Error(`ডাটাবেজে সেটিংস সংরক্ষণ করা যায়নি: ${error?.message || 'অনুমতি বা নেটওয়ার্ক ত্রুটি'}`);
  }
}

/**
 * Permanently deletes a committee member from Firestore (/siteSettings/general)
 * and cleans up any stored photo.
 */
export async function deleteCommitteeMember(
  memberId: string,
  memberName: string,
  adminEmail: string,
  currentSettingsOverride?: SiteSettings
): Promise<void> {
  if (!memberId || typeof memberId !== 'string') {
    throw new Error('অবৈধ পরিচালনা কমিটির সদস্য আইডি।');
  }
  if (!adminEmail) {
    throw new Error('পরিচালনা কমিটির সদস্য মুছে ফেলার জন্য এডমিন অনুমতি আবশ্যক।');
  }

  const cleanTargetId = String(memberId).trim();
  const path = 'siteSettings';
  let currentSettings: SiteSettings;

  try {
    const settingsDoc = await promiseWithTimeout(
      getDoc(doc(db, path, 'general')),
      6000,
      'ডাটাবেজ সংযোগে সময় শেষ হয়েছে'
    );
    if (settingsDoc.exists()) {
      currentSettings = normalizeSiteSettings(settingsDoc.data() as SiteSettings);
    } else if (currentSettingsOverride) {
      currentSettings = normalizeSiteSettings(currentSettingsOverride);
    } else {
      currentSettings = getLocalCache<SiteSettings>('madrasa_settings', DEFAULT_SITE_SETTINGS);
    }
  } catch (readErr) {
    console.warn('Using in-memory/cache fallback for committee member deletion:', readErr);
    if (currentSettingsOverride) {
      currentSettings = normalizeSiteSettings(currentSettingsOverride);
    } else {
      currentSettings = getLocalCache<SiteSettings>('madrasa_settings', DEFAULT_SITE_SETTINGS);
    }
  }

  // Use the most current list of committee members available
  const existingList: CommitteeMember[] = 
    (currentSettingsOverride?.committeeMembers && currentSettingsOverride.committeeMembers.length > 0)
      ? currentSettingsOverride.committeeMembers
      : (currentSettings.committeeMembers || DEFAULT_SITE_SETTINGS.committeeMembers || []);

  const targetMember = existingList.find(m => String(m.id).trim() === cleanTargetId);

  // 1. Delete associated image from storage if present
  if (targetMember?.photoUrl) {
    await deleteStoredImage(targetMember.photoUrl).catch(() => {});
  }

  // 2. Filter out the deleted member by unique ID and reassign consecutive orderIndex
  const updatedCommittee = existingList
    .filter(m => String(m.id).trim() !== cleanTargetId)
    .map((m, idx) => ({ ...m, orderIndex: idx + 1 }));

  const updatedSettings: SiteSettings = {
    ...currentSettings,
    ...(currentSettingsOverride || {}),
    committeeMembers: updatedCommittee,
    updatedAt: new Date().toISOString()
  };

  const cleaned = cleanUndefined(updatedSettings);

  // 3. Persist to Firestore siteSettings/general with merge: true to avoid losing concurrent edits
  try {
    await promiseWithTimeout(
      setDoc(doc(db, path, 'general'), cleaned, { merge: true }),
      8000,
      'ডাটাবেজ সংযোগে সময় শেষ হয়েছে'
    );
  } catch (error: any) {
    console.error('Firestore setDoc failed during committee member deletion:', error);
    throw new Error(`ডাটাবেজ থেকে সদস্য মুছে ফেলা সম্ভব হয়নি: ${error?.message || 'অনুমতি বা সংযোগ ত্রুটি'}`);
  }

  // 4. Update local cache
  setLocalCache('madrasa_settings', updatedSettings);

  // 5. Audit log
  try {
    await logActivity('কমিটির সদস্য মুছে ফেলা', adminEmail, `সদস্য: ${memberName || targetMember?.name || cleanTargetId}`);
  } catch (logErr) {
    console.warn('Activity logging failed for committee deletion:', logErr);
  }
}

export async function getStudents(): Promise<Student[]> {
  const path = 'students';
  try {
    const q = query(collection(db, path), orderBy('studentId', 'asc'));
    const snapshot = await getDocs(q);
    const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Student));
    setLocalCache('madrasa_students', list);

    // Auto-heal public students collection to guarantee all approved students appear
    list.forEach(student => {
      if (student.isPublicApproved) {
        syncPublicStudent(student).catch(() => {});
      }
    });

    return list;
  } catch (error) {
    console.warn('Using cached students:', error);
    return getLocalCache<Student[]>('madrasa_students', INITIAL_FALLBACK_STUDENTS);
  }
}

export function subscribeToStudents(callback: (students: Student[]) => void) {
  const path = 'students';
  const q = query(collection(db, path), orderBy('studentId', 'asc'));
  return onSnapshot(q, (snapshot) => {
    if (!snapshot.empty) {
      const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Student));
      setLocalCache('madrasa_students', list);
      callback(list);
    }
  }, (error) => {
    console.warn('Snapshot listener fallback:', error);
    callback(getLocalCache<Student[]>('madrasa_students', INITIAL_FALLBACK_STUDENTS));
  });
}

// Helper to keep publicStudents collection in sync with private students
export async function syncPublicStudent(student: Student) {
  const publicPath = 'publicStudents';
  const publicDocRef = doc(db, publicPath, student.id);
  const cachedPub = getLocalCache<PublicStudent[]>('madrasa_public_students', INITIAL_FALLBACK_PUBLIC_STUDENTS);

  // Sync to public directory if marked as public approved
  if (student.isPublicApproved) {
    const publicData: PublicStudent = {
      id: student.id,
      studentId: student.studentId,
      fullName: student.fullName,
      photoUrl: student.photoUrl || '',
      classOrDepartment: student.classOrDepartment,
      status: student.status,
      isHifzCompleted: Boolean(student.isHifzCompleted),
      hifzCompletionYear: student.hifzCompletionYear || '',
      updatedAt: new Date().toISOString()
    };

    const updatedPub = [publicData, ...cachedPub.filter(p => p.id !== student.id)];
    setLocalCache('madrasa_public_students', updatedPub);

    try {
      await setDoc(publicDocRef, cleanUndefined(publicData));
    } catch (e) {
      console.warn('Failed to sync public student remotely:', e);
    }
  } else {
    const updatedPub = cachedPub.filter(p => p.id !== student.id);
    setLocalCache('madrasa_public_students', updatedPub);

    try {
      await deleteDoc(publicDocRef);
    } catch {
      // Ignore
    }
  }
}

export async function addStudent(studentData: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>, adminEmail: string): Promise<string> {
  const currentList = getLocalCache<Student[]>('madrasa_students', INITIAL_FALLBACK_STUDENTS);
  if (currentList.some(s => s.studentId.trim().toLowerCase() === studentData.studentId.trim().toLowerCase())) {
    throw new Error(`শিক্ষার্থী আইডি "${studentData.studentId}" ইতোমধ্যে ব্যবহৃত হয়েছে। অনুগ্রহ করে ভিন্ন আইডি দিন।`);
  }

  const docId = `std_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const newStudent: Student = {
    ...studentData,
    id: docId,
    studentId: studentData.studentId.trim(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const updatedList = [...currentList, newStudent].sort((a, b) => a.studentId.localeCompare(b.studentId));
  setLocalCache('madrasa_students', updatedList);
  await syncPublicStudent(newStudent);
  await logActivity('নতুন শিক্ষার্থী নিবন্ধন', adminEmail, `নাম: ${newStudent.fullName}, আইডি: ${newStudent.studentId}`);

  try {
    const path = 'students';
    const studentRef = doc(db, path, docId);
    await setDoc(studentRef, cleanUndefined(newStudent));
  } catch (error) {
    console.warn('Saved student locally, remote sync warning:', error);
  }
  return docId;
}

export async function updateStudent(student: Student, adminEmail: string): Promise<void> {
  const currentList = getLocalCache<Student[]>('madrasa_students', INITIAL_FALLBACK_STUDENTS);
  for (const s of currentList) {
    if (s.id !== student.id && s.studentId.trim().toLowerCase() === student.studentId.trim().toLowerCase()) {
      throw new Error(`শিক্ষার্থী আইডি "${student.studentId}" অন্য শিক্ষার্থীর সাথে মিলে গেছে।`);
    }
  }

  const updated: Student = {
    ...student,
    studentId: student.studentId.trim(),
    updatedAt: new Date().toISOString()
  };

  const updatedList = currentList.map(s => s.id === student.id ? updated : s);
  setLocalCache('madrasa_students', updatedList);
  await syncPublicStudent(updated);
  await logActivity('শিক্ষার্থী তথ্য পরিবর্তন', adminEmail, `আইডি: ${updated.studentId}, নাম: ${updated.fullName}`);

  try {
    const path = 'students';
    const studentRef = doc(db, path, student.id);
    await setDoc(studentRef, cleanUndefined(updated));
  } catch (error) {
    console.warn('Updated student locally, remote sync warning:', error);
  }
}

export async function deleteStudent(studentId: string, studentName: string, adminEmail: string): Promise<void> {
  if (!studentId || typeof studentId !== 'string') {
    throw new Error('অবৈধ শিক্ষার্থী আইডি। ডাটাবেজ রেকর্ড আইডি পাওয়া যায়নি।');
  }

  // 0. Find current record to clean up associated images safely
  const currentList = getLocalCache<Student[]>('madrasa_students', []);
  const target = currentList.find(s => s.id === studentId);

  // 1. Delete from Firestore database using exact unique document ID with strict timeout
  const path = 'students';
  try {
    const docRef = doc(db, path, studentId);
    await promiseWithTimeout(deleteDoc(docRef), 8000, 'ডাটাবেজ সংযোগে সময় শেষ হয়েছে');
  } catch (error: any) {
    console.error('Firestore deleteDoc failed for student ID:', studentId, error);
    throw new Error(`ডাটাবেজ থেকে শিক্ষার্থী মুছে ফেলা সম্ভব হয়নি: ${error?.message || 'অনুমতি বা সংযোগ ত্রুটি'}`);
  }

  // 2. Also delete from public projection if it exists
  try {
    await deleteDoc(doc(db, 'publicStudents', studentId));
  } catch (e) {
    // Non-fatal if student was not in public directory
  }

  // 3. Safely clean up associated photo from Storage/database if present
  if (target?.photoUrl) {
    await deleteStoredImage(target.photoUrl).catch(() => {});
  }

  // 4. Update local caches only after Firestore delete succeeds
  const updatedList = currentList.filter(s => s.id !== studentId);
  setLocalCache('madrasa_students', updatedList);

  const cachedPub = getLocalCache<PublicStudent[]>('madrasa_public_students', []);
  setLocalCache('madrasa_public_students', cachedPub.filter(p => p.id !== studentId));

  // 5. Log the audit activity for security
  await logActivity('শিক্ষার্থী রেকর্ড মুছে ফেলা', adminEmail, `নাম: ${studentName}, ডাটাবেজ রেকর্ড আইডি: ${studentId}`);
}

export async function getPublicStudents(): Promise<PublicStudent[]> {
  const path = 'publicStudents';
  try {
    const q = query(collection(db, path), orderBy('studentId', 'asc'));
    const snapshot = await promiseWithTimeout(getDocs(q), 5000, 'পাবলিক শিক্ষার্থী তালিকা লোড হতে সময় শেষ হয়েছে');
    const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as PublicStudent));
    setLocalCache('madrasa_public_students', list);
    return list;
  } catch (error) {
    console.warn('Using cached public students:', error);
    return getLocalCache<PublicStudent[]>('madrasa_public_students', INITIAL_FALLBACK_PUBLIC_STUDENTS);
  }
}

// ---------------- Hifz Graduates ----------------
export async function getHifzGraduates(): Promise<HifzGraduate[]> {
  const path = 'hifzGraduates';
  try {
    const q = query(collection(db, path), orderBy('completionYear', 'desc'));
    const snapshot = await promiseWithTimeout(getDocs(q), 5000, 'হাফেজ তালিকা লোড হতে সময় শেষ হয়েছে');
    const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as HifzGraduate));
    setLocalCache('madrasa_graduates', list);
    return list;
  } catch (error) {
    console.warn('Using cached graduates:', error);
    return getLocalCache<HifzGraduate[]>('madrasa_graduates', INITIAL_FALLBACK_GRADUATES);
  }
}

export async function addHifzGraduate(graduate: Omit<HifzGraduate, 'id' | 'createdAt'>, adminEmail: string): Promise<string> {
  const docId = `grad_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const newGraduate: HifzGraduate = {
    ...graduate,
    id: docId,
    createdAt: new Date().toISOString()
  };

  const current = getLocalCache<HifzGraduate[]>('madrasa_graduates', INITIAL_FALLBACK_GRADUATES);
  setLocalCache('madrasa_graduates', [newGraduate, ...current]);
  await logActivity('হাফেজে কুরআন তালিকায় অন্তর্ভুক্তি', adminEmail, `নাম: ${newGraduate.fullName}, সমাপ্তির সাল: ${newGraduate.completionYear}`);

  try {
    const path = 'hifzGraduates';
    const gradRef = doc(db, path, docId);
    await setDoc(gradRef, cleanUndefined(newGraduate));
  } catch (error) {
    console.warn('Saved graduate locally, remote sync warning:', error);
  }
  return docId;
}

export async function updateHifzGraduate(graduate: HifzGraduate, adminEmail: string): Promise<void> {
  const current = getLocalCache<HifzGraduate[]>('madrasa_graduates', INITIAL_FALLBACK_GRADUATES);
  setLocalCache('madrasa_graduates', current.map(g => g.id === graduate.id ? graduate : g));
  await logActivity('হাফেজে কুরআন তথ্য সংশোধন', adminEmail, `নাম: ${graduate.fullName}`);

  try {
    const path = 'hifzGraduates';
    await setDoc(doc(db, path, graduate.id), cleanUndefined(graduate));
  } catch (error) {
    console.warn('Updated graduate locally, remote sync warning:', error);
  }
}

export async function deleteHifzGraduate(graduateId: string, name: string, adminEmail: string): Promise<void> {
  if (!graduateId || typeof graduateId !== 'string') {
    throw new Error('অবৈধ হাফেজ রেকর্ড আইডি।');
  }

  const current = getLocalCache<HifzGraduate[]>('madrasa_graduates', []);
  const target = current.find(g => g.id === graduateId);

  // 1. Delete from Firestore database with timeout
  const path = 'hifzGraduates';
  try {
    await promiseWithTimeout(deleteDoc(doc(db, path, graduateId)), 8000, 'ডাটাবেজ সংযোগে সময় শেষ হয়েছে');
  } catch (error: any) {
    console.error('Firestore deleteDoc failed for graduate:', graduateId, error);
    throw new Error(`হাফেজে কুরআন রেকর্ড মুছে ফেলা সম্ভব হয়নি: ${error?.message || 'অনুমতি বা সংযোগ ত্রুটি'}`);
  }

  // 2. Clean up associated photo & certificate
  if (target?.photoUrl) {
    await deleteStoredImage(target.photoUrl).catch(() => {});
  }
  if (target?.certificateUrl) {
    await deleteStoredImage(target.certificateUrl).catch(() => {});
  }

  // 3. Update local cache only after successful delete
  setLocalCache('madrasa_graduates', current.filter(g => g.id !== graduateId));

  // 4. Log activity
  await logActivity('হাফেজে কুরআন তালিকা থেকে অপসারণ', adminEmail, `নাম: ${name}`);
}

// ---------------- Admission Inquiries ----------------
export async function submitAdmissionInquiry(
  inquiry: Omit<AdmissionInquiry, 'id' | 'status' | 'createdAt'>
): Promise<string> {
  const docId = `inq_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const data: AdmissionInquiry = {
    ...inquiry,
    id: docId,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  const current = getLocalCache<AdmissionInquiry[]>('madrasa_inquiries', []);
  setLocalCache('madrasa_inquiries', [data, ...current]);

  try {
    const path = 'admissionInquiries';
    const inqRef = doc(db, path, docId);
    await setDoc(inqRef, cleanUndefined(data));
  } catch (error) {
    console.warn('Saved inquiry locally, remote sync warning:', error);
  }
  return docId;
}

export async function getAdmissionInquiries(): Promise<AdmissionInquiry[]> {
  const path = 'admissionInquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const snapshot = await promiseWithTimeout(getDocs(q), 5000, 'ভর্তি আবেদন লোড হতে সময় শেষ হয়েছে');
    const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as AdmissionInquiry));
    setLocalCache('madrasa_inquiries', list);
    return list;
  } catch (error) {
    console.warn('Using cached admission inquiries:', error);
    return getLocalCache<AdmissionInquiry[]>('madrasa_inquiries', []);
  }
}

export async function updateInquiryStatus(inquiryId: string, status: AdmissionInquiry['status'], adminEmail: string): Promise<void> {
  const current = getLocalCache<AdmissionInquiry[]>('madrasa_inquiries', []);
  setLocalCache('madrasa_inquiries', current.map(i => i.id === inquiryId ? { ...i, status } : i));
  await logActivity('ভর্তি আবেদনের অবস্থা পরিবর্তন', adminEmail, `আবেদন আইডি: ${inquiryId}, নতুন অবস্থা: ${status}`);

  try {
    const path = 'admissionInquiries';
    await updateDoc(doc(db, path, inquiryId), { status });
  } catch (error) {
    console.warn('Updated inquiry status locally, remote sync warning:', error);
  }
}

export async function deleteAdmissionInquiry(inquiryId: string, studentName: string, adminEmail: string): Promise<void> {
  if (!inquiryId || typeof inquiryId !== 'string') {
    throw new Error('অবৈধ আবেদন আইডি।');
  }

  // 1. Delete from Firestore database with timeout
  const path = 'admissionInquiries';
  try {
    await promiseWithTimeout(deleteDoc(doc(db, path, inquiryId)), 8000, 'ডাটাবেজ সংযোগে সময় শেষ হয়েছে');
  } catch (error: any) {
    console.error('Firestore deleteDoc failed for inquiry:', inquiryId, error);
    throw new Error(`ভর্তি আবেদন মুছে ফেলা সম্ভব হয়নি: ${error?.message || 'অনুমতি বা সংযোগ ত্রুটি'}`);
  }

  // 2. Update local cache only after successful delete
  const current = getLocalCache<AdmissionInquiry[]>('madrasa_inquiries', []);
  setLocalCache('madrasa_inquiries', current.filter(i => i.id !== inquiryId));

  // 3. Log activity
  await logActivity('ভর্তি আবেদন বাতিল/মুছে ফেলা', adminEmail, `শিক্ষার্থী: ${studentName}`);
}

// ---------------- Notices ----------------
export async function getNotices(onlyPublished = true): Promise<Notice[]> {
  const path = 'notices';
  try {
    const q = query(collection(db, path), orderBy('publishDate', 'desc'));
    const snapshot = await promiseWithTimeout(getDocs(q), 5000, 'নোটিশ লোড হতে সময় শেষ হয়েছে');
    const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Notice));
    setLocalCache('madrasa_notices', list);
    return onlyPublished ? list.filter(n => n.isPublished) : list;
  } catch (error) {
    console.warn('Using cached notices:', error);
    const cached = getLocalCache<Notice[]>('madrasa_notices', INITIAL_FALLBACK_NOTICES);
    return onlyPublished ? cached.filter(n => n.isPublished) : cached;
  }
}

export async function addNotice(notice: Omit<Notice, 'id' | 'createdAt'>, adminEmail: string): Promise<string> {
  const docId = `not_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const newNotice: Notice = {
    ...notice,
    id: docId,
    createdAt: new Date().toISOString()
  };

  const current = getLocalCache<Notice[]>('madrasa_notices', INITIAL_FALLBACK_NOTICES);
  setLocalCache('madrasa_notices', [newNotice, ...current]);
  await logActivity('নতুন নোটিশ প্রকাশ', adminEmail, `শিরোনাম: ${newNotice.title}`);

  try {
    const path = 'notices';
    await setDoc(doc(db, path, docId), cleanUndefined(newNotice));
  } catch (error) {
    console.warn('Saved notice locally, remote sync warning:', error);
  }
  return docId;
}

export async function updateNotice(notice: Notice, adminEmail: string): Promise<void> {
  const current = getLocalCache<Notice[]>('madrasa_notices', INITIAL_FALLBACK_NOTICES);
  setLocalCache('madrasa_notices', current.map(n => n.id === notice.id ? notice : n));
  await logActivity('নোটিশ সম্পাদনা', adminEmail, `শিরোনাম: ${notice.title}`);

  try {
    const path = 'notices';
    await setDoc(doc(db, path, notice.id), cleanUndefined(notice));
  } catch (error) {
    console.warn('Updated notice locally, remote sync warning:', error);
  }
}

export async function deleteNotice(noticeId: string, title: string, adminEmail: string): Promise<void> {
  if (!noticeId || typeof noticeId !== 'string') {
    throw new Error('অবৈধ নোটিশ আইডি।');
  }

  const current = getLocalCache<Notice[]>('madrasa_notices', []);
  const target = current.find(n => n.id !== noticeId);

  // 1. Delete from Firestore database with timeout
  const path = 'notices';
  try {
    await promiseWithTimeout(deleteDoc(doc(db, path, noticeId)), 8000, 'ডাটাবেজ সংযোগে সময় শেষ হয়েছে');
  } catch (error: any) {
    console.error('Firestore deleteDoc failed for notice:', noticeId, error);
    throw new Error(`নোটিশ মুছে ফেলা সম্ভব হয়নি: ${error?.message || 'অনুমতি বা সংযোগ ত্রুটি'}`);
  }

  // 2. Clean up any attachment image
  if (target?.attachmentUrl) {
    await deleteStoredImage(target.attachmentUrl).catch(() => {});
  }

  // 3. Update local cache only after successful delete
  setLocalCache('madrasa_notices', current.filter(n => n.id !== noticeId));

  // 4. Log activity
  await logActivity('নোটিশ মুছে ফেলা', adminEmail, `শিরোনাম: ${title}`);
}

// ---------------- Photo Gallery ----------------
export async function getGalleryImages(): Promise<GalleryImage[]> {
  const path = 'galleryImages';
  try {
    const q = query(collection(db, path), orderBy('orderIndex', 'asc'));
    const snapshot = await promiseWithTimeout(getDocs(q), 5000, 'গ্যালারি ছবি লোড হতে সময় শেষ হয়েছে');
    const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as GalleryImage));
    setLocalCache('madrasa_gallery', list);
    return list;
  } catch (error) {
    console.warn('Using cached gallery images:', error);
    return getLocalCache<GalleryImage[]>('madrasa_gallery', INITIAL_FALLBACK_GALLERY);
  }
}

export async function addGalleryImage(img: Omit<GalleryImage, 'id' | 'createdAt'>, adminEmail: string): Promise<string> {
  const docId = `gal_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const newImg: GalleryImage = {
    ...img,
    id: docId,
    createdAt: new Date().toISOString()
  };

  const current = getLocalCache<GalleryImage[]>('madrasa_gallery', INITIAL_FALLBACK_GALLERY);
  setLocalCache('madrasa_gallery', [...current, newImg]);
  await logActivity('নতুন গ্যালারি ছবি যুক্ত', adminEmail, `ক্যাপশন: ${newImg.title}`);

  try {
    const path = 'galleryImages';
    await setDoc(doc(db, path, docId), cleanUndefined(newImg));
  } catch (error) {
    console.warn('Saved image locally, remote sync warning:', error);
  }
  return docId;
}

export async function deleteGalleryImage(id: string, title: string, adminEmail: string): Promise<void> {
  if (!id || typeof id !== 'string') {
    throw new Error('অবৈধ গ্যালারি ছবি আইডি।');
  }

  const current = getLocalCache<GalleryImage[]>('madrasa_gallery', []);
  const target = current.find(g => g.id === id);

  // 1. Delete from Firestore database with timeout
  const path = 'galleryImages';
  try {
    await promiseWithTimeout(deleteDoc(doc(db, path, id)), 8000, 'ডাটাবেজ সংযোগে সময় শেষ হয়েছে');
  } catch (error: any) {
    console.error('Firestore deleteDoc failed for gallery image:', id, error);
    throw new Error(`গ্যালারির ছবি মুছে ফেলা সম্ভব হয়নি: ${error?.message || 'অনুমতি বা সংযোগ ত্রুটি'}`);
  }

  // 2. Clean up image file from storage if present
  if (target?.imageUrl) {
    await deleteStoredImage(target.imageUrl).catch(() => {});
  }

  // 3. Update local cache only after successful Firestore delete
  setLocalCache('madrasa_gallery', current.filter(g => g.id !== id));

  // 4. Log activity
  await logActivity('গ্যালারি ছবি মুছে ফেলা', adminEmail, `শিরোনাম: ${title}`);
}

// ---------------- Administrators ----------------
export async function isUserAuthorizedAdmin(email?: string | null, uid?: string | null): Promise<boolean> {
  if (!email) return false;
  const cleanEmail = email.trim().toLowerCase();
  if (cleanEmail === SUPER_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }

  try {
    if (uid) {
      const docByUid = await getDoc(doc(db, 'admins', uid));
      if (docByUid.exists()) return true;
    }
    const cleanDocId = cleanEmail.replace(/[^a-zA-Z0-9]/g, '_');
    const docByEmail = await getDoc(doc(db, 'admins', cleanDocId));
    if (docByEmail.exists()) return true;

    const q = query(collection(db, 'admins'), where('email', '==', cleanEmail));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) return true;
  } catch (err) {
    console.warn('Admin authorization lookup warning:', err);
  }

  return false;
}

export async function ensureSuperAdminDocument(email: string, uid?: string): Promise<void> {
  const cleanEmail = email.trim().toLowerCase();
  if (cleanEmail !== SUPER_ADMIN_EMAIL.toLowerCase()) return;
  try {
    if (uid) {
      const adminDataByUid: AdminUser = {
        id: uid,
        email: cleanEmail,
        role: 'superadmin',
        displayName: 'প্রধান সুপার এডমিন',
        createdAt: '2024-01-01T00:00:00.000Z'
      };
      await setDoc(doc(db, 'admins', uid), cleanUndefined(adminDataByUid), { merge: true });
    }
    const cleanDocId = cleanEmail.replace(/[^a-zA-Z0-9]/g, '_');
    const adminDataByEmail: AdminUser = {
      id: cleanDocId,
      email: cleanEmail,
      role: 'superadmin',
      displayName: 'প্রধান সুপার এডমিন',
      createdAt: '2024-01-01T00:00:00.000Z'
    };
    await setDoc(doc(db, 'admins', cleanDocId), cleanUndefined(adminDataByEmail), { merge: true });
  } catch (err) {
    console.warn('Super admin document sync warning:', err);
  }
}

export async function getAdmins(): Promise<AdminUser[]> {
  const defaultAdmins: AdminUser[] = [
    {
      id: 'super_admin_seed',
      email: SUPER_ADMIN_EMAIL.toLowerCase(),
      role: 'superadmin',
      displayName: 'প্রধান সুপার এডমিন',
      createdAt: '2024-01-01T00:00:00.000Z'
    }
  ];

  const deduplicateAdmins = (adminList: AdminUser[]): AdminUser[] => {
    const seenEmails = new Set<string>();
    const seenIds = new Set<string>();
    const result: AdminUser[] = [];
    for (const a of adminList) {
      const normEmail = (a.email || '').trim().toLowerCase();
      const normId = a.id || normEmail;
      if (normEmail && !seenEmails.has(normEmail) && !seenIds.has(normId)) {
        seenEmails.add(normEmail);
        seenIds.add(normId);
        result.push({ ...a, email: normEmail, id: normId });
      }
    }
    if (!result.some(a => a.email === SUPER_ADMIN_EMAIL.toLowerCase())) {
      result.unshift(defaultAdmins[0]);
    }
    return result;
  };

  const path = 'admins';
  try {
    const snapshot = await getDocs(collection(db, path));
    if (!snapshot.empty) {
      const rawList = snapshot.docs.map(d => {
        const data = d.data() as Partial<AdminUser>;
        return {
          ...data,
          id: d.id, // Always guarantee document ID as unique id
          email: (data.email || '').trim().toLowerCase(),
          role: data.role || 'admin',
          displayName: data.displayName || data.email || 'এডমিন',
          createdAt: data.createdAt || new Date().toISOString(),
        } as AdminUser;
      });

      const list = deduplicateAdmins(rawList);
      setLocalCache('madrasa_admins', list);
      return list;
    }
  } catch (error) {
    console.warn('Using cached admins:', error);
  }
  const cached = getLocalCache<AdminUser[]>('madrasa_admins', defaultAdmins);
  return deduplicateAdmins(cached);
}

export async function addAdminUser(email: string, role: AdminUser['role'], displayName: string, addedByEmail: string): Promise<void> {
  const cleanEmail = email.trim().toLowerCase();
  const docId = cleanEmail.replace(/[^a-zA-Z0-9]/g, '_');
  const newAdmin: AdminUser = {
    id: docId,
    email: cleanEmail,
    role,
    displayName: displayName.trim() || cleanEmail,
    createdAt: new Date().toISOString(),
    addedBy: addedByEmail
  };

  const current = getLocalCache<AdminUser[]>('madrasa_admins', []);
  setLocalCache('madrasa_admins', [...current.filter(a => a.email.toLowerCase() !== cleanEmail), newAdmin]);
  await logActivity('নতুন এডমিন অনুমতি প্রদান', addedByEmail, `ইমেইল: ${cleanEmail}, রোল: ${role}`);

  try {
    const path = 'admins';
    await setDoc(doc(db, path, docId), cleanUndefined(newAdmin));
  } catch (error) {
    console.warn('Saved admin locally, remote sync warning:', error);
  }
}

export async function removeAdminUser(adminDocId: string, email: string, removedByEmail: string): Promise<void> {
  if (!email || email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
    throw new Error('মূল সুপার এডমিনকে মুছে ফেলা সম্ভব নয়।');
  }
  if (!adminDocId) {
    throw new Error('অবৈধ এডমিন আইডি।');
  }

  const path = 'admins';
  try {
    await promiseWithTimeout(deleteDoc(doc(db, path, adminDocId)), 8000, 'ডাটাবেজ সংযোগে সময় শেষ হয়েছে');
  } catch (error: any) {
    console.error('Firestore deleteDoc failed for admin:', adminDocId, error);
    throw new Error(`প্রশাসক মুছে ফেলা সম্ভব হয়নি: ${error?.message || 'অনুমতি বা সংযোগ ত্রুটি'}`);
  }

  const current = getLocalCache<AdminUser[]>('madrasa_admins', []);
  setLocalCache('madrasa_admins', current.filter(a => a.id !== adminDocId && a.email.toLowerCase() !== email.toLowerCase()));
  await logActivity('এডমিন অপসারণ', removedByEmail, `ইমেইল: ${email}`);
}

// ---------------- Activity Logs ----------------
export async function getActivityLogs(): Promise<ActivityLog[]> {
  const initialLogs: ActivityLog[] = [
    {
      id: 'log_seed_1',
      action: 'সিস্টেম স্টার্টআপ',
      adminEmail: SUPER_ADMIN_EMAIL,
      details: 'মাদ্রাসা পোর্টাল ও ডাটাবেজ সফলভাবে সক্রিয় করা হয়েছে',
      timestamp: new Date().toISOString()
    }
  ];

  const path = 'activityLogs';
  try {
    const q = query(collection(db, path), orderBy('timestamp', 'desc'));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ActivityLog));
      setLocalCache('madrasa_activity_logs', list);
      return list;
    }
  } catch (error) {
    console.warn('Using cached activity logs:', error);
  }
  return getLocalCache<ActivityLog[]>('madrasa_activity_logs', initialLogs);
}

// ---------------- Assistant Muhtamims (সহকারী মুহতামিমগণ) ----------------
// Stored as separate database records in collection 'assistantMuhtamims'
// completely independent of siteSettings / main Muhtamim record.

export async function getAssistantMuhtamims(onlyPublished = false): Promise<AssistantMuhtamim[]> {
  const path = 'assistantMuhtamims';
  try {
    const q = query(collection(db, path), orderBy('orderIndex', 'asc'));
    const snapshot = await promiseWithTimeout(getDocs(q), 5000, 'সহকারী মুহতামিম তালিকা লোড হতে সময় শেষ হয়েছে');
    const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as AssistantMuhtamim));
    setLocalCache('madrasa_assistant_muhtamims', list);
    return onlyPublished ? list.filter(a => a.isPublished !== false) : list;
  } catch (error) {
    console.warn('Using cached assistant muhtamims:', error);
    const cached = getLocalCache<AssistantMuhtamim[]>('madrasa_assistant_muhtamims', INITIAL_FALLBACK_ASSISTANT_MUHTAMIMS);
    return onlyPublished ? cached.filter(a => a.isPublished !== false) : cached;
  }
}

export async function addAssistantMuhtamim(
  asst: Omit<AssistantMuhtamim, 'id' | 'createdAt'>,
  adminEmail: string
): Promise<string> {
  const docId = `asst_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const newAsst: AssistantMuhtamim = {
    ...asst,
    id: docId,
    createdAt: new Date().toISOString()
  };

  try {
    const path = 'assistantMuhtamims';
    await setDoc(doc(db, path, docId), cleanUndefined(newAsst));
    const current = getLocalCache<AssistantMuhtamim[]>('madrasa_assistant_muhtamims', INITIAL_FALLBACK_ASSISTANT_MUHTAMIMS);
    setLocalCache('madrasa_assistant_muhtamims', [...current, newAsst]);
    await logActivity('নতুন সহকারী মুহতামিম যোগ', adminEmail, `নাম: ${newAsst.name}, পদবী: ${newAsst.designation}`);
  } catch (error: any) {
    console.error('Saved assistant muhtamim error:', error);
    throw new Error(`সহকারী মুহতামিম ডাটাবেজে সংরক্ষণ করা যায়নি: ${error?.message || 'অনুমতি বা নেটওয়ার্ক ত্রুটি'}`);
  }
  return docId;
}

export async function updateAssistantMuhtamim(
  asst: AssistantMuhtamim,
  adminEmail: string
): Promise<void> {
  try {
    const path = 'assistantMuhtamims';
    await setDoc(doc(db, path, asst.id), cleanUndefined(asst));
    const current = getLocalCache<AssistantMuhtamim[]>('madrasa_assistant_muhtamims', INITIAL_FALLBACK_ASSISTANT_MUHTAMIMS);
    setLocalCache('madrasa_assistant_muhtamims', current.map(a => a.id === asst.id ? asst : a));
    await logActivity('সহকারী মুহতামিম তথ্য পরিবর্তন', adminEmail, `নাম: ${asst.name}, পদবী: ${asst.designation}`);
  } catch (error: any) {
    console.error('Updated assistant muhtamim error:', error);
    throw new Error(`সহকারী মুহতামিম আপডেট করা যায়নি: ${error?.message || 'অনুমতি বা নেটওয়ার্ক ত্রুটি'}`);
  }
}

export async function deleteAssistantMuhtamim(
  id: string,
  name: string,
  adminEmail: string
): Promise<void> {
  if (!id || typeof id !== 'string') {
    throw new Error('অবৈধ সহকারী মুহতামিম আইডি।');
  }

  const current = getLocalCache<AssistantMuhtamim[]>('madrasa_assistant_muhtamims', []);
  const target = current.find(a => a.id === id);

  try {
    const path = 'assistantMuhtamims';
    await promiseWithTimeout(deleteDoc(doc(db, path, id)), 8000, 'ডাটাবেজ সংযোগে সময় শেষ হয়েছে');
  } catch (error: any) {
    console.error('Deleted assistant muhtamim error:', error);
    throw new Error(`সহকারী মুহতামিম মুছে ফেলা যায়নি: ${error?.message || 'অনুমতি বা নেটওয়ার্ক ত্রুটি'}`);
  }

  if (target?.photoUrl) {
    await deleteStoredImage(target.photoUrl).catch(() => {});
  }

  setLocalCache('madrasa_assistant_muhtamims', current.filter(a => a.id !== id));
  await logActivity('সহকারী মুহতামিম অপসারণ', adminEmail, `নাম: ${name}`);
}

// ---------------- Seed Initial Data If Empty (Admin Only) ----------------
export async function seedInitialDataIfEmpty(adminEmail?: string): Promise<void> {
  if (!adminEmail) return;
  // Guard: if seed flag exists, do not re-seed when records have been intentionally deleted
  if (localStorage.getItem('madrasa_seeded_v1')) {
    return;
  }

  try {
    const noticesCheck = await getDocs(collection(db, 'notices'));
    if (noticesCheck.empty) {
      for (const n of INITIAL_FALLBACK_NOTICES) {
        await addNotice(n, adminEmail);
      }
    }

    const studentsCheck = await getDocs(collection(db, 'students'));
    if (studentsCheck.empty) {
      for (const s of INITIAL_FALLBACK_STUDENTS) {
        await addStudent(s, adminEmail);
      }
    }

    const gradCheck = await getDocs(collection(db, 'hifzGraduates'));
    if (gradCheck.empty) {
      for (const g of INITIAL_FALLBACK_GRADUATES) {
        await addHifzGraduate(g, adminEmail);
      }
    }

    const galCheck = await getDocs(collection(db, 'galleryImages'));
    if (galCheck.empty) {
      for (const gi of INITIAL_FALLBACK_GALLERY) {
        await addGalleryImage(gi, adminEmail);
      }
    }

    const settingsDoc = await getDoc(doc(db, 'siteSettings', 'general'));
    if (!settingsDoc.exists()) {
      await updateSiteSettings(DEFAULT_SITE_SETTINGS, adminEmail);
    }

    const asstCheck = await getDocs(collection(db, 'assistantMuhtamims'));
    if (asstCheck.empty) {
      for (const a of INITIAL_FALLBACK_ASSISTANT_MUHTAMIMS) {
        await addAssistantMuhtamim(a, adminEmail);
      }
    }

    localStorage.setItem('madrasa_seeded_v1', 'true');
  } catch (error) {
    console.warn('Initial data seeding error:', error);
  }
}
