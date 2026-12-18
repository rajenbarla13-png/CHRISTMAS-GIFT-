import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, Magnet, Play, RotateCcw, Shield, Sparkles, Wind } from 'lucide-react';
import { AnimeCharacter, CostumeAura } from '../types/christmas';
import { festiveAudio } from '../utils/audio';

interface EndlessJumpGameProps {
  character: AnimeCharacter;
  costume: CostumeAura;
  bestDistance: number;
  onRoundComplete: (result: { coins: number; stars: number; distance: number }) => void;
}

type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';
type PowerUpKind = 'magnet' | 'double' | 'shield' | 'wings';

interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'rooftop' | 'gift';
}

interface Collectible {
  x: number;
  y: number;
  r: number;
  kind: 'coin' | 'star' | 'powerup';
  powerUp?: PowerUpKind;
  collected: boolean;
  bobOffset: number;
}

interface Hazard {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'icicle' | 'spring';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const LOGICAL_W = 800;
const LOGICAL_H = 420;

const POWERUP_META: Record<
  PowerUpKind,
  { label: string; color: string; bg: string; short: string }
> = {
  magnet: { label: 'Star Magnet', color: '#EC4899', bg: 'bg-pink-600', short: 'MAG' },
  double: { label: '2x Coin Fever', color: '#F59E0B', bg: 'bg-amber-500', short: '2X' },
  shield: { label: 'Frost Shield', color: '#38BDF8', bg: 'bg-sky-500', short: 'SHD' },
  wings: { label: 'Sky Wings', color: '#A855F7', bg: 'bg-purple-600', short: 'FLY' },
};

export const EndlessJumpGame: React.FC<EndlessJumpGameProps> = ({
  character,
  costume,
  bestDistance,
  onRoundComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spriteImgRef = useRef<HTMLImageElement | null>(null);
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [hud, setHud] = useState({
    coins: 0,
    stars: 0,
    distance: 0,
    magnet: 0,
    double: 0,
    wings: 0,
    shield: false,
  });
  const [lastSummary, setLastSummary] = useState<{
    coins: number;
    stars: number;
    distance: number;
    reason: string;
  } | null>(null);

  // Mutable live game state for 60fps loop
  const gameRef = useRef<{
    phase: GamePhase;
    player: {
      x: number;
      y: number;
      vy: number;
      radius: number;
      jumpsUsed: number;
      grounded: boolean;
      squash: number;
    };
    speed: number;
    distancePx: number;
    coins: number;
    stars: number;
    platforms: Platform[];
    collectibles: Collectible[];
    hazards: Hazard[];
    particles: Particle[];
    bgStars: Array<{ x: number; y: number; r: number; alpha: number }>;
    powers: {
      magnet: number;
      double: number;
      wings: number;
      shield: boolean;
    };
    invulnTimer: number;
    trailTimer: number;
  }>({
    phase: 'TITLE_MENU',
    player: { x: 140, y: 240, vy: 0, radius: 24, jumpsUsed: 0, grounded: false, squash: 1 },
    speed: 270,
    distancePx: 0,
    coins: 0,
    stars: 0,
    platforms: [],
    collectibles: [],
    hazards: [],
    particles: [],
    bgStars: Array.from({ length: 40 }, () => ({
      x: Math.random() * LOGICAL_W,
      y: Math.random() * (LOGICAL_H - 120),
      r: 1 + Math.random() * 1.8,
      alpha: 0.35 + Math.random() * 0.65,
    })),
    powers: { magnet: 0, double: 0, wings: 0, shield: false },
    invulnTimer: 0,
    trailTimer: 0,
  });

  // Load selected anime character image for canvas rendering
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = character.image;
    img.onload = () => {
      spriteImgRef.current = img;
    };
  }, [character.image]);

  const spawnParticles = useCallback((x: number, y: number, color: string, count: number) => {
    const g = gameRef.current;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 150;
      g.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 35,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        color,
        size: 3 + Math.random() * 3.5,
      });
    }
  }, []);

  const populateChunk = useCallback((startX: number, prevY: number) => {
    const g = gameRef.current;
    const gap = 85 + Math.random() * 75;
    const x = startX + gap;
    const width = 160 + Math.random() * 170;
    const deltaY = (Math.random() - 0.5) * 95;
    const y = Math.max(190, Math.min(345, prevY + deltaY));
    const kind = Math.random() < 0.35 ? 'gift' : 'rooftop';

    g.platforms.push({ x, y, w: width, h: LOGICAL_H - y, kind });

    // Coins arc above gap & along platform
    const arcCount = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < arcCount; i++) {
      const cx = x - gap * 0.45 + i * 36;
      const cy = y - 55 - Math.sin((i / Math.max(1, arcCount - 1)) * Math.PI) * 52;
      g.collectibles.push({
        x: cx,
        y: cy,
        r: 12,
        kind: i === Math.floor(arcCount / 2) && Math.random() < 0.48 ? 'star' : 'coin',
        collected: false,
        bobOffset: Math.random() * Math.PI * 2,
      });
    }

    // Occasional hazard or candy-cane spring
    if (width > 210 && Math.random() < 0.52) {
      const hx = x + width * (0.45 + Math.random() * 0.3);
      if (Math.random() < 0.28) {
        g.hazards.push({ x: hx, y: y - 16, w: 30, h: 16, kind: 'spring' });
      } else {
        g.hazards.push({ x: hx, y: y - 22, w: 26, h: 22, kind: 'icicle' });
      }
    }

    // Occasional upper bonus gift platform + Power-Up
    if (Math.random() < 0.42) {
      const upperX = x + 30;
      const upperY = Math.max(110, y - 115);
      const upperW = 110;
      g.platforms.push({ x: upperX, y: upperY, w: upperW, h: 22, kind: 'gift' });

      const powerList: PowerUpKind[] = ['magnet', 'double', 'shield', 'wings'];
      const chosenPower = powerList[Math.floor(Math.random() * powerList.length)];
      if (Math.random() < 0.55) {
        g.collectibles.push({
          x: upperX + upperW / 2,
          y: upperY - 28,
          r: 15,
          kind: 'powerup',
          powerUp: chosenPower,
          collected: false,
          bobOffset: Math.random() * Math.PI * 2,
        });
      } else {
        g.collectibles.push({
          x: upperX + upperW / 2,
          y: upperY - 26,
          r: 13,
          kind: 'star',
          collected: false,
          bobOffset: Math.random() * Math.PI * 2,
        });
      }
    }

    return { endX: x + width, y };
  }, []);

  const startRound = useCallback(() => {
    const g = gameRef.current;
    g.phase = 'PLAYING';
    g.player = {
      x: 135,
      y: 250,
      vy: 0,
      radius: 24,
      jumpsUsed: 0,
      grounded: true,
      squash: 1,
    };
    g.speed = 275;
    g.distancePx = 0;
    g.coins = 0;
    g.stars = 0;
    g.platforms = [{ x: 0, y: 310, w: 390, h: 110, kind: 'rooftop' }];
    g.collectibles = [
      { x: 250, y: 265, r: 12, kind: 'coin', collected: false, bobOffset: 0 },
      { x: 300, y: 265, r: 12, kind: 'star', collected: false, bobOffset: 1 },
      { x: 350, y: 265, r: 12, kind: 'coin', collected: false, bobOffset: 2 },
    ];
    g.hazards = [];
    g.particles = [];
    g.powers = { magnet: 0, double: 0, wings: 0, shield: false };
    g.invulnTimer = 0;
    g.trailTimer = 0;

    let cursor = { endX: 390, y: 310 };
    while (cursor.endX < LOGICAL_W + 420) {
      cursor = populateChunk(cursor.endX, cursor.y);
    }

    setLastSummary(null);
    setHud({
      coins: 0,
      stars: 0,
      distance: 0,
      magnet: 0,
      double: 0,
      wings: 0,
      shield: false,
    });
    setPhase('PLAYING');
    festiveAudio.playJump();
  }, [populateChunk]);

  const finishRound = useCallback(
    (reason: string) => {
      const g = gameRef.current;
      if (g.phase !== 'PLAYING') return;
      g.phase = 'GAME_OVER';
      const distMeters = Math.max(1, Math.floor(g.distancePx / 18));
      const result = {
        coins: g.coins,
        stars: g.stars,
        distance: distMeters,
      };
      setLastSummary({ ...result, reason });
      setPhase('GAME_OVER');
      festiveAudio.playHit();
      onRoundComplete(result);
    },
    [onRoundComplete]
  );

  const performJump = useCallback(() => {
    const g = gameRef.current;
    if (g.phase !== 'PLAYING') return;
    const maxJumps = g.powers.wings > 0 ? 3 : 2;
    if (g.player.jumpsUsed < maxJumps) {
      const baseImpulse = -540 * character.jumpBoost;
      g.player.vy = g.player.jumpsUsed === 0 ? baseImpulse : baseImpulse * 0.9;
      g.player.jumpsUsed += 1;
      g.player.grounded = false;
      g.player.squash = 1.24;
      spawnParticles(g.player.x, g.player.y + g.player.radius, costume.trailColor, 7);
      festiveAudio.playJump();
    }
  }, [character.jumpBoost, costume.trailColor, spawnParticles]);

  // Keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (gameRef.current.phase === 'PLAYING') {
          e.preventDefault();
          performJump();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [performJump]);

  // 60FPS Game Loop + Canvas Rendering
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudTick = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.035, (now - lastTime) / 1000);
      lastTime = now;
      const g = gameRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');

      if (g.phase === 'PLAYING') {
        // Accelerate gently over distance
        g.speed = Math.min(470, 275 + g.distancePx * 0.0065);
        const dx = g.speed * dt;
        g.distancePx += dx;

        if (g.invulnTimer > 0) g.invulnTimer = Math.max(0, g.invulnTimer - dt);
        if (g.powers.magnet > 0) g.powers.magnet = Math.max(0, g.powers.magnet - dt);
        if (g.powers.double > 0) g.powers.double = Math.max(0, g.powers.double - dt);
        if (g.powers.wings > 0) g.powers.wings = Math.max(0, g.powers.wings - dt);

        // Gravity (lighter with Sky Wings)
        const gravity = g.powers.wings > 0 ? 1040 : 1380;
        const prevBottom = g.player.y + g.player.radius;
        g.player.vy += gravity * dt;
        g.player.y += g.player.vy * dt;
        g.player.squash += (1 - g.player.squash) * Math.min(1, dt * 12);
        g.player.grounded = false;

        // Scroll platforms & check landing
        for (const p of g.platforms) {
          p.x -= dx;
          const withinX =
            g.player.x + g.player.radius * 0.6 > p.x &&
            g.player.x - g.player.radius * 0.6 < p.x + p.w;
          if (
            withinX &&
            g.player.vy >= 0 &&
            prevBottom <= p.y + 12 &&
            g.player.y + g.player.radius >= p.y
          ) {
            g.player.y = p.y - g.player.radius;
            g.player.vy = 0;
            g.player.grounded = true;
            g.player.jumpsUsed = 0;
          }
        }
        g.platforms = g.platforms.filter((p) => p.x + p.w > -80);

        // Ensure upcoming platforms
        let furthestEnd = 0;
        let lastY = 300;
        for (const p of g.platforms) {
          if (p.x + p.w > furthestEnd) {
            furthestEnd = p.x + p.w;
            lastY = p.y;
          }
        }
        while (furthestEnd < LOGICAL_W + 380) {
          const next = populateChunk(furthestEnd, lastY);
          furthestEnd = next.endX;
          lastY = next.y;
        }

        // Scroll & check hazards
        for (const h of g.hazards) {
          h.x -= dx;
          const hitX =
            g.player.x + g.player.radius * 0.72 > h.x &&
            g.player.x - g.player.radius * 0.72 < h.x + h.w;
          const hitY =
            g.player.y + g.player.radius * 0.85 > h.y &&
            g.player.y - g.player.radius * 0.7 < h.y + h.h;

          if (hitX && hitY) {
            if (h.kind === 'spring') {
              g.player.vy = -730;
              g.player.jumpsUsed = 0;
              g.player.grounded = false;
              g.player.squash = 1.32;
              spawnParticles(h.x + h.w / 2, h.y, '#FBBF24', 10);
              festiveAudio.playPowerUp();
            } else if (g.invulnTimer <= 0) {
              if (g.powers.shield) {
                g.powers.shield = false;
                g.invulnTimer = 1.2;
                g.player.vy = -420;
                spawnParticles(g.player.x, g.player.y, '#38BDF8', 14);
                festiveAudio.playPowerUp();
              } else {
                spawnParticles(g.player.x, g.player.y, '#F43F5E', 18);
                finishRound('Hit an icy roof trap!');
              }
            }
          }
        }
        g.hazards = g.hazards.filter((h) => h.x + h.w > -60);

        // Collectibles + Magnet pull
        for (const c of g.collectibles) {
          c.x -= dx;
          if (c.collected) continue;

          if (g.powers.magnet > 0 && c.kind !== 'powerup') {
            const distX = g.player.x - c.x;
            const distY = g.player.y - c.y;
            const dist = Math.hypot(distX, distY);
            if (dist < 220 && dist > 1) {
              c.x += (distX / dist) * 440 * dt;
              c.y += (distY / dist) * 440 * dt;
            }
          }

          const bobY = c.y + Math.sin(now * 0.005 + c.bobOffset) * 5;
          const distToPlayer = Math.hypot(g.player.x - c.x, g.player.y - bobY);
          if (distToPlayer < g.player.radius + c.r + 4) {
            c.collected = true;
            const multiplier = g.powers.double > 0 ? 2 : 1;

            if (c.kind === 'coin') {
              g.coins += 1 * multiplier;
              spawnParticles(c.x, bobY, '#FBBF24', 6);
              festiveAudio.playCoin();
            } else if (c.kind === 'star') {
              g.stars += 1;
              g.coins += 2 * multiplier;
              spawnParticles(c.x, bobY, '#FB7185', 10);
              festiveAudio.playStar();
            } else if (c.kind === 'powerup' && c.powerUp) {
              if (c.powerUp === 'shield') {
                g.powers.shield = true;
              } else {
                g.powers[c.powerUp] = 8;
              }
              spawnParticles(c.x, bobY, POWERUP_META[c.powerUp].color, 14);
              festiveAudio.playPowerUp();
            }
          }
        }
        g.collectibles = g.collectibles.filter((c) => !c.collected && c.x > -60);

        // Costume Aura Trail
        g.trailTimer += dt;
        if (g.trailTimer > 0.06) {
          g.trailTimer = 0;
          g.particles.push({
            x: g.player.x - 16,
            y: g.player.y + (Math.random() - 0.5) * 18,
            vx: -70 - Math.random() * 40,
            vy: (Math.random() - 0.5) * 28,
            life: 0.35,
            maxLife: 0.35,
            color: costume.trailColor,
            size: 2.5 + Math.random() * 2.5,
          });
        }

        // Fall check
        if (g.player.y - g.player.radius > LOGICAL_H + 20) {
          if (g.powers.shield) {
            g.powers.shield = false;
            g.invulnTimer = 1.2;
            g.player.y = 220;
            g.player.vy = -620;
            g.player.jumpsUsed = 0;
            spawnParticles(g.player.x, 360, '#38BDF8', 16);
            festiveAudio.playPowerUp();
          } else {
            finishRound('Fell between snowy rooftops!');
          }
        }

        hudTick += dt;
        if (hudTick > 0.08) {
          hudTick = 0;
          setHud({
            coins: g.coins,
            stars: g.stars,
            distance: Math.floor(g.distancePx / 18),
            magnet: Math.ceil(g.powers.magnet),
            double: Math.ceil(g.powers.double),
            wings: Math.ceil(g.powers.wings),
            shield: g.powers.shield,
          });
        }
      }

      // Update particles in any active state
      for (const pt of g.particles) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
      }
      g.particles = g.particles.filter((pt) => pt.life > 0);

      // Render Canvas
      if (ctx) {
        // Sky gradient (magical pink-plum winter night)
        const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
        sky.addColorStop(0, '#3B0D24');
        sky.addColorStop(0.55, '#6D183F');
        sky.addColorStop(1, '#BE185D');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

        // Soft moon
        ctx.fillStyle = 'rgba(254, 240, 199, 0.2)';
        ctx.beginPath();
        ctx.arc(680, 82, 54, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath();
        ctx.arc(680, 82, 34, 0, Math.PI * 2);
        ctx.fill();

        // Twinkling sky stars
        for (const s of g.bgStars) {
          ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Distant snowy hills parallax
        const offset = (g.distancePx * 0.15) % 400;
        ctx.fillStyle = 'rgba(255, 228, 238, 0.16)';
        ctx.beginPath();
        ctx.moveTo(0, LOGICAL_H);
        for (let hx = -400; hx <= LOGICAL_W + 400; hx += 200) {
          ctx.quadraticCurveTo(hx - offset + 100, 270, hx - offset + 200, 340);
        }
        ctx.lineTo(LOGICAL_W, LOGICAL_H);
        ctx.closePath();
        ctx.fill();

        // Platforms (Snowy Rooftops & Gift Bridges)
        for (const p of g.platforms) {
          if (p.kind === 'gift') {
            ctx.fillStyle = '#F43F5E';
            ctx.fillRect(p.x, p.y, p.w, Math.min(p.h, 26));
            ctx.fillStyle = '#FBBF24';
            ctx.fillRect(p.x + p.w * 0.45, p.y, 12, Math.min(p.h, 26));
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(p.x, p.y, p.w, 6);
          } else {
            ctx.fillStyle = '#500724';
            ctx.fillRect(p.x, p.y, p.w, p.h);
            // Warm glowing windows
            ctx.fillStyle = '#FDE68A';
            for (let wx = p.x + 18; wx < p.x + p.w - 28; wx += 44) {
              ctx.fillRect(wx, p.y + 24, 18, 22);
            }
            // Thick snow cap
            ctx.fillStyle = '#FFF9FB';
            ctx.beginPath();
            ctx.roundRect(p.x - 3, p.y - 3, p.w + 6, 13, 6);
            ctx.fill();
          }
        }

        // Hazards & Candy-Cane Springs
        for (const h of g.hazards) {
          if (h.kind === 'spring') {
            ctx.fillStyle = '#FBBF24';
            ctx.fillRect(h.x, h.y + 8, h.w, 8);
            ctx.fillStyle = '#E11D48';
            ctx.beginPath();
            ctx.roundRect(h.x - 2, h.y, h.w + 4, 9, 4);
            ctx.fill();
          } else {
            ctx.fillStyle = '#BAE6FD';
            ctx.beginPath();
            ctx.moveTo(h.x, h.y + h.h);
            ctx.lineTo(h.x + h.w / 2, h.y);
            ctx.lineTo(h.x + h.w, h.y + h.h);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }

        // Collectibles
        for (const c of g.collectibles) {
          if (c.collected) continue;
          const cy = c.y + Math.sin(now * 0.005 + c.bobOffset) * 5;
          if (c.kind === 'coin') {
            ctx.fillStyle = '#FBBF24';
            ctx.beginPath();
            ctx.arc(c.x, cy, c.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FEF3C7';
            ctx.lineWidth = 2;
            ctx.stroke();
          } else if (c.kind === 'star') {
            ctx.fillStyle = '#FDA4AF';
            ctx.strokeStyle = '#FDE047';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
              const outerAngle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
              const innerAngle = outerAngle + Math.PI / 5;
              const ox = c.x + Math.cos(outerAngle) * (c.r + 2);
              const oy = cy + Math.sin(outerAngle) * (c.r + 2);
              const ix = c.x + Math.cos(innerAngle) * (c.r * 0.45);
              const iy = cy + Math.sin(innerAngle) * (c.r * 0.45);
              if (i === 0) ctx.moveTo(ox, oy);
              else ctx.lineTo(ox, oy);
              ctx.lineTo(ix, iy);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (c.kind === 'powerup' && c.powerUp) {
            const meta = POWERUP_META[c.powerUp];
            ctx.fillStyle = meta.color;
            ctx.beginPath();
            ctx.arc(c.x, cy, c.r + 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2.5;
            ctx.stroke();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(meta.short, c.x, cy);
          }
        }

        // Particles
        for (const pt of g.particles) {
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Player Character Sprite
        const p = g.player;
        const bob = p.grounded ? Math.sin(now * 0.015) * 2.5 : 0;
        const drawY = p.y + bob;

        if (g.invulnTimer <= 0 || Math.floor(now / 80) % 2 === 0) {
          ctx.save();
          ctx.translate(p.x, drawY);
          ctx.scale(2 - p.squash, p.squash);

          // Costume Aura Ring
          ctx.fillStyle = costume.glowColor;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius + 5, 0, Math.PI * 2);
          ctx.fill();

          // Shield Bubble
          if (g.powers.shield) {
            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, p.radius + 11, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Circular clipped Anime Character reference portrait
          ctx.beginPath();
          ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();

          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(-p.radius, -p.radius, p.radius * 2, p.radius * 2);

          if (spriteImgRef.current) {
            ctx.drawImage(
              spriteImgRef.current,
              -p.radius,
              -p.radius,
              p.radius * 2,
              p.radius * 2
            );
          } else {
            ctx.fillStyle = character.accentHex;
            ctx.fillRect(-p.radius, -p.radius, p.radius * 2, p.radius * 2);
          }

          ctx.restore();

          // Outer crisp border ring
          ctx.strokeStyle = character.ringHex;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(p.x, drawY, p.radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [character, costume, finishRound, populateChunk, spawnParticles]);

  return (
    <div className="space-y-4">
      {/* Compact Unboxed HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-white/95 px-4 py-3">
        <div className="flex items-center gap-4 text-sm">
          <div>
            <span className="text-rose-700/75 text-xs mr-1.5">Run Coins</span>
            <span className="font-mono-num font-bold text-rose-950">{hud.coins}</span>
          </div>
          <span aria-hidden="true" className="text-rose-200">|</span>
          <div>
            <span className="text-rose-700/75 text-xs mr-1.5">Stars</span>
            <span className="font-mono-num font-bold text-amber-600">{hud.stars}</span>
          </div>
          <span aria-hidden="true" className="text-rose-200">|</span>
          <div>
            <span className="text-rose-700/75 text-xs mr-1.5">Distance</span>
            <span className="font-mono-num font-bold text-rose-700">{hud.distance}m</span>
          </div>
        </div>

        {/* Active Power-ups indicator */}
        <div className="flex items-center gap-3 text-xs font-medium">
          {hud.shield && (
            <span className="inline-flex items-center gap-1 text-sky-700 font-semibold">
              <Shield className="w-3.5 h-3.5" /> Shield
            </span>
          )}
          {hud.magnet > 0 && (
            <span className="inline-flex items-center gap-1 text-pink-700 font-semibold font-mono-num">
              <Magnet className="w-3.5 h-3.5" /> {hud.magnet}s
            </span>
          )}
          {hud.double > 0 && (
            <span className="inline-flex items-center gap-1 text-amber-700 font-semibold font-mono-num">
              <Flame className="w-3.5 h-3.5" /> 2x {hud.double}s
            </span>
          )}
          {hud.wings > 0 && (
            <span className="inline-flex items-center gap-1 text-purple-700 font-semibold font-mono-num">
              <Wind className="w-3.5 h-3.5" /> {hud.wings}s
            </span>
          )}
          {!hud.shield && hud.magnet === 0 && hud.double === 0 && hud.wings === 0 && (
            <span className="text-rose-700/70">Best: {bestDistance}m</span>
          )}
        </div>
      </div>

      {/* Canvas Stage */}
      <div className="relative rounded-2xl overflow-hidden border border-rose-300 shadow-sm bg-rose-950 select-none">
        <canvas
          ref={canvasRef}
          width={LOGICAL_W}
          height={LOGICAL_H}
          onPointerDown={(e) => {
            e.preventDefault();
            if (phase === 'PLAYING') {
              performJump();
            }
          }}
          className="w-full aspect-[800/420] block touch-none cursor-pointer"
        />

        {/* Title Overlay */}
        {phase === 'TITLE_MENU' && (
          <div className="absolute inset-0 bg-rose-950/75 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center text-white">
            <img
              src={character.image}
              alt={character.name}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-full object-cover bg-white border-2 border-amber-300 mb-3"
            />
            <h3 className="font-display text-2xl sm:text-3xl font-bold">
              Anime Rooftop Endless Jump
            </h3>
            <p className="text-xs sm:text-sm text-rose-100 max-w-md mt-2 leading-relaxed">
              Tap anywhere (or press Space) to jump &amp; double-jump with {character.name}.
              Collect coins &amp; stars, bounce off candy springs, and grab Magnet, 2x Fever,
              Frost Shield, or Sky Wings power-ups!
            </p>
            <button
              type="button"
              onClick={startRound}
              className="mt-5 min-h-[48px] px-7 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-rose-950 font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors shadow-md"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Endless Run</span>
            </button>
          </div>
        )}

        {/* Game Over Overlay */}
        {phase === 'GAME_OVER' && lastSummary && (
          <div className="absolute inset-0 bg-rose-950/82 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center text-white">
            <div className="text-xs font-semibold text-amber-300">{lastSummary.reason}</div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Run Complete!
            </h3>
            <div className="mt-4 grid grid-cols-3 gap-5 border-y border-white/20 py-3 px-6">
              <div>
                <div className="text-xs text-rose-200">Coins Earned</div>
                <div className="font-mono-num text-xl font-bold text-amber-300">
                  +{lastSummary.coins}
                </div>
              </div>
              <div>
                <div className="text-xs text-rose-200">Stars</div>
                <div className="font-mono-num text-xl font-bold text-pink-200">
                  +{lastSummary.stars}
                </div>
              </div>
              <div>
                <div className="text-xs text-rose-200">Distance</div>
                <div className="font-mono-num text-xl font-bold text-white">
                  {lastSummary.distance}m
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={startRound}
              className="mt-5 min-h-[48px] px-7 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors shadow-md"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
          </div>
        )}
      </div>

      {/* Mobile Jump Button + Power-Up Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onPointerDown={() => {
            if (phase === 'PLAYING') performJump();
            else startRound();
          }}
          className="sm:hidden w-full min-h-[52px] rounded-xl bg-rose-600 active:scale-[0.98] text-white font-bold text-base inline-flex items-center justify-center gap-2 transition-transform"
        >
          <Sparkles className="w-5 h-5" />
          <span>{phase === 'PLAYING' ? 'TAP TO JUMP' : 'START RUN'}</span>
        </button>

        <div className="text-xs text-rose-800/80 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>Controls: Tap Screen / Space / Up Arrow (Double Jump!)</span>
          <span aria-hidden="true">·</span>
          <span>Power-Ups: Magnet · 2x Coins · Frost Shield · Sky Wings</span>
        </div>
      </div>
    </div>
  );
};
