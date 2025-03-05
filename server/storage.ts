import { users, type User, type InsertUser } from "@shared/schema";
import { gameScores, type GameScore, type InsertGameScore } from "@shared/schema";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getTopScores(): Promise<GameScore[]>;
  createScore(score: InsertGameScore): Promise<GameScore>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private scores: Map<number, GameScore>;
  currentId: number;

  constructor() {
    this.users = new Map();
    this.scores = new Map();
    this.currentId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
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