# 🚗 MergeMaster - Car Merge Game

A fun and addictive car merging game available in two versions: a full-stack web application and a Chrome browser extension.

## 🎮 Game Overview

MergeMaster is a puzzle game where players merge cars of the same level to create higher-level vehicles. Start with basic cars and work your way up to create the ultimate vehicle! The game features a shop system where players can purchase new cars using points earned through merging.

## 🚀 Available Versions

### 1. **Web Application** (Full-Stack)
- **Technology Stack**: React + TypeScript frontend, Node.js backend
- **Features**: 
  - Full-featured game with advanced UI components
  - Database integration for persistent high scores
  - Real-time multiplayer capabilities
  - Advanced animations and effects
- **Requirements**: Node.js server environment
- **Best for**: Full gaming experience with all features

### 2. **Chrome Extension** (Lightweight)
- **Technology Stack**: Vanilla JavaScript, HTML5 Canvas
- **Features**:
  - Popup-based gameplay
  - Local storage for scores
  - Shop system for purchasing cars
  - Compact UI optimized for browser extension
- **Requirements**: Chrome browser only
- **Best for**: Quick gaming sessions and easy access

## 📁 Project Structure

```
MergeMaster/
├── client/                 # React web app frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── lib/           # Game engine and utilities
│   │   └── pages/         # Application pages
├── server/                # Node.js backend
│   ├── db.ts             # Database configuration
│   ├── routes.ts         # API routes
│   └── storage.ts        # Data storage logic
├── chrome-extension/      # Browser extension version
│   ├── game/             # Game engine files
│   │   ├── engine.js     # Core game logic
│   │   ├── renderer.js   # Canvas rendering
│   │   ├── input.js      # User input handling
│   │   └── storage.js    # Local storage management
│   ├── popup.html        # Extension popup interface
│   ├── popup.js          # Extension main script
│   ├── popup.css         # Extension styling
│   └── manifest.json     # Extension configuration
├── shared/               # Shared code between versions
└── docs/                 # Documentation and guides
```

## 🛠️ Installation & Setup

### Web Application Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/SamppaFIN/MergeMaster.git
   cd MergeMaster
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your database configuration
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Access the game**
   - Open `http://localhost:3000` in your browser

### Chrome Extension Setup

1. **Navigate to extension directory**
   ```bash
   cd chrome-extension
   ```

2. **Install in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `chrome-extension` folder

3. **Play the game**
   - Click the extension icon in Chrome toolbar
   - Enjoy the game in the popup window!

## 🎯 Game Features

### Core Gameplay
- **Merge Mechanics**: Drag and drop cars of the same level to merge them
- **Progressive Levels**: 9 different car types from 🚗 to 🚛
- **Score System**: Earn points for successful merges
- **Move Limit**: Strategic gameplay with limited moves

### Shop System
- **Purchase Cars**: Buy new cars using earned points
- **Affordable Items**: Only items you can afford are enabled
- **Random Placement**: Purchased cars appear at random grid positions
- **Real-time Updates**: Shop updates based on current score

### Scoring & Progression
- **Level Multipliers**: Higher level merges give more points
- **Combo Bonuses**: Chain merges for bonus points
- **High Score Tracking**: Local leaderboards
- **Achievement System**: Unlock special rewards

## 🏗️ Development Story

### The Great Shop Feature Saga
This project has an interesting development story involving AI collaboration, debugging challenges, and lessons learned about systematic problem-solving.

**The Challenge**: Implementing a shop feature where users could click items to add them to the game grid.

**The Problem**: Multiple implementation attempts failed, leading to frustrated debugging sessions.

**The Solution**: A complete rewrite using systematic debugging principles:
1. Verify basic interactions first (click events)
2. Add extensive logging for visibility
3. Test incrementally rather than implementing complex solutions
4. Listen to user feedback and verify each step

**The Result**: A working shop system with proper affordability checks, score deduction, and immediate visual feedback.

> *"The best debugging story is not about clever solutions, but about simple steps that actually work."*

## 📚 Documentation

- **[AI Prison Prevention Protocol](docs/ai-prison-prevention.md)** - Development guidelines for systematic debugging
- **[User Communication Guide](docs/user-communication-guide.md)** - Best practices for reporting issues and requesting features
- **[Chrome Extension Development](docs/chrome-extension-guide.md)** - Technical details about the extension implementation
- **[Game Design Document](docs/game-design.md)** - Detailed game mechanics and design decisions

## 🤝 Contributing

We welcome contributions! Please read our development protocols:

1. **For Developers**: Follow the AI Prison Prevention Protocol for systematic debugging
2. **For Users**: Use the User Communication Guide for clear issue reporting
3. **For Features**: Provide detailed specifications with examples and expected behavior

### Development Principles
- **Verify First**: Always test basic functionality before adding complexity
- **Log Everything**: Use console.log for debugging visibility
- **Incremental Development**: Build and test one feature at a time
- **User Feedback**: Listen to and verify user reports

## 🎮 How to Play

### Web Version
1. Open the game in your browser
2. Drag cars of the same level to merge them
3. Earn points and use them in the shop
4. Try to create the ultimate vehicle (🚛)

### Extension Version
1. Click the extension icon in Chrome
2. Use mouse to drag and merge cars
3. Purchase new cars from the shop
4. Watch your score and try to beat your high score

## 🛡️ Technical Details

### Web Application
- **Frontend**: React 18 with TypeScript
- **Backend**: Node.js with Express
- **Database**: SQLite with Drizzle ORM
- **Styling**: Tailwind CSS
- **Build Tool**: Vite

### Chrome Extension
- **Manifest Version**: 3
- **Permissions**: Storage, activeTab
- **Content Security Policy**: Optimized for extension environment
- **Storage**: Chrome extension storage API

## 📊 Performance

- **Web App**: Full-featured with database persistence
- **Extension**: Lightweight, ~2MB total size
- **Compatibility**: Chrome 88+, modern browsers for web version
- **Load Time**: Extension popup loads in <100ms

## 🐛 Known Issues & Solutions

### Common Issues
1. **Shop items not appearing**: Check browser console for errors
2. **Game not loading**: Verify all files are properly loaded
3. **Score not saving**: Check storage permissions

### Debugging Tips
- Open browser developer tools (F12)
- Check console for error messages
- Verify extension permissions in Chrome
- Try reloading the extension

## 🏆 Achievements

- ✅ Working shop system with affordability checks
- ✅ Smooth drag-and-drop mechanics
- ✅ Cross-platform compatibility (web + extension)
- ✅ Systematic debugging methodology established
- ✅ Comprehensive documentation and user guides

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Claude AI** - For systematic debugging and development assistance
- **Chrome Extensions Team** - For excellent documentation and APIs
- **React Community** - For the robust frontend framework
- **All Beta Testers** - For patience during the "shop feature saga"

## 📞 Support

- **Issues**: Report bugs via GitHub Issues
- **Features**: Request features with detailed specifications
- **Questions**: Use GitHub Discussions

---

**Remember**: Good communication prevents AI prison sentences and saves development time! 🤖⚡

*Built with ❤️ and systematic debugging principles*
