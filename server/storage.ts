import { gameScores, type GameScore, type InsertGameScore } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getTopScores(): Promise<GameScore[]>;
  createScore(score: InsertGameScore): Promise<GameScore>;
}

// In-memory storage implementation (used only as fallback)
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

// Database storage implementation
export class DatabaseStorage implements IStorage {
  async getTopScores(): Promise<GameScore[]> {
    try {
      return await db.select()
        .from(gameScores)
        .orderBy(desc(gameScores.score))
        .limit(5);
    } catch (error) {
      console.error("Error fetching top scores from database:", error);
      throw error;
    }
  }

  async createScore(insertScore: InsertGameScore): Promise<GameScore> {
    try {
      const [score] = await db.insert(gameScores)
        .values(insertScore)
        .returning();
      return score;
    } catch (error) {
      console.error("Error creating score in database:", error);
      throw error;
    }
  }
}

// Export DatabaseStorage for persistent high scores
export const storage = new DatabaseStorage();