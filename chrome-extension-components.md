# Chrome Extension Game Components Adaptation Documentation

## Overview
This document describes the adaptations needed for game components to work in the Chrome extension environment. These changes ensure optimal performance and user experience within the constraints of a browser extension popup.

## Canvas Adaptation

### Size Optimization
The game canvas needs to be optimized for the popup environment:

```javascript
// In renderer.js or equivalent
resize() {
  // Optimize for popup dimensions
  const maxWidth = 360; // Chrome popup max width
  const maxHeight = 500; // Reasonable height for popup
  
  // Calculate optimal size maintaining aspect ratio
  const size = Math.min(maxWidth, maxHeight, 300); // Cap at 300px
  
  this.canvas.width = size;
  this.canvas.height = size;
  this.cellSize = size / 6;
}
```

### Performance Considerations
- Reduce animation frame rate if needed for better performance
- Optimize rendering for smaller canvas size
- Minimize memory usage for smoother popup experience

## Input Handler Adaptation

### Touch and Mouse Support
Ensure both touch and mouse events work in the popup:

```javascript
// In input.js or equivalent
setupEventListeners() {
  // Mouse events
  this.canvas.addEventListener("mousedown", this.handleStart.bind(this));
  window.addEventListener("mousemove", this.handleMove.bind(this));
  window.addEventListener("mouseup", this.handleEnd.bind(this));
  
  // Touch events with passive listeners for better performance
  this.canvas.addEventListener("touchstart", this.handleStart.bind(this), { passive: true });
  window.addEventListener("touchmove", this.handleMove.bind(this), { passive: true });
  window.addEventListener("touchend", this.handleEnd.bind(this), { passive: true });
}
```

## Game Engine Adaptation

### State Management
Optimize game state for popup environment:

```javascript
// In engine.js or equivalent
class GameEngine {
  // Reduce grid size if needed for better performance
  static readonly GRID_SIZE = 6; // Keep at 6x6 for familiar gameplay
  
  // Adjust moves limit for shorter play sessions
  static readonly MAX_MOVES = 30; // Reduced from 50 for quicker games
  
  // Optimize powerup timing for popup experience
  static readonly POWERUP_TIME = 5; // Keep at 5 seconds
}
```

## UI Component Adaptation

### Responsive Layout
Adapt UI components for the popup interface:

```html
<!-- In popup.html -->
<div id="game-container" class="compact-layout">
  <div id="game-header">
    <div class="score-section">
      <span class="score-label">Score:</span>
      <span id="score-value">0</span>
    </div>
    <div class="moves-section">
      <span class="moves-label">Moves:</span>
      <span id="moves-value">0/30</span>
    </div>
  </div>
  
  <div id="game-board">
    <canvas id="game-canvas"></canvas>
  </div>
  
  <div id="game-controls">
    <button id="reset-btn" class="compact-button">Reset</button>
  </div>
</div>
```

### CSS Adaptations
```css
/* In popup.css */
.compact-layout {
  width: 100%;
  max-width: 360px;
  padding: 10px;
}

#game-canvas {
  width: 100%;
  max-width: 300px;
  height: auto;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.compact-button {
  padding: 8px 12px;
  font-size: 14px;
  min-height: 32px;
}
```

## Storage Integration

### High Score Display
Adapt high score display for popup constraints:

```javascript
// In popup.js
function updateHighScores() {
  const scoresList = document.getElementById('scores-list');
  scoresList.innerHTML = '';
  
  storage.getTopScores().then(scores => {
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
  });
}
```

## Performance Optimizations

### Animation Frame Management
```javascript
// Efficient animation loop
function gameLoop() {
  // Update game state
  engine.update();
  
  // Render game
  renderer.render(engine.getState());
  
  // Schedule next frame
  if (!gameOver) {
    requestAnimationFrame(gameLoop);
  }
}

// Start loop
requestAnimationFrame(gameLoop);
```

### Memory Management
- Clean up event listeners when popup closes
- Cancel animation frames properly
- Clear timeouts and intervals

## Event Handling

### Popup Lifecycle Events
Handle popup open/close events:

```javascript
// When popup opens
window.addEventListener('load', () => {
  initializeGame();
});

// When popup closes
window.addEventListener('beforeunload', () => {
  cleanupGame();
});

function cleanupGame() {
  // Cancel animation frame
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
  
  // Remove event listeners
  // Clean up resources
}
```

## Implementation Notes

1. **Size Constraints**: All components must fit within Chrome's popup dimensions
2. **Performance**: Optimize for quick loading and smooth gameplay
3. **User Experience**: Maintain familiar gameplay while adapting to popup environment
4. **Resource Management**: Efficiently manage memory and CPU usage
5. **Cross-browser Compatibility**: Ensure compatibility with Chrome's extension environment

## Testing Considerations

1. Test on different screen sizes
2. Verify performance on lower-end devices
3. Check behavior when popup is opened/closed frequently
4. Validate localStorage persistence across browser sessions
5. Ensure touch and mouse interactions work correctly