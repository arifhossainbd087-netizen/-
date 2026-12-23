import React from 'react';
import { SiteSettings } from '../types';
import { BookOpen, CheckCircle2, Clock, Sparkles } from 'lucide-react';

interface ProgramsPageProps {
  settings: SiteSettings;
  onSelectTab: (tab: string) => void;
}

export const ProgramsPage: React.FC<ProgramsPageProps> = ({ settings, onSelectTab }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-12">
      <div className="text-center space-y-3 border-b border-stone-200 pb-8">
        <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-900 rounded-full">
          শিক্ষা পাঠ্যধারা
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-emerald-950">
          মাদ্রাসার শিক্ষা কার্যক্রম ও বিভাগসমূহ
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 max-w-2xl mx-auto">
          পবিত্র কুরআনের বিশুদ্ধ তিলাওয়াত, হেফজ এবং ইসলামের মৌলিক অনুশাসন শিক্ষাদানের জন্য আমাদের বিশেষায়িত বিভাগসমূহ।
        </p>
      </div>

      <div className="space-y-8">
        {settings.departments.map((dept, index) => (
          <div
            key={dept.id}
            className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-stone-200 hover:border-amber-400 transition hover:shadow-xl flex flex-col md:flex-row gap-6 items-start"
          >
            <div className="w-14 h-14 rounded-2xl bg-emerald-900 text-amber-300 flex items-center justify-center font-bold text-xl flex-shrink-0 shadow">
              ০{index + 1}
            </div>

            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  {dept.nameArabic && (
                    <span className="font-arabic text-xs text-amber-700 block font-semibold">
                      {dept.nameArabic}
                    </span>
                  )}
                  <h3 className="font-bold text-lg sm:text-xl text-emerald-950">
                    {dept.name}
                  </h3>
                </div>
                {dept.duration && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>কোর্সের মেয়াদ: {dept.duration}</span>
                  </div>
                )}
              </div>

              <p className="text-stone-700 text-sm leading-relaxed">
                {dept.description}
              </p>

              {dept.features && dept.features.length > 0 && (
                <div className="pt-2">
                  <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-2">
                    বিভাগের বিশেষ বৈশিষ্ট্যসমূহ:
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-700">
                    {dept.features.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2 bg-stone-50 p-2.5 rounded-xl border border-stone-200/60">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 flex items-center justify-end">
                <button
                  onClick={() => onSelectTab('admission')}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition cursor-pointer shadow"
                >
                  এই বিভাগে ভর্তির আবেদন করুন
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
