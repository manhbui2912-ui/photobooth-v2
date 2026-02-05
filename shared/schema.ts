import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Photo sessions table - stores completed photo strips
export const photoSessions = pgTable("photo_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  photos: jsonb("photos").$type<string[]>().notNull().default([]),
  filter: text("filter").notNull().default("normal"),
  effects: jsonb("effects").$type<string[]>().notNull().default([]),
  frame: text("frame").notNull().default("classic"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPhotoSessionSchema = createInsertSchema(photoSessions).omit({
  id: true,
  createdAt: true,
});

export type InsertPhotoSession = z.infer<typeof insertPhotoSessionSchema>;
export type PhotoSession = typeof photoSessions.$inferSelect;

// Filter types
export const filters = [
  { id: "normal", name: "Bình thường", cssFilter: "none" },
  { id: "mono", name: "Mono (Retro)", cssFilter: "sepia(0.3) contrast(1.1) brightness(1.05)" },
  { id: "bw", name: "Đen trắng", cssFilter: "grayscale(1)" },
  { id: "soft", name: "Mềm mại", cssFilter: "brightness(1.1) contrast(0.9) saturate(0.9)" },
  { id: "dazz-classic", name: "Dazz Classic", cssFilter: "contrast(1.1) saturate(1.2) sepia(0.1)" },
  { id: "dazz-instant", name: "Dazz Instant", cssFilter: "contrast(0.95) brightness(1.1) saturate(1.3) hue-rotate(5deg)" },
] as const;

export type FilterId = typeof filters[number]["id"];

// Effect types - icons are Lucide icon names
export const effects = [
  { id: "timestamp", name: "TimeStamp", iconName: "Calendar" },
  { id: "lightleak", name: "Light Leak", iconName: "Sun" },
  { id: "vignette", name: "Vignette", iconName: "Circle" },
  { id: "grain", name: "Grain", iconName: "Film" },
  { id: "chromatic", name: "Chromatic", iconName: "Rainbow" },
] as const;

export type EffectId = typeof effects[number]["id"];

// Basic frame types (simple border frames)
export const basicFrames = [
  { id: "classic", name: "Classic White", borderColor: "#ffffff", borderWidth: 12, type: "basic" as const },
  { id: "black", name: "Elegant Black", borderColor: "#1a1a1a", borderWidth: 12, type: "basic" as const },
  { id: "pink", name: "Sweet Pink", borderColor: "#ffc0cb", borderWidth: 12, type: "basic" as const },
  { id: "vintage", name: "Vintage Cream", borderColor: "#f5f5dc", borderWidth: 14, type: "basic" as const },
  { id: "neon", name: "Neon Purple", borderColor: "#9d4edd", borderWidth: 10, type: "basic" as const },
  { id: "minimal", name: "Minimal", borderColor: "#f8f8f8", borderWidth: 6, type: "basic" as const },
] as const;

// Site settings for admin management
export interface SiteSettings {
  contact: {
    email: string;
    phone: string;
    address: string;
  };
  social: {
    facebook: string;
    tiktok: string;
    instagram: string;
    zalo: string;
    telegram: string;
    youtube: string;
  };
  about: {
    title: string;
    description: string;
  };
  footer: {
    copyright: string;
    slogan: string;
  };
  canvaTemplates: {
    template1x4: string;
    template2x2: string;
    template2x3: string;
  };
  createFrameGuide: {
    photopeaUrl: string;
  };
  framePreview: {
    imageUrl: string; // Default preview image for frame display
  };
  feedbackImages?: {
    images: Array<{
      id: string;
      url: string;
      caption?: string;
      createdAt: string;
    }>;
  };
}

// Topic/Category types for organizing frames
export interface Topic {
  id: string;
  name: string;
  description?: string;
  createdAt?: string;
}

// Overlay frame types (PNG frames that overlay on photos)
export interface OverlayFrame {
  id: string;
  name: string;
  imageUrl: string;
  type: "overlay";
  layout: "1x2" | "1x3" | "1x4" | "2x2";
  category: string; // Topic ID
  topicName?: string; // For display purposes
  isActive?: boolean; // Frame active status (default: true)
  isFeatured?: boolean; // Featured frame (displayed first)
}

// Combined frame type
export type Frame = typeof basicFrames[number] | OverlayFrame;
export type FrameId = string;

// For backward compatibility
export const frames = basicFrames;

// Custom frames table for user uploads
export const customFrames = pgTable("custom_frames", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  imageUrl: text("image_url").notNull(),
  layout: text("layout").notNull().default("1x4"),
  category: text("category").notNull().default("custom"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCustomFrameSchema = createInsertSchema(customFrames).omit({
  id: true,
  createdAt: true,
});

export type InsertCustomFrame = z.infer<typeof insertCustomFrameSchema>;
export type CustomFrame = typeof customFrames.$inferSelect;

// Layout types
export const layouts = [
  { id: "1x2", name: "2 Ảnh", cols: 1, rows: 2, photoCount: 2 },
  { id: "1x3", name: "3 Ảnh", cols: 1, rows: 3, photoCount: 3 },
  { id: "1x4", name: "4 Ảnh", cols: 1, rows: 4, photoCount: 4 },
  { id: "2x2", name: "2x2 Grid", cols: 2, rows: 2, photoCount: 4 },
] as const;

export type LayoutId = typeof layouts[number]["id"];
export type Layout = typeof layouts[number];

// Users table (keeping original)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
