import React, { useState } from 'react';
import { SiteSettings } from '../types';
import { submitAdmissionInquiry } from '../services/db';
import {
  BookOpen,
  CheckCircle,
  FileText,
  AlertCircle,
  Send,
  Printer,
  Sparkles,
  Phone,
  Clock,
  HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface AdmissionPageProps {
  settings: SiteSettings;
}

export const AdmissionPage: React.FC<AdmissionPageProps> = ({ settings }) => {
  const [formData, setFormData] = useState({
    studentName: '',
    guardianName: '',
    motherName: '',
    phone: '',
    address: '',
    desiredDepartment: settings.departments[0]?.name || 'হিফজুল কুরআন বিভাগ',
    previousMadrasa: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [submittedInquiryId, setSubmittedInquiryId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation
    if (!formData.studentName.trim()) {
      setErrorMessage('অনুগ্রহ করে শিক্ষার্থীর নাম লিখুন।');
      return;
    }
    if (!formData.guardianName.trim()) {
      setErrorMessage('অভিভাবকের নাম আবশ্যক।');
      return;
    }
    if (!formData.phone.trim() || formData.phone.length < 10) {
      setErrorMessage('সঠিক মোবাইল নম্বর প্রদান করুন (কমপক্ষে ১০-১১ ডিজিট)।');
      return;
    }
    if (!formData.address.trim()) {
      setErrorMessage('সম্পূর্ণ ঠিকানা প্রদান করুন।');
      return;
    }

    try {
      setLoading(true);
      const inqId = await submitAdmissionInquiry({
        studentName: formData.studentName.trim(),
        guardianName: formData.guardianName.trim(),
        motherName: formData.motherName.trim() || undefined,
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        desiredDepartment: formData.desiredDepartment,
        previousMadrasa: formData.previousMadrasa.trim() || undefined,
        message: formData.message.trim() || undefined
      });

      setSubmittedInquiryId(inqId);
      // Celebrate submission
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
      // Reset form
      setFormData({
        studentName: '',
        guardianName: '',
        motherName: '',
        phone: '',
        address: '',
        desiredDepartment: settings.departments[0]?.name || 'হিফজুল কুরআন বিভাগ',
        previousMadrasa: '',
        message: ''
      });
    } catch (err: any) {
      console.error(err);
      setErrorMessage('আবেদন সংরক্ষণ করতে সমস্যা হয়েছে। অনুগ্রহ করে ইন্টারনেটের সংযোগ পরীক্ষা করে পুনরায় চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-12">
      {/* Page Header */}
      <div className="text-center space-y-3 border-b border-stone-200 pb-8">
        <span className="text-xs font-bold px-3 py-1 bg-amber-100 text-amber-900 rounded-full">
          নতুন শিক্ষাবর্ষে ভর্তি
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-emerald-950">
          ভর্তি তথ্য ও অনলাইন আবেদন
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 max-w-2xl mx-auto">
          {settings.madrasaName} -এ নূরানী, নাজেরা ও হিফজুল কুরআন বিভাগে ভর্তি চলছে। সীমিত আসন সংখ্যা।
        </p>
      </div>

      {/* Admission Guidelines & Procedure Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Step 1 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-lg">
            ১
          </div>
          <h3 className="font-bold text-base text-emerald-950">আবেদন ফরম জমা</h3>
          <p className="text-xs text-stone-600 leading-relaxed">
            অনলাইনে নিচের ফরম পূরণ করে প্রাথমিক আবেদন করতে পারবেন অথবা মাদ্রাসা অফিস থেকে সরাসরি ভর্তি ফরম সংগ্রহ করতে হবে।
          </p>
        </div>

        {/* Step 2 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-lg">
            ২
          </div>
          <h3 className="font-bold text-base text-emerald-950">মৌখিক ও মেধা যাচাই</h3>
          <p className="text-xs text-stone-600 leading-relaxed">
            আবেদনকারী শিক্ষার্থীর সাধারণ মেধা, হরফ চেনার সক্ষমতা ও বিশুদ্ধ তিলাওয়াত যাচাই করে উপযুক্ত বিভাগে শ্রেণি নির্ধারণ করা হয়।
          </p>
        </div>

        {/* Step 3 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-lg">
            ৩
          </div>
          <h3 className="font-bold text-base text-emerald-950">অভিভাবক সাক্ষাৎকার ও ভর্তি</h3>
          <p className="text-xs text-stone-600 leading-relaxed">
            কর্তৃপক্ষের সাথে অভিভাবকের আলোচনা ও নিয়মাবলী সম্মতির পর প্রয়োজনীয় ফি পরিশোধ করে ভর্তি চূড়ান্ত করা হয়।
          </p>
        </div>
      </div>

      {/* Required Documents Section */}
      <div className="bg-emerald-50/70 rounded-3xl p-6 sm:p-8 border border-emerald-200 space-y-4">
        <div className="flex items-center gap-2.5 text-emerald-950 font-bold text-base sm:text-lg">
          <FileText className="w-5 h-5 text-emerald-700" />
          <span>ভর্তির সময় প্রয়োজনীয় কাগজপত্র</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-stone-700">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>শিক্ষার্থীর ডিজিটাল অনলাইন জন্মনিবন্ধন সনদের ফটোকপি</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>পিতা ও মাতার জাতীয় পরিচয়পত্রের (NID) ফটোকপি</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>শিক্ষার্থীর ৪ কপি সদ্য তোলা রঙিন পাসপোর্ট সাইজ ছবি</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>পূর্ববর্তী কোনো প্রতিষ্ঠানে পড়ে থাকলে প্রশংসাপত্র বা ছাড়পত্র</span>
          </div>
        </div>
      </div>

      {/* Online Admission Inquiry Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border-2 border-emerald-600 space-y-6">
        <div className="space-y-1 text-center sm:text-left">
          <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">
            অনলাইন আবেদন
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
            প্রাথমিক ভর্তি অনুসন্ধান ও আবেদন ফরম
          </h2>
          <p className="text-xs text-stone-500">
            * ফরমটি পূরণ করার পর মাদ্রাসা কর্তৃপক্ষ যোগাযোগ করে ভর্তি প্রক্রিয়ার পরবর্তী ধাপ সম্পন্ন করবে।
          </p>
        </div>

        {submittedInquiryId ? (
          <div className="bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-6 sm:p-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-emerald-700 text-white rounded-full flex items-center justify-center mx-auto shadow-lg">
              <CheckCircle className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-xl text-emerald-950">
                আলহামদুলিল্লাহ! আপনার ভর্তি আবেদন সফলভাবে গৃহীত হয়েছে
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
                মাদ্রাসার প্রশাসনিক টিম শীঘ্রই আপনার প্রদত্ত নম্বরে যোগাযোগ করবে।
              </p>
            </div>
            <div className="inline-block bg-white border border-emerald-300 rounded-xl px-4 py-2 font-mono text-xs text-emerald-900 font-bold shadow-sm">
              আবেদন রেফারেন্স আইডি: {submittedInquiryId}
            </div>
            <div className="pt-2">
              <button
                onClick={() => setSubmittedInquiryId(null)}
                className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                আরেকটি নতুন আবেদন ফরম পূরণ করুন
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Student Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700">
                  শিক্ষার্থীর পূর্ণ নাম <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: মুহাম্মদ তাওহীদ ইসলাম"
                  value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                />
              </div>

              {/* Guardian Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700">
                  পিতা অথবা অভিভাবকের নাম <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="অভিভাবকের পূর্ণ নাম"
                  value={formData.guardianName}
                  onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                />
              </div>

              {/* Mother Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700">
                  মাতার নাম (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  placeholder="মাতার পূর্ণ নাম"
                  value={formData.motherName}
                  onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                />
              </div>

              {/* Contact Phone */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700">
                  যোগাযোগের সচল মোবাইল নম্বর <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="০১৭১১-XXXXXX"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                />
              </div>

              {/* Desired Department */}
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-stone-700">
                  আকাঙ্ক্ষিত শ্রেণি / বিভাগ <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.desiredDepartment}
                  onChange={(e) => setFormData({ ...formData, desiredDepartment: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm bg-white"
                >
                  {settings.departments.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Residential Address */}
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-stone-700">
                  বর্তমান ও স্থায়ী ঠিকানা <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="গ্রাম/মহল্লা, ডাকঘর, উপজেলা, জেলা"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                />
              </div>

              {/* Previous Institution */}
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-stone-700">
                  পূর্ববর্তী শিক্ষাপ্রতিষ্ঠান ও সমাপ্তকৃত পারা/শ্রেণি (যদি থাকে)
                </label>
                <input
                  type="text"
                  placeholder="পূর্বে কোনো মাদ্রাসা বা স্কুলে অধ্যয়ন করে থাকলে উল্লেখ করুন"
                  value={formData.previousMadrasa}
                  onChange={(e) => setFormData({ ...formData, previousMadrasa: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                />
              </div>

              {/* Message */}
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-stone-700">
                  অতিরিক্ত বার্তা বা কোনো বিশেষ বক্তব্য (ঐচ্ছিক)
                </label>
                <textarea
                  rows={2}
                  placeholder="আপনার কোনো জিজ্ঞাসা বা বক্তব্য থাকলে লিখুন"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-emerald-800 to-emerald-900 hover:from-emerald-900 hover:to-emerald-950 text-white font-bold py-3.5 rounded-xl shadow-lg transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2 text-sm sm:text-base disabled:opacity-50"
              >
                {loading ? (
                  <span>আবেদন জমা হচ্ছে...</span>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-amber-300" />
                    <span>ভর্তি আবেদন জমা দিন (Submit Inquiry)</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Direct Contact Helper */}
      <div className="bg-stone-50 rounded-2xl p-6 border border-stone-200 text-center space-y-2">
        <h4 className="font-bold text-sm text-emerald-950">সরাসরি ভর্তি সংক্রান্ত তথ্য জানতে:</h4>
        <p className="text-xs text-stone-600">মাদ্রাসার প্রশাসনিক কার্যালয়, ছোটখাতা চৌপথি, ডিমলা, নীলফামারী।</p>
        <p className="text-xs font-semibold text-emerald-800">
          হেল্পলাইন: <a href={`tel:${settings.phone}`} className="underline">{settings.phone}</a>
        </p>
      </div>
    </div>
  );
};
