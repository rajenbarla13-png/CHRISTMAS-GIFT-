import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Star } from 'lucide-react';
import { festiveAudio } from '../utils/audio';

interface TapStarGameProps {
  bestTapStars: number;
  onRoundComplete: (result: { coins: number; stars: number }) => void;
}

interface FloatingStar {
  id: number;
  xPct: number;
  yPct: number;
  isGolden: boolean;
}

type TapPhase = 'READY' | 'PLAYING' | 'DONE';

export const TapStarGame: React.FC<TapStarGameProps> = ({ bestTapStars, onRoundComplete }) => {
  const [phase, setPhase] = useState<TapPhase>('READY');
  const [timeLeft, setTimeLeft] = useState(15);
  const [starsTapped, setStarsTapped] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [targets, setTargets] = useState<FloatingStar[]>([]);

  const nextIdRef = useRef(1);
  const statsRef = useRef({ stars: 0, coins: 0 });
  const phaseRef = useRef<TapPhase>('READY');
  const timeLeftRef = useRef(15);

  const createTarget = useCallback((): FloatingStar => {
    const id = nextIdRef.current++;
    return {
      id,
      xPct: 12 + Math.random() * 76,
      yPct: 16 + Math.random() * 68,
      isGolden: Math.random() < 0.25,
    };
  }, []);

  const startGame = useCallback(() => {
    statsRef.current = { stars: 0, coins: 0 };
    phaseRef.current = 'PLAYING';
    timeLeftRef.current = 15;
    setStarsTapped(0);
    setCoinsEarned(0);
    setTimeLeft(15);
    setTargets([createTarget(), createTarget(), createTarget()]);
    setPhase('PLAYING');
    festiveAudio.playStar();
  }, [createTarget]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const timer = window.setInterval(() => {
      timeLeftRef.current -= 1;
      if (timeLeftRef.current <= 0) {
        window.clearInterval(timer);
        phaseRef.current = 'DONE';
        setTimeLeft(0);
        setPhase('DONE');
        onRoundComplete({
          coins: statsRef.current.coins,
          stars: statsRef.current.stars,
        });
      } else {
        setTimeLeft(timeLeftRef.current);
      }
    }, 1000);

    // Refresh unclicked stars gently every 1.4s for lively action
    const mover = window.setInterval(() => {
      if (phaseRef.current === 'PLAYING') {
        setTargets((prev) => {
          const kept = prev.slice(1);
          return [...kept, createTarget()];
        });
      }
    }, 1400);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(mover);
    };
  }, [createTarget, onRoundComplete, phase]);

  const handleTapStar = (star: FloatingStar) => {
    if (phase !== 'PLAYING') return;
    const gainStars = star.isGolden ? 2 : 1;
    const gainCoins = star.isGolden ? 3 : 2;
    statsRef.current.stars += gainStars;
    statsRef.current.coins += gainCoins;
    setStarsTapped(statsRef.current.stars);
    setCoinsEarned(statsRef.current.coins);

    setTargets((prev) => [...prev.filter((t) => t.id !== star.id), createTarget()]);
    if (star.isGolden) festiveAudio.playPowerUp();
    else festiveAudio.playStar();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-white/95 px-4 py-3">
        <div className="flex items-center gap-4 text-sm">
          <div>
            <span className="text-rose-700/75 text-xs mr-1.5">Time</span>
            <span className="font-mono-num font-bold text-rose-950">{timeLeft}s</span>
          </div>
          <span aria-hidden="true" className="text-rose-200">|</span>
          <div>
            <span className="text-rose-700/75 text-xs mr-1.5">Stars</span>
            <span className="font-mono-num font-bold text-amber-600">{starsTapped}</span>
          </div>
          <span aria-hidden="true" className="text-rose-200">|</span>
          <div>
            <span className="text-rose-700/75 text-xs mr-1.5">Coins</span>
            <span className="font-mono-num font-bold text-rose-700">+{coinsEarned}</span>
          </div>
        </div>
        <div className="text-xs text-rose-700/75">Best: {bestTapStars} Stars</div>
      </div>

      {/* Play Arena */}
      <div className="relative w-full h-[360px] rounded-2xl overflow-hidden border border-rose-300 bg-gradient-to-b from-rose-950 via-rose-900 to-pink-800 select-none">
        {phase === 'READY' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
            <div className="w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center mb-3">
              <Star className="w-7 h-7 text-amber-300 fill-amber-300" />
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold">
              15-Second Star Dash
            </h3>
            <p className="text-xs sm:text-sm text-rose-100 max-w-sm mt-2 leading-relaxed">
              Tap glowing pink &amp; golden Christmas stars as fast as you can in 15 seconds to
              earn coins and complete your star missions!
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-5 min-h-[48px] px-7 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-rose-950 font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start 15s Dash</span>
            </button>
          </div>
        )}

        {phase === 'PLAYING' &&
          targets.map((star) => (
            <button
              key={star.id}
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                handleTapStar(star);
              }}
              aria-label={star.isGolden ? 'Tap golden bonus star' : 'Tap pink star'}
              style={{
                left: `${star.xPct}%`,
                top: `${star.yPct}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute w-14 h-14 rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform shadow-lg ${
                star.isGolden
                  ? 'bg-amber-400 text-rose-950 ring-4 ring-amber-200/50'
                  : 'bg-pink-500 text-white ring-4 ring-pink-200/40'
              }`}
            >
              <Star className="w-7 h-7 fill-current" />
            </button>
          ))}

        {phase === 'DONE' && (
          <div className="absolute inset-0 bg-rose-950/85 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center text-white">
            <h3 className="font-display text-2xl sm:text-3xl font-bold">Time&apos;s Up!</h3>
            <p className="text-sm text-rose-100 mt-2">
              You tapped <strong className="font-mono-num text-amber-300">{starsTapped}</strong>{' '}
              stars and earned{' '}
              <strong className="font-mono-num text-amber-300">+{coinsEarned} coins</strong>.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-5 min-h-[48px] px-7 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
