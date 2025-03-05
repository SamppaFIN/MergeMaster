import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertGameScoreSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/scores", async (req, res) => {
    const scoreData = insertGameScoreSchema.parse(req.body);
    const score = await storage.createScore(scoreData);
    res.json(score);
  });

  app.get("/api/scores", async (req, res) => {
    const scores = await storage.getTopScores();
    res.json(scores);
  });

  const httpServer = createServer(app);
  return httpServer;
}
