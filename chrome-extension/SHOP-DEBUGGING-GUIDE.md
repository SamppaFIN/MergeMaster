# Chrome Extension Shop Functionality Debugging Guide

## Overview
This guide will help you debug the shop functionality in the Chrome extension. The issue is that purchased items are not appearing on the game board immediately after purchase.

## Debugging Steps

### 1. Enable Developer Tools
1. Open Chrome and navigate to `chrome://extensions`
2. Find the "Car Merge Game" extension
3. Click the "Reload" button
4. Click the "Inspect views" link next to the extension

### 2. Open Developer Console
1. In the popup window, right-click and select "Inspect"
2. Click on the "Console" tab

### 3. Test the Shop Functionality
1. Click the extension icon in the Chrome toolbar to open the popup
2. Set a high score for testing (e.g., 5000) by modifying the score in the console:
   ```javascript
   engine.state.score = 5000;
   document.getElementById('score-value').textContent = 5000;
   renderShopItems();
   ```
3. Try to purchase an item from the shop
4. Watch the console for log messages

### 4. Expected Console Output
When you click a shop item, you should see the following log messages in order:

1. "Shop item clicked:" with the item details
2. "Current score before purchase:" with the current score
3. "Can afford item:" with true/false
4. If the purchase is successful:
   - "purchaseCar called with:" with the level and isFree status
   - "Current state before purchase:" with the state details
   - "Shop items available:" with the list of shop items
   - "Found shop item:" with the specific item
   - "Empty spaces found:" with the count
   - "Empty spaces:" with the list of empty spaces
   - "Selected position:" with the chosen position
   - "Score after deduction:" with the updated score
   - "Creating new item:" with the new item details
   - "Items after adding new item:" with the updated items list
   - "Items count after purchase:" with the new count
   - "Purchase successful"
   - "State after purchase:" with the updated state
   - "Items after purchase:" with the items list
   - "UI updated after purchase"
   - "Renderer.render called with state:" with the state details
   - "Rendering item:" for each item being rendered

### 5. Common Issues and Solutions

#### Issue 1: "Shop item not found for level"
- **Cause**: The level parameter doesn't match any shop item
- **Solution**: Verify that the level parameter matches one of the shop items (1-5)

#### Issue 2: "Not enough score to purchase item"
- **Cause**: The player's score is less than the item price
- **Solution**: Increase the player's score or choose a cheaper item

#### Issue 3: "No empty spaces available"
- **Cause**: The game board is full
- **Solution**: Clear some items from the board or reset the game

#### Issue 4: "Purchase failed"
- **Cause**: One of the above issues or an unknown error
- **Solution**: Check the console for specific error messages

#### Issue 5: Items not rendering after purchase
- **Cause**: The renderer is not being called or there's an issue with the rendering code
- **Solution**: Check that "Renderer.render called with state:" appears in the console with the correct items

### 6. Manual Testing
If the automatic debugging doesn't reveal the issue, you can manually test the purchase process:

1. Open the console and run:
   ```javascript
   // Check current state
   console.log('Current state:', engine.getState());
   
   // Try to purchase a car
   const success = engine.purchaseCar(1); // Level 1 car
   console.log('Purchase success:', success);
   
   // Check state after purchase
   console.log('State after purchase:', engine.getState());
   
   // Force render
   renderer.render(engine.getState());
   ```

### 7. Additional Debugging
If you're still having issues, you can add more specific debugging:

1. Check the game board size:
   ```javascript
   console.log('Grid size:', engine.state.gridSize);
   console.log('Max items:', engine.state.gridSize * engine.state.gridSize);
   ```

2. Check the items on the board:
   ```javascript
   console.log('Items on board:', engine.state.items);
   ```

3. Check the renderer:
   ```javascript
   console.log('Canvas context:', renderer.ctx);
   console.log('Canvas size:', renderer.canvas.width, renderer.canvas.height);
   ```

## File Changes Summary
The following files have been updated with debugging code:
1. `chrome-extension/popup.js` - Added comprehensive logging to shop item click handler
2. `chrome-extension/game/engine.js` - Added detailed logging to purchaseCar method
3. `chrome-extension/game/renderer.js` - Added logging to render method

## Next Steps
After testing with this debugging guide:
1. If the issue is resolved, remove the debugging code and rebuild the extension
2. If the issue persists, provide the console output for further analysis
3. If you need additional help, please share the specific console messages you see

The debugging code will help identify exactly where the process is failing, whether it's in the purchase logic, the state update, or the rendering.