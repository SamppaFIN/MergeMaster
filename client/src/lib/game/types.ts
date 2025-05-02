export interface GameItem {
  id: number;
  level: number;
  x: number;
  y: number;
  mergeAnimation?: {
    progress: number;
  };
}

export interface PowerupState {
  active: boolean;
  position: { x: number; y: number } | null;
  timeLeft: number;
  mergeCount: number;
}

export interface GameState {
  score: number;
  items: GameItem[];
  gridSize: number;
  nextId: number;
  gameOver: boolean;
  won: boolean;
  moves: number;
  maxMoves: number;
  powerup: PowerupState;
  level: number;
}
