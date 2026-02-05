import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { existsSync } from "fs";
import type { OverlayFrame, Topic, SiteSettings } from "@shared/schema";

const router = Router();

// ============================================
// Configuration
// ============================================
const DATA_DIR = path.join(process.cwd(), "data");
const FRAMES_DIR = path.join(process.cwd(), "public", "frames");
const FRAMES_DATA_FILE = path.join(DATA_DIR, "frames.json");
const TOPICS_DATA_FILE = path.join(DATA_DIR, "topics.json");
const SETTINGS_DATA_FILE = path.join(DATA_DIR, "settings.json");

// Simple rate limiting for brute-force protection
const loginAttempts = new Map<string, { count: number; lastAttempt: number }>();
const MAX_ATTEMPTS = 5;
const LOCKOUT_TIME = 60000; // 1 minute

// Default site settings
const DEFAULT_SETTINGS: SiteSettings = {
  contact: {
    email: "contact@photobooth.com",
    phone: "0123 456 789",
    address: "Việt Nam",
  },
  social: {
    facebook: "https://facebook.com/photobooth",
    tiktok: "https://tiktok.com/@photobooth",
    instagram: "https://instagram.com/photobooth",
    zalo: "",
    telegram: "",
    youtube: "",
  },
  about: {
    title: "PhotoBooth Online",
    description: "Ứng dụng chụp ảnh thẻ và photo strip trực tuyến miễn phí.",
  },
  footer: {
    copyright: "© 2026 PhotoBooth Online. All rights reserved.",
    slogan: "Chụp ảnh đẹp, chia sẻ khoảnh khắc",
  },
  canvaTemplates: {
    template1x4: "",
    template2x2: "",
    template2x3: "",
  },
  createFrameGuide: {
    photopeaUrl: "https://www.photopea.com",
  },
  framePreview: {
    imageUrl: "",
  },
};

// Default topics
const DEFAULT_TOPICS: Topic[] = [
  { id: "all", name: "Tất Cả Danh Mục" },
  { id: "cartoon", name: "Frame Cartoon" },
  { id: "basic", name: "Frame Basic" },
  { id: "amazing", name: "Frame Amazing ⭐" },
  { id: "university", name: "Frame Đại Học" },
  { id: "idol", name: "Frame IDOL Hoạt Hoa" },
  { id: "event", name: "Frame Sự Kiện" },
  { id: "kpop", name: "Frame Chụp Cùng Idol" },
  { id: "cute", name: "Frame Cute" },
  { id: "vintage", name: "Frame Vintage" },
  { id: "custom", name: "Custom" },
];

// Ensure directories and files exist
async function ensureDirectories() {
  await fs.mkdir(FRAMES_DIR, { recursive: true });
  await fs.mkdir(DATA_DIR, { recursive: true });
  
  if (!existsSync(FRAMES_DATA_FILE)) {
    await fs.writeFile(FRAMES_DATA_FILE, "[]", "utf-8");
  }
  if (!existsSync(TOPICS_DATA_FILE)) {
    await fs.writeFile(TOPICS_DATA_FILE, JSON.stringify(DEFAULT_TOPICS, null, 2), "utf-8");
  }
  if (!existsSync(SETTINGS_DATA_FILE)) {
    await fs.writeFile(SETTINGS_DATA_FILE, JSON.stringify(DEFAULT_SETTINGS, null, 2), "utf-8");
  }
}
ensureDirectories();

// ============================================
// Multer Configuration for File Upload
// ============================================
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, FRAMES_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(7)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "image/png") {
      cb(null, true);
    } else {
      cb(new Error("Only PNG files are allowed"));
    }
  },
});

// Preview image upload allows more formats
const uploadPreviewImage = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PNG, JPG, and WebP files are allowed"));
    }
  },
});

// ============================================
// Admin Authentication Middleware
// ============================================
export function adminAuth(req: Request, res: Response, next: NextFunction) {
  const adminKey = req.headers["x-admin-key"] || req.query.key;
  const expectedKey = process.env.ADMIN_KEY;

  if (!expectedKey) {
    return res.status(500).json({ error: "Admin key not configured" });
  }

  if (adminKey !== expectedKey) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  next();
}

// Verify admin key endpoint with rate limiting
router.post("/verify", (req: Request, res: Response) => {
  const { key } = req.body;
  const expectedKey = process.env.ADMIN_KEY;
  const ip = req.ip || "unknown";

  // Check rate limiting
  const attempts = loginAttempts.get(ip);
  const now = Date.now();
  
  if (attempts && attempts.count >= MAX_ATTEMPTS) {
    const timeLeft = LOCKOUT_TIME - (now - attempts.lastAttempt);
    if (timeLeft > 0) {
      return res.status(429).json({ 
        error: "Too many attempts. Try again later.",
        retryAfter: Math.ceil(timeLeft / 1000)
      });
    }
    loginAttempts.delete(ip);
  }

  if (key === expectedKey) {
    loginAttempts.delete(ip);
    res.json({ success: true });
  } else {
    const current = loginAttempts.get(ip) || { count: 0, lastAttempt: now };
    loginAttempts.set(ip, { count: current.count + 1, lastAttempt: now });
    res.status(401).json({ error: "Invalid key" });
  }
});

// ============================================
// Helper Functions - Frames
// ============================================
async function readFrames(): Promise<OverlayFrame[]> {
  try {
    const data = await fs.readFile(FRAMES_DATA_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeFrames(frames: OverlayFrame[]): Promise<void> {
  await fs.writeFile(FRAMES_DATA_FILE, JSON.stringify(frames, null, 2), "utf-8");
}

// ============================================
// Helper Functions - Topics
// ============================================
async function readTopics(): Promise<Topic[]> {
  try {
    const data = await fs.readFile(TOPICS_DATA_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return DEFAULT_TOPICS;
  }
}

async function writeTopics(topics: Topic[]): Promise<void> {
  await fs.writeFile(TOPICS_DATA_FILE, JSON.stringify(topics, null, 2), "utf-8");
}

// ============================================
// Helper Functions - Settings
// ============================================
async function readSettings(): Promise<SiteSettings> {
  try {
    const data = await fs.readFile(SETTINGS_DATA_FILE, "utf-8");
    return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

async function writeSettings(settings: SiteSettings): Promise<void> {
  await fs.writeFile(SETTINGS_DATA_FILE, JSON.stringify(settings, null, 2), "utf-8");
}

// ============================================
// SETTINGS API - Public Routes
// ============================================

// GET /api/admin/settings - Get site settings (public)
router.get("/settings", async (_req: Request, res: Response) => {
  try {
    const settings = await readSettings();
    res.json(settings);
  } catch (error) {
    console.error("Error reading settings:", error);
    res.status(500).json({ error: "Failed to read settings" });
  }
});

// ============================================
// SETTINGS API - Admin Routes
// ============================================

// PUT /api/admin/settings - Update site settings
router.put("/settings", adminAuth, async (req: Request, res: Response) => {
  try {
    const currentSettings = await readSettings();
    const updatedSettings = { ...currentSettings, ...req.body };
    await writeSettings(updatedSettings);
    res.json(updatedSettings);
  } catch (error) {
    console.error("Error updating settings:", error);
    res.status(500).json({ error: "Failed to update settings" });
  }
});

// ============================================
// TOPIC API - Public Routes
// ============================================

// GET /api/admin/topics - Get all topics (public)
router.get("/topics", async (_req: Request, res: Response) => {
  try {
    const topics = await readTopics();
    res.json(topics);
  } catch (error) {
    console.error("Error reading topics:", error);
    res.status(500).json({ error: "Failed to read topics" });
  }
});

// ============================================
// TOPIC API - Admin Routes
// ============================================

// POST /api/admin/topics - Create new topic
router.post("/topics", adminAuth, async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Name is required" });
    }

    const topics = await readTopics();
    
    // Generate ID from name
    const id = name.toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, "-")
      .substring(0, 20);

    // Check if ID already exists
    if (topics.some(t => t.id === id)) {
      return res.status(400).json({ error: "Topic with similar name already exists" });
    }

    const newTopic: Topic = {
      id,
      name,
      description: description || "",
      createdAt: new Date().toISOString(),
    };

    topics.push(newTopic);
    await writeTopics(topics);

    res.status(201).json(newTopic);
  } catch (error) {
    console.error("Error creating topic:", error);
    res.status(500).json({ error: "Failed to create topic" });
  }
});

// PUT /api/admin/topics/:id - Update topic
router.put("/topics/:id", adminAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (id === "all") {
      return res.status(400).json({ error: "Cannot modify 'all' topic" });
    }

    const topics = await readTopics();
    const topicIndex = topics.findIndex(t => t.id === id);

    if (topicIndex === -1) {
      return res.status(404).json({ error: "Topic not found" });
    }

    topics[topicIndex] = {
      ...topics[topicIndex],
      name: name || topics[topicIndex].name,
      description: description !== undefined ? description : topics[topicIndex].description,
    };

    await writeTopics(topics);
    res.json(topics[topicIndex]);
  } catch (error) {
    console.error("Error updating topic:", error);
    res.status(500).json({ error: "Failed to update topic" });
  }
});

// DELETE /api/admin/topics/:id - Delete topic
router.delete("/topics/:id", adminAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (id === "all") {
      return res.status(400).json({ error: "Cannot delete 'all' topic" });
    }

    const topics = await readTopics();
    const topicIndex = topics.findIndex(t => t.id === id);

    if (topicIndex === -1) {
      return res.status(404).json({ error: "Topic not found" });
    }

    // Check if any frames use this topic
    const frames = await readFrames();
    const framesUsingTopic = frames.filter(f => f.category === id);
    
    if (framesUsingTopic.length > 0) {
      return res.status(400).json({ 
        error: `Cannot delete topic. ${framesUsingTopic.length} frames are using it.` 
      });
    }

    topics.splice(topicIndex, 1);
    await writeTopics(topics);

    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting topic:", error);
    res.status(500).json({ error: "Failed to delete topic" });
  }
});

// ============================================
// FRAME API - Public Routes
// ============================================

// GET /api/admin/frames - Get frames with optional filtering
router.get("/frames", async (req: Request, res: Response) => {
  try {
    const { layout, topic } = req.query;
    
    let frames = await readFrames();
    const topics = await readTopics();

    // Add topic name to each frame
    frames = frames.map(frame => ({
      ...frame,
      topicName: topics.find(t => t.id === frame.category)?.name || frame.category,
    }));

    // Filter by layout
    if (layout && layout !== "all") {
      frames = frames.filter(f => f.layout === layout);
    }

    // Filter by topic
    if (topic && topic !== "all") {
      frames = frames.filter(f => f.category === topic);
    }

    res.json(frames);
  } catch (error) {
    console.error("Error reading frames:", error);
    res.status(500).json({ error: "Failed to read frames" });
  }
});

// ============================================
// FRAME API - Admin Routes
// ============================================

// POST /api/admin/frames - Create new frame
router.post("/frames", adminAuth, upload.single("image"), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file uploaded" });
    }

    const { name, layout, category } = req.body;

    if (!name || !layout) {
      await fs.unlink(req.file.path);
      return res.status(400).json({ error: "Name and layout are required" });
    }

    const frames = await readFrames();
    const topics = await readTopics();
    
    const newFrame: OverlayFrame = {
      id: `frame-${Date.now()}`,
      name,
      imageUrl: `/frames/${req.file.filename}`,
      type: "overlay",
      layout: layout as OverlayFrame["layout"],
      category: category || "custom",
      topicName: topics.find(t => t.id === category)?.name || category,
      isActive: true,
      isFeatured: false,
    };

    frames.push(newFrame);
    await writeFrames(frames);

    res.status(201).json(newFrame);
  } catch (error) {
    console.error("Error creating frame:", error);
    res.status(500).json({ error: "Failed to create frame" });
  }
});

// PUT /api/admin/frames/:id - Update frame
router.put("/frames/:id", adminAuth, upload.single("image"), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, layout, category } = req.body;

    const frames = await readFrames();
    const frameIndex = frames.findIndex(f => f.id === id);

    if (frameIndex === -1) {
      if (req.file) await fs.unlink(req.file.path);
      return res.status(404).json({ error: "Frame not found" });
    }

    const oldFrame = frames[frameIndex];
    const topics = await readTopics();

    // If new image uploaded, delete old one
    if (req.file && oldFrame.imageUrl) {
      const oldPath = path.join(process.cwd(), "public", oldFrame.imageUrl);
      try {
        await fs.unlink(oldPath);
      } catch {
        // Ignore if file doesn't exist
      }
    }

    frames[frameIndex] = {
      ...oldFrame,
      name: name || oldFrame.name,
      layout: layout || oldFrame.layout,
      category: category || oldFrame.category,
      imageUrl: req.file ? `/frames/${req.file.filename}` : oldFrame.imageUrl,
      topicName: topics.find(t => t.id === (category || oldFrame.category))?.name,
    };

    await writeFrames(frames);
    res.json(frames[frameIndex]);
  } catch (error) {
    console.error("Error updating frame:", error);
    res.status(500).json({ error: "Failed to update frame" });
  }
});

// POST /api/admin/preview-image - Upload default preview image for frames
router.post("/preview-image", adminAuth, uploadPreviewImage.single("image"), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file uploaded" });
    }

    // Read current settings
    const settings = await readSettings();
    
    // Delete old preview image if exists
    if (settings.framePreview?.imageUrl) {
      const oldPath = path.join(process.cwd(), "public", settings.framePreview.imageUrl);
      try {
        await fs.unlink(oldPath);
      } catch {
        // Ignore if file doesn't exist
      }
    }

    // Update settings with new image URL
    settings.framePreview = {
      imageUrl: `/frames/${req.file.filename}`,
    };
    await writeSettings(settings);

    res.json({ imageUrl: settings.framePreview.imageUrl });
  } catch (error) {
    console.error("Error uploading preview image:", error);
    res.status(500).json({ error: "Failed to upload preview image" });
  }
});

// DELETE /api/admin/preview-image - Delete preview image
router.delete("/preview-image", adminAuth, async (_req: Request, res: Response) => {
  try {
    const settings = await readSettings();
    
    if (settings.framePreview?.imageUrl) {
      const filePath = path.join(process.cwd(), "public", settings.framePreview.imageUrl);
      try {
        await fs.unlink(filePath);
      } catch {
        // Ignore if file doesn't exist
      }
    }

    settings.framePreview = { imageUrl: "" };
    await writeSettings(settings);

    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting preview image:", error);
    res.status(500).json({ error: "Failed to delete preview image" });
  }
});

// DELETE /api/admin/frames/:id - Delete frame
router.delete("/frames/:id", adminAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const frames = await readFrames();
    const frameIndex = frames.findIndex(f => f.id === id);

    if (frameIndex === -1) {
      return res.status(404).json({ error: "Frame not found" });
    }

    const frame = frames[frameIndex];

    // Delete image file
    if (frame.imageUrl) {
      const filePath = path.join(process.cwd(), "public", frame.imageUrl);
      try {
        await fs.unlink(filePath);
      } catch {
        // Ignore if file doesn't exist
      }
    }

    frames.splice(frameIndex, 1);
    await writeFrames(frames);

    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting frame:", error);
    res.status(500).json({ error: "Failed to delete frame" });
  }
});

// ============================================
// FRAME API - Toggle & Batch Operations
// ============================================

// PATCH /api/admin/frames/:id/toggle-active - Toggle active status
router.patch("/frames/:id/toggle-active", adminAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const frames = await readFrames();
    const frameIndex = frames.findIndex(f => f.id === id);

    if (frameIndex === -1) {
      return res.status(404).json({ error: "Frame not found" });
    }

    // Toggle isActive (default to true if undefined)
    const currentActive = frames[frameIndex].isActive !== false;
    frames[frameIndex].isActive = !currentActive;

    await writeFrames(frames);
    res.json(frames[frameIndex]);
  } catch (error) {
    console.error("Error toggling frame active:", error);
    res.status(500).json({ error: "Failed to toggle frame active status" });
  }
});

// PATCH /api/admin/frames/:id/toggle-featured - Toggle featured status
router.patch("/frames/:id/toggle-featured", adminAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const frames = await readFrames();
    const frameIndex = frames.findIndex(f => f.id === id);

    if (frameIndex === -1) {
      return res.status(404).json({ error: "Frame not found" });
    }

    // Toggle isFeatured
    frames[frameIndex].isFeatured = !frames[frameIndex].isFeatured;

    await writeFrames(frames);
    res.json(frames[frameIndex]);
  } catch (error) {
    console.error("Error toggling frame featured:", error);
    res.status(500).json({ error: "Failed to toggle frame featured status" });
  }
});

// POST /api/admin/frames/batch-delete - Delete multiple frames
router.post("/frames/batch-delete", adminAuth, async (req: Request, res: Response) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: "No frame IDs provided" });
    }

    let frames = await readFrames();
    const framesToDelete = frames.filter(f => ids.includes(f.id));

    // Delete image files
    for (const frame of framesToDelete) {
      if (frame.imageUrl) {
        const filePath = path.join(process.cwd(), "public", frame.imageUrl);
        try {
          await fs.unlink(filePath);
        } catch {
          // Ignore if file doesn't exist
        }
      }
    }

    // Remove frames from list
    frames = frames.filter(f => !ids.includes(f.id));
    await writeFrames(frames);

    res.json({ success: true, deletedCount: framesToDelete.length });
  } catch (error) {
    console.error("Error batch deleting frames:", error);
    res.status(500).json({ error: "Failed to delete frames" });
  }
});

// POST /api/admin/frames/batch-update - Update multiple frames
router.post("/frames/batch-update", adminAuth, async (req: Request, res: Response) => {
  try {
    const { ids, updates } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: "No frame IDs provided" });
    }

    if (!updates || typeof updates !== "object") {
      return res.status(400).json({ error: "No updates provided" });
    }

    const frames = await readFrames();
    const topics = await readTopics();
    let updatedCount = 0;

    for (let i = 0; i < frames.length; i++) {
      if (ids.includes(frames[i].id)) {
        // Apply updates
        if (updates.category !== undefined) {
          frames[i].category = updates.category;
          frames[i].topicName = topics.find(t => t.id === updates.category)?.name || updates.category;
        }
        if (updates.isActive !== undefined) {
          frames[i].isActive = updates.isActive;
        }
        if (updates.isFeatured !== undefined) {
          frames[i].isFeatured = updates.isFeatured;
        }
        updatedCount++;
      }
    }

    await writeFrames(frames);
    res.json({ success: true, updatedCount });
  } catch (error) {
    console.error("Error batch updating frames:", error);
    res.status(500).json({ error: "Failed to update frames" });
  }
});

export default router;
