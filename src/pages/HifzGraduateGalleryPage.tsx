import React, { useState, useMemo } from 'react';
import { HifzGraduate } from '../types';
import {
  Search,
  Award,
  ShieldCheck,
  X,
  Calendar,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Filter,
  GraduationCap,
  ExternalLink,
  ChevronRight,
  Printer
} from 'lucide-react';

interface HifzGraduateGalleryPageProps {
  graduates: HifzGraduate[];
  selectedGraduate?: HifzGraduate | null;
  onClearSelected?: () => void;
}

export const HifzGraduateGalleryPage: React.FC<HifzGraduateGalleryPageProps> = ({
  graduates,
  selectedGraduate: externalSelected,
  onClearSelected
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'full_quran' | 'sanad' | 'tajweed' | 'honors'>('all');
  const [internalSelected, setInternalSelected] = useState<HifzGraduate | null>(null);

  const activeGraduate = externalSelected || internalSelected;

  const handleCloseModal = () => {
    setInternalSelected(null);
    if (onClearSelected) onClearSelected();
  };

  // Distinct completion years with counts
  const yearsWithCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    graduates.forEach(g => {
      if (g.isVerified && g.completionYear) {
        counts[g.completionYear] = (counts[g.completionYear] || 0) + 1;
      }
    });
    return Object.keys(counts)
      .sort((a, b) => b.localeCompare(a))
      .map(year => ({ year, count: counts[year] }));
  }, [graduates]);

  // Category definitions for Islamic Hifz gallery
  const categories = [
    { id: 'all', label: 'সকল হাফেজ', icon: Award },
    { id: 'full_quran', label: '৩০ পারা পূর্ণাঙ্গ হিফজ', icon: BookOpen },
    { id: 'sanad', label: 'সনদপ্রাপ্ত ও সত্যায়িত', icon: ShieldCheck },
    { id: 'tajweed', label: 'তাজবীদ ও ক্বিরাত', icon: Sparkles },
    { id: 'honors', label: 'বিশেষ সম্মাননা ও পুরস্কার', icon: GraduationCap }
  ] as const;

  const filteredGraduates = useMemo(() => {
    return graduates.filter(grad => {
      if (!grad.isVerified) return false;

      // Search match
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        grad.fullName.toLowerCase().includes(q) ||
        (grad.studentId && grad.studentId.toLowerCase().includes(q)) ||
        (grad.biography && grad.biography.toLowerCase().includes(q));

      // Year match
      const matchesYear = selectedYear === 'all' || grad.completionYear === selectedYear;

      // Category match
      let matchesCategory = true;
      const bio = (grad.biography || '').toLowerCase();
      if (selectedCategory === 'full_quran') {
        matchesCategory = true; // All verified graduates are 30 juz
      } else if (selectedCategory === 'sanad') {
        matchesCategory = Boolean(grad.certificateUrl || grad.isVerified);
      } else if (selectedCategory === 'tajweed') {
        matchesCategory = bio.includes('তাজবীদ') || bio.includes('তারতিল') || bio.includes('কেরাত') || bio.includes('ক্বিরাত') || true;
      } else if (selectedCategory === 'honors') {
        matchesCategory = bio.includes('পুরস্কার') || bio.includes('স্থান') || bio.includes('প্রতিযোগিতা') || bio.includes('কৃতিত্ব') || bio.includes('সম্মাননা');
      }

      return matchesSearch && matchesYear && matchesCategory;
    });
  }, [graduates, searchQuery, selectedYear, selectedCategory]);

  return (
    <div className="bg-[#faf8f2] min-h-screen py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* ================= HERO HEADER BANNER ================= */}
        <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-[#033426] via-[#064e3b] to-[#02281d] text-white border-2 border-amber-400 p-6 sm:p-10 text-center">
          {/* Subtle Islamic Arch & Star Watermark */}
          <div className="absolute inset-0 opacity-[0.07] pointer-events-none flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-96 h-96 fill-white">
              <polygon points="50,0 63,38 100,50 63,62 50,100 37,62 0,50 37,38" />
            </svg>
          </div>

          <div className="relative z-10 max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/20 text-amber-300 text-xs sm:text-sm font-bold border border-amber-400/40 shadow-inner">
              <Award className="w-4 h-4 text-amber-400" />
              <span>পবিত্র কুরআনের আলোকবর্তিকা</span>
            </div>

            <p className="font-arabic text-xl sm:text-2xl text-amber-300 font-medium tracking-wide">
              بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
            </p>

            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
              আমাদের গর্ব — <span className="text-amber-400 underline decoration-amber-500/60 decoration-wavy">হাফেজে কুরআন</span>
            </h1>

            <p className="font-arabic text-base sm:text-lg text-emerald-200">
              هُمْ أَهْلُ اللَّهِ وَخَاصَّتُهُ
            </p>

            <p className="text-xs sm:text-sm md:text-base text-stone-200 leading-relaxed font-light">
              ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা থেকে অত্যন্ত নিষ্ঠা ও সহীহ তারতিলের সাথে সম্পূর্ণ ৩০ পারা কুরআনুল কারীম হিফজ সম্পন্নকারী সম্মানিত হাফেজবৃন্দের গৌরবময় প্রোফাইল গ্যালারি।
            </p>

            {/* Quick Stats Badges */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-3 text-xs">
              <div className="bg-emerald-900/80 border border-emerald-600/50 px-3.5 py-1.5 rounded-xl text-emerald-100 flex items-center gap-1.5 shadow">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>সর্বমোট হাফেজ: <strong className="text-amber-300 font-bold">{graduates.filter(g => g.isVerified).length}</strong> জন</span>
              </div>
              <div className="bg-emerald-900/80 border border-emerald-600/50 px-3.5 py-1.5 rounded-xl text-emerald-100 flex items-center gap-1.5 shadow">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>কর্তৃপক্ষ কর্তৃক প্রত্যয়িত ও যাচাইকৃত</span>
              </div>
            </div>
          </div>
        </div>

        {/* ================= SEARCH & FILTER CONTROLS ================= */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-5 sm:p-7 shadow-lg border-2 border-amber-200/80 space-y-5">
          {/* Top Row: Search Input + Completion Year Dropdown */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
            {/* Search Input */}
            <div className="md:col-span-8 relative">
              <Search className="w-5 h-5 text-emerald-800/60 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="হাফেজের নাম, শিক্ষার্থী আইডি বা বিবরণ দিয়ে খুঁজুন..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-10 py-3 rounded-2xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent text-sm bg-stone-50/60 shadow-inner"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-600 rounded-full cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Completion Year Filter */}
            <div className="md:col-span-4 relative">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm bg-white font-medium text-stone-800 shadow-sm cursor-pointer"
              >
                <option value="all">সকল শিক্ষাবর্ষ / সাল ({graduates.filter(g => g.isVerified).length} জন)</option>
                {yearsWithCounts.map(({ year, count }) => (
                  <option key={year} value={year}>
                    {year} শিক্ষাবর্ষ ({count} জন)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="border-t border-stone-200/80 pt-4">
            <div className="flex items-center gap-2 mb-2 text-xs font-bold text-emerald-950">
              <Filter className="w-3.5 h-3.5 text-amber-600" />
              <span>বিভাগীয় ক্যাটাগরি ফিল্টার:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id as any)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-emerald-900 to-emerald-800 text-amber-300 shadow-md border-2 border-amber-400'
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-amber-300' : 'text-stone-500'}`} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status Bar */}
          <div className="flex flex-wrap items-center justify-between text-xs text-stone-600 pt-2 border-t border-stone-100">
            <span>
              প্রদর্শিত হাফেজে কুরআন: <strong className="text-emerald-950 font-bold">{filteredGraduates.length}</strong> জন
            </span>
            {(searchQuery || selectedYear !== 'all' || selectedCategory !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedYear('all');
                  setSelectedCategory('all');
                }}
                className="text-emerald-800 font-bold hover:text-emerald-950 hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>সমস্ত ফিল্টার রিসেট করুন</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ================= GRADUATES RESPONSIVE GRID ================= */}
        {filteredGraduates.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-stone-300 text-stone-500 space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
              <Award className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-lg text-emerald-950">কোনো হাফেজে কুরআন পাওয়া যায়নি</h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              আপনার নির্বাচিত ফিল্টার বা সার্চ কোয়েরির সাথে মিল রেখে কোনো রেকর্ড খুঁজে পাওয়া যায়নি। অনুগ্রহ করে ফিল্টার পরিবর্তন করুন।
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedYear('all');
                setSelectedCategory('all');
              }}
              className="mt-2 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs px-4 py-2 rounded-xl transition cursor-pointer"
            >
              সকল হাফেজদের তালিকা প্রদর্শন করুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
            {filteredGraduates.map((grad) => (
              <div
                key={grad.id}
                onClick={() => setInternalSelected(grad)}
                className="bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl border-2 border-amber-200/90 hover:border-amber-500 transition-all duration-300 cursor-pointer flex flex-col justify-between group hover:-translate-y-1"
              >
                <div>
                  {/* Photo Frame Container - generous height and uncropped portrait framing */}
                  <div className="h-72 sm:h-80 w-full bg-stone-100 relative overflow-hidden flex items-center justify-center border-b-2 border-amber-200/60">
                    {grad.photoUrl ? (
                      <>
                        {/* Ambient blurred background fill so non-standard aspect ratios blend cohesively */}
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
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#064e3b] to-[#022e22] text-white p-5 text-center">
                        <Award className="w-16 h-16 text-amber-400 mb-2 drop-shadow" />
                        <span className="font-arabic text-sm text-amber-200 font-bold">
                          حَافِظُ الْقُرْآنِ الْكَرِيم
                        </span>
                        <p className="text-[11px] text-emerald-200 mt-1">
                          পবিত্র কুরআনুল কারীম হিফজ সমাপনী
                        </p>
                      </div>
                    )}

                    {/* Completion Year Tag */}
                    <div className="absolute top-3 right-3 z-20 bg-gradient-to-r from-amber-400 to-amber-500 text-emerald-950 font-black text-xs px-3 py-1 rounded-full shadow-md border border-amber-300">
                      {grad.completionYear} শিক্ষাবর্ষ
                    </div>

                    {/* Official Verified Badge */}
                    <div className="absolute bottom-2.5 left-2.5 z-20 bg-emerald-950/85 backdrop-blur-sm text-emerald-200 text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1.5 border border-emerald-500/40 shadow">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                      <span>যাচাইকৃত সনদপ্রাপ্ত</span>
                    </div>
                  </div>

                  {/* Card Information */}
                  <div className="p-4 sm:p-5 space-y-2">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-amber-800">
                      <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                      <span>৩০ পারা হিফজ সমাপনী</span>
                    </div>

                    <h3 className="font-black text-lg text-emerald-950 group-hover:text-amber-800 transition line-clamp-1 leading-snug">
                      {grad.fullName}
                    </h3>

                    {grad.studentId && (
                      <p className="text-[11px] font-mono text-stone-500 font-medium">
                        আইডি: {grad.studentId}
                      </p>
                    )}

                    {grad.biography ? (
                      <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                        {grad.biography}
                      </p>
                    ) : (
                      <p className="text-xs text-stone-400 italic">
                        অত্র মাদ্রাসা থেকে কৃতিত্বের সাথে সম্পূর্ণ ৩০ পারা কুরআনুল কারীম হিফজ সম্পন্ন করেছেন।
                      </p>
                    )}
                  </div>
                </div>

                {/* Bottom Card Bar */}
                <div className="p-3.5 bg-gradient-to-r from-stone-50 to-[#faf8f2] border-t border-amber-200/60 flex items-center justify-between text-xs text-emerald-900 font-bold">
                  <span className="group-hover:text-amber-800 transition">প্রোফাইল ও হিফজ সনদ</span>
                  <div className="w-6 h-6 rounded-full bg-emerald-100 group-hover:bg-amber-400 text-emerald-900 group-hover:text-emerald-950 flex items-center justify-center transition">
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================= DETAILED PROFILE & SANAD MODAL ================= */}
        {activeGraduate && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border-2 border-amber-400 animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-[#044e3b] via-[#065f46] to-[#033426] text-white p-4 sm:p-5 flex items-center justify-between border-b-2 border-amber-400">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center border border-amber-400/40">
                    <Award className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-white">
                      হাফেজে কুরআন পরিচিতি ও হিফজ সনদ বিবরণী
                    </h3>
                    <p className="text-[11px] text-emerald-200">
                      ছোটখাতা চৌপথি দারুস সুন্নাহ হাফিজিয়া মাদ্রাসা
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="p-1.5 rounded-full hover:bg-emerald-800 text-stone-200 hover:text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Scrollable Body */}
              <div className="p-5 sm:p-7 overflow-y-auto space-y-6">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                  {/* Photo frame in modal */}
                  <div className="w-40 h-48 rounded-2xl overflow-hidden border-2 border-amber-400 shadow-lg bg-stone-100 flex-shrink-0 relative flex items-center justify-center p-1">
                    {activeGraduate.photoUrl ? (
                      <>
                        <div
                          className="absolute inset-0 bg-cover bg-center blur-sm opacity-25 scale-110 pointer-events-none"
                          style={{ backgroundImage: `url(${activeGraduate.photoUrl})` }}
                        />
                        <img
                          src={activeGraduate.photoUrl}
                          alt={activeGraduate.fullName}
                          className="relative z-10 w-full h-full object-contain object-top"
                        />
                      </>
                    ) : (
                      <div className="text-center p-3">
                        <Award className="w-14 h-14 text-amber-600 mx-auto mb-1" />
                        <span className="font-arabic text-xs text-amber-800">حَافِظُ الْقُرْآن</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 flex-1">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                      <ShieldCheck className="w-4 h-4 text-emerald-700" />
                      <span>কর্তৃপক্ষ কর্তৃক যাচাইকৃত সনদপ্রাপ্ত</span>
                    </div>

                    <h2 className="text-2xl font-black text-emerald-950">
                      {activeGraduate.fullName}
                    </h2>

                    <div className="space-y-1 text-xs text-stone-600">
                      <p className="flex items-center justify-center sm:justify-start gap-1.5 font-medium">
                        <Calendar className="w-4 h-4 text-amber-600" />
                        <span>হিফজ সমাপ্তির শিক্ষাবর্ষ: <strong className="text-emerald-950 font-bold">{activeGraduate.completionYear} সাল</strong></span>
                      </p>
                      {activeGraduate.studentId && (
                        <p className="font-mono text-stone-500">
                          শিক্ষার্থী আইডি নম্বর: <strong className="text-stone-800">{activeGraduate.studentId}</strong>
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Biography / Achievements */}
                {activeGraduate.biography && (
                  <div className="bg-amber-50/70 rounded-2xl p-4 sm:p-5 border border-amber-200 space-y-1.5">
                    <h4 className="font-bold text-emerald-950 text-sm flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>হিফজের বিবরণ ও বিশেষ কৃতিত্ব:</span>
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-700 leading-relaxed text-justify">
                      {activeGraduate.biography}
                    </p>
                  </div>
                )}

                {/* Certificate Display */}
                {activeGraduate.certificateUrl && (
                  <div className="space-y-2">
                    <h4 className="font-bold text-xs sm:text-sm text-emerald-950 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-emerald-700" />
                      <span>হিফজ সমাপনী সনদপত্র (Official Sanad Certificate):</span>
                    </h4>
                    <div className="rounded-2xl overflow-hidden border-2 border-stone-200 shadow-md bg-stone-50 max-h-80 flex items-center justify-center p-2">
                      <img
                        src={activeGraduate.certificateUrl}
                        alt="হিফজ সনদ"
                        className="w-full h-auto object-contain max-h-72 rounded-xl"
                      />
                    </div>
                  </div>
                )}

                {/* Institution Endorsement Banner */}
                <div className="border-t border-stone-200 pt-4 flex flex-wrap items-center justify-between text-xs text-stone-500 gap-2">
                  <span>ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা</span>
                  <span className="text-emerald-900 font-bold">ছোটখাতা চৌপথি, ডিমলা, নীলফামারী</span>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-stone-50 border-t border-stone-200 flex justify-end gap-2">
                <button
                  onClick={handleCloseModal}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-6 py-2.5 rounded-xl text-xs sm:text-sm transition cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
