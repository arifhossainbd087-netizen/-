import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  lightText?: boolean;
}

export const MadrasaLogo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  showText = false,
  lightText = false
}) => {
  const sizeMap = {
    sm: 'w-9 h-9',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* SVG Emblem */}
      <div className={`relative flex-shrink-0 ${sizeMap[size]}`}>
        <svg
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-md select-none"
        >
          {/* Outer Islamic 8-Pointed Star / Medallion Border */}
          <circle cx="60" cy="60" r="56" fill="#044e3b" stroke="#d97706" strokeWidth="2.5" />
          <circle cx="60" cy="60" r="51" fill="#065f46" stroke="#fbbf24" strokeWidth="1" strokeDasharray="3 2" />

          {/* Golden Dome & Minaret Silhouette in background */}
          <path
            d="M60 22 C52 32 44 38 44 48 L76 48 C76 38 68 32 60 22 Z"
            fill="#f59e0b"
            opacity="0.9"
          />
          <path
            d="M60 16 L60 22 M57 19 L63 19"
            stroke="#fbbf24"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Left minaret */}
          <path d="M36 34 L36 48 L40 48 L40 34 C40 31 38 29 38 29 C38 29 36 31 36 34 Z" fill="#d97706" />
          {/* Right minaret */}
          <path d="M80 34 L80 48 L84 48 L84 34 C84 31 82 29 82 29 C82 29 80 31 80 34 Z" fill="#d97706" />

          {/* Open Quran on Rehal (Stand) */}
          <g transform="translate(60, 68)">
            {/* Wooden Rehal Stand */}
            <path d="M-18 16 L18 34 M18 16 L-18 34" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
            <path d="M-14 26 L14 26" stroke="#b45309" strokeWidth="2" />

            {/* Left Page of Quran */}
            <path
              d="M0 8 C-10 4 -24 3 -30 9 C-31 16 -30 24 -29 27 C-21 21 -9 22 0 25 Z"
              fill="#fffbeb"
              stroke="#d97706"
              strokeWidth="1.2"
            />
            {/* Right Page of Quran */}
            <path
              d="M0 8 C10 4 24 3 30 9 C31 16 30 24 29 27 C21 21 9 22 0 25 Z"
              fill="#fffbeb"
              stroke="#d97706"
              strokeWidth="1.2"
            />
            {/* Quran Center Line */}
            <line x1="0" y1="8" x2="0" y2="25" stroke="#92400e" strokeWidth="1.5" />

            {/* Quran Calligraphy Lines */}
            <line x1="-24" y1="13" x2="-6" y2="13" stroke="#047857" strokeWidth="1" strokeLinecap="round" />
            <line x1="-25" y1="17" x2="-6" y2="17" stroke="#047857" strokeWidth="1" strokeLinecap="round" />
            <line x1="-23" y1="21" x2="-7" y2="21" stroke="#047857" strokeWidth="1" strokeLinecap="round" />

            <line x1="6" y1="13" x2="24" y2="13" stroke="#047857" strokeWidth="1" strokeLinecap="round" />
            <line x1="6" y1="17" x2="25" y2="17" stroke="#047857" strokeWidth="1" strokeLinecap="round" />
            <line x1="7" y1="21" x2="23" y2="21" stroke="#047857" strokeWidth="1" strokeLinecap="round" />
          </g>

          {/* Radiating Islamic Light Arc */}
          <path
            d="M26 62 A38 38 0 0 1 94 62"
            stroke="#fbbf24"
            strokeWidth="1"
            strokeDasharray="2 4"
            fill="none"
          />

          {/* Golden Crescent & Star at top */}
          <path
            d="M60 30 A5 5 0 1 1 57 39 A6 6 0 1 0 60 30"
            fill="#fef08a"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className={`font-bold leading-tight tracking-normal text-sm sm:text-base ${lightText ? 'text-white' : 'text-emerald-950'}`}>
            ছোটখাতা চৌপথি দারুস সুন্নাহ
          </span>
          <span className={`text-xs sm:text-sm font-medium ${lightText ? 'text-amber-300' : 'text-amber-700'}`}>
            কেরাতুল কোরআন হাফিজিয়া মাদ্রাসা
          </span>
          <span className={`text-[10px] sm:text-xs tracking-wider opacity-80 ${lightText ? 'text-emerald-100' : 'text-emerald-800'}`}>
            ডিমলা, নীলফামারী, বাংলাদেশ
          </span>
        </div>
      )}
    </div>
  );
};
