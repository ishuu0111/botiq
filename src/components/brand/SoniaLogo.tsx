import React from "react";

interface SoniaLogoProps {
  compact?: boolean;
  darkText?: boolean;
  className?: string;
}

/**
 * Logo B: Heritage Peacock Feather & Maggam Needle Crest
 * Crafted in antique gold & bridal ruby for SONIA BOTIQ, Vizianagaram.
 */
export function SoniaLogo({ compact = false, darkText = true, className = "" }: SoniaLogoProps) {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width={compact ? 40 : 48}
        height={compact ? 40 : 48}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Sonia Botiq Crest"
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <linearGradient id="sbGoldGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D4A437" />
            <stop offset="50%" stopColor="#B8860B" />
            <stop offset="100%" stopColor="#855E08" />
          </linearGradient>
        </defs>

        <circle cx="32" cy="32" r="29" fill="#FFFDF8" stroke="url(#sbGoldGrad)" strokeWidth="2" />
        <circle
          cx="32"
          cy="32"
          r="25"
          stroke="url(#sbGoldGrad)"
          strokeWidth="0.9"
          strokeDasharray="2 2.5"
          opacity="0.75"
        />

        <circle cx="32" cy="6.5" r="2" fill="#8B1E3F" />

        {/* Peacock Plume Arch */}
        <path
          d="M21 44C17 35 19 22 30 16C36 12.8 43 15 44 21C45 27 39 32 33 31C28.5 30.2 26.5 26 29 22.5C31 19.8 35 20.5 36 23"
          stroke="#0F4C45"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Peacock Eye Jewel */}
        <ellipse cx="33" cy="23.5" rx="3.4" ry="2.4" fill="#8B1E3F" />

        {/* Maggam Needle Crossing the Crest */}
        <path d="M17 47L46 18" stroke="url(#sbGoldGrad)" strokeWidth="1.9" strokeLinecap="round" />
        <ellipse
          cx="44.2"
          cy="19.8"
          rx="1.2"
          ry="2.6"
          transform="rotate(45 44.2 19.8)"
          stroke="#8B1E3F"
          strokeWidth="1"
          fill="#FFFDF8"
        />

        {/* Flowing Silk Thread */}
        <path
          d="M44.5 19.5C50 24 49 36 39 42C30 47.2 21 45 17 47"
          stroke="url(#sbGoldGrad)"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-serif-editorial text-xl sm:text-2xl font-bold tracking-[0.14em] ${
            darkText ? "text-[#68122D]" : "text-[#F7E7B4]"
          }`}
        >
          SONIA BOTIQ
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[10px] sm:text-[11px] tracking-[0.2em] uppercase font-medium ${
              darkText ? "text-[#7A6A58]" : "text-[#E5D7B8]"
            }`}
          >
            Vizianagaram • Tailoring &amp; Maggam
          </span>
        )}
      </div>
    </div>
  );
}
