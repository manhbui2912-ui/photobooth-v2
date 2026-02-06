import { users, type User, type InsertUser, photoSessions, type PhotoSession, type InsertPhotoSession, customFrames, type CustomFrame, type InsertCustomFrame } from "@shared/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
const { Pool } = pg;
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Photo session methods
  createPhotoSession(session: InsertPhotoSession): Promise<PhotoSession>;
  getPhotoSession(id: string): Promise<PhotoSession | undefined>;
  getRecentSessions(limit: number): Promise<PhotoSession[]>;

  // Custom frames methods
  createCustomFrame(frame: InsertCustomFrame): Promise<CustomFrame>;
  getCustomFrames(): Promise<CustomFrame[]>;
}

export class DatabaseStorage implements IStorage {
  private pool: pg.Pool;
  private db: any;

  constructor() {
    this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
    this.db = drizzle(this.pool);
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await this.db.insert(users).values(insertUser).returning();
    return user;
  }

  async createPhotoSession(insertSession: InsertPhotoSession): Promise<PhotoSession> {
    const [session] = await this.db.insert(photoSessions).values(insertSession).returning();
    return session;
  }

  async getPhotoSession(id: string): Promise<PhotoSession | undefined> {
    const [session] = await this.db.select().from(photoSessions).where(eq(photoSessions.id, id));
    return session;
  }

  async getRecentSessions(limit: number): Promise<PhotoSession[]> {
    return await this.db.select().from(photoSessions).orderBy(desc(photoSessions.createdAt)).limit(limit);
  }

  async createCustomFrame(frame: InsertCustomFrame): Promise<CustomFrame> {
    const [newFrame] = await this.db.insert(customFrames).values(frame).returning();
    return newFrame;
  }

  async getCustomFrames(): Promise<CustomFrame[]> {
    return await this.db.select().from(customFrames).orderBy(desc(customFrames.createdAt));
  }
}

export const storage = new DatabaseStorage();
