import React, { useRef, useState, useMemo } from 'react';
import { MadrasaLogo } from './MadrasaLogo';
import { Student, SiteSettings } from '../types';
import {
  Printer,
  Download,
  ShieldCheck,
  AlertTriangle,
  AlertCircle,
  Eye,
  Phone,
  MapPin,
  Calendar,
  User,
  CreditCard,
  FileText,
  CheckCircle2,
  Award,
  Sparkles,
  HeartHandshake,
  BookOpen,
  Loader2,
  Info
} from 'lucide-react';
import { ensureMediaLoaded, exportElementAsPdf, executeNativePrint } from '../utils/cardPrintUtils';

interface PrintableIdCardProps {
  student: Student;
  validityYear?: string;
  showBloodGroup?: boolean;
  showGuardianPhone?: boolean;
  settings?: SiteSettings;
  onClose?: () => void;
}

export type CardCategory = 'idcard' | 'examcard';
export type IdCardViewMode = 'all_in_one' | 'both' | 'front' | 'back';

export const PrintableIdCard: React.FC<PrintableIdCardProps> = ({
  student,
  validityYear = '২০২৪-২০২৫',
  showBloodGroup = true,
  showGuardianPhone = true,
  settings,
  onClose
}) => {
  const printContainerRef = useRef<HTMLDivElement>(null);

  // Card Category: ID Card vs Examination Card
  const [cardCategory, setCardCategory] = useState<CardCategory>('idcard');

  // ID Card view modes: All-in-one official card vs 2-sided PVC
  const [idViewMode, setIdViewMode] = useState<IdCardViewMode>('all_in_one');

  // Examination Name / Term
  const [examName, setExamName] = useState('বার্ষিক পরীক্ষা');
  const [customExamName, setCustomExamName] = useState('');

  // Institution settings fallbacks
  const madrasaName = settings?.madrasaName || 'ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা';
  const madrasaLocation = settings?.location || 'ছোটখাতা চৌপথি, ডিমলা, নীলফামারী';
  const authorityName = settings?.principalName || 'মাওলানা মুফতি মুহাম্মদ আব্দুল্লাহ';
  const authorityDesignation = settings?.principalDesignation || 'মুহতামিম ও শায়খুল হাদীস';
  const authorityPhone = settings?.phone || '০১৭১২-৩৪৫৬৭৮';

  // Verify all required student fields from database record
  const missingFields = useMemo(() => {
    const list: { label: string; field: string }[] = [];
    if (!student.fullName || !student.fullName.trim()) {
      list.push({ label: 'শিক্ষার্থীর নাম', field: 'fullName' });
    }
    if (!student.studentId || !student.studentId.trim()) {
      list.push({ label: 'আইডি নাম্বার', field: 'studentId' });
    }
    if (!student.photoUrl || !student.photoUrl.trim()) {
      list.push({ label: 'শিক্ষার্থীর ছবি', field: 'photoUrl' });
    }
    if (!student.classOrDepartment || !student.classOrDepartment.trim()) {
      list.push({ label: 'শ্রেণি / বিভাগ', field: 'classOrDepartment' });
    }
    if (!student.bloodGroup || !student.bloodGroup.trim()) {
      list.push({ label: 'রক্তের গ্রুপ', field: 'bloodGroup' });
    }
    if (!student.fatherName || !student.fatherName.trim()) {
      list.push({ label: 'পিতার নাম', field: 'fatherName' });
    }
    if (!student.motherName || !student.motherName.trim()) {
      list.push({ label: 'মাতার নাম', field: 'motherName' });
    }
    if (!student.guardianPhone || !student.guardianPhone.trim()) {
      list.push({ label: 'মোবাইল নম্বর', field: 'guardianPhone' });
    }
    if (!student.fullAddress || !student.fullAddress.trim()) {
      list.push({ label: 'স্থায়ী ঠিকানা', field: 'fullAddress' });
    }
    return list;
  }, [student]);

  const [isPrinting, setIsPrinting] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);

  const handlePrint = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (isPrinting || isGeneratingPdf) return;
    setIsPrinting(true);
    setFeedback(null);

    const targetElement = printContainerRef.current || document.getElementById('printable-card-area');
    if (!targetElement) {
      setFeedback({ type: 'error', text: 'প্রিন্ট করার কার্ডটি খুঁজে পাওয়া যায়নি।' });
      setIsPrinting(false);
      return;
    }

    try {
      const result = await executeNativePrint(targetElement);

      if (result === 'modal_blocked') {
        // Native window.print was blocked by sandboxed iframe environment
        // Automatically provide the high-quality PDF so the action never fails silently!
        setIsGeneratingPdf(true);
        const fileName = `${cardCategory === 'idcard' ? 'Student-ID' : 'Exam-Admit'}-${student.studentId || 'card'}-${student.fullName || 'student'}.pdf`;
        await exportElementAsPdf(targetElement, fileName);
        setIsGeneratingPdf(false);

        setFeedback({
          type: 'info',
          text: 'প্রিভিউ বা ব্রাউজার সিকিউরিটি পলিসির কারণে সরাসরি প্রিন্ট ডায়ালগ ব্লক হওয়ায় কার্ডটি স্বয়ংক্রিয়ভাবে উচ্চমানের PDF ফাইল হিসেবে ডাউনলোড করা হয়েছে।'
        });
      } else {
        // Print dialog opened
        setFeedback({
          type: 'success',
          text: 'প্রিন্ট ডায়ালগ প্রস্তুত হয়েছে। প্রিন্টারে প্রিন্ট করুন অথবা Save as PDF নির্বাচন করুন।'
        });
      }
    } catch (err) {
      console.error('Print failed, attempting PDF export:', err);
      try {
        setIsGeneratingPdf(true);
        const fileName = `${cardCategory === 'idcard' ? 'Student-ID' : 'Exam-Admit'}-${student.studentId || 'card'}-${student.fullName || 'student'}.pdf`;
        await exportElementAsPdf(targetElement, fileName);
        setIsGeneratingPdf(false);
        setFeedback({
          type: 'info',
          text: 'প্রিন্ট কমান্ড ব্যর্থ হওয়ায় কার্ডটি সরাসরি PDF ফাইল হিসেবে ডাউনলোড করা হয়েছে।'
        });
      } catch (pdfErr) {
        setFeedback({
          type: 'error',
          text: 'প্রিন্ট বা PDF তৈরিতে ত্রুটি ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
        });
      }
    } finally {
      setIsPrinting(false);
    }
  };

  const handleDownloadPdf = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (isPrinting || isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    setFeedback(null);

    const targetElement = printContainerRef.current || document.getElementById('printable-card-area');
    if (!targetElement) {
      setFeedback({ type: 'error', text: 'কার্ডের তথ্য পাওয়া যায়নি।' });
      setIsGeneratingPdf(false);
      return;
    }

    try {
      const fileName = `${cardCategory === 'idcard' ? 'Student-ID' : 'Exam-Admit'}-${student.studentId || 'card'}-${student.fullName || 'student'}.pdf`;
      await exportElementAsPdf(targetElement, fileName);
      setFeedback({
        type: 'success',
        text: 'কার্ডটি সফলভাবে উচ্চমানের PDF ফাইল হিসেবে ডাউনলোড করা হয়েছে।'
      });
    } catch (err) {
      console.error('PDF export failed:', err);
      setFeedback({
        type: 'error',
        text: 'PDF তৈরিতে সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।'
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const activeExamTitle = examName === 'custom' ? (customExamName.trim() || 'বিশেষ পরীক্ষা') : examName;

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-7 shadow-xl border border-stone-200 max-w-5xl mx-auto idcard-print-active-wrapper">
      {/* ================= HEADER & CONTROLS (NO-PRINT) ================= */}
      <div className="space-y-4 pb-5 mb-5 border-b border-stone-200 no-print">
        {/* Top Title Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shadow-sm">
              {cardCategory === 'idcard' ? (
                <ShieldCheck className="w-6 h-6 text-emerald-800" />
              ) : (
                <FileText className="w-6 h-6 text-emerald-800" />
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-emerald-950 flex items-center gap-2">
                <span>{cardCategory === 'idcard' ? 'শিক্ষার্থী ডিজিটাল পরিচয়পত্র' : 'পরীক্ষা প্রবেশপত্র (Admit Card)'}</span>
                <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold border border-amber-300">
                  {student.studentId}
                </span>
              </h3>
              <p className="text-xs text-stone-500">
                ডাটাবেজ থেকে স্বয়ংক্রিয়ভাবে লোডকৃত তথ্য • প্রিন্ট ও PDF উপযোগী
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Primary Print Button */}
            <button
              type="button"
              disabled={isPrinting || isGeneratingPdf}
              onClick={handlePrint}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-800 to-emerald-900 hover:from-emerald-900 hover:to-emerald-950 text-white font-bold px-3.5 sm:px-4 py-2 rounded-xl shadow-md hover:shadow-lg transition cursor-pointer text-xs sm:text-sm border border-emerald-700 disabled:opacity-60"
              title="ব্রাউজার প্রিন্ট ডায়ালগ ওপেন করুন"
            >
              {isPrinting ? (
                <>
                  <Loader2 className="w-4 h-4 text-amber-300 animate-spin" />
                  <span>প্রিন্ট প্রস্তুত হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Printer className="w-4 h-4 text-amber-300" />
                  <span>কার্ড প্রিন্ট করুন (Print / PDF)</span>
                </>
              )}
            </button>

            {/* Direct High-Quality PDF Download Button */}
            <button
              type="button"
              disabled={isPrinting || isGeneratingPdf}
              onClick={handleDownloadPdf}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-emerald-950 font-bold px-3.5 sm:px-4 py-2 rounded-xl shadow-md hover:shadow-lg transition cursor-pointer text-xs sm:text-sm border border-amber-400 disabled:opacity-60"
              title="সরাসরি হাই-কোয়ালিটি PDF ফাইল হিসেবে সংরক্ষণ করুন"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 text-emerald-950 animate-spin" />
                  <span>PDF তৈরি হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-emerald-950" />
                  <span>PDF ডাউনলোড (Save PDF)</span>
                </>
              )}
            </button>

            {onClose && (
              <button
                onClick={onClose}
                className="bg-stone-100 hover:bg-stone-200 text-stone-700 px-3.5 py-2 rounded-xl font-medium text-xs sm:text-sm transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            )}
          </div>
        </div>

        {/* User Feedback Toast Banner */}
        {feedback && (
          <div
            className={`p-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-all ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                : feedback.type === 'info'
                ? 'bg-amber-50 text-amber-950 border-amber-300'
                : 'bg-red-50 text-red-900 border-red-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : feedback.type === 'info' ? (
                <Info className="w-4 h-4 text-amber-700 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs text-stone-600 hover:text-stone-900 underline ml-2 cursor-pointer font-bold"
            >
              ঠিক আছে
            </button>
          </div>
        )}

        {/* Card Type Selector: ID Card vs Examination Card */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {/* Card Category Tabs */}
          <div className="inline-flex rounded-xl p-1 bg-stone-100 border border-stone-200 text-xs sm:text-sm font-semibold">
            <button
              type="button"
              onClick={() => setCardCategory('idcard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition cursor-pointer ${
                cardCategory === 'idcard'
                  ? 'bg-emerald-800 text-amber-200 shadow font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>১. শিক্ষার্থী ডিজিটাল আইডি কার্ড</span>
            </button>
            <button
              type="button"
              onClick={() => setCardCategory('examcard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition cursor-pointer ${
                cardCategory === 'examcard'
                  ? 'bg-emerald-800 text-amber-200 shadow font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>২. পরীক্ষার প্রবেশপত্র (Admit Card)</span>
            </button>
          </div>

          {/* Sub-controls based on active category */}
          {cardCategory === 'idcard' ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-stone-500 font-medium">লেআউট:</span>
              <div className="inline-flex rounded-lg p-0.5 bg-stone-100 border border-stone-200 text-xs">
                <button
                  type="button"
                  onClick={() => setIdViewMode('all_in_one')}
                  className={`px-2.5 py-1 rounded font-medium transition cursor-pointer ${
                    idViewMode === 'all_in_one' ? 'bg-white shadow text-emerald-900 font-bold' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  একক পূর্ণাঙ্গ কার্ড
                </button>
                <button
                  type="button"
                  onClick={() => setIdViewMode('both')}
                  className={`px-2.5 py-1 rounded font-medium transition cursor-pointer ${
                    idViewMode === 'both' ? 'bg-white shadow text-emerald-900 font-bold' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  উভয় পাশ (PVC)
                </button>
                <button
                  type="button"
                  onClick={() => setIdViewMode('front')}
                  className={`px-2.5 py-1 rounded font-medium transition cursor-pointer ${
                    idViewMode === 'front' ? 'bg-white shadow text-emerald-900 font-bold' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  সম্মুখ পাশ
                </button>
                <button
                  type="button"
                  onClick={() => setIdViewMode('back')}
                  className={`px-2.5 py-1 rounded font-medium transition cursor-pointer ${
                    idViewMode === 'back' ? 'bg-white shadow text-emerald-900 font-bold' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  পেছনের পাশ
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-stone-500 font-medium">পরীক্ষার ধরন:</span>
              <select
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white font-semibold text-emerald-900"
              >
                <option value="বার্ষিক পরীক্ষা">বার্ষিক পরীক্ষা (Annual Exam)</option>
                <option value="অর্ধবার্ষিক পরীক্ষা">অর্ধবার্ষিক পরীক্ষা (Half-Yearly)</option>
                <option value="১ম সাময়িক পরীক্ষা">১ম সাময়িক পরীক্ষা (1st Term)</option>
                <option value="হিফজুল কুরআন সমাপনী মূল্যায়ন">হিফজ সমাপনী মূল্যায়ন</option>
                <option value="custom">কাস্টম পরীক্ষার নাম...</option>
              </select>
              {examName === 'custom' && (
                <input
                  type="text"
                  placeholder="পরীক্ষার নাম লিখুন"
                  value={customExamName}
                  onChange={(e) => setCustomExamName(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Missing Required Fields Alert Banner */}
      {missingFields.length > 0 && (
        <div className="bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-4 mb-6 shadow-sm no-print">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-bold text-amber-950 text-sm">
                  কার্ডের তথ্যে সতর্কতা: ডাটাবেজ ফাইলে {missingFields.length}টি তথ্য খালি রয়েছে!
                </h4>
                <span className="text-[11px] font-semibold text-amber-900 bg-amber-200/80 px-2.5 py-0.5 rounded-full border border-amber-300">
                  {student.fullName} ({student.studentId})
                </span>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                এই শিক্ষার্থীর ডাটাবেজ ফাইলে নিচে উল্লেখিত তথ্য অনুপস্থিত থাকায় কার্ডের সংশ্লিষ্ট স্থানে প্লেসহোল্ডার প্রদর্শিত হচ্ছে:
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {missingFields.map((field, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 bg-red-100 text-red-800 border border-red-300 px-2.5 py-0.5 rounded-lg font-bold text-[11px]"
                  >
                    <AlertCircle className="w-3 h-3 text-red-600" />
                    {field.label} অনুপস্থিত
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}


      {/* ================= THE PRINTABLE AREA ================= */}
      <div
        id="printable-card-area"
        data-print-area="printable-id-card-area"
        ref={printContainerRef}
        className="printable-card-area flex flex-wrap justify-center items-start gap-8 py-3"
      >
        {/* ======================================================== */}
        {/* =================== OPTION 1: ID CARD ================== */}
        {/* ======================================================== */}
        {cardCategory === 'idcard' && (
          <>
            {/* --- 1A. ALL-IN-ONE OFFICIAL CARD (Matching Reference ID Card) --- */}
            {idViewMode === 'all_in_one' && (
              <div className="print-card-box w-[360px] min-h-[580px] bg-gradient-to-b from-[#064e3b] via-[#044e3b] to-[#022c22] rounded-3xl shadow-2xl p-4 sm:p-5 text-white relative flex flex-col justify-between overflow-hidden border-2 border-amber-400 select-none">
                {/* Islamic Watermark */}
                <div className="absolute inset-0 opacity-[0.05] pointer-events-none flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-80 h-80 fill-white">
                    <polygon points="50,0 63,38 100,50 63,62 50,100 37,62 0,50 37,38" />
                  </svg>
                </div>

                {/* Top Madrasa Header & Logo */}
                <div className="relative text-center border-b border-amber-400/40 pb-2">
                  <div className="flex justify-center mb-1">
                    <MadrasaLogo size="sm" lightText />
                  </div>
                  <p className="font-arabic text-[11px] text-amber-200 leading-tight">
                    بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
                  </p>
                  <h4 className="font-extrabold text-[13.5px] text-amber-300 leading-snug mt-0.5">
                    {madrasaName}
                  </h4>
                  <p className="text-[9.5px] text-emerald-200 mt-0.5 flex items-center justify-center gap-1">
                    <MapPin className="w-3 h-3 text-amber-300" />
                    <span>{madrasaLocation}</span>
                  </p>
                  <div className="mt-1.5 inline-block bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-emerald-950 font-black text-[11px] px-3.5 py-0.5 rounded-full shadow tracking-wider uppercase">
                    শিক্ষার্থী পরিচয়পত্র • Student ID Card
                  </div>
                </div>

                {/* Student Photo & Identity Core */}
                <div className="relative flex flex-col items-center my-2">
                  <div className="w-28 h-32 rounded-2xl p-1 bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 shadow-lg">
                    <div className="w-full h-full rounded-xl bg-stone-100 overflow-hidden flex items-center justify-center relative">
                      {student.photoUrl ? (
                        <img
                          src={student.photoUrl}
                          alt={student.fullName}
                          className="w-full h-full object-cover object-top"
                          crossOrigin="anonymous"
                        />
                      ) : (
                        <div className="text-center p-2 text-stone-500 flex flex-col items-center justify-center h-full">
                          <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-base mb-1">
                            <User className="w-6 h-6 text-emerald-900" />
                          </div>
                          <span className="text-[9px] font-bold text-red-700 bg-red-50 px-1.5 py-0.5 rounded border border-red-200">
                            ছবি অনুপস্থিত
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Student ID & Name Banner */}
                  <div className="mt-2 text-center space-y-0.5 w-full">
                    <h5 className="font-extrabold text-[16px] text-amber-200 leading-snug drop-shadow-sm">
                      {student.fullName || <span className="text-red-300 italic">নাম অনুপস্থিত</span>}
                    </h5>
                    <div className="inline-flex items-center gap-1.5 bg-amber-400 text-emerald-950 font-mono font-bold text-[11px] px-3 py-0.5 rounded-full shadow">
                      <span>আইডি: {student.studentId || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {/* All Required Fields Table in Card Frame */}
                <div className="relative bg-emerald-950/80 backdrop-blur-sm rounded-2xl p-2.5 shadow-sm text-white text-[10px] space-y-1 border border-emerald-600/50 overflow-hidden">
                  {/* Subtle Geometric Pattern */}
                  <div className="absolute inset-0 opacity-[0.06] pointer-events-none flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="w-80 h-80 fill-white">
                      <polygon points="50,0 63,38 100,50 63,62 50,100 37,62 0,50 37,38" />
                    </svg>
                  </div>

                  {/* Class / Department */}
                  <div className="relative z-10 flex items-center justify-between border-b border-emerald-800/60 pb-1">
                    <span className="text-emerald-300 font-semibold">শ্রেণি / বিভাগ:</span>
                    <span className="font-bold text-white text-right">
                      {student.classOrDepartment || <span className="text-red-300 italic">তথ্য নেই</span>}
                    </span>
                  </div>

                  {/* Father's Name */}
                  <div className="relative z-10 flex items-center justify-between border-b border-emerald-800/60 pb-1">
                    <span className="text-emerald-300 font-semibold">পিতার নাম:</span>
                    <span className="font-bold text-white text-right">
                      {student.fatherName || <span className="text-red-300 italic">তথ্য নেই</span>}
                    </span>
                  </div>

                  {/* Mother's Name */}
                  <div className="relative z-10 flex items-center justify-between border-b border-emerald-800/60 pb-1">
                    <span className="text-emerald-300 font-semibold">মাতার নাম:</span>
                    <span className="font-bold text-white text-right">
                      {student.motherName || <span className="text-red-300 italic">তথ্য নেই</span>}
                    </span>
                  </div>

                  {/* Blood Group & Guardian Phone */}
                  <div className="relative z-10 grid grid-cols-2 gap-2 border-b border-emerald-800/60 pb-1">
                    <div className="flex items-center justify-between">
                      <span className="text-emerald-300 font-semibold">রক্তের গ্রুপ:</span>
                      <span className="font-black text-red-300 bg-red-950/70 border border-red-700/50 px-1.5 py-0.5 rounded">
                        {student.bloodGroup || 'তথ্য নেই'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pl-1">
                      <span className="text-emerald-300 font-semibold">মোবাইল:</span>
                      <span className="font-mono font-bold text-amber-200">
                        {student.guardianPhone || <span className="text-red-300 italic">তথ্য নেই</span>}
                      </span>
                    </div>
                  </div>

                  {/* Full Address */}
                  <div className="relative z-10 flex items-start justify-between border-b border-emerald-800/60 pb-1">
                    <span className="text-emerald-300 font-semibold shrink-0">স্থায়ী ঠিকানা:</span>
                    <span className="font-medium text-emerald-100 text-right leading-tight pl-2">
                      {student.fullAddress || <span className="text-red-300 italic">তথ্য নেই</span>}
                    </span>
                  </div>

                  {/* Dates (DOB & Admission) */}
                  <div className="relative z-10 grid grid-cols-2 gap-2 text-[9px] text-emerald-200/90 pt-0.5">
                    <div>
                      <span className="text-emerald-300">জন্ম তারিখ: </span>
                      <strong className="text-white">{student.dob || 'তথ্য নেই'}</strong>
                    </div>
                    <div className="text-right">
                      <span className="text-emerald-300">ভর্তির তারিখ: </span>
                      <strong className="text-white">{student.admissionDate || 'তথ্য নেই'}</strong>
                    </div>
                  </div>
                </div>

                {/* Bottom Authority Section */}
                <div className="relative pt-2 mt-2 border-t border-amber-400/40 flex items-end justify-between text-[9.5px]">
                  <div>
                    <p className="text-emerald-300 text-[8.5px]">মেয়াদ / শিক্ষাবর্ষ:</p>
                    <p className="font-bold text-amber-300">{validityYear}</p>
                    <p className="text-[8px] text-emerald-200 mt-0.5">জরুরি: {authorityPhone}</p>
                  </div>
                  <div className="text-right">
                    <div className="h-6 flex items-end justify-end mb-0.5">
                      <span className="font-serif italic text-xs text-amber-200 underline decoration-amber-400">
                        {authorityName}
                      </span>
                    </div>
                    <p className="text-[8.5px] text-emerald-200 border-t border-emerald-500/60 pt-0.5">
                      {authorityDesignation} (স্বাক্ষর ও সিল)
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* --- 1B. FRONT SIDE (DUAL-SIDE PVC FORMAT) --- */}
            {(idViewMode === 'both' || idViewMode === 'front') && (
              <div className="print-card-box w-[340px] min-h-[540px] bg-gradient-to-b from-[#064e3b] via-[#044e3b] to-[#022c22] rounded-3xl shadow-2xl p-4 text-white relative flex flex-col justify-between overflow-hidden border-2 border-amber-400 select-none">
                {/* Islamic Geometric Motif */}
                <div className="absolute inset-0 opacity-[0.05] pointer-events-none flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-80 h-80 fill-white">
                    <polygon points="50,0 63,38 100,50 63,62 50,100 37,62 0,50 37,38" />
                  </svg>
                </div>

                {/* Header */}
                <div className="relative text-center border-b border-amber-400/40 pb-1.5">
                  <div className="flex justify-center mb-1">
                    <MadrasaLogo size="sm" lightText />
                  </div>
                  <p className="font-arabic text-[10px] text-amber-200 leading-tight">
                    بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
                  </p>
                  <h4 className="font-extrabold text-[13px] text-amber-300 leading-tight mt-0.5">
                    {madrasaName}
                  </h4>
                  <p className="text-[9px] text-emerald-200 mt-0.5">
                    {madrasaLocation}
                  </p>
                  <div className="mt-1 inline-block bg-amber-400 text-emerald-950 font-black text-[10px] px-3 py-0.5 rounded-full shadow">
                    শিক্ষার্থী পরিচয়পত্র • FRONT
                  </div>
                </div>

                {/* Photo & ID */}
                <div className="relative flex flex-col items-center my-1.5">
                  <div className="w-28 h-32 rounded-2xl p-1 bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 shadow-md">
                    <div className="w-full h-full rounded-xl bg-stone-100 overflow-hidden flex items-center justify-center relative">
                      {student.photoUrl ? (
                        <img
                          src={student.photoUrl}
                          alt={student.fullName}
                          className="w-full h-full object-cover object-top"
                          crossOrigin="anonymous"
                        />
                      ) : (
                        <div className="text-center p-2 text-stone-500 flex flex-col items-center justify-center h-full">
                          <User className="w-7 h-7 text-emerald-900 mb-1" />
                          <span className="text-[8.5px] font-bold text-red-700 bg-red-50 px-1 rounded">
                            ছবি অনুপস্থিত
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-1.5 bg-amber-400 text-emerald-950 font-extrabold px-3 py-0.5 rounded-full text-xs shadow tracking-wide">
                    আইডি: {student.studentId || 'N/A'}
                  </div>
                </div>

                {/* Student Details Card */}
                <div className="relative bg-emerald-950/80 backdrop-blur-sm rounded-xl p-2.5 text-white text-[10px] space-y-1 border border-emerald-600/50 shadow-xs overflow-hidden">
                  {/* Subtle Geometric Pattern */}
                  <div className="absolute inset-0 opacity-[0.06] pointer-events-none flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="w-80 h-80 fill-white">
                      <polygon points="50,0 63,38 100,50 63,62 50,100 37,62 0,50 37,38" />
                    </svg>
                  </div>

                  <div className="relative z-10 flex items-center justify-between border-b border-emerald-800/60 pb-1">
                    <span className="text-emerald-300 font-semibold">নাম:</span>
                    <span className="font-extrabold text-amber-200 text-right">{student.fullName}</span>
                  </div>
                  <div className="relative z-10 flex items-center justify-between border-b border-emerald-800/60 pb-1">
                    <span className="text-emerald-300 font-semibold">বিভাগ / শ্রেণি:</span>
                    <span className="font-bold text-white text-right">{student.classOrDepartment}</span>
                  </div>
                  <div className="relative z-10 flex items-center justify-between border-b border-emerald-800/60 pb-1">
                    <span className="text-emerald-300 font-semibold">পিতার নাম:</span>
                    <span className="font-medium text-white text-right">{student.fatherName || 'তথ্য নেই'}</span>
                  </div>
                  <div className="relative z-10 grid grid-cols-2 gap-1 pt-0.5">
                    <div>
                      <span className="text-emerald-300 block text-[8.5px]">রক্তের গ্রুপ:</span>
                      <span className="font-black text-red-300 bg-red-950/70 border border-red-700/50 px-1 rounded inline-block">{student.bloodGroup || 'তথ্য নেই'}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-emerald-300 block text-[8.5px]">মোবাইল:</span>
                      <span className="font-mono font-bold text-amber-200">{student.guardianPhone}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Authority */}
                <div className="relative pt-1.5 border-t border-amber-400/40 flex items-end justify-between text-[9px]">
                  <div>
                    <p className="text-emerald-300 text-[8px]">মেয়াদকাল:</p>
                    <p className="font-bold text-amber-300">{validityYear}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-serif italic text-amber-200 text-[10px] underline">{authorityName}</p>
                    <p className="text-[8px] text-emerald-200">{authorityDesignation} (স্বাক্ষর ও সিল)</p>
                  </div>
                </div>
              </div>
            )}

            {/* --- 1C. BACK SIDE (DUAL-SIDE PVC FORMAT) --- */}
            {(idViewMode === 'both' || idViewMode === 'back') && (
              <div className="print-card-box w-[340px] min-h-[540px] bg-gradient-to-b from-[#fffef9] to-[#f5f1e6] rounded-3xl shadow-2xl p-4 text-stone-800 relative flex flex-col justify-between overflow-hidden border-2 border-emerald-800 select-none">
                {/* Header */}
                <div className="relative text-center border-b border-stone-300 pb-1.5">
                  <p className="font-arabic text-xs text-emerald-900 font-bold">
                    بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
                  </p>
                  <h4 className="font-extrabold text-[12.5px] text-emerald-950 mt-0.5">
                    {madrasaName}
                  </h4>
                  <p className="text-[9px] font-semibold text-emerald-800 bg-emerald-100/70 inline-block px-2 py-0.5 rounded-full mt-0.5">
                    শিক্ষার্থী অফিশিয়াল পরিচয় ও ঠিকানা বিবরণী • BACK
                  </p>
                </div>

                {/* Details Table */}
                <div className="relative bg-white rounded-xl border border-stone-300 p-2.5 shadow-2xs space-y-1.5 text-[10px]">
                  <div className="flex items-center justify-between border-b border-stone-200 pb-1">
                    <span className="text-stone-600 font-semibold">শিক্ষার্থীর পূর্ণ নাম:</span>
                    <span className="font-bold text-emerald-950">{student.fullName}</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-stone-200 pb-1">
                    <span className="text-stone-600 font-semibold">আইডি নাম্বার:</span>
                    <span className="font-mono font-bold text-stone-900">{student.studentId}</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-stone-200 pb-1">
                    <span className="text-stone-600 font-semibold">পিতার নাম:</span>
                    <span className="font-medium text-stone-900">{student.fatherName || 'তথ্য নেই'}</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-stone-200 pb-1">
                    <span className="text-stone-600 font-semibold">মাতার নাম:</span>
                    <span className="font-medium text-stone-900">{student.motherName || 'তথ্য নেই'}</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-stone-200 pb-1">
                    <span className="text-stone-600 font-semibold">রক্তের গ্রুপ:</span>
                    <span className="font-bold text-red-700">{student.bloodGroup || 'তথ্য নেই'}</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-stone-200 pb-1">
                    <span className="text-stone-600 font-semibold">মোবাইল নম্বর:</span>
                    <span className="font-mono font-bold text-emerald-950">{student.guardianPhone}</span>
                  </div>
                  <div className="border-b border-stone-200 pb-1">
                    <span className="text-stone-600 font-semibold block mb-0.5">বর্তমান ও স্থায়ী ঠিকানা:</span>
                    <p className="font-medium text-stone-800 text-[9.5px] pl-3 leading-tight">
                      {student.fullAddress || 'তথ্য নেই'}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[9px] text-stone-600">
                    <div>জন্ম তারিখ: <strong>{student.dob || 'তথ্য নেই'}</strong></div>
                    <div className="text-right">ভর্তির তারিখ: <strong>{student.admissionDate || 'তথ্য নেই'}</strong></div>
                  </div>
                </div>

                {/* Rules & Return Information */}
                <div className="relative text-[8.5px] text-stone-600 space-y-0.5 bg-stone-100/90 p-2 rounded-xl border border-stone-200">
                  <p className="font-bold text-emerald-950 text-[9px]">নিয়মাবলী:</p>
                  <p>১. কার্ডটি প্রতিষ্ঠানে উপস্থিতি ও পরিচয় নিশ্চিতে সার্বক্ষণিক বহনযোগ্য।</p>
                  <p>২. কার্ডটি হস্তান্তরযোগ্য নয়। অপব্যবহার সম্পূর্ণ নিষিদ্ধ।</p>
                  <p>৩. কার্ডটি হারিয়ে গেলে অবিলম্বে মাদ্রাসা কার্যালয়ে রিপোর্ট করুন।</p>
                </div>

                {/* Return Box with Authority Contacts */}
                <div className="relative bg-gradient-to-r from-emerald-950 to-emerald-900 text-white rounded-xl p-2 text-center text-[9px] shadow">
                  <p className="font-bold text-amber-300">কার্ডটি পাওয়া গেলে ফেরত পাঠানোর ঠিকানা:</p>
                  <p className="text-[8.5px] text-emerald-100 mt-0.5">
                    {madrasaName}, {madrasaLocation}
                  </p>
                  <p className="text-[8.5px] text-amber-200 font-semibold mt-0.5">
                    কর্তৃপক্ষ: {authorityName} ({authorityDesignation}) • ফোন: {authorityPhone}
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        {/* ======================================================== */}
        {/* =============== OPTION 2: EXAMINATION CARD ============= */}
        {/* ======================================================== */}
        {cardCategory === 'examcard' && (
          <div className="print-card-box w-[600px] max-w-full bg-white rounded-3xl shadow-2xl p-6 text-stone-800 relative border-2 border-emerald-800 select-none">
            {/* Top Madrasa Header & Decorative Badge */}
            <div className="text-center border-b-2 border-emerald-800/80 pb-3">
              <div className="flex justify-center mb-1">
                <MadrasaLogo size="md" />
              </div>
              <p className="font-arabic text-xs text-emerald-900 font-bold">
                بِسْمِ اللهِ الرَّحْمٰনِ الرَّحِيمِ
              </p>
              <h3 className="font-extrabold text-lg text-emerald-950 mt-0.5">
                {madrasaName}
              </h3>
              <p className="text-xs text-stone-600 font-medium">
                {madrasaLocation}
              </p>
              <div className="mt-2 inline-flex items-center gap-2 bg-emerald-800 text-amber-200 font-black text-xs sm:text-sm px-5 py-1 rounded-full shadow border border-amber-400">
                <FileText className="w-4 h-4 text-amber-300" />
                <span>পরীক্ষা প্রবেশপত্র • EXAMINATION ADMIT CARD</span>
              </div>
              <div className="mt-1 text-xs font-bold text-emerald-950">
                <span>{activeExamTitle}</span> • <span className="text-stone-600">শিক্ষাবর্ষ / সেশন: {validityYear}</span>
              </div>
            </div>

            {/* Student Photo & Profile Grid */}
            <div className="flex items-start gap-5 my-4 p-3.5 bg-stone-50 rounded-2xl border border-stone-200">
              {/* Photo Box with Verified Examinee Seal */}
              <div className="flex flex-col items-center shrink-0">
                <div className="w-28 h-36 rounded-xl border-2 border-amber-400 overflow-hidden bg-white shadow-md flex items-center justify-center">
                  {student.photoUrl ? (
                    <img
                      src={student.photoUrl}
                      alt={student.fullName}
                      className="w-full h-full object-cover object-top"
                      crossOrigin="anonymous"
                    />
                  ) : (
                    <div className="text-center p-2 text-stone-400">
                      <User className="w-8 h-8 mx-auto text-stone-300 mb-1" />
                      <span className="text-[9px] text-red-600 font-bold">ছবি নেই</span>
                    </div>
                  )}
                </div>
                <div className="mt-1.5 bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                  <span>বৈধ পরীক্ষার্থী</span>
                </div>
                <span className="font-mono font-bold text-xs text-stone-800 mt-1">
                  আইডি: {student.studentId}
                </span>
              </div>

              {/* Student All Fields Table */}
              <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                <div className="col-span-2 border-b border-stone-200 pb-1">
                  <span className="text-stone-500 block text-[10px]">পরীক্ষার্থীর পূর্ণ নাম:</span>
                  <span className="font-bold text-emerald-950 text-sm">{student.fullName}</span>
                </div>

                <div className="border-b border-stone-200 pb-1">
                  <span className="text-stone-500 block text-[10px]">শ্রেণি / বিভাগ:</span>
                  <span className="font-semibold text-stone-800">{student.classOrDepartment}</span>
                </div>

                <div className="border-b border-stone-200 pb-1">
                  <span className="text-stone-500 block text-[10px]">রোল / আইডি নম্বর:</span>
                  <span className="font-mono font-bold text-emerald-900">{student.studentId}</span>
                </div>

                <div className="border-b border-stone-200 pb-1">
                  <span className="text-stone-500 block text-[10px]">পিতার নাম:</span>
                  <span className="font-medium text-stone-800">{student.fatherName || 'তথ্য নেই'}</span>
                </div>

                <div className="border-b border-stone-200 pb-1">
                  <span className="text-stone-500 block text-[10px]">মাতার নাম:</span>
                  <span className="font-medium text-stone-800">{student.motherName || 'তথ্য নেই'}</span>
                </div>

                <div className="border-b border-stone-200 pb-1">
                  <span className="text-stone-500 block text-[10px]">অভিভাবকের মোবাইল নং:</span>
                  <span className="font-mono font-semibold text-stone-800">{student.guardianPhone}</span>
                </div>

                <div className="border-b border-stone-200 pb-1">
                  <span className="text-stone-500 block text-[10px]">রক্তের গ্রুপ:</span>
                  <span className="font-bold text-red-700">{student.bloodGroup || 'তথ্য নেই'}</span>
                </div>

                <div className="col-span-2">
                  <span className="text-stone-500 block text-[10px]">বর্তমান ও স্থায়ী ঠিকানা:</span>
                  <span className="font-medium text-stone-800 text-[11px]">{student.fullAddress || 'তথ্য নেই'}</span>
                </div>
              </div>
            </div>

            {/* Exam Subject Table */}
            <div className="space-y-1.5 my-3">
              <h5 className="font-bold text-xs text-emerald-950 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                <span>পরীক্ষার বিষয়সূচী ও মূল্যায়ন ছক:</span>
              </h5>
              <div className="border border-stone-300 rounded-xl overflow-hidden">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-emerald-900 text-white text-[10px]">
                    <tr>
                      <th className="p-2 text-center w-12">নং</th>
                      <th className="p-2">পরীক্ষার বিষয়</th>
                      <th className="p-2 text-center w-20">পূর্ণমান</th>
                      <th className="p-2 text-center w-24">প্রাপ্ত নম্বর</th>
                      <th className="p-2 text-center w-28">নিরীক্ষকের স্বাক্ষর</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-stone-700">
                    {[
                      { no: '১', name: 'হিফজুল কুরআন / সহীহ নাজেরা ও তারতিল', marks: '১০০' },
                      { no: '২', name: 'তাজবীদুল কুরআন, মাখরাজ ও সিফাত', marks: '৫০' },
                      { no: '৩', name: 'দ্বীনিয়াত, মাসনুন দোয়া ও ফিকহুল ইবাদাত', marks: '৫০' },
                      { no: '৪', name: 'হাদিস শরীফ ও ইসলামী আদব-আখলাক', marks: '৫০' },
                      { no: '৫', name: 'হুসনুত তিলাওয়াত ও ক্বিরাত পরীক্ষণ', marks: '৫০' }
                    ].map((subj) => (
                      <tr key={subj.no} className="hover:bg-stone-50">
                        <td className="p-1.5 text-center font-mono font-bold">{subj.no}</td>
                        <td className="p-1.5 font-medium text-stone-900">{subj.name}</td>
                        <td className="p-1.5 text-center font-mono">{subj.marks}</td>
                        <td className="p-1.5 text-center border-x border-stone-200"></td>
                        <td className="p-1.5 text-center"></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Examination Guidelines */}
            <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200 text-[10px] text-stone-600 space-y-0.5">
              <p className="font-bold text-emerald-950 text-[10.5px]">পরীক্ষার্থীদের জন্য বিশেষ নির্দেশনাবলী:</p>
              <p>১. পরীক্ষার হলে নির্ধারিত সময়ের অন্তত ১৫ মিনিট পূর্বে উপস্থিত থাকা বাধ্যতামূলক।</p>
              <p>২. এই প্রবেশপত্র ব্যতীত কোনো পরীক্ষার্থীকে পরীক্ষা কক্ষে প্রবেশ করতে দেওয়া হবে না।</p>
              <p>৩. পরীক্ষার হলে যেকোনো প্রকার অসদুপায় অবলম্বন করলে পরীক্ষা বাতিল বলে গণ্য হবে।</p>
            </div>

            {/* Bottom Authority & Signatures Section */}
            <div className="pt-6 mt-4 border-t-2 border-stone-200 flex items-end justify-between text-xs">
              <div className="text-center">
                <div className="h-6 border-b border-stone-400 w-36 mx-auto mb-1"></div>
                <p className="font-bold text-stone-800 text-[11px]">পরীক্ষা নিয়ন্ত্রক</p>
                <p className="text-[9.5px] text-stone-500">মাদ্রাসা পরীক্ষা কমিটি</p>
              </div>

              <div className="text-center text-[10px] text-stone-500 max-w-[180px]">
                <p className="font-bold text-emerald-950 text-[11px]">মাদ্রাসা অফিসিয়াল অনুমোদন</p>
                <p className="text-[9px] text-stone-600">যোগাযোগ: {authorityPhone}</p>
              </div>

              <div className="text-center">
                <div className="h-6 flex items-end justify-center mb-1">
                  <span className="font-serif italic text-xs text-emerald-900 underline">
                    {authorityName}
                  </span>
                </div>
                <div className="border-b border-stone-400 w-44 mx-auto mb-1"></div>
                <p className="font-bold text-emerald-950 text-[11px]">{authorityDesignation}</p>
                <p className="text-[9.5px] text-stone-500">স্বাক্ষর ও অফিশিয়াল সিল</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Printing Guidance Footer */}
      <div className="mt-5 p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-center text-xs text-stone-600 no-print space-y-1.5">
        <p className="font-bold text-emerald-950 flex items-center justify-center gap-1.5">
          <span>💡 প্রিন্ট ও PDF সহায়িকা:</span>
        </p>
        <p className="text-[11.5px] text-stone-700 max-w-2xl mx-auto leading-relaxed">
          • <strong className="text-emerald-950">কার্ড প্রিন্ট করুন (Print):</strong> ব্রাউজারের প্রিন্ট ডায়ালগ ওপেন করবে। নিখুঁত রঙের জন্য প্রিন্ট সেটিংসে <strong className="text-emerald-900">More settings &gt; Background graphics</strong> অপশনটি চালু রাখুন।<br />
          • <strong className="text-emerald-950">PDF ডাউনলোড (Save PDF):</strong> কোনো প্রকার প্রিভিউ বা প্রিন্টার ঝামেলা ছাড়াই সরাসরি আপনার ডিভাইসে ক্লিয়ার, ভেক্টর-কোয়ালিটি PDF ফাইল হিসেবে সংরক্ষণ করতে পারবেন।
        </p>
      </div>
    </div>
  );
};
