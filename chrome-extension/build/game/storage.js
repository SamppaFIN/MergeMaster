// LocalStorage storage implementation for Chrome extension
class LocalStorageStorage {
  constructor() {
    this.STORAGE_KEY = 'carMergeGameScores';
    this.MAX_SCORES = 5;
  }

  async getTopScores() {
    try {
      const scoresJson = localStorage.getItem(this.STORAGE_KEY);
      if (!scoresJson) {
        return this.getInitialScores();
      }
      
      const scores = JSON.parse(scoresJson);
      return scores.sort((a, b) => b.score - a.score).slice(0, this.MAX_SCORES);
    } catch (error) {
      console.error('Error retrieving scores from localStorage:', error);
      return this.getInitialScores();
    }
  }

  async createScore(insertScore) {
    try {
      const scores = await this.getTopScores();
      
      // Create new score with ID
      const newScore = {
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

  getInitialScores() {
    return [
      { id: 1, playerName: "Turbo Tim", score: 2500 },
      { id: 2, playerName: "Racing Rachel", score: 2100 },
      { id: 3, playerName: "Speedy Sam", score: 1900 },
      { id: 4, playerName: "Drifting Dave", score: 1700 },
      { id: 5, playerName: "Cruising Chris", score: 1500 }
    ];
  }
}

// Export storage instance to global scope
window.storage = new LocalStorageStorage();