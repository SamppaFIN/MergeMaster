import { gameScores, type GameScore, type InsertGameScore } from "@shared/schema";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getTopScores(): Promise<GameScore[]>;
  createScore(score: InsertGameScore): Promise<GameScore>;
}

export class MemStorage implements IStorage {
  private scores: Map<number, GameScore>;
  currentId: number;

  constructor() {
    this.scores = new Map();
    this.currentId = 1;
    this.addInitialScores();
  }

  private addInitialScores() {
    const initialScores = [
      { playerName: "Turbo Tim", score: 2500 },
      { playerName: "Racing Rachel", score: 2100 },
      { playerName: "Speedy Sam", score: 1900 },
      { playerName: "Drifting Dave", score: 1700 },
      { playerName: "Cruising Chris", score: 1500 }
    ];

    initialScores.forEach(score => {
      this.scores.set(this.currentId, { ...score, id: this.currentId });
      this.currentId++;
    });
  }

  async getTopScores(): Promise<GameScore[]> {
    return Array.from(this.scores.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }

  async createScore(insertScore: InsertGameScore): Promise<GameScore> {
    const id = this.currentId++;
    const score: GameScore = { ...insertScore, id };
    this.scores.set(id, score);
    return score;
  }
}

export const storage = new MemStorage();