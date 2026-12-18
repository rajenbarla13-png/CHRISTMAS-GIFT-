import React, { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Gift,
  Heart,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  ANIME_CHARACTERS,
  AppTab,
  COSTUME_AURAS,
  FESTIVE_STICKERS,
  GIFT_TOYS,
  PlayerProgress,
} from '../types/christmas';
import { LOVE_LIBRARY_1000 } from '../data/loveLibrary1000';
import { AnimatedStickerArt, GiftToyIllustration } from './ToyAndStickerArt';
import { festiveAudio } from '../utils/audio';

interface HomeSectionProps {
  progress: PlayerProgress;
  onNavigate: (tab: AppTab) => void;
  onOpenRoomRace: () => void;
  onOpenCoupleWorld: () => void;
  onOpenSampleGift: () => void;
  onClaimDailyJar: () => boolean;
}

export const HomeSection: React.FC<HomeSectionProps> = ({
  progress,
  onNavigate,
  onOpenRoomRace,
  onOpenCoupleWorld,
  onOpenSampleGift,
  onClaimDailyJar,
}) => {
  const activeChar =
    ANIME_CHARACTERS.find((c) => c.id === progress.equippedCharacter) || ANIME_CHARACTERS[0];
  const partnerChar =
    ANIME_CHARACTERS.find((c) => c.id === progress.partnerCharacter) || ANIME_CHARACTERS[2];
  const activeAura =
    COSTUME_AURAS.find((a) => a.id === progress.equippedCostume) || COSTUME_AURAS[0];
  const latestToy = GIFT_TOYS[0];

  const todayStr = new Date().toISOString().slice(0, 10);
  const dailyClaimed = progress.lastDailyJarDate === todayStr;

  const [dailyThought, setDailyThought] = useState(LOVE_LIBRARY_1000[0]);
  const [jarNotice, setJarNotice] = useState<string | null>(null);

  const handleTapLoveJar = () => {
    const nextIdx = Math.floor(Math.random() * LOVE_LIBRARY_1000.length);
    setDailyThought(LOVE_LIBRARY_1000[nextIdx]);
    const gotBonus = onClaimDailyJar();
    if (gotBonus) {
      festiveAudio.playPowerUp();
      setJarNotice('Daily Love Note opened! +3 bonus coins added to your wallet.');
    } else {
      festiveAudio.playStar();
      setJarNotice('Fresh note drawn from 1,100+ Love Thoughts & Gifts.');
    }
  };

  return (
    <div className="space-y-10">
      {/* Main Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Editorial Welcome & Primary Action */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-rose-200/80 bg-white/95 p-6 sm:p-8 shadow-sm">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-rose-700">
              <span>Room Gift Race</span>
              <span aria-hidden="true">·</span>
              <span>1,100+ Love Thoughts &amp; Gifts</span>
              <span aria-hidden="true">·</span>
              <span>Voice Notes &amp; Songs</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-rose-950 leading-[1.12] [text-wrap:balance]">
              Race for Mystery Gifts &amp; Send Voice, Song &amp; Love Cards
            </h1>

            <p className="text-base sm:text-lg text-rose-900/80 leading-relaxed max-w-xl">
              Run around the Christmas Room to find hidden gifts first, spend time together in
              the snowy Couple Open World, pick from 1,100+ love thoughts and shayari, and send
              voice messages with festive songs.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenRoomRace}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors shadow-sm focus-visible:outline-2 focus-visible:outline-rose-700"
              >
                <Trophy className="w-4 h-4" />
                <span>Play Room Gift Race</span>
              </button>

              <button
                type="button"
                onClick={onOpenCoupleWorld}
                className="min-h-[48px] px-5 py-3 rounded-xl border border-rose-300 bg-rose-50/70 hover:bg-rose-100 text-rose-950 font-semibold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-rose-600"
              >
                <Compass className="w-4 h-4 text-rose-600" />
                <span>Couple Open World</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="min-h-[48px] px-5 py-3 rounded-xl border border-amber-300 bg-amber-50/70 hover:bg-amber-100 text-rose-950 font-semibold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-amber-600"
              >
                <Gift className="w-4 h-4 text-amber-600" />
                <span>Send Voice, Song &amp; Gift</span>
              </button>
            </div>
          </div>

          {/* Unboxed KPI Strip */}
          <div className="mt-8 pt-6 border-t border-rose-100 grid grid-cols-3 gap-4">
            <div>
              <div className="text-xs text-rose-700/80">Coin Wallet</div>
              <div className="font-mono-num text-2xl font-bold text-rose-950 mt-0.5">
                {progress.coins}
              </div>
            </div>
            <div>
              <div className="text-xs text-rose-700/80">Room Wins</div>
              <div className="font-mono-num text-2xl font-bold text-rose-600 mt-0.5">
                {progress.roomWins}
              </div>
            </div>
            <div>
              <div className="text-xs text-rose-700/80">Couple Bond</div>
              <div className="font-mono-num text-2xl font-bold text-amber-600 mt-0.5">
                {progress.coupleBondHearts}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Couple Chibi Showcase & Daily Love Shayari Jar */}
        <div className="lg:col-span-5 rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-950 via-rose-900 to-pink-900 p-6 text-white flex flex-col justify-between shadow-sm relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            aria-hidden="true"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 20%, #FDE047 1.5px, transparent 2px), radial-gradient(circle at 80% 35%, #FBCFE8 2px, transparent 2.5px)',
              backgroundSize: '96px 96px',
            }}
          />

          {/* Equipped Couple Showcase */}
          <div className="relative z-10 flex items-center justify-between gap-3 rounded-xl bg-white/10 border border-white/20 p-3.5">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex -space-x-3 shrink-0">
                <img
                  src={activeChar.image}
                  alt={activeChar.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-full object-cover bg-white border-2 border-amber-300"
                />
                <img
                  src={partnerChar.image}
                  alt={partnerChar.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-full object-cover bg-white border-2 border-pink-300"
                />
              </div>
              <div className="min-w-0 pl-1">
                <div className="text-[11px] text-amber-200 font-medium truncate">
                  Active Duo · {activeAura.name}
                </div>
                <div className="font-display text-base font-bold truncate">
                  {activeChar.name.split(' ')[0]} &amp; {partnerChar.name.split(' ')[0]}
                </div>
                <div className="text-[11px] text-rose-100 truncate">
                  All Heroes, Costumes &amp; Toys Free
                </div>
              </div>
            </div>
            <div className="shrink-0">
              <GiftToyIllustration toyId={latestToy.id} className="w-11 h-11" />
            </div>
          </div>

          {/* Daily Love Thought & Shayari Jar */}
          <div className="relative z-10 my-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-200">
                Daily Note from 1,100+ Love Library
              </span>
              <AnimatedStickerArt stickerId={FESTIVE_STICKERS[0].id} className="w-9 h-9" />
            </div>
            <p className="font-display text-lg leading-snug text-white whitespace-pre-line">
              {dailyThought.text}
            </p>
            <div className="text-xs text-rose-200">
              #{dailyThought.index} · {dailyThought.category} · {dailyThought.title}
            </div>
            {jarNotice && <div className="text-xs text-amber-200 font-medium">{jarNotice}</div>}
          </div>

          <button
            type="button"
            onClick={handleTapLoveJar}
            className="relative z-10 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-rose-950 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {dailyClaimed
                ? 'Draw Another Love Note'
                : 'Open Daily Love Note (+3 Coins)'}
            </span>
          </button>
        </div>
      </section>

      {/* Secondary Actions & Feature Pathways */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl border border-rose-200/80 bg-white/95 p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <Trophy className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-rose-950 pt-1">
              Room Gift Find Race
            </h2>
            <p className="text-sm text-rose-900/75 leading-relaxed">
              Run around the Christmas room furniture to grab 5 hidden mystery gifts first and
              win!
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenRoomRace}
            className="mt-4 min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:text-rose-900 cursor-pointer"
          >
            <span>Start Room Race</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl border border-rose-200/80 bg-white/95 p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <Compass className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-rose-950 pt-1">
              Couple Open World
            </h2>
            <p className="text-sm text-rose-900/75 leading-relaxed">
              Walk hand-in-hand across 6 romantic spots, talk to both heroes, and toss snowballs.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCoupleWorld}
            className="mt-4 min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:text-rose-900 cursor-pointer"
          >
            <span>Enter Couple World</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl border border-rose-200/80 bg-white/95 p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-pink-50 border border-pink-200 flex items-center justify-center text-pink-600">
              <Heart className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-rose-950 pt-1">
              1,100+ Love &amp; Gifts
            </h2>
            <p className="text-sm text-rose-900/75 leading-relaxed">
              Search 1,100+ love thoughts, shayari, love gift ideas, free toys, songs &amp;
              stickers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('ideas')}
            className="mt-4 min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:text-rose-900 cursor-pointer"
          >
            <span>Browse 1,100+ Library</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl border border-rose-200/80 bg-white/95 p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-rose-950 pt-1">
              Sample Unwrap Box
            </h2>
            <p className="text-sm text-rose-900/75 leading-relaxed">
              Preview how your recipient unwraps their love message, gift toy, sticker, and song.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSampleGift}
            className="mt-4 min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:text-rose-900 cursor-pointer"
          >
            <span>Preview Unwrap</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
