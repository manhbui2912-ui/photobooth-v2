import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { existsSync } from "fs";
import archiver from "archiver";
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
  feedbackImages: {
    images: [],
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

    // Log the action
    await addLogEntry({
      user: "admin",
      action: "upload",
      frameId: newFrame.id,
      frameName: newFrame.name,
      details: `Layout: ${layout}, Category: ${category || "custom"}`,
    });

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

    // Log the action
    await addLogEntry({
      user: "admin",
      action: "edit",
      frameId: id,
      frameName: frames[frameIndex].name,
      details: `Đã cập nhật${req.file ? " (có ảnh mới)" : ""}`,
    });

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

// ============================================
// FEEDBACK IMAGES MANAGEMENT
// ============================================

// Configure multer for feedback images
const feedbackStorage = multer.diskStorage({
  destination: async (_req, _file, cb) => {
    const uploadDir = path.join(process.cwd(), "public", "feedback");
    try {
      await fs.mkdir(uploadDir, { recursive: true });
    } catch {
      // Directory might already exist
    }
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const ext = path.extname(file.originalname) || ".png";
    cb(null, `feedback-${uniqueSuffix}${ext}`);
  },
});

const uploadFeedback = multer({
  storage: feedbackStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// POST /api/admin/feedback-images - Upload feedback image
router.post("/feedback-images", adminAuth, uploadFeedback.single("image"), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file uploaded" });
    }

    const { caption } = req.body;
    const settings = await readSettings();
    
    if (!settings.feedbackImages) {
      settings.feedbackImages = { images: [] };
    }

    const newImage = {
      id: `feedback-${Date.now()}`,
      url: `/feedback/${req.file.filename}`,
      caption: caption || "",
      createdAt: new Date().toISOString(),
    };

    settings.feedbackImages.images.unshift(newImage);
    await writeSettings(settings);

    await addLogEntry({
      user: "admin",
      action: "upload",
      details: `Upload ảnh feedback: ${newImage.id}`,
    });

    res.status(201).json(newImage);
  } catch (error) {
    console.error("Error uploading feedback image:", error);
    res.status(500).json({ error: "Failed to upload feedback image" });
  }
});

// DELETE /api/admin/feedback-images/:id - Delete feedback image
router.delete("/feedback-images/:id", adminAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const settings = await readSettings();
    
    if (!settings.feedbackImages?.images) {
      return res.status(404).json({ error: "Image not found" });
    }

    const imageIndex = settings.feedbackImages.images.findIndex(img => img.id === id);
    if (imageIndex === -1) {
      return res.status(404).json({ error: "Image not found" });
    }

    const image = settings.feedbackImages.images[imageIndex];
    
    // Delete file
    if (image.url) {
      const filePath = path.join(process.cwd(), "public", image.url);
      try {
        await fs.unlink(filePath);
      } catch {
        // Ignore if file doesn't exist
      }
    }

    settings.feedbackImages.images.splice(imageIndex, 1);
    await writeSettings(settings);

    await addLogEntry({
      user: "admin",
      action: "delete",
      details: `Xóa ảnh feedback: ${id}`,
    });

    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting feedback image:", error);
    res.status(500).json({ error: "Failed to delete feedback image" });
  }
});

// GET /api/feedback-images - Public endpoint to get feedback images
router.get("/feedback-images", async (_req: Request, res: Response) => {
  try {
    const settings = await readSettings();
    res.json(settings.feedbackImages?.images || []);
  } catch (error) {
    console.error("Error getting feedback images:", error);
    res.status(500).json({ error: "Failed to get feedback images" });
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

    const deletedFrameName = frame.name;
    frames.splice(frameIndex, 1);
    await writeFrames(frames);

    // Log the action
    await addLogEntry({
      user: "admin",
      action: "delete",
      frameId: id,
      frameName: deletedFrameName,
    });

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

    // Log the action
    await addLogEntry({
      user: "admin",
      action: "toggle_active",
      frameId: id,
      frameName: frames[frameIndex].name,
      details: frames[frameIndex].isActive ? "Bật hiển thị" : "Tắt hiển thị",
    });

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

    // Log the action
    await addLogEntry({
      user: "admin",
      action: "toggle_featured",
      frameId: id,
      frameName: frames[frameIndex].name,
      details: frames[frameIndex].isFeatured ? "Bật nổi bật" : "Tắt nổi bật",
    });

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

    // Log the action
    await addLogEntry({
      user: "admin",
      action: "batch_delete",
      details: `Xóa ${framesToDelete.length} frames: ${framesToDelete.map(f => f.name).join(", ")}`,
    });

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

    // Log the action
    const updateDetails = [];
    if (updates.category) updateDetails.push(`Category: ${updates.category}`);
    if (updates.isActive !== undefined) updateDetails.push(`Active: ${updates.isActive}`);
    if (updates.isFeatured !== undefined) updateDetails.push(`Featured: ${updates.isFeatured}`);
    
    await addLogEntry({
      user: "admin",
      action: "batch_update",
      details: `Cập nhật ${updatedCount} frames. ${updateDetails.join(", ")}`,
    });

    res.json({ success: true, updatedCount });
  } catch (error) {
    console.error("Error batch updating frames:", error);
    res.status(500).json({ error: "Failed to update frames" });
  }
});

// ============================================
// STATS & ANALYTICS ENDPOINTS
// ============================================
const STATS_DATA_FILE = path.join(DATA_DIR, "stats.json");
const LOGS_DATA_FILE = path.join(DATA_DIR, "logs.json");

interface DailyStats {
  [date: string]: number;
}

interface FrameUsage {
  [frameId: string]: number;
}

interface StatsData {
  totalCaptures: number;
  dailyStats: DailyStats;
  frameUsage: FrameUsage;
}

interface LogEntry {
  id: string;
  user: string;
  action: "upload" | "edit" | "delete" | "batch_delete" | "batch_update" | "toggle_active" | "toggle_featured";
  frameId?: string;
  frameName?: string;
  details?: string;
  time: string;
}

// Helper to read/write stats
async function readStats(): Promise<StatsData> {
  try {
    const data = await fs.readFile(STATS_DATA_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return { totalCaptures: 0, dailyStats: {}, frameUsage: {} };
  }
}

async function writeStats(stats: StatsData): Promise<void> {
  await fs.writeFile(STATS_DATA_FILE, JSON.stringify(stats, null, 2), "utf-8");
}

// Helper to read/write logs
async function readLogs(): Promise<LogEntry[]> {
  try {
    const data = await fs.readFile(LOGS_DATA_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeLogs(logs: LogEntry[]): Promise<void> {
  await fs.writeFile(LOGS_DATA_FILE, JSON.stringify(logs, null, 2), "utf-8");
}

// Add log entry helper
async function addLogEntry(entry: Omit<LogEntry, "id" | "time">): Promise<void> {
  const logs = await readLogs();
  const newEntry: LogEntry = {
    id: `log-${Date.now()}`,
    ...entry,
    time: new Date().toISOString(),
  };
  logs.unshift(newEntry); // Add to beginning
  // Keep only last 1000 logs
  if (logs.length > 1000) logs.length = 1000;
  await writeLogs(logs);
}

// GET /stats - Get dashboard statistics
router.get("/stats", adminAuth, async (_req: Request, res: Response) => {
  try {
    const stats = await readStats();
    const frames = await readFrames();
    
    // Calculate additional stats
    const totalFrames = frames.length;
    const activeFrames = frames.filter(f => f.isActive !== false).length;
    const featuredFrames = frames.filter(f => f.isFeatured === true).length;
    
    // Get top used frames
    const frameUsageArray = Object.entries(stats.frameUsage)
      .map(([id, count]) => {
        const frame = frames.find(f => f.id === id);
        return { id, name: frame?.name || id, count };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    
    // Get last 30 days stats
    const last30Days: { date: string; captures: number }[] = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      last30Days.push({
        date: dateStr,
        captures: stats.dailyStats[dateStr] || 0,
      });
    }
    
    res.json({
      totalCaptures: stats.totalCaptures,
      totalFrames,
      activeFrames,
      featuredFrames,
      topFrames: frameUsageArray,
      dailyStats: last30Days,
      estimatedOnlineUsers: Math.floor(Math.random() * 10) + 1, // Placeholder
    });
  } catch (error) {
    console.error("Error getting stats:", error);
    res.status(500).json({ error: "Failed to get stats" });
  }
});

// POST /stats/capture - Record a capture
router.post("/stats/capture", async (req: Request, res: Response) => {
  try {
    const { frameId } = req.body;
    const stats = await readStats();
    
    // Increment total captures
    stats.totalCaptures++;
    
    // Increment daily stats
    const today = new Date().toISOString().split("T")[0];
    stats.dailyStats[today] = (stats.dailyStats[today] || 0) + 1;
    
    // Increment frame usage
    if (frameId) {
      stats.frameUsage[frameId] = (stats.frameUsage[frameId] || 0) + 1;
    }
    
    await writeStats(stats);
    res.json({ success: true });
  } catch (error) {
    console.error("Error recording capture:", error);
    res.status(500).json({ error: "Failed to record capture" });
  }
});

// GET /logs - Get activity logs
router.get("/logs", adminAuth, async (req: Request, res: Response) => {
  try {
    const { limit = "100", offset = "0", action } = req.query;
    let logs = await readLogs();
    
    // Filter by action if specified
    if (action && typeof action === "string") {
      logs = logs.filter(log => log.action === action);
    }
    
    const total = logs.length;
    const paginatedLogs = logs.slice(Number(offset), Number(offset) + Number(limit));
    
    res.json({ logs: paginatedLogs, total });
  } catch (error) {
    console.error("Error getting logs:", error);
    res.status(500).json({ error: "Failed to get logs" });
  }
});

// DELETE /logs - Clear logs
router.delete("/logs", adminAuth, async (_req: Request, res: Response) => {
  try {
    await writeLogs([]);
    res.json({ success: true });
  } catch (error) {
    console.error("Error clearing logs:", error);
    res.status(500).json({ error: "Failed to clear logs" });
  }
});

// ============================================
// BACKUP ENDPOINTS
// ============================================

// GET /backup/download - Download backup ZIP
router.get("/backup/download", adminAuth, async (_req: Request, res: Response) => {
  try {
    const archive = archiver("zip", { zlib: { level: 9 } });
    
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename=photobooth-backup-${Date.now()}.zip`);
    
    archive.pipe(res);
    
    // Add data files
    archive.file(FRAMES_DATA_FILE, { name: "data/frames.json" });
    archive.file(TOPICS_DATA_FILE, { name: "data/topics.json" });
    archive.file(SETTINGS_DATA_FILE, { name: "data/settings.json" });
    archive.file(STATS_DATA_FILE, { name: "data/stats.json" });
    archive.file(LOGS_DATA_FILE, { name: "data/logs.json" });
    
    // Add frames folder
    archive.directory(FRAMES_DIR, "frames");
    
    await archive.finalize();
  } catch (error) {
    console.error("Error creating backup:", error);
    res.status(500).json({ error: "Failed to create backup" });
  }
});

// GET /backup/info - Get backup info
router.get("/backup/info", adminAuth, async (_req: Request, res: Response) => {
  try {
    const frames = await readFrames();
    const stats = await fs.stat(FRAMES_DIR);
    
    // Calculate total size of frames folder
    let totalSize = 0;
    const files = await fs.readdir(FRAMES_DIR);
    for (const file of files) {
      const fileStat = await fs.stat(path.join(FRAMES_DIR, file));
      totalSize += fileStat.size;
    }
    
    res.json({
      frameCount: frames.length,
      imageCount: files.length,
      totalSize: totalSize,
      lastModified: stats.mtime,
    });
  } catch (error) {
    console.error("Error getting backup info:", error);
    res.status(500).json({ error: "Failed to get backup info" });
  }
});

// ============================================
// FRAME BUILDER ENDPOINTS
// ============================================

// POST /builder/save - Save frame from builder
router.post("/builder/save", adminAuth, upload.single("image"), async (req: Request, res: Response) => {
  try {
    const { name, layout, category } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }
    
    const frames = await readFrames();
    const topics = await readTopics();
    
    const newFrame: OverlayFrame = {
      id: `frame-${Date.now()}`,
      name: name || "Builder Frame",
      imageUrl: `/frames/${req.file.filename}`,
      type: "overlay",
      layout: layout || "1x4",
      category: category || "custom",
      topicName: topics.find(t => t.id === category)?.name || "Custom",
      isActive: true,
      isFeatured: false,
    };
    
    frames.push(newFrame);
    await writeFrames(frames);
    
    // Log the action
    await addLogEntry({
      user: "admin",
      action: "upload",
      frameId: newFrame.id,
      frameName: newFrame.name,
      details: "Created from Frame Builder",
    });
    
    res.json({ success: true, frame: newFrame });
  } catch (error) {
    console.error("Error saving builder frame:", error);
    res.status(500).json({ error: "Failed to save frame" });
  }
});

export default router;
