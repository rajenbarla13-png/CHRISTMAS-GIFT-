import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  Heart,
  MessageCircleHeart,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  ANIME_CHARACTERS,
  AnimeCharacter,
  COUPLE_WORLD_SPOTS,
  CoupleWorldSpot,
  SHAYARI_COLLECTION,
} from '../types/christmas';
import { festiveAudio } from '../utils/audio';

interface OpenWorldCoupleGameProps {
  playerCharacter: AnimeCharacter;
  partnerCharacter: AnimeCharacter;
  totalMinutesSaved: number;
  totalBondSaved: number;
  onSelectPlayerCharacter: (id: string) => void;
  onSelectPartnerCharacter: (id: string) => void;
  onEarnCoupleReward: (opts: { coins: number; bondHearts: number; minutesDelta?: number }) => void;
}

const VIEW_W = 840;
const VIEW_H = 460;
const WORLD_W = 1920;
const WORLD_H = 1160;

interface WorldCollectible {
  id: number;
  x: number;
  y: number;
  kind: 'coin' | 'heart' | 'star';
  respawnAt: number;
}

interface WorldParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface TossedHeart {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number;
  toPartner: boolean;
}

interface SpeechBubble {
  text: string;
  expiresAt: number;
}

interface ChatLogEntry {
  id: string;
  speaker: string;
  text: string;
  tone: 'user' | 'p1' | 'p2';
}

interface TreeProp {
  x: number;
  y: number;
  scale: number;
}

const TREES: TreeProp[] = [
  { x: 160, y: 180, scale: 1.0 },
  { x: 560, y: 150, scale: 0.9 },
  { x: 740, y: 430, scale: 1.1 },
  { x: 1220, y: 180, scale: 1.05 },
  { x: 1760, y: 200, scale: 1.1 },
  { x: 200, y: 620, scale: 1.0 },
  { x: 680, y: 740, scale: 0.95 },
  { x: 1280, y: 640, scale: 1.1 },
  { x: 1780, y: 680, scale: 1.0 },
  { x: 260, y: 1020, scale: 0.95 },
  { x: 780, y: 1020, scale: 1.05 },
  { x: 1360, y: 1020, scale: 1.0 },
];

const CHARACTER_LINES: Record<string, string[]> = {
  'sakura-santa': [
    'This pink snow feels like cherry blossoms in December!',
    'Stay close—I brought extra hot cocoa and gifts for us!',
    'Let us race to the Starlight Tree together!',
  ],
  'hinata-snow': [
    'U-um, holding hands in the snow makes my heart race...',
    'Look at the pink snowflakes landing on your scarf!',
    'I saved the warmest gift sack just for you.',
  ],
  'gojo-santa': [
    'Even my Limitless cannot measure how fun spending Christmas with you is!',
    'Best Santa duo in the whole winter village, easily!',
    'Want me to catch a falling pink star for you?',
  ],
  'geto-tree': [
    'Every ornament on my coat shines brighter when you smile.',
    'Let us hang a golden wish ribbon on the big tree together!',
    'Peaceful winter snow and sweet company—nothing better.',
  ],
  'geto-wolf': [
    'Awoo! These snowy meadows are extra cozy with you beside me.',
    'Warm hugs beat the winter chill every single time!',
    'Let us curl up by the Cozy Cocoa Café soon!',
  ],
  'sasuke-santa': [
    '...Hmph. This midnight snow walk is actually pretty nice with you.',
    'Do not wander too far—stay right beside me.',
    'I picked out a rare gift inside this sack. Keep smiling.',
  ],
  'kakashi-elf': [
    'According to my holiday guide, this is the best spot for a date.',
    'Two ninjas strolling through pink snow—pretty peaceful, right?',
    'Wait till you see the fireworks on Lookout Hill!',
  ],
  'pain-claus': [
    'This quiet winter village knows true warmth when we walk together.',
    'May every star in this sky bring us peace and joy.',
    'Walk beside me—let us visit the Mistletoe Bridge.',
  ],
  'tobi-spiral': [
    'Yay!! Snowball fight! Catch me if you can!!',
    'Tobi is a super good Santa! Here is a giant heart for you!',
    'Pink snow! White snow! Let us dance everywhere!',
  ],
  'obito-starlight': [
    'These starry clouds look just like the night sky above us.',
    'No matter where we go in this world, I am right beside you.',
    'Let us make a wish under the Starlight Tree tonight.',
  ],
  'neji-santa': [
    'Even destiny shines brighter under warm Christmas lights with you.',
    'I carried this white Santa sack across the snowy bridge just for us.',
    'Stay close—gentle snow and quiet laughter suit tonight.',
  ],
  'itachi-snow': [
    'In the stillness of the snow-covered pines, only your warmth matters.',
    'My crow spotted golden stars over the Frozen Heart Pond.',
    'Here—walk at your own pace. I am right beside you.',
  ],
  'gojo-ornament': [
    'Check out these cool shades! Best holiday duo on the map, hands down.',
    'Every ornament sparkles twice as bright when you laugh!',
    'Let us catch snowballs and race to the gazebo!',
  ],
  'gojo-fireplace': [
    'The fireplace is warm, the tree is glowing, and you are right here!',
    'Want to open a mystery love gift beside the stockings?',
    'Cozy blankets and hot cocoa after this snowy stroll!',
  ],
  'itachi-rooftop': [
    'Across every starry rooftop, my favorite destination is right beside you.',
    'Carried a whole sack of secret shayari and gifts tonight.',
    'Look at the pink snow drifting across the village chimneys.',
  ],
};

function generateCharacterReply(
  char: AnimeCharacter,
  userPrompt: string,
  partnerName: string
): string {
  const lower = userPrompt.toLowerCase();
  if (lower.includes('love') || lower.includes('pyar') || lower.includes('miss')) {
    return `${char.name.split(' ')[0]}: Always! Spending time with you & ${partnerName.split(' ')[0]} makes every snowflake glow!`;
  }
  if (lower.includes('shayari') || lower.includes('poem')) {
    const sh = SHAYARI_COLLECTION[Math.floor(Math.random() * SHAYARI_COLLECTION.length)];
    return sh.lines.replace(/\n/g, ' ');
  }
  if (lower.includes('cocoa') || lower.includes('eat') || lower.includes('coffee')) {
    return `Let us walk over to the Cozy Cocoa Café for warm marshmallows!`;
  }
  if (lower.includes('christmas') || lower.includes('merry') || lower.includes('gift')) {
    return `Merry Christmas! Wishing us endless smiles, gifts, and pink-gold starlight!`;
  }
  const pool = CHARACTER_LINES[char.id] || [
    'Walking together in this snowy village is the best holiday gift!',
  ];
  return pool[Math.floor(Math.random() * pool.length)];
}

export const OpenWorldCoupleGame: React.FC<OpenWorldCoupleGameProps> = ({
  playerCharacter,
  partnerCharacter,
  totalMinutesSaved,
  totalBondSaved,
  onSelectPlayerCharacter,
  onSelectPartnerCharacter,
  onEarnCoupleReward,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const p1ImgRef = useRef<HTMLImageElement | null>(null);
  const p2ImgRef = useRef<HTMLImageElement | null>(null);

  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [sessionCoins, setSessionCoins] = useState(0);
  const [sessionBond, setSessionBond] = useState(0);
  const [nearbySpot, setNearbySpot] = useState<CoupleWorldSpot | null>(null);
  const [spotBanner, setSpotBanner] = useState<{
    title: string;
    line: string;
    rewardText: string;
  } | null>(null);
  const [bubbleText, setBubbleText] = useState<string>(
    'Play together, explore all 6 spots, or talk to both characters below!'
  );
  const [showPicker, setShowPicker] = useState(false);

  // Cooperative Play Mode:
  // 'together' = Hold Hands (both walk side by side),
  // 'p1' = Control P1 freely (WASD also moves P1, Arrows move P2),
  // 'p2' = Control P2 freely (D-Pad/Tap moves P2!)
  const [controlMode, setControlMode] = useState<'together' | 'p1' | 'p2'>('together');
  const controlModeRef = useRef<'together' | 'p1' | 'p2'>('together');

  useEffect(() => {
    controlModeRef.current = controlMode;
  }, [controlMode]);

  // Talk to Both Characters state
  const [talkTarget, setTalkTarget] = useState<'both' | 'p1' | 'p2'>('both');
  const [chatInput, setChatInput] = useState('');
  const [chatLogs, setChatLogs] = useState<ChatLogEntry[]>([
    {
      id: 'init-1',
      speaker: playerCharacter.name.split(' ')[0],
      text: 'Yay! Ready to explore the snowy village together!',
      tone: 'p1',
    },
    {
      id: 'init-2',
      speaker: partnerCharacter.name.split(' ')[0],
      text: 'Talk to both of us anytime or toss a pink snowball!',
      tone: 'p2',
    },
  ]);

  const p1KeysRef = useRef({ up: false, down: false, left: false, right: false });
  const p2KeysRef = useRef({ up: false, down: false, left: false, right: false });

  const worldRef = useRef<{
    p1: { x: number; y: number };
    p2: { x: number; y: number };
    p1Target: { x: number; y: number } | null;
    p2Target: { x: number; y: number } | null;
    p1Bubble: SpeechBubble | null;
    p2Bubble: SpeechBubble | null;
    tossed: TossedHeart | null;
    collectibles: WorldCollectible[];
    particles: WorldParticle[];
    spotCooldowns: Record<string, number>;
    snowFlakes: Array<{ x: number; y: number; vx: number; vy: number; r: number; pink: boolean }>;
  }>({
    p1: { x: 470, y: 420 },
    p2: { x: 410, y: 432 },
    p1Target: null,
    p2Target: null,
    p1Bubble: { text: 'Let us explore together!', expiresAt: Date.now() + 4500 },
    p2Bubble: { text: 'Right beside you!', expiresAt: Date.now() + 4500 },
    tossed: null,
    collectibles: Array.from({ length: 28 }, (_, i) => ({
      id: i,
      x: 140 + ((i * 257) % (WORLD_W - 280)),
      y: 140 + ((i * 193) % (WORLD_H - 280)),
      kind: i % 3 === 0 ? 'heart' : i % 5 === 0 ? 'star' : 'coin',
      respawnAt: 0,
    })),
    particles: [],
    spotCooldowns: {},
    snowFlakes: Array.from({ length: 55 }, () => ({
      x: Math.random() * VIEW_W,
      y: Math.random() * VIEW_H,
      vx: 18 + Math.random() * 25,
      vy: 38 + Math.random() * 45,
      r: 1.5 + Math.random() * 2.5,
      pink: Math.random() < 0.52,
    })),
  });

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = playerCharacter.image;
    img.onload = () => {
      p1ImgRef.current = img;
    };
  }, [playerCharacter.image]);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = partnerCharacter.image;
    img.onload = () => {
      p2ImgRef.current = img;
    };
  }, [partnerCharacter.image]);

  const spawnLoveParticles = useCallback((x: number, y: number, color: string, count: number) => {
    const w = worldRef.current;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * 110;
      w.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0.75 + Math.random() * 0.5,
        maxLife: 1.25,
        color,
        size: 4 + Math.random() * 4,
      });
    }
  }, []);

  // Track Couple Time spent in the open world (+2 bonus coins every 30 seconds!)
  useEffect(() => {
    let elapsed = 0;
    const interval = window.setInterval(() => {
      elapsed += 1;
      setSessionSeconds(elapsed);
      if (elapsed % 30 === 0) {
        setSessionCoins((c) => c + 2);
        setSessionBond((b) => b + 5);
        onEarnCoupleReward({
          coins: 2,
          bondHearts: 5,
          minutesDelta: elapsed % 60 === 0 ? 1 : 0,
        });
        setBubbleText('30s Quality Couple Time! +2 Coins & +5 Bond Hearts');
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [onEarnCoupleReward]);

  const handleInteractSpot = useCallback(
    (spot: CoupleWorldSpot) => {
      const now = Date.now();
      const readyAt = worldRef.current.spotCooldowns[spot.id] || 0;
      if (now < readyAt) {
        const waitSec = Math.ceil((readyAt - now) / 1000);
        setBubbleText(`${spot.name} will be ready for another date moment in ${waitSec}s!`);
        return;
      }

      worldRef.current.spotCooldowns[spot.id] = now + 18000;
      worldRef.current.p1Bubble = { text: spot.promptText, expiresAt: now + 4000 };
      worldRef.current.p2Bubble = { text: 'Best moment ever!', expiresAt: now + 4000 };
      setSessionCoins((c) => c + spot.rewardCoins);
      setSessionBond((b) => b + spot.bondGain);
      onEarnCoupleReward({ coins: spot.rewardCoins, bondHearts: spot.bondGain });
      spawnLoveParticles(spot.x, spot.y - 20, spot.color, 20);
      festiveAudio.playGiftOpen();

      setSpotBanner({
        title: `${spot.name} · ${playerCharacter.name} & ${partnerCharacter.name}`,
        line: spot.memoryLine,
        rewardText: `+${spot.rewardCoins} Coins · +${spot.bondGain} Bond Hearts`,
      });
      setBubbleText(spot.promptText);
    },
    [onEarnCoupleReward, partnerCharacter.name, playerCharacter.name, spawnLoveParticles]
  );

  // Play Together Activity: Toss Snowball / Heart back and forth!
  const handlePlaySnowballTogether = useCallback(() => {
    const w = worldRef.current;
    const now = Date.now();
    const toPartner = Math.random() < 0.5;
    w.tossed = {
      fromX: toPartner ? w.p1.x : w.p2.x,
      fromY: toPartner ? w.p1.y : w.p2.y,
      toX: toPartner ? w.p2.x : w.p1.x,
      toY: toPartner ? w.p2.y : w.p1.y,
      progress: 0,
      toPartner,
    };
    w.p1Bubble = {
      text: toPartner ? 'Catch this pink snowball!' : 'Got it! Nice throw!',
      expiresAt: now + 3200,
    };
    w.p2Bubble = {
      text: toPartner ? 'Haha! Caught it!' : 'Catch this heart snowball!',
      expiresAt: now + 3200,
    };
    setSessionCoins((c) => c + 1);
    setSessionBond((b) => b + 4);
    onEarnCoupleReward({ coins: 1, bondHearts: 4 });
    setBubbleText(
      `${playerCharacter.name.split(' ')[0]} & ${partnerCharacter.name.split(' ')[0]} played snow-heart catch! +1 Coin & +4 Bond`
    );
    festiveAudio.playStar();
  }, [onEarnCoupleReward, partnerCharacter.name, playerCharacter.name]);

  const handleCoupleEmote = useCallback(
    (kind: 'hug' | 'kiss' | 'shayari' | 'dance') => {
      const w = worldRef.current;
      const now = Date.now();
      const midX = (w.p1.x + w.p2.x) / 2;
      const midY = (w.p1.y + w.p2.y) / 2 - 20;

      if (kind === 'hug') {
        // Walk together smoothly
        w.p2Target = { x: w.p1.x - 36, y: w.p1.y + 4 };
        w.p1Bubble = { text: 'Warm winter hug!', expiresAt: now + 3500 };
        w.p2Bubble = { text: 'So cozy with you!', expiresAt: now + 3500 };
        spawnLoveParticles(midX, midY, '#FB7185', 16);
        setBubbleText(`${playerCharacter.name} & ${partnerCharacter.name} shared a warm winter hug!`);
        festiveAudio.playStar();
      } else if (kind === 'kiss') {
        w.p2Target = { x: w.p1.x - 34, y: w.p1.y };
        w.p1Bubble = { text: 'Mwah!', expiresAt: now + 3500 };
        w.p2Bubble = { text: '*Blushes* Merry Christmas!', expiresAt: now + 3500 };
        spawnLoveParticles(midX, midY, '#E11D48', 22);
        setBubbleText('Sweet snowflake kiss under the pink winter sky!');
        festiveAudio.playGiftOpen();
      } else if (kind === 'shayari') {
        const item =
          SHAYARI_COLLECTION[Math.floor(Math.random() * SHAYARI_COLLECTION.length)];
        const line = item.lines.replace(/\n/g, ' ');
        w.p1Bubble = { text: item.title, expiresAt: now + 4500 };
        w.p2Bubble = { text: 'That shayari melted my heart!', expiresAt: now + 4500 };
        spawnLoveParticles(midX, midY, '#FBBF24', 14);
        setBubbleText(line);
        festiveAudio.playPowerUp();
      } else {
        w.p1Bubble = { text: 'Dancing in the snow!', expiresAt: now + 3500 };
        w.p2Bubble = { text: 'Spin with me!', expiresAt: now + 3500 };
        spawnLoveParticles(midX, midY, '#F472B6', 18);
        setBubbleText('Twirling together in the pink-white snow rain!');
        festiveAudio.playCoin();
      }

      setSessionBond((b) => b + 3);
      onEarnCoupleReward({ coins: 0, bondHearts: 3 });
    },
    [onEarnCoupleReward, partnerCharacter.name, playerCharacter.name, spawnLoveParticles]
  );

  // Talk directly to Player 1, Player 2, or Both!
  const handleSendTalk = useCallback(
    (customText?: string) => {
      const msg = (customText ?? chatInput).trim();
      if (!msg) return;
      if (!customText) setChatInput('');

      const now = Date.now();
      const w = worldRef.current;
      const newEntries: ChatLogEntry[] = [
        {
          id: `u-${now}`,
          speaker: 'You',
          text: msg,
          tone: 'user',
        },
      ];

      if (talkTarget === 'both' || talkTarget === 'p1') {
        const r1 = generateCharacterReply(playerCharacter, msg, partnerCharacter.name);
        w.p1Bubble = { text: r1, expiresAt: now + 5000 };
        newEntries.push({
          id: `p1-${now}`,
          speaker: playerCharacter.name.split(' ')[0],
          text: r1,
          tone: 'p1',
        });
      }

      if (talkTarget === 'both' || talkTarget === 'p2') {
        const r2 = generateCharacterReply(partnerCharacter, msg, playerCharacter.name);
        w.p2Bubble = { text: r2, expiresAt: now + 5000 };
        newEntries.push({
          id: `p2-${now}`,
          speaker: partnerCharacter.name.split(' ')[0],
          text: r2,
          tone: 'p2',
        });
      }

      spawnLoveParticles((w.p1.x + w.p2.x) / 2, (w.p1.y + w.p2.y) / 2 - 20, '#F472B6', 12);
      setChatLogs((prev) => [...prev, ...newEntries].slice(-8));
      setSessionBond((b) => b + 2);
      onEarnCoupleReward({ coins: 0, bondHearts: 2 });
      festiveAudio.playCoin();
    },
    [
      chatInput,
      onEarnCoupleReward,
      partnerCharacter,
      playerCharacter,
      spawnLoveParticles,
      talkTarget,
    ]
  );

  // Swap who is Hero (P1) and who is Partner (P2)
  const handleSwapCharacters = () => {
    const prevP1 = playerCharacter.id;
    const prevP2 = partnerCharacter.id;
    onSelectPlayerCharacter(prevP2);
    onSelectPartnerCharacter(prevP1);
    festiveAudio.playCoin();
    setBubbleText(
      `Swapped roles! Now ${partnerCharacter.name.split(' ')[0]} & ${playerCharacter.name.split(' ')[0]} lead together.`
    );
  };

  // Keyboard movement: WASD moves P1, Arrow Keys move P2 (or active mode), E/Space interacts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA') return;

      if (e.code === 'KeyW') p1KeysRef.current.up = true;
      if (e.code === 'KeyS') p1KeysRef.current.down = true;
      if (e.code === 'KeyA') p1KeysRef.current.left = true;
      if (e.code === 'KeyD') p1KeysRef.current.right = true;

      if (e.code === 'ArrowUp') {
        e.preventDefault();
        if (controlModeRef.current === 'together') p1KeysRef.current.up = true;
        else p2KeysRef.current.up = true;
      }
      if (e.code === 'ArrowDown') {
        e.preventDefault();
        if (controlModeRef.current === 'together') p1KeysRef.current.down = true;
        else p2KeysRef.current.down = true;
      }
      if (e.code === 'ArrowLeft') {
        e.preventDefault();
        if (controlModeRef.current === 'together') p1KeysRef.current.left = true;
        else p2KeysRef.current.left = true;
      }
      if (e.code === 'ArrowRight') {
        e.preventDefault();
        if (controlModeRef.current === 'together') p1KeysRef.current.right = true;
        else p2KeysRef.current.right = true;
      }

      if (e.code === 'KeyE' || e.code === 'Space') {
        const w = worldRef.current;
        const found = COUPLE_WORLD_SPOTS.find(
          (s) =>
            Math.hypot(w.p1.x - s.x, w.p1.y - s.y) <= s.radius + 18 ||
            Math.hypot(w.p2.x - s.x, w.p2.y - s.y) <= s.radius + 18
        );
        if (found) {
          e.preventDefault();
          handleInteractSpot(found);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyW') p1KeysRef.current.up = false;
      if (e.code === 'KeyS') p1KeysRef.current.down = false;
      if (e.code === 'KeyA') p1KeysRef.current.left = false;
      if (e.code === 'KeyD') p1KeysRef.current.right = false;

      if (e.code === 'ArrowUp') {
        p1KeysRef.current.up = false;
        p2KeysRef.current.up = false;
      }
      if (e.code === 'ArrowDown') {
        p1KeysRef.current.down = false;
        p2KeysRef.current.down = false;
      }
      if (e.code === 'ArrowLeft') {
        p1KeysRef.current.left = false;
        p2KeysRef.current.left = false;
      }
      if (e.code === 'ArrowRight') {
        p1KeysRef.current.right = false;
        p2KeysRef.current.right = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handleInteractSpot]);

  // 60fps Open World Simulation & Canvas Render
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let checkSpotTimer = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;
      const w = worldRef.current;
      const speed = 225;

      // Move Player 1
      let v1x = 0;
      let v1y = 0;
      if (p1KeysRef.current.left) v1x -= 1;
      if (p1KeysRef.current.right) v1x += 1;
      if (p1KeysRef.current.up) v1y -= 1;
      if (p1KeysRef.current.down) v1y += 1;

      if (v1x !== 0 || v1y !== 0) {
        w.p1Target = null;
        const mag = Math.hypot(v1x, v1y);
        w.p1.x += (v1x / mag) * speed * dt;
        w.p1.y += (v1y / mag) * speed * dt;
      } else if (w.p1Target) {
        const dx = w.p1Target.x - w.p1.x;
        const dy = w.p1Target.y - w.p1.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 8) {
          w.p1Target = null;
        } else {
          w.p1.x += (dx / dist) * speed * dt;
          w.p1.y += (dy / dist) * speed * dt;
        }
      }

      w.p1.x = Math.max(48, Math.min(WORLD_W - 48, w.p1.x));
      w.p1.y = Math.max(48, Math.min(WORLD_H - 48, w.p1.y));

      // Move Player 2 (either Hold Hands follow OR independent 2-player movement!)
      let v2x = 0;
      let v2y = 0;
      if (p2KeysRef.current.left) v2x -= 1;
      if (p2KeysRef.current.right) v2x += 1;
      if (p2KeysRef.current.up) v2y -= 1;
      if (p2KeysRef.current.down) v2y += 1;

      if (v2x !== 0 || v2y !== 0) {
        w.p2Target = null;
        const mag = Math.hypot(v2x, v2y);
        w.p2.x += (v2x / mag) * speed * dt;
        w.p2.y += (v2y / mag) * speed * dt;
      } else if (w.p2Target) {
        const dx = w.p2Target.x - w.p2.x;
        const dy = w.p2Target.y - w.p2.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 8) {
          w.p2Target = null;
        } else {
          w.p2.x += (dx / dist) * speed * dt;
          w.p2.y += (dy / dist) * speed * dt;
        }
      } else if (controlModeRef.current === 'together') {
        const desiredP2X = w.p1.x - 46;
        const desiredP2Y = w.p1.y + 8;
        const p2Dx = desiredP2X - w.p2.x;
        const p2Dy = desiredP2Y - w.p2.y;
        if (Math.hypot(p2Dx, p2Dy) > 2) {
          w.p2.x += p2Dx * Math.min(1, dt * 6);
          w.p2.y += p2Dy * Math.min(1, dt * 6);
        }
      }

      w.p2.x = Math.max(48, Math.min(WORLD_W - 48, w.p2.x));
      w.p2.y = Math.max(48, Math.min(WORLD_H - 48, w.p2.y));

      // Tossed Snowball/Heart animation
      if (w.tossed) {
        w.tossed.progress += dt * 1.9;
        if (w.tossed.progress >= 1) {
          spawnLoveParticles(w.tossed.toX, w.tossed.toY - 12, '#FB7185', 14);
          w.tossed = null;
        }
      }

      // Check collectibles for BOTH characters!
      const nowMs = Date.now();
      for (const col of w.collectibles) {
        if (col.respawnAt > nowMs) continue;
        const hitP1 = Math.hypot(w.p1.x - col.x, w.p1.y - col.y) < 36;
        const hitP2 = Math.hypot(w.p2.x - col.x, w.p2.y - col.y) < 36;
        if (hitP1 || hitP2) {
          col.respawnAt = nowMs + 14000;
          if (col.kind === 'coin') {
            setSessionCoins((c) => c + 2);
            onEarnCoupleReward({ coins: 2, bondHearts: 1 });
            spawnLoveParticles(col.x, col.y, '#FBBF24', 8);
            festiveAudio.playCoin();
          } else if (col.kind === 'star') {
            setSessionCoins((c) => c + 3);
            setSessionBond((b) => b + 2);
            onEarnCoupleReward({ coins: 3, bondHearts: 2 });
            spawnLoveParticles(col.x, col.y, '#F472B6', 10);
            festiveAudio.playStar();
          } else {
            setSessionBond((b) => b + 5);
            onEarnCoupleReward({ coins: 0, bondHearts: 5 });
            spawnLoveParticles(col.x, col.y, '#E11D48', 10);
            festiveAudio.playStar();
          }
        }
      }

      // Particles & local snow
      for (const pt of w.particles) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
      }
      w.particles = w.particles.filter((pt) => pt.life > 0);

      for (const fl of w.snowFlakes) {
        fl.x = (fl.x + fl.vx * dt) % VIEW_W;
        fl.y = (fl.y + fl.vy * dt) % VIEW_H;
      }

      // Proximity check for Couple Spots (either P1 or P2)
      checkSpotTimer += dt;
      if (checkSpotTimer > 0.12) {
        checkSpotTimer = 0;
        const found =
          COUPLE_WORLD_SPOTS.find(
            (s) =>
              Math.hypot(w.p1.x - s.x, w.p1.y - s.y) <= s.radius + 18 ||
              Math.hypot(w.p2.x - s.x, w.p2.y - s.y) <= s.radius + 18
          ) || null;
        setNearbySpot(found);
      }

      // Render Open World Canvas
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        const focusX = controlModeRef.current === 'p2' ? w.p2.x : (w.p1.x + w.p2.x) / 2;
        const focusY = controlModeRef.current === 'p2' ? w.p2.y : (w.p1.y + w.p2.y) / 2;
        const camX = Math.max(0, Math.min(WORLD_W - VIEW_W, focusX - VIEW_W / 2));
        const camY = Math.max(0, Math.min(WORLD_H - VIEW_H, focusY - VIEW_H / 2));

        const bgGrad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
        bgGrad.addColorStop(0, '#FFF1F6');
        bgGrad.addColorStop(0.6, '#FFE4EE');
        bgGrad.addColorStop(1, '#FFF8EE');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);

        ctx.save();
        ctx.translate(-camX, -camY);

        // Paths
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.25)';
        ctx.lineWidth = 44;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(340, 300);
        ctx.lineTo(920, 260);
        ctx.lineTo(1520, 340);
        ctx.lineTo(1560, 860);
        ctx.lineTo(1020, 880);
        ctx.lineTo(420, 860);
        ctx.closePath();
        ctx.stroke();

        // Frozen Heart Pond
        ctx.fillStyle = '#FCE7F3';
        ctx.strokeStyle = '#F9A8D4';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(420, 860, 125, 82, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Couple Date Spots
        for (const spot of COUPLE_WORLD_SPOTS) {
          const isReady = (w.spotCooldowns[spot.id] || 0) <= nowMs;
          ctx.fillStyle = isReady ? 'rgba(244, 63, 94, 0.14)' : 'rgba(148, 163, 184, 0.12)';
          ctx.beginPath();
          ctx.arc(spot.x, spot.y, spot.radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = isReady ? spot.color : '#CBD5E1';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.arc(spot.x, spot.y, spot.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = spot.color;
          ctx.beginPath();
          ctx.roundRect(spot.x - 28, spot.y - 36, 56, 44, 12);
          ctx.fill();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(spot.x, spot.y - 14, 10, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#3A1220';
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(spot.name, spot.x, spot.y + 30);
        }

        // Pine trees
        for (const tree of TREES) {
          ctx.save();
          ctx.translate(tree.x, tree.y);
          ctx.scale(tree.scale, tree.scale);
          ctx.fillStyle = '#9F1239';
          ctx.beginPath();
          ctx.moveTo(0, -48);
          ctx.lineTo(-26, 0);
          ctx.lineTo(26, 0);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(0, -48);
          ctx.lineTo(-12, -26);
          ctx.lineTo(12, -26);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#78350F';
          ctx.fillRect(-5, 0, 10, 12);
          ctx.restore();
        }

        // Collectibles
        for (const col of w.collectibles) {
          if (col.respawnAt > nowMs) continue;
          const bob = Math.sin(now * 0.005 + col.id) * 4;
          if (col.kind === 'coin') {
            ctx.fillStyle = '#FBBF24';
            ctx.beginPath();
            ctx.arc(col.x, col.y + bob, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FEF3C7';
            ctx.lineWidth = 2;
            ctx.stroke();
          } else if (col.kind === 'star') {
            ctx.fillStyle = '#F472B6';
            ctx.beginPath();
            ctx.arc(col.x, col.y + bob, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FDE047';
            ctx.beginPath();
            ctx.arc(col.x, col.y + bob, 4, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = '#E11D48';
            ctx.beginPath();
            ctx.arc(col.x - 4, col.y + bob - 2, 5, 0, Math.PI * 2);
            ctx.arc(col.x + 4, col.y + bob - 2, 5, 0, Math.PI * 2);
            ctx.moveTo(col.x - 9, col.y + bob);
            ctx.lineTo(col.x, col.y + bob + 10);
            ctx.lineTo(col.x + 9, col.y + bob);
            ctx.fill();
          }
        }

        // Connecting ribbon when close together
        if (Math.hypot(w.p1.x - w.p2.x, w.p1.y - w.p2.y) < 120) {
          ctx.strokeStyle = 'rgba(225, 29, 72, 0.35)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(w.p1.x, w.p1.y);
          ctx.lineTo(w.p2.x, w.p2.y);
          ctx.stroke();

          const midX = (w.p1.x + w.p2.x) / 2;
          const midY = (w.p1.y + w.p2.y) / 2 - 26 + Math.sin(now * 0.006) * 4;
          ctx.fillStyle = '#E11D48';
          ctx.beginPath();
          ctx.arc(midX - 3.5, midY, 4, 0, Math.PI * 2);
          ctx.arc(midX + 3.5, midY, 4, 0, Math.PI * 2);
          ctx.moveTo(midX - 7, midY + 1);
          ctx.lineTo(midX, midY + 9);
          ctx.lineTo(midX + 7, midY + 1);
          ctx.fill();
        }

        // Draw Tossed Heart/Snowball
        if (w.tossed) {
          const t = w.tossed.progress;
          const sx = w.tossed.fromX + (w.tossed.toX - w.tossed.fromX) * t;
          const sy =
            w.tossed.fromY +
            (w.tossed.toY - w.tossed.fromY) * t -
            Math.sin(t * Math.PI) * 58;
          ctx.fillStyle = '#F43F5E';
          ctx.beginPath();
          ctx.arc(sx, sy, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        const drawChibi = (
          pos: { x: number; y: number },
          img: HTMLImageElement | null,
          char: AnimeCharacter,
          label: string,
          bubble: SpeechBubble | null
        ) => {
          const r = 23;
          ctx.fillStyle = 'rgba(58, 18, 32, 0.16)';
          ctx.beginPath();
          ctx.ellipse(pos.x, pos.y + r - 2, 18, 6, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(pos.x - r, pos.y - r, r * 2, r * 2);
          if (img) {
            ctx.drawImage(img, pos.x - r, pos.y - r, r * 2, r * 2);
          } else {
            ctx.fillStyle = char.accentHex;
            ctx.fillRect(pos.x - r, pos.y - r, r * 2, r * 2);
          }
          ctx.restore();

          ctx.strokeStyle = char.ringHex;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#3A1220';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(label, pos.x, pos.y + r + 14);

          // Live Speech Bubble above character
          if (bubble && bubble.expiresAt > nowMs) {
            const display =
              bubble.text.length > 34 ? `${bubble.text.slice(0, 31)}...` : bubble.text;
            ctx.font = '600 11px sans-serif';
            const textW = ctx.measureText(display).width;
            const bw = Math.max(70, textW + 20);
            const bh = 26;
            const bx = pos.x - bw / 2;
            const by = pos.y - r - 36;

            ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
            ctx.strokeStyle = '#FDA4AF';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, bh, 10);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#3A1220';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(display, pos.x, by + bh / 2);
            ctx.textBaseline = 'alphabetic';
          }
        };

        drawChibi(
          w.p2,
          p2ImgRef.current,
          partnerCharacter,
          `${partnerCharacter.name.split(' ')[0]} (P2)`,
          w.p2Bubble
        );
        drawChibi(
          w.p1,
          p1ImgRef.current,
          playerCharacter,
          `${playerCharacter.name.split(' ')[0]} (P1)`,
          w.p1Bubble
        );

        // Love Particles
        for (const pt of w.particles) {
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        ctx.restore();

        // Screen-space Pink-White Snow Rain
        for (const fl of w.snowFlakes) {
          ctx.fillStyle = fl.pink ? 'rgba(244, 114, 182, 0.7)' : 'rgba(255, 255, 255, 0.85)';
          ctx.beginPath();
          ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Minimap
        const mmW = 132;
        const mmH = 80;
        const mmX = VIEW_W - mmW - 12;
        const mmY = 12;
        ctx.fillStyle = 'rgba(255, 249, 251, 0.86)';
        ctx.strokeStyle = 'rgba(225, 29, 72, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(mmX, mmY, mmW, mmH, 8);
        ctx.fill();
        ctx.stroke();

        for (const spot of COUPLE_WORLD_SPOTS) {
          ctx.fillStyle = spot.color;
          ctx.beginPath();
          ctx.arc(
            mmX + (spot.x / WORLD_W) * mmW,
            mmY + (spot.y / WORLD_H) * mmH,
            3,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.fillStyle = '#E11D48';
        ctx.beginPath();
        ctx.arc(
          mmX + (w.p1.x / WORLD_W) * mmW,
          mmY + (w.p1.y / WORLD_H) * mmH,
          4,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.fillStyle = '#9333EA';
        ctx.beginPath();
        ctx.arc(
          mmX + (w.p2.x / WORLD_W) * mmW,
          mmY + (w.p2.y / WORLD_H) * mmH,
          3.5,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [onEarnCoupleReward, partnerCharacter, playerCharacter, spawnLoveParticles]);

  const handleCanvasTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = VIEW_W / rect.width;
    const scaleY = VIEW_H / rect.height;
    const vx = (e.clientX - rect.left) * scaleX;
    const vy = (e.clientY - rect.top) * scaleY;

    const w = worldRef.current;
    const focusX = controlModeRef.current === 'p2' ? w.p2.x : (w.p1.x + w.p2.x) / 2;
    const focusY = controlModeRef.current === 'p2' ? w.p2.y : (w.p1.y + w.p2.y) / 2;
    const camX = Math.max(0, Math.min(WORLD_W - VIEW_W, focusX - VIEW_W / 2));
    const camY = Math.max(0, Math.min(WORLD_H - VIEW_H, focusY - VIEW_H / 2));
    const dest = {
      x: Math.max(48, Math.min(WORLD_W - 48, vx + camX)),
      y: Math.max(48, Math.min(WORLD_H - 48, vy + camY)),
    };
    if (controlModeRef.current === 'p2') {
      w.p2Target = dest;
    } else {
      w.p1Target = dest;
    }
  };

  const handleDPad = (dir: 'up' | 'down' | 'left' | 'right', pressed: boolean) => {
    if (controlMode === 'p2') {
      p2KeysRef.current[dir] = pressed;
    } else {
      p1KeysRef.current[dir] = pressed;
    }
  };

  const mins = Math.floor(sessionSeconds / 60);
  const secs = String(sessionSeconds % 60).padStart(2, '0');

  return (
    <div className="space-y-4">
      {/* Couple Status HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-white/95 px-4 py-3">
        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
          <div>
            <span className="text-rose-700/75 mr-1.5">Time Together</span>
            <span className="font-mono-num font-bold text-rose-950">
              {mins}:{secs}
            </span>
          </div>
          <span aria-hidden="true" className="text-rose-200">|</span>
          <div>
            <span className="text-rose-700/75 mr-1.5">Bond Hearts</span>
            <span className="font-mono-num font-bold text-rose-600">
              {totalBondSaved} (+{sessionBond})
            </span>
          </div>
          <span aria-hidden="true" className="text-rose-200">|</span>
          <div>
            <span className="text-rose-700/75 mr-1.5">World Coins</span>
            <span className="font-mono-num font-bold text-amber-600">+{sessionCoins}</span>
          </div>
          {totalMinutesSaved > 0 && (
            <>
              <span aria-hidden="true" className="text-rose-200 hidden sm:inline">|</span>
              <span className="text-xs text-rose-700/80 hidden sm:inline font-mono-num">
                Total Time: {totalMinutesSaved}m
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSwapCharacters}
            className="min-h-[40px] px-3 py-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-rose-600" />
            <span>Swap Both</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPicker((v) => !v)}
            className="min-h-[40px] px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Users className="w-4 h-4 text-rose-600" />
            <span>{showPicker ? 'Hide Picker' : 'Change Both Characters'}</span>
          </button>
        </div>
      </div>

      {/* Expandable Couple Character Switcher (All 10 Unlocked!) */}
      {showPicker && (
        <div className="rounded-2xl border border-rose-200 bg-white/95 p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-semibold text-rose-950 mb-2">
                Character 1 (Player 1 · WASD)
              </div>
              <div className="flex flex-wrap gap-2">
                {ANIME_CHARACTERS.map((ch) => (
                  <button
                    key={`p1-${ch.id}`}
                    type="button"
                    onClick={() => onSelectPlayerCharacter(ch.id)}
                    className={`min-h-[40px] pl-1.5 pr-2.5 py-1 rounded-xl border inline-flex items-center gap-2 cursor-pointer text-xs ${
                      playerCharacter.id === ch.id
                        ? 'border-rose-600 bg-rose-50 font-semibold text-rose-950'
                        : 'border-rose-200 bg-white text-rose-800 hover:border-rose-300'
                    }`}
                  >
                    <img
                      src={ch.image}
                      alt={ch.name}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-lg object-cover bg-white"
                    />
                    <span>{ch.name.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-rose-950 mb-2">
                Character 2 (Player 2 · Arrow Keys)
              </div>
              <div className="flex flex-wrap gap-2">
                {ANIME_CHARACTERS.map((ch) => (
                  <button
                    key={`p2-${ch.id}`}
                    type="button"
                    onClick={() => onSelectPartnerCharacter(ch.id)}
                    className={`min-h-[40px] pl-1.5 pr-2.5 py-1 rounded-xl border inline-flex items-center gap-2 cursor-pointer text-xs ${
                      partnerCharacter.id === ch.id
                        ? 'border-pink-600 bg-pink-50 font-semibold text-rose-950'
                        : 'border-rose-200 bg-white text-rose-800 hover:border-rose-300'
                    }`}
                  >
                    <img
                      src={ch.image}
                      alt={ch.name}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-lg object-cover bg-white"
                    />
                    <span>{ch.name.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Play Together Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-white/95 px-4 py-2.5">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-rose-100/80">
          <button
            type="button"
            onClick={() => setControlMode('together')}
            className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
              controlMode === 'together'
                ? 'bg-white text-rose-950 shadow-xs'
                : 'text-rose-800'
            }`}
          >
            Hold Hands (Both Walk)
          </button>
          <button
            type="button"
            onClick={() => setControlMode('p1')}
            className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
              controlMode === 'p1' ? 'bg-white text-rose-950 shadow-xs' : 'text-rose-800'
            }`}
          >
            Move {playerCharacter.name.split(' ')[0]} (P1)
          </button>
          <button
            type="button"
            onClick={() => setControlMode('p2')}
            className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
              controlMode === 'p2' ? 'bg-white text-rose-950 shadow-xs' : 'text-rose-800'
            }`}
          >
            Move {partnerCharacter.name.split(' ')[0]} (P2)
          </button>
        </div>

        <button
          type="button"
          onClick={handlePlaySnowballTogether}
          className="min-h-[40px] px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-rose-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          <span>Play Snowball Catch Together</span>
        </button>
      </div>

      {/* Open World Viewport */}
      <div className="relative rounded-2xl overflow-hidden border border-rose-300 shadow-sm bg-rose-50 select-none">
        <canvas
          ref={canvasRef}
          width={VIEW_W}
          height={VIEW_H}
          onPointerDown={handleCanvasTap}
          className="w-full aspect-[840/460] block touch-none cursor-crosshair"
        />

        {nearbySpot && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10">
            <button
              type="button"
              onClick={() => handleInteractSpot(nearbySpot)}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm shadow-lg inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Heart className="w-4 h-4 fill-current" />
              <span>{nearbySpot.promptText}</span>
            </button>
          </div>
        )}
      </div>

      {/* Live Moment Status */}
      <div className="rounded-xl border border-rose-200 bg-white/95 px-4 py-3 text-xs sm:text-sm text-rose-900 flex items-center gap-2">
        <MessageCircleHeart className="w-4 h-4 text-rose-600 shrink-0" />
        <span>{bubbleText}</span>
      </div>

      {spotBanner && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-amber-800">{spotBanner.title}</div>
            <div className="text-sm text-rose-950 mt-0.5">{spotBanner.line}</div>
          </div>
          <div className="font-mono-num text-xs font-bold text-rose-700 shrink-0">
            {spotBanner.rewardText}
          </div>
        </div>
      )}

      {/* Talk to Both Characters Interactive Panel */}
      <div className="rounded-2xl border border-rose-200 bg-white/95 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <img
                src={playerCharacter.image}
                alt={playerCharacter.name}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover bg-white border-2 border-rose-400"
              />
              <img
                src={partnerCharacter.image}
                alt={partnerCharacter.name}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover bg-white border-2 border-pink-400"
              />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-rose-950">
                Talk to Both Characters
              </h3>
              <p className="text-xs text-rose-800/75">
                Chat with {playerCharacter.name.split(' ')[0]} and{' '}
                {partnerCharacter.name.split(' ')[0]}—watch their speech bubbles reply on the
                map!
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-rose-100/80">
            <button
              type="button"
              onClick={() => setTalkTarget('both')}
              className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                talkTarget === 'both' ? 'bg-white text-rose-950 shadow-xs' : 'text-rose-800'
              }`}
            >
              Both
            </button>
            <button
              type="button"
              onClick={() => setTalkTarget('p1')}
              className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                talkTarget === 'p1' ? 'bg-white text-rose-950 shadow-xs' : 'text-rose-800'
              }`}
            >
              {playerCharacter.name.split(' ')[0]}
            </button>
            <button
              type="button"
              onClick={() => setTalkTarget('p2')}
              className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                talkTarget === 'p2' ? 'bg-white text-rose-950 shadow-xs' : 'text-rose-800'
              }`}
            >
              {partnerCharacter.name.split(' ')[0]}
            </button>
          </div>
        </div>

        {/* Conversation Feed */}
        <div className="rounded-xl bg-rose-50/70 border border-rose-100 p-3 space-y-2 max-h-44 overflow-y-auto">
          {chatLogs.map((entry) => (
            <div
              key={entry.id}
              className={`text-xs sm:text-sm ${
                entry.tone === 'user'
                  ? 'text-right text-rose-950 font-medium'
                  : entry.tone === 'p1'
                  ? 'text-left text-rose-900'
                  : 'text-left text-pink-900'
              }`}
            >
              <span className="font-bold mr-1.5">{entry.speaker}:</span>
              <span>{entry.text}</span>
            </div>
          ))}
        </div>

        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-2">
          {[
            'Merry Christmas!',
            'I love you both!',
            'Share a shayari!',
            'Let us drink hot cocoa!',
          ].map((quick) => (
            <button
              key={quick}
              type="button"
              onClick={() => handleSendTalk(quick)}
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50/60 hover:bg-rose-100 text-rose-900 text-xs font-medium cursor-pointer"
            >
              {quick}
            </button>
          ))}
        </div>

        {/* Custom Talk Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendTalk();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            maxLength={140}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder={`Say something to ${
              talkTarget === 'both'
                ? 'both characters'
                : talkTarget === 'p1'
                ? playerCharacter.name.split(' ')[0]
                : partnerCharacter.name.split(' ')[0]
            }...`}
            className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50/30 text-sm text-rose-950 focus:outline-2 focus:outline-rose-500"
          />
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Talk</span>
          </button>
        </form>
      </div>

      {/* Couple Controls: Mobile Touch D-Pad + Romantic Emotes */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center rounded-2xl border border-rose-200 bg-white/95 p-4">
        <div className="md:col-span-5 flex items-center gap-4">
          <div className="grid grid-cols-3 gap-1.5 w-36 shrink-0">
            <div />
            <button
              type="button"
              aria-label="Walk up"
              onPointerDown={() => handleDPad('up', true)}
              onPointerUp={() => handleDPad('up', false)}
              onPointerLeave={() => handleDPad('up', false)}
              className="h-11 rounded-lg bg-rose-100 active:bg-rose-200 flex items-center justify-center text-rose-900 cursor-pointer"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Walk left"
              onPointerDown={() => handleDPad('left', true)}
              onPointerUp={() => handleDPad('left', false)}
              onPointerLeave={() => handleDPad('left', false)}
              className="h-11 rounded-lg bg-rose-100 active:bg-rose-200 flex items-center justify-center text-rose-900 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Walk down"
              onPointerDown={() => handleDPad('down', true)}
              onPointerUp={() => handleDPad('down', false)}
              onPointerLeave={() => handleDPad('down', false)}
              className="h-11 rounded-lg bg-rose-100 active:bg-rose-200 flex items-center justify-center text-rose-900 cursor-pointer"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Walk right"
              onPointerDown={() => handleDPad('right', true)}
              onPointerUp={() => handleDPad('right', false)}
              onPointerLeave={() => handleDPad('right', false)}
              className="h-11 rounded-lg bg-rose-100 active:bg-rose-200 flex items-center justify-center text-rose-900 cursor-pointer"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
          <div className="text-xs text-rose-800/80 leading-relaxed">
            Play together! On desktop use <strong>WASD</strong> (P1) &amp;{' '}
            <strong>Arrow Keys</strong> (P2), or tap the map &amp; switch who you control.
          </div>
        </div>

        <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => handleCoupleEmote('hug')}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-950 text-xs font-semibold cursor-pointer"
          >
            Warm Hug
          </button>
          <button
            type="button"
            onClick={() => handleCoupleEmote('kiss')}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 border border-pink-200 text-rose-950 text-xs font-semibold cursor-pointer"
          >
            Sweet Kiss
          </button>
          <button
            type="button"
            onClick={() => handleCoupleEmote('shayari')}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-rose-950 text-xs font-semibold cursor-pointer"
          >
            Whisper Shayari
          </button>
          <button
            type="button"
            onClick={() => handleCoupleEmote('dance')}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Snow Dance</span>
          </button>
        </div>
      </div>
    </div>
  );
};
