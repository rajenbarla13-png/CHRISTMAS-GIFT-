import React from 'react';
import { Gift, Heart, Home, Play, Volume2, VolumeX } from 'lucide-react';
import { AppTab } from '../types/christmas';

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  coins: number;
  musicOn: boolean;
  onToggleMusic: () => void;
}

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  mobileLabel: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', mobileLabel: 'Home', Icon: Home },
  { id: 'play', label: 'Play & Room', mobileLabel: 'Play', Icon: Play },
  { id: 'ideas', label: '1,000+ Love & Gifts', mobileLabel: '1,000+ Love', Icon: Heart },
  { id: 'create', label: 'Create Gift', mobileLabel: 'Create', Icon: Gift },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onSelectTab,
  coins,
  musicOn,
  onToggleMusic,
}) => {
  return (
    <>
      {/* Desktop & Mobile Top Header (3-zone contract, <=52px mobile height) */}
      <header className="sticky top-0 z-30 border-b border-rose-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-13 md:h-16 max-w-6xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="font-display text-lg md:text-xl font-bold tracking-tight text-rose-950 whitespace-nowrap shrink-0 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-rose-600 rounded"
          >
            Christmas Mystery Gifts
          </button>

          {/* Zone 2: Clean Typography Nav Links (Desktop) */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-rose-800"
            aria-label="Main navigation"
          >
            {NAV_ITEMS.map(({ id, label }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectTab(id)}
                  className={`py-2 whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-rose-600 ${
                    isActive
                      ? 'border-rose-600 text-rose-950 font-semibold'
                      : 'border-transparent hover:text-rose-950 hover:border-rose-300'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Wallet + Music Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs sm:text-sm font-medium text-rose-900 whitespace-nowrap shrink-0 font-mono-num">
              {coins} Coins
            </span>
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={musicOn ? 'Mute festive music' : 'Play festive music'}
              className="min-h-[40px] min-w-[40px] px-3 py-2 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-900 text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-rose-600"
            >
              {musicOn ? (
                <Volume2 className="w-4 h-4 text-rose-600" />
              ) : (
                <VolumeX className="w-4 h-4 text-rose-500" />
              )}
              <span className="hidden sm:inline">{musicOn ? 'Sound On' : 'Sound Off'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Thumb Navigation Bar (4 items, store removed) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-rose-200 bg-white/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-4 items-center h-14">
          {NAV_ITEMS.map(({ id, mobileLabel, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-rose-600 ${
                  isActive
                    ? 'text-rose-600 font-semibold'
                    : 'text-rose-800/75 hover:text-rose-950'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] leading-tight whitespace-nowrap truncate max-w-[74px]">
                  {mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
