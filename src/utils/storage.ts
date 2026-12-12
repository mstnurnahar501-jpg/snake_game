import {GameMode, PlayerStats, RunRecord} from '../types/snake';

const STORAGE_KEY = 'vipera_snake_stats_v1';

export const DEFAULT_STATS: PlayerStats = {
  highScores: {
    classic: 0,
    portal: 0,
    obstacles: 0,
    time_attack: 0,
  },
  totalApples: 0,
  longestSnake: 3,
  bestCombo: 1,
  gamesPlayed: 0,
  recentRuns: [],
  soundEnabled: true,
  selectedSkin: 'emerald',
  selectedMode: 'classic',
  selectedSpeed: 'relaxed',
  showTouchPad: false,
};

export function loadPlayerStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {...DEFAULT_STATS, highScores: {...DEFAULT_STATS.highScores}};
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      ...DEFAULT_STATS,
      ...parsed,
      highScores: {
        ...DEFAULT_STATS.highScores,
        ...(parsed.highScores ?? {}),
      },
      recentRuns: Array.isArray(parsed.recentRuns) ? parsed.recentRuns.slice(0, 12) : [],
    };
  } catch {
    return {...DEFAULT_STATS, highScores: {...DEFAULT_STATS.highScores}};
  }
}

export function savePlayerStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or private mode errors cleanly
  }
}

export function recordFinishedRun(
  prev: PlayerStats,
  run: Omit<RunRecord, 'id' | 'timestamp'>
): PlayerStats {
  const newRun: RunRecord = {
    ...run,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
  };

  const modeKey: GameMode = run.mode;
  const nextHigh = Math.max(prev.highScores[modeKey] ?? 0, run.score);

  const next: PlayerStats = {
    ...prev,
    highScores: {
      ...prev.highScores,
      [modeKey]: nextHigh,
    },
    longestSnake: Math.max(prev.longestSnake, run.length),
    bestCombo: Math.max(prev.bestCombo, run.bestCombo),
    gamesPlayed: prev.gamesPlayed + 1,
    recentRuns: [newRun, ...prev.recentRuns].slice(0, 12),
  };

  savePlayerStats(next);
  return next;
}
