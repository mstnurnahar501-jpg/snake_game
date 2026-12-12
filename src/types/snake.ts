export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type GameMode = 'classic' | 'portal' | 'obstacles' | 'time_attack';

export type SpeedPreset = 'relaxed' | 'standard' | 'turbo';

export type SnakeSkinId = 'emerald' | 'amber' | 'cobalt' | 'slate';

export type PowerUpType = 'phase' | 'slow' | 'double';

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface Point {
  x: number;
  y: number;
}

export interface FoodItem {
  x: number;
  y: number;
  kind: 'apple' | 'golden';
  spawnedAt: number;
  expiresAt?: number;
}

export interface PowerUpItem {
  x: number;
  y: number;
  type: PowerUpType;
  spawnedAt: number;
  expiresAt: number;
}

export interface ActiveEffect {
  type: PowerUpType;
  expiresAt: number;
  durationMs: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface SkinTheme {
  id: SnakeSkinId;
  name: string;
  headColor: string;
  bodyStart: string;
  bodyEnd: string;
  eyeColor: string;
  glowColor: string;
}

export interface RunRecord {
  id: string;
  mode: GameMode;
  speed: SpeedPreset;
  score: number;
  length: number;
  bestCombo: number;
  durationSec: number;
  timestamp: number;
}

export interface PlayerStats {
  highScores: Record<GameMode, number>;
  totalApples: number;
  longestSnake: number;
  bestCombo: number;
  gamesPlayed: number;
  recentRuns: RunRecord[];
  soundEnabled: boolean;
  selectedSkin: SnakeSkinId;
  selectedMode: GameMode;
  selectedSpeed: SpeedPreset;
  showTouchPad: boolean;
}
