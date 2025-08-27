// Main popup script for Chrome extension
let engine, renderer, inputHandler, animationId, lastTime;
let storage;

// Initialize when popup loads
document.addEventListener('DOMContentLoaded', async () => {
  console.log('DOM content loaded');
  
  // Import storage
  storage = window.storage;
  
  // Check if storage is available
  if (!storage) {
    console.error('Storage not available');
    return;
  }
  
  console.log('Storage initialized');
  
  // Get DOM elements
  const canvas = document.getElementById('game-canvas');
  const scoreValue = document.getElementById('score-value');
  const movesValue = document.getElementById('moves-value');
  const maxMovesValue = document.getElementById('max-moves-value');
  const resetButton = document.getElementById('reset-button');
  const gameStatus = document.getElementById('game-status');
  const scoresList = document.getElementById('scores-list');
  const submitScoreSection = document.getElementById('submit-score');
  const playerNameInput = document.getElementById('player-name');
  const submitScoreButton = document.getElementById('submit-score-button');
  
  console.log('Initializing game components');
  
  // Initialize game components
  engine = new GameEngine();
  console.log('Game engine initialized');
  
  renderer = new GameRenderer(canvas);
  console.log('Renderer initialized');
  
  inputHandler = new InputHandler(canvas, engine, renderer);
  console.log('Input handler initialized');
  
  // Set max moves display
  maxMovesValue.textContent = engine.state.maxMoves;
  
  // Set up event listeners
  resetButton.addEventListener('click', resetGame);
  
  submitScoreButton.addEventListener('click', async () => {
    const playerName = playerNameInput.value.trim();
    if (playerName) {
      try {
        await storage.createScore({
          playerName: playerName,
          score: engine.state.score
        });
        
        // Hide submit form and show updated scores
        submitScoreSection.classList.add('hidden');
        await updateHighScores();
      } catch (error) {
        console.error('Error submitting score:', error);
      }
    }
  });
  
  // Initialize shop
  initializeShop();
  
  // Start game loop
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
  
  // Load initial high scores
  await updateHighScores();
});

// Shop functionality
const SHOP_ITEMS = [
  { level: 1, price: 100, emoji: '🚗' },
  { level: 2, price: 300, emoji: '🚕' },
  { level: 3, price: 600, emoji: '🚙' },
  { level: 4, price: 1000, emoji: '🚌' },
  { level: 5, price: 2000, emoji: '🏎️' }
];

function initializeShop() {
  console.log('Initializing shop...');
  const shopContainer = document.getElementById('shop-items');
  if (!shopContainer) {
    console.error('Shop container not found!');
    return;
  }
  
  // Clear existing content
  shopContainer.innerHTML = '';
  
  SHOP_ITEMS.forEach((item, index) => {
    console.log(`Creating shop button ${index} for ${item.emoji} (${item.price} pts)`);
    
    const button = document.createElement('button');
    button.className = 'shop-item';
    button.innerHTML = `${item.emoji} ${item.price}pts`;
    button.dataset.level = item.level;
    button.dataset.price = item.price;
    
    button.addEventListener('click', () => {
      console.log(`SHOP CLICK: Level ${item.level} car clicked!`);
      buyShopItem(item);
    });
    
    shopContainer.appendChild(button);
  });
  
  console.log('Shop initialized with', SHOP_ITEMS.length, 'items');
  updateShopButtons();
}

function updateShopButtons() {
  console.log('Updating shop buttons...');
  const currentScore = engine ? engine.getState().score : 0;
  console.log('Current score:', currentScore);
  
  const buttons = document.querySelectorAll('.shop-item');
  buttons.forEach((button, index) => {
    const price = parseInt(button.dataset.price);
    const canAfford = currentScore >= price;
    
    button.disabled = !canAfford;
    if (canAfford) {
      button.style.opacity = '1';
      console.log(`Item ${index} (${price}pts) - AFFORDABLE`);
    } else {
      button.style.opacity = '0.5';
      console.log(`Item ${index} (${price}pts) - TOO EXPENSIVE`);
    }
  });
}

function buyShopItem(item) {
  console.log('=== BUY SHOP ITEM ===');
  console.log('Item:', item);
  
  if (!engine) {
    console.error('Engine not available!');
    return;
  }
  
  const state = engine.getState();
  console.log('Current score:', state.score);
  console.log('Item price:', item.price);
  
  // Check if player can afford it
  if (state.score < item.price) {
    console.log('Cannot afford item!');
    return;
  }
  
  // Find empty space on grid
  const emptySpaces = [];
  for (let x = 0; x < state.gridSize; x++) {
    for (let y = 0; y < state.gridSize; y++) {
      const occupied = state.items.some(gridItem => gridItem.x === x && gridItem.y === y);
      if (!occupied) {
        emptySpaces.push({ x, y });
      }
    }
  }
  
  console.log('Empty spaces found:', emptySpaces.length);
  
  if (emptySpaces.length === 0) {
    console.log('Grid is full!');
    return;
  }
  
  // Pick random empty position
  const randomIndex = Math.floor(Math.random() * emptySpaces.length);
  const position = emptySpaces[randomIndex];
  console.log('Selected position:', position);
  
  // Deduct score
  engine.state.score -= item.price;
  console.log('Score after deduction:', engine.state.score);
  
  // Add new car to grid
  const newCar = {
    id: engine.state.nextId++,
    level: item.level,
    x: position.x,
    y: position.y
  };
  
  engine.state.items.push(newCar);
  console.log('New car added:', newCar);
  console.log('Total cars now:', engine.state.items.length);
  
  // Update UI immediately
  const newState = engine.getState();
  updateUI(newState);
  updateShopButtons();
  renderer.render(newState);
  
  console.log('=== PURCHASE COMPLETE ===');
}

// Game loop
function gameLoop(time) {
  if (!engine || !renderer) return;
  
  const deltaTime = (time - lastTime) / 1000;
  lastTime = time;
  
  // Update game state
  engine.updateAnimations();
  engine.updatePowerup(deltaTime);
  
  // Render game
  const state = engine.getState();
  console.log('Game loop - items count:', state.items.length);
  renderer.render(state);
  
  // Update UI
  updateUI(state);
  
  // Continue game loop
  if (!state.gameOver && !state.won) {
    animationId = requestAnimationFrame(gameLoop);
  }
}

// Update UI elements
function updateUI(state) {
  // Update score and moves
  document.getElementById('score-value').textContent = state.score;
  document.getElementById('moves-value').textContent = state.moves;
  
  // Update game status
  const gameStatus = document.getElementById('game-status');
  if (state.won) {
    gameStatus.textContent = '🎉 You won! You created the ultimate vehicle! 🚛';
    gameStatus.className = 'won';
    showScoreSubmission(state.score);
  } else if (state.gameOver) {
    gameStatus.textContent = state.moves >= state.maxMoves 
      ? `Game Over! Out of moves. Final score: ${state.score}` 
      : 'Game Over!';
    gameStatus.className = 'game-over';
    checkHighScore(state.score);
  } else {
    gameStatus.textContent = '';
    gameStatus.className = '';
  }
  
  // Update shop affordability
  updateShopButtons();
}

// Reset game
function resetGame() {
  console.log('Reset game called');
  try {
    if (engine) {
      engine.resetGame();
      
      // Reset UI
      document.getElementById('game-status').textContent = '';
      document.getElementById('game-status').className = '';
      document.getElementById('submit-score').classList.add('hidden');
      
      // Restart game loop
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      lastTime = performance.now();
      requestAnimationFrame(gameLoop);
    }
  } catch (error) {
    console.error('Error resetting game:', error);
  }
}

// Update high scores display
async function updateHighScores() {
  try {
    const scores = await storage.getTopScores();
    const scoresList = document.getElementById('scores-list');
    scoresList.innerHTML = '';
    
    scores.forEach((score, index) => {
      const li = document.createElement('li');
      li.className = 'score-item';
      li.innerHTML = `
        <span class="rank">${index + 1}.</span>
        <span class="player">${score.playerName}</span>
        <span class="points">${score.score}</span>
      `;
      scoresList.appendChild(li);
    });
  } catch (error) {
    console.error('Error updating high scores:', error);
  }
}

// Check if score is a high score
async function checkHighScore(score) {
  try {
    const scores = await storage.getTopScores();
    const lowestScore = scores.length > 0 ? scores[scores.length - 1].score : 0;
    
    if (scores.length < 5 || score > lowestScore) {
      showScoreSubmission(score);
    }
  } catch (error) {
    console.error('Error checking high score:', error);
  }
}

// Show score submission form
function showScoreSubmission(score) {
  const submitScoreSection = document.getElementById('submit-score');
  submitScoreSection.classList.remove('hidden');
  
  // Focus on name input
  setTimeout(() => {
    document.getElementById('player-name').focus();
  }, 100);
}

// Clean up when popup closes
window.addEventListener('beforeunload', () => {
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
});