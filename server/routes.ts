import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { filters, effects, frames, layouts, insertPhotoSessionSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import framesRouter from "./frames";
import express from "express";
import path from "path";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Serve static files from public/frames
  app.use("/frames", express.static(path.join(process.cwd(), "public", "frames")));

  // Admin API routes
  app.use("/api/admin", framesRouter);

  // API routes - prefix all with /api

  // Get available filters
  app.get("/api/filters", (_req, res) => {
    res.json(filters);
  });

  // Get available effects
  app.get("/api/effects", (_req, res) => {
    res.json(effects);
  });

  // Get available static frames
  app.get("/api/frames", (_req, res) => {
    res.json(frames);
  });

  // Get custom uploaded frames (public endpoint)
  app.get("/api/custom-frames", async (_req, res) => {
    try {
      const fs = await import("fs/promises");
      const path = await import("path");
      const framesFile = path.join(process.cwd(), "data", "frames.json");
      const data = await fs.readFile(framesFile, "utf-8");
      res.json(JSON.parse(data));
    } catch {
      res.json([]);
    }
  });

  // Get available layouts
  app.get("/api/layouts", (_req, res) => {
    res.json(layouts);
  });

  // Save photo session (optional - for future gallery feature)
  app.post("/api/sessions", async (req, res) => {
    try {
      // Validate request body with Zod schema
      const parseResult = insertPhotoSessionSchema.safeParse(req.body);
      
      if (!parseResult.success) {
        const validationError = fromZodError(parseResult.error);
        return res.status(400).json({ error: validationError.message });
      }

      const session = await storage.createPhotoSession(parseResult.data);
      res.status(201).json(session);
    } catch (error) {
      console.error("Error saving session:", error);
      res.status(500).json({ error: "Failed to save session" });
    }
  });

  // Get recent sessions (optional - for future gallery feature)
  app.get("/api/sessions", async (_req, res) => {
    try {
      const sessions = await storage.getRecentSessions(10);
      res.json(sessions);
    } catch (error) {
      console.error("Error getting sessions:", error);
      res.status(500).json({ error: "Failed to get sessions" });
    }
  });

  // Get session by ID
  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getPhotoSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      console.error("Error getting session:", error);
      res.status(500).json({ error: "Failed to get session" });
    }
  });

  return httpServer;
}
