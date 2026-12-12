import React, {useEffect, useRef} from 'react';
import {GRID_SIZE, POWERUP_META, SKIN_THEMES} from '../constants/gameConfig';
import {
  ActiveEffect,
  Direction,
  FoodItem,
  GameMode,
  GameState,
  Particle,
  Point,
  PowerUpItem,
  SnakeSkinId,
} from '../types/snake';

interface SnakeCanvasProps {
  gameState: GameState;
  mode: GameMode;
  skinId: SnakeSkinId;
  snakeRef: React.MutableRefObject<Point[]>;
  prevSnakeRef: React.MutableRefObject<Point[]>;
  directionRef: React.MutableRefObject<Direction>;
  foodsRef: React.MutableRefObject<FoodItem[]>;
  obstaclesRef: React.MutableRefObject<Point[]>;
  powerUpRef: React.MutableRefObject<PowerUpItem | null>;
  activeEffectsRef: React.MutableRefObject<ActiveEffect[]>;
  particlesRef: React.MutableRefObject<Particle[]>;
  lastTickAtRef: React.MutableRefObject<number>;
  currentTickMsRef: React.MutableRefObject<number>;
  onSwipeDirection: (dir: Direction) => void;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerpColor(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const bl = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

export const SnakeCanvas: React.FC<SnakeCanvasProps> = ({
  gameState,
  mode,
  skinId,
  snakeRef,
  prevSnakeRef,
  directionRef,
  foodsRef,
  obstaclesRef,
  powerUpRef,
  activeEffectsRef,
  particlesRef,
  lastTickAtRef,
  currentTickMsRef,
  onSwipeDirection,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchStartRef = useRef<{x: number; y: number} | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastFrameTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const targetWidth = Math.max(1, Math.round(rect.width * dpr));
      const targetHeight = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }

      const size = Math.min(rect.width, rect.height);
      const cell = size / GRID_SIZE;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Checkerboard arena surface
      ctx.fillStyle = '#0D1424';
      ctx.fillRect(0, 0, size, size);

      ctx.fillStyle = '#111A2E';
      for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
          if ((x + y) % 2 === 1) {
            ctx.fillRect(x * cell, y * cell, cell, cell);
          }
        }
      }

      // Check active phase shield or portal wrapping for border treatment
      const hasPhase = activeEffectsRef.current.some(
        (eff) => eff.type === 'phase' && eff.expiresAt > now
      );
      const wrapsWalls = mode === 'portal' || mode === 'time_attack' || hasPhase;

      // Subtle border indicator
      ctx.lineWidth = 2;
      if (wrapsWalls) {
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = hasPhase ? 'rgba(56, 189, 248, 0.55)' : 'rgba(52, 211, 153, 0.35)';
      } else {
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      }
      ctx.strokeRect(1, 1, size - 2, size - 2);
      ctx.setLineDash([]);

      // 2. Obstacles
      const obstacles = obstaclesRef.current;
      for (const obs of obstacles) {
        const ox = obs.x * cell + 1.5;
        const oy = obs.y * cell + 1.5;
        const os = cell - 3;
        const rad = Math.max(3, cell * 0.2);

        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.roundRect(ox, oy, os, os, rad);
        ctx.fill();

        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Inner bevel highlight
        ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
        ctx.beginPath();
        ctx.roundRect(ox + 2.5, oy + 2.5, os - 5, (os - 5) * 0.45, Math.max(2, rad - 1));
        ctx.fill();
      }

      // 3. Foods
      const foods = foodsRef.current;
      for (const food of foods) {
        const cx = (food.x + 0.5) * cell;
        const cy = (food.y + 0.5) * cell;
        const pulse = 1 + Math.sin(now * 0.007) * 0.06;

        if (food.kind === 'apple') {
          const r = cell * 0.36 * pulse;
          // Soft ambient halo
          ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
          ctx.fill();

          // Apple body
          ctx.fillStyle = '#EF4444';
          ctx.beginPath();
          ctx.arc(cx, cy + 1, r, 0, Math.PI * 2);
          ctx.fill();

          // Specular dot
          ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.beginPath();
          ctx.arc(cx - r * 0.32, cy - r * 0.2, r * 0.24, 0, Math.PI * 2);
          ctx.fill();

          // Leaf
          ctx.fillStyle = '#34D399';
          ctx.beginPath();
          ctx.ellipse(cx + r * 0.18, cy - r * 0.85, r * 0.34, r * 0.17, -0.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Golden Bonus Fruit
          const r = cell * 0.4 * pulse;
          ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 1.5, 0, Math.PI * 2);
          ctx.fill();

          // Countdown arc
          if (food.expiresAt) {
            const total = food.expiresAt - food.spawnedAt;
            const remain = Math.max(0, food.expiresAt - now);
            const ratio = total > 0 ? remain / total : 0;
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, cell * 0.46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
            ctx.stroke();
          }

          // Diamond/star fruit body
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.moveTo(cx, cy - r);
          ctx.lineTo(cx + r * 0.85, cy);
          ctx.lineTo(cx, cy + r);
          ctx.lineTo(cx - r * 0.85, cy);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#FEF3C7';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Power-Up Orb
      const powerUp = powerUpRef.current;
      if (powerUp) {
        const meta = POWERUP_META[powerUp.type];
        const cx = (powerUp.x + 0.5) * cell;
        const cy = (powerUp.y + 0.5) * cell;
        const total = powerUp.expiresAt - powerUp.spawnedAt;
        const remain = Math.max(0, powerUp.expiresAt - now);
        const ratio = total > 0 ? remain / total : 0;

        // Outer ring
        ctx.fillStyle = meta.bgTint;
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.46, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = meta.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
        ctx.stroke();

        // Badge label inside orb
        ctx.fillStyle = meta.color;
        ctx.font = `700 ${Math.max(9, Math.round(cell * 0.34))}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(meta.shortBadge, cx, cy + 0.5);
      }

      // 5. Snake Rendering with Smooth Interpolation
      const snake = snakeRef.current;
      const prevSnake = prevSnakeRef.current;
      const skin = SKIN_THEMES[skinId];

      let interpT = 1;
      if (gameState === 'PLAYING' && currentTickMsRef.current > 0) {
        interpT = Math.min(1, Math.max(0, (now - lastTickAtRef.current) / currentTickMsRef.current));
      }

      const len = snake.length;
      if (len > 0) {
        // Draw tail to head so head sits cleanly on top
        for (let i = len - 1; i >= 0; i--) {
          const curr = snake[i];
          const prev = prevSnake[i] ?? curr;

          // Avoid interpolating across wrap-around jumps
          const dx = curr.x - prev.x;
          const dy = curr.y - prev.y;
          const wrapped = Math.abs(dx) > 1 || Math.abs(dy) > 1;

          const drawGridX = wrapped ? curr.x : prev.x + dx * interpT;
          const drawGridY = wrapped ? curr.y : prev.y + dy * interpT;

          const ratio = len > 1 ? i / (len - 1) : 0;
          const pad = i === 0 ? cell * 0.06 : cell * (0.09 + ratio * 0.08);
          const segX = drawGridX * cell + pad;
          const segY = drawGridY * cell + pad;
          const segSize = cell - pad * 2;
          const radius = i === 0 ? segSize * 0.34 : segSize * 0.28;

          if (i === 0) {
            // Subtle head halo (brighter during phase shield)
            ctx.fillStyle = hasPhase ? 'rgba(56, 189, 248, 0.3)' : skin.glowColor;
            ctx.beginPath();
            ctx.arc((drawGridX + 0.5) * cell, (drawGridY + 0.5) * cell, cell * 0.58, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.save();
          if (hasPhase && i > 0) {
            ctx.globalAlpha = 0.72;
          }

          ctx.fillStyle =
            i === 0
              ? hasPhase
                ? '#38BDF8'
                : skin.headColor
              : lerpColor(skin.bodyStart, skin.bodyEnd, ratio);

          ctx.beginPath();
          ctx.roundRect(segX, segY, segSize, segSize, radius);
          ctx.fill();

          // Articulated directional eyes on head
          if (i === 0) {
            const centerX = (drawGridX + 0.5) * cell;
            const centerY = (drawGridY + 0.5) * cell;
            const eyeOffsetFwd = cell * 0.15;
            const eyeOffsetSide = cell * 0.16;
            const eyeRadius = Math.max(1.8, cell * 0.085);

            let e1x = centerX;
            let e1y = centerY;
            let e2x = centerX;
            let e2y = centerY;

            switch (directionRef.current) {
              case 'RIGHT':
                e1x = centerX + eyeOffsetFwd;
                e1y = centerY - eyeOffsetSide;
                e2x = centerX + eyeOffsetFwd;
                e2y = centerY + eyeOffsetSide;
                break;
              case 'LEFT':
                e1x = centerX - eyeOffsetFwd;
                e1y = centerY - eyeOffsetSide;
                e2x = centerX - eyeOffsetFwd;
                e2y = centerY + eyeOffsetSide;
                break;
              case 'UP':
                e1x = centerX - eyeOffsetSide;
                e1y = centerY - eyeOffsetFwd;
                e2x = centerX + eyeOffsetSide;
                e2y = centerY - eyeOffsetFwd;
                break;
              case 'DOWN':
                e1x = centerX - eyeOffsetSide;
                e1y = centerY + eyeOffsetFwd;
                e2x = centerX + eyeOffsetSide;
                e2y = centerY + eyeOffsetFwd;
                break;
            }

            ctx.fillStyle = skin.eyeColor;
            ctx.beginPath();
            ctx.arc(e1x, e1y, eyeRadius, 0, Math.PI * 2);
            ctx.arc(e2x, e2y, eyeRadius, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      // 6. Particles (eat bursts)
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x * cell, p.y * cell, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [
    gameState,
    mode,
    skinId,
    snakeRef,
    prevSnakeRef,
    directionRef,
    foodsRef,
    obstaclesRef,
    powerUpRef,
    activeEffectsRef,
    particlesRef,
    lastTickAtRef,
    currentTickMsRef,
  ]);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = {x: touch.clientX, y: touch.clientY};
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const threshold = 22;

    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      onSwipeDirection(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      onSwipeDirection(dy > 0 ? 'DOWN' : 'UP');
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="block w-full h-full touch-none select-none rounded-lg"
      aria-label="Snake game arena"
    />
  );
};
