import type { GameItem, GameState, PowerupState } from "./types";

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
}

export class GameEngine {
  private state!: GameState;
  static readonly GRID_SIZE = 6;
  static readonly MAX_MOVES = 50;
  static readonly POWERUP_TIME = 5;
  static readonly POWERUP_REQUIRED_MERGES = 3;
  static readonly POWERUP_SPAWN_CHANCE = 0.05;
  static readonly MATCHING_BONUS_MULTIPLIER = 3; // Additional multiplier for matching cars
  static readonly POWERUP_BASE_POINTS = 100; // Base points for powerup merges

  // Car emojis for different levels
  static readonly CAR_LEVELS = ['🚗', '🚕', '🚙', '🚌', '🏎️', '🚓', '🚑', '🚒', '🚛'];
  static readonly MAX_LEVEL = GameEngine.CAR_LEVELS.length;

  // Keep these for reference in the renderer
  static readonly POWERUP_TIME = 5;
  static readonly POWERUP_REQUIRED_MERGES = 3;
  static readonly POWERUP_BASE_POINTS = 100;

  // Sound effects triggers
  onPowerupSpawn?: () => void;
  onPowerupMerge?: () => void;
  onPowerupSuccess?: () => void;
  onPowerupFail?: () => void;

  // Shop items with their prices
  static readonly SHOP_ITEMS = [
    { level: 1, price: 100, emoji: '🚗' },
    { level: 2, price: 300, emoji: '🚕' },
    { level: 3, price: 600, emoji: '🚙' },
    { level: 4, price: 1000, emoji: '🚌' },
    { level: 5, price: 2000, emoji: '🏎️' }
  ];

  constructor() {
    this.initGame();
  }

  initGame() {
    this.state = {
      score: 0,
      items: [],
      gridSize: GameEngine.GRID_SIZE,
      nextId: 1,
      gameOver: false,
      won: false,
      moves: 0,
      maxMoves: GameEngine.MAX_MOVES,
      powerup: {
        active: false,
        position: null,
        timeLeft: 0,
        mergeCount: 0
      }
    };
    this.addInitialItems();
  }

  private trySpawnPowerup() {
    if (!this.state.powerup.active && Math.random() < GameEngine.POWERUP_SPAWN_CHANCE) {
      const emptySpaces = [];
      for (let x = 0; x < this.state.gridSize; x++) {
        for (let y = 0; y < this.state.gridSize; y++) {
          if (!this.state.items.some(item => item.x === x && item.y === y)) {
            emptySpaces.push({ x, y });
          }
        }
      }

      if (emptySpaces.length > 0) {
        const pos = emptySpaces[Math.floor(Math.random() * emptySpaces.length)];
        this.state.powerup = {
          active: true,
          position: pos,
          timeLeft: GameEngine.POWERUP_TIME,
          mergeCount: 0
        };
        this.onPowerupSpawn?.();
      }
    }
  }

  updatePowerup(deltaTime: number) {
    if (this.state.powerup.active) {
      this.state.powerup.timeLeft -= deltaTime;

      if (this.state.powerup.timeLeft <= 0) {
        // Add new cars when powerup ends
        this.state.powerup.active = false;
        this.onPowerupFail?.();
        if (!this.state.gameOver && !this.state.won) {
          // Add 2-3 random cars of varying levels
          const numCars = Math.floor(Math.random() * 2) + 2; // 2-3 cars
          for (let i = 0; i < numCars; i++) {
            const level = Math.floor(Math.random() * 2) + 1; // Level 1-2 cars
            this.purchaseCar(level, true);
          }
        }
      }
    }
  }

  addBonusCars() {
    // Add 3 random high-level cars as bonus
    for (let i = 0; i < 3; i++) {
      const level = Math.floor(Math.random() * 3) + 3; // Levels 3-5
      this.purchaseCar(level, true);
    }
  }

  purchaseCar(level: number, isFree = false): boolean {
    const shopItem = GameEngine.SHOP_ITEMS.find(item => item.level === level);
    if (!shopItem || (!isFree && this.state.score < shopItem.price)) {
      return false;
    }

    // Find empty space
    const emptySpaces = [];
    for (let x = 0; x < this.state.gridSize; x++) {
      for (let y = 0; y < this.state.gridSize; y++) {
        if (!this.state.items.some(item => item.x === x && item.y === y)) {
          emptySpaces.push({ x, y });
        }
      }
    }

    if (emptySpaces.length === 0) {
      return false;
    }

    const pos = emptySpaces[Math.floor(Math.random() * emptySpaces.length)];
    if (!isFree) {
      this.state.score -= shopItem.price;
    }
    this.state.items.push({
      id: this.state.nextId++,
      level: level,
      x: pos.x,
      y: pos.y
    });

    return true;
  }

  moveItem(id: number, x: number, y: number): boolean {
    if (this.state.gameOver || this.state.won) return false;

    const item = this.state.items.find(i => i.id === id);
    if (!item) return false;

    if (x < 0 || x >= this.state.gridSize || y < 0 || y >= this.state.gridSize) {
      return false;
    }

    const targetItem = this.state.items.find(i => i.x === x && i.y === y);
    if (targetItem) {
      // Start merge animation
      targetItem.mergeAnimation = { progress: 0 };
      // Remove the dragged item
      this.state.items = this.state.items.filter(i => i.id !== item.id);

      let pointsEarned = 0;

      if (this.state.powerup.active) {
        // During powerup, increment merge count for any merge
        this.state.powerup.mergeCount++;
        this.onPowerupMerge?.();

        // Calculate points based on merge count and whether cars match
        const isMatching = targetItem.level === item.level;
        pointsEarned = this.calculatePowerupPoints(this.state.powerup.mergeCount, isMatching);

        // Upgrade car level if they match
        if (isMatching) {
          targetItem.level = Math.min(targetItem.level + 1, GameEngine.MAX_LEVEL);
        }

        // Check if powerup is complete immediately after the merge
        if (this.state.powerup.mergeCount >= GameEngine.POWERUP_REQUIRED_MERGES) {
          this.onPowerupSuccess?.();
          this.addBonusCars();
          this.state.powerup.active = false;
          // Add additional cars after successful powerup
          const numCars = Math.floor(Math.random() * 2) + 2; // 2-3 cars
          for (let i = 0; i < numCars; i++) {
            const level = Math.floor(Math.random() * 2) + 1; // Level 1-2 cars
            this.purchaseCar(level, true);
          }
        }
      } else if (targetItem.level === item.level) {
        // Normal merge outside powerup
        pointsEarned = targetItem.level * 50;
        targetItem.level = Math.min(targetItem.level + 1, GameEngine.MAX_LEVEL);
        this.addRandomItem();
        this.trySpawnPowerup();
      } else {
        return false; // Can't merge different levels outside powerup
      }

      this.state.score += pointsEarned;

      // Check for win condition
      if (targetItem.level === GameEngine.MAX_LEVEL) {
        this.state.won = true;
      }

      this.state.moves++;
      this.checkGameOver();
      return true;
    }

    // Just moving to an empty space
    item.x = x;
    item.y = y;
    this.state.moves++;
    this.checkGameOver();
    this.trySpawnPowerup();
    return true;
  }

  private calculatePowerupPoints(mergeCount: number, isMatching: boolean): number {
    // Points increase exponentially with each merge: 100, 200, 400 base points
    const basePoints = GameEngine.POWERUP_BASE_POINTS * Math.pow(2, mergeCount - 1);

    // If cars match, multiply by MATCHING_BONUS_MULTIPLIER
    return isMatching ? basePoints * GameEngine.MATCHING_BONUS_MULTIPLIER : basePoints;
  }

  private checkGameOver() {
    if (this.state.moves >= this.state.maxMoves && !this.state.won) {
      this.state.gameOver = true;
    }
  }

  updateAnimations() {
    this.state.items.forEach(item => {
      if (item.mergeAnimation) {
        item.mergeAnimation.progress += 0.1;
        if (item.mergeAnimation.progress >= 1) {
          delete item.mergeAnimation;
        }
      }
    });
  }

  getState(): GameState {
    return this.state;
  }

  getCarEmoji(level: number): string {
    return GameEngine.CAR_LEVELS[level - 1] || '🚗';
  }

  resetGame() {
    this.initGame();
  }

  getShopItems() {
    return GameEngine.SHOP_ITEMS;
  }

  private addInitialItems() {
    for (let i = 0; i < 3; i++) {
      this.addRandomItem();
    }
  }

  private addRandomItem() {
    const emptySpaces = [];
    for (let x = 0; x < this.state.gridSize; x++) {
      for (let y = 0; y < this.state.gridSize; y++) {
        if (!this.state.items.some(item => item.x === x && item.y === y)) {
          emptySpaces.push({ x, y });
        }
      }
    }

    if (emptySpaces.length === 0) {
      if (!this.hasValidMoves()) {
        this.state.gameOver = true;
      }
      return;
    }

    const pos = emptySpaces[Math.floor(Math.random() * emptySpaces.length)];
    // Randomly choose between level 1 and 2 for new items, with level 2 being less common
    const level = Math.random() < 0.8 ? 1 : 2;

    this.state.items.push({
      id: this.state.nextId++,
      level: level,
      x: pos.x,
      y: pos.y
    });
  }

  private hasValidMoves(): boolean {
    // Check for empty spaces
    if (this.state.items.length < this.state.gridSize * this.state.gridSize) {
      return true;
    }

    // Check for possible merges
    for (let i = 0; i < this.state.items.length; i++) {
      const item = this.state.items[i];
      const adjacentPositions = [
        { x: item.x + 1, y: item.y },
        { x: item.x - 1, y: item.y },
        { x: item.x, y: item.y + 1 },
        { x: item.x, y: item.y - 1 }
      ];

      for (const pos of adjacentPositions) {
        const adjacentItem = this.state.items.find(i => i.x === pos.x && i.y === pos.y);
        if (adjacentItem && adjacentItem.level === item.level) {
          return true;
        }
      }
    }

    return false;
  }
}