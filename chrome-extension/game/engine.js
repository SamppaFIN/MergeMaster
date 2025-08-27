// Adapted Game Engine for Chrome Extension
class GameEngine {
  constructor() {
    this.state = {
      score: 0,
      items: [],
      gridSize: 6,
      nextId: 1,
      gameOver: false,
      won: false,
      moves: 0,
      maxMoves: 30, // Reduced for quicker games in popup
      powerup: {
        active: false,
        position: null,
        timeLeft: 0,
        mergeCount: 0
      },
      level: 1
    };
    
    this.CAR_LEVELS = ['🚗', '🚕', '🚙', '🚌', '🏎️', '🚓', '🚑', '🚒', '🚛'];
    this.MAX_LEVEL = this.CAR_LEVELS.length;
    this.POWERUP_TIME = 5;
    this.POWERUP_REQUIRED_MERGES = 3;
    this.POWERUP_SPAWN_CHANCE = 0.05;
    this.MATCHING_BONUS_MULTIPLIER = 3;
    
    this.initGame();
  }

  initGame() {
    this.state = {
      score: 0,
      items: [],
      gridSize: 6,
      nextId: 1,
      gameOver: false,
      won: false,
      moves: 0,
      maxMoves: 30,
      powerup: {
        active: false,
        position: null,
        timeLeft: 0,
        mergeCount: 0
      },
      level: 1
    };
    this.addInitialItems();
  }

  addInitialItems() {
    for (let i = 0; i < 3; i++) {
      this.addRandomItem();
    }
  }

  addRandomItem() {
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

  moveItem(id, x, y) {
    if (this.state.gameOver || this.state.won || this.state.moves >= this.state.maxMoves) return false;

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
        
        // Give bonus points if cars are the same type
        if (targetItem.level === item.level) {
          pointsEarned = targetItem.level * 50 * this.MATCHING_BONUS_MULTIPLIER;
          targetItem.level = Math.min(targetItem.level + 1, this.MAX_LEVEL);
        }

        if (this.state.powerup.mergeCount >= this.POWERUP_REQUIRED_MERGES) {
          this.addBonusCars();
          this.state.powerup.active = false;
        }
      } else if (targetItem.level === item.level) {
        // Normal merge outside powerup
        pointsEarned = targetItem.level * 50;
        
        // Upgrade the car
        targetItem.level = Math.min(targetItem.level + 1, this.MAX_LEVEL);
        
        this.addRandomItem();
        this.trySpawnPowerup();
      } else {
        return false; // Can't merge different levels outside powerup
      }

      this.state.score += pointsEarned;

      // Check for win condition
      if (targetItem.level === this.MAX_LEVEL) {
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

  trySpawnPowerup() {
    if (!this.state.powerup.active && Math.random() < this.POWERUP_SPAWN_CHANCE) {
      const emptySpaces = [];
      for (let x = 0; x < this.state.gridSize; x++) {
        for (let y = 0; y < this.state.gridSize; y++) {
          if (!this.state.items.some(item => item.x === x && item.y === y)) {
            emptySpaces.push({x, y});
          }
        }
      }

      if (emptySpaces.length > 0) {
        const pos = emptySpaces[Math.floor(Math.random() * emptySpaces.length)];
        this.state.powerup = {
          active: true,
          position: pos,
          timeLeft: this.POWERUP_TIME,
          mergeCount: 0
        };
      }
    }
  }

  updatePowerup(deltaTime) {
    if (this.state.powerup.active) {
      this.state.powerup.timeLeft -= deltaTime;

      if (this.state.powerup.timeLeft <= 0) {
        if (this.state.powerup.mergeCount < this.POWERUP_REQUIRED_MERGES) {
          this.state.gameOver = true;
        }
        this.state.powerup.active = false;
      }
    }
  }

  addBonusCars() {
    // Add 3 random high-level cars as bonus
    for (let i = 0; i < 3; i++) {
      const level = Math.floor(Math.random() * 3) + 3; // Levels 3-5
      this.addBonusCar(level);
    }
  }

  addBonusCar(level) {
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
    this.state.items.push({
      id: this.state.nextId++,
      level: level,
      x: pos.x,
      y: pos.y
    });

    return true;
  }

  checkGameOver() {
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

  getState() {
    return this.state;
  }

  getCarEmoji(level) {
    return this.CAR_LEVELS[level - 1] || '🚗';
  }

  resetGame() {
    this.initGame();
  }

  hasValidMoves() {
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
  
  // Shop functionality will be added here
}