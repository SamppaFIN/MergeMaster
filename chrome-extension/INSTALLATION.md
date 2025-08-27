# Car Merge Game Chrome Extension Installation Guide

## Overview
This guide provides step-by-step instructions for installing and testing the Car Merge Game Chrome Extension on your local machine.

## Prerequisites
- Google Chrome browser (version 88 or later)
- Access to `chrome://extensions` page
- The extension files (already included in this repository)

## Installation Instructions

### Step 1: Download or Clone the Repository
If you haven't already, download or clone this repository to your local machine.

### Step 2: Open Chrome Extensions Page
1. Open Google Chrome
2. Navigate to `chrome://extensions` in the address bar
3. Alternatively, you can access this page through:
   - Menu (three dots) → More Tools → Extensions

### Step 3: Enable Developer Mode
1. In the top-right corner of the extensions page, toggle "Developer mode" to ON
2. You should now see additional options: "Load unpacked", "Pack extension", and "Update"

### Step 4: Load the Extension
1. Click the "Load unpacked" button
2. Navigate to the `chrome-extension/build` directory in this repository
3. Select the folder and click "Select Folder" (or "OK")

### Step 5: Verify Installation
1. The "Car Merge Game" extension should now appear in your list of extensions
2. You should see the extension icon in your Chrome toolbar
3. The extension details should show:
   - Name: Car Merge Game
   - Version: 1.0.0
   - Description: A fun merge game where you combine cars to create ultimate vehicles...

## Testing the Extension

### Basic Functionality Test
1. Click the extension icon in your Chrome toolbar
2. The game popup should appear with:
   - Game canvas (300x300px)
   - Score display
   - Moves counter
   - Reset button
   - High scores section

### Gameplay Test
1. Click and drag cars to move them around the grid
2. Drag similar cars together to merge them
3. Verify that:
   - Merging works correctly
   - Score increases appropriately
   - Moves counter increments
   - New cars appear after valid merges
   - Game over condition triggers after 30 moves
   - Win condition triggers when creating the ultimate vehicle (🚛)

### Powerup Test
1. Play until a powerup (⭐) appears on the grid
2. Merge any cars during the powerup period
3. Verify that:
   - Powerup timer counts down
   - Merge counter increments
   - Bonus cars appear after 3 merges
   - Game over occurs if 3 merges aren't made within the time limit

### High Score Test
1. Play a game and achieve a high score
2. When the game ends, enter your name in the submission form
3. Verify that:
   - Your score appears in the high scores list
   - Scores are sorted correctly (highest first)
   - Only the top 5 scores are displayed
   - Scores persist after closing and reopening the popup

### Reset Functionality Test
1. Click the "Reset Game" button at any time
2. Verify that:
   - Game state is reset
   - Score returns to 0
   - Moves counter resets
   - New cars appear on the grid

## Troubleshooting

### Common Issues and Solutions

#### Issue: Extension doesn't appear in toolbar
**Solution**: 
1. Check that the extension is enabled in `chrome://extensions`
2. Try restarting Chrome
3. Ensure you loaded the correct directory (`chrome-extension/build`)

#### Issue: Game doesn't render
**Solution**:
1. Check the JavaScript console for errors (right-click popup → Inspect → Console)
2. Verify all game files are present in the build directory
3. Reload the extension in `chrome://extensions`

#### Issue: High scores aren't saving
**Solution**:
1. Check that the "storage" permission is listed in the extension details
2. Verify localStorage is working by testing in the console:
   ```javascript
   localStorage.setItem('test', 'value');
   console.log(localStorage.getItem('test'));
   ```
3. Check for JavaScript errors in the console

#### Issue: Drag and drop not working
**Solution**:
1. Test both mouse and touch interactions
2. Check for JavaScript errors in the console
3. Verify the input handler is properly initialized

### Debugging Tips
1. **Console Logs**: Right-click the popup and select "Inspect" to open Developer Tools
2. **Reload Extension**: Click the reload icon next to the extension in `chrome://extensions`
3. **Error Details**: Check the "Errors" link in the extension card for detailed error information

## File Structure Verification
After successful installation, the extension should include these files:
```
build/
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
├── game/
│   ├── engine.js
│   ├── renderer.js
│   ├── input.js
│   └── storage.js
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── (documentation files)
```

## Performance Expectations
- Popup should load in under 1 second
- Game should maintain 60 FPS during normal gameplay
- Memory usage should remain stable during extended play
- No console errors during normal operation

## Next Steps
After successful installation and testing:
1. Enjoy playing the Car Merge Game from your browser toolbar!
2. Try to beat the high scores
3. Provide feedback or report issues through the project repository

## Support
For issues not covered in this guide, please:
1. Check the console for error messages
2. Verify all installation steps were followed correctly
3. Submit an issue through the project repository with:
   - Chrome version
   - Error messages
   - Steps to reproduce the issue