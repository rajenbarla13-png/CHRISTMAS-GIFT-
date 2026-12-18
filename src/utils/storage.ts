import {
  ANIME_CHARACTERS,
  BOW_COLORS,
  BowColorId,
  COSTUME_AURAS,
  FESTIVE_STICKERS,
  GIFT_TOYS,
  GiftPayload,
  GiftThemeId,
  LOVE_SONGS,
  PlayerProgress,
  WRAPPING_PATTERNS,
  WrappingPatternId,
} from '../types/christmas';

const STORAGE_KEY = 'christmas_mystery_gifts_v1';

const ALL_CHARACTER_IDS = ANIME_CHARACTERS.map((c) => c.id);
const ALL_COSTUME_IDS = COSTUME_AURAS.map((a) => a.id);
const ALL_TOY_IDS = GIFT_TOYS.map((t) => t.id);

export const DEFAULT_PROGRESS: PlayerProgress = {
  coins: 25,
  totalStars: 0,
  gamesFinished: 0,
  roomWins: 0,
  bestJumpDistance: 0,
  bestJumpScore: 0,
  bestTapStars: 0,
  coupleMinutesSpent: 0,
  coupleBondHearts: 0,
  unlockedCharacters: ALL_CHARACTER_IDS,
  equippedCharacter: ANIME_CHARACTERS[0].id,
  partnerCharacter: ANIME_CHARACTERS[2].id,
  unlockedCostumes: ALL_COSTUME_IDS,
  equippedCostume: COSTUME_AURAS[0].id,
  unlockedToys: ALL_TOY_IDS,
  lastDailyJarDate: '',
};

export function loadProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;

    const validCharIds = new Set(ALL_CHARACTER_IDS);
    const validCostumeIds = new Set(ALL_COSTUME_IDS);

    const equippedCharacter =
      typeof parsed.equippedCharacter === 'string' &&
      validCharIds.has(parsed.equippedCharacter)
        ? parsed.equippedCharacter
        : ANIME_CHARACTERS[0].id;

    const partnerCharacter =
      typeof parsed.partnerCharacter === 'string' &&
      validCharIds.has(parsed.partnerCharacter)
        ? parsed.partnerCharacter
        : ANIME_CHARACTERS[2].id;

    const equippedCostume =
      typeof parsed.equippedCostume === 'string' &&
      validCostumeIds.has(parsed.equippedCostume)
        ? parsed.equippedCostume
        : COSTUME_AURAS[0].id;

    return {
      coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? Math.floor(parsed.coins) : 25,
      totalStars:
        typeof parsed.totalStars === 'number' && parsed.totalStars >= 0
          ? Math.floor(parsed.totalStars)
          : 0,
      gamesFinished:
        typeof parsed.gamesFinished === 'number' && parsed.gamesFinished >= 0
          ? Math.floor(parsed.gamesFinished)
          : 0,
      roomWins:
        typeof parsed.roomWins === 'number' && parsed.roomWins >= 0
          ? Math.floor(parsed.roomWins)
          : 0,
      bestJumpDistance:
        typeof parsed.bestJumpDistance === 'number' && parsed.bestJumpDistance >= 0
          ? Math.floor(parsed.bestJumpDistance)
          : 0,
      bestJumpScore:
        typeof parsed.bestJumpScore === 'number' && parsed.bestJumpScore >= 0
          ? Math.floor(parsed.bestJumpScore)
          : 0,
      bestTapStars:
        typeof parsed.bestTapStars === 'number' && parsed.bestTapStars >= 0
          ? Math.floor(parsed.bestTapStars)
          : 0,
      coupleMinutesSpent:
        typeof parsed.coupleMinutesSpent === 'number' && parsed.coupleMinutesSpent >= 0
          ? Math.floor(parsed.coupleMinutesSpent)
          : 0,
      coupleBondHearts:
        typeof parsed.coupleBondHearts === 'number' && parsed.coupleBondHearts >= 0
          ? Math.floor(parsed.coupleBondHearts)
          : 0,
      unlockedCharacters: [...ALL_CHARACTER_IDS],
      equippedCharacter,
      partnerCharacter,
      unlockedCostumes: [...ALL_COSTUME_IDS],
      equippedCostume,
      unlockedToys: [...ALL_TOY_IDS],
      lastDailyJarDate:
        typeof parsed.lastDailyJarDate === 'string' ? parsed.lastDailyJarDate : '',
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

const VALID_THEMES: Set<GiftThemeId> = new Set([
  'christmas',
  'pink-love',
  'winter-crystal',
  'golden-mystery',
  'anime-starlight',
]);

export function encodeGiftToHash(payload: GiftPayload): string {
  const safeVoice =
    payload.voiceDataUrl &&
    payload.voiceDataUrl.startsWith('data:audio/') &&
    payload.voiceDataUrl.length <= 65000
      ? payload.voiceDataUrl
      : '';

  const safePromises = Array.isArray(payload.promises)
    ? payload.promises
        .map((p) => p.trim().slice(0, 120))
        .filter((p) => p.length > 0)
        .slice(0, 6)
    : [];

  const compact = {
    s: payload.sender.trim().slice(0, 60),
    r: payload.recipient.trim().slice(0, 60),
    m: payload.message.trim().slice(0, 600),
    t: payload.theme,
    wp: payload.wrappingPattern || WRAPPING_PATTERNS[0].id,
    bc: payload.bowColor || BOW_COLORS[0].id,
    pr: safePromises,
    md: (payload.giftMood || '').trim().slice(0, 48),
    c: payload.characterId || ANIME_CHARACTERS[0].id,
    toy: payload.toyId || '',
    stk: payload.stickerId || '',
    sg: payload.songId || '',
    sd: (payload.songDedication || '').trim().slice(0, 120),
    v: safeVoice,
    d: payload.createdAt,
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return `#gift=${toBase64Url(bytes)}`;
}

export function decodeGiftFromHash(hash: string): GiftPayload | null {
  try {
    if (!hash || !hash.startsWith('#gift=')) return null;
    const token = hash.slice('#gift='.length).trim();
    if (!token) return null;
    const bytes = fromBase64Url(token);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as {
      s?: unknown;
      r?: unknown;
      m?: unknown;
      t?: unknown;
      wp?: unknown;
      bc?: unknown;
      pr?: unknown;
      md?: unknown;
      c?: unknown;
      toy?: unknown;
      stk?: unknown;
      sg?: unknown;
      sd?: unknown;
      v?: unknown;
      d?: unknown;
    };

    if (
      typeof parsed.s !== 'string' ||
      typeof parsed.r !== 'string' ||
      typeof parsed.m !== 'string'
    ) {
      return null;
    }

    const theme: GiftThemeId =
      typeof parsed.t === 'string' && VALID_THEMES.has(parsed.t as GiftThemeId)
        ? (parsed.t as GiftThemeId)
        : 'christmas';

    const wrappingPattern: WrappingPatternId =
      typeof parsed.wp === 'string' && WRAPPING_PATTERNS.some((w) => w.id === parsed.wp)
        ? (parsed.wp as WrappingPatternId)
        : WRAPPING_PATTERNS[0].id;

    const bowColor: BowColorId =
      typeof parsed.bc === 'string' && BOW_COLORS.some((b) => b.id === parsed.bc)
        ? (parsed.bc as BowColorId)
        : BOW_COLORS[0].id;

    const promises = Array.isArray(parsed.pr)
      ? parsed.pr
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim().slice(0, 120))
          .slice(0, 6)
      : undefined;

    const giftMood =
      typeof parsed.md === 'string' && parsed.md.trim().length > 0
        ? parsed.md.trim().slice(0, 48)
        : undefined;

    const charId =
      typeof parsed.c === 'string' && ANIME_CHARACTERS.some((ch) => ch.id === parsed.c)
        ? parsed.c
        : ANIME_CHARACTERS[0].id;

    const toyId =
      typeof parsed.toy === 'string' && GIFT_TOYS.some((t) => t.id === parsed.toy)
        ? parsed.toy
        : undefined;

    const stickerId =
      typeof parsed.stk === 'string' && FESTIVE_STICKERS.some((st) => st.id === parsed.stk)
        ? parsed.stk
        : undefined;

    const songId =
      typeof parsed.sg === 'string' && LOVE_SONGS.some((sg) => sg.id === parsed.sg)
        ? parsed.sg
        : undefined;

    const songDedication =
      typeof parsed.sd === 'string' && parsed.sd.trim().length > 0
        ? parsed.sd.trim().slice(0, 120)
        : undefined;

    const voiceDataUrl =
      typeof parsed.v === 'string' &&
      parsed.v.startsWith('data:audio/') &&
      parsed.v.length <= 65000
        ? parsed.v
        : undefined;

    return {
      sender: parsed.s.slice(0, 60),
      recipient: parsed.r.slice(0, 60),
      message: parsed.m.slice(0, 600),
      theme,
      wrappingPattern,
      bowColor,
      promises,
      giftMood,
      characterId: charId,
      toyId,
      stickerId,
      songId,
      songDedication,
      voiceDataUrl,
      createdAt: typeof parsed.d === 'number' ? parsed.d : Date.now(),
    };
  } catch {
    return null;
  }
}
