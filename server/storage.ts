import { type User, type InsertUser, type PhotoSession, type InsertPhotoSession } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Photo session methods
  createPhotoSession(session: InsertPhotoSession): Promise<PhotoSession>;
  getPhotoSession(id: string): Promise<PhotoSession | undefined>;
  getRecentSessions(limit: number): Promise<PhotoSession[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private photoSessions: Map<string, PhotoSession>;

  constructor() {
    this.users = new Map();
    this.photoSessions = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createPhotoSession(insertSession: InsertPhotoSession): Promise<PhotoSession> {
    const id = randomUUID();
    const photos = (insertSession.photos as string[] | undefined) ?? [];
    const effectsList = (insertSession.effects as string[] | undefined) ?? [];
    const session: PhotoSession = {
      id,
      photos,
      filter: insertSession.filter ?? "normal",
      effects: effectsList,
      frame: insertSession.frame ?? "classic",
      createdAt: new Date(),
    };
    this.photoSessions.set(id, session);
    return session;
  }

  async getPhotoSession(id: string): Promise<PhotoSession | undefined> {
    return this.photoSessions.get(id);
  }

  async getRecentSessions(limit: number): Promise<PhotoSession[]> {
    const sessions = Array.from(this.photoSessions.values());
    return sessions
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }
}

export const storage = new MemStorage();
