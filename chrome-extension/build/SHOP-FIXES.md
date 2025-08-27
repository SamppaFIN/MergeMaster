# Chrome Extension Shop Functionality Fixes

## Issues Identified and Fixed

### 1. Missing purchaseCar Method in Game Engine
**Problem**: The Chrome extension's game engine was missing the `purchaseCar` method that's available in the original game.

**Fix**: Added the `purchaseCar` method and `getShopItems` method to `chrome-extension/game/engine.js`:
```javascript
// Shop items with their prices
getShopItems() {
  return [
    { level: 1, price: 100, emoji: '🚗' },
    { level: 2, price: 300, emoji: '🚕' },
    { level: 3, price: 600, emoji: '🚙' },
    { level: 4, price: 1000, emoji: '🚌' },
    { level: 5, price: 2000, emoji: '🏎️' }
  ];
}

purchaseCar(level, isFree = false) {
  const shopItems = this.getShopItems();
  const shopItem = shopItems.find(item => item.level === level);
  if (!shopItem || (!isFree && this.state.score < shopItem.price)) {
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
```

### 2. Missing Shop Section in Popup HTML
**Problem**: The shop section was missing from the popup interface.

**Fix**: Added the shop section to `chrome-extension/popup.html`:
```html
<div id="shop">
  <h3>Shop</h3>
  <div id="shop-items"></div>
</div>
```

### 3. Missing Shop Functionality in Popup JavaScript
**Problem**: The popup JavaScript didn't have functions to render shop items or handle purchases.

**Fix**: Added the `renderShopItems` function to `chrome-extension/popup.js`:
```javascript
// Render shop items
function renderShopItems() {
  const shopItemsContainer = document.getElementById('shop-items');
  if (!shopItemsContainer) return;
  
  const shopItems = engine.getShopItems();
  const state = engine.getState();
  
  shopItemsContainer.innerHTML = '';
  
  shopItems.forEach(item => {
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
    
    button.addEventListener('click', () => {
      if (engine.purchaseCar(item.level)) {
        // Update UI after purchase
        updateUI(engine.getState());
        renderShopItems();
      }
    });
    
    shopItemsContainer.appendChild(button);
  });
}
```

Also updated the `updateUI` function to call `renderShopItems()`:
```javascript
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
  
  // Update shop items
  renderShopItems();
}
```

### 4. Missing CSS Styles for Shop
**Problem**: The shop items didn't have proper styling.

**Fix**: Added CSS styles to `chrome-extension/popup.css`:
```css
#shop {
  width: 100%;
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 10px;
}

#shop h3 {
  margin: 0 0 10px 0;
  text-align: center;
  color: #333;
}

#shop-items {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.shop-item {
  padding: 8px;
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  text-align: center;
  transition: all 0.2s ease;
}

.shop-item:hover:not(:disabled) {
  background-color: #e9ecef;
  transform: translateY(-2px);
}

.shop-item:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.shop-item.insufficient-funds {
  background-color: #fce8e6;
}

.shop-item-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.shop-item-emoji {
  font-size: 24px;
}

.shop-item-price {
  font-size: 12px;
  font-weight: bold;
  color: #5f6368;
}
```

## Testing Instructions

### Step 1: Reload the Extension
1. Open Chrome and navigate to `chrome://extensions`
2. Find the "Car Merge Game" extension
3. Click the "Reload" button

### Step 2: Test the Shop
1. Click the extension icon in the Chrome toolbar
2. The game popup should appear with a shop section below the game controls
3. You should see 5 shop items with car emojis and prices
4. Try clicking on items you can afford - they should be purchased and your score should decrease
5. Try clicking on items you can't afford - they should be disabled
6. After purchasing items, they should appear on the game board

### Expected Behavior
- Shop section appears between the game controls and game status
- 5 shop items are displayed with emojis and prices
- Items you can afford are clickable
- Items you can't afford are disabled with a different background color
- Purchasing items reduces your score
- Purchased items appear on the game board
- Shop items update when your score changes

## File Changes Summary

### Modified Files:
1. `chrome-extension/game/engine.js` - Added purchaseCar and getShopItems methods
2. `chrome-extension/popup.html` - Added shop section
3. `chrome-extension/popup.js` - Added renderShopItems function and updated updateUI
4. `chrome-extension/popup.css` - Added CSS styles for shop

### New Files:
1. `chrome-extension/shop-test.html` - Test file for shop functionality (not included in build)

## Verification
After applying these fixes, the Chrome extension should work correctly with:
- Proper shop section in the popup
- Functional shop items that can be purchased
- Visual feedback for affordable and unaffordable items
- Score updates when purchasing items
- Game board updates when purchasing items
- Proper styling of shop items

If you continue to experience issues, please check the console for specific error messages and refer to the debugging guide in `debug-test.html`.