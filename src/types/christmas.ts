export type AppTab = 'home' | 'play' | 'ideas' | 'create';

export type GiftThemeId =
  | 'christmas'
  | 'pink-love'
  | 'winter-crystal'
  | 'golden-mystery'
  | 'anime-starlight';

export interface GiftTheme {
  id: GiftThemeId;
  name: string;
  subtitle: string;
  cardBg: string;
  cardBorder: string;
  textColor: string;
  mutedColor: string;
  accentBg: string;
  accentText: string;
  ribbonColor: string;
  boxGradient: string;
  hasStarlightPattern?: boolean;
}

export interface AnimeCharacter {
  id: string;
  name: string;
  title: string;
  image: string;
  cost: number;
  jumpBoost: number;
  coinBonusLabel: string;
  accentHex: string;
  ringHex: string;
  bio: string;
}

export interface CostumeAura {
  id: string;
  name: string;
  description: string;
  cost: number;
  trailColor: string;
  glowColor: string;
  sparkleShape: 'heart' | 'snowflake' | 'star' | 'sakura';
}

export interface GiftToy {
  id: string;
  name: string;
  category: string;
  cost: number;
  description: string;
  accentColor: string;
  bgTint: string;
}

export interface FestiveSticker {
  id: string;
  name: string;
  kind: 'gif' | 'sticker';
  caption: string;
  primaryColor: string;
  secondaryColor: string;
}

export interface ShayariItem {
  id: string;
  category: 'Romantic Shayari' | 'Christmas Love' | 'Sweet Thoughts' | 'Friendship';
  title: string;
  lines: string;
}

export interface CoupleWorldSpot {
  id: string;
  name: string;
  x: number;
  y: number;
  radius: number;
  color: string;
  rewardCoins: number;
  bondGain: number;
  promptText: string;
  memoryLine: string;
}

export interface LoveSong {
  id: string;
  title: string;
  mood: string;
  tempoMs: number;
  notes: Array<{ freq: number; dur: number }>;
}

export type WrappingPatternId =
  | 'sakura-blossom'
  | 'akatsuki-clouds'
  | 'starlight-seals'
  | 'holly-stripes'
  | 'chibi-snow'
  | 'midnight-constellation';

export interface WrappingPattern {
  id: WrappingPatternId;
  name: string;
  subtitle: string;
  bgStyle: string;
  bgSize: string;
  baseColor: string;
}

export type BowColorId =
  | 'gold-champagne'
  | 'crimson-velvet'
  | 'blush-sakura'
  | 'ivory-silk'
  | 'royal-amethyst'
  | 'emerald-holly';

export interface BowColor {
  id: BowColorId;
  name: string;
  ribbonHex: string;
  ribbonTrimHex: string;
  swatchClass: string;
}

export interface GiftPayload {
  sender: string;
  recipient: string;
  message: string;
  theme: GiftThemeId;
  wrappingPattern?: WrappingPatternId;
  bowColor?: BowColorId;
  promises?: string[];
  giftMood?: string;
  characterId?: string;
  toyId?: string;
  stickerId?: string;
  songId?: string;
  songDedication?: string;
  voiceDataUrl?: string;
  createdAt: number;
}

export interface PlayerProgress {
  coins: number;
  totalStars: number;
  gamesFinished: number;
  roomWins: number;
  bestJumpDistance: number;
  bestJumpScore: number;
  bestTapStars: number;
  coupleMinutesSpent: number;
  coupleBondHearts: number;
  unlockedCharacters: string[];
  equippedCharacter: string;
  partnerCharacter: string;
  unlockedCostumes: string[];
  equippedCostume: string;
  unlockedToys: string[];
  lastDailyJarDate: string;
}

export const ANIME_CHARACTERS: AnimeCharacter[] = [
  {
    id: 'sakura-santa',
    name: 'Sakura Haruno',
    title: 'Crimson Holly Santa',
    image: '/assets/aistudio/5d949e2b-e121-435a-88c1-3a0f457552c6_d4c8e203.jpeg',
    cost: 0,
    jumpBoost: 1.0,
    coinBonusLabel: 'Unlocked · Spring Leap',
    accentHex: '#D91B49',
    ringHex: '#FDA4AF',
    bio: 'Cheery crimson Santa outfit with mistletoe trim and lively springtime jumps.',
  },
  {
    id: 'hinata-snow',
    name: 'Hinata Hyuga',
    title: 'Lavender Winter Elf',
    image: '/assets/aistudio/e01f463e-da09-4c95-9569-2d83e47d511a_9c82ba1c.jpeg',
    cost: 0,
    jumpBoost: 1.04,
    coinBonusLabel: 'Unlocked · +4% Air Lift',
    accentHex: '#9333EA',
    ringHex: '#D8B4FE',
    bio: 'Gentle lavender Santa cloak carrying a cozy sack of winter wishes.',
  },
  {
    id: 'gojo-santa',
    name: 'Satoru Gojo',
    title: 'Limitless Santa',
    image: '/assets/aistudio/___________________c6118357.jpeg',
    cost: 0,
    jumpBoost: 1.08,
    coinBonusLabel: 'Unlocked · +8% Sky Drift',
    accentHex: '#E11D48',
    ringHex: '#E2E8F0',
    bio: 'Cheerful Santa hat with holly trim and sparkling limitless winter charm.',
  },
  {
    id: 'geto-tree',
    name: 'Suguru Geto',
    title: 'Holiday Tree Spirit',
    image: '/assets/aistudio/c65dd779-31c2-4352-bd6c-1f987e17c5c0_9835f718.jpeg',
    cost: 0,
    jumpBoost: 1.06,
    coinBonusLabel: 'Unlocked · +6% Star Glow',
    accentHex: '#15803D',
    ringHex: '#FDE047',
    bio: 'Festive pine ornaments, candy canes, and a golden Christmas star crown.',
  },
  {
    id: 'geto-wolf',
    name: 'Wolf Chibi Geto',
    title: 'Cozy Winter Wolf',
    image: '/assets/aistudio/f74971f5-6779-4a13-8c73-ddc0fe9e285a_1a4982ca.jpeg',
    cost: 0,
    jumpBoost: 1.07,
    coinBonusLabel: 'Unlocked · +7% Swift Dash',
    accentHex: '#475569',
    ringHex: '#FBCFE8',
    bio: 'Adorable fluffy wolf ears and tail curled up for warm snowy cuddles.',
  },
  {
    id: 'sasuke-santa',
    name: 'Sasuke Uchiha',
    title: 'Midnight Holly Claus',
    image: '/assets/aistudio/PinkBorb___OPEN_EMOTE_COMMISSIONS_on_X_1027bf92.jpeg',
    cost: 0,
    jumpBoost: 1.09,
    coinBonusLabel: 'Unlocked · +9% Sharp Leap',
    accentHex: '#312E81',
    ringHex: '#C084FC',
    bio: 'Midnight navy Santa cloak with Uchiha gift sack and Rinnegan pom-pom.',
  },
  {
    id: 'kakashi-elf',
    name: 'Kakashi Hatake',
    title: 'Evergreen Gift Ninja',
    image: '/assets/aistudio/5b3fd132-9cf2-444d-870e-c91d9569dc8d_6701ad58.jpeg',
    cost: 0,
    jumpBoost: 1.06,
    coinBonusLabel: 'Unlocked · +6% Agile Jump',
    accentHex: '#15803D',
    ringHex: '#86EFAC',
    bio: 'Evergreen Christmas suit with Sharingan sleigh bell and ninja reflexes.',
  },
  {
    id: 'pain-claus',
    name: 'Pain',
    title: 'Akatsuki Holiday Claus',
    image: '/assets/aistudio/orewa_pain_e71b49ec.jpeg',
    cost: 0,
    jumpBoost: 1.08,
    coinBonusLabel: 'Unlocked · +8% Gravity Leap',
    accentHex: '#B91C1C',
    ringHex: '#FCA5A5',
    bio: 'Crimson-cloud Akatsuki cloak with festive fur trim and Rinnegan starlight.',
  },
  {
    id: 'tobi-spiral',
    name: 'Tobi',
    title: 'Mystery Mask Courier',
    image: '/assets/aistudio/Tobi___Obito_Uchiha_ecbc948c.jpeg',
    cost: 0,
    jumpBoost: 1.1,
    coinBonusLabel: 'Unlocked · +10% Spring Leap',
    accentHex: '#EA580C',
    ringHex: '#FDBA74',
    bio: 'Playful spiral-mask Santa racing across snowy rooftops with surprise gifts.',
  },
  {
    id: 'obito-starlight',
    name: 'Obito Uchiha',
    title: 'Starlight Midnight Claus',
    image: '/assets/aistudio/60626a12-9764-4669-b885-e0f4e25413f2_d4032e53.jpeg',
    cost: 0,
    jumpBoost: 1.12,
    coinBonusLabel: 'Unlocked · +12% Star Boost',
    accentHex: '#7C3AED',
    ringHex: '#FDE047',
    bio: 'Cosmic starry Akatsuki Santa coat shimmering with golden holiday sparks.',
  },
  {
    id: 'neji-santa',
    name: 'Neji Hyuga',
    title: 'Warm Bokeh Santa',
    image: '/assets/aistudio/815c3ab1-25ce-479e-8995-70eceafc3c8d_c45a9ebf.jpeg',
    cost: 0,
    jumpBoost: 1.09,
    coinBonusLabel: 'Unlocked · +9% Gentle Glide',
    accentHex: '#B91C1C',
    ringHex: '#FCD34D',
    bio: 'Classic red-and-white Santa cloak glowing softly amidst warm Christmas fairy lights.',
  },
  {
    id: 'itachi-snow',
    name: 'Itachi Uchiha',
    title: 'Snowy Pine Crow Claus',
    image: '/assets/aistudio/9964f59f-ecd4-4a69-993f-f33601d14a58_8ea4bd01.jpeg',
    cost: 0,
    jumpBoost: 1.11,
    coinBonusLabel: 'Unlocked · +11% Crow Dash',
    accentHex: '#DC2626',
    ringHex: '#FECDD3',
    bio: 'Crimson-cloud Santa hat with his loyal crow in a peaceful snowy pine forest.',
  },
  {
    id: 'gojo-ornament',
    name: 'Gojo Ornaments',
    title: 'Festive Shades Santa',
    image: '/assets/aistudio/0043e424-8dc0-4775-94af-86dca25bf6e8_8ae5b88a.jpeg',
    cost: 0,
    jumpBoost: 1.1,
    coinBonusLabel: 'Unlocked · +10% Ornament Hop',
    accentHex: '#E11D48',
    ringHex: '#93C5FD',
    bio: 'Cool holiday sunglasses, striped scarf, and sparkling baubles all around.',
  },
  {
    id: 'gojo-fireplace',
    name: 'Gojo Cozy Tree',
    title: 'Fireplace Gift Bearer',
    image: '/assets/aistudio/1f897970-22c6-4191-8d0b-f839e5e88a62_d869aa01.jpeg',
    cost: 0,
    jumpBoost: 1.08,
    coinBonusLabel: 'Unlocked · +8% Hearth Leap',
    accentHex: '#BE123C',
    ringHex: '#FDE68A',
    bio: 'Standing beside the twinkling Christmas tree, fireplace stockings, and fairy rug.',
  },
  {
    id: 'itachi-rooftop',
    name: 'Itachi Courier',
    title: 'Starlight Chimney Santa',
    image: '/assets/aistudio/85f0f1d3-2fce-4b34-a298-1f17d5568569_5bad3a9d.jpeg',
    cost: 0,
    jumpBoost: 1.12,
    coinBonusLabel: 'Unlocked · +12% Rooftop Sprint',
    accentHex: '#991B1B',
    ringHex: '#FDE047',
    bio: 'Stepping across snowy rooftops under golden stars with a bag full of love notes.',
  },
];

export const COSTUME_AURAS: CostumeAura[] = [
  {
    id: 'classic-snow',
    name: 'Snowflake Halo',
    description: 'Crisp white winter snow trail behind every jump.',
    cost: 0,
    trailColor: '#FFFFFF',
    glowColor: 'rgba(255, 255, 255, 0.85)',
    sparkleShape: 'snowflake',
  },
  {
    id: 'rose-petal',
    name: 'Rose Petal Costume Trim',
    description: 'Romantic pink blossom aura and floating heart sparks.',
    cost: 0,
    trailColor: '#FB7185',
    glowColor: 'rgba(251, 113, 133, 0.65)',
    sparkleShape: 'heart',
  },
  {
    id: 'golden-garland',
    name: 'Golden Starlight Cloak',
    description: 'Warm champagne-gold shimmer with festive star bursts.',
    cost: 0,
    trailColor: '#F59E0B',
    glowColor: 'rgba(245, 158, 11, 0.7)',
    sparkleShape: 'star',
  },
  {
    id: 'crimson-sakura',
    name: 'Royal Crimson & Gold Aura',
    description: 'Festive red velvet & gold ribbon petals on every leap.',
    cost: 0,
    trailColor: '#E11D48',
    glowColor: 'rgba(225, 29, 72, 0.7)',
    sparkleShape: 'sakura',
  },
];

export const COUPLE_WORLD_SPOTS: CoupleWorldSpot[] = [
  {
    id: 'cocoa-cafe',
    name: 'Cozy Cocoa Café',
    x: 340,
    y: 300,
    radius: 75,
    color: '#E11D48',
    rewardCoins: 6,
    bondGain: 15,
    promptText: 'Share Hot Cocoa Together',
    memoryLine:
      'Sipping warm marshmallow cocoa side by side while pink snowflakes drift past the window.',
  },
  {
    id: 'mistletoe-bridge',
    name: 'Mistletoe Bridge',
    x: 920,
    y: 260,
    radius: 80,
    color: '#EC4899',
    rewardCoins: 8,
    bondGain: 20,
    promptText: 'Meet Under the Mistletoe',
    memoryLine:
      'Paused in the middle of the lantern-lit bridge—every heartbeat feels like Christmas magic.',
  },
  {
    id: 'wishing-tree',
    name: 'Starlight Wishing Tree',
    x: 1520,
    y: 340,
    radius: 88,
    color: '#F59E0B',
    rewardCoins: 10,
    bondGain: 25,
    promptText: 'Hang a Love Wish Ribbon',
    memoryLine:
      'Tied a golden ribbon onto the giant tree: "May every winter bring us closer together."',
  },
  {
    id: 'ice-rink',
    name: 'Frozen Heart Pond',
    x: 420,
    y: 860,
    radius: 85,
    color: '#FB7185',
    rewardCoins: 7,
    bondGain: 18,
    promptText: 'Skate Hand in Hand',
    memoryLine:
      'Spinning across the shimmering ice together, laughing through the snowy breeze.',
  },
  {
    id: 'ferris-lookout',
    name: 'Starlight Lookout Hill',
    x: 1020,
    y: 880,
    radius: 85,
    color: '#BE123C',
    rewardCoins: 10,
    bondGain: 24,
    promptText: 'Watch Pink Snow & Fireworks',
    memoryLine:
      'Looking out over the glowing village lights as pink-gold sparkles fill the night sky.',
  },
  {
    id: 'gift-gazebo',
    name: 'Rose Gift Gazebo',
    x: 1560,
    y: 860,
    radius: 80,
    color: '#D97706',
    rewardCoins: 8,
    bondGain: 20,
    promptText: 'Exchange Sweet Shayari',
    memoryLine:
      'Whispering sweet shayari under the fairy-light gazebo while holding hands tightly.',
  },
];

export const GIFT_TOYS: GiftToy[] = [
  {
    id: 'teddy-jewelry-set',
    name: 'Teddy, Earrings & Necklace Box',
    category: 'Luxury Love Trio',
    cost: 0,
    description: 'Pink velvet gift box holding a Blush Teddy, Heart Earrings, and Diamond Necklace together.',
    accentColor: '#E11D48',
    bgTint: '#FFE4E6',
  },
  {
    id: 'blush-teddy',
    name: 'Blush Santa Teddy',
    category: 'Plush Toy',
    cost: 0,
    description: 'Soft rose-pink plush bear wearing a miniature Santa cap and golden bell.',
    accentColor: '#E11D48',
    bgTint: '#FFE4E6',
  },
  {
    id: 'pearl-earrings',
    name: 'Rose-Gold Heart Earrings',
    category: 'Jewelry Gift',
    cost: 0,
    description: 'Delicate dangling crimson-heart earrings framed in shimmering champagne gold.',
    accentColor: '#BE123C',
    bgTint: '#FCE7F3',
  },
  {
    id: 'heart-necklace',
    name: 'Starlight Heart Necklace',
    category: 'Jewelry Gift',
    cost: 0,
    description: 'Fine golden chain carrying a glowing pink crystal heart pendant for someone special.',
    accentColor: '#D97706',
    bgTint: '#FEF3C7',
  },
  {
    id: 'snow-globe',
    name: 'Crystal Snow Globe',
    category: 'Winter Keepsake',
    cost: 0,
    description: 'Glass dome filled with swirling pink snowflakes and a glowing pine tree.',
    accentColor: '#D97706',
    bgTint: '#FEF3C7',
  },
  {
    id: 'velvet-heart',
    name: 'Velvet Heart Pillow',
    category: 'Cozy Toy',
    cost: 0,
    description: 'Warm crimson embroidered cushion stitched with golden holiday stars.',
    accentColor: '#BE123C',
    bgTint: '#FCE7F3',
  },
  {
    id: 'chibi-keychain',
    name: 'Anime Bell Charm',
    category: 'Collectible Toy',
    cost: 0,
    description: 'Sparkling holiday chibi charm crafted to dangle on bags or keys.',
    accentColor: '#9333EA',
    bgTint: '#F3E8FF',
  },
  {
    id: 'cocoa-reindeer',
    name: 'Reindeer Cocoa Buddy',
    category: 'Festive Toy',
    cost: 0,
    description: 'Playful smiling reindeer toy cradling a steaming marshmallow cocoa mug.',
    accentColor: '#B45309',
    bgTint: '#FFEDD5',
  },
  {
    id: 'starlight-wand',
    name: 'Golden Starlight Wand',
    category: 'Magic Toy',
    cost: 0,
    description: 'Radiant wish-granting toy wand trailing ribbons of pink and gold sparks.',
    accentColor: '#E11D48',
    bgTint: '#FEF9C3',
  },
];

export const FESTIVE_STICKERS: FestiveSticker[] = [
  {
    id: 'love-pulse',
    name: 'Heartbeat Gift GIF',
    kind: 'gif',
    caption: 'Sending endless Christmas love',
    primaryColor: '#E11D48',
    secondaryColor: '#FBBF24',
  },
  {
    id: 'snowglobe-swirl',
    name: 'Snowglobe Magic GIF',
    kind: 'gif',
    caption: 'Winter magic just for you',
    primaryColor: '#FB7185',
    secondaryColor: '#FDE047',
  },
  {
    id: 'bouncing-present',
    name: 'Bouncing Surprise GIF',
    kind: 'gif',
    caption: 'Tap to feel the holiday cheer',
    primaryColor: '#BE123C',
    secondaryColor: '#F59E0B',
  },
  {
    id: 'star-shower',
    name: 'Wishing Star Burst GIF',
    kind: 'gif',
    caption: 'Every star carries a wish',
    primaryColor: '#F59E0B',
    secondaryColor: '#F472B6',
  },
  {
    id: 'kiss-ribbon',
    name: 'Mistletoe Kiss Sticker',
    kind: 'sticker',
    caption: 'Caught under the mistletoe',
    primaryColor: '#E11D48',
    secondaryColor: '#16A34A',
  },
  {
    id: 'warm-hug',
    name: 'Warm Winter Hug Sticker',
    kind: 'sticker',
    caption: 'Wrapped in a cozy hug',
    primaryColor: '#EC4899',
    secondaryColor: '#FBBF24',
  },
  {
    id: 'cocoa-cheers',
    name: 'Sweet Cocoa Sticker',
    kind: 'sticker',
    caption: 'Warm wishes & sweet nights',
    primaryColor: '#92400E',
    secondaryColor: '#FB7185',
  },
  {
    id: 'crown-star',
    name: 'Golden Angel Sticker',
    kind: 'sticker',
    caption: 'You shine brighter than lights',
    primaryColor: '#D97706',
    secondaryColor: '#FFF1F2',
  },
];

export const SHAYARI_COLLECTION: ShayariItem[] = [
  {
    id: 'sh-1',
    category: 'Romantic Shayari',
    title: 'Chandni aur Tum',
    lines:
      'Sardi ki is haseen raat mein, ek hi dua maangte hain rab se,\nHar Christmas ki roshni tumhare chehre par yun hi muskurati rahe.',
  },
  {
    id: 'sh-2',
    category: 'Romantic Shayari',
    title: 'Dil Ki Pehli Khwahish',
    lines:
      'Barf ki tarah paak hai yeh ehsaas mera,\nSabse khaas tohfa is duniya mein sirf saath hai tera.',
  },
  {
    id: 'sh-3',
    category: 'Romantic Shayari',
    title: 'Mera Secret Santa',
    lines:
      'Santa se kya maangu main ab tohfe mein,\nJab tum khud meri zindagi ki sabse pyaari dua ban gaye ho.',
  },
  {
    id: 'sh-4',
    category: 'Christmas Love',
    title: 'Fairy Lights & Forever',
    lines:
      'December nights grow colder outside, yet one message from you turns winter into spring.',
  },
  {
    id: 'sh-5',
    category: 'Christmas Love',
    title: 'Wrapped in Starlight',
    lines:
      'Every twinkling bulb on the Christmas tree reminds me of how effortlessly you brighten my darkest days.',
  },
  {
    id: 'sh-6',
    category: 'Sweet Thoughts',
    title: 'Soft Winter Promise',
    lines:
      'Love is not only grand gestures; it is saving the warmest seat, the sweetest chocolate, and the quietest prayers for one person.',
  },
  {
    id: 'sh-7',
    category: 'Sweet Thoughts',
    title: 'Under One Sky',
    lines:
      'No matter how many miles lie between us tonight, we are looking up at the same winter stars and wishing for the same smile.',
  },
  {
    id: 'sh-8',
    category: 'Friendship',
    title: 'Yaari Ka Tohfa',
    lines:
      'Dosti ka yeh rishta har mausam se bada hai,\nMerry Christmas mere yaar, tu har khushi ka haqdaar bada hai.',
  },
];

export const GIFT_THEMES: GiftTheme[] = [
  {
    id: 'christmas',
    name: 'Christmas',
    subtitle: 'Crimson velvet & holly gold',
    cardBg: 'bg-gradient-to-br from-red-700 via-rose-700 to-red-900',
    cardBorder: 'border-amber-300/60',
    textColor: 'text-white',
    mutedColor: 'text-rose-100',
    accentBg: 'bg-amber-300',
    accentText: 'text-red-950',
    ribbonColor: 'bg-amber-300',
    boxGradient: 'from-red-600 to-rose-800',
  },
  {
    id: 'pink-love',
    name: 'Pink Love',
    subtitle: 'Blush rose & champagne',
    cardBg: 'bg-gradient-to-br from-pink-500 via-rose-500 to-rose-700',
    cardBorder: 'border-pink-200/70',
    textColor: 'text-white',
    mutedColor: 'text-pink-100',
    accentBg: 'bg-white',
    accentText: 'text-rose-700',
    ribbonColor: 'bg-rose-200',
    boxGradient: 'from-pink-400 to-rose-600',
  },
  {
    id: 'winter-crystal',
    name: 'Winter Crystal',
    subtitle: 'Frosted ivory & icy rose',
    cardBg: 'bg-gradient-to-br from-white via-rose-50 to-amber-50',
    cardBorder: 'border-rose-200',
    textColor: 'text-rose-950',
    mutedColor: 'text-rose-700',
    accentBg: 'bg-rose-600',
    accentText: 'text-white',
    ribbonColor: 'bg-rose-400',
    boxGradient: 'from-rose-200 via-white to-amber-100',
  },
  {
    id: 'golden-mystery',
    name: 'Golden Mystery',
    subtitle: 'Burnished gold & plum',
    cardBg: 'bg-gradient-to-br from-amber-500 via-amber-600 to-rose-800',
    cardBorder: 'border-amber-200/70',
    textColor: 'text-white',
    mutedColor: 'text-amber-50',
    accentBg: 'bg-white',
    accentText: 'text-amber-900',
    ribbonColor: 'bg-amber-200',
    boxGradient: 'from-amber-400 to-rose-700',
  },
  {
    id: 'anime-starlight',
    name: 'Anime Starlight',
    subtitle: 'Chibi starry plum & gold',
    cardBg: 'bg-gradient-to-br from-rose-950 via-fuchsia-950 to-amber-900',
    cardBorder: 'border-amber-300/75',
    textColor: 'text-white',
    mutedColor: 'text-rose-100',
    accentBg: 'bg-amber-300',
    accentText: 'text-rose-950',
    ribbonColor: 'bg-pink-400',
    boxGradient: 'from-rose-600 via-pink-500 to-amber-400',
    hasStarlightPattern: true,
  },
];

export const GIFT_CREATOR_COST = 25;

export const LOVE_SONGS: LoveSong[] = [
  {
    id: 'jingle-love',
    title: 'Jingle Bells of Love',
    mood: 'Cheerful Holiday Classic',
    tempoMs: 260,
    notes: [
      { freq: 659.25, dur: 0.24 },
      { freq: 659.25, dur: 0.24 },
      { freq: 659.25, dur: 0.44 },
      { freq: 659.25, dur: 0.24 },
      { freq: 659.25, dur: 0.24 },
      { freq: 659.25, dur: 0.44 },
      { freq: 659.25, dur: 0.24 },
      { freq: 783.99, dur: 0.24 },
      { freq: 523.25, dur: 0.34 },
      { freq: 587.33, dur: 0.22 },
      { freq: 659.25, dur: 0.6 },
    ],
  },
  {
    id: 'silent-starlight',
    title: 'Silent Night Starlight',
    mood: 'Gentle Romantic Lullaby',
    tempoMs: 360,
    notes: [
      { freq: 392.0, dur: 0.45 },
      { freq: 440.0, dur: 0.22 },
      { freq: 392.0, dur: 0.32 },
      { freq: 329.63, dur: 0.65 },
      { freq: 392.0, dur: 0.45 },
      { freq: 440.0, dur: 0.22 },
      { freq: 392.0, dur: 0.32 },
      { freq: 329.63, dur: 0.65 },
      { freq: 587.33, dur: 0.45 },
      { freq: 587.33, dur: 0.24 },
      { freq: 493.88, dur: 0.65 },
    ],
  },
  {
    id: 'pink-snow-waltz',
    title: 'Pink Snow Waltz',
    mood: 'Dreamy Couple Music-Box',
    tempoMs: 310,
    notes: [
      { freq: 523.25, dur: 0.3 },
      { freq: 659.25, dur: 0.3 },
      { freq: 783.99, dur: 0.35 },
      { freq: 880.0, dur: 0.3 },
      { freq: 783.99, dur: 0.3 },
      { freq: 659.25, dur: 0.45 },
      { freq: 587.33, dur: 0.3 },
      { freq: 659.25, dur: 0.3 },
      { freq: 698.46, dur: 0.35 },
      { freq: 659.25, dur: 0.3 },
      { freq: 523.25, dur: 0.55 },
    ],
  },
  {
    id: 'merry-wishes',
    title: 'We Wish You a Merry Love',
    mood: 'Joyful Gift Anthem',
    tempoMs: 280,
    notes: [
      { freq: 392.0, dur: 0.26 },
      { freq: 523.25, dur: 0.26 },
      { freq: 523.25, dur: 0.16 },
      { freq: 587.33, dur: 0.16 },
      { freq: 523.25, dur: 0.16 },
      { freq: 493.88, dur: 0.16 },
      { freq: 440.0, dur: 0.28 },
      { freq: 440.0, dur: 0.28 },
      { freq: 587.33, dur: 0.28 },
      { freq: 587.33, dur: 0.16 },
      { freq: 659.25, dur: 0.16 },
      { freq: 587.33, dur: 0.16 },
      { freq: 523.25, dur: 0.16 },
      { freq: 493.88, dur: 0.42 },
    ],
  },
  {
    id: 'midnight-shayari',
    title: 'Midnight Shayari Melody',
    mood: 'Warm Acoustic Serenade',
    tempoMs: 340,
    notes: [
      { freq: 440.0, dur: 0.34 },
      { freq: 523.25, dur: 0.34 },
      { freq: 659.25, dur: 0.42 },
      { freq: 587.33, dur: 0.26 },
      { freq: 523.25, dur: 0.36 },
      { freq: 493.88, dur: 0.34 },
      { freq: 440.0, dur: 0.46 },
      { freq: 392.0, dur: 0.34 },
      { freq: 440.0, dur: 0.55 },
    ],
  },
  {
    id: 'deck-the-hearts',
    title: 'Deck the Hearts Forever',
    mood: 'Upbeat Starlight Tune',
    tempoMs: 250,
    notes: [
      { freq: 783.99, dur: 0.26 },
      { freq: 698.46, dur: 0.16 },
      { freq: 659.25, dur: 0.24 },
      { freq: 587.33, dur: 0.24 },
      { freq: 523.25, dur: 0.24 },
      { freq: 587.33, dur: 0.24 },
      { freq: 659.25, dur: 0.24 },
      { freq: 523.25, dur: 0.24 },
      { freq: 587.33, dur: 0.16 },
      { freq: 659.25, dur: 0.16 },
      { freq: 698.46, dur: 0.16 },
      { freq: 587.33, dur: 0.16 },
      { freq: 659.25, dur: 0.42 },
    ],
  },
];

export const WRAPPING_PATTERNS: WrappingPattern[] = [
  {
    id: 'sakura-blossom',
    name: 'Sakura Petals',
    subtitle: 'Anime pink blossoms & gold dust',
    baseColor: '#F43F5E',
    bgStyle:
      'radial-gradient(circle at 20% 25%, rgba(255,228,230,0.9) 0 4px, transparent 5px), radial-gradient(circle at 75% 65%, rgba(253,224,71,0.85) 0 2.5px, transparent 3.5px), radial-gradient(circle at 50% 50%, rgba(251,207,232,0.75) 0 5px, transparent 6px), linear-gradient(135deg, #F43F5E 0%, #EC4899 55%, #BE185D 100%)',
    bgSize: '40px 40px, 40px 40px, 40px 40px, 100% 100%',
  },
  {
    id: 'akatsuki-clouds',
    name: 'Crimson Clouds',
    subtitle: 'Midnight anime clouds & crimson',
    baseColor: '#1E1B4B',
    bgStyle:
      'radial-gradient(circle at 30% 35%, rgba(225,29,72,0.92) 0 7px, transparent 8px), radial-gradient(circle at 46% 38%, rgba(225,29,72,0.92) 0 5px, transparent 6px), radial-gradient(circle at 78% 72%, rgba(253,224,71,0.85) 0 2px, transparent 3px), linear-gradient(135deg, #1E1B4B 0%, #3B0764 55%, #881337 100%)',
    bgSize: '56px 56px, 56px 56px, 56px 56px, 100% 100%',
  },
  {
    id: 'starlight-seals',
    name: 'Starlight Magic',
    subtitle: 'Celestial gold stars & shimmer',
    baseColor: '#7C3AED',
    bgStyle:
      'radial-gradient(circle at 25% 25%, rgba(253,224,71,0.95) 0 3px, transparent 4px), radial-gradient(circle at 75% 25%, rgba(255,255,255,0.8) 0 2px, transparent 3px), radial-gradient(circle at 50% 75%, rgba(244,114,182,0.9) 0 3.5px, transparent 4.5px), linear-gradient(135deg, #6D28D9 0%, #BE185D 60%, #9D174D 100%)',
    bgSize: '44px 44px, 44px 44px, 44px 44px, 100% 100%',
  },
  {
    id: 'holly-stripes',
    name: 'Candy Cane Wrap',
    subtitle: 'Crisp peppermint candy stripes',
    baseColor: '#BE123C',
    bgStyle:
      'repeating-linear-gradient(135deg, rgba(255,255,255,0.28) 0px, rgba(255,255,255,0.28) 10px, transparent 10px, transparent 22px), linear-gradient(135deg, #E11D48 0%, #9F1239 100%)',
    bgSize: '100% 100%, 100% 100%',
  },
  {
    id: 'chibi-snow',
    name: 'Frosted Hearts',
    subtitle: 'Ivory snow dots & rose sheen',
    baseColor: '#FB7185',
    bgStyle:
      'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.9) 0 3px, transparent 4px), radial-gradient(circle at 70% 60%, rgba(255,255,255,0.75) 0 4.5px, transparent 5.5px), linear-gradient(135deg, #FDA4AF 0%, #FB7185 55%, #E11D48 100%)',
    bgSize: '36px 36px, 36px 36px, 100% 100%',
  },
  {
    id: 'midnight-constellation',
    name: 'Golden Constellation',
    subtitle: 'Royal gold & warm plum grid',
    baseColor: '#B45309',
    bgStyle:
      'radial-gradient(circle at 50% 50%, rgba(254,240,138,0.88) 0 2.5px, transparent 3.5px), repeating-linear-gradient(45deg, rgba(253,224,71,0.16) 0 1px, transparent 1px 18px), linear-gradient(135deg, #D97706 0%, #9F1239 100%)',
    bgSize: '34px 34px, 100% 100%, 100% 100%',
  },
];

export const BOW_COLORS: BowColor[] = [
  {
    id: 'gold-champagne',
    name: 'Champagne Gold',
    ribbonHex: '#FDE047',
    ribbonTrimHex: '#F59E0B',
    swatchClass: 'bg-amber-300 border-amber-500',
  },
  {
    id: 'crimson-velvet',
    name: 'Crimson Velvet',
    ribbonHex: '#E11D48',
    ribbonTrimHex: '#9F1239',
    swatchClass: 'bg-rose-600 border-rose-800',
  },
  {
    id: 'blush-sakura',
    name: 'Blush Sakura',
    ribbonHex: '#F472B6',
    ribbonTrimHex: '#DB2777',
    swatchClass: 'bg-pink-400 border-pink-600',
  },
  {
    id: 'ivory-silk',
    name: 'Frosted Ivory',
    ribbonHex: '#FFFFFF',
    ribbonTrimHex: '#FDA4AF',
    swatchClass: 'bg-white border-rose-300',
  },
  {
    id: 'royal-amethyst',
    name: 'Royal Amethyst',
    ribbonHex: '#C084FC',
    ribbonTrimHex: '#7E22CE',
    swatchClass: 'bg-purple-400 border-purple-700',
  },
  {
    id: 'emerald-holly',
    name: 'Holly Emerald',
    ribbonHex: '#4ADE80',
    ribbonTrimHex: '#15803D',
    swatchClass: 'bg-emerald-400 border-emerald-700',
  },
];

export const LOVE_PROMISES: string[] = [
  'I promise to always hold your hand through cold winters & bright summers.',
  'I promise to never let you go to sleep feeling unloved or alone.',
  'I promise to listen with patience and protect your softest smile.',
  'I promise to keep surprising you with little love notes & warm hugs.',
  'I promise to stay by your side even when days feel heavy.',
  'I promise to celebrate your smallest wins like the biggest festival.',
  'I promise to share hot cocoa, late-night talks, and every Christmas together.',
  'I promise my loyalty, honesty, and a heart that chooses you every day.',
  'I promise to always be your safe space whenever the world feels loud.',
  'I promise to create a thousand unforgettable memories with you.',
];

export const GIFT_MOODS: string[] = [
  'Forever Yours',
  'Promise Ring & Heart',
  'Warm Hug Delivery',
  'Secret Crush Note',
  'Christmas Soulmates',
];
