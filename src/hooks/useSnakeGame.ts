import {useCallback, useEffect, useRef, useState} from 'react';
import {
  COMBO_WINDOW_MS,
  GOLDEN_FRUIT_DURATION_MS,
  GRID_SIZE,
  POWERUP_META,
  POWERUP_SPAWN_LIFETIME_MS,
  SPEED_META,
  TIME_ATTACK_DURATION_MS,
} from '../constants/gameConfig';
import {
  ActiveEffect,
  Direction,
  FoodItem,
  GameMode,
  GameState,
  Particle,
  PlayerStats,
  Point,
  PowerUpItem,
  PowerUpType,
  SnakeSkinId,
  SpeedPreset,
} from '../types/snake';
import {soundEngine} from '../utils/audio';
import {
  createInitialSnake,
  findFreeCell,
  generateObstacles,
  getDirectionDelta,
  isOppositeDirection,
} from '../utils/board';
import {loadPlayerStats, recordFinishedRun, savePlayerStats} from '../utils/storage';

export interface HudSnapshot {
  score: number;
  length: number;
  combo: number;
  comboProgress: number; // 0..1
  speedMultiplier: number;
  timeRemainingMs: number;
  activeEffects: Array<{type: PowerUpType; remainingMs: number; durationMs: number}>;
  deathReason: string;
  isNewBest: boolean;
  lastRunDurationSec: number;
  lastRunBestCombo: number;
}

const INITIAL_HUD: HudSnapshot = {
  score: 0,
  length: 3,
  combo: 1,
  comboProgress: 0,
  speedMultiplier: 1,
  timeRemainingMs: TIME_ATTACK_DURATION_MS,
  activeEffects: [],
  deathReason: '',
  isNewBest: false,
  lastRunDurationSec: 0,
  lastRunBestCombo: 1,
};

export function useSnakeGame() {
  const [stats, setStats] = useState<PlayerStats>(() => {
    const loaded = loadPlayerStats();
    soundEngine.setEnabled(loaded.soundEnabled);
    return loaded;
  });

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [mode, setModeState] = useState<GameMode>(stats.selectedMode);
  const [speed, setSpeedState] = useState<SpeedPreset>(stats.selectedSpeed);
  const [skin, setSkinState] = useState<SnakeSkinId>(stats.selectedSkin);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);

  // Mutable simulation refs for zero-lag 60fps canvas rendering
  const snakeRef = useRef<Point[]>(createInitialSnake());
  const prevSnakeRef = useRef<Point[]>(createInitialSnake());
  const directionRef = useRef<Direction>('RIGHT');
  const inputQueueRef = useRef<Direction[]>([]);
  const foodsRef = useRef<FoodItem[]>([]);
  const obstaclesRef = useRef<Point[]>(generateObstacles(stats.selectedMode));
  const powerUpRef = useRef<PowerUpItem | null>(null);
  const activeEffectsRef = useRef<ActiveEffect[]>([]);
  const particlesRef = useRef<Particle[]>([]);

  const lastTickAtRef = useRef<number>(performance.now());
  const currentTickMsRef = useRef<number>(SPEED_META[stats.selectedSpeed].baseTickMs);

  // Run counters
  const scoreRef = useRef<number>(0);
  const applesEatenRunRef = useRef<number>(0);
  const comboRef = useRef<number>(1);
  const bestComboRunRef = useRef<number>(1);
  const comboExpiresAtRef = useRef<number>(0);
  const runStartedAtRef = useRef<number>(0);
  const pausedAtRef = useRef<number | null>(null);
  const timeRemainingMsRef = useRef<number>(TIME_ATTACK_DURATION_MS);
  const lastFrameAtRef = useRef<number>(performance.now());
  const applesSinceBonusRef = useRef<number>(0);

  const gameStateRef = useRef<GameState>(gameState);
  gameStateRef.current = gameState;

  const modeRef = useRef<GameMode>(mode);
  modeRef.current = mode;

  const speedRef = useRef<SpeedPreset>(speed);
  speedRef.current = speed;

  const statsRef = useRef<PlayerStats>(stats);
  statsRef.current = stats;

  const spawnParticles = useCallback((gx: number, gy: number, color: string, count = 10) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 2.2 + Math.random() * 3.8;
      particlesRef.current.push({
        x: gx + 0.5,
        y: gy + 0.5,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.35 + Math.random() * 0.2,
        maxLife: 0.55,
        color,
        size: 2.2 + Math.random() * 2,
      });
    }
  }, []);

  const resetBoardForMode = useCallback((targetMode: GameMode, targetSpeed: SpeedPreset) => {
    const initialSnake = createInitialSnake();
    const obstacles = generateObstacles(targetMode);
    const firstFoodCell = findFreeCell(initialSnake, obstacles, [], null);

    snakeRef.current = initialSnake;
    prevSnakeRef.current = initialSnake.map((p) => ({...p}));
    directionRef.current = 'RIGHT';
    inputQueueRef.current = [];
    obstaclesRef.current = obstacles;
    foodsRef.current = firstFoodCell
      ? [{x: firstFoodCell.x, y: firstFoodCell.y, kind: 'apple', spawnedAt: performance.now()}]
      : [];
    powerUpRef.current = null;
    activeEffectsRef.current = [];
    particlesRef.current = [];

    scoreRef.current = 0;
    applesEatenRunRef.current = 0;
    comboRef.current = 1;
    bestComboRunRef.current = 1;
    comboExpiresAtRef.current = 0;
    applesSinceBonusRef.current = 0;
    timeRemainingMsRef.current = TIME_ATTACK_DURATION_MS;
    pausedAtRef.current = null;

    const baseTick = SPEED_META[targetSpeed].baseTickMs;
    currentTickMsRef.current = baseTick;
    lastTickAtRef.current = performance.now();

    setHud({
      ...INITIAL_HUD,
      length: initialSnake.length,
      timeRemainingMs: TIME_ATTACK_DURATION_MS,
    });
  }, []);

  // Initialize first apple on mount
  useEffect(() => {
    resetBoardForMode(mode, speed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncHudSnapshot = useCallback((now: number) => {
    const baseTick = SPEED_META[speedRef.current].baseTickMs;
    const active = activeEffectsRef.current
      .filter((e) => e.expiresAt > now)
      .map((e) => ({
        type: e.type,
        remainingMs: e.expiresAt - now,
        durationMs: e.durationMs,
      }));

    const comboActive = comboRef.current > 1 && comboExpiresAtRef.current > now;
    const comboProgress = comboActive
      ? Math.max(0, Math.min(1, (comboExpiresAtRef.current - now) / COMBO_WINDOW_MS))
      : 0;

    setHud((prev) => ({
      ...prev,
      score: scoreRef.current,
      length: snakeRef.current.length,
      combo: comboActive ? comboRef.current : 1,
      comboProgress,
      speedMultiplier: Number((baseTick / Math.max(35, currentTickMsRef.current)).toFixed(2)),
      timeRemainingMs: Math.max(0, timeRemainingMsRef.current),
      activeEffects: active,
    }));
  }, []);

  const finishRun = useCallback(
    (reason: string, isTimeUp = false) => {
      if (isTimeUp) {
        soundEngine.playTimeUp();
      } else {
        soundEngine.playGameOver();
      }

      const now = performance.now();
      const elapsedSec = Math.max(1, Math.round((now - runStartedAtRef.current) / 1000));
      const finalScore = scoreRef.current;
      const previousBest = statsRef.current.highScores[modeRef.current] ?? 0;
      const isNewBest = finalScore > 0 && finalScore > previousBest;

      const updatedStats = recordFinishedRun(statsRef.current, {
        mode: modeRef.current,
        speed: speedRef.current,
        score: finalScore,
        length: snakeRef.current.length,
        bestCombo: bestComboRunRef.current,
        durationSec: elapsedSec,
      });

      // Also add apples eaten during this run to totalApples
      const finalStats: PlayerStats = {
        ...updatedStats,
        totalApples: updatedStats.totalApples + applesEatenRunRef.current,
      };
      savePlayerStats(finalStats);
      setStats(finalStats);

      setHud((prev) => ({
        ...prev,
        score: finalScore,
        length: snakeRef.current.length,
        deathReason: reason,
        isNewBest,
        lastRunDurationSec: elapsedSec,
        lastRunBestCombo: bestComboRunRef.current,
      }));
      setGameState('GAME_OVER');
    },
    []
  );

  const startGame = useCallback(
    (overrideMode?: GameMode, overrideSpeed?: SpeedPreset) => {
      const targetMode = overrideMode ?? modeRef.current;
      const targetSpeed = overrideSpeed ?? speedRef.current;
      resetBoardForMode(targetMode, targetSpeed);
      const now = performance.now();
      runStartedAtRef.current = now;
      lastTickAtRef.current = now;
      lastFrameAtRef.current = now;
      soundEngine.playClick();
      setGameState('PLAYING');
    },
    [resetBoardForMode]
  );

  const pauseGame = useCallback(() => {
    if (gameStateRef.current !== 'PLAYING') return;
    pausedAtRef.current = performance.now();
    soundEngine.playClick();
    setGameState('PAUSED');
  }, []);

  const resumeGame = useCallback(() => {
    if (gameStateRef.current !== 'PAUSED') return;
    const now = performance.now();
    if (pausedAtRef.current !== null) {
      const pauseDelta = now - pausedAtRef.current;
      runStartedAtRef.current += pauseDelta;
      if (comboExpiresAtRef.current > 0) comboExpiresAtRef.current += pauseDelta;
      for (const food of foodsRef.current) {
        food.spawnedAt += pauseDelta;
        if (food.expiresAt) food.expiresAt += pauseDelta;
      }
      if (powerUpRef.current) {
        powerUpRef.current.spawnedAt += pauseDelta;
        powerUpRef.current.expiresAt += pauseDelta;
      }
      for (const eff of activeEffectsRef.current) {
        eff.expiresAt += pauseDelta;
      }
      pausedAtRef.current = null;
    }
    lastTickAtRef.current = now;
    lastFrameAtRef.current = now;
    soundEngine.playClick();
    setGameState('PLAYING');
  }, []);

  const togglePause = useCallback(() => {
    if (gameStateRef.current === 'PLAYING') {
      pauseGame();
    } else if (gameStateRef.current === 'PAUSED') {
      resumeGame();
    }
  }, [pauseGame, resumeGame]);

  const queueDirection = useCallback((dir: Direction) => {
    if (gameStateRef.current !== 'PLAYING') return;
    const queue = inputQueueRef.current;
    const lastPlanned = queue.length > 0 ? queue[queue.length - 1] : directionRef.current;
    if (dir === lastPlanned || isOppositeDirection(dir, lastPlanned)) {
      return;
    }
    if (queue.length < 2) {
      queue.push(dir);
      soundEngine.playTurn();
    }
  }, []);

  const setMode = useCallback(
    (nextMode: GameMode) => {
      soundEngine.playClick();
      setModeState(nextMode);
      const nextStats = {...statsRef.current, selectedMode: nextMode};
      savePlayerStats(nextStats);
      setStats(nextStats);
      resetBoardForMode(nextMode, speedRef.current);
      setGameState('TITLE_MENU');
    },
    [resetBoardForMode]
  );

  const setSpeed = useCallback(
    (nextSpeed: SpeedPreset) => {
      soundEngine.playClick();
      setSpeedState(nextSpeed);
      const nextStats = {...statsRef.current, selectedSpeed: nextSpeed};
      savePlayerStats(nextStats);
      setStats(nextStats);
      if (gameStateRef.current !== 'PLAYING') {
        resetBoardForMode(modeRef.current, nextSpeed);
      }
    },
    [resetBoardForMode]
  );

  const setSkin = useCallback((nextSkin: SnakeSkinId) => {
    soundEngine.playClick();
    setSkinState(nextSkin);
    const nextStats = {...statsRef.current, selectedSkin: nextSkin};
    savePlayerStats(nextStats);
    setStats(nextStats);
  }, []);

  const toggleSound = useCallback(() => {
    const nextEnabled = !statsRef.current.soundEnabled;
    soundEngine.setEnabled(nextEnabled);
    if (nextEnabled) soundEngine.playClick();
    const nextStats = {...statsRef.current, soundEnabled: nextEnabled};
    savePlayerStats(nextStats);
    setStats(nextStats);
  }, []);

  const toggleTouchPad = useCallback(() => {
    soundEngine.playClick();
    const nextStats = {...statsRef.current, showTouchPad: !statsRef.current.showTouchPad};
    savePlayerStats(nextStats);
    setStats(nextStats);
  }, []);

  const clearRecords = useCallback(() => {
    soundEngine.playClick();
    const cleared: PlayerStats = {
      ...statsRef.current,
      highScores: {classic: 0, portal: 0, obstacles: 0, time_attack: 0},
      totalApples: 0,
      longestSnake: 3,
      bestCombo: 1,
      gamesPlayed: 0,
      recentRuns: [],
    };
    savePlayerStats(cleared);
    setStats(cleared);
  }, []);

  // Main game tick loop driven cleanly via requestAnimationFrame
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    let rafId = 0;

    const stepSimulation = (now: number) => {
      // Remove expired effects
      activeEffectsRef.current = activeEffectsRef.current.filter((eff) => eff.expiresAt > now);

      // Remove expired bonus fruit or power-up
      foodsRef.current = foodsRef.current.filter(
        (f) => f.kind === 'apple' || !f.expiresAt || f.expiresAt > now
      );
      if (powerUpRef.current && powerUpRef.current.expiresAt <= now) {
        powerUpRef.current = null;
      }

      // Reset combo if expired
      if (comboRef.current > 1 && comboExpiresAtRef.current <= now) {
        comboRef.current = 1;
      }

      // Compute dynamic tick speed based on snake length and Slow power-up
      const speedCfg = SPEED_META[speedRef.current];
      const grownSegments = Math.max(0, snakeRef.current.length - 3);
      let tickMs = Math.max(
        speedCfg.minTickMs,
        speedCfg.baseTickMs - grownSegments * speedCfg.stepReductionMs
      );
      const hasSlow = activeEffectsRef.current.some((e) => e.type === 'slow' && e.expiresAt > now);
      if (hasSlow) {
        tickMs = tickMs * 1.48;
      }
      currentTickMsRef.current = tickMs;

      // Consume next buffered input
      if (inputQueueRef.current.length > 0) {
        const nextDir = inputQueueRef.current.shift()!;
        if (!isOppositeDirection(nextDir, directionRef.current)) {
          directionRef.current = nextDir;
        }
      }

      const delta = getDirectionDelta(directionRef.current);
      const currentSnake = snakeRef.current;
      const head = currentSnake[0];
      let nextX = head.x + delta.x;
      let nextY = head.y + delta.y;

      const hasPhase = activeEffectsRef.current.some((e) => e.type === 'phase' && e.expiresAt > now);
      const wrapsWalls =
        modeRef.current === 'portal' || modeRef.current === 'time_attack' || hasPhase;

      // Wall collision or wrapping
      if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) {
        if (wrapsWalls) {
          nextX = (nextX + GRID_SIZE) % GRID_SIZE;
          nextY = (nextY + GRID_SIZE) % GRID_SIZE;
        } else {
          finishRun('Collided with arena perimeter');
          return false;
        }
      }

      // Obstacle collision (Phase lets you pass through!)
      if (!hasPhase && obstaclesRef.current.some((o) => o.x === nextX && o.y === nextY)) {
        finishRun('Struck a stone barrier');
        return false;
      }

      // Check food pickup
      const eatenIndex = foodsRef.current.findIndex((f) => f.x === nextX && f.y === nextY);
      const willGrow = eatenIndex !== -1;

      // Self-collision check (tail tip vacates unless growing; ignored during Phase Shield)
      if (!hasPhase) {
        const bodyToCheck = willGrow ? currentSnake : currentSnake.slice(0, -1);
        if (bodyToCheck.some((seg) => seg.x === nextX && seg.y === nextY)) {
          finishRun('Ran into your own tail');
          return false;
        }
      }

      // Advance snake
      prevSnakeRef.current = currentSnake.map((p) => ({...p}));
      const nextHead: Point = {x: nextX, y: nextY};
      const nextSnake = [nextHead, ...currentSnake];
      if (!willGrow) {
        nextSnake.pop();
      }
      snakeRef.current = nextSnake;

      // Handle eaten food
      if (willGrow) {
        const eaten = foodsRef.current[eatenIndex];
        foodsRef.current.splice(eatenIndex, 1);
        applesEatenRunRef.current += 1;
        applesSinceBonusRef.current += 1;

        // Combo progression
        if (comboExpiresAtRef.current > now) {
          comboRef.current = Math.min(5, comboRef.current + 1);
        } else {
          comboRef.current = 1;
        }
        comboExpiresAtRef.current = now + COMBO_WINDOW_MS;
        bestComboRunRef.current = Math.max(bestComboRunRef.current, comboRef.current);

        const hasDouble = activeEffectsRef.current.some(
          (e) => e.type === 'double' && e.expiresAt > now
        );
        const pointMultiplier = comboRef.current * (hasDouble ? 2 : 1);
        const basePoints = eaten.kind === 'golden' ? 50 : 10;
        scoreRef.current += basePoints * pointMultiplier;

        if (eaten.kind === 'golden') {
          soundEngine.playGoldenEat();
          spawnParticles(nextX, nextY, '#F59E0B', 16);
        } else {
          soundEngine.playEat(comboRef.current);
          spawnParticles(nextX, nextY, '#EF4444', 10);

          // Spawn replacement primary apple
          const appleCell = findFreeCell(
            nextSnake,
            obstaclesRef.current,
            foodsRef.current,
            powerUpRef.current
          );
          if (appleCell) {
            foodsRef.current.push({
              x: appleCell.x,
              y: appleCell.y,
              kind: 'apple',
              spawnedAt: now,
            });
          }

          // Periodically spawn Golden Fruit or Power-Up
          if (applesSinceBonusRef.current >= 4) {
            applesSinceBonusRef.current = 0;
            const spawnPowerUp = Math.random() < 0.55 && !powerUpRef.current;
            if (spawnPowerUp) {
              const cell = findFreeCell(
                nextSnake,
                obstaclesRef.current,
                foodsRef.current,
                powerUpRef.current
              );
              if (cell) {
                const types: PowerUpType[] = ['phase', 'slow', 'double'];
                const chosen = types[Math.floor(Math.random() * types.length)];
                powerUpRef.current = {
                  x: cell.x,
                  y: cell.y,
                  type: chosen,
                  spawnedAt: now,
                  expiresAt: now + POWERUP_SPAWN_LIFETIME_MS,
                };
              }
            } else if (!foodsRef.current.some((f) => f.kind === 'golden')) {
              const cell = findFreeCell(
                nextSnake,
                obstaclesRef.current,
                foodsRef.current,
                powerUpRef.current
              );
              if (cell) {
                foodsRef.current.push({
                  x: cell.x,
                  y: cell.y,
                  kind: 'golden',
                  spawnedAt: now,
                  expiresAt: now + GOLDEN_FRUIT_DURATION_MS,
                });
              }
            }
          }
        }
      }

      // Check Power-Up pickup
      if (powerUpRef.current && powerUpRef.current.x === nextX && powerUpRef.current.y === nextY) {
        const picked = powerUpRef.current;
        powerUpRef.current = null;
        const meta = POWERUP_META[picked.type];

        // Refresh or add active effect
        const existingIdx = activeEffectsRef.current.findIndex((e) => e.type === picked.type);
        const newEffect: ActiveEffect = {
          type: picked.type,
          durationMs: meta.durationMs,
          expiresAt: now + meta.durationMs,
        };
        if (existingIdx >= 0) {
          activeEffectsRef.current[existingIdx] = newEffect;
        } else {
          activeEffectsRef.current.push(newEffect);
        }

        scoreRef.current += 25;
        soundEngine.playPowerUp();
        spawnParticles(nextX, nextY, meta.color, 14);
      }

      return true;
    };

    const loop = (now: number) => {
      if (gameStateRef.current !== 'PLAYING') return;

      const frameDt = Math.min(100, now - lastFrameAtRef.current);
      lastFrameAtRef.current = now;

      // Time Attack countdown
      if (modeRef.current === 'time_attack') {
        timeRemainingMsRef.current = Math.max(0, timeRemainingMsRef.current - frameDt);
        if (timeRemainingMsRef.current <= 0) {
          finishRun('90-second sprint complete', true);
          return;
        }
      }

      // Prevent large frame-stall catch-up bursts from speeding up the snake
      if (now - lastTickAtRef.current > currentTickMsRef.current * 2) {
        lastTickAtRef.current = now - currentTickMsRef.current;
      }

      // Advance simulation tick(s)
      let stepped = false;
      while (now - lastTickAtRef.current >= currentTickMsRef.current) {
        lastTickAtRef.current += currentTickMsRef.current;
        const alive = stepSimulation(now);
        stepped = true;
        if (!alive) return;
      }

      if (stepped || modeRef.current === 'time_attack' || activeEffectsRef.current.length > 0 || comboRef.current > 1) {
        syncHudSnapshot(now);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [gameState, finishRun, spawnParticles, syncHudSnapshot]);

  // Global keyboard bindings
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          queueDirection('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          queueDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          queueDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          queueDirection('RIGHT');
          break;
        case ' ':
          e.preventDefault();
          if (gameStateRef.current === 'TITLE_MENU' || gameStateRef.current === 'GAME_OVER') {
            startGame();
          } else {
            togglePause();
          }
          break;
        case 'p':
        case 'P':
        case 'Escape':
          if (gameStateRef.current === 'PLAYING' || gameStateRef.current === 'PAUSED') {
            e.preventDefault();
            togglePause();
          }
          break;
        case 'r':
        case 'R':
          e.preventDefault();
          startGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [queueDirection, startGame, togglePause]);

  return {
    gameState,
    mode,
    speed,
    skin,
    stats,
    hud,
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
    startGame,
    pauseGame,
    resumeGame,
    togglePause,
    queueDirection,
    setMode,
    setSpeed,
    setSkin,
    toggleSound,
    toggleTouchPad,
    clearRecords,
  };
}
