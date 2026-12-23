import React, { useState } from 'react';
import { MadrasaLogo } from './MadrasaLogo';
import {
  Menu,
  X,
  Phone,
  UserCheck,
  GraduationCap,
  Bell,
  BookOpen,
  Image as ImageIcon,
  LogIn,
  LayoutDashboard
} from 'lucide-react';
import { SiteSettings } from '../types';

interface NavbarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  settings: SiteSettings;
  isAdminLoggedIn: boolean;
  onAdminClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  settings,
  isAdminLoggedIn,
  onAdminClick
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'হোম' },
    { id: 'about', label: 'পরিচিতি' },
    { id: 'programs', label: 'বিভাগসমূহ' },
    { id: 'directory', label: 'শিক্ষার্থী ডিরেক্টরি' },
    { id: 'graduates', label: 'হাফেজদের গ্যালারি' },
    { id: 'admission', label: 'ভর্তি তথ্য' },
    { id: 'notices', label: 'নোটিশ বোর্ড' },
    { id: 'gallery', label: 'ছবি গ্যালারি' },
    { id: 'contact', label: 'যোগাযোগ' },
  ];

  const handleLinkClick = (id: string) => {
    onSelectTab(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#044e3b] text-white shadow-lg border-b-2 border-amber-500">
      {/* Top micro bar with contact and slogan */}
      <div className="bg-[#033d2e] text-xs py-1.5 px-4 border-b border-emerald-900/60 hidden sm:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-emerald-200">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-amber-300 font-medium">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              {settings.slogan}
            </span>
            <span className="text-emerald-300/80">|</span>
            <span>{settings.location}</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${settings.phone}`}
              className="flex items-center gap-1 hover:text-amber-300 transition"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>{settings.phone}</span>
            </a>
            {isAdminLoggedIn ? (
              <button
                onClick={onAdminClick}
                className="flex items-center gap-1 text-amber-300 font-semibold hover:text-white transition cursor-pointer"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>ড্যাশবোর্ড (Admin)</span>
              </button>
            ) : (
              <button
                onClick={onAdminClick}
                className="flex items-center gap-1 hover:text-amber-300 transition cursor-pointer opacity-90"
              >
                <LogIn className="w-3.5 h-3.5 text-amber-400" />
                <span>এডমিন লগইন</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <button
          onClick={() => handleLinkClick('home')}
          className="text-left focus:outline-none cursor-pointer flex items-center"
        >
          <MadrasaLogo size="md" showText lightText />
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = currentTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-emerald-800 text-amber-300 font-semibold shadow-inner border border-amber-400/40'
                    : 'text-emerald-100 hover:text-white hover:bg-emerald-800/60'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Action Button: Admission inquiry */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => handleLinkClick('admission')}
            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-emerald-950 font-bold text-xs sm:text-sm px-4 py-2 rounded-xl shadow-md transition transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-1.5 border border-amber-300"
          >
            <BookOpen className="w-4 h-4 text-emerald-950" />
            <span>ভর্তি আবেদন</span>
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={() => handleLinkClick('admission')}
            className="bg-amber-500 hover:bg-amber-600 text-emerald-950 font-bold text-xs px-2.5 py-1.5 rounded-lg sm:hidden"
          >
            ভর্তি
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-emerald-800 text-white hover:bg-emerald-700 focus:outline-none cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#044e3b] border-t border-emerald-700 px-4 pt-3 pb-6 space-y-1 shadow-2xl animate-in slide-in-from-top duration-200">
          <div className="pb-2 mb-2 border-b border-emerald-800 text-xs text-amber-300 font-medium">
            {settings.slogan}
          </div>
          {navLinks.map((link) => {
            const isActive = currentTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer flex items-center justify-between ${
                  isActive
                    ? 'bg-emerald-800 text-amber-300 font-bold'
                    : 'text-emerald-100 hover:bg-emerald-800/60'
                }`}
              >
                <span>{link.label}</span>
                {isActive && <span className="w-2 h-2 rounded-full bg-amber-400"></span>}
              </button>
            );
          })}

          <div className="pt-4 border-t border-emerald-800 space-y-2">
            <button
              onClick={() => handleLinkClick('admission')}
              className="w-full bg-amber-500 text-emerald-950 font-bold py-2.5 rounded-xl shadow text-center text-sm cursor-pointer"
            >
              ভর্তি আবেদন ফরম পূরণ করুন
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onAdminClick();
              }}
              className="w-full bg-emerald-800 text-emerald-100 font-medium py-2 rounded-xl text-center text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-emerald-700"
            >
              {isAdminLoggedIn ? (
                <>
                  <LayoutDashboard className="w-4 h-4 text-amber-400" />
                  <span>এডমিন ড্যাশবোর্ড খুলুন</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 text-amber-400" />
                  <span>এডমিন প্যানেলে লগইন</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
