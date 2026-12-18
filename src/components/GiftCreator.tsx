import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Gift,
  Heart,
  Lock,
  Mic,
  Music,
  Palette,
  Play,
  Plus,
  Share2,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import {
  ANIME_CHARACTERS,
  BOW_COLORS,
  BowColorId,
  FESTIVE_STICKERS,
  GIFT_CREATOR_COST,
  GIFT_MOODS,
  GIFT_THEMES,
  GIFT_TOYS,
  GiftPayload,
  GiftThemeId,
  LOVE_PROMISES,
  LOVE_SONGS,
  PlayerProgress,
  WRAPPING_PATTERNS,
  WrappingPatternId,
} from '../types/christmas';
import { LOVE_LIBRARY_1000 } from '../data/loveLibrary1000';
import {
  AnimatedStickerArt,
  GiftToyIllustration,
  WrappedAnimeBoxArt,
} from './ToyAndStickerArt';
import { encodeGiftToHash } from '../utils/storage';
import { festiveAudio } from '../utils/audio';

interface GiftCreatorProps {
  progress: PlayerProgress;
  prefillRecipient?: string;
  prefillMessage?: string;
  prefillStickerId?: string;
  prefillToyId?: string;
  prefillSongId?: string;
  onSpendForGift: (cost: number) => boolean;
  onOpenGiftLink: (gift: GiftPayload, hash: string) => void;
  onGoPlay: () => void;
}

const MAX_VOICE_SECONDS = 10;

export const GiftCreator: React.FC<GiftCreatorProps> = ({
  progress,
  prefillRecipient,
  prefillMessage,
  prefillStickerId,
  prefillToyId,
  prefillSongId,
  onSpendForGift,
  onOpenGiftLink,
  onGoPlay,
}) => {
  const [sender, setSender] = useState('');
  const [recipient, setRecipient] = useState(prefillRecipient || '');
  const [message, setMessage] = useState(prefillMessage || '');
  const [themeId, setThemeId] = useState<GiftThemeId>('anime-starlight');
  const [wrappingPatternId, setWrappingPatternId] = useState<WrappingPatternId>(
    WRAPPING_PATTERNS[0].id
  );
  const [bowColorId, setBowColorId] = useState<BowColorId>(BOW_COLORS[0].id);
  const [selectedPromises, setSelectedPromises] = useState<string[]>([
    LOVE_PROMISES[0],
    LOVE_PROMISES[3],
  ]);
  const [customPromiseInput, setCustomPromiseInput] = useState('');
  const [giftMood, setGiftMood] = useState<string>(GIFT_MOODS[0]);

  const [characterId, setCharacterId] = useState(progress.equippedCharacter);
  const [toyId, setToyId] = useState<string>(prefillToyId || GIFT_TOYS[0].id);
  const [stickerId, setStickerId] = useState<string>(
    prefillStickerId || FESTIVE_STICKERS[0].id
  );
  const [songId, setSongId] = useState<string>(prefillSongId || LOVE_SONGS[0].id);
  const [songDedication, setSongDedication] = useState('');
  const [previewPlayingSongId, setPreviewPlayingSongId] = useState<string | null>(null);

  // Mic permission & Voice recording state
  const [micPermission, setMicPermission] = useState<
    'prompt' | 'granted' | 'denied' | 'unsupported'
  >('prompt');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [voiceDataUrl, setVoiceDataUrl] = useState<string>('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const voiceChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);

  const [showShayariPicker, setShowShayariPicker] = useState(false);
  const [pickerOffset, setPickerOffset] = useState(0);
  const [previewTab, setPreviewTab] = useState<'card' | 'box'>('box');
  const [error, setError] = useState<string | null>(null);
  const [isSealingLink, setIsSealingLink] = useState(false);
  const [generated, setGenerated] = useState<{
    url: string;
    hash: string;
    payload: GiftPayload;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefillRecipient) setRecipient(prefillRecipient);
  }, [prefillRecipient]);

  useEffect(() => {
    if (prefillMessage) setMessage(prefillMessage);
  }, [prefillMessage]);

  useEffect(() => {
    if (prefillStickerId) setStickerId(prefillStickerId);
  }, [prefillStickerId]);

  useEffect(() => {
    if (prefillToyId) setToyId(prefillToyId);
  }, [prefillToyId]);

  useEffect(() => {
    if (prefillSongId) setSongId(prefillSongId);
  }, [prefillSongId]);

  useEffect(() => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setMicPermission('unsupported');
      return;
    }
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((status) => {
          setMicPermission(status.state);
          status.onchange = () => setMicPermission(status.state);
        })
        .catch(() => {
          // Ignore if browser restricts permissions API query
        });
    }
  }, []);

  useEffect(() => {
    return () => {
      festiveAudio.stopSong();
      if (recordTimerRef.current !== null) {
        window.clearInterval(recordTimerRef.current);
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const selectedTheme = GIFT_THEMES.find((t) => t.id === themeId) || GIFT_THEMES[0];
  const selectedPattern =
    WRAPPING_PATTERNS.find((w) => w.id === wrappingPatternId) || WRAPPING_PATTERNS[0];
  const selectedBow = BOW_COLORS.find((b) => b.id === bowColorId) || BOW_COLORS[0];
  const selectedChar =
    ANIME_CHARACTERS.find((c) => c.id === characterId) || ANIME_CHARACTERS[0];
  const selectedToy = GIFT_TOYS.find((t) => t.id === toyId) || GIFT_TOYS[0];
  const selectedSticker =
    FESTIVE_STICKERS.find((s) => s.id === stickerId) || FESTIVE_STICKERS[0];
  const selectedSong = LOVE_SONGS.find((sg) => sg.id === songId);

  const unlockedChars = ANIME_CHARACTERS.filter((c) =>
    progress.unlockedCharacters.includes(c.id)
  );
  const unlockedToys = GIFT_TOYS.filter((t) => progress.unlockedToys.includes(t.id));

  const canAfford = progress.coins >= GIFT_CREATOR_COST;
  const pickerSlice = LOVE_LIBRARY_1000.slice(pickerOffset, pickerOffset + 12);

  const togglePromise = (promiseText: string) => {
    setSelectedPromises((prev) => {
      if (prev.includes(promiseText)) {
        return prev.filter((p) => p !== promiseText);
      }
      if (prev.length >= 6) return prev;
      festiveAudio.playCoin();
      return [...prev, promiseText];
    });
  };

  const handleAddCustomPromise = () => {
    const clean = customPromiseInput.trim();
    if (!clean || selectedPromises.length >= 6) return;
    if (!selectedPromises.includes(clean)) {
      setSelectedPromises((prev) => [...prev, clean.slice(0, 120)]);
      festiveAudio.playStar();
    }
    setCustomPromiseInput('');
  };

  const handleToggleSongPreview = (id: string) => {
    if (previewPlayingSongId === id) {
      festiveAudio.stopSong();
      setPreviewPlayingSongId(null);
      return;
    }
    const found = LOVE_SONGS.find((s) => s.id === id);
    if (!found) return;
    setPreviewPlayingSongId(id);
    festiveAudio.playSong(found.notes, found.id);
  };

  const handleAllowMic = async () => {
    setVoiceError(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setMicPermission('unsupported');
      setVoiceError('Microphone recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicPermission('granted');
      festiveAudio.playCoin();
    } catch {
      setMicPermission('denied');
      setVoiceError(
        'Microphone permission was blocked. Allow mic access in your browser site settings and tap again.'
      );
    }
  };

  const stopRecording = () => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    setVoiceError(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setMicPermission('unsupported');
      setVoiceError('Voice recording is not supported on this browser.');
      return;
    }
    try {
      festiveAudio.stopSong();
      setPreviewPlayingSongId(null);

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicPermission('granted');
      mediaStreamRef.current = stream;

      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];
      const mimeType = preferredTypes.find((mt) => MediaRecorder.isTypeSupported(mt));
      const options: MediaRecorderOptions = mimeType
        ? { mimeType, audioBitsPerSecond: 14000 }
        : { audioBitsPerSecond: 14000 };

      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;
      voiceChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          voiceChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        const blob = new Blob(voiceChunksRef.current, {
          type: mimeType || 'audio/webm',
        });
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = typeof reader.result === 'string' ? reader.result : '';
          if (!result.startsWith('data:audio/')) {
            setVoiceError('Could not read recorded voice audio.');
            return;
          }
          if (result.length > 64000) {
            setVoiceError(
              'Voice note was slightly too long for a URL link—try recording a 5–8s note.'
            );
            return;
          }
          setVoiceDataUrl(result);
        };
        reader.readAsDataURL(blob);
      };

      setRecordSeconds(0);
      setIsRecording(true);
      recorder.start();

      let secs = 0;
      recordTimerRef.current = window.setInterval(() => {
        secs += 1;
        setRecordSeconds(secs);
        if (secs >= MAX_VOICE_SECONDS) {
          stopRecording();
        }
      }, 1000);
    } catch {
      setMicPermission('denied');
      setVoiceError('Microphone access denied. Please allow mic permission in browser settings.');
      setIsRecording(false);
    }
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCopied(false);

    const cleanSender = sender.trim();
    const cleanRecipient = recipient.trim();
    const cleanMessage = message.trim();

    if (!cleanSender || !cleanRecipient || !cleanMessage) {
      setError('Please enter your name, recipient name, and your love message.');
      return;
    }

    if (!canAfford) {
      setError(
        `You need ${GIFT_CREATOR_COST - progress.coins} more coins to wrap a gift link.`
      );
      return;
    }

    const ok = onSpendForGift(GIFT_CREATOR_COST);
    if (!ok) {
      setError('Not enough coins to create this gift link.');
      return;
    }

    const payload: GiftPayload = {
      sender: cleanSender,
      recipient: cleanRecipient,
      message: cleanMessage,
      theme: themeId,
      wrappingPattern: wrappingPatternId,
      bowColor: bowColorId,
      promises: selectedPromises,
      giftMood,
      characterId,
      toyId,
      stickerId,
      songId: songId || undefined,
      songDedication: songDedication.trim() || undefined,
      voiceDataUrl: voiceDataUrl || undefined,
      createdAt: Date.now(),
    };
    const hash = encodeGiftToHash(payload);
    const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;

    setGenerated(null);
    setIsSealingLink(true);
    festiveAudio.playGiftOpen();
    window.setTimeout(() => {
      setIsSealingLink(false);
      setGenerated({ url: fullUrl, hash, payload });
    }, 800);
  };

  const handleCopy = async () => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (!generated) return;
    const shareText = `A Christmas mystery gift for ${generated.payload.recipient}! Tap to unwrap:`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Mystery Gift for ${generated.payload.recipient}`,
          text: shareText,
          url: generated.url,
        });
        return;
      } catch {
        // Fallback to WhatsApp
      }
    }
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${generated.url}`)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-rose-950">
          Anime Gift Studio · Wrapping, Teddy, Jewelry, Promises &amp; Voice
        </h2>
        <p className="text-sm text-rose-900/75 mt-1">
          Pick custom anime wrapping paper and bow colors, attach a Teddy, Earrings, or
          Necklace gift, seal up to 6 love promises, record a voice message, and wrap an
          animated card link for{' '}
          <strong className="font-mono-num text-rose-950">{GIFT_CREATOR_COST} coins</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-7 rounded-2xl border border-rose-200 bg-white/95 p-6 space-y-6 shadow-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-rose-900">Your Name (Sender)</span>
              <input
                type="text"
                maxLength={60}
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="e.g. Alex"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-rose-200 bg-rose-50/30 text-sm text-rose-950 focus:outline-2 focus:outline-rose-500"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-rose-900">Recipient Name</span>
              <input
                type="text"
                maxLength={60}
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="e.g. Maya"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-rose-200 bg-rose-50/30 text-sm text-rose-950 focus:outline-2 focus:outline-rose-500"
              />
            </label>
          </div>

          {/* Custom Anime Wrapping Paper Patterns & Bow Colors */}
          <div className="rounded-2xl border border-rose-200 bg-rose-50/45 p-4 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-950">
              <Palette className="w-4 h-4 text-rose-600" />
              <span>Anime Wrapping Paper Pattern &amp; Bow Color</span>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-rose-800">
                1. Choose Anime Wrapping Paper Pattern
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {WRAPPING_PATTERNS.map((pat) => {
                  const isChosen = pat.id === wrappingPatternId;
                  return (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => {
                        setWrappingPatternId(pat.id);
                        setPreviewTab('box');
                      }}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-all ${
                        isChosen
                          ? 'border-rose-600 bg-white ring-2 ring-rose-300'
                          : 'border-rose-200 bg-white/80 hover:border-rose-400'
                      }`}
                    >
                      <span
                        className="w-9 h-9 rounded-lg shrink-0 border border-white/60 shadow-xs"
                        style={{
                          backgroundColor: pat.baseColor,
                          backgroundImage: pat.bgStyle,
                          backgroundSize: pat.bgSize,
                        }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-rose-950 truncate">
                          {pat.name}
                        </div>
                        <div className="text-[10px] text-rose-700 truncate">
                          {pat.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-rose-800">
                2. Choose Ribbon &amp; Bow Color
              </div>
              <div className="flex flex-wrap gap-2">
                {BOW_COLORS.map((bow) => {
                  const isChosen = bow.id === bowColorId;
                  return (
                    <button
                      key={bow.id}
                      type="button"
                      onClick={() => {
                        setBowColorId(bow.id);
                        setPreviewTab('box');
                      }}
                      className={`min-h-[42px] px-3 py-1.5 rounded-xl border inline-flex items-center gap-2 cursor-pointer transition-all ${
                        isChosen
                          ? 'border-rose-600 bg-white ring-2 ring-rose-300 font-bold text-rose-950'
                          : 'border-rose-200 bg-white/80 text-rose-900 hover:border-rose-400'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border shrink-0 ${bow.swatchClass}`}
                      />
                      <span className="text-xs whitespace-nowrap">{bow.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Teddy, Earrings & Necklace Jewelry Gifts */}
          <div className="space-y-2.5">
            <span className="block text-xs font-semibold text-rose-900">
              Teddy, Earrings, Necklace &amp; Keepsake Gifts (All {unlockedToys.length} Free)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {unlockedToys.map((toy) => {
                const isChosen = toy.id === toyId;
                return (
                  <button
                    key={toy.id}
                    type="button"
                    onClick={() => {
                      setToyId(toy.id);
                      setPreviewTab('card');
                    }}
                    className={`min-h-[54px] p-2.5 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                      isChosen
                        ? 'border-rose-600 bg-rose-50 ring-1 ring-rose-300'
                        : 'border-rose-200 bg-white hover:border-rose-300'
                    }`}
                  >
                    <GiftToyIllustration toyId={toy.id} className="w-10 h-10 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-rose-950 truncate">
                        {toy.name}
                      </div>
                      <div className="text-[11px] text-rose-700 truncate">{toy.category}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Love Promises Sealed on the Gift Card */}
          <div className="rounded-2xl border border-pink-200 bg-pink-50/45 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-600 fill-current" />
                <span className="text-xs font-bold text-rose-950">
                  Seal Romantic Promises on Card ({selectedPromises.length}/6)
                </span>
              </div>
              <span className="text-[11px] text-rose-700">
                Recipient can tap each promise to seal it!
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {LOVE_PROMISES.map((pText, idx) => {
                const isPicked = selectedPromises.includes(pText);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => togglePromise(pText)}
                    className={`text-left px-3 py-2 rounded-xl border text-xs leading-snug cursor-pointer transition-colors ${
                      isPicked
                        ? 'border-rose-600 bg-rose-600 text-white font-semibold'
                        : 'border-rose-200 bg-white text-rose-900 hover:border-rose-400'
                    }`}
                  >
                    {isPicked ? '✓ ' : '+ '}
                    {pText}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                maxLength={120}
                value={customPromiseInput}
                onChange={(e) => setCustomPromiseInput(e.target.value)}
                placeholder="Write your own personal love promise..."
                className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-rose-200 bg-white text-xs text-rose-950 focus:outline-2 focus:outline-rose-500"
              />
              <button
                type="button"
                onClick={handleAddCustomPromise}
                disabled={!customPromiseInput.trim() || selectedPromises.length >= 6}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Gift Mood Tag */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-rose-900">
              Card Mood &amp; Occasion Seal
            </span>
            <div className="flex flex-wrap gap-2">
              {GIFT_MOODS.map((mood) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() => setGiftMood(mood)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                    giftMood === mood
                      ? 'border-amber-500 bg-amber-100 text-rose-950'
                      : 'border-rose-200 bg-white text-rose-800 hover:border-rose-300'
                  }`}
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>

          {/* Sticker + Love Message Studio */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-rose-900">
                Sticker + Love Message or Shayari
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const randomPick =
                      LOVE_LIBRARY_1000[
                        Math.floor(Math.random() * LOVE_LIBRARY_1000.length)
                      ];
                    setMessage(randomPick.text);
                    festiveAudio.playCoin();
                  }}
                  className="text-xs font-semibold text-amber-700 hover:text-amber-900 underline cursor-pointer"
                >
                  Random from 1,100+
                </button>
                <button
                  type="button"
                  onClick={() => setShowShayariPicker((v) => !v)}
                  className="text-xs font-semibold text-rose-700 hover:text-rose-950 underline cursor-pointer"
                >
                  {showShayariPicker ? 'Hide Picker' : 'Browse Library'}
                </button>
                <span className="text-xs text-rose-700/70 font-mono-num">
                  {message.length}/600
                </span>
              </div>
            </div>

            {showShayariPicker && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-rose-800 font-semibold">
                  <span>
                    Showing {pickerOffset + 1}–{pickerOffset + pickerSlice.length} of{' '}
                    {LOVE_LIBRARY_1000.length}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPickerOffset((o) => Math.max(0, o - 12))}
                      disabled={pickerOffset === 0}
                      className="px-2 py-0.5 rounded bg-white border border-rose-200 disabled:opacity-40 cursor-pointer"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPickerOffset((o) =>
                          o + 12 < LOVE_LIBRARY_1000.length ? o + 12 : 0
                        )
                      }
                      className="px-2 py-0.5 rounded bg-white border border-rose-200 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {pickerSlice.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => {
                        setMessage(entry.text);
                        setShowShayariPicker(false);
                        festiveAudio.playCoin();
                      }}
                      className="w-full text-left p-2.5 rounded-lg bg-white hover:bg-rose-100/60 border border-rose-100 cursor-pointer transition-colors"
                    >
                      <div className="text-[11px] font-semibold text-rose-700">
                        #{entry.index} · {entry.category} · {entry.title}
                      </div>
                      <div className="text-xs text-rose-950 line-clamp-2 mt-0.5">
                        {entry.text}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-stretch gap-3">
              <div className="w-20 shrink-0 rounded-xl border border-rose-200 bg-rose-50/60 flex flex-col items-center justify-center p-2 text-center">
                <AnimatedStickerArt stickerId={selectedSticker.id} className="w-12 h-12" />
                <span className="text-[10px] font-semibold text-rose-800 truncate max-w-full mt-1">
                  Sticker
                </span>
              </div>
              <textarea
                rows={4}
                maxLength={600}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write something heartfelt, romantic shayari, or a Christmas wish..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-rose-200 bg-rose-50/30 text-sm text-rose-950 focus:outline-2 focus:outline-rose-500 resize-y"
              />
            </div>
          </div>

          {/* Mic Allowed & Voice Message Recorder Studio */}
          <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50/80 to-pink-50/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-rose-600" />
                <span className="text-xs font-bold text-rose-950">
                  Mic &amp; Voice Message Gift (up to {MAX_VOICE_SECONDS}s)
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                <ShieldCheck
                  className={`w-3.5 h-3.5 ${
                    micPermission === 'granted' ? 'text-emerald-600' : 'text-amber-600'
                  }`}
                />
                <span
                  className={
                    micPermission === 'granted'
                      ? 'text-emerald-700'
                      : micPermission === 'denied'
                      ? 'text-red-700'
                      : 'text-amber-800'
                  }
                >
                  {micPermission === 'granted'
                    ? 'Mic Allowed'
                    : micPermission === 'denied'
                    ? 'Mic Blocked'
                    : micPermission === 'unsupported'
                    ? 'Mic Unsupported'
                    : 'Mic Ready'}
                </span>
              </div>
            </div>

            {!voiceDataUrl ? (
              <div className="flex flex-wrap items-center gap-2.5">
                {micPermission !== 'granted' && micPermission !== 'unsupported' && (
                  <button
                    type="button"
                    onClick={handleAllowMic}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-emerald-400 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Allow Mic</span>
                  </button>
                )}

                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <Mic className="w-4 h-4" />
                    <span>Record Voice Message</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>Stop &amp; Attach ({recordSeconds}s)</span>
                  </button>
                )}

                {isRecording && (
                  <div className="flex items-end gap-1 h-7 px-2" aria-hidden="true">
                    {[0, 1, 2, 3, 4, 5].map((bar) => (
                      <span
                        key={bar}
                        className="w-1.5 h-6 rounded-full bg-rose-600 animate-equalizer"
                        style={{ animationDelay: `${bar * 0.11}s` }}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <audio controls src={voiceDataUrl} className="h-10 flex-1 min-w-0" />
                <button
                  type="button"
                  onClick={() => setVoiceDataUrl('')}
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-rose-300 bg-white hover:bg-rose-100 text-rose-900 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Voice</span>
                </button>
              </div>
            )}

            {voiceError && <p className="text-xs text-red-700 font-medium">{voiceError}</p>}
          </div>

          {/* Attach Romantic / Christmas Song */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-amber-700" />
                <span className="text-xs font-bold text-rose-950">
                  Attach Love Song &amp; Dedication
                </span>
              </div>
              {selectedSong && (
                <span className="text-[11px] font-medium text-amber-800">
                  Selected: {selectedSong.title}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {LOVE_SONGS.map((sg) => {
                const isSelected = sg.id === songId;
                const isPlaying = previewPlayingSongId === sg.id;
                return (
                  <div
                    key={sg.id}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition-colors ${
                      isSelected
                        ? 'border-amber-500 bg-white shadow-xs'
                        : 'border-amber-200/70 bg-white/80 hover:border-amber-400'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSongId(isSelected ? '' : sg.id)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="text-xs font-bold text-rose-950 truncate">
                        {sg.title}
                      </div>
                      <div className="text-[11px] text-rose-800/75 truncate">{sg.mood}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSongPreview(sg.id)}
                      aria-label={isPlaying ? `Stop ${sg.title}` : `Preview ${sg.title}`}
                      className={`min-h-[36px] min-w-[36px] rounded-lg inline-flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                        isPlaying
                          ? 'bg-rose-600 text-white'
                          : 'bg-amber-100 hover:bg-amber-200 text-amber-900'
                      }`}
                    >
                      {isPlaying ? (
                        <Square className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-rose-900">
                Optional Song Dedication Note
              </span>
              <input
                type="text"
                maxLength={120}
                value={songDedication}
                onChange={(e) => setSongDedication(e.target.value)}
                placeholder="e.g. Play this holiday song while thinking of us"
                className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-amber-200 bg-white text-xs text-rose-950 focus:outline-2 focus:outline-amber-500"
              />
            </label>
          </div>

          {/* 5 Card Themes */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-rose-900">
              Choose Open Card Theme (5 Christmas Editions)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {GIFT_THEMES.map((theme) => {
                const isSelected = theme.id === themeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setThemeId(theme.id);
                      setPreviewTab('card');
                    }}
                    className={`min-h-[54px] p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-rose-600 bg-rose-50 ring-1 ring-rose-300'
                        : 'border-rose-200 bg-white hover:border-rose-300'
                    }`}
                  >
                    <div className="text-xs font-bold text-rose-950">{theme.name}</div>
                    <div className="text-[11px] text-rose-800/75 truncate mt-0.5">
                      {theme.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Attach Animated GIF / Sticker */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-rose-900">
              Attach Animated GIF or Sticker
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {FESTIVE_STICKERS.map((stk) => {
                const isChosen = stk.id === stickerId;
                return (
                  <button
                    key={stk.id}
                    type="button"
                    onClick={() => {
                      setStickerId(stk.id);
                      setPreviewTab('card');
                    }}
                    className={`min-h-[68px] p-2 rounded-xl border flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                      isChosen
                        ? 'border-rose-600 bg-rose-50 text-rose-950 font-semibold'
                        : 'border-rose-200 bg-white text-rose-800 hover:border-rose-300'
                    }`}
                  >
                    <AnimatedStickerArt stickerId={stk.id} className="w-8 h-8" />
                    <span className="text-[11px] truncate max-w-full">{stk.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Anime Character Stamp */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-rose-900">
              Anime Character Stamp (All {unlockedChars.length} Unlocked)
            </span>
            <div className="flex flex-wrap gap-2">
              {unlockedChars.map((ch) => {
                const isChosen = ch.id === characterId;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setCharacterId(ch.id)}
                    className={`min-h-[44px] pl-1.5 pr-3 py-1 rounded-xl border inline-flex items-center gap-2 cursor-pointer transition-colors ${
                      isChosen
                        ? 'border-rose-600 bg-rose-50 text-rose-950 font-semibold'
                        : 'border-rose-200 bg-white text-rose-800 hover:border-rose-300'
                    }`}
                  >
                    <img
                      src={ch.image}
                      alt={ch.name}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-lg object-cover bg-white"
                    />
                    <span className="text-xs whitespace-nowrap">{ch.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800 flex flex-wrap items-center justify-between gap-2">
              <span>{error}</span>
              {!canAfford && (
                <button
                  type="button"
                  onClick={onGoPlay}
                  className="font-semibold underline text-red-900 cursor-pointer"
                >
                  Play Games to Earn Coins
                </button>
              )}
            </div>
          )}

          {/* Privacy Notice */}
          <p className="text-xs text-rose-800/75 leading-relaxed">
            Privacy note: Gift details (including voice message and promises) are encoded inside
            the URL link itself so it works without logins or servers. Anyone with the link can
            read and listen to the gift.
          </p>

          <button
            type="submit"
            disabled={isSealingLink}
            className={`w-full min-h-[48px] px-5 py-3 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              canAfford
                ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
                : 'bg-rose-100 hover:bg-rose-200 text-rose-900'
            }`}
          >
            {canAfford ? <Gift className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>
              {isSealingLink
                ? 'Wrapping Paper & Sealing Bow...'
                : `Generate Mystery Link · ${GIFT_CREATOR_COST} Coins (Balance: ${progress.coins})`}
            </span>
          </button>
        </form>

        {/* Live Wrapped Box + Open Card Preview Column */}
        <div className="lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-rose-900">Live Preview</span>
            <div className="inline-flex p-1 rounded-xl bg-rose-100 border border-rose-200">
              <button
                type="button"
                onClick={() => setPreviewTab('box')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  previewTab === 'box' ? 'bg-white text-rose-950 shadow-xs' : 'text-rose-800'
                }`}
              >
                Wrapped Box
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab('card')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  previewTab === 'card' ? 'bg-white text-rose-950 shadow-xs' : 'text-rose-800'
                }`}
              >
                Open Card
              </button>
            </div>
          </div>

          {previewTab === 'box' ? (
            <div className="rounded-3xl border border-rose-200 bg-gradient-to-b from-rose-950 via-rose-900 to-pink-950 p-7 text-center text-white shadow-md space-y-5">
              <div className="text-xs font-semibold text-amber-200">
                {selectedPattern.name} Wrap · {selectedBow.name} Bow
              </div>
              <div className="flex justify-center py-2">
                <WrappedAnimeBoxArt
                  pattern={selectedPattern}
                  bow={selectedBow}
                  label={`For ${recipient.trim() || 'Someone Special'}`}
                  isWobbling={isSealingLink}
                  className="w-52 h-48 animate-ribbon-glow"
                />
              </div>
              <p className="text-xs text-rose-100">
                Hiding inside: <strong>{selectedToy.name}</strong>,{' '}
                <strong>{selectedPromises.length} Love Promises</strong>
                {voiceDataUrl ? ', Voice Message' : ''}
                {selectedSong ? `, & ${selectedSong.title}` : ''}.
              </p>
            </div>
          ) : (
            <div
              className={`relative rounded-3xl border overflow-hidden p-6 sm:p-7 shadow-md min-h-[360px] flex flex-col justify-between ${selectedTheme.cardBg} ${selectedTheme.cardBorder} ${selectedTheme.textColor}`}
            >
              {selectedTheme.hasStarlightPattern && (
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

              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="text-xs font-semibold opacity-90">
                  {giftMood} · {selectedTheme.name}
                </div>
                <Sparkles className="w-4 h-4 opacity-90" />
              </div>

              <div className="relative z-10 my-4 space-y-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className={`text-xs font-medium ${selectedTheme.mutedColor}`}>
                    For {recipient.trim() || 'Someone Special'}
                  </div>
                  <div className="flex items-center gap-2 rounded-2xl bg-white/15 backdrop-blur-xs px-2.5 py-1.5">
                    <GiftToyIllustration toyId={selectedToy.id} className="w-8 h-8" />
                    <span className="text-[11px] font-semibold">{selectedToy.name}</span>
                  </div>
                </div>

                {/* Sticker + Message Hero Pairing */}
                <div className="flex items-start gap-3 rounded-2xl bg-white/12 p-3.5 border border-white/20">
                  <AnimatedStickerArt
                    stickerId={selectedSticker.id}
                    className="w-14 h-14 shrink-0"
                  />
                  <p className="font-display text-lg font-semibold leading-snug whitespace-pre-wrap break-words flex-1">
                    {message.trim() ||
                      'Your heartfelt holiday message or shayari will appear here beside your sticker.'}
                  </p>
                </div>

                {/* Sealed Promises Preview */}
                {selectedPromises.length > 0 && (
                  <div className="rounded-xl bg-white/12 p-3 border border-white/15 space-y-1">
                    <div className="text-[11px] font-bold">
                      Sealed Love Promises ({selectedPromises.length}):
                    </div>
                    {selectedPromises.slice(0, 3).map((pr, idx) => (
                      <div key={idx} className="text-[11px] opacity-90 truncate">
                        ♥ {pr}
                      </div>
                    ))}
                    {selectedPromises.length > 3 && (
                      <div className="text-[10px] opacity-75">
                        +{selectedPromises.length - 3} more promises inside
                      </div>
                    )}
                  </div>
                )}

                {(selectedSong || songDedication.trim() || voiceDataUrl) && (
                  <div className="rounded-xl bg-white/15 px-3 py-2 text-xs space-y-1">
                    {voiceDataUrl && (
                      <div className="flex items-center gap-1.5 font-semibold">
                        <Mic className="w-3.5 h-3.5 shrink-0" />
                        <span>Voice Message Attached</span>
                      </div>
                    )}
                    {selectedSong && (
                      <div className="flex items-center gap-1.5 font-semibold">
                        <Music className="w-3.5 h-3.5 shrink-0" />
                        <span>Song: {selectedSong.title}</span>
                      </div>
                    )}
                    {songDedication.trim() && (
                      <div className={`text-[11px] ${selectedTheme.mutedColor}`}>
                        Dedication: {songDedication.trim()}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="relative z-10 flex items-center justify-between gap-3 pt-4 border-t border-current/15">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={selectedChar.image}
                    alt={selectedChar.name}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-xl object-cover bg-white border border-white/60 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className={`text-[11px] ${selectedTheme.mutedColor}`}>
                      Sent with love by
                    </div>
                    <div className="text-sm font-bold truncate">
                      {sender.trim() || 'Secret Santa'}
                    </div>
                  </div>
                </div>
                <Heart className="w-5 h-5 fill-current opacity-85 shrink-0" />
              </div>
            </div>
          )}

          {/* Link Wrapping Animation Stage */}
          {isSealingLink && (
            <div className="rounded-2xl border border-amber-300 bg-gradient-to-br from-rose-50 to-amber-50 p-6 text-center space-y-3 animate-burst-pop">
              <div className="flex justify-center">
                <WrappedAnimeBoxArt
                  pattern={selectedPattern}
                  bow={selectedBow}
                  label=""
                  isWobbling
                  className="w-24 h-24"
                />
              </div>
              <div className="font-display text-lg font-bold text-rose-950">
                Wrapping {selectedPattern.name} &amp; Tying {selectedBow.name} Bow...
              </div>
              <p className="text-xs text-rose-800/80">
                Sealing your Teddy/Jewelry gift, love promises, sticker, and voice note!
              </p>
            </div>
          )}

          {/* Generated Link Actions */}
          {generated && !isSealingLink && (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50/90 p-5 space-y-3 animate-burst-pop">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-900">
                  Animated Christmas Gift Link Ready!
                </span>
                <Sparkles className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="rounded-xl bg-white border border-emerald-200 px-3 py-2 text-xs font-mono-num text-rose-950 break-all max-h-20 overflow-y-auto">
                {generated.url}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share / WhatsApp</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenGiftLink(generated.payload, generated.hash)}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-rose-300 bg-white hover:bg-rose-50 text-rose-900 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open Animated Christmas Unwrap Card</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
