import React from "react";

export default function NoolamLogo({ compact = false }) {
  return (
    <span className="group inline-flex items-center gap-2.5 select-none">
      {/* Bespoke Gold Zari & Loom Crest */}
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-8 w-8 shrink-0 transition-transform duration-300 ease-out group-hover:scale-105 sm:h-9 sm:w-9"
      >
        <defs>
          <linearGradient id="noolam-zari-gold" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#F5B731" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="noolam-zari-soft" x1="10" y1="8" x2="30" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.8" />
          </linearGradient>
        </defs>

        {/* Outer zari ring */}
        <circle
          cx="20"
          cy="20"
          r="17.5"
          stroke="url(#noolam-zari-gold)"
          strokeWidth="1.2"
          strokeOpacity="0.85"
        />

        {/* Inner temple-border diamond frame */}
        <path
          d="M20 4.5L35.5 20L20 35.5L4.5 20L20 4.5Z"
          stroke="url(#noolam-zari-soft)"
          strokeWidth="0.9"
          strokeOpacity="0.55"
        />

        {/* Interlocking silk threads forming a stylized 'N' & loom shuttle */}
        <path
          d="M13 27.5V12.5C13 12.5 17.2 19.5 20 22.8C22.8 26.1 27 27.5 27 27.5V12.5"
          stroke="url(#noolam-zari-gold)"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Cross-weft flowing silk ribbon */}
        <path
          d="M10.5 20.5C13.8 17.2 17.5 17.5 20 20C22.5 22.5 26.2 22.8 29.5 19.5"
          stroke="#FEF3C7"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeOpacity="0.9"
        />

        {/* Signature silk droplet accent at base */}
        <path
          d="M20 27.5C20 27.5 22.2 30.2 22.2 31.8C22.2 33 21.2 34 20 34C18.8 34 17.8 33 17.8 31.8C17.8 30.2 20 27.5 20 27.5Z"
          fill="url(#noolam-zari-gold)"
        />
      </svg>

      {/* Wordmark & Tagline */}
      <span className="flex flex-col items-start leading-none">
        <span
          className="text-base font-semibold tracking-[0.22em] text-white transition-colors duration-200 group-hover:text-amber-100 sm:text-lg"
          style={{ fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif" }}
        >
          NOOLAM
        </span>
        {!compact && (
          <span className="mt-0.5 text-[7.5px] font-medium uppercase tracking-[0.28em] text-amber-200/85">
            Kanjivaram Silks
          </span>
        )}
      </span>
    </span>
  );
}
