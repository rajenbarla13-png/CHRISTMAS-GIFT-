import React from 'react';
import { ANIME_CHARACTERS } from '../types/christmas';

const SNOWFLAKES = [
  { left: '3%', size: 13, duration: '9.5s', delay: '0s', color: '#ffffff' },
  { left: '9%', size: 11, duration: '11.5s', delay: '-3s', color: '#f472b6' },
  { left: '16%', size: 14, duration: '10.2s', delay: '-6s', color: '#ffffff' },
  { left: '23%', size: 10, duration: '12.5s', delay: '-1.5s', color: '#fda4af' },
  { left: '31%', size: 13, duration: '9.8s', delay: '-4.2s', color: '#ffffff' },
  { left: '39%', size: 12, duration: '11.1s', delay: '-7.8s', color: '#f472b6' },
  { left: '47%', size: 14, duration: '10.5s', delay: '-2.1s', color: '#fde68a' },
  { left: '54%', size: 11, duration: '12.8s', delay: '-5.5s', color: '#ffffff' },
  { left: '62%', size: 13, duration: '9.4s', delay: '-8.3s', color: '#fbcfe8' },
  { left: '70%', size: 12, duration: '11.4s', delay: '-3.7s', color: '#ffffff' },
  { left: '78%', size: 14, duration: '10.8s', delay: '-6.4s', color: '#f472b6' },
  { left: '86%', size: 10, duration: '12.1s', delay: '-1.1s', color: '#ffffff' },
  { left: '93%', size: 13, duration: '9.9s', delay: '-4.9s', color: '#fda4af' },
];

// Pink mixed with white snow rain streaks flying diagonally
const SNOW_RAIN_STREAKS = [
  { left: '5%', height: 26, duration: '4.2s', delay: '0s', gradient: 'from-transparent via-pink-300/80 to-white' },
  { left: '14%', height: 22, duration: '3.8s', delay: '-1.4s', gradient: 'from-transparent via-white/90 to-pink-200' },
  { left: '22%', height: 30, duration: '4.5s', delay: '-2.8s', gradient: 'from-transparent via-rose-300/80 to-white' },
  { left: '32%', height: 24, duration: '3.9s', delay: '-0.7s', gradient: 'from-transparent via-white/90 to-rose-200' },
  { left: '41%', height: 28, duration: '4.3s', delay: '-3.1s', gradient: 'from-transparent via-pink-400/75 to-white' },
  { left: '51%', height: 22, duration: '3.7s', delay: '-1.9s', gradient: 'from-transparent via-white/95 to-pink-300' },
  { left: '60%', height: 27, duration: '4.4s', delay: '-2.2s', gradient: 'from-transparent via-pink-300/85 to-white' },
  { left: '69%', height: 24, duration: '4.0s', delay: '-0.5s', gradient: 'from-transparent via-white/90 to-rose-200' },
  { left: '77%', height: 29, duration: '4.6s', delay: '-3.5s', gradient: 'from-transparent via-rose-300/80 to-white' },
  { left: '85%', height: 23, duration: '3.6s', delay: '-1.1s', gradient: 'from-transparent via-white/90 to-pink-200' },
  { left: '94%', height: 26, duration: '4.1s', delay: '-2.6s', gradient: 'from-transparent via-pink-400/75 to-white' },
];

const FAIRY_BULBS = [
  '#F43F5E',
  '#FBBF24',
  '#FB7185',
  '#FEF08A',
  '#E11D48',
  '#F59E0B',
  '#F472B6',
  '#FDE047',
  '#E11D48',
  '#FBBF24',
  '#FB7185',
  '#FEF08A',
];

const FLYING_SLOTS = [
  { charIdx: 10, top: '14%', dir: 'right', duration: '24s', delay: '-2s', size: 62 },
  { charIdx: 11, top: '28%', dir: 'left', duration: '28s', delay: '-10s', size: 58 },
  { charIdx: 12, top: '46%', dir: 'right', duration: '30s', delay: '-16s', size: 64 },
  { charIdx: 13, top: '64%', dir: 'left', duration: '26s', delay: '-6s', size: 58 },
  { charIdx: 14, top: '78%', dir: 'right', duration: '29s', delay: '-20s', size: 60 },
];

export const SnowfallBackdrop: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Warm Christmas Bokeh Glow Corners */}
      <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-pink-200/35 blur-3xl" />
      <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-amber-200/30 blur-3xl" />
      <div className="absolute -bottom-24 left-1/4 w-96 h-96 rounded-full bg-rose-200/30 blur-3xl" />

      {/* Top Glowing Fairy Lights Garland */}
      <div className="absolute top-0 left-0 right-0 flex justify-between px-4 sm:px-10 opacity-85">
        {FAIRY_BULBS.map((color, idx) => (
          <div key={idx} className="flex flex-col items-center">
            <div className="w-px h-3 bg-rose-300/70" />
            <div
              className="w-2.5 h-3.5 rounded-full animate-fairy-twinkle"
              style={{
                backgroundColor: color,
                boxShadow: `0 0 12px 3px ${color}`,
                animationDelay: `${(idx % 5) * 0.45}s`,
              }}
            />
          </div>
        ))}
      </div>

      {/* Pink Mixed White Snow Rain Flying */}
      {SNOW_RAIN_STREAKS.map((streak, idx) => (
        <div
          key={`rain-${idx}`}
          className={`absolute -top-10 w-0.5 rounded-full bg-gradient-to-b ${streak.gradient} animate-snow-rain`}
          style={{
            left: streak.left,
            height: `${streak.height}px`,
            animationDuration: streak.duration,
            animationDelay: streak.delay,
          }}
        />
      ))}

      {/* Pink & White Snowflakes */}
      {SNOWFLAKES.map((flake, idx) => (
        <div
          key={`flake-${idx}`}
          className="absolute -top-6 animate-snow"
          style={{
            left: flake.left,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        >
          <svg
            width={flake.size}
            height={flake.size}
            viewBox="0 0 24 24"
            fill="none"
            className="drop-shadow-sm"
          >
            <path
              d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"
              stroke={flake.color}
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          </svg>
        </div>
      ))}

      {/* Anime Chibi Characters Flying Gently in Background Sky */}
      {FLYING_SLOTS.map((slot, idx) => {
        const char = ANIME_CHARACTERS[slot.charIdx % ANIME_CHARACTERS.length];
        return (
          <div
            key={`fly-${idx}`}
            className={`absolute ${
              slot.dir === 'right' ? 'animate-fly-right' : 'animate-fly-left'
            }`}
            style={{
              top: slot.top,
              animationDuration: slot.duration,
              animationDelay: slot.delay,
            }}
          >
            <div
              className="rounded-full p-1 bg-gradient-to-tr from-pink-300/80 via-white/90 to-amber-200/80 shadow-md"
              style={{ width: slot.size, height: slot.size }}
            >
              <img
                src={char.image}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-cover bg-white"
              />
            </div>
          </div>
        );
      })}

      {/* Festive Christmas Pine Tree Silhouettes & Floating Gift Accents */}
      <div className="hidden lg:block absolute bottom-10 right-8 opacity-25">
        <svg width="96" height="120" viewBox="0 0 96 120" fill="none">
          <polygon points="48,10 18,54 78,54" fill="#15803D" />
          <polygon points="48,32 12,80 84,80" fill="#166534" />
          <polygon points="48,54 6,104 90,104" fill="#14532D" />
          <rect x="41" y="104" width="14" height="14" rx="2" fill="#92400E" />
          <circle cx="48" cy="10" r="6" fill="#FDE047" />
          <circle cx="36" cy="48" r="4" fill="#FB7185" />
          <circle cx="58" cy="70" r="4" fill="#FDE047" />
          <circle cx="30" cy="92" r="4" fill="#F472B6" />
        </svg>
      </div>

      <div className="hidden lg:block absolute top-28 right-10 animate-float-gentle opacity-25">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="#E11D48">
          <path d="M12 21s-7.5-4.35-9.5-8.9C1.1 8.9 3.1 5 6.8 5c2.1 0 3.7 1.1 5.2 2.8C13.5 6.1 15.1 5 17.2 5c3.7 0 5.7 3.9 4.3 7.1C19.5 16.65 12 21 12 21z" />
        </svg>
      </div>

      <div
        className="hidden lg:block absolute bottom-24 left-8 animate-float-gentle opacity-22"
        style={{ animationDelay: '-2s' }}
      >
        <svg width="56" height="56" viewBox="0 0 48 48" fill="none">
          <rect x="6" y="16" width="36" height="26" rx="4" fill="#FB7185" />
          <rect x="4" y="12" width="40" height="8" rx="3" fill="#E11D48" />
          <rect x="21" y="12" width="6" height="30" fill="#FBBF24" />
        </svg>
      </div>
    </div>
  );
};
