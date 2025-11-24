export interface Position {
  x: number;
  y: number;
}

export interface Velocity {
  vx: number;
  vy: number;
}

export interface Dimensions {
  width: number;
  height: number;
}

export interface GameObject extends Position, Dimensions {
  draw: () => void;
}

export interface Collidable {
  isTouching: (obstacle: GameObject) => boolean;
}

export type GameState = 'intro' | 'characterSelect' | 'playing' | 'won' | 'lost';

export type VampireType = 'male' | 'female';

export interface GameConfig {
  canvasWidth: number;
  canvasHeight: number;
  gravity: number;
  zombieSpawnRate: number;
  pumpkinSpawnRate: number;
  winConditionFrames: number;
}
