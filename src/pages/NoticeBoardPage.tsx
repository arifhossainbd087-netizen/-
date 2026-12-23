import React, { useState, useMemo } from 'react';
import { Notice } from '../types';
import { Bell, Search, Calendar, AlertCircle, FileText, X, Printer, ChevronRight } from 'lucide-react';

interface NoticeBoardPageProps {
  notices: Notice[];
  selectedNotice?: Notice | null;
  onClearSelected?: () => void;
}

export const NoticeBoardPage: React.FC<NoticeBoardPageProps> = ({
  notices,
  selectedNotice: externalSelected,
  onClearSelected
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'important'>('all');
  const [internalSelected, setInternalSelected] = useState<Notice | null>(null);

  const activeNotice = externalSelected || internalSelected;

  const handleClose = () => {
    setInternalSelected(null);
    if (onClearSelected) onClearSelected();
  };

  const filteredNotices = useMemo(() => {
    return notices.filter((notice) => {
      if (!notice.isPublished) return false;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        notice.title.toLowerCase().includes(q) ||
        notice.content.toLowerCase().includes(q);
      const matchesFilter = filterType === 'all' || (filterType === 'important' && notice.isImportant);
      return matchesSearch && matchesFilter;
    });
  }, [notices, searchQuery, filterType]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      {/* Page Header */}
      <div className="text-center space-y-3 border-b border-stone-200 pb-8">
        <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-900 rounded-full">
          প্রাতিষ্ঠানিক ঘোষণা
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-emerald-950">
          বিজ্ঞপ্তি ও নোটিশ বোর্ড
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 max-w-2xl mx-auto">
          মাদ্রাসার পরীক্ষা, ছুটি, বিশেষ মাহফিল ও অন্যান্য প্রাতিষ্ঠানিক সকল জরুরি নোটিশ।
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-md border border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="w-full sm:w-80 relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="নোটিশ খুঁজুন..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setFilterType('all')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              filterType === 'all'
                ? 'bg-emerald-800 text-white shadow'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            সকল নোটিশ ({notices.filter(n => n.isPublished).length})
          </button>
          <button
            onClick={() => setFilterType('important')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              filterType === 'important'
                ? 'bg-red-700 text-white shadow'
                : 'bg-red-50 text-red-700 hover:bg-red-100'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>জরুরি নোটিশ</span>
          </button>
        </div>
      </div>

      {/* Notices List */}
      {filteredNotices.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-stone-200 text-stone-500 space-y-2">
          <Bell className="w-12 h-12 text-stone-300 mx-auto" />
          <h3 className="font-bold text-base text-stone-700">কোনো নোটিশ পাওয়া যায়নি</h3>
          <p className="text-xs">পরবর্তীতে পুনরায় দেখুন</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotices.map((notice) => (
            <div
              key={notice.id}
              onClick={() => setInternalSelected(notice)}
              className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-lg border border-stone-200/80 hover:border-emerald-500 transition cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-stone-500 flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-stone-400" />
                    {notice.publishDate}
                  </span>
                  {notice.isImportant && (
                    <span className="bg-red-100 text-red-700 font-bold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>জরুরি</span>
                    </span>
                  )}
                  {notice.attachmentUrl && (
                    <span className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 font-medium">
                      <FileText className="w-3 h-3 text-emerald-600" />
                      <span>সংযুক্তি সংযুক্ত</span>
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-base sm:text-lg text-emerald-950 group-hover:text-emerald-700 transition">
                  {notice.title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 line-clamp-2">
                  {notice.content}
                </p>
              </div>

              <div className="flex items-center text-xs font-semibold text-emerald-800 group-hover:text-emerald-950 flex-shrink-0 self-end sm:self-center">
                <span>সম্পূর্ণ পড়ুন</span>
                <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Notice Reader Modal */}
      {activeNotice && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border-2 border-emerald-600 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="bg-[#044e3b] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-300" />
                <span className="font-bold text-sm">প্রাতিষ্ঠানিক নোটিশ বিবরণী</span>
              </div>
              <button
                onClick={handleClose}
                className="p-1 rounded-full hover:bg-emerald-800 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <span className="text-xs text-stone-500 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-stone-400" />
                  প্রকাশের তারিখ: <strong>{activeNotice.publishDate}</strong>
                </span>
                {activeNotice.isImportant && (
                  <span className="bg-red-100 text-red-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                    বিশেষ জরুরি বিজ্ঞপ্তি
                  </span>
                )}
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-emerald-950 leading-snug">
                {activeNotice.title}
              </h2>

              <div className="text-stone-800 text-sm leading-relaxed whitespace-pre-wrap bg-stone-50 p-4 rounded-2xl border border-stone-200 text-justify">
                {activeNotice.content}
              </div>

              {activeNotice.attachmentUrl && (
                <div className="pt-2">
                  <a
                    href={activeNotice.attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold px-4 py-2 rounded-xl text-xs border border-emerald-200 transition"
                  >
                    <FileText className="w-4 h-4 text-emerald-700" />
                    <span>সংযুক্তি / ডকুমেন্ট ডাউনলোড করুন</span>
                  </a>
                </div>
              )}

              <div className="pt-4 border-t border-stone-200 text-right text-xs text-stone-500">
                <p className="font-semibold text-emerald-900">কর্তৃপক্ষ আদেশক্রমে,</p>
                <p>ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা</p>
                <p>ডিমলা, নীলফামারী</p>
              </div>
            </div>

            <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 text-xs text-stone-600 hover:text-emerald-800 font-semibold cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>প্রিন্ট করুন</span>
              </button>
              <button
                onClick={handleClose}
                className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold px-5 py-2 rounded-xl text-xs transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
