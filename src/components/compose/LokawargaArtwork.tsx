import React from 'react';

/**
 * Logo LOKAWARGA: Atap rumah emas + siluet keluarga + gelombang emas
 */
export function LokawargaBrandMark({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 56" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {/* House roof & walls */}
      <path
        d="M8 25L32 7L56 25"
        stroke="#F6B737"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 21V40M49 21V40"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Family silhouettes inside house */}
      <circle cx="24.5" cy="24" r="3.4" fill="#FFFFFF" />
      <path d="M19.5 36C19.5 31.8 21.8 29.2 24.5 29.2C27.2 29.2 29.5 31.8 29.5 36" fill="#FFFFFF" />
      <circle cx="39.5" cy="24.8" r="3.2" fill="#FFFFFF" />
      <path d="M34.8 36C34.8 32 36.9 29.6 39.5 29.6C42.1 29.6 44.2 32 44.2 36" fill="#FFFFFF" />
      <circle cx="32" cy="27.8" r="2.4" fill="#F6B737" />
      <path d="M28.4 36.5C28.4 33.4 30 31.6 32 31.6C34 31.6 35.6 33.4 35.6 36.5" fill="#F6B737" />
      {/* Golden base swoop */}
      <path
        d="M6 42.5C16.5 37.5 36 49 58 37.5C50 47.5 29 50.5 6 42.5Z"
        fill="#F6B737"
      />
    </svg>
  );
}

/**
 * Ilustrasi Banner "Bersama Membangun Lingkungan" dengan papan RT 03 RW 05
 */
export function BannerGotongRoyongArt() {
  return (
    <svg viewBox="0 0 800 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full object-cover" aria-hidden="true">
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="800" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8FD0FA" />
          <stop offset="55%" stopColor="#CBEBFA" />
          <stop offset="100%" stopColor="#EBF8FD" />
        </linearGradient>
        <linearGradient id="hillGrad" x1="0" y1="180" x2="800" y2="280" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#72C63E" />
          <stop offset="100%" stopColor="#46A128" />
        </linearGradient>
      </defs>

      <rect width="800" height="280" fill="url(#skyGrad)" />
      {/* Soft Clouds */}
      <ellipse cx="140" cy="64" rx="70" ry="24" fill="#FFFFFF" fillOpacity="0.85" />
      <ellipse cx="185" cy="54" rx="45" ry="22" fill="#FFFFFF" fillOpacity="0.9" />
      <ellipse cx="520" cy="52" rx="60" ry="20" fill="#FFFFFF" fillOpacity="0.8" />
      <ellipse cx="565" cy="46" rx="40" ry="18" fill="#FFFFFF" fillOpacity="0.85" />

      {/* Background neighborhood houses */}
      <path d="M460 190V132L518 96L576 132V190H460Z" fill="#FCE7C8" />
      <path d="M450 135L518 92L586 135" stroke="#D96B27" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="492" y="148" width="22" height="24" rx="3" fill="#4BA3E3" />
      <rect x="530" y="148" width="20" height="42" rx="3" fill="#8B5A2B" />

      <path d="M620 190V118L690 78L760 118V190H620Z" fill="#FDE6C4" />
      <path d="M608 122L690 74L772 122" stroke="#C8531E" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="652" y="138" width="24" height="24" rx="3" fill="#4BA3E3" />

      {/* Lush green trees & grass */}
      <circle cx="420" cy="162" r="34" fill="#3B8E2C" />
      <circle cx="595" cy="148" r="38" fill="#348227" />
      <circle cx="775" cy="155" r="36" fill="#2E7622" />
      <path d="M0 195C160 175 340 190 520 185C660 181 740 175 800 182V280H0V195Z" fill="url(#hillGrad)" />

      {/* Road / pathway */}
      <path d="M350 280C410 230 500 205 640 195H740C650 220 600 250 580 280H350Z" fill="#D4D9DC" />

      {/* Left Citizen Volunteer (Blue Shirt & Cap) */}
      <ellipse cx="445" cy="128" rx="18" ry="20" fill="#F4C29F" />
      <path d="M425 120C426 105 462 105 465 120H425Z" fill="#134C8F" />
      <path d="M448 117L473 121" stroke="#0C3566" strokeWidth="4" strokeLinecap="round" />
      <path d="M412 162C412 149 426 144 445 144C464 144 478 149 478 162L485 232H405L412 162Z" fill="#1456A3" />
      {/* Trash bag */}
      <path d="M400 218C394 238 402 266 424 270C446 274 466 258 462 234C458 216 436 208 424 214L416 206L400 218Z" fill="#1F2937" />
      <circle cx="420" cy="212" r="8" fill="#FFFFFF" />

      {/* Right Citizen Volunteer (Hijab & Blue Shirt) */}
      <ellipse cx="600" cy="134" rx="22" ry="24" fill="#E8CFB8" />
      <ellipse cx="600" cy="134" rx="16" ry="18" fill="#F4C29F" />
      <path d="M578 134C578 112 622 112 622 134L626 160H574L578 134Z" fill="#E8CFB8" fillOpacity="0.92" />
      <ellipse cx="600" cy="135" rx="14" ry="16" fill="#F4C29F" />
      <path d="M566 172C566 157 580 152 600 152C620 152 634 157 634 172L640 245H560L566 172Z" fill="#1456A3" />
      <path d="M565 225C556 244 568 272 590 274C614 276 626 254 620 232L604 216H578L565 225Z" fill="#1E293B" />

      {/* Blue RT 03 RW 05 Street Sign */}
      <rect x="716" y="192" width="6" height="64" fill="#374151" />
      <rect x="670" y="136" width="98" height="58" rx="8" fill="#10427A" stroke="#FFFFFF" strokeWidth="3" />
      <text x="719" y="160" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
        RT 03
      </text>
      <text x="719" y="181" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
        RW 05
      </text>

      {/* Bottom warm gold wave accent */}
      <path d="M18 258C95 270 190 264 295 236C215 268 105 276 18 258Z" fill="#F5A623" />
    </svg>
  );
}

/**
 * Thumbnail mini untuk kartu Kerja Bakti Lingkungan
 */
export function KerjaBaktiThumbnailSvg() {
  return (
    <svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full object-cover" aria-hidden="true">
      <rect width="120" height="90" rx="12" fill="#DCEFE3" />
      <path d="M0 58C35 50 75 56 120 52V90H0V58Z" fill="#63B453" />
      <circle cx="24" cy="36" r="18" fill="#3B8E38" />
      <circle cx="96" cy="34" r="20" fill="#2E7D32" />
      <rect x="52" y="24" width="38" height="28" rx="4" fill="#F5E6D3" />
      <circle cx="44" cy="48" r="7" fill="#F4C29F" />
      <path d="M34 74L40 55H52L56 74H34Z" fill="#1464C2" />
      <circle cx="76" cy="49" r="7" fill="#F4C29F" />
      <path d="M67 74L71 56H83L87 74H67Z" fill="#E03B3B" />
    </svg>
  );
}
