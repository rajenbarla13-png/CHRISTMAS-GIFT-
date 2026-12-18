export type LoveCategory =
  | 'Love Thoughts'
  | 'Romantic Shayari'
  | 'Love Gift Ideas'
  | 'Christmas Wishes';

export interface LoveLibraryEntry {
  id: string;
  index: number;
  category: LoveCategory;
  title: string;
  text: string;
}

export const LOVE_CATEGORIES: Array<'All' | LoveCategory> = [
  'All',
  'Love Thoughts',
  'Romantic Shayari',
  'Love Gift Ideas',
  'Christmas Wishes',
];

const CURATED_ENTRIES: Array<Omit<LoveLibraryEntry, 'id' | 'index'>> = [
  {
    category: 'Romantic Shayari',
    title: 'Chandni aur Tum',
    text: 'Sardi ki is haseen raat mein, ek hi dua maangte hain rab se,\nHar Christmas ki roshni tumhare chehre par yun hi muskurati rahe.',
  },
  {
    category: 'Romantic Shayari',
    title: 'Dil Ki Pehli Khwahish',
    text: 'Barf ki tarah paak hai yeh ehsaas mera,\nSabse khaas tohfa is duniya mein sirf saath hai tera.',
  },
  {
    category: 'Romantic Shayari',
    title: 'Mera Secret Santa',
    text: 'Santa se kya maangu main ab tohfe mein,\nJab tum khud meri zindagi ki sabse pyaari dua ban gaye ho.',
  },
  {
    category: 'Romantic Shayari',
    title: 'December Ki Chaandni',
    text: 'Thandi hawaon mein bhi ek ajeeb si garmahat hai,\nShayad mere har khayal mein ab sirf tumhari aahat hai.',
  },
  {
    category: 'Romantic Shayari',
    title: 'Gulabi Barf Aur Hum',
    text: 'Aasmaan se girti har boond tera naam leti hai,\nMeri har dhadkan sirf tujhe hi salaam deti hai.',
  },
  {
    category: 'Romantic Shayari',
    title: 'Tumhari Muskurahat',
    text: 'Christmas ke saare deepak ek taraf rakhe hain,\nPar roshni toh sirf tumhare muskurane se hoti hai.',
  },
  {
    category: 'Love Thoughts',
    title: 'Fairy Lights & Forever',
    text: 'December nights grow colder outside, yet one message from you turns winter into spring.',
  },
  {
    category: 'Love Thoughts',
    title: 'Wrapped in Starlight',
    text: 'Every twinkling bulb on the Christmas tree reminds me of how effortlessly you brighten my darkest days.',
  },
  {
    category: 'Love Thoughts',
    title: 'Soft Winter Promise',
    text: 'Love is not only grand gestures; it is saving the warmest seat, the sweetest chocolate, and the quietest prayers for one person.',
  },
  {
    category: 'Love Thoughts',
    title: 'Under One Sky',
    text: 'No matter how many miles lie between us tonight, we are looking up at the same winter stars and wishing for the same smile.',
  },
  {
    category: 'Love Thoughts',
    title: 'My Favorite Season',
    text: 'Before I met you, winter was just cold mornings. With you, every December feels like a cozy movie I never want to end.',
  },
  {
    category: 'Love Thoughts',
    title: 'Unspoken Gratitude',
    text: 'Thank you for being my safe place, my loudest laugh, and my favorite notification every single day.',
  },
  {
    category: 'Love Gift Ideas',
    title: 'Handwritten 12-Month Love Letters',
    text: 'Gift Idea: Twelve sealed pink-and-gold envelopes labeled "Open When..." for every month of next year, tucked beside a warm mug.',
  },
  {
    category: 'Love Gift Ideas',
    title: 'Couple Anime Hoodie & Cocoa Set',
    text: 'Gift Idea: Matching oversized winter hoodies paired with peppermint hot chocolate bombs and a heartfelt card.',
  },
  {
    category: 'Love Gift Ideas',
    title: 'Custom Star Map Keepsake',
    text: 'Gift Idea: A framed night-sky print showing the exact stars on the evening you first met, wrapped in crimson ribbon.',
  },
  {
    category: 'Love Gift Ideas',
    title: 'Memory Photo Garland',
    text: 'Gift Idea: String warm fairy lights across mini wooden clips holding your favorite candid photos and little handwritten notes.',
  },
  {
    category: 'Love Gift Ideas',
    title: 'Scented Rose Candle & Plush',
    text: 'Gift Idea: A rose-vanilla winter candle with a blush plush bear holding a tiny note that says "Hold this whenever I am away."',
  },
  {
    category: 'Christmas Wishes',
    title: 'Warmest Christmas Eve',
    text: 'May your Christmas sparkle with gentle snowfall, peaceful laughter, and a heart full of love that stays long after December fades.',
  },
  {
    category: 'Christmas Wishes',
    title: 'Secret Santa Blessing',
    text: 'Sending you a box of virtual snow, endless warm hugs, and every good wish my heart can hold this Christmas.',
  },
  {
    category: 'Christmas Wishes',
    title: 'Golden Holiday Magic',
    text: 'Wishing you cozy blankets, sweet midnight talks, and a Christmas morning wrapped in pink-and-gold joy.',
  },
];

// --- 1. Love Thoughts Matrix (17 * 17 = 289 unique) ---
const THOUGHT_OPENERS = [
  'Every time pink snow drifts across the night sky,',
  'In the quiet hush before midnight,',
  'Whenever winter winds tap softly on the window,',
  'Out of a million moments in this year,',
  'Even on the busiest days of December,',
  'Under the soft glow of golden fairy lights,',
  'Looking at the stars above this frozen evening,',
  'Holding a warm cup of cocoa in my hands,',
  'Whenever your name lights up my screen,',
  'Across every mile between our hearts,',
  'Listening to soft holiday bells in the distance,',
  'Before I close my eyes tonight,',
  'Inside every small wish I whisper to winter,',
  'Through every changing season we walk together,',
  'When the world slows down for Christmas Eve,',
  'Even when words feel too small for my heart,',
  'Right here in the warmth of our shared memories,',
];

const THOUGHT_CORES = [
  'you are the calm my soul always returns to',
  'my favorite place in the entire universe is right beside you',
  'your laugh turns an ordinary evening into magic',
  'loving you feels as gentle and steady as falling snow',
  'I realize how lucky I am to call you mine',
  'every heartbeat quietly writes a thank-you note to you',
  'your kindness keeps my whole winter warm',
  'nobody else could ever shine as brightly in my life',
  'I still fall in love with your little quirks all over again',
  'my happiest dreams somehow always include your hand in mine',
  'you turn quiet silence into the sweetest melody',
  'I hope you always feel as cherished as you make me feel',
  'nothing shines warmer than the light in your eyes',
  'sharing life with you is the only gift I will ever need',
  'every memory we build becomes my favorite treasure',
  'you make forever sound far too short',
  'my heart recognizes home the moment you smile',
];

const THOUGHT_TITLES = [
  'Midnight Whisper',
  'Warmth in Snow',
  'Quiet Devotion',
  'Golden Heartbeat',
  'December Grace',
  'Forever Anchor',
  'Starlit Promise',
  'Gentle Radiance',
  'Soft Affection',
  'Winter Sanctuary',
  'Sweetest Feeling',
  'Shared Horizon',
  'Purest Smile',
  'Tender Keepsake',
  'Silent Prayer',
  'True Home',
  'Endless Spark',
];

// --- 2. Romantic Shayari Matrix (17 * 17 = 289 unique) ---
const SHAYARI_LINE_A = [
  'Sard hawaaon ne jab bhi chhua mera chehra,',
  'Christmas ki is chamakti shaam mein,',
  'Barf ke har ek chhote tukde mein,',
  'Chandni raat ke is khamosh aalam mein,',
  'Teri muskaan ki ek halki si jhalak se,',
  'Jab bhi girti hai gulabi barf aasmaan se,',
  'Dil ke kone mein jo chhupi hai ek pyari dua,',
  'December ki is thandi aur rangeen raat mein,',
  'Sitaaron ki mehfil jab sajti hai chhat par,',
  'Tere haath ki narm garmahat paakar,',
  'Har tohfey se badhkar hai tera saath hona,',
  'Aankhon mein basa liya hai teri hansi ka noor,',
  'Chupke se aakar dil mein ghar kar liya tumne,',
  'Is sard mausam ki sabse meethi baat ho tum,',
  'Har saal ke aakhiri mahine ki khwahish ho tum,',
  'Lafzon mein kaise bayaan karun apni chahat,',
  'Tere bina adhoori lagti hai har tyohaar ki roshni,',
];

const SHAYARI_LINE_B = [
  'bas tera hi naam gun-gunata raha yeh dil mera.',
  'ek sirf tu hi hai jo mera sabse pyara tohfa bana.',
  'har dhadkan ne tujhe hi apna jahan maana.',
  'meri har khushi ka pata tere chehre par mila.',
  'poora winter mere liye bahar ban kar khila.',
  'dil ne chupke se maanga sirf tera saath sada.',
  'us har dua ka pehla lafz sirf tumse juda.',
  'teri baaton ne bhar diya meri rooh mein ujala.',
  'chand bhi sharma gaya dekh kar tera yeh noor.',
  'is zindagi ka har lamha lage jannat se bhara.',
  'Santa se kya maangu jab tu khud hai mera sahara.',
  'meri har subah aur har shaam sirf tere naam likhi.',
  'mere har khwab ki manzil sirf tujh tak jaati hai.',
  'mere dil ki sabse haseen kahani sirf tumse hai.',
  'meri har muskurahat ki wajah sirf tum hi ho.',
  'tum saath raho toh har mausam Christmas jaisa lage.',
  'mera dil aaj bhi pehli baar ki tarah tujh par fida.',
];

const SHAYARI_TITLES = [
  'Ishq Ka Mausam',
  'Tera Saath',
  'Sard Raat Ki Dua',
  'Dil Ki Roshni',
  'Pehli Mohabbat',
  'Chand Aur Tum',
  'Khaas Tohfa',
  'Khamosh Ehsaas',
  'Gulabi Yaadein',
  'Meri Kahani',
  'Dhadkan Ki Awaaz',
  'Subah Ki Muskaan',
  'Pyar Ka Jahan',
  'Sitaaron Ki Baat',
  'Roshni Ka Waada',
  'Har Lamha Tera',
  'Sacha Ehsaas',
];

// --- 3. Love Gift Ideas Matrix (17 * 17 = 289 unique) ---
const GIFT_ITEMS = [
  'Rose-Gold Heart Locket',
  'Custom Anime Couple Mug',
  'Plush Winter Bunny Toy',
  'Velvet Jewelry Keepsake Box',
  'Cozy Cashmere-Feel Scarf',
  'Mini Polaroid Memory Album',
  'Engraved Spotify Song Plaque',
  'Warm Cinnamon-Rose Candle',
  'Hand-Knitted Pastel Sweater',
  'Box of Artisan Truffle Chocolates',
  'Crystal Snow Globe with Music',
  'Custom Couple Illustration Frame',
  'Soft Satin Sleep & Cocoa Set',
  'Surprise Date-Night Coupon Jar',
  'Heart-Shaped Fairy Light Lamp',
  'Preserved Forever Pink Rose',
  'Matching Beaded Couple Bracelets',
];

const GIFT_PAIRINGS = [
  'wrapped with a handwritten midnight love letter.',
  'tucked beside three sweet reasons why you adore them.',
  'paired with a warm hug voucher redeemable anytime.',
  'paired with a custom holiday playlist made just for two.',
  'tied in pink silk ribbon with a secret shayari tag.',
  'delivered with peppermint marshmallows and cozy movie tickets.',
  'hidden inside a box with a "Do Not Peek Until Midnight" note.',
  'paired with a Polaroid of your favorite shared memory.',
  'topped with golden confetti and a promise for a winter walk.',
  'accompanied by your favorite shared inside joke on the card.',
  'finished with a tiny bell charm and a forehead kiss.',
  'packed with mini love notes for every day of the week.',
  'served alongside homemade warm hot chocolate.',
  'tagged with "My favorite human in every universe."',
  'wrapped in snowy kraft paper with pressed dried flowers.',
  'paired with a star-gazing blanket for an evening together.',
  'presented with a heartfelt voice note link inside the card.',
];

// --- 4. Christmas Wishes Matrix (17 * 17 = 289 unique) ---
const WISH_PREFIXES = [
  'Merry Christmas, my favorite person—',
  'Sending warm pink snow and golden cheer—',
  'As holiday fairy lights twinkle tonight,',
  'May Santa’s sleigh drop extra joy at your door—',
  'Under the mistletoe and winter stars,',
  'To the one who brightens every cold morning,',
  'Wrapped in crimson ribbons and sweet hugs,',
  'This Christmas Eve, my only wish for you is',
  'May your December cup always overflow with warmth—',
  'From my heart straight to your holiday screen,',
  'Across every snowy breeze this festive season,',
  'Wishing you a storybook winter night—',
  'To my partner in every snowy adventure,',
  'May every candle on your tree shine softly while',
  'Counting my blessings this December and',
  'Here is a little pocketful of winter magic—',
  'May tonight bring peaceful snow and sweet smiles—',
];

const WISH_SUFFIXES = [
  'may your heart stay cozy, loved, and endlessly happy.',
  'may every dream you whispered this year bloom beautifully.',
  'thank you for making this year shine brighter than gold.',
  'I cannot wait to make a hundred more holiday memories with you.',
  'stay as magical, kind, and unforgettable as you are.',
  'may laughter echo through every room you walk into.',
  'you deserve every sparkle, hug, and sweet surprise tonight.',
  'may our bond grow warmer with every falling snowflake.',
  'here is to cocoa nights, late talks, and bright tomorrows.',
  'sending you a thousand virtual hugs wrapped in starlight.',
  'may peace, love, and festive cheer follow you into the new year.',
  'you are truly the brightest ornament in my whole year.',
  'may your holiday sparkle with gentle songs and warm company.',
  'let us celebrate love, kindness, and quiet winter magic together.',
  'putting your happiness right at the top of my wish list.',
  'may every surprise you open bring a genuine smile to your face.',
  'wishing you the sweetest, softest, happiest Christmas ever.',
];

function buildLibrary(): LoveLibraryEntry[] {
  const entries: LoveLibraryEntry[] = [];
  const seenText = new Set<string>();

  const pushEntry = (category: LoveCategory, title: string, text: string) => {
    if (seenText.has(text)) return;
    seenText.add(text);
    const index = entries.length + 1;
    entries.push({
      id: `love-${index}`,
      index,
      category,
      title,
      text,
    });
  };

  for (const item of CURATED_ENTRIES) {
    pushEntry(item.category, item.title, item.text);
  }

  for (let i = 0; i < THOUGHT_OPENERS.length; i++) {
    for (let j = 0; j < THOUGHT_CORES.length; j++) {
      const title = THOUGHT_TITLES[(i + j * 3) % THOUGHT_TITLES.length];
      pushEntry('Love Thoughts', title, `${THOUGHT_OPENERS[i]} ${THOUGHT_CORES[j]}.`);
    }
  }

  for (let i = 0; i < SHAYARI_LINE_A.length; i++) {
    for (let j = 0; j < SHAYARI_LINE_B.length; j++) {
      const title = SHAYARI_TITLES[(i * 2 + j) % SHAYARI_TITLES.length];
      pushEntry('Romantic Shayari', title, `${SHAYARI_LINE_A[i]}\n${SHAYARI_LINE_B[j]}`);
    }
  }

  for (let i = 0; i < GIFT_ITEMS.length; i++) {
    for (let j = 0; j < GIFT_PAIRINGS.length; j++) {
      pushEntry(
        'Love Gift Ideas',
        GIFT_ITEMS[i],
        `Gift Idea: ${GIFT_ITEMS[i]} — ${GIFT_PAIRINGS[j]}`
      );
    }
  }

  for (let i = 0; i < WISH_PREFIXES.length; i++) {
    for (let j = 0; j < WISH_SUFFIXES.length; j++) {
      pushEntry(
        'Christmas Wishes',
        'Holiday Love Wish',
        `${WISH_PREFIXES[i]} ${WISH_SUFFIXES[j]}`
      );
    }
  }

  return entries;
}

export const LOVE_LIBRARY_1000: LoveLibraryEntry[] = buildLibrary();
