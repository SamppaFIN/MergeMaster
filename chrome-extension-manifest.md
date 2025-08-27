# Chrome Extension Manifest Documentation

## Overview
This document describes the manifest.json file for the Car Merge Game Chrome extension. The manifest is the foundational file that defines the extension's metadata, permissions, and behavior.

## Manifest File Structure

```json
{
  "manifest_version": 3,
  "name": "Car Merge Game",
  "version": "1.0.0",
  "description": "A fun merge game where you combine cars to create ultimate vehicles. Play directly from your browser toolbar!",
  
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  },
  
  "action": {
    "default_popup": "popup.html",
    "default_title": "Play Car Merge Game"
  },
  
  "permissions": [
    "storage"
  ],
  
  "host_permissions": []
}
```

## Key Components Explained

### Manifest Version
- Uses Manifest V3, the latest Chrome extension format

### Extension Metadata
- **name**: Display name of the extension
- **version**: Version number following semantic versioning
- **description**: Brief description shown in the Chrome Web Store

### Icons
- Multiple icon sizes for different contexts:
  - 16px: Toolbar icon
  - 48px: Extension management page
  - 128px: Chrome Web Store

### Action Configuration
- **default_popup**: HTML file that opens when the extension icon is clicked
- **default_title**: Tooltip text shown on hover

### Permissions
- **storage**: Required for accessing Chrome's storage API for high scores

## Implementation Notes

1. The manifest must be placed in the root directory of the extension
2. All referenced files (popup.html, icons) must exist in the extension package
3. The storage permission allows for persistent high score storage across browser sessions