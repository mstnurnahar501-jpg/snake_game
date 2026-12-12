import {GameMode, PowerUpType, SkinTheme, SnakeSkinId, SpeedPreset} from '../types/snake';

export const GRID_SIZE = 22;
export const TIME_ATTACK_DURATION_MS = 90_000;
export const COMBO_WINDOW_MS = 4500;
export const GOLDEN_FRUIT_DURATION_MS = 8000;
export const POWERUP_SPAWN_LIFETIME_MS = 9500;

export const MODE_META: Record<
  GameMode,
  {
    id: GameMode;
    label: string;
    summary: string;
    wallRule: string;
  }
> = {
  classic: {
    id: 'classic',
    label: 'Classic',
    summary: 'Solid perimeter walls. Speed climbs gradually as your length grows.',
    wallRule: 'Solid walls',
  },
  portal: {
    id: 'portal',
    label: 'Portal Wrap',
    summary: 'Cross any border to emerge on the opposite edge and chain long combos.',
    wallRule: 'Wrap-around edges',
  },
  obstacles: {
    id: 'obstacles',
    label: 'Stone Maze',
    summary: 'Navigate around fixed tactical stone barriers with solid outer walls.',
    wallRule: 'Solid walls + barriers',
  },
  time_attack: {
    id: 'time_attack',
    label: 'Time Attack',
    summary: '90-second sprint with wrap-around borders. Score as high as you can before zero.',
    wallRule: '90s clock · Wrap edges',
  },
};

export const SPEED_META: Record<
  SpeedPreset,
  {
    id: SpeedPreset;
    label: string;
    baseTickMs: number;
    minTickMs: number;
    stepReductionMs: number;
    description: string;
  }
> = {
  relaxed: {
    id: 'relaxed',
    label: 'Slow',
    baseTickMs: 250,
    minTickMs: 170,
    stepReductionMs: 1.0,
    description: 'Calm, unhurried pace with gentle acceleration',
  },
  standard: {
    id: 'standard',
    label: 'Standard',
    baseTickMs: 185,
    minTickMs: 120,
    stepReductionMs: 1.2,
    description: 'Comfortable classic arcade speed',
  },
  turbo: {
    id: 'turbo',
    label: 'Fast',
    baseTickMs: 125,
    minTickMs: 80,
    stepReductionMs: 1.2,
    description: 'Brisk reflex pace for experienced players',
  },
};

export const SKIN_THEMES: Record<SnakeSkinId, SkinTheme> = {
  emerald: {
    id: 'emerald',
    name: 'Emerald Viper',
    headColor: '#34D399',
    bodyStart: '#10B981',
    bodyEnd: '#047857',
    eyeColor: '#062E24',
    glowColor: 'rgba(16, 185, 129, 0.28)',
  },
  amber: {
    id: 'amber',
    name: 'Amber Cobra',
    headColor: '#FBBF24',
    bodyStart: '#F59E0B',
    bodyEnd: '#B45309',
    eyeColor: '#2E1805',
    glowColor: 'rgba(245, 158, 11, 0.28)',
  },
  cobalt: {
    id: 'cobalt',
    name: 'Cobalt Racer',
    headColor: '#60A5FA',
    bodyStart: '#3B82F6',
    bodyEnd: '#1D4ED8',
    eyeColor: '#0B1A3C',
    glowColor: 'rgba(59, 130, 246, 0.28)',
  },
  slate: {
    id: 'slate',
    name: 'Monochrome',
    headColor: '#F8FAFC',
    bodyStart: '#CBD5E1',
    bodyEnd: '#64748B',
    eyeColor: '#0F172A',
    glowColor: 'rgba(226, 232, 240, 0.22)',
  },
};

export const POWERUP_META: Record<
  PowerUpType,
  {
    type: PowerUpType;
    label: string;
    shortBadge: string;
    description: string;
    durationMs: number;
    color: string;
    bgTint: string;
  }
> = {
  phase: {
    type: 'phase',
    label: 'Phase Shield',
    shortBadge: 'PH',
    description: 'Pass safely through your own tail and wrap walls for 6 seconds.',
    durationMs: 6000,
    color: '#38BDF8',
    bgTint: 'rgba(56, 189, 248, 0.16)',
  },
  slow: {
    type: 'slow',
    label: 'Chrono Slow',
    shortBadge: 'SL',
    description: 'Reduces movement speed by 35% for 6 seconds in tight spaces.',
    durationMs: 6000,
    color: '#A78BFA',
    bgTint: 'rgba(167, 139, 250, 0.16)',
  },
  double: {
    type: 'double',
    label: '2x Score',
    shortBadge: '2X',
    description: 'Doubles all food and bonus points earned for 8 seconds.',
    durationMs: 8000,
    color: '#FBBF24',
    bgTint: 'rgba(251, 191, 36, 0.16)',
  },
};
