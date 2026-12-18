import React, { useEffect, useState } from 'react';
import { ANIME_CHARACTERS, COSTUME_AURAS, PlayerProgress } from '../types/christmas';
import { EndlessJumpGame } from './EndlessJumpGame';
import { OpenWorldCoupleGame } from './OpenWorldCoupleGame';
import { RoomGiftRaceGame } from './RoomGiftRaceGame';
import { TapStarGame } from './TapStarGame';

export type ArcadeMode = 'room' | 'openworld' | 'jump' | 'tap';

interface ArcadeHubProps {
  progress: PlayerProgress;
  initialMode?: ArcadeMode;
  onEquipCharacter: (id: string) => void;
  onSelectPartnerCharacter: (id: string) => void;
  onEquipCostume: (id: string) => void;
  onRoomWin: (result: {
    winner: 'p1' | 'p2';
    coins: number;
    p1Gifts: number;
    p2Gifts: number;
  }) => void;
  onCompleteJumpRound: (result: { coins: number; stars: number; distance: number }) => void;
  onCompleteTapRound: (result: { coins: number; stars: number }) => void;
  onEarnCoupleReward: (opts: { coins: number; bondHearts: number; minutesDelta?: number }) => void;
}

export const ArcadeHub: React.FC<ArcadeHubProps> = ({
  progress,
  initialMode = 'room',
  onEquipCharacter,
  onSelectPartnerCharacter,
  onEquipCostume,
  onRoomWin,
  onCompleteJumpRound,
  onCompleteTapRound,
  onEarnCoupleReward,
}) => {
  const [mode, setMode] = useState<ArcadeMode>(initialMode);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const activeCharacter =
    ANIME_CHARACTERS.find((c) => c.id === progress.equippedCharacter) || ANIME_CHARACTERS[0];
  const partnerCharacter =
    ANIME_CHARACTERS.find((c) => c.id === progress.partnerCharacter) || ANIME_CHARACTERS[2];
  const activeCostume =
    COSTUME_AURAS.find((a) => a.id === progress.equippedCostume) || COSTUME_AURAS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-rose-950">
            Room Gift Race, Couple World &amp; Jump Games
          </h2>
          <p className="text-sm text-rose-900/75 mt-1">
            Race to find hidden mystery gifts first in the Christmas Room, explore the Snowy
            Couple Open World, leap in Endless Jump, or dash for stars—with all 15 heroes &amp;
            costumes unlocked.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-rose-100/80 border border-rose-200 self-start">
          <button
            type="button"
            onClick={() => setMode('room')}
            className={`min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              mode === 'room'
                ? 'bg-white text-rose-950 shadow-sm'
                : 'text-rose-800 hover:text-rose-950'
            }`}
          >
            Room Gift Race
          </button>
          <button
            type="button"
            onClick={() => setMode('openworld')}
            className={`min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              mode === 'openworld'
                ? 'bg-white text-rose-950 shadow-sm'
                : 'text-rose-800 hover:text-rose-950'
            }`}
          >
            Couple Open World
          </button>
          <button
            type="button"
            onClick={() => setMode('jump')}
            className={`min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              mode === 'jump'
                ? 'bg-white text-rose-950 shadow-sm'
                : 'text-rose-800 hover:text-rose-950'
            }`}
          >
            Endless Jump
          </button>
          <button
            type="button"
            onClick={() => setMode('tap')}
            className={`min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              mode === 'tap'
                ? 'bg-white text-rose-950 shadow-sm'
                : 'text-rose-800 hover:text-rose-950'
            }`}
          >
            15s Star Dash
          </button>
        </div>
      </div>

      {mode === 'room' ? (
        <RoomGiftRaceGame
          playerCharacter={activeCharacter}
          rivalCharacter={partnerCharacter}
          roomWins={progress.roomWins}
          onSelectPlayerCharacter={onEquipCharacter}
          onSelectRivalCharacter={onSelectPartnerCharacter}
          onRoomWin={onRoomWin}
        />
      ) : mode === 'openworld' ? (
        <OpenWorldCoupleGame
          playerCharacter={activeCharacter}
          partnerCharacter={partnerCharacter}
          totalMinutesSaved={progress.coupleMinutesSpent}
          totalBondSaved={progress.coupleBondHearts}
          onSelectPlayerCharacter={onEquipCharacter}
          onSelectPartnerCharacter={onSelectPartnerCharacter}
          onEarnCoupleReward={onEarnCoupleReward}
        />
      ) : mode === 'jump' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-9">
            <EndlessJumpGame
              character={activeCharacter}
              costume={activeCostume}
              bestDistance={progress.bestJumpDistance}
              onRoundComplete={onCompleteJumpRound}
            />
          </div>

          <aside className="lg:col-span-3 rounded-2xl border border-rose-200 bg-white/95 p-5 space-y-5">
            <div>
              <h3 className="font-display text-lg font-bold text-rose-950">
                All 15 Anime Runners
              </h3>
              <p className="text-xs text-rose-800/75 mt-0.5">
                Every character and costume trail is unlocked! Pick your runner below.
              </p>
            </div>

            <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
              {ANIME_CHARACTERS.map((char) => {
                const isEquipped = char.id === activeCharacter.id;
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => onEquipCharacter(char.id)}
                    className={`w-full min-h-[48px] p-2 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                      isEquipped
                        ? 'border-rose-500 bg-rose-50'
                        : 'border-rose-100 hover:border-rose-300 bg-white'
                    }`}
                  >
                    <img
                      src={char.image}
                      alt={char.name}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-lg object-cover bg-white shrink-0 border border-rose-200"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-rose-950 truncate">
                        {char.name}
                      </div>
                      <div className="text-[11px] text-rose-700 truncate">
                        {char.coinBonusLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-rose-900">
                Costume Aura (All Unlocked)
              </div>
              <div className="space-y-1.5">
                {COSTUME_AURAS.map((aura) => {
                  const isEquipped = aura.id === activeCostume.id;
                  return (
                    <button
                      key={aura.id}
                      type="button"
                      onClick={() => onEquipCostume(aura.id)}
                      className={`w-full min-h-[42px] px-3 py-2 rounded-lg border text-left text-xs font-medium cursor-pointer transition-colors ${
                        isEquipped
                          ? 'border-amber-500 bg-amber-50 text-rose-950 font-semibold'
                          : 'border-rose-100 text-rose-800 hover:border-rose-300'
                      }`}
                    >
                      {aura.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <TapStarGame
          bestTapStars={progress.bestTapStars}
          onRoundComplete={onCompleteTapRound}
        />
      )}
    </div>
  );
};
