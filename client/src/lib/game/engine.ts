export interface GameItem {
  id: number;
  level: number;
  x: number;
  y: number;
  mergeAnimation?: {
    progress: number;
  };
}

export interface GameState {
  score: number;
  items: GameItem[];
  gridSize: number;
  nextId: number;
}

export class GameEngine {
  private state: GameState;
  static readonly GRID_SIZE = 6;

  // Car emojis for different levels
  static readonly CAR_LEVELS = ['🚗', '🚕', '🚙', '🚌', '🏎️', '🚓', '🚑', '🚒', '🚛'];

  constructor() {
    this.state = {
      score: 0,
      items: [],
      gridSize: GameEngine.GRID_SIZE,
      nextId: 1,
    };
    this.addInitialItems();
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
          emptySpaces.push({x, y});
        }
      }
    }

    if (emptySpaces.length === 0) return;

    const pos = emptySpaces[Math.floor(Math.random() * emptySpaces.length)];
    this.state.items.push({
      id: this.state.nextId++,
      level: 1,
      x: pos.x,
      y: pos.y
    });
  }

  moveItem(id: number, x: number, y: number): boolean {
    const item = this.state.items.find(i => i.id === id);
    if (!item) return false;

    // Check if the move is valid
    if (x < 0 || x >= this.state.gridSize || y < 0 || y >= this.state.gridSize) {
      return false;
    }

    const targetItem = this.state.items.find(i => i.x === x && i.y === y);
    if (targetItem) {
      if (targetItem.level === item.level) {
        // Start merge animation
        targetItem.mergeAnimation = { progress: 0 };
        // Remove the dragged item
        this.state.items = this.state.items.filter(i => i.id !== item.id);
        // Upgrade target item's level
        targetItem.level = Math.min(targetItem.level + 1, GameEngine.CAR_LEVELS.length);
        this.state.score += targetItem.level * 50; // Increased score reward
        this.addRandomItem();
        return true;
      }
      return false;
    }

    item.x = x;
    item.y = y;
    return true;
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
}