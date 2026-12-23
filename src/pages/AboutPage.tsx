import { SiteSettings, AssistantMuhtamim } from '../types';
import { MadrasaLogo } from '../components/MadrasaLogo';
import { StoredImage } from '../components/StoredImage';
import {
  BookOpen,
  Compass,
  Target,
  MapPin,
  CheckCircle,
  GraduationCap,
  Users,
  Quote,
  Sparkles,
  Award,
  Phone,
  UserCheck
} from 'lucide-react';

interface AboutPageProps {
  settings: SiteSettings;
  assistantMuhtamims?: AssistantMuhtamim[];
  onSelectTab: (tab: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ settings, assistantMuhtamims = [], onSelectTab }) => {
  // Filter published assistant muhtamims and sort by orderIndex
  const publishedAssistants = (assistantMuhtamims || [])
    .filter(a => a.isPublished !== false)
    .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

  // Filter published committee members and sort by orderIndex
  const publishedCommittee = (settings.committeeMembers || [])
    .filter(m => m.isPublished !== false)
    .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

  // Helper for designation badge styling
  const getDesignationBadgeClass = (designation: string) => {
    if (designation.includes('সভাপতি')) {
      return 'bg-amber-100 text-amber-900 border-amber-300 font-bold';
    }
    if (designation.includes('সম্পাদক')) {
      return 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold';
    }
    if (designation.includes('কোষাধ্যক্ষ')) {
      return 'bg-orange-100 text-orange-900 border-orange-300 font-bold';
    }
    return 'bg-stone-100 text-stone-800 border-stone-200 font-medium';
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-14">
      {/* Page Header */}
      <div className="text-center space-y-3 border-b border-stone-200 pb-8">
        <div className="flex justify-center mb-2">
          <MadrasaLogo size="lg" />
        </div>
        <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-900 rounded-full inline-block">
          পরিচিতি ও ইতিহাস
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-emerald-950">
          {settings.madrasaName}
        </h1>
        <p className="font-arabic text-lg sm:text-xl text-amber-700">
          {settings.madrasaNameArabic}
        </p>
        <p className="text-xs sm:text-sm text-stone-600 flex items-center justify-center gap-1">
          <MapPin className="w-4 h-4 text-emerald-700" />
          <span>{settings.location}</span>
        </p>
      </div>

      {/* History & Origin */}
      <section className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-stone-200/80 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
            মাদ্রাসার ইতিহাস ও পটভূমি
          </h2>
        </div>
        <p className="text-stone-700 text-sm sm:text-base leading-relaxed text-justify">
          {settings.history}
        </p>
        <div className="pt-2 text-xs text-stone-500 italic">
          * মাদ্রাসার যাবতীয় ঐতিহাসিক তথ্য ও বিবরণী প্রশাসনিক বোর্ড কর্তৃক অনুমোদিত।
        </div>
      </section>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-emerald-900 text-white rounded-3xl p-6 sm:p-8 shadow-md border-2 border-amber-400 space-y-3">
          <div className="flex items-center gap-2.5 text-amber-300 font-bold text-lg">
            <Target className="w-6 h-6 text-amber-400" />
            <h3>আমাদের মূল লক্ষ্য (Mission)</h3>
          </div>
          <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
            {settings.mission}
          </p>
        </div>

        <div className="bg-[#033426] text-white rounded-3xl p-6 sm:p-8 shadow-md border-2 border-emerald-500 space-y-3">
          <div className="flex items-center gap-2.5 text-amber-300 font-bold text-lg">
            <Compass className="w-6 h-6 text-amber-400" />
            <h3>ভবিষ্যত রূপকল্প (Vision)</h3>
          </div>
          <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
            {settings.vision}
          </p>
        </div>
      </div>

      {/* Teaching Philosophy & Objectives */}
      <section className="bg-stone-50 rounded-3xl p-6 sm:p-10 border border-stone-200 space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
            শিক্ষাদান পদ্ধতি ও দর্শন
          </h2>
          <p className="text-xs text-stone-600">আমাদের পাঠদানের বিশেষ বৈশিষ্ট্য ও স্বাতন্ত্র্য</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-emerald-950">তাজবীদ ও মাখরাজ কেন্দ্রিক পাঠ</h4>
              <p className="text-stone-600 text-xs mt-0.5">প্রতিটি হরফের বিশুদ্ধ উচ্চারণ ও আন্তর্জাতিক মানদণ্ডে তিলাওয়াত শিক্ষাদান।</p>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-emerald-950">ব্যক্তিগত পর্যবেক্ষণ ও স্নেহশীল পরিবেশ</h4>
              <p className="text-stone-600 text-xs mt-0.5">শারীরিক বা মানসিক চাপমুক্ত রেখে কোমল হৃদয়ে কুরআনের মুহাব্বত জাগ্রত করা।</p>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-emerald-950">সুন্নাহ ও আদব-আখলাক প্রশিক্ষণ</h4>
              <p className="text-stone-600 text-xs mt-0.5">দৈনন্দিন নামাজ, মাসনুন দোয়া, পরিচ্ছন্নতা ও বড়দের প্রতি শ্রদ্ধা শিক্ষাদান।</p>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-emerald-950">সহীহ নাজেরা ও আধুনিক হিফজ ধারা</h4>
              <p className="text-stone-600 text-xs mt-0.5">মুখস্থকরণের পূর্বে নির্ভুল দেখে পড়ার সক্ষমতা এবং দীর্ঘস্থায়ী ইয়াদ নিশ্চিতকরণ।</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 1. MUHTAMIM'S PROFILE SECTION ================= */}
      <section className="bg-white rounded-3xl shadow-xl border-2 border-emerald-700/30 overflow-hidden">
        {/* Card Header Banner */}
        <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-[#033426] text-white p-6 sm:p-8 relative">
          <div className="absolute top-0 right-0 w-48 h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-400/20 via-transparent to-transparent pointer-events-none" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                <Sparkles className="w-3.5 h-3.5" />
                <span>নেতৃত্ব ও দিকনির্দেশনা</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wide">
                মুহতামিম সাহেবের পরিচিতি
              </h2>
              <p className="text-xs sm:text-sm text-emerald-200">
                মাদ্রাসার সার্বিক তত্ত্বাবধান, শিক্ষা কার্যক্রম ও পরিচালনা কর্ণধার
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-2 bg-emerald-800/60 px-4 py-2 rounded-2xl border border-amber-400/30 text-amber-300 text-xs font-semibold">
              <Award className="w-4 h-4 text-amber-400" />
              <span>দারুস সুন্নাহ হাফিজিয়া মাদ্রাসা</span>
            </div>
          </div>
        </div>

        {/* Muhtamim Content */}
        <div className="p-6 sm:p-10 space-y-8 bg-gradient-to-b from-stone-50/50 to-white">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Muhtamim Photo & Quick Info */}
            <div className="md:col-span-4 flex flex-col items-center text-center space-y-4">
              <div className="relative group">
                <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-3xl overflow-hidden p-1.5 bg-gradient-to-br from-amber-400 via-emerald-700 to-emerald-950 shadow-xl">
                  {settings.principalPhotoUrl ? (
                    <StoredImage
                      src={settings.principalPhotoUrl}
                      alt={settings.principalName}
                      className="w-full h-full object-cover rounded-2xl bg-stone-100"
                    />
                  ) : (
                    <div className="w-full h-full rounded-2xl bg-gradient-to-br from-emerald-900 to-[#033426] flex flex-col items-center justify-center text-white p-4 text-center">
                      <div className="w-16 h-16 rounded-full bg-amber-400/20 border-2 border-amber-400/40 flex items-center justify-center mb-2">
                        <UserCheck className="w-9 h-9 text-amber-300" />
                      </div>
                      <span className="text-xs font-bold text-amber-300">মুহতামিম সাহেব</span>
                      <span className="text-[11px] text-emerald-200 font-arabic mt-1">المشرف العام</span>
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-emerald-900 text-amber-300 text-[11px] font-bold px-3 py-1 rounded-full border border-amber-400 shadow-md whitespace-nowrap">
                  {settings.principalDesignation || 'মুহতামিম ও শায়খুল হাদীস'}
                </div>
              </div>

              <div className="pt-3 space-y-1">
                <h3 className="text-lg sm:text-xl font-extrabold text-emerald-950">
                  {settings.principalName}
                </h3>
                <p className="text-xs font-medium text-amber-800">
                  {settings.principalDesignation || 'মুহতামিম'}
                </p>
              </div>

              {settings.phone && (
                <a
                  href={`tel:${settings.phone}`}
                  className="inline-flex items-center gap-1.5 text-xs text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-200 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{settings.phone}</span>
                </a>
              )}
            </div>

            {/* Details: Qualifications, Biography & Message */}
            <div className="md:col-span-8 space-y-6">
              {/* Educational Qualifications */}
              <div className="bg-white p-5 rounded-2xl border border-emerald-900/10 shadow-sm space-y-2">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                  <GraduationCap className="w-5 h-5 text-emerald-700" />
                  <h4>শিক্ষাগত যোগ্যতা ও দক্ষতা</h4>
                </div>
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed pl-7">
                  {settings.principalQualifications ||
                    'দাওরায়ে হাদীস (মাস্টার্স ইন ইসলামিক স্টাডিজ), উলূমুল কুরআন ও ক্বিরাত বিশেষজ্ঞ।'}
                </p>
              </div>

              {/* Biography */}
              <div className="bg-white p-5 rounded-2xl border border-emerald-900/10 shadow-sm space-y-2">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                  <BookOpen className="w-5 h-5 text-emerald-700" />
                  <h4>সংক্ষিপ্ত পরিচিতি ও কর্মজীবন</h4>
                </div>
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed text-justify pl-7">
                  {settings.principalBio ||
                    'তিনি দেশ-বিদেশের খ্যাতনামা ইসলামী বিদ্যাপীঠ থেকে কুরআন-সুন্নাহ ও উলূমুল হাদিসের ওপর সর্বোচ্চ ডিগ্রি অর্জন করেছেন। গত ১৫ বছরেরও অধিক সময় ধরে পবিত্র কুরআন হিফজ ও তাজবীদভিত্তিক বিশুদ্ধ শিক্ষার প্রসারে নিবেদিতপ্রাণ।'}
                </p>
              </div>

              {/* Message from Muhtamim */}
              <div className="bg-gradient-to-br from-amber-50 to-emerald-50 p-5 sm:p-6 rounded-2xl border-2 border-amber-300 relative shadow-sm">
                <Quote className="w-8 h-8 text-amber-400/40 absolute top-3 right-4 pointer-events-none" />
                <h4 className="font-bold text-sm text-emerald-950 mb-2 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span>মুহতামিম সাহেবের বাণী</span>
                </h4>
                <p className="text-xs sm:text-sm text-stone-800 leading-relaxed italic border-l-4 border-amber-500 pl-4">
                  “{settings.principalMessage}”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 1.5 ASSISTANT MUHTAMIMS SECTION ================= */}
      {publishedAssistants.length > 0 && (
        <section className="space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>সহযোগী নেতৃত্ব ও শিক্ষা সমন্বয়</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950">
              সহকারী মুহতামিমগণ
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 max-w-2xl mx-auto">
              মাদ্রাসার শিক্ষা কারিকুলাম, হিফজ বিভাগ ও সার্বিক প্রশাসনিক কার্যক্রমে নিবেদিত সম্মানিত সহকারী ও নায়েবে মুহতামিমবৃন্দ।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {publishedAssistants.map((asst) => (
              <div
                key={asst.id}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-emerald-900/10 shadow-sm hover:shadow-md hover:border-amber-400/80 transition-all duration-200 flex flex-col justify-between relative overflow-hidden"
              >
                {/* Top golden decorative stripe */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-800 via-amber-400 to-emerald-800" />

                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                    {/* Assistant Photo */}
                    <div className="relative shrink-0">
                      <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden p-1 bg-gradient-to-br from-amber-400 via-emerald-700 to-emerald-900 shadow-md">
                        {asst.photoUrl ? (
                          <StoredImage
                            src={asst.photoUrl}
                            alt={asst.name}
                            className="w-full h-full object-cover rounded-xl bg-stone-100"
                          />
                        ) : (
                          <div className="w-full h-full rounded-xl bg-gradient-to-br from-emerald-900 to-[#033426] flex flex-col items-center justify-center text-white p-2 text-center">
                            <UserCheck className="w-8 h-8 text-amber-300 mb-1" />
                            <span className="text-[10px] font-bold text-amber-300">সহকারী মুহতামিম</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Name, Designation & Phone */}
                    <div className="text-center sm:text-left space-y-2 flex-1">
                      <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                        {asst.designation}
                      </div>
                      <h3 className="text-lg sm:text-xl font-extrabold text-emerald-950">
                        {asst.name}
                      </h3>
                      {asst.phone && (
                        <a
                          href={`tel:${asst.phone}`}
                          className="inline-flex items-center gap-1.5 text-xs text-emerald-800 hover:text-emerald-950 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5 text-emerald-700" />
                          <span>{asst.phone}</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Qualifications */}
                  {asst.qualifications && (
                    <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200/80 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                        <GraduationCap className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>শিক্ষাগত যোগ্যতা:</span>
                      </div>
                      <p className="text-xs text-stone-700 leading-relaxed pl-5">
                        {asst.qualifications}
                      </p>
                    </div>
                  )}

                  {/* Bio & Responsibilities */}
                  {asst.bio && (
                    <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200/80 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                        <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>দায়িত্ব ও সংক্ষিপ্ত পরিচিতি:</span>
                      </div>
                      <p className="text-xs text-stone-700 leading-relaxed text-justify pl-5">
                        {asst.bio}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================= 2. MANAGING COMMITTEE SECTION ================= */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900">
            <Users className="w-3.5 h-3.5 text-emerald-700" />
            <span>পরিচালনা পরিষদ</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950">
            মসজিদ ও মাদ্রাসা পরিচালনা কমিটি
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 max-w-2xl mx-auto">
            আল্লাহর সন্তুষ্টি অর্জন ও পবিত্র কুরআনুল কারীমের শিক্ষার প্রসারে অত্র প্রতিষ্ঠানের সার্বিক ব্যবস্থাপনা ও উন্নয়নে নিবেদিত সম্মানিত পরিচালনা পরিষদ।
          </p>
        </div>

        {publishedCommittee.length === 0 ? (
          <div className="bg-white p-8 rounded-3xl border border-stone-200 text-center text-stone-500 text-sm">
            বর্তমানে কোনো পরিচালনা কমিটির তালিকা প্রকাশিত নেই।
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedCommittee.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-2xl p-6 border border-stone-200/90 shadow-sm hover:shadow-lg hover:border-amber-400 transition-all duration-200 flex flex-col items-center text-center group relative overflow-hidden"
              >
                {/* Top decorative bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-700 via-amber-400 to-emerald-700 opacity-80" />

                {/* Member Photo */}
                <div className="relative mb-4 mt-1">
                  <div className="w-24 h-24 rounded-full overflow-hidden p-1 bg-gradient-to-tr from-emerald-800 to-amber-400 shadow-md group-hover:scale-105 transition-transform">
                    {member.photoUrl ? (
                      <StoredImage
                        src={member.photoUrl}
                        alt={member.name}
                        className="w-full h-full object-cover rounded-full bg-stone-100"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-emerald-950 flex flex-col items-center justify-center text-white">
                        <Users className="w-8 h-8 text-amber-300" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Name */}
                <h3 className="font-extrabold text-base sm:text-lg text-emerald-950 group-hover:text-emerald-800 transition-colors">
                  {member.name}
                </h3>

                {/* Designation Badge */}
                <div className="mt-2">
                  <span
                    className={`inline-block text-xs px-3 py-1 rounded-full border ${getDesignationBadgeClass(
                      member.designation
                    )}`}
                  >
                    {member.designation}
                  </span>
                </div>

                {/* Short Description / Bio */}
                {member.bio && (
                  <p className="text-xs text-stone-600 mt-3 leading-relaxed text-center line-clamp-3">
                    {member.bio}
                  </p>
                )}

                {/* Phone Contact (if available) */}
                {member.phone && (
                  <div className="mt-4 pt-3 border-t border-stone-100 w-full flex justify-center">
                    <a
                      href={`tel:${member.phone}`}
                      className="inline-flex items-center gap-1.5 text-xs text-emerald-800 hover:text-emerald-950 bg-stone-50 hover:bg-emerald-50 px-3 py-1 rounded-lg border border-stone-200 transition-colors"
                    >
                      <Phone className="w-3 h-3 text-emerald-700" />
                      <span>{member.phone}</span>
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Call to action */}
      <div className="text-center pt-4">
        <button
          onClick={() => onSelectTab('admission')}
          className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-8 py-3.5 rounded-2xl shadow-lg hover:shadow-xl transition-all cursor-pointer text-sm"
        >
          ভর্তি আবেদন করতে এখানে ক্লিক করুন
        </button>
      </div>
    </div>
  );
};
