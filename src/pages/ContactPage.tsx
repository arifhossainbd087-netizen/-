import React, { useState } from 'react';
import { SiteSettings } from '../types';
import {
  MapPin,
  Phone,
  MessageSquare,
  Mail,
  Clock,
  Send,
  CheckCircle,
  ExternalLink,
  Compass
} from 'lucide-react';

interface ContactPageProps {
  settings: SiteSettings;
}

export const ContactPage: React.FC<ContactPageProps> = ({ settings }) => {
  const [formState, setFormState] = useState({
    name: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-12">
      {/* Page Header */}
      <div className="text-center space-y-3 border-b border-stone-200 pb-8">
        <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-900 rounded-full">
          যোগাযোগ ও অবস্থান
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-emerald-950">
          আমাদের সাথে যোগাযোগ করুন
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 max-w-2xl mx-auto">
          মাদ্রাসার ভর্তি, দান-অনুদান বা যেকোনো তথ্যের জন্য আমাদের সাথে সরাসরি যোগাযোগ করুন অথবা বার্তা পাঠান।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Info Cards */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-gradient-to-br from-[#064e3b] to-[#043327] rounded-3xl p-6 sm:p-8 text-white shadow-xl border-2 border-amber-400 space-y-6">
            <h3 className="font-extrabold text-lg text-amber-300">
              মাদ্রাসা কার্যালয়
            </h3>

            <div className="space-y-4 text-xs sm:text-sm text-emerald-100">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-emerald-800/80 text-amber-400 flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white">ঠিকানা:</h4>
                  <p className="mt-0.5 leading-relaxed">{settings.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-emerald-800/80 text-amber-400 flex-shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white">মোবাইল নম্বর:</h4>
                  <p className="mt-0.5">
                    <a href={`tel:${settings.phone}`} className="hover:text-amber-300 underline font-semibold">
                      {settings.phone}
                    </a>
                  </p>
                </div>
              </div>

              {settings.whatsapp && (
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-800/80 text-emerald-400 flex-shrink-0">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white">হোয়াটসঅ্যাপ (WhatsApp):</h4>
                    <p className="mt-0.5">
                      <a
                        href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-amber-300 underline"
                      >
                        {settings.whatsapp} (সরাসরি চ্যাট)
                      </a>
                    </p>
                  </div>
                </div>
              )}

              {settings.email && (
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-800/80 text-amber-400 flex-shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white">ইমেইল:</h4>
                    <p className="mt-0.5">
                      <a href={`mailto:${settings.email}`} className="hover:text-amber-300">
                        {settings.email}
                      </a>
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-emerald-800/80 text-amber-400 flex-shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white">সাক্ষাতের সময়:</h4>
                  <p className="mt-0.5">শনিবার থেকে বৃহস্পতিবার: সকাল ৯:০০ – বিকাল ৫:০০ (জুমার দিন বন্ধ)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick WhatsApp Action Button */}
          {settings.whatsapp && (
            <a
              href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg transition flex items-center justify-center gap-2 text-sm"
            >
              <MessageSquare className="w-5 h-5" />
              <span>হোয়াটসঅ্যাপে সরাসরি মেসেজ দিন</span>
            </a>
          )}
        </div>

        {/* Contact Form & Directions */}
        <div className="lg:col-span-7 space-y-8">
          {/* Message Form */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-stone-200 space-y-4">
            <h3 className="font-bold text-lg text-emerald-950">
              সরাসরি বার্তা পাঠান
            </h3>

            {sent ? (
              <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 text-center space-y-2">
                <CheckCircle className="w-10 h-10 text-emerald-700 mx-auto" />
                <h4 className="font-bold text-emerald-950 text-base">ধন্যবাদ! আপনার বার্তাটি পৌঁছেছে।</h4>
                <p className="text-xs text-stone-600">আমরা শীঘ্রই আপনার প্রদত্ত নম্বরে যোগাযোগ করব।</p>
                <button
                  onClick={() => setSent(false)}
                  className="mt-3 text-xs text-emerald-800 font-semibold underline cursor-pointer"
                >
                  আরেকটি বার্তা লিখুন
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">আপনার নাম *</label>
                    <input
                      type="text"
                      required
                      placeholder="পূর্ণ নাম লিখুন"
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700">মোবাইল নম্বর *</label>
                    <input
                      type="tel"
                      required
                      placeholder="০১৭১১-XXXXXX"
                      value={formState.phone}
                      onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">বিষয় *</label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: ভর্তি অনুসন্ধান / দান / পরামর্শ"
                    value={formState.subject}
                    onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">আপনার বার্তা *</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="বিস্তারিত লিখুন..."
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold py-3 px-6 rounded-xl transition cursor-pointer flex items-center justify-center gap-2 text-sm shadow"
                >
                  <Send className="w-4 h-4 text-amber-300" />
                  <span>বার্তা পাঠান</span>
                </button>
              </form>
            )}
          </div>

          {/* Location & Directions Map Box */}
          <div className="bg-stone-50 rounded-3xl p-6 border border-stone-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-emerald-950 text-sm">
                <Compass className="w-5 h-5 text-emerald-700" />
                <span>মাদ্রাসায় আসার দিকনির্দেশনা (Location Guide)</span>
              </div>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent('Dimla, Nilphamari, Bangladesh')}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-emerald-800 font-semibold flex items-center gap-1 hover:underline"
              >
                <span>গুগল ম্যাপে দেখুন</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              নীলফামারী জেলার ডিমলা উপজেলা সদর থেকে ছোটখাতা চৌপথি বাজার সংলগ্ন মাদ্রাসার অবস্থান। ডিমলা বাজার থেকে সরাসরি অটো বা রিকশাযোগে ছোটখাতা চৌপথি মোড়ে নামলেই মাদ্রাসার তোরণ ও সুদৃশ্য ভবন দেখতে পাবেন।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
