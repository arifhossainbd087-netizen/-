import React from 'react';
import { MadrasaLogo } from '../components/MadrasaLogo';
import {
  SiteSettings,
  Notice,
  HifzGraduate,
  PublicStudent,
  GalleryImage
} from '../types';
import {
  BookOpen,
  Users,
  Award,
  Bell,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Sparkles,
  MapPin,
  Phone,
  ChevronRight,
  ShieldCheck,
  Scroll
} from 'lucide-react';

interface HomePageProps {
  settings: SiteSettings;
  notices: Notice[];
  graduates: HifzGraduate[];
  publicStudents: PublicStudent[];
  galleryImages: GalleryImage[];
  onSelectTab: (tab: string) => void;
  onOpenNotice: (notice: Notice) => void;
  onOpenGraduate: (graduate: HifzGraduate) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  settings,
  notices,
  graduates,
  publicStudents,
  galleryImages,
  onSelectTab,
  onOpenNotice,
  onOpenGraduate
}) => {
  const publishedNotices = notices.filter(n => n.isPublished).slice(0, 3);
  const featuredGrads = graduates.filter(g => g.isVerified).slice(0, 4);
  const previewGallery = galleryImages.slice(0, 6);

  const bannerImage = settings.heroBannerUrl || '/src/assets/images/islamic_hero_banner_1792763684360.jpg';
  const madrasaTitle = settings.heroTitle || settings.madrasaName || 'ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা';
  const madrasaLocation = settings.heroLocation || settings.location || 'ডিমলা, নীলফামারী';
  const madrasaSlogan = settings.heroSubtitle || settings.slogan || 'পবিত্র কুরআনের আলোয় গড়ি সুন্দর জীবন';

  // 3 Educational Departments (Noorani Khana, Nazra Khana, Hifz Khana)
  const depts = settings.departments || [];
  const displayDepartments = [
    {
      id: depts[0]?.id || 'noorani',
      name: depts[0]?.name || 'নূরানী খানা',
      nameArabic: depts[0]?.nameArabic || 'قسم النوراني',
      description: depts[0]?.description || 'শিশুদের কুরআন শিক্ষার প্রাথমিক ধাপ।',
      duration: depts[0]?.duration || '১-২ বছর',
      stageBadge: 'প্রাথমিক ধাপ',
      icon: BookOpen
    },
    {
      id: depts[1]?.id || 'nazra',
      name: depts[1]?.name || 'নাজরা খানা',
      nameArabic: depts[1]?.nameArabic || 'قسم الناظرة',
      description: depts[1]?.description || 'সহিহ শুদ্ধ উচ্চারণ ও তাজবিদের নিয়মে কুরআন তিলাওয়াত শিক্ষা।',
      duration: depts[1]?.duration || '১ বছর',
      stageBadge: 'তাজবীদ ও তিলাওয়াত',
      icon: Scroll
    },
    {
      id: depts[2]?.id || 'hifz',
      name: depts[2]?.name || 'হিফজ খানা',
      nameArabic: depts[2]?.nameArabic || 'قسم تحفيظ القرآن الكريم',
      description: depts[2]?.description || 'পবিত্র কুরআন মুখস্থ করার বিশেষ বিভাগ।',
      duration: depts[2]?.duration || '২-৩ বছর',
      stageBadge: 'হিফজুল কুরআন',
      icon: Award
    }
  ];

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* ================= HERO SECTION (LARGE ISLAMIC BANNER) ================= */}
      <section className="relative min-h-[580px] sm:min-h-[640px] md:min-h-[700px] flex flex-col justify-between text-white overflow-hidden border-b-4 border-amber-400 shadow-2xl">
        {/* Visual Banner Image */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src={bannerImage}
            alt={madrasaTitle}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transform scale-105 transition-transform duration-1000 ease-out"
          />
          {/* Elegant Multilayer Islamic Dark Green Gradient & Vignette Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#022c22] via-[#044e3b]/85 to-black/50" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(3,52,38,0.7)_70%,rgba(2,44,34,0.95)_100%)]" />
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
        </div>

        {/* Top Islamic Accent Line */}
        <div className="relative z-10 w-full h-1.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-80" />

        {/* Hero Content Container */}
        <div className="max-w-6xl mx-auto text-center relative z-10 px-4 pt-10 sm:pt-16 pb-12 space-y-6 sm:space-y-7 my-auto">
          {/* Bismillah Calligraphy Ribbon */}
          <div className="inline-flex items-center gap-2 py-1.5 px-6 bg-emerald-950/80 backdrop-blur-md rounded-full border border-amber-400/50 text-amber-300 font-arabic text-lg sm:text-2xl shadow-xl">
            <span>بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ</span>
          </div>

          {/* Madrasa Official Logo */}
          <div className="flex justify-center mb-1">
            <div className="p-2 rounded-full bg-emerald-950/60 backdrop-blur-sm border border-amber-400/40 shadow-2xl">
              <MadrasaLogo size="xl" lightText />
            </div>
          </div>

          {/* Madrasa Title & Location */}
          <div className="space-y-3 max-w-4xl mx-auto">
            <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight sm:leading-snug drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)]">
              {madrasaTitle}
            </h1>
            {settings.madrasaNameArabic && (
              <p className="font-arabic text-base sm:text-xl md:text-2xl text-amber-300 font-semibold drop-shadow">
                {settings.madrasaNameArabic}
              </p>
            )}
            <div className="inline-flex items-center gap-2 py-1 px-4 rounded-full bg-emerald-900/70 border border-emerald-500/40 text-emerald-100 text-xs sm:text-sm font-medium backdrop-blur-sm shadow-md">
              <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>{madrasaLocation}</span>
            </div>
          </div>

          {/* Slogan Banner with Subtle Gold Trim */}
          <div className="max-w-2xl mx-auto py-3 px-6 sm:px-8 rounded-2xl bg-gradient-to-r from-emerald-950/90 via-emerald-900/90 to-emerald-950/90 border border-amber-400/60 shadow-2xl backdrop-blur-md">
            <p className="text-amber-300 font-bold text-base sm:text-xl md:text-2xl tracking-wide drop-shadow-sm">
              “{madrasaSlogan}”
            </p>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-2">
            <button
              onClick={() => onSelectTab('admission')}
              className="bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-700 text-emerald-950 font-extrabold px-6 sm:px-8 py-3.5 rounded-xl shadow-2xl transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-2.5 text-sm sm:text-base border border-amber-200"
            >
              <BookOpen className="w-5 h-5 text-emerald-950" />
              <span>ভর্তি তথ্য ও আবেদন</span>
            </button>

            <button
              onClick={() => onSelectTab('directory')}
              className="bg-emerald-950/80 hover:bg-emerald-900 text-white font-semibold px-6 py-3.5 rounded-xl shadow-lg border border-emerald-400/50 backdrop-blur-sm transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-2 text-sm sm:text-base"
            >
              <Users className="w-5 h-5 text-amber-300" />
              <span>শিক্ষার্থী খুঁজুন</span>
            </button>

            <button
              onClick={() => onSelectTab('graduates')}
              className="bg-emerald-900/80 hover:bg-emerald-800 text-amber-300 font-semibold px-6 py-3.5 rounded-xl shadow-lg border border-amber-400/40 backdrop-blur-sm transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-2 text-sm sm:text-base"
            >
              <Award className="w-5 h-5 text-amber-400" />
              <span>হাফেজদের গ্যালারি</span>
            </button>
          </div>
        </div>

        {/* Floating Quick Stat Bar */}
        <div className="relative z-10 max-w-5xl mx-auto w-full px-4 mb-6">
          <div className="bg-stone-50/95 backdrop-blur-md rounded-2xl p-4 sm:p-6 shadow-2xl border border-amber-300/80 text-stone-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="p-2 border-r border-stone-200 last:border-0">
              <span className="block text-2xl sm:text-3xl font-extrabold text-emerald-900">
                {settings.establishedYear || '২০০৮'}
              </span>
              <span className="text-xs sm:text-sm text-stone-600 font-medium">প্রতিষ্ঠা সাল</span>
            </div>
            <div className="p-2 border-r border-stone-200 last:border-0">
              <span className="block text-2xl sm:text-3xl font-extrabold text-emerald-900">
                {publicStudents.length > 0 ? `${publicStudents.length}+` : '১০০+'}
              </span>
              <span className="text-xs sm:text-sm text-stone-600 font-medium">বর্তমান শিক্ষার্থী</span>
            </div>
            <div className="p-2 border-r border-stone-200 last:border-0">
              <span className="block text-2xl sm:text-3xl font-extrabold text-amber-600">
                {graduates.length > 0 ? `${graduates.length}+` : '৫০+'}
              </span>
              <span className="text-xs sm:text-sm text-stone-600 font-medium">হাফেজে কুরআন</span>
            </div>
            <div className="p-2">
              <span className="block text-2xl sm:text-3xl font-extrabold text-emerald-900">
                {settings.departments?.length ? `${settings.departments.length}টি` : '৪টি'}
              </span>
              <span className="text-xs sm:text-sm text-stone-600 font-medium">শিক্ষা বিভাগ</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 2. EDUCATIONAL DEPARTMENTS SECTION (শিক্ষা কার্যক্রম ও বিভাগসমূহ) ================= */}
      <section className="max-w-6xl mx-auto px-4">
        {/* Section Header */}
        <div className="text-center space-y-3 mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 py-1 px-4 rounded-full bg-emerald-100/90 border border-emerald-300/80 text-emerald-900 text-xs sm:text-sm font-bold shadow-xs">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>দ্বীনি শিক্ষা পাঠ্যক্রম</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-emerald-950 tracking-tight">
            মাদ্রাসার শিক্ষা কার্যক্রম ও বিভাগসমূহ
          </h2>

          <p className="text-xs sm:text-sm md:text-base text-stone-600 max-w-2xl mx-auto leading-relaxed">
            পবিত্র কুরআনের বিশুদ্ধ তিলাওয়াত, সহিহ তাজবীদ এবং আন্তর্জাতিক মানের হিফজুল কুরআন গঠনে আমাদের ৩টি প্রধান শিক্ষা বিভাগ
          </p>

          <div className="w-20 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent mx-auto rounded-full mt-2" />
        </div>

        {/* 3 Clean, Elegant Department Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {displayDepartments.map((dept, index) => {
            const IconComponent = dept.icon;
            return (
              <div
                key={dept.id || index}
                className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-emerald-900/10 hover:border-amber-400 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Subtle Islamic corner background accent */}
                <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl from-amber-100/50 via-emerald-50/30 to-transparent rounded-bl-full pointer-events-none" />

                <div className="space-y-4 relative z-10">
                  {/* Top Header inside Card: Icon + Stage Tag */}
                  <div className="flex items-center justify-between">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#044e3b] to-[#022c22] text-amber-300 flex items-center justify-center shadow-md border border-amber-400/40 group-hover:scale-105 group-hover:rotate-1 transition-all duration-300">
                      <IconComponent className="w-7 h-7 text-amber-300" />
                    </div>
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 shadow-xs">
                      {dept.stageBadge}
                    </span>
                  </div>

                  {/* Title & Arabic subtitle */}
                  <div className="space-y-1">
                    {dept.nameArabic && (
                      <span className="font-arabic text-xs text-amber-700 font-semibold block">
                        {dept.nameArabic}
                      </span>
                    )}
                    <h3 className="text-xl sm:text-2xl font-black text-emerald-950 group-hover:text-emerald-800 transition">
                      {dept.name}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                    {dept.description}
                  </p>
                </div>

                {/* Bottom Action Footer */}
                <div className="pt-6 mt-6 border-t border-stone-100 flex items-center justify-between relative z-10">
                  <button
                    onClick={() => onSelectTab('admission')}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-800 group-hover:text-emerald-950 transition cursor-pointer"
                  >
                    <span>ভর্তি আবেদন ও তথ্য</span>
                    <ArrowRight className="w-4 h-4 text-amber-600 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <span className="text-[11px] text-stone-400 font-medium">
                    {dept.duration}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= LATEST NOTICES BANNER ================= */}
      {publishedNotices.length > 0 && (
        <section className="max-w-6xl mx-auto px-4">
          <div className="bg-amber-50/80 border-2 border-amber-300/80 rounded-2xl p-4 sm:p-6 shadow-md">
            <div className="flex items-center justify-between gap-3 mb-4 border-b border-amber-200/80 pb-3">
              <div className="flex items-center gap-2 text-emerald-950 font-bold text-base sm:text-lg">
                <Bell className="w-5 h-5 text-amber-600 animate-bounce" />
                <span>সর্বশেষ বিজ্ঞপ্তি ও নোটিশ</span>
              </div>
              <button
                onClick={() => onSelectTab('notices')}
                className="text-xs sm:text-sm font-semibold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 cursor-pointer"
              >
                <span>সকল নোটিশ দেখুন</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {publishedNotices.map((notice) => (
                <div
                  key={notice.id}
                  onClick={() => onOpenNotice(notice)}
                  className="bg-white rounded-xl p-4 border border-amber-200/60 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] text-stone-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-stone-400" />
                        {notice.publishDate}
                      </span>
                      {notice.isImportant && (
                        <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          জরুরি
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-stone-800 group-hover:text-emerald-800 transition line-clamp-2">
                      {notice.title}
                    </h4>
                    <p className="text-xs text-stone-600 mt-1 line-clamp-2">
                      {notice.content}
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-stone-100 flex items-center text-xs text-emerald-700 font-medium">
                    <span>বিস্তারিত পড়ুন</span>
                    <ChevronRight className="w-3.5 h-3.5 ml-1" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= INTRODUCTION & MESSAGE ================= */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>মাদ্রাসা পরিচিতি</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-emerald-950 leading-tight">
              সহীহ কুরআন ও সুন্নাহর আলোয় <br className="hidden sm:inline" />
              <span className="text-amber-600">আলোকিত প্রজন্মের অগ্রদূত</span>
            </h2>
            <p className="text-stone-700 text-sm sm:text-base leading-relaxed text-justify">
              {settings.history}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3 flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-emerald-950">অভিজ্ঞ হাফেজ উস্তাদ</h4>
                  <p className="text-[11px] text-stone-600">দক্ষ ও নিবেদিতপ্রাণ শিক্ষক মণ্ডলী</p>
                </div>
              </div>
              <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3 flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-emerald-950">তাজবীদ ভিত্তিক তারতীল</h4>
                  <p className="text-[11px] text-stone-600">আন্তর্জাতিক মানের বিশুদ্ধ তিলাওয়াত</p>
                </div>
              </div>
            </div>
            <div className="pt-2">
              <button
                onClick={() => onSelectTab('about')}
                className="text-emerald-800 hover:text-emerald-950 font-bold text-sm inline-flex items-center gap-1 cursor-pointer"
              >
                <span>মাদ্রাসার বিস্তারিত ইতিহাস ও লক্ষ্য পড়ুন</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Principal / Muhtamim Message Card */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#064e3b] to-[#043327] rounded-3xl p-6 sm:p-8 text-white shadow-xl border-2 border-amber-400 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-amber-400/10 rounded-full blur-xl"></div>
            <div className="relative space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-amber-400/20 border border-amber-400 flex items-center justify-center text-amber-300 font-bold">
                  বাণী
                </div>
                <div>
                  <h3 className="font-bold text-base text-amber-300">মুহতামিমের বাণী</h3>
                  <p className="text-xs text-emerald-200">{settings.principalName}</p>
                </div>
              </div>
              <blockquote className="text-xs sm:text-sm text-emerald-50 leading-relaxed italic border-l-2 border-amber-400 pl-3">
                “{settings.principalMessage}”
              </blockquote>
              <div className="pt-2 border-t border-emerald-700/60 flex items-center justify-between text-xs text-emerald-200">
                <span>ছোটখাতা চৌপথি, ডিমলা</span>
                <span className="font-arabic text-amber-300 text-sm">جزاكم الله خيرا</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= EDUCATION PROGRAMS ================= */}
      <section className="bg-stone-100/70 py-16 px-4 border-y border-stone-200">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <div className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
              শিক্ষা বিভাগসমূহ
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-emerald-950">
              মাদ্রাসার শিক্ষা কার্যক্রম ও পাঠ্যধারা
            </h2>
            <p className="text-xs sm:text-sm text-stone-600">
              আধুনিক বৈজ্ঞানিক পদ্ধতি ও সুন্নাভী অনুশাসনে পাঠদান
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {settings.departments.map((dept) => (
              <div
                key={dept.id}
                className="bg-white rounded-2xl p-6 shadow-md border border-stone-200/80 hover:border-amber-400 transition hover:shadow-xl flex flex-col justify-between"
              >
                <div>
                  {dept.nameArabic && (
                    <span className="font-arabic text-xs text-amber-700 font-semibold block mb-1">
                      {dept.nameArabic}
                    </span>
                  )}
                  <h3 className="font-bold text-base text-emerald-950 mb-2">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-stone-600 mb-4 leading-relaxed">
                    {dept.description}
                  </p>
                  {dept.features && dept.features.length > 0 && (
                    <ul className="space-y-1.5 mb-4 text-[11px] text-stone-700">
                      {dept.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="text-stone-500 font-medium">মেয়াদ: {dept.duration || '১-৩ বছর'}</span>
                  <button
                    onClick={() => onSelectTab('admission')}
                    className="text-emerald-700 font-bold hover:text-emerald-900 cursor-pointer flex items-center gap-0.5"
                  >
                    ভর্তি <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURED HIFZ GRADUATES ================= */}
      {featuredGrads.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-4">
            <div>
              <div className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold mb-1">
                গৌরবের স্মারক
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-emerald-950">
                আমাদের গর্ব — হাফেজে কুরআন
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                অত্র মাদ্রাসা থেকে সফলভাবে সম্পূর্ণ ৩০ পারা হিফজ সম্পন্নকারী হাফেজগণ
              </p>
            </div>
            <button
              onClick={() => onSelectTab('graduates')}
              className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow"
            >
              <span>সকল হাফেজদের তালিকা</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredGrads.map((grad) => (
              <div
                key={grad.id}
                onClick={() => onOpenGraduate(grad)}
                className="bg-white rounded-3xl overflow-hidden shadow-md border-2 border-amber-200/80 hover:border-amber-500 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  {/* Photo Frame Container - generous height and uncropped portrait framing */}
                  <div className="h-72 sm:h-80 w-full bg-stone-100 overflow-hidden relative flex items-center justify-center border-b-2 border-amber-200/60">
                    {grad.photoUrl ? (
                      <>
                        {/* Subtle ambient blurred background fill so non-standard aspect ratios look cohesive */}
                        <div
                          className="absolute inset-0 bg-cover bg-center blur-md opacity-25 scale-110 pointer-events-none"
                          style={{ backgroundImage: `url(${grad.photoUrl})` }}
                        />
                        <img
                          src={grad.photoUrl}
                          alt={grad.fullName}
                          className="relative z-10 w-full h-full object-contain object-top group-hover:scale-105 transition-transform duration-300 drop-shadow-sm p-2"
                        />
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#064e3b] to-[#022e22] text-white p-4">
                        <Award className="w-14 h-14 text-amber-400 mb-2 drop-shadow" />
                        <span className="font-arabic text-sm text-amber-200 font-bold">حَافِظُ الْقُرْآن</span>
                      </div>
                    )}
                    <div className="absolute top-3 right-3 z-20 bg-gradient-to-r from-amber-400 to-amber-500 text-emerald-950 font-black text-xs px-2.5 py-0.5 rounded-full shadow border border-amber-300">
                      {grad.completionYear} সাল
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 space-y-1.5">
                    <div className="flex items-center gap-1 text-[11px] text-emerald-800 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                      <span>যাচাইকৃত হাফেজে কুরআন</span>
                    </div>
                    <h4 className="font-black text-base text-emerald-950 group-hover:text-amber-800 transition line-clamp-1 leading-snug">
                      {grad.fullName}
                    </h4>
                    {grad.biography && (
                      <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                        {grad.biography}
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <div className="pt-2.5 border-t border-amber-100 flex items-center justify-between text-xs text-emerald-900 font-bold">
                    <span className="group-hover:text-amber-800 transition">প্রোফাইল ও সনদপত্র</span>
                    <ArrowRight className="w-4 h-4 text-amber-600 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================= PHOTO GALLERY PREVIEW ================= */}
      {previewGallery.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-emerald-950">
                মাদ্রাসার স্থিরচিত্র ও কার্যক্রম
              </h2>
              <p className="text-xs text-stone-600">শিক্ষা, তেলাওয়াত ও বিভিন্ন আয়োজনের মুহূর্ত</p>
            </div>
            <button
              onClick={() => onSelectTab('gallery')}
              className="text-xs sm:text-sm font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 cursor-pointer"
            >
              <span>সম্পূর্ণ গ্যালারি</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {previewGallery.map((img) => (
              <div
                key={img.id}
                onClick={() => onSelectTab('gallery')}
                className="group relative h-40 sm:h-52 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition cursor-pointer"
              >
                <img
                  src={img.imageUrl}
                  alt={img.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition p-3 flex flex-col justify-end">
                  <p className="text-white text-xs sm:text-sm font-semibold line-clamp-1">
                    {img.title}
                  </p>
                  {img.caption && (
                    <p className="text-stone-300 text-[10px] sm:text-xs line-clamp-1">
                      {img.caption}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================= ADMISSION CALL TO ACTION ================= */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="bg-gradient-to-r from-[#044e3b] to-[#065f46] rounded-3xl p-6 sm:p-10 text-white shadow-2xl border-2 border-amber-400 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-amber-300 font-bold text-xs uppercase tracking-wider">
              ভর্তি চলছে • সীমিত আসন
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-white">
              আপনার সন্তানকে কুরআনের আলোয় গড়ে তুলুন
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              আজই অনলাইনে আবেদন করুন অথবা মাদ্রাসার কার্যালয়ে সরাসরি যোগাযোগ করে আপনার সন্তানের ভর্তি নিশ্চিত করুন।
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
            <button
              onClick={() => onSelectTab('admission')}
              className="bg-amber-500 hover:bg-amber-600 text-emerald-950 font-bold px-6 py-3 rounded-xl shadow transition cursor-pointer text-sm"
            >
              অনলাইন আবেদন ফরম
            </button>
            <a
              href={`tel:${settings.phone}`}
              className="bg-emerald-900/80 hover:bg-emerald-800 text-white font-semibold px-5 py-3 rounded-xl border border-emerald-400/40 transition text-sm flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4 text-amber-300" />
              <span>কল করুন: {settings.phone}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
