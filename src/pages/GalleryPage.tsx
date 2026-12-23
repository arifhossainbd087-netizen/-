import React, { useState, useMemo } from 'react';
import { GalleryImage, GalleryCategory } from '../types';
import {
  Image as ImageIcon,
  X,
  ZoomIn,
  Calendar,
  Search,
  Filter,
  Sparkles,
  Camera
} from 'lucide-react';

interface GalleryPageProps {
  images: GalleryImage[];
}

export const GalleryPage: React.FC<GalleryPageProps> = ({ images }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeImage, setActiveImage] = useState<GalleryImage | null>(null);

  const categories: { id: string; label: string }[] = [
    { id: 'all', label: 'সকল স্থিরচিত্র' },
    { id: 'academic', label: 'শিক্ষা কার্যক্রম' },
    { id: 'quran_recitation', label: 'হিফজ ও কেরাত' },
    { id: 'awards', label: 'পুরস্কার ও পাগড়ি প্রদান' },
    { id: 'building', label: 'ভবন ও ক্যাম্পাস' },
    { id: 'annual', label: 'বাৎসরিক অনুষ্ঠান' },
  ];

  const filteredImages = useMemo(() => {
    return images.filter(img => {
      const matchesCat = selectedCategory === 'all' || img.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        img.title.toLowerCase().includes(q) ||
        (img.caption && img.caption.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [images, selectedCategory, searchQuery]);

  return (
    <div className="bg-[#faf8f2] min-h-screen py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* ================= HERO HEADER BANNER ================= */}
        <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-[#033426] via-[#064e3b] to-[#02281d] text-white border-2 border-amber-400 p-6 sm:p-10 text-center">
          <div className="absolute inset-0 opacity-[0.07] pointer-events-none flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-96 h-96 fill-white">
              <polygon points="50,0 63,38 100,50 63,62 50,100 37,62 0,50 37,38" />
            </svg>
          </div>

          <div className="relative z-10 max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/20 text-amber-300 text-xs sm:text-sm font-bold border border-amber-400/40 shadow-inner">
              <Camera className="w-4 h-4 text-amber-400" />
              <span>দ্বীনি স্মৃতি ও কর্মযজ্ঞ</span>
            </div>

            <p className="font-arabic text-xl sm:text-2xl text-amber-300 font-medium tracking-wide">
              بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
            </p>

            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
              মাদ্রাসার <span className="text-amber-400 underline decoration-amber-500/60 decoration-wavy">ফটো গ্যালারি</span>
            </h1>

            <p className="text-xs sm:text-sm md:text-base text-stone-200 leading-relaxed font-light">
              ছোটখাতা চৌপথি দারুস সুন্নাহ কেরাতুল কোরআন হাফিজিয়া মাদ্রাসার দৈনন্দিন তালীমি কার্যক্রম, হিফজুল কুরআন মাহফিল, পাগড়ি প্রদান ও স্মরণীয় মুহূর্তসমূহের স্থিরচিত্র অ্যালবাম।
            </p>
          </div>
        </div>

        {/* ================= SEARCH & CATEGORY BAR ================= */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-5 sm:p-6 shadow-md border-2 border-amber-200/80 space-y-4">
          <div className="relative">
            <Search className="w-5 h-5 text-emerald-800/60 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="গ্যালারির ছবি বা শিরোনাম খুঁজুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-10 py-3 rounded-2xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm bg-stone-50/60 shadow-inner"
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

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 border-t border-stone-100">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              const count = cat.id === 'all'
                ? images.length
                : images.filter(img => img.category === cat.id).length;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-900 to-emerald-800 text-amber-300 shadow-md border-2 border-amber-400'
                      : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-amber-400/30 text-amber-200' : 'bg-stone-200 text-stone-600'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-stone-500 pt-1">
            <span>সর্বমোট ছবি: <strong className="text-emerald-950 font-bold">{filteredImages.length}</strong> টি</span>
            {(searchQuery || selectedCategory !== 'all') && (
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="text-emerald-800 font-bold hover:underline cursor-pointer"
              >
                রিসেট করুন
              </button>
            )}
          </div>
        </div>

        {/* ================= IMAGE GRID ================= */}
        {filteredImages.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-stone-300 text-stone-500 space-y-3">
            <ImageIcon className="w-16 h-16 text-amber-500/60 mx-auto" />
            <h3 className="font-bold text-lg text-emerald-950">এই বিভাগে কোনো ছবি নেই</h3>
            <p className="text-xs text-stone-500">শীঘ্রই এই বিভাগে নতুন অ্যালবাম ও স্থিরচিত্র যুক্ত করা হবে।</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredImages.map((img) => (
              <div
                key={img.id}
                onClick={() => setActiveImage(img)}
                className="group bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl border-2 border-amber-200/90 hover:border-amber-500 transition-all duration-300 cursor-pointer flex flex-col justify-between hover:-translate-y-1"
              >
                <div className="h-64 sm:h-72 bg-stone-100 relative overflow-hidden flex items-center justify-center border-b border-amber-200/60">
                  <img
                    src={img.imageUrl}
                    alt={img.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
                    <span className="text-white text-xs font-semibold flex items-center gap-1">
                      <ZoomIn className="w-4 h-4 text-amber-400" />
                      বড় করে দেখুন
                    </span>
                    <span className="text-amber-300 text-xs font-bold bg-emerald-900/90 px-2 py-0.5 rounded-full border border-amber-400/40">
                      গ্যালারি
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-5 space-y-1.5">
                  <h4 className="font-bold text-base text-emerald-950 group-hover:text-amber-800 transition line-clamp-1">
                    {img.title}
                  </h4>
                  {img.caption && (
                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                      {img.caption}
                    </p>
                  )}
                </div>

                <div className="p-3.5 bg-gradient-to-r from-stone-50 to-[#faf8f2] border-t border-amber-200/50 flex items-center justify-between text-xs text-emerald-900 font-bold">
                  <span>সম্পূর্ণ দৃশ্য দেখুন</span>
                  <ZoomIn className="w-4 h-4 text-amber-600 group-hover:scale-110 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================= LIGHTBOX MODAL ================= */}
        {activeImage && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className="relative max-w-4xl w-full bg-stone-900 rounded-3xl overflow-hidden shadow-2xl border-2 border-amber-400 animate-in fade-in zoom-in-95 duration-200 flex flex-col">
              <button
                onClick={() => setActiveImage(null)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/70 text-white hover:bg-amber-500 hover:text-emerald-950 transition cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="max-h-[75vh] flex items-center justify-center bg-black/90 p-2">
                <img
                  src={activeImage.imageUrl}
                  alt={activeImage.title}
                  className="max-h-[72vh] w-auto object-contain mx-auto rounded-xl"
                />
              </div>

              <div className="p-4 sm:p-6 bg-gradient-to-r from-emerald-950 to-stone-900 text-white space-y-1.5 border-t border-amber-400/40">
                <h3 className="font-extrabold text-base sm:text-xl text-amber-300">
                  {activeImage.title}
                </h3>
                {activeImage.caption && (
                  <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                    {activeImage.caption}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
