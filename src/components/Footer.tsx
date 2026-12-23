import React from 'react';
import { MadrasaLogo } from './MadrasaLogo';
import { SiteSettings } from '../types';
import { MapPin, Phone, MessageSquare, Mail, Heart, Lock } from 'lucide-react';

interface FooterProps {
  settings: SiteSettings;
  onSelectTab: (tab: string) => void;
  onAdminClick: () => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onSelectTab, onAdminClick }) => {
  return (
    <footer className="bg-[#033426] text-stone-300 border-t-4 border-amber-500 relative overflow-hidden">
      {/* Subtle decorative Islamic pattern watermark */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#fbbf24_1px,transparent_1px)] [background-size:16px_16px]"></div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">

          {/* Col 1: Madrasa Identity */}
          <div className="space-y-4">
            <MadrasaLogo size="md" showText lightText />
            <p className="font-arabic text-amber-300/90 text-sm mt-2">
              {settings.madrasaNameArabic}
            </p>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              পবিত্র কুরআনুল কারীমের সহীহ তাজবীদ ও সুন্নাহর সঠিক শিক্ষায় শিক্ষার্থীদের আদর্শ, চরিত্রবান ও যোগ্য হাফেজে কুরআন হিসেবে গড়ে তোলাই আমাদের অঙ্গীকার।
            </p>
            <div className="inline-block bg-emerald-950/60 border border-emerald-800 rounded-lg px-3 py-1.5 text-xs text-amber-300">
              স্থাপিত: {settings.establishedYear} খ্রিষ্টাব্দ
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-amber-400 font-bold text-base mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              প্রয়োজনীয় লিংক
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <button
                  onClick={() => onSelectTab('about')}
                  className="hover:text-amber-300 transition cursor-pointer text-left"
                >
                  মাদ্রাসা পরিচিতি ও ইতিহাস
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectTab('programs')}
                  className="hover:text-amber-300 transition cursor-pointer text-left"
                >
                  শিক্ষা বিভাগসমূহ (নূরানী ও হিফজ)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectTab('directory')}
                  className="hover:text-amber-300 transition cursor-pointer text-left"
                >
                  অনুমোদিত শিক্ষার্থী ডিরেক্টরি
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectTab('graduates')}
                  className="hover:text-amber-300 transition cursor-pointer text-left"
                >
                  আমাদের গর্ব — হাফেজদের গ্যালারি
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectTab('notices')}
                  className="hover:text-amber-300 transition cursor-pointer text-left"
                >
                  বিজ্ঞপ্তি ও নোটিশ বোর্ড
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectTab('admission')}
                  className="hover:text-amber-300 transition cursor-pointer text-left font-semibold text-emerald-200"
                >
                  অনলাইন ভর্তি আবেদন
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Contact Details */}
          <div>
            <h4 className="text-amber-400 font-bold text-base mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              যোগাযোগ ও ঠিকানা
            </h4>
            <div className="space-y-3 text-xs sm:text-sm text-emerald-100/90">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <span>{settings.location}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <a href={`tel:${settings.phone}`} className="hover:text-amber-300 transition">
                  {settings.phone}
                </a>
              </div>
              {settings.whatsapp && (
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <a
                    href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-amber-300 transition"
                  >
                    হোয়াটসঅ্যাপ: {settings.whatsapp}
                  </a>
                </div>
              )}
              {settings.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <a href={`mailto:${settings.email}`} className="hover:text-amber-300 transition">
                    {settings.email}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Col 4: Hadith / Ayat Reflection & Admin */}
          <div className="space-y-4">
            <h4 className="text-amber-400 font-bold text-base mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              পবিত্র হাদীসের বাণী
            </h4>
            <div className="bg-emerald-950/70 border border-emerald-800/80 rounded-xl p-3.5 text-xs text-emerald-100">
              <p className="font-arabic text-amber-200 text-sm text-center mb-1">
                خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ
              </p>
              <p className="text-[11px] leading-relaxed italic text-stone-300 text-center">
                “তোমাদের মধ্যে সর্বশ্রেষ্ঠ সেই ব্যক্তি, যে নিজে কুরআন শিখে এবং অন্যকে শেখায়।”
              </p>
              <p className="text-[10px] text-amber-400 text-center mt-1">— সহীহ বুখারী: ৫০২৭</p>
            </div>

            <div className="pt-2">
              <button
                onClick={onAdminClick}
                className="w-full flex items-center justify-center gap-2 bg-emerald-900/60 hover:bg-emerald-800 text-amber-300 text-xs py-2 px-3 rounded-lg border border-emerald-700/60 transition cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>মাদ্রাসার প্রশাসনিক প্যানেল (Admin Login)</span>
              </button>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-emerald-900/80 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-400 gap-3">
          <p>© {new Date().getFullYear()} {settings.madrasaName}। সর্বস্বত্ব সংরক্ষিত।</p>
          <p className="flex items-center gap-1 text-[11px]">
            <span>পবিত্র কুরআনের আলোয় গড়ি সুন্দর জীবন</span>
            <span className="text-amber-400">•</span>
            <span>ডিমলা, নীলফামারী</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
