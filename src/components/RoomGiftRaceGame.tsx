import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Gift,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { ANIME_CHARACTERS, AnimeCharacter } from '../types/christmas';
import { festiveAudio } from '../utils/audio';

interface RoomGiftRaceGameProps {
  playerCharacter: AnimeCharacter;
  rivalCharacter: AnimeCharacter;
  roomWins: number;
  onSelectPlayerCharacter: (id: string) => void;
  onSelectRivalCharacter: (id: string) => void;
  onRoomWin: (result: { winner: 'p1' | 'p2'; coins: number; p1Gifts: number; p2Gifts: number }) => void;
}

const ROOM_W = 840;
const ROOM_H = 460;
const TARGET_GIFTS = 5;
const CHAR_R = 20;

interface RoomObstacle {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  trim: string;
}

const ROOM_OBSTACLES: RoomObstacle[] = [
  { id: 'tree', label: 'Christmas Tree', x: 380, y: 185, w: 80, h: 80, color: '#166534', trim: '#FDE047' },
  { id: 'sofa', label: 'Velvet Sofa', x: 135, y: 115, w: 125, h: 52, color: '#BE123C', trim: '#FDA4AF' },
  { id: 'table', label: 'Cocoa Table', x: 575, y: 120, w: 120, h: 58, color: '#9A3412', trim: '#FDBA74' },
  { id: 'shelf', label: 'Toy Shelf', x: 140, y: 315, w: 115, h: 50, color: '#831843', trim: '#F9A8D4' },
  { id: 'stack', label: 'Ribbon Chest', x: 590, y: 310, w: 110, h: 54, color: '#B45309', trim: '#FDE68A' },
];

const GIFT_SPAWN_SPOTS: Array<{ x: number; y: number; clue: string }> = [
  { x: 75, y: 78, clue: 'Top-Left Cozy Corner' },
  { x: 420, y: 78, clue: 'Behind Fireplace Mantle' },
  { x: 765, y: 80, clue: 'Near Candy Window' },
  { x: 75, y: 230, clue: 'Beside Sofa Cushion' },
  { x: 295, y: 225, clue: 'Left of Christmas Tree' },
  { x: 545, y: 225, clue: 'Right of Christmas Tree' },
  { x: 765, y: 235, clue: 'By the Cocoa Sideboard' },
  { x: 80, y: 395, clue: 'Under the Toy Shelf' },
  { x: 420, y: 385, clue: 'Edge of Pink Velvet Rug' },
  { x: 760, y: 392, clue: 'Beside Ribbon Chest' },
  { x: 290, y: 85, clue: 'Near Fairy Garland' },
  { x: 550, y: 390, clue: 'Front Hall Mat' },
];

interface RoomParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function resolveObstacleCollision(x: number, y: number, r: number): { x: number; y: number } {
  let nx = clamp(x, 34, ROOM_W - 34);
  let ny = clamp(y, 52, ROOM_H - 34);

  for (const ob of ROOM_OBSTACLES) {
    const closestX = clamp(nx, ob.x, ob.x + ob.w);
    const closestY = clamp(ny, ob.y, ob.y + ob.h);
    const dx = nx - closestX;
    const dy = ny - closestY;
    const distSq = dx * dx + dy * dy;
    if (distSq < r * r) {
      const dist = Math.sqrt(distSq) || 0.001;
      const overlap = r - dist;
      if (distSq > 0.001) {
        nx += (dx / dist) * overlap;
        ny += (dy / dist) * overlap;
      } else {
        nx -= r;
      }
    }
  }
  return {
    x: clamp(nx, 34, ROOM_W - 34),
    y: clamp(ny, 52, ROOM_H - 34),
  };
}

export const RoomGiftRaceGame: React.FC<RoomGiftRaceGameProps> = ({
  playerCharacter,
  rivalCharacter,
  roomWins,
  onSelectPlayerCharacter,
  onSelectRivalCharacter,
  onRoomWin,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const touchDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const clickTargetRef = useRef<{ x: number; y: number } | null>(null);
  const imgCacheRef = useRef<Record<string, HTMLImageElement>>({});

  const playerCharRef = useRef(playerCharacter);
  const rivalCharRef = useRef(rivalCharacter);
  const onRoomWinRef = useRef(onRoomWin);
  useEffect(() => {
    playerCharRef.current = playerCharacter;
  }, [playerCharacter]);
  useEffect(() => {
    rivalCharRef.current = rivalCharacter;
  }, [rivalCharacter]);
  useEffect(() => {
    onRoomWinRef.current = onRoomWin;
  }, [onRoomWin]);

  const [mode, setMode] = useState<'ai' | '2p'>('ai');
  const modeRef = useRef<'ai' | '2p'>('ai');
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const [phase, setPhase] = useState<'ready' | 'playing' | 'finished'>('ready');
  const phaseRef = useRef<'ready' | 'playing' | 'finished'>('ready');

  const [hud, setHud] = useState({
    p1Gifts: 0,
    p2Gifts: 0,
    clue: 'Tap Start to hide the mystery gifts!',
    p1Boost: false,
    winner: null as 'p1' | 'p2' | null,
    banner: '',
  });

  const gameStateRef = useRef({
    p1x: 110,
    p1y: 240,
    p2x: ROOM_W - 110,
    p2y: 240,
    p1Gifts: 0,
    p2Gifts: 0,
    p1BoostUntil: 0,
    p2BoostUntil: 0,
    giftSpotIndex: 1,
    giftPulse: 0,
    shoe: null as { x: number; y: number } | null,
    shoeCooldown: 3.5,
    aiWanderAngle: 0,
    aiTimer: 0,
    particles: [] as RoomParticle[],
    bannerText: '',
    bannerExpires: 0,
  });

  // Preload all 10 character sprites cleanly
  useEffect(() => {
    ANIME_CHARACTERS.forEach((c) => {
      if (!imgCacheRef.current[c.id]) {
        const img = new Image();
        img.src = c.image;
        imgCacheRef.current[c.id] = img;
      }
    });
  }, []);

  const pickNextGiftSpot = (avoidIdx: number) => {
    const p1 = { x: gameStateRef.current.p1x, y: gameStateRef.current.p1y };
    const p2 = { x: gameStateRef.current.p2x, y: gameStateRef.current.p2y };
    const candidates = GIFT_SPAWN_SPOTS.map((spot, idx) => ({
      idx,
      dist: Math.min(
        Math.hypot(spot.x - p1.x, spot.y - p1.y),
        Math.hypot(spot.x - p2.x, spot.y - p2.y)
      ),
    })).filter((c) => c.idx !== avoidIdx && c.dist > 110);

    const pool = candidates.length > 0 ? candidates : [{ idx: (avoidIdx + 3) % GIFT_SPAWN_SPOTS.length }];
    return pool[Math.floor(Math.random() * pool.length)].idx;
  };

  const spawnBurst = (x: number, y: number, color: string, count = 18) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 70 + Math.random() * 140;
      gameStateRef.current.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.65,
        maxLife: 0.65,
        color,
        size: 3 + Math.random() * 4,
      });
    }
  };

  const startRace = useCallback(() => {
    const initialSpot = Math.floor(Math.random() * GIFT_SPAWN_SPOTS.length);
    gameStateRef.current = {
      p1x: 85,
      p1y: 235,
      p2x: ROOM_W - 85,
      p2y: 235,
      p1Gifts: 0,
      p2Gifts: 0,
      p1BoostUntil: 0,
      p2BoostUntil: 0,
      giftSpotIndex: initialSpot,
      giftPulse: 0,
      shoe: { x: 420, y: 125 },
      shoeCooldown: 6,
      aiWanderAngle: 0,
      aiTimer: 0,
      particles: [],
      bannerText: 'First to find 5 gifts wins!',
      bannerExpires: performance.now() + 2400,
    };
    clickTargetRef.current = null;
    phaseRef.current = 'playing';
    setPhase('playing');
    setHud({
      p1Gifts: 0,
      p2Gifts: 0,
      clue: GIFT_SPAWN_SPOTS[initialSpot].clue,
      p1Boost: false,
      winner: null,
      banner: 'Race started! Find 5 hidden gifts first!',
    });
    festiveAudio.playPowerUp();
  }, []);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && phaseRef.current === 'playing') {
        e.preventDefault();
      }
      keysRef.current[e.key.toLowerCase()] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main 60fps Room Loop
  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();

    const drawRoomScene = (ctx: CanvasRenderingContext2D, now: number) => {
      const st = gameStateRef.current;

      // Cozy Room Floorboards
      const floorGrad = ctx.createLinearGradient(0, 0, 0, ROOM_H);
      floorGrad.addColorStop(0, '#FFF1F2');
      floorGrad.addColorStop(1, '#FFE4E6');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, 0, ROOM_W, ROOM_H);

      // Floorboard plank lines
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.08)';
      ctx.lineWidth = 1;
      for (let y = 48; y < ROOM_H; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(ROOM_W, y);
        ctx.stroke();
      }

      // Top cozy Christmas wall & fairy lights
      ctx.fillStyle = '#881337';
      ctx.fillRect(0, 0, ROOM_W, 42);
      const bulbColors = ['#FDE047', '#F472B6', '#FFFFFF', '#FB7185'];
      for (let x = 28; x < ROOM_W; x += 48) {
        ctx.fillStyle = bulbColors[Math.floor(x / 48) % bulbColors.length];
        ctx.beginPath();
        ctx.arc(x, 34 + Math.sin(now * 0.004 + x) * 2, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fireplace at center wall
      ctx.fillStyle = '#9F1239';
      ctx.fillRect(ROOM_W / 2 - 52, 8, 104, 36);
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(ROOM_W / 2, 34, 14 + Math.sin(now * 0.01) * 2, Math.PI, 0);
      ctx.fill();

      // Center pink-gold rug under the Christmas Tree
      ctx.fillStyle = 'rgba(244, 114, 182, 0.16)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(420, 228, 165, 92, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Furniture Obstacles
      for (const ob of ROOM_OBSTACLES) {
        ctx.fillStyle = 'rgba(136, 19, 55, 0.14)';
        ctx.beginPath();
        ctx.roundRect(ob.x + 4, ob.y + 6, ob.w, ob.h, 12);
        ctx.fill();

        ctx.fillStyle = ob.color;
        ctx.beginPath();
        ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 12);
        ctx.fill();

        ctx.strokeStyle = ob.trim;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Decorative tree topper or label
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ob.label, ob.x + ob.w / 2, ob.y + ob.h / 2 + 4);
      }

      // Speed Shoes Power-up
      if (st.shoe) {
        const sy = st.shoe.y + Math.sin(now * 0.006) * 4;
        ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
        ctx.beginPath();
        ctx.arc(st.shoe.x, sy, 20, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(st.shoe.x, sy, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚡', st.shoe.x, sy + 4);
      }

      // Hidden Mystery Gift Box
      const spot = GIFT_SPAWN_SPOTS[st.giftSpotIndex];
      const pulse = 1 + Math.sin(now * 0.008) * 0.12;
      ctx.save();
      ctx.translate(spot.x, spot.y);
      ctx.scale(pulse, pulse);

      // Golden beacon ring
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.stroke();

      // Gift Box
      ctx.fillStyle = '#E11D48';
      ctx.beginPath();
      ctx.roundRect(-15, -14, 30, 28, 6);
      ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(-3, -14, 6, 28);
      ctx.fillRect(-15, -3, 30, 6);
      ctx.restore();

      // Draw Character Sprite Helper
      const drawRunner = (
        x: number,
        y: number,
        char: AnimeCharacter,
        tag: string,
        ringColor: string,
        boosted: boolean
      ) => {
        ctx.save();
        if (boosted) {
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(x, y, CHAR_R + 7, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = 'rgba(136, 19, 55, 0.18)';
        ctx.beginPath();
        ctx.ellipse(x, y + CHAR_R + 2, 16, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        const img = imgCacheRef.current[char.id];
        ctx.beginPath();
        ctx.arc(x, y, CHAR_R, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.save();
        ctx.clip();
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, x - CHAR_R, y - CHAR_R, CHAR_R * 2, CHAR_R * 2);
        }
        ctx.restore();

        ctx.strokeStyle = ringColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, CHAR_R, 0, Math.PI * 2);
        ctx.stroke();

        // Nameplate
        ctx.fillStyle = 'rgba(76, 5, 25, 0.85)';
        ctx.beginPath();
        ctx.roundRect(x - 36, y - CHAR_R - 22, 72, 16, 6);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(tag, x, y - CHAR_R - 11);
        ctx.restore();
      };

      const p1 = playerCharRef.current;
      const p2 = rivalCharRef.current;
      drawRunner(
        st.p1x,
        st.p1y,
        p1,
        `P1 · ${p1.name.split(' ')[0]}`,
        '#E11D48',
        now < st.p1BoostUntil
      );
      drawRunner(
        st.p2x,
        st.p2y,
        p2,
        `${modeRef.current === 'ai' ? 'AI' : 'P2'} · ${p2.name.split(' ')[0]}`,
        '#9333EA',
        now < st.p2BoostUntil
      );

      // Particles
      for (const pt of st.particles) {
        const alpha = clamp(pt.life / pt.maxLife, 0, 1);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const st = gameStateRef.current;

      if (phaseRef.current === 'playing') {
        const keys = keysRef.current;

        // P1 Input (WASD + Touch D-pad + Click target)
        let dx1 = (keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0) + touchDirRef.current.dx;
        let dy1 = (keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0) + touchDirRef.current.dy;
        if (modeRef.current === 'ai') {
          dx1 += (keys['arrowright'] ? 1 : 0) - (keys['arrowleft'] ? 1 : 0);
          dy1 += (keys['arrowdown'] ? 1 : 0) - (keys['arrowup'] ? 1 : 0);
        }

        if (dx1 !== 0 || dy1 !== 0) {
          clickTargetRef.current = null;
        } else if (clickTargetRef.current) {
          const tx = clickTargetRef.current.x - st.p1x;
          const ty = clickTargetRef.current.y - st.p1y;
          const d = Math.hypot(tx, ty);
          if (d < 8) {
            clickTargetRef.current = null;
          } else {
            dx1 = tx / d;
            dy1 = ty / d;
          }
        }

        const mag1 = Math.hypot(dx1, dy1);
        if (mag1 > 0) {
          const speed1 = now < st.p1BoostUntil ? 310 : 225;
          const res1 = resolveObstacleCollision(
            st.p1x + (dx1 / mag1) * speed1 * dt,
            st.p1y + (dy1 / mag1) * speed1 * dt,
            CHAR_R
          );
          st.p1x = res1.x;
          st.p1y = res1.y;
        }

        // P2 Input (Arrow Keys in 2P mode, Smart Rival Runner in AI mode)
        let dx2 = 0;
        let dy2 = 0;
        if (modeRef.current === '2p') {
          dx2 = (keys['arrowright'] ? 1 : 0) - (keys['arrowleft'] ? 1 : 0);
          dy2 = (keys['arrowdown'] ? 1 : 0) - (keys['arrowup'] ? 1 : 0);
        } else {
          const spot = GIFT_SPAWN_SPOTS[st.giftSpotIndex];
          const gx = spot.x - st.p2x;
          const gy = spot.y - st.p2y;
          const gd = Math.hypot(gx, gy) || 1;
          st.aiTimer += dt;
          // Mild obstacle-steering wiggle so AI navigates gracefully around center furniture
          const steer = Math.sin(st.aiTimer * 2.5) * 0.35;
          dx2 = gx / gd + Math.cos(steer) * 0.15;
          dy2 = gy / gd + Math.sin(steer) * 0.15;
        }

        const mag2 = Math.hypot(dx2, dy2);
        if (mag2 > 0) {
          const baseAiSpeed = 178;
          const speed2 =
            now < st.p2BoostUntil
              ? 285
              : modeRef.current === 'ai'
              ? baseAiSpeed
              : 225;
          const prevX = st.p2x;
          const prevY = st.p2y;
          const res2 = resolveObstacleCollision(
            st.p2x + (dx2 / mag2) * speed2 * dt,
            st.p2y + (dy2 / mag2) * speed2 * dt,
            CHAR_R
          );
          // If AI gets pinched on an obstacle edge, sidestep smoothly
          if (modeRef.current === 'ai' && Math.hypot(res2.x - prevX, res2.y - prevY) < 0.7) {
            const perp = resolveObstacleCollision(
              st.p2x + (-dy2 / mag2) * speed2 * dt,
              st.p2y + (dx2 / mag2) * speed2 * dt,
              CHAR_R
            );
            st.p2x = perp.x;
            st.p2y = perp.y;
          } else {
            st.p2x = res2.x;
            st.p2y = res2.y;
          }
        }

        // Speed Shoe Pickup & Respawn
        if (st.shoe) {
          if (Math.hypot(st.p1x - st.shoe.x, st.p1y - st.shoe.y) < 30) {
            st.p1BoostUntil = now + 4500;
            spawnBurst(st.shoe.x, st.shoe.y, '#F59E0B', 14);
            st.shoe = null;
            st.shoeCooldown = 7;
            festiveAudio.playPowerUp();
          } else if (Math.hypot(st.p2x - st.shoe.x, st.p2y - st.shoe.y) < 30) {
            st.p2BoostUntil = now + 4500;
            spawnBurst(st.shoe.x, st.shoe.y, '#A855F7', 14);
            st.shoe = null;
            st.shoeCooldown = 7;
            festiveAudio.playStar();
          }
        } else {
          st.shoeCooldown -= dt;
          if (st.shoeCooldown <= 0) {
            const spot = GIFT_SPAWN_SPOTS[Math.floor(Math.random() * GIFT_SPAWN_SPOTS.length)];
            st.shoe = { x: spot.x, y: spot.y };
            st.shoeCooldown = 8;
          }
        }

        // Check Who Finds the Hidden Mystery Gift First!
        const giftSpot = GIFT_SPAWN_SPOTS[st.giftSpotIndex];
        const p1Found = Math.hypot(st.p1x - giftSpot.x, st.p1y - giftSpot.y) < 34;
        const p2Found = Math.hypot(st.p2x - giftSpot.x, st.p2y - giftSpot.y) < 34;

        if (p1Found || p2Found) {
          if (p1Found) {
            st.p1Gifts += 1;
            spawnBurst(giftSpot.x, giftSpot.y, '#E11D48', 22);
            festiveAudio.playCoin();
          } else {
            st.p2Gifts += 1;
            spawnBurst(giftSpot.x, giftSpot.y, '#9333EA', 22);
            festiveAudio.playStar();
          }

          if (st.p1Gifts >= TARGET_GIFTS || st.p2Gifts >= TARGET_GIFTS) {
            const winner: 'p1' | 'p2' = st.p1Gifts >= TARGET_GIFTS ? 'p1' : 'p2';
            phaseRef.current = 'finished';
            setPhase('finished');
            const rewardCoins = winner === 'p1' ? 15 : 5;
            setHud({
              p1Gifts: st.p1Gifts,
              p2Gifts: st.p2Gifts,
              clue: 'Match Complete!',
              p1Boost: false,
              winner,
              banner:
                winner === 'p1'
                  ? `${playerCharRef.current.name.split(' ')[0]} found ${TARGET_GIFTS} gifts first and WON!`
                  : `${rivalCharRef.current.name.split(' ')[0]} reached ${TARGET_GIFTS} gifts first!`,
            });
            festiveAudio.playGiftOpen();
            onRoomWinRef.current({
              winner,
              coins: rewardCoins,
              p1Gifts: st.p1Gifts,
              p2Gifts: st.p2Gifts,
            });
          } else {
            const nextSpot = pickNextGiftSpot(st.giftSpotIndex);
            st.giftSpotIndex = nextSpot;
            setHud({
              p1Gifts: st.p1Gifts,
              p2Gifts: st.p2Gifts,
              clue: GIFT_SPAWN_SPOTS[nextSpot].clue,
              p1Boost: now < st.p1BoostUntil,
              winner: null,
              banner: p1Found
                ? `P1 found gift #${st.p1Gifts}! Next gift hidden!`
                : `${modeRef.current === 'ai' ? 'AI' : 'P2'} found gift #${st.p2Gifts}! Hurry!`,
            });
          }
        }
      }

      // Update Particles
      st.particles = st.particles
        .map((pt) => ({
          ...pt,
          x: pt.x + pt.vx * dt,
          y: pt.y + pt.vy * dt,
          life: pt.life - dt,
        }))
        .filter((pt) => pt.life > 0);

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawRoomScene(ctx, now);
        }
      }

      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = ROOM_W / rect.width;
    const scaleY = ROOM_H / rect.height;
    clickTargetRef.current = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const holdDir = (dx: number, dy: number) => {
    touchDirRef.current = { dx, dy };
  };
  const releaseDir = () => {
    touchDirRef.current = { dx: 0, dy: 0 };
  };

  return (
    <div className="space-y-5">
      {/* Top Rule & Score HUD */}
      <div className="rounded-2xl border border-rose-200 bg-white/95 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-xl font-bold text-rose-950">
              Room Gift Hunt Challenge — First to {TARGET_GIFTS} Wins!
            </h3>
            <span className="text-xs font-semibold text-amber-700 font-mono-num">
              · {roomWins} Room Wins
            </span>
          </div>
          <p className="text-xs text-rose-900/75">
            Run around the Christmas living room furniture to grab each hidden mystery gift
            first. Win vs Rival AI (+15 Coins) or play 2-Player on one keyboard!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('ai')}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              mode === 'ai'
                ? 'bg-rose-600 border-rose-600 text-white'
                : 'bg-white border-rose-200 text-rose-900 hover:border-rose-300'
            }`}
          >
            VS Partner AI
          </button>
          <button
            type="button"
            onClick={() => setMode('2p')}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              mode === '2p'
                ? 'bg-rose-600 border-rose-600 text-white'
                : 'bg-white border-rose-200 text-rose-900 hover:border-rose-300'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>2-Player Room Race</span>
          </button>
        </div>
      </div>

      {/* Live Race Scoreboard */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-rose-200 bg-white/95 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={playerCharacter.image}
              alt={playerCharacter.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border-2 border-rose-500 bg-white shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-rose-700">Player 1</div>
              <div className="text-xs font-bold text-rose-950 truncate">
                {playerCharacter.name}
              </div>
            </div>
          </div>
          <div className="font-mono-num text-xl font-bold text-rose-600">
            {hud.p1Gifts}/{TARGET_GIFTS}
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 flex flex-col justify-center text-center">
          <div className="text-[11px] font-semibold text-amber-800 inline-flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Gift Spot Clue</span>
          </div>
          <div className="text-xs font-bold text-rose-950 mt-0.5 truncate">{hud.clue}</div>
        </div>

        <div className="rounded-xl border border-purple-200 bg-white/95 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={rivalCharacter.image}
              alt={rivalCharacter.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border-2 border-purple-500 bg-white shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-purple-700">
                {mode === 'ai' ? 'Rival AI' : 'Player 2 (Arrows)'}
              </div>
              <div className="text-xs font-bold text-rose-950 truncate">
                {rivalCharacter.name}
              </div>
            </div>
          </div>
          <div className="font-mono-num text-xl font-bold text-purple-700">
            {hud.p2Gifts}/{TARGET_GIFTS}
          </div>
        </div>
      </div>

      {/* Room Canvas Arena */}
      <div className="relative rounded-2xl border border-rose-200 bg-white overflow-hidden shadow-sm">
        <canvas
          ref={canvasRef}
          width={ROOM_W}
          height={ROOM_H}
          onPointerDown={handleCanvasPointer}
          className="w-full h-auto block cursor-pointer touch-none"
        />

        {phase !== 'playing' && (
          <div className="absolute inset-0 bg-rose-950/65 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="max-w-md w-full rounded-2xl bg-white p-6 text-center space-y-4 shadow-xl">
              {phase === 'finished' ? (
                <>
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <h4 className="font-display text-2xl font-bold text-rose-950">
                    {hud.winner === 'p1' ? 'You Won the Room Race!' : 'Close Race!'}
                  </h4>
                  <p className="text-sm text-rose-900/80">{hud.banner}</p>
                  <p className="text-xs font-semibold text-amber-700 font-mono-num">
                    {hud.winner === 'p1'
                      ? '+15 Bonus Coins Earned!'
                      : '+5 Effort Coins Earned!'}
                  </p>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                    <Gift className="w-6 h-6" />
                  </div>
                  <h4 className="font-display text-2xl font-bold text-rose-950">
                    Find the Hidden Gift First!
                  </h4>
                  <p className="text-sm text-rose-900/80">
                    Weave around the Christmas tree, sofa, and tables. Grab the glowing mystery
                    gift before your rival does—first to <strong>{TARGET_GIFTS} gifts</strong>{' '}
                    wins!
                  </p>
                </>
              )}

              <button
                type="button"
                onClick={startRace}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {phase === 'finished' ? (
                  <>
                    <RotateCcw className="w-4 h-4" />
                    <span>Race Again</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Start Room Gift Challenge</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Touch D-Pad + Controls Legend + Quick Character Switch */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5 rounded-2xl border border-rose-200 bg-white/95 p-4 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-rose-950">Controls &amp; How to Win</div>
            <p className="text-xs text-rose-900/75 leading-relaxed">
              P1: <strong>WASD</strong>, <strong>Tap room floor</strong>, or use the D-pad.
              {mode === '2p'
                ? ' P2 uses Arrow Keys.'
                : ' Pick up lightning bolts for speed boosts!'}
            </p>
          </div>

          {/* Touch D-Pad */}
          <div className="grid grid-cols-3 gap-1 shrink-0" aria-label="Touch movement pad">
            <div />
            <button
              type="button"
              onPointerDown={() => holdDir(0, -1)}
              onPointerUp={releaseDir}
              onPointerLeave={releaseDir}
              className="w-11 h-11 rounded-lg bg-rose-100 active:bg-rose-300 text-rose-900 flex items-center justify-center cursor-pointer"
              aria-label="Move up"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => holdDir(-1, 0)}
              onPointerUp={releaseDir}
              onPointerLeave={releaseDir}
              className="w-11 h-11 rounded-lg bg-rose-100 active:bg-rose-300 text-rose-900 flex items-center justify-center cursor-pointer"
              aria-label="Move left"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onPointerDown={() => holdDir(0, 1)}
              onPointerUp={releaseDir}
              onPointerLeave={releaseDir}
              className="w-11 h-11 rounded-lg bg-rose-100 active:bg-rose-300 text-rose-900 flex items-center justify-center cursor-pointer"
              aria-label="Move down"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onPointerDown={() => holdDir(1, 0)}
              onPointerUp={releaseDir}
              onPointerLeave={releaseDir}
              className="w-11 h-11 rounded-lg bg-rose-100 active:bg-rose-300 text-rose-900 flex items-center justify-center cursor-pointer"
              aria-label="Move right"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Swap Racers */}
        <div className="lg:col-span-7 rounded-2xl border border-rose-200 bg-white/95 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-rose-950">
            <span>Choose Player 1 &amp; Rival Characters (All 15 Unlocked)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-rose-700">Player 1 Racer</span>
              <select
                value={playerCharacter.id}
                onChange={(e) => onSelectPlayerCharacter(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-rose-200 bg-rose-50/40 text-xs font-semibold text-rose-950"
              >
                {ANIME_CHARACTERS.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-purple-700">
                {mode === 'ai' ? 'Rival AI Racer' : 'Player 2 Racer'}
              </span>
              <select
                value={rivalCharacter.id}
                onChange={(e) => onSelectRivalCharacter(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-purple-200 bg-purple-50/40 text-xs font-semibold text-rose-950"
              >
                {ANIME_CHARACTERS.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
