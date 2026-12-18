import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gift,
  Heart,
  Music,
  Play,
  Search,
  Shuffle,
  Sparkles,
  Square,
} from 'lucide-react';
import { FESTIVE_STICKERS, GIFT_TOYS, LOVE_SONGS } from '../types/christmas';
import {
  LOVE_CATEGORIES,
  LOVE_LIBRARY_1000,
  LoveCategory,
} from '../data/loveLibrary1000';
import { AnimatedStickerArt, GiftToyIllustration } from './ToyAndStickerArt';
import { festiveAudio } from '../utils/audio';

interface IdeasAndShayariHubProps {
  onUseMessageInCreator: (opts: {
    message?: string;
    stickerId?: string;
    toyId?: string;
    songId?: string;
  }) => void;
}

const PAGE_SIZE = 24;

export const IdeasAndShayariHub: React.FC<IdeasAndShayariHubProps> = ({
  onUseMessageInCreator,
}) => {
  const [section, setSection] = useState<'library' | 'toys' | 'stickers' | 'songs'>('library');
  const [categoryFilter, setCategoryFilter] = useState<'All' | LoveCategory>('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const [playingSongId, setPlayingSongId] = useState<string | null>(null);

  const filteredEntries = useMemo(() => {
    const cleanQ = query.trim().toLowerCase();
    return LOVE_LIBRARY_1000.filter((entry) => {
      if (categoryFilter !== 'All' && entry.category !== categoryFilter) {
        return false;
      }
      if (!cleanQ) return true;
      return (
        entry.title.toLowerCase().includes(cleanQ) ||
        entry.text.toLowerCase().includes(cleanQ) ||
        entry.category.toLowerCase().includes(cleanQ)
      );
    });
  }, [categoryFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedEntries = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredEntries.slice(start, start + PAGE_SIZE);
  }, [filteredEntries, safePage]);

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      festiveAudio.playCoin();
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const handleRandomPick = () => {
    if (filteredEntries.length === 0) return;
    const randIndex = Math.floor(Math.random() * filteredEntries.length);
    const chosen = filteredEntries[randIndex];
    setPage(Math.floor(randIndex / PAGE_SIZE) + 1);
    setSpotlightId(chosen.id);
    festiveAudio.playStar();
  };

  const handleToggleSong = (songId: string) => {
    if (playingSongId === songId) {
      festiveAudio.stopSong();
      setPlayingSongId(null);
      return;
    }
    const found = LOVE_SONGS.find((s) => s.id === songId);
    if (!found) return;
    setPlayingSongId(songId);
    festiveAudio.playSong(found.notes, found.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-rose-950">
            {LOVE_LIBRARY_1000.length.toLocaleString()}+ Love Thoughts, Shayari &amp; Gifts
          </h2>
          <p className="text-sm text-rose-900/75 mt-1">
            Browse over a thousand love thoughts, romantic shayari, real love gift ideas,
            unlocked gift toys, festive songs, and stickers—ready to wrap into a mystery link.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-rose-100/80 border border-rose-200 self-start">
          <button
            type="button"
            onClick={() => setSection('library')}
            className={`min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              section === 'library'
                ? 'bg-white text-rose-950 shadow-sm'
                : 'text-rose-800 hover:text-rose-950'
            }`}
          >
            1,000+ Thoughts &amp; Gifts
          </button>
          <button
            type="button"
            onClick={() => setSection('toys')}
            className={`min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              section === 'toys'
                ? 'bg-white text-rose-950 shadow-sm'
                : 'text-rose-800 hover:text-rose-950'
            }`}
          >
            Gift Toys
          </button>
          <button
            type="button"
            onClick={() => setSection('songs')}
            className={`min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              section === 'songs'
                ? 'bg-white text-rose-950 shadow-sm'
                : 'text-rose-800 hover:text-rose-950'
            }`}
          >
            Love Songs
          </button>
          <button
            type="button"
            onClick={() => setSection('stickers')}
            className={`min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              section === 'stickers'
                ? 'bg-white text-rose-950 shadow-sm'
                : 'text-rose-800 hover:text-rose-950'
            }`}
          >
            GIFs &amp; Stickers
          </button>
        </div>
      </div>

      {/* Section 1: 1,000+ Love Thoughts, Shayari, Love Gift Ideas & Wishes */}
      {section === 'library' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-rose-200 bg-white/95 p-4 space-y-3 shadow-xs">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-rose-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search 1,100+ love thoughts, shayari, rose gifts, chocolate..."
                  className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-rose-200 bg-rose-50/30 text-sm text-rose-950 focus:outline-2 focus:outline-rose-500"
                />
              </div>

              <button
                type="button"
                onClick={handleRandomPick}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-rose-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shrink-0"
              >
                <Shuffle className="w-4 h-4" />
                <span>Random Love Pick</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {LOVE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(cat);
                      setPage(1);
                    }}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors border ${
                      categoryFilter === cat
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'bg-white border-rose-200 text-rose-800 hover:border-rose-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="text-xs font-medium text-rose-800 font-mono-num">
                {filteredEntries.length.toLocaleString()} matches · Page {safePage}/{totalPages}
              </div>
            </div>
          </div>

          {pagedEntries.length === 0 ? (
            <div className="rounded-2xl border border-rose-200 bg-white/95 p-8 text-center text-sm text-rose-800">
              No love notes matched &ldquo;{query}&rdquo;. Try another word or switch category!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pagedEntries.map((item) => {
                const isSpotlight = spotlightId === item.id;
                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl border bg-white/95 p-5 flex flex-col justify-between shadow-xs transition-all ${
                      isSpotlight
                        ? 'border-amber-400 ring-2 ring-amber-300/60'
                        : 'border-rose-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-rose-700">
                        <span>{item.category}</span>
                        <span className="font-mono-num text-rose-500">#{item.index}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-rose-950 mt-0.5">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm text-rose-900 leading-relaxed whitespace-pre-line bg-rose-50/70 border border-rose-100 rounded-xl p-3.5">
                        {item.text}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyText(item.id, item.text)}
                        className="min-h-[42px] px-3 py-2 rounded-xl border border-rose-300 bg-white hover:bg-rose-50 text-rose-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onUseMessageInCreator({ message: item.text })}
                        className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        <span>Send as Love Gift</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 disabled:opacity-40 text-xs font-semibold text-rose-900 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <span className="text-xs font-bold text-rose-950 font-mono-num">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 disabled:opacity-40 text-xs font-semibold text-rose-900 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Section 2: All 6 Free Gift Toys */}
      {section === 'toys' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {GIFT_TOYS.map((toy) => (
            <div
              key={toy.id}
              className="rounded-2xl border border-rose-200 bg-white/95 p-5 flex flex-col justify-between shadow-sm"
            >
              <div>
                <div
                  className="h-28 rounded-xl border border-rose-100 flex items-center justify-center mb-4"
                  style={{ backgroundColor: toy.bgTint }}
                >
                  <GiftToyIllustration toyId={toy.id} className="w-20 h-20" />
                </div>
                <div className="text-[11px] font-semibold text-emerald-700">
                  Unlocked · {toy.category}
                </div>
                <h3 className="font-display text-lg font-bold text-rose-950 mt-0.5">
                  {toy.name}
                </h3>
                <p className="text-xs text-rose-900/75 mt-1 leading-relaxed">
                  {toy.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onUseMessageInCreator({ toyId: toy.id })}
                className="mt-4 w-full min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Gift className="w-4 h-4" />
                <span>Send This Toy in a Gift</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Section 3: Romantic & Holiday Songs */}
      {section === 'songs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {LOVE_SONGS.map((song) => {
            const isPlaying = playingSongId === song.id;
            return (
              <div
                key={song.id}
                className="rounded-2xl border border-rose-200 bg-white/95 p-5 flex flex-col justify-between shadow-sm"
              >
                <div className="space-y-2">
                  <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
                    <Music className="w-5 h-5" />
                  </div>
                  <div className="text-[11px] font-semibold text-rose-700">{song.mood}</div>
                  <h3 className="font-display text-lg font-bold text-rose-950">{song.title}</h3>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleToggleSong(song.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      isPlaying
                        ? 'border-rose-600 bg-rose-50 text-rose-950'
                        : 'border-amber-300 bg-amber-50/70 hover:bg-amber-100 text-rose-950'
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Listen</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onUseMessageInCreator({ songId: song.id })}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>Send Song</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Section 4: Animated GIFs & Stickers */}
      {section === 'stickers' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FESTIVE_STICKERS.map((sticker) => (
            <div
              key={sticker.id}
              className="rounded-2xl border border-rose-200 bg-white/95 p-5 flex flex-col justify-between text-center shadow-sm"
            >
              <div>
                <div className="h-28 rounded-xl bg-rose-50/80 border border-rose-100 flex items-center justify-center mb-4">
                  <AnimatedStickerArt stickerId={sticker.id} className="w-20 h-20" />
                </div>
                <div className="text-[11px] font-medium text-amber-700">
                  {sticker.kind === 'gif' ? 'Animated Holiday GIF' : 'Festive Sticker'}
                </div>
                <h3 className="font-display text-base font-bold text-rose-950 mt-0.5">
                  {sticker.name}
                </h3>
                <p className="text-xs text-rose-900/75 mt-1">{sticker.caption}</p>
              </div>

              <button
                type="button"
                onClick={() => onUseMessageInCreator({ stickerId: sticker.id })}
                className="mt-4 w-full min-h-[44px] px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Send in Gift Card</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
