# Chrome Extension Storage Implementation Documentation

## Overview
This document describes the localStorage-based storage implementation for the Car Merge Game Chrome extension. This replaces the PostgreSQL database used in the web version with a client-side storage solution.

## Storage Interface Implementation

The new `LocalStorageStorage` class will implement the existing `IStorage` interface:

```typescript
export class LocalStorageStorage implements IStorage {
  private readonly STORAGE_KEY = 'carMergeGameScores';
  private readonly MAX_SCORES = 5;

  async getTopScores(): Promise<GameScore[]> {
    try {
      const scoresJson = localStorage.getItem(this.STORAGE_KEY);
      if (!scoresJson) {
        return this.getInitialScores();
      }
      
      const scores: GameScore[] = JSON.parse(scoresJson);
      return scores.sort((a, b) => b.score - a.score).slice(0, this.MAX_SCORES);
    } catch (error) {
      console.error('Error retrieving scores from localStorage:', error);
      return this.getInitialScores();
    }
  }

  async createScore(insertScore: InsertGameScore): Promise<GameScore> {
    try {
      const scores = await this.getTopScores();
      
      // Create new score with ID
      const newScore: GameScore = {
        ...insertScore,
        id: Date.now() // Use timestamp as unique ID
      };
      
      // Add new score and sort
      scores.push(newScore);
      scores.sort((a, b) => b.score - a.score);
      
      // Keep only top scores
      const topScores = scores.slice(0, this.MAX_SCORES);
      
      // Save to localStorage
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(topScores));
      
      return newScore;
    } catch (error) {
      console.error('Error saving score to localStorage:', error);
      throw error;
    }
  }

  private getInitialScores(): GameScore[] {
    return [
      { id: 1, playerName: "Turbo Tim", score: 2500 },
      { id: 2, playerName: "Racing Rachel", score: 2100 },
      { id: 3, playerName: "Speedy Sam", score: 1900 },
      { id: 4, playerName: "Drifting Dave", score: 1700 },
      { id: 5, playerName: "Cruising Chris", score: 1500 }
    ];
  }
}
```

## Key Features

### Data Persistence
- Uses `localStorage` for persistent data storage
- Data survives browser restarts
- No network requests required

### Error Handling
- Graceful fallback to initial scores if data is corrupted
- Comprehensive error logging for debugging

### Performance
- Efficient sorting and filtering of scores
- Minimal storage footprint

## Integration with Game Logic

The storage implementation will be integrated with the game through dependency injection:

```typescript
// In the game initialization
const storage = new LocalStorageStorage();
// Use storage for high score operations
```

## Data Structure

### GameScore Interface
```typescript
interface GameScore {
  id: number;
  playerName: string;
  score: number;
}
```

### Storage Format
Scores are stored as a JSON array in localStorage:
```json
[
  {"id": 1, "playerName": "Player1", "score": 1500},
  {"id": 2, "playerName": "Player2", "score": 1200}
]
```

## Implementation Notes

1. **ID Generation**: Uses timestamp-based IDs for simplicity
2. **Data Limit**: Maintains only top 5 scores to minimize storage usage
3. **Initial Data**: Provides default high scores for new users
4. **Error Recovery**: Falls back to initial scores if data corruption is detected
5. **Browser Compatibility**: Works with all modern browsers that support localStorage

## Migration from Database Storage

To migrate from the database implementation:

1. Replace `DatabaseStorage` with `LocalStorageStorage`
2. Remove API calls for score operations
3. Update UI components to work with localStorage
4. Test thoroughly to ensure data persistence works correctly