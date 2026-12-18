/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { ArcadeHub, ArcadeMode } from './components/ArcadeHub';
import { GiftCreator } from './components/GiftCreator';
import { GiftRecipientView } from './components/GiftRecipientView';
import { HomeSection } from './components/HomeSection';
import { IdeasAndShayariHub } from './components/IdeasAndShayariHub';
import { SnowfallBackdrop } from './components/SnowfallBackdrop';
import { TopNav } from './components/TopNav';
import {
  ANIME_CHARACTERS,
  AppTab,
  BOW_COLORS,
  FESTIVE_STICKERS,
  GIFT_TOYS,
  GiftPayload,
  LOVE_PROMISES,
  LOVE_SONGS,
  PlayerProgress,
  WRAPPING_PATTERNS,
} from './types/christmas';
import { festiveAudio } from './utils/audio';
import {
  decodeGiftFromHash,
  encodeGiftToHash,
  loadProgress,
  saveProgress,
} from './utils/storage';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [arcadeInitialMode, setArcadeInitialMode] = useState<ArcadeMode>('room');
  const [musicOn, setMusicOn] = useState(false);
  const [activeGift, setActiveGift] = useState<{
    payload: GiftPayload;
    shareUrl: string;
  } | null>(() => {
    if (typeof window === 'undefined') return null;
    const decoded = decodeGiftFromHash(window.location.hash);
    return decoded ? { payload: decoded, shareUrl: window.location.href } : null;
  });

  const [creatorPrefill, setCreatorPrefill] = useState<{
    recipient?: string;
    message?: string;
    stickerId?: string;
    toyId?: string;
    songId?: string;
  }>({});

  // Persist progress to localStorage whenever state updates
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Listen for URL hash changes (#gift=...)
  useEffect(() => {
    const onHashChange = () => {
      const decoded = decodeGiftFromHash(window.location.hash);
      if (decoded) {
        setActiveGift({ payload: decoded, shareUrl: window.location.href });
      } else {
        setActiveGift(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleToggleMusic = useCallback(() => {
    setMusicOn((prev) => {
      const next = !prev;
      festiveAudio.setEnabled(next);
      return next;
    });
  }, []);

  const handleRoomWin = useCallback(
    (result: { winner: 'p1' | 'p2'; coins: number; p1Gifts: number; p2Gifts: number }) => {
      setProgress((prev) => ({
        ...prev,
        coins: prev.coins + result.coins,
        roomWins: prev.roomWins + (result.winner === 'p1' ? 1 : 0),
        gamesFinished: prev.gamesFinished + 1,
      }));
    },
    []
  );

  const handleCompleteJumpRound = useCallback(
    (result: { coins: number; stars: number; distance: number }) => {
      setProgress((prev) => ({
        ...prev,
        coins: prev.coins + result.coins,
        totalStars: prev.totalStars + result.stars,
        gamesFinished: prev.gamesFinished + 1,
        bestJumpDistance: Math.max(prev.bestJumpDistance, result.distance),
        bestJumpScore: Math.max(prev.bestJumpScore, result.coins),
      }));
    },
    []
  );

  const handleCompleteTapRound = useCallback(
    (result: { coins: number; stars: number }) => {
      setProgress((prev) => ({
        ...prev,
        coins: prev.coins + result.coins,
        totalStars: prev.totalStars + result.stars,
        gamesFinished: prev.gamesFinished + 1,
        bestTapStars: Math.max(prev.bestTapStars, result.stars),
      }));
    },
    []
  );

  const handleEarnCoupleReward = useCallback(
    (opts: { coins: number; bondHearts: number; minutesDelta?: number }) => {
      setProgress((prev) => ({
        ...prev,
        coins: prev.coins + opts.coins,
        coupleBondHearts: prev.coupleBondHearts + opts.bondHearts,
        coupleMinutesSpent: prev.coupleMinutesSpent + (opts.minutesDelta || 0),
      }));
    },
    []
  );

  const handleClaimDailyJar = useCallback((): boolean => {
    const todayStr = new Date().toISOString().slice(0, 10);
    if (progress.lastDailyJarDate === todayStr) return false;
    setProgress((prev) => {
      if (prev.lastDailyJarDate === todayStr) return prev;
      return {
        ...prev,
        coins: prev.coins + 3,
        lastDailyJarDate: todayStr,
      };
    });
    return true;
  }, [progress.lastDailyJarDate]);

  const handleEquipCharacter = useCallback((characterId: string) => {
    setProgress((prev) => ({ ...prev, equippedCharacter: characterId }));
  }, []);

  const handleSelectPartnerCharacter = useCallback((characterId: string) => {
    setProgress((prev) => ({ ...prev, partnerCharacter: characterId }));
  }, []);

  const handleEquipCostume = useCallback((costumeId: string) => {
    setProgress((prev) => ({ ...prev, equippedCostume: costumeId }));
  }, []);

  const handleSpendForGift = useCallback(
    (cost: number): boolean => {
      if (progress.coins < cost) return false;
      setProgress((prev) => {
        if (prev.coins < cost) return prev;
        return { ...prev, coins: prev.coins - cost };
      });
      return true;
    },
    [progress.coins]
  );

  const handleOpenGiftLink = useCallback((payload: GiftPayload, hash: string) => {
    window.history.replaceState(null, '', hash);
    const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    setActiveGift({ payload, shareUrl: fullUrl });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenSampleGift = useCallback(() => {
    const sample: GiftPayload = {
      sender: 'Sakura',
      recipient: 'You',
      message:
        'Wishing you a sparkling Christmas filled with snowy adventures, warm cocoa, and endless starlight!',
      theme: 'anime-starlight',
      wrappingPattern: WRAPPING_PATTERNS[0].id,
      bowColor: BOW_COLORS[0].id,
      promises: [LOVE_PROMISES[0], LOVE_PROMISES[3], LOVE_PROMISES[6]],
      giftMood: 'Forever Yours',
      characterId: ANIME_CHARACTERS[0].id,
      toyId: GIFT_TOYS[0].id,
      stickerId: FESTIVE_STICKERS[0].id,
      songId: LOVE_SONGS[2].id,
      songDedication: 'Play Pink Snow Waltz while reading this winter note!',
      createdAt: Date.now(),
    };
    const hash = encodeGiftToHash(sample);
    handleOpenGiftLink(sample, hash);
  }, [handleOpenGiftLink]);

  const handleBackHome = useCallback(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setActiveGift(null);
    setActiveTab('home');
  }, []);

  const handleCreateGiftBack = useCallback((senderToReplyTo: string) => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setActiveGift(null);
    setCreatorPrefill((prev) => ({ ...prev, recipient: senderToReplyTo }));
    setActiveTab('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col">
      <SnowfallBackdrop />

      <TopNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (activeGift) {
            window.history.replaceState(
              null,
              '',
              window.location.pathname + window.location.search
            );
            setActiveGift(null);
          }
          if (tab === 'play') {
            setArcadeInitialMode('room');
          }
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        coins={progress.coins}
        musicOn={musicOn}
        onToggleMusic={handleToggleMusic}
      />

      <main className="relative z-10 flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 pt-6 sm:pt-8 pb-24 md:pb-12">
        {activeGift ? (
          <GiftRecipientView
            gift={activeGift.payload}
            shareUrl={activeGift.shareUrl}
            onCreateGiftBack={handleCreateGiftBack}
            onBackHome={handleBackHome}
          />
        ) : activeTab === 'home' ? (
          <HomeSection
            progress={progress}
            onNavigate={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenRoomRace={() => {
              setArcadeInitialMode('room');
              setActiveTab('play');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCoupleWorld={() => {
              setArcadeInitialMode('openworld');
              setActiveTab('play');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenSampleGift={handleOpenSampleGift}
            onClaimDailyJar={handleClaimDailyJar}
          />
        ) : activeTab === 'play' ? (
          <ArcadeHub
            progress={progress}
            initialMode={arcadeInitialMode}
            onEquipCharacter={handleEquipCharacter}
            onSelectPartnerCharacter={handleSelectPartnerCharacter}
            onEquipCostume={handleEquipCostume}
            onRoomWin={handleRoomWin}
            onCompleteJumpRound={handleCompleteJumpRound}
            onCompleteTapRound={handleCompleteTapRound}
            onEarnCoupleReward={handleEarnCoupleReward}
          />
        ) : activeTab === 'ideas' ? (
          <IdeasAndShayariHub
            onUseMessageInCreator={(opts) => {
              setCreatorPrefill((prev) => ({
                ...prev,
                ...(opts.message ? { message: opts.message } : {}),
                ...(opts.stickerId ? { stickerId: opts.stickerId } : {}),
                ...(opts.toyId ? { toyId: opts.toyId } : {}),
                ...(opts.songId ? { songId: opts.songId } : {}),
              }));
              setActiveTab('create');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <GiftCreator
            progress={progress}
            prefillRecipient={creatorPrefill.recipient}
            prefillMessage={creatorPrefill.message}
            prefillStickerId={creatorPrefill.stickerId}
            prefillToyId={creatorPrefill.toyId}
            prefillSongId={creatorPrefill.songId}
            onSpendForGift={handleSpendForGift}
            onOpenGiftLink={handleOpenGiftLink}
            onGoPlay={() => {
              setArcadeInitialMode('room');
              setActiveTab('play');
            }}
          />
        )}
      </main>

      <footer className="relative z-10 border-t border-rose-200/70 bg-white/70 py-5 px-4 text-center text-xs text-rose-800/75 mb-14 md:mb-0">
        Christmas Mystery Gifts · Progress saved locally in your browser · Gift links encode
        messages, songs &amp; voice notes in the URL fragment
      </footer>
    </div>
  );
}
