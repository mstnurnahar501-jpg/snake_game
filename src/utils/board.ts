import {GRID_SIZE} from '../constants/gameConfig';
import {Direction, FoodItem, GameMode, Point, PowerUpItem} from '../types/snake';

export function isOppositeDirection(a: Direction, b: Direction): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

export function getDirectionDelta(dir: Direction): Point {
  switch (dir) {
    case 'UP':
      return {x: 0, y: -1};
    case 'DOWN':
      return {x: 0, y: 1};
    case 'LEFT':
      return {x: -1, y: 0};
    case 'RIGHT':
      return {x: 1, y: 0};
  }
}

export function createInitialSnake(): Point[] {
  const centerY = Math.floor(GRID_SIZE / 2);
  const startX = Math.floor(GRID_SIZE / 2) - 2;
  return [
    {x: startX, y: centerY},
    {x: startX - 1, y: centerY},
    {x: startX - 2, y: centerY},
  ];
}

export function generateObstacles(mode: GameMode): Point[] {
  if (mode !== 'obstacles') return [];

  const blocks: Point[] = [];
  // Four symmetrical L-brackets away from edges and safe from center spawn row
  const corners: Point[] = [
    // Top-left cluster
    {x: 4, y: 4},
    {x: 5, y: 4},
    {x: 4, y: 5},
    // Top-right cluster
    {x: GRID_SIZE - 5, y: 4},
    {x: GRID_SIZE - 6, y: 4},
    {x: GRID_SIZE - 5, y: 5},
    // Bottom-left cluster
    {x: 4, y: GRID_SIZE - 5},
    {x: 5, y: GRID_SIZE - 5},
    {x: 4, y: GRID_SIZE - 6},
    // Bottom-right cluster
    {x: GRID_SIZE - 5, y: GRID_SIZE - 5},
    {x: GRID_SIZE - 6, y: GRID_SIZE - 5},
    {x: GRID_SIZE - 5, y: GRID_SIZE - 6},
    // Vertical mid-pillars (above and below the horizontal spawn lane)
    {x: 10, y: 6},
    {x: 11, y: 6},
    {x: 10, y: GRID_SIZE - 7},
    {x: 11, y: GRID_SIZE - 7},
  ];

  for (const pt of corners) {
    blocks.push(pt);
  }
  return blocks;
}

export function findFreeCell(
  snake: Point[],
  obstacles: Point[],
  foods: FoodItem[],
  powerUp: PowerUpItem | null
): Point | null {
  const occupied = new Set<string>();
  for (const seg of snake) occupied.add(`${seg.x},${seg.y}`);
  for (const obs of obstacles) occupied.add(`${obs.x},${obs.y}`);
  for (const food of foods) occupied.add(`${food.x},${food.y}`);
  if (powerUp) occupied.add(`${powerUp.x},${powerUp.y}`);

  const free: Point[] = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!occupied.has(`${x},${y}`)) {
        free.push({x, y});
      }
    }
  }
  if (free.length === 0) return null;
  return free[Math.floor(Math.random() * free.length)];
}
