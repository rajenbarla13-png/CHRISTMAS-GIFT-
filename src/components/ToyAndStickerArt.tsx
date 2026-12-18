import React from 'react';
import { Gift } from 'lucide-react';
import { BowColor, WrappingPattern } from '../types/christmas';

export const GiftToyIllustration: React.FC<{ toyId: string; className?: string }> = ({
  toyId,
  className = 'w-14 h-14',
}) => {
  switch (toyId) {
    case 'teddy-jewelry-set':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Open pink velvet luxury jewelry + teddy box */}
          <rect x="6" y="24" width="52" height="32" rx="7" fill="#BE123C" stroke="#FDE047" strokeWidth="2" />
          <rect x="10" y="28" width="44" height="24" rx="5" fill="#FFF1F5" />
          {/* Mini Blush Teddy on left */}
          <circle cx="20" cy="33" r="4" fill="#FDA4AF" />
          <circle cx="30" cy="33" r="4" fill="#FDA4AF" />
          <circle cx="25" cy="40" r="8" fill="#FB7185" />
          <circle cx="22.5" cy="39" r="1.2" fill="#3A1220" />
          <circle cx="27.5" cy="39" r="1.2" fill="#3A1220" />
          <circle cx="25" cy="42" r="2.8" fill="#FFE4E6" />
          {/* Necklace arc & pendant on top-right */}
          <path d="M36 30c3 7 11 7 14 0" stroke="#F59E0B" strokeWidth="2" fill="none" />
          <path
            d="M43 35c-2.5 0-4 2-2.8 4.4C41 41 43 42.5 43 42.5s2-1.5 2.8-3.1C47 37 45.5 35 43 35z"
            fill="#E11D48"
            stroke="#FBBF24"
            strokeWidth="1"
          />
          {/* Heart Earrings on bottom-right */}
          <circle cx="39" cy="46" r="2.2" fill="#F43F5E" stroke="#F59E0B" strokeWidth="1" />
          <circle cx="47" cy="46" r="2.2" fill="#F43F5E" stroke="#F59E0B" strokeWidth="1" />
          {/* Top sparkle crown */}
          <polygon points="32,8 34,14 40,15 35,19 36,24 32,21 28,24 29,19 24,15 30,14" fill="#FBBF24" />
        </svg>
      );
    case 'pearl-earrings':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Pair of Rose-Gold Heart Earrings */}
          <path d="M22 14a4 4 0 014 4v6" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="26" cy="26" r="3" fill="#FFF1F5" stroke="#F59E0B" strokeWidth="2" />
          <path
            d="M26 48s-8-4.8-9.5-9.8c-1-3.8 1.5-7.2 5.1-7.2 2 0 3.6 1.1 4.4 2.7.8-1.6 2.4-2.7 4.4-2.7 3.6 0 6.1 3.4 5.1 7.2C34 43.2 26 48 26 48z"
            fill="#E11D48"
            stroke="#FDE047"
            strokeWidth="2"
          />
          <path d="M40 16a4 4 0 014 4v6" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="44" cy="28" r="3" fill="#FFF1F5" stroke="#F59E0B" strokeWidth="2" />
          <path
            d="M44 50s-8-4.8-9.5-9.8c-1-3.8 1.5-7.2 5.1-7.2 2 0 3.6 1.1 4.4 2.7.8-1.6 2.4-2.7 4.4-2.7 3.6 0 6.1 3.4 5.1 7.2C52 45.2 44 50 44 50z"
            fill="#FB7185"
            stroke="#FDE047"
            strokeWidth="2"
          />
          <circle cx="15" cy="18" r="2" fill="#FBBF24" />
          <circle cx="52" cy="14" r="2" fill="#FBBF24" />
        </svg>
      );
    case 'heart-necklace':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Golden Chain & Glowing Heart Pendant */}
          <path
            d="M14 10c4 16 12 24 18 24s14-8 18-24"
            stroke="#F59E0B"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="2 4"
          />
          <circle cx="32" cy="34" r="3" fill="#FDE047" stroke="#D97706" strokeWidth="1.5" />
          <path
            d="M32 56s-13-7.5-15.5-15.5c-1.8-6 2.2-11.5 8-11.5 3.4 0 6 1.8 7.5 4.4 1.5-2.6 4.1-4.4 7.5-4.4 5.8 0 9.8 5.5 8 11.5C45 48.5 32 56 32 56z"
            fill="#E11D48"
            stroke="#FDE047"
            strokeWidth="2.5"
          />
          <path d="M26 39l3-3 3 3" stroke="#FFF1F2" strokeWidth="2" strokeLinecap="round" />
          <circle cx="18" cy="24" r="2.2" fill="#FDE047" />
          <circle cx="47" cy="22" r="2.2" fill="#FB7185" />
        </svg>
      );
    case 'blush-teddy':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="8" fill="#FDA4AF" />
          <circle cx="44" cy="20" r="8" fill="#FDA4AF" />
          <circle cx="32" cy="30" r="15" fill="#FB7185" />
          <ellipse cx="32" cy="48" rx="14" ry="12" fill="#F43F5E" />
          <circle cx="32" cy="33" r="6" fill="#FFE4E6" />
          <circle cx="26" cy="27" r="2.2" fill="#3A1220" />
          <circle cx="38" cy="27" r="2.2" fill="#3A1220" />
          <polygon points="22,18 32,4 42,18" fill="#E11D48" />
          <circle cx="32" cy="4" r="3" fill="#FDE047" />
          <rect x="20" y="16" width="24" height="4" rx="2" fill="#FFFFFF" />
          <circle cx="32" cy="44" r="3.5" fill="#FBBF24" />
        </svg>
      );
    case 'snow-globe':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="29" r="21" fill="#FFF1F5" stroke="#F43F5E" strokeWidth="2.5" />
          <polygon points="32,16 22,36 42,36" fill="#16A34A" />
          <circle cx="32" cy="15" r="2.5" fill="#FBBF24" />
          <circle cx="23" cy="22" r="2" fill="#FB7185" />
          <circle cx="41" cy="25" r="2" fill="#FBBF24" />
          <circle cx="26" cy="30" r="1.5" fill="#FFFFFF" />
          <path d="M16 47h32l4 9H12l4-9z" fill="#BE123C" />
          <rect x="18" y="45" width="28" height="4" rx="2" fill="#FBBF24" />
        </svg>
      );
    case 'velvet-heart':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path
            d="M32 54s-20-11.5-24-23.5C4.5 21 10.5 11 20 11c5.2 0 9.4 2.8 12 7 2.6-4.2 6.8-7 12-7 9.5 0 15.5 10 12 19.5C52 42.5 32 54 32 54z"
            fill="#E11D48"
            stroke="#FBBF24"
            strokeWidth="2.5"
          />
          <circle cx="24" cy="25" r="2.5" fill="#FDE047" />
          <circle cx="40" cy="25" r="2.5" fill="#FDE047" />
          <path d="M27 33c3 3 7 3 10 0" stroke="#FFF1F2" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'chibi-keychain':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="11" r="6" stroke="#F59E0B" strokeWidth="3" />
          <line x1="32" y1="17" x2="32" y2="23" stroke="#F59E0B" strokeWidth="3" />
          <circle cx="32" cy="39" r="16" fill="#9333EA" stroke="#FDE047" strokeWidth="2.5" />
          <circle cx="32" cy="39" r="10" fill="#FCE7F3" />
          <circle cx="28" cy="38" r="2" fill="#3A1220" />
          <circle cx="36" cy="38" r="2" fill="#3A1220" />
          <path d="M29 43c2 2 4 2 6 0" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'cocoa-reindeer':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M20 12l4 10M44 12l-4 10" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="30" r="14" fill="#D97706" />
          <circle cx="32" cy="33" r="4" fill="#E11D48" />
          <circle cx="26" cy="27" r="2" fill="#FFFFFF" />
          <circle cx="38" cy="27" r="2" fill="#FFFFFF" />
          <rect x="20" y="42" width="24" height="14" rx="4" fill="#FFF1F5" stroke="#E11D48" strokeWidth="2" />
          <path d="M44 45h4a3 3 0 010 6h-4" stroke="#E11D48" strokeWidth="2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <line x1="16" y1="52" x2="38" y2="26" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
          <polygon
            points="40,8 44,18 55,18 46,24 49,34 40,28 31,34 34,24 25,18 36,18"
            fill="#FBBF24"
            stroke="#E11D48"
            strokeWidth="2"
          />
          <circle cx="20" cy="22" r="2.5" fill="#FB7185" />
          <circle cx="48" cy="40" r="2.5" fill="#FB7185" />
        </svg>
      );
  }
};

export const WrappedAnimeBoxArt: React.FC<{
  pattern: WrappingPattern;
  bow: BowColor;
  label?: string;
  isWobbling?: boolean;
  className?: string;
}> = ({ pattern, bow, label = 'Tap to Open Gift', isWobbling = false, className = 'w-48 h-44' }) => {
  return (
    <div
      className={`relative rounded-3xl overflow-hidden flex flex-col items-center justify-center shadow-xl border-2 border-white/50 ${className} ${
        isWobbling ? 'animate-box-wobble' : ''
      }`}
      style={{
        backgroundColor: pattern.baseColor,
        backgroundImage: pattern.bgStyle,
        backgroundSize: pattern.bgSize,
      }}
    >
      {/* Vertical Ribbon */}
      <div
        className="absolute inset-y-0 w-6 shadow-sm"
        style={{
          backgroundColor: bow.ribbonHex,
          borderLeft: `2px solid ${bow.ribbonTrimHex}`,
          borderRight: `2px solid ${bow.ribbonTrimHex}`,
        }}
      />
      {/* Horizontal Ribbon */}
      <div
        className="absolute inset-x-0 h-6 shadow-sm"
        style={{
          backgroundColor: bow.ribbonHex,
          borderTop: `2px solid ${bow.ribbonTrimHex}`,
          borderBottom: `2px solid ${bow.ribbonTrimHex}`,
        }}
      />

      {/* Bow Knot Loops */}
      <svg
        viewBox="0 0 80 34"
        className="relative z-10 w-20 h-9 -mt-2 drop-shadow"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M38 18C26 4 8 6 12 18c3 9 20 7 26 2z"
          fill={bow.ribbonHex}
          stroke={bow.ribbonTrimHex}
          strokeWidth="2.5"
        />
        <path
          d="M42 18C54 4 72 6 68 18c-3 9-20 7-26 2z"
          fill={bow.ribbonHex}
          stroke={bow.ribbonTrimHex}
          strokeWidth="2.5"
        />
        <circle cx="40" cy="18" r="6.5" fill={bow.ribbonHex} stroke={bow.ribbonTrimHex} strokeWidth="2.5" />
      </svg>

      {/* Center Gift Badge */}
      <div className="relative z-10 w-12 h-12 rounded-2xl bg-black/25 backdrop-blur-xs border border-white/40 flex items-center justify-center text-white">
        <Gift className="w-7 h-7" />
      </div>

      {label && (
        <span className="relative z-10 mt-2 px-3 py-0.5 rounded-full bg-black/35 text-[11px] font-bold text-white tracking-wide drop-shadow">
          {label}
        </span>
      )}
    </div>
  );
};

export const AnimatedStickerArt: React.FC<{
  stickerId: string;
  className?: string;
}> = ({ stickerId, className = 'w-16 h-16' }) => {
  switch (stickerId) {
    case 'love-pulse':
      return (
        <div className={`relative flex items-center justify-center ${className}`}>
          <svg
            viewBox="0 0 64 64"
            className="w-full h-full animate-float-gentle"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M32 54s-19-11-23-22.5C5.5 22 11 12 20 12c5 0 9 2.7 12 6.8C35 14.7 39 12 44 12c9 0 14.5 10 11 19.5C51 43 32 54 32 54z"
              fill="#E11D48"
            />
            <path d="M22 25l10 10 10-10" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
            <circle cx="15" cy="14" r="3" fill="#FBBF24" className="animate-fairy-twinkle" />
            <circle cx="50" cy="14" r="3" fill="#F472B6" className="animate-fairy-twinkle" />
          </svg>
        </div>
      );
    case 'snowglobe-swirl':
      return (
        <div className={`relative flex items-center justify-center ${className}`}>
          <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
            <circle cx="32" cy="30" r="22" fill="#FFE4E6" stroke="#F59E0B" strokeWidth="2.5" />
            <polygon points="32,16 21,38 43,38" fill="#BE123C" />
            <circle cx="24" cy="22" r="2.2" fill="#FFFFFF" className="animate-fairy-twinkle" />
            <circle cx="40" cy="24" r="2.2" fill="#FBBF24" className="animate-fairy-twinkle" />
            <circle cx="32" cy="14" r="3" fill="#FDE047" />
            <rect x="20" y="48" width="24" height="7" rx="3" fill="#9F1239" />
          </svg>
        </div>
      );
    case 'bouncing-present':
      return (
        <div className={`relative flex items-center justify-center ${className}`}>
          <svg
            viewBox="0 0 64 64"
            className="w-full h-full animate-float-gentle"
            fill="none"
            aria-hidden="true"
          >
            <rect x="12" y="24" width="40" height="30" rx="5" fill="#E11D48" />
            <rect x="10" y="18" width="44" height="9" rx="4" fill="#FB7185" />
            <rect x="29" y="18" width="6" height="36" fill="#FDE047" />
            <circle cx="26" cy="13" r="5" stroke="#FDE047" strokeWidth="3" />
            <circle cx="38" cy="13" r="5" stroke="#FDE047" strokeWidth="3" />
          </svg>
        </div>
      );
    case 'star-shower':
      return (
        <div className={`relative flex items-center justify-center ${className}`}>
          <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
            <polygon
              points="32,8 38,23 54,23 41,32 46,48 32,39 18,48 23,32 10,23 26,23"
              fill="#FBBF24"
              className="animate-fairy-twinkle"
            />
            <circle cx="14" cy="14" r="3" fill="#FB7185" />
            <circle cx="52" cy="48" r="3.5" fill="#F472B6" />
          </svg>
        </div>
      );
    case 'kiss-ribbon':
      return (
        <div className={`relative flex items-center justify-center ${className}`}>
          <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
            <ellipse cx="24" cy="18" rx="9" ry="5" transform="rotate(-25 24 18)" fill="#16A34A" />
            <ellipse cx="40" cy="18" rx="9" ry="5" transform="rotate(25 40 18)" fill="#16A34A" />
            <circle cx="32" cy="21" r="4" fill="#E11D48" />
            <path
              d="M18 40c5-6 10-4 14 0 4-4 9-6 14 0-4 8-10 12-14 12s-10-4-14-12z"
              fill="#F43F5E"
            />
          </svg>
        </div>
      );
    case 'warm-hug':
      return (
        <div className={`relative flex items-center justify-center ${className}`}>
          <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
            <circle cx="32" cy="34" r="18" fill="#FB7185" />
            <circle cx="26" cy="30" r="2.2" fill="#3A1220" />
            <circle cx="38" cy="30" r="2.2" fill="#3A1220" />
            <path d="M27 38c3 3 7 3 10 0" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M12 36c6-4 10 2 10 6M52 36c-6-4-10 2-10 6" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'cocoa-cheers':
      return (
        <div className={`relative flex items-center justify-center ${className}`}>
          <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
            <rect x="16" y="26" width="28" height="24" rx="5" fill="#E11D48" />
            <path d="M44 31h6a4 4 0 010 10h-6" stroke="#E11D48" strokeWidth="3.5" />
            <ellipse cx="30" cy="26" rx="14" ry="4" fill="#78350F" />
            <circle cx="25" cy="25" r="3" fill="#FFFFFF" />
            <circle cx="34" cy="25" r="3" fill="#FFFFFF" />
            <path d="M24 14c0 4 4 4 4 8M34 12c0 4 4 4 4 8" stroke="#FB7185" strokeWidth="2.5" strokeLinecap="round" className="animate-float-gentle" />
          </svg>
        </div>
      );
    default:
      return (
        <div className={`relative flex items-center justify-center ${className}`}>
          <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
            <ellipse cx="32" cy="14" rx="14" ry="4" stroke="#FBBF24" strokeWidth="3" />
            <circle cx="32" cy="34" r="14" fill="#FFE4E6" stroke="#F43F5E" strokeWidth="2" />
            <path d="M10 34c6-10 14-6 14 4M54 34c-6-10-14-6-14 4" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
            <circle cx="27" cy="33" r="2" fill="#3A1220" />
            <circle cx="37" cy="33" r="2" fill="#3A1220" />
            <path d="M29 39c2 2 4 2 6 0" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );
  }
};
