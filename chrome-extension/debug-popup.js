// Debug popup script for Chrome extension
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
  
  console.log('Getting DOM elements:', {
    canvas: !!canvas,
    scoreValue: !!scoreValue,
    movesValue: !!movesValue,
    maxMovesValue: !!maxMovesValue,
    resetButton: !!resetButton,
    gameStatus: !!gameStatus,
    scoresList: !!scoresList,
    submitScoreSection: !!submitScoreSection,
    playerNameInput: !!playerNameInput,
    submitScoreButton: !!submitScoreButton
  });
  
  console.log('Initializing game components');
  
  // Initialize game components
  try {
    engine = new GameEngine();
    console.log('Game engine initialized successfully');
  } catch (error) {
    console.error('Error initializing GameEngine:', error);
    return;
  }
  
  try {
    renderer = new GameRenderer(canvas);
    console.log('Renderer initialized successfully');
  } catch (error) {
    console.error('Error initializing GameRenderer:', error);
    return;
  }
  
  try {
    inputHandler = new InputHandler(canvas, engine, renderer);
    console.log('Input handler initialized successfully');
  } catch (error) {
    console.error('Error initializing InputHandler:', error);
    return;
  }
  
  // Set max moves display
  maxMovesValue.textContent = engine.state.maxMoves;
  
  // Set up event listeners
  if (resetButton) {
    resetButton.addEventListener('click', resetGame);
    console.log('Reset button event listener added');
  } else {
    console.error('Reset button not found');
  }
  
  if (submitScoreButton) {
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
    console.log('Submit score button event listener added');
  } else {
    console.error('Submit score button not found');
  }
  
  // Render shop items
  console.log('Rendering shop items...');
  renderShopItems();
  
  // Start game loop
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
  
  // Load initial high scores
  await updateHighScores();
  
  console.log('Popup initialization complete');
});

// Render shop items
function renderShopItems() {
  console.log('renderShopItems called');
  const shopItemsContainer = document.getElementById('shop-items');
  console.log('Shop items container:', shopItemsContainer);
  if (!shopItemsContainer) {
    console.error('Shop items container not found');
    return;
  }
  
  const shopItems = engine.getShopItems();
  const state = engine.getState();
  
  console.log('Shop items to render:', shopItems);
  console.log('Current state:', state);
  
  shopItemsContainer.innerHTML = '';
  
  shopItems.forEach((item, index) => {
    console.log(`Creating button for shop item ${index}:`, item);
    const button = document.createElement('button');
    button.className = 'shop-item';
    button.innerHTML = `
      <div class="shop-item-content">
        <span class="shop-item-emoji">${item.emoji}</span>
        <span class="shop-item-price">${item.price} pts</span>
      </div>
    `;
    
    // Disable button if player doesn't have enough points or game is over
    if (state.score < item.price || state.gameOver || state.won) {
      button.disabled = true;
      if (state.score < item.price) {
        button.classList.add('insufficient-funds');
      }
    }
    
    // Add click event listener with detailed logging
    button.addEventListener('click', () => {
      console.log('=== SHOP ITEM CLICKED ===');
      console.log('Item details:', item);
      console.log('Current score before purchase:', engine.getState().score);
      
      // Check if we can afford the item
      const canAfford = engine.getState().score >= item.price;
      console.log('Can afford item:', canAfford);
      
      if (canAfford) {
        console.log('Attempting to purchase car...');
        const purchaseResult = engine.purchaseCar(item.level);
        console.log('Purchase result:', purchaseResult);
        
        if (purchaseResult) {
          console.log('Purchase successful');
          // Log the state after purchase
          const newState = engine.getState();
          console.log('State after purchase:', newState);
          console.log('Items after purchase:', newState.items);
          
          // Update UI after purchase
          updateUI(newState);
          renderShopItems();
          // Force render the game board immediately
          renderer.render(newState);
          console.log('UI updated after purchase');
        } else {
          console.log('Purchase failed in engine');
          // Log why it failed
          const state = engine.getState();
          console.log('Purchase failure details:', {
            score: state.score,
            required: item.price,
            affordable: state.score >= item.price
          });
        }
      } else {
        console.log('Cannot afford item');
        // Log why it failed
        const state = engine.getState();
        console.log('Affordability details:', {
          score: state.score,
          required: item.price,
          affordable: state.score >= item.price
        });
      }
      console.log('=== END SHOP ITEM CLICK ===');
    });
    
    shopItemsContainer.appendChild(button);
    console.log(`Button ${index} added to container`);
  });
  
  console.log('Shop items rendered, container has', shopItemsContainer.children.length, 'children');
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
  console.log('updateUI called with state:', state);
  // Update score and moves
  if (document.getElementById('score-value')) {
    document.getElementById('score-value').textContent = state.score;
  }
  if (document.getElementById('moves-value')) {
    document.getElementById('moves-value').textContent = state.moves;
  }
  
  // Update game status
  const gameStatus = document.getElementById('game-status');
  if (gameStatus) {
    if (state.won) {
      gameStatus.textContent = '🎉 You won! You created the ultimate vehicle! 🚛';
      gameStatus.className = 'won';
    } else if (state.gameOver) {
      gameStatus.textContent = state.moves >= state.maxMoves 
        ? `Game Over! Out of moves. Final score: ${state.score}` 
        : 'Game Over!';
      gameStatus.className = 'game-over';
    } else {
      gameStatus.textContent = '';
      gameStatus.className = '';
    }
  }
  
  // Update shop items
  renderShopItems();
}

// Reset game
function resetGame() {
  console.log('Reset game called');
  try {
    if (engine) {
      engine.resetGame();
      
      // Reset UI
      const gameStatus = document.getElementById('game-status');
      if (gameStatus) {
        gameStatus.textContent = '';
        gameStatus.className = '';
      }
      
      const submitScoreSection = document.getElementById('submit-score');
      if (submitScoreSection) {
        submitScoreSection.classList.add('hidden');
      }
      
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
    if (scoresList) {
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
    }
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
  if (submitScoreSection) {
    submitScoreSection.classList.remove('hidden');
    
    // Focus on name input
    setTimeout(() => {
      const playerNameInput = document.getElementById('player-name');
      if (playerNameInput) {
        playerNameInput.focus();
      }
    }, 100);
  }
}

// Clean up when popup closes
window.addEventListener('beforeunload', () => {
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
});