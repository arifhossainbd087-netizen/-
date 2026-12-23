import React, { useState } from 'react';
import { loginWithGoogle, logoutAdmin } from '../services/firebase';
import { isUserAuthorizedAdmin, ensureSuperAdminDocument } from '../services/db';
import { Lock, ShieldAlert, X } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (email: string, isSuper: boolean) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError(null);
      const user = await loginWithGoogle();

      // If user closed the popup or denied permission
      if (!user || !user.email) {
        setError('লগইন সম্পন্ন করা যায়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।');
        return;
      }

      // Verify email verification status
      if (user.emailVerified !== true) {
        await logoutAdmin();
        setError('আপনার প্রশাসনিক অনুমতি নেই।');
        return;
      }

      // Check whether this authenticated user is an authorized administrator
      const isAuthorized = await isUserAuthorizedAdmin(user.email, user.uid);

      if (!isAuthorized) {
        await logoutAdmin();
        setError('আপনার প্রশাসনিক অনুমতি নেই।');
        return;
      }

      const cleanEmail = user.email.toLowerCase();
      const isSuper = cleanEmail === 'arifislam9696@gmail.com';

      if (isSuper) {
        await ensureSuperAdminDocument(cleanEmail, user.uid);
      }

      onSuccess(cleanEmail, isSuper);
      onClose();
    } catch (err: any) {
      const errCode = err?.code || '';
      const errMsg = typeof err?.message === 'string' ? err.message : '';

      if (
        errCode === 'auth/user-cancelled' ||
        errCode === 'auth/popup-closed-by-user' ||
        errCode === 'auth/cancelled-popup-request' ||
        errMsg.includes('auth/user-cancelled') ||
        errMsg.includes('popup-closed-by-user')
      ) {
        setError('লগইন উইন্ডো বাতিল করা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।');
      } else if (errCode === 'auth/popup-blocked') {
        setError('ব্রাউজার লগইন পপআপ ব্লক করেছে। অনুগ্রহ করে ব্রাউজার সেটিংসে পপআপ অনুমোদিত করুন।');
      } else {
        console.warn('Google login issue:', errMsg);
        setError('গুগল লগইন সম্পন্ন করা যায়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border-2 border-emerald-600 animate-in zoom-in-95 duration-200">
        <div className="bg-[#044e3b] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-amber-300" />
            <h3 className="font-bold text-base">মাদ্রাসা প্রশাসনিক প্যানেল লগইন</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="p-1 rounded-full hover:bg-emerald-800 text-white cursor-pointer transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-800 border-2 border-amber-400 flex items-center justify-center mx-auto shadow-md">
            <Lock className="w-8 h-8 text-emerald-800" />
          </div>

          <div className="space-y-1.5">
            <h4 className="font-bold text-base text-emerald-950">
              নিরাপদ এডমিন অথেনটিকেশন
            </h4>
            <p className="text-xs font-semibold text-emerald-900 bg-emerald-50 py-1.5 px-3 rounded-lg border border-emerald-200 inline-block">
              শুধুমাত্র অনুমোদিত প্রশাসক প্রবেশ করতে পারবেন।
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2 text-left font-medium">
              <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2">
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full bg-white hover:bg-stone-50 text-stone-800 font-semibold py-3 px-4 rounded-xl border-2 border-stone-300 hover:border-emerald-600 shadow-sm transition flex items-center justify-center gap-3 text-xs sm:text-sm cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{loading ? 'যাচাই করা হচ্ছে...' : 'গুগল দিয়ে সাইন ইন করুন (Sign in with Google)'}</span>
            </button>
          </div>

          <p className="text-[11px] text-stone-400 pt-2 border-t border-stone-100">
            প্রতিষ্ঠানের ডাটা সুরক্ষার জন্য ফায়ারবেস অথেনটিকেশন দ্বারা সংরক্ষিত।
          </p>
        </div>
      </div>
    </div>
  );
};
