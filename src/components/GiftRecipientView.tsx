import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Gift,
  Heart,
  Mic,
  Music,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Square,
} from 'lucide-react';
import {
  ANIME_CHARACTERS,
  BOW_COLORS,
  FESTIVE_STICKERS,
  GIFT_THEMES,
  GIFT_TOYS,
  GiftPayload,
  LOVE_SONGS,
  WRAPPING_PATTERNS,
} from '../types/christmas';
import {
  AnimatedStickerArt,
  GiftToyIllustration,
  WrappedAnimeBoxArt,
} from './ToyAndStickerArt';
import { festiveAudio } from '../utils/audio';

interface GiftRecipientViewProps {
  gift: GiftPayload;
  shareUrl: string;
  onCreateGiftBack: (senderToReplyTo: string) => void;
  onBackHome: () => void;
}

const CONFETTI_SPARKS = [
  { tx: '-110px', ty: '-120px', color: '#FDE047', delay: '0s' },
  { tx: '-60px', ty: '-145px', color: '#FB7185', delay: '0.05s' },
  { tx: '15px', ty: '-155px', color: '#FFFFFF', delay: '0.08s' },
  { tx: '85px', ty: '-130px', color: '#F472B6', delay: '0.03s' },
  { tx: '125px', ty: '-85px', color: '#FBBF24', delay: '0.07s' },
  { tx: '-125px', ty: '-45px', color: '#F472B6', delay: '0.04s' },
  { tx: '100px', ty: '-35px', color: '#FDE047', delay: '0.09s' },
  { tx: '-35px', ty: '-95px', color: '#E11D48', delay: '0.02s' },
];

export const GiftRecipientView: React.FC<GiftRecipientViewProps> = ({
  gift,
  shareUrl,
  onCreateGiftBack,
  onBackHome,
}) => {
  const [stage, setStage] = useState<'wrapped' | 'opening' | 'opened'>('wrapped');
  const [copied, setCopied] = useState(false);
  const [songPlaying, setSongPlaying] = useState(false);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [checkedPromises, setCheckedPromises] = useState<number[]>([]);
  const [hugCount, setHugCount] = useState(0);
  const [toySparkled, setToySparkled] = useState(false);

  const theme = GIFT_THEMES.find((t) => t.id === gift.theme) || GIFT_THEMES[0];
  const pattern =
    WRAPPING_PATTERNS.find((w) => w.id === gift.wrappingPattern) || WRAPPING_PATTERNS[0];
  const bow = BOW_COLORS.find((b) => b.id === gift.bowColor) || BOW_COLORS[0];
  const char =
    ANIME_CHARACTERS.find((c) => c.id === gift.characterId) || ANIME_CHARACTERS[0];
  const toy = gift.toyId ? GIFT_TOYS.find((t) => t.id === gift.toyId) : undefined;
  const sticker = gift.stickerId
    ? FESTIVE_STICKERS.find((s) => s.id === gift.stickerId)
    : undefined;
  const song = gift.songId ? LOVE_SONGS.find((sg) => sg.id === gift.songId) : undefined;
  const promises = gift.promises || [];

  useEffect(() => {
    return () => {
      festiveAudio.stopSong();
    };
  }, []);

  const handleUnwrap = () => {
    if (stage !== 'wrapped') return;
    setStage('opening');
    festiveAudio.playGiftOpen();
    window.setTimeout(() => {
      setStage('opened');
    }, 1050);
  };

  const handleReplayOpen = () => {
    festiveAudio.stopSong();
    setSongPlaying(false);
    setStage('wrapped');
  };

  const handleToggleSong = () => {
    if (!song) return;
    if (songPlaying) {
      festiveAudio.stopSong();
      setSongPlaying(false);
    } else {
      setSongPlaying(true);
      festiveAudio.playSong(song.notes, song.id);
    }
  };

  const handleTogglePromise = (idx: number) => {
    festiveAudio.playCoin();
    setCheckedPromises((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleTapToySparkle = () => {
    setToySparkled(true);
    festiveAudio.playStar();
    window.setTimeout(() => setToySparkled(false), 700);
  };

  const handleSendHug = () => {
    setHugCount((c) => c + 1);
    festiveAudio.playPowerUp();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleShare = async () => {
    const text = `A mystery gift for ${gift.recipient}! Open it here:`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `A mystery gift for ${gift.recipient}`,
          text,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to WhatsApp
      }
    }
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${text} ${shareUrl}`)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="mx-auto max-w-2xl py-3 sm:py-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-rose-800 hover:text-rose-950 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Christmas Mystery Gifts</span>
        </button>

        {stage === 'opened' && (
          <button
            type="button"
            onClick={handleReplayOpen}
            className="min-h-[40px] px-3 py-1.5 rounded-xl border border-rose-200 bg-white/90 hover:bg-rose-50 text-xs font-semibold text-rose-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay Unwrap</span>
          </button>
        )}
      </div>

      {/* Aesthetic Christmas Scene Stage */}
      <div className="relative rounded-3xl border border-rose-200/90 bg-gradient-to-b from-rose-950 via-rose-900 to-pink-950 p-5 sm:p-8 shadow-xl overflow-hidden">
        {/* Warm Festive Bokeh & Glowing Snow Stars */}
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          aria-hidden="true"
          style={{
            backgroundImage:
              'radial-gradient(circle at 12% 18%, #FDE047 2px, transparent 3px), radial-gradient(circle at 86% 24%, #FBCFE8 2.5px, transparent 4px), radial-gradient(circle at 30% 78%, #FFFFFF 1.5px, transparent 3px), radial-gradient(circle at 72% 82%, #FDE68A 2px, transparent 3.5px)',
            backgroundSize: '110px 110px',
          }}
        />
        <div
          className="pointer-events-none absolute -top-12 -left-12 w-56 h-56 rounded-full bg-pink-500/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 -right-12 w-64 h-64 rounded-full bg-amber-400/25 blur-3xl"
          aria-hidden="true"
        />

        {/* Christmas Tree Silhouettes on Left & Right Horizon */}
        <svg
          className="pointer-events-none absolute bottom-0 left-3 w-20 h-28 opacity-25"
          viewBox="0 0 80 112"
          fill="none"
          aria-hidden="true"
        >
          <polygon points="40,8 16,46 64,46" fill="#86EFAC" />
          <polygon points="40,28 10,72 70,72" fill="#4ADE80" />
          <polygon points="40,52 4,98 76,98" fill="#22C55E" />
          <circle cx="40" cy="8" r="5" fill="#FDE047" />
        </svg>
        <svg
          className="pointer-events-none absolute bottom-0 right-3 w-24 h-32 opacity-25"
          viewBox="0 0 80 112"
          fill="none"
          aria-hidden="true"
        >
          <polygon points="40,8 16,46 64,46" fill="#86EFAC" />
          <polygon points="40,28 10,72 70,72" fill="#4ADE80" />
          <polygon points="40,52 4,98 76,98" fill="#22C55E" />
          <circle cx="40" cy="8" r="5" fill="#FDE047" />
        </svg>

        {stage !== 'opened' ? (
          <div className="relative z-10 rounded-2xl bg-white/95 p-7 sm:p-10 text-center shadow-lg space-y-6">
            <div className="text-xs font-semibold text-rose-700">
              {pattern.name} Wrap · {bow.name} Bow
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-rose-950 [text-wrap:balance]">
              A mystery gift for {gift.recipient}
            </h1>
            <p className="text-sm text-rose-900/75 max-w-md mx-auto">
              {gift.sender} wrapped a special love message
              {toy ? `, a ${toy.name}` : ''}
              {promises.length > 0 ? `, ${promises.length} love promises` : ''}
              {gift.voiceDataUrl ? ', a mic voice message' : ''}
              {song ? `, and a holiday song` : ''}. Tap the wrapped box below to open!
            </p>

            <div className="relative py-6 flex justify-center">
              {/* Confetti Burst Particles on Opening */}
              {stage === 'opening' &&
                CONFETTI_SPARKS.map((sp, i) => (
                  <span
                    key={i}
                    className="pointer-events-none absolute top-1/2 left-1/2 w-3 h-3 rounded-full animate-confetti-burst"
                    style={
                      {
                        backgroundColor: sp.color,
                        animationDelay: sp.delay,
                        '--tx': sp.tx,
                        '--ty': sp.ty,
                      } as React.CSSProperties
                    }
                  />
                ))}

              <button
                type="button"
                onClick={handleUnwrap}
                aria-label={`Unwrap mystery gift for ${gift.recipient}`}
                className="cursor-pointer transition-transform hover:scale-105 active:scale-95 rounded-3xl"
              >
                <WrappedAnimeBoxArt
                  pattern={pattern}
                  bow={bow}
                  label={stage === 'opening' ? 'Untying Bow...' : 'Tap to Open Gift'}
                  isWobbling={stage === 'opening'}
                  className="w-48 h-44 animate-ribbon-glow"
                />
              </button>
            </div>
          </div>
        ) : (
          <div className="relative z-10 space-y-6 animate-burst-pop">
            {/* Revealed Aesthetic Christmas Gift Card */}
            <div
              className={`relative rounded-3xl border overflow-hidden p-6 sm:p-9 shadow-2xl ${theme.cardBg} ${theme.cardBorder} ${theme.textColor}`}
            >
              {theme.hasStarlightPattern && (
                <div
                  className="pointer-events-none absolute inset-0 opacity-30"
                  aria-hidden="true"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 18% 22%, #FDE047 1.5px, transparent 2px), radial-gradient(circle at 82% 28%, #F472B6 2px, transparent 2.5px), radial-gradient(circle at 65% 78%, #FFFFFF 1.5px, transparent 2px)',
                    backgroundSize: '120px 120px',
                  }}
                />
              )}

              <div className="relative z-10 space-y-5">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold ${theme.mutedColor}`}>
                    {gift.giftMood ? `${gift.giftMood} · ` : ''}A mystery gift for{' '}
                    {gift.recipient}
                  </span>
                  <Sparkles className="w-5 h-5 opacity-90" />
                </div>

                {/* Sticker + Love Message Hero Section */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 rounded-2xl bg-white/15 backdrop-blur-xs p-5 border border-white/20">
                  {sticker && (
                    <div className="flex flex-col items-center text-center shrink-0">
                      <AnimatedStickerArt
                        stickerId={sticker.id}
                        className="w-20 h-20 drop-shadow-md"
                      />
                      <span className={`text-[11px] font-semibold mt-1 ${theme.mutedColor}`}>
                        {sticker.name}
                      </span>
                    </div>
                  )}

                  <div className="flex-1 text-center sm:text-left">
                    <p className="font-display text-xl sm:text-2xl font-semibold leading-relaxed whitespace-pre-wrap break-words">
                      {gift.message}
                    </p>
                  </div>
                </div>

                {/* Interactive Teddy / Earrings / Necklace Showcase */}
                {toy && (
                  <button
                    type="button"
                    onClick={handleTapToySparkle}
                    className={`w-full text-left flex items-center justify-between gap-3.5 rounded-2xl bg-white/15 hover:bg-white/20 backdrop-blur-xs p-4 border border-white/20 cursor-pointer transition-transform ${
                      toySparkled ? 'scale-[1.02]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <GiftToyIllustration
                        toyId={toy.id}
                        className={`w-16 h-16 shrink-0 transition-transform ${
                          toySparkled ? 'scale-110 rotate-6' : ''
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold">Gift Keepsake: {toy.name}</div>
                        <div className={`text-[11px] ${theme.mutedColor} mt-0.5`}>
                          {toy.description}
                        </div>
                        <div className="text-[10px] font-semibold opacity-80 mt-1">
                          {toySparkled ? '✨ Sparkling with love!' : 'Tap keepsake to sparkle'}
                        </div>
                      </div>
                    </div>
                    <Sparkles className="w-5 h-5 shrink-0 opacity-85" />
                  </button>
                )}

                {/* Interactive Sealed Love Promises */}
                {promises.length > 0 && (
                  <div className="rounded-2xl bg-white/15 backdrop-blur-xs p-4 border border-white/20 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">
                        Sealed Love Promises ({checkedPromises.length}/{promises.length} Sealed)
                      </span>
                      <span className={`text-[11px] ${theme.mutedColor}`}>
                        Tap each promise to accept
                      </span>
                    </div>
                    <div className="space-y-2">
                      {promises.map((pr, idx) => {
                        const accepted = checkedPromises.includes(idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleTogglePromise(idx)}
                            className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 cursor-pointer transition-all ${
                              accepted
                                ? 'bg-white/25 border-amber-300 font-semibold'
                                : 'bg-white/10 border-white/15 hover:bg-white/15'
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                accepted ? 'fill-amber-300 text-amber-300' : 'opacity-65'
                              }`}
                            />
                            <span className="flex-1">{pr}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Voice Message & Dedicated Song Players */}
                {(gift.voiceDataUrl || song || gift.songDedication) && (
                  <div className="space-y-3 rounded-2xl bg-white/15 backdrop-blur-xs p-4 border border-white/15">
                    {gift.voiceDataUrl && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-bold">
                            <Mic className="w-4 h-4 shrink-0" />
                            <span>Voice Message from {gift.sender}</span>
                          </div>
                          {voicePlaying && (
                            <div className="flex items-end gap-1 h-4" aria-hidden="true">
                              {[0, 1, 2, 3].map((b) => (
                                <span
                                  key={b}
                                  className="w-1 h-4 rounded-full bg-amber-300 animate-equalizer"
                                  style={{ animationDelay: `${b * 0.14}s` }}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                        <audio
                          controls
                          src={gift.voiceDataUrl}
                          onPlay={() => setVoicePlaying(true)}
                          onPause={() => setVoicePlaying(false)}
                          onEnded={() => setVoicePlaying(false)}
                          className="w-full h-10"
                        />
                      </div>
                    )}

                    {(song || gift.songDedication) && (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-bold">
                            <Music className="w-4 h-4 shrink-0" />
                            <span>{song ? song.title : 'Song Dedication'}</span>
                          </div>
                          {gift.songDedication && (
                            <p className={`text-xs mt-0.5 ${theme.mutedColor}`}>
                              {gift.songDedication}
                            </p>
                          )}
                        </div>

                        {song && (
                          <button
                            type="button"
                            onClick={handleToggleSong}
                            className={`min-h-[40px] px-4 py-2 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors ${theme.accentBg} ${theme.accentText}`}
                          >
                            {songPlaying ? (
                              <>
                                <Square className="w-3.5 h-3.5 fill-current" />
                                <span>Stop Song</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>Play Song</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-5 border-t border-current/20 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={char.image}
                      alt={char.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover bg-white border-2 border-white/70"
                    />
                    <div>
                      <div className={`text-xs ${theme.mutedColor}`}>With warmth from</div>
                      <div className="font-display text-lg font-bold">{gift.sender}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSendHug}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                    <span>
                      {hugCount > 0 ? `Sent ${hugCount} Warm Hugs!` : 'Send Warm Hug Back'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Recipient Actions */}
            <div className="rounded-2xl border border-rose-200 bg-white/95 p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onCreateGiftBack(gift.sender)}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Gift className="w-4 h-4" />
                <span>Create a gift back</span>
              </button>

              <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl border border-rose-300 bg-rose-50/70 hover:bg-rose-100 text-rose-950 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
