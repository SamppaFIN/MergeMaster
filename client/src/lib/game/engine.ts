export interface GameItem {
  id: number;
  level: number;
  x: number;
  y: number;
  mergeAnimation?: {
    progress: number;
  };
}

export interface ShopItem {
  level: number;
  price: number;
  emoji: string;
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
}

export class GameEngine {
  private state!: GameState;
  static readonly GRID_SIZE = 6;
  static readonly MAX_MOVES = 50;

  // Car emojis for different levels
  static readonly CAR_LEVELS = ['🚗', '🚕', '🚙', '🚌', '🏎️', '🚓', '🚑', '🚒', '🚛'];
  static readonly MAX_LEVEL = GameEngine.CAR_LEVELS.length;

  // Shop items with their prices
  static readonly SHOP_ITEMS: ShopItem[] = [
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
      maxMoves: GameEngine.MAX_MOVES
    };
    this.addInitialItems();
  }

  private addInitialItems() {
    for (let i = 0; i < 3; i++) {
      this.addRandomItem();
    }
  }

  purchaseCar(level: number): boolean {
    const shopItem = GameEngine.SHOP_ITEMS.find(item => item.level === level);
    if (!shopItem || this.state.score < shopItem.price) {
      return false;
    }

    // Find empty space
    const emptySpaces = [];
    for (let x = 0; x < this.state.gridSize; x++) {
      for (let y = 0; y < this.state.gridSize; y++) {
        if (!this.state.items.some(item => item.x === x && item.y === y)) {
          emptySpaces.push({x, y});
        }
      }
    }

    if (emptySpaces.length === 0) {
      return false;
    }

    const pos = emptySpaces[Math.floor(Math.random() * emptySpaces.length)];
    this.state.score -= shopItem.price;
    this.state.items.push({
      id: this.state.nextId++,
      level: level,
      x: pos.x,
      y: pos.y
    });

    return true;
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

  moveItem(id: number, x: number, y: number): boolean {
    if (this.state.gameOver || this.state.won || this.state.moves >= this.state.maxMoves) return false;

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
        targetItem.level = Math.min(targetItem.level + 1, GameEngine.MAX_LEVEL);
        this.state.score += targetItem.level * 50; // Increased score reward

        // Check for win condition
        if (targetItem.level === GameEngine.MAX_LEVEL) {
          this.state.won = true;
        } else {
          this.addRandomItem();
        }
        this.state.moves++;
        this.checkGameOver();
        return true;
      }
      return false;
    }

    item.x = x;
    item.y = y;
    this.state.moves++;
    this.checkGameOver();
    return true;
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

  getShopItems(): ShopItem[] {
    return GameEngine.SHOP_ITEMS;
  }
}