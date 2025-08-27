# Car Merge Game Chrome Extension

## Overview
This is a Chrome extension version of the Car Merge Game, a fun merge game where you combine cars to create ultimate vehicles. The extension allows you to play the game directly from your browser toolbar with high scores stored locally using Chrome's storage API.

## Features
- Play the complete Car Merge Game experience in a Chrome extension popup
- Drag and drop gameplay with touch and mouse support
- Special powerup system with timer
- High score tracking using localStorage
- Responsive design optimized for Chrome extension popup
- No internet connection required after installation

## Installation
1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions`
3. Enable "Developer mode" toggle
4. Click "Load unpacked" and select the `chrome-extension` directory
5. The extension will appear in your toolbar

## Usage
1. Click the extension icon in your Chrome toolbar
2. Play by dragging cars of the same type together to merge them
3. Try to create the ultimate vehicle (🚛) before running out of moves
4. Your high scores are automatically saved and displayed

## Technical Details
- Uses localStorage for persistent high score storage
- No external dependencies or network requests
- Optimized for Chrome extension environment
- Lightweight implementation (less than 500KB)

## Development
To modify the extension:
1. Edit the files in the `chrome-extension` directory
2. Reload the extension in `chrome://extensions`
3. Test changes by clicking the extension icon

## File Structure
```
chrome-extension/
├── manifest.json          # Extension definition
├── popup.html             # Main interface
├── popup.css              # Styling
├── popup.js               # Game coordination
├── icons/                 # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── game/                  # Game components
    ├── engine.js          # Game logic
    ├── renderer.js        # Canvas rendering
    ├── input.js           # User input handling
    └── storage.js         # localStorage implementation
```

## Limitations
- High scores are stored per browser profile
- Game state is not preserved between popup sessions
- No synchronization across devices

## Support
For issues or feature requests, please submit them through the project repository.