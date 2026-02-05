import { type EffectId, type OverlayFrame, type Layout } from "@shared/schema";

interface RenderStripOptions {
  photos: string[];
  filter: string;
  effects: EffectId[];
  frame: {
    borderColor: string;
    borderWidth: number;
  };
  overlayFrame?: OverlayFrame | null;
  layout?: Layout;
}

export async function renderPhotoStrip(options: RenderStripOptions): Promise<string> {
  const { photos, filter, effects, frame, overlayFrame, layout } = options;
  
  // Layout configuration
  const cols = layout?.cols || 1;
  const rows = layout?.rows || photos.length;
  
  // Constants for the strip layout
  const photoWidth = cols === 2 ? 200 : 400;
  const photoHeight = cols === 2 ? 200 : 300;
  const padding = overlayFrame ? 10 : frame.borderWidth;
  const gap = 8;
  
  // Calculate canvas dimensions based on layout
  const canvasWidth = (photoWidth * cols) + (gap * (cols - 1)) + (padding * 2);
  const canvasHeight = (photoHeight * rows) + (gap * (rows - 1)) + (padding * 2) + (overlayFrame ? 0 : 60); // Extra for branding when no overlay
  
  // Create canvas
  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext("2d");
  
  if (!ctx) throw new Error("Could not get canvas context");
  
  // Draw frame background (only if not using overlay frame)
  if (!overlayFrame) {
    ctx.fillStyle = frame.borderColor;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  } else {
    // White background for overlay frames
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }
  
  // Load and draw each photo based on layout
  for (let i = 0; i < photos.length; i++) {
    const photo = photos[i];
    
    // Calculate position based on layout
    let x: number, y: number;
    if (cols === 2) {
      // 2x2 grid layout
      const col = i % cols;
      const row = Math.floor(i / cols);
      x = padding + (col * (photoWidth + gap));
      y = padding + (row * (photoHeight + gap));
    } else {
      // 1xN vertical layout
      x = padding;
      y = padding + (i * (photoHeight + gap));
    }
    
    // Create image element
    const img = await loadImage(photo);
    
    // Apply filter
    ctx.filter = filter;
    
    // Draw photo
    ctx.drawImage(img, x, y, photoWidth, photoHeight);
    
    // Reset filter
    ctx.filter = "none";
    
    // Apply effects
    applyEffects(ctx, x, y, photoWidth, photoHeight, effects);
  }
  
  // Draw timestamp if enabled
  if (effects.includes("timestamp")) {
    const now = new Date();
    const timestamp = now.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit", 
      year: "numeric",
    });
    
    for (let i = 0; i < photos.length; i++) {
      let x: number, y: number;
      if (cols === 2) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        x = padding + (col * (photoWidth + gap));
        y = padding + (row * (photoHeight + gap));
      } else {
        x = padding;
        y = padding + (i * (photoHeight + gap));
      }
      
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(x + photoWidth - 90, y + photoHeight - 24, 80, 18);
      
      ctx.fillStyle = "#ffffff";
      ctx.font = "12px monospace";
      ctx.textAlign = "right";
      ctx.fillText(timestamp, x + photoWidth - 15, y + photoHeight - 10);
    }
  }
  
  // Draw overlay frame on top if exists
  if (overlayFrame) {
    try {
      const overlayImg = await loadImage(overlayFrame.imageUrl);
      ctx.drawImage(overlayImg, 0, 0, canvasWidth, canvasHeight);
    } catch (err) {
      console.error("Failed to load overlay frame:", err);
    }
  } else {
    // Draw branding only when not using overlay
    const brandingY = canvasHeight - 50;
    const textColor = frame.borderColor === "#1a1a1a" || frame.borderColor === "#9d4edd" ? "#ffffff" : "#333333";
    
    ctx.fillStyle = textColor;
    ctx.font = "bold 14px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.globalAlpha = 0.6;
    ctx.fillText("PhotoBooth", canvasWidth / 2, brandingY + 15);
    
    ctx.font = "10px 'Plus Jakarta Sans', sans-serif";
    ctx.globalAlpha = 0.4;
    const now = new Date();
    ctx.fillText(now.toLocaleDateString("vi-VN"), canvasWidth / 2, brandingY + 30);
    ctx.globalAlpha = 1;
  }
  
  return canvas.toDataURL("image/jpeg", 0.95);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function applyEffects(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  effects: EffectId[]
) {
  // Vignette effect
  if (effects.includes("vignette")) {
    const gradient = ctx.createRadialGradient(
      x + width / 2,
      y + height / 2,
      Math.min(width, height) * 0.3,
      x + width / 2,
      y + height / 2,
      Math.max(width, height) * 0.7
    );
    gradient.addColorStop(0, "transparent");
    gradient.addColorStop(1, "rgba(0,0,0,0.5)");
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width, height);
  }
  
  // Light leak effect
  if (effects.includes("lightleak")) {
    const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
    gradient.addColorStop(0, "rgba(255,100,100,0.15)");
    gradient.addColorStop(0.4, "transparent");
    gradient.addColorStop(1, "rgba(255,200,100,0.15)");
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width, height);
  }
  
  // Grain effect (simplified for canvas)
  if (effects.includes("grain")) {
    const imageData = ctx.getImageData(x, y, width, height);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * 30;
      data[i] = Math.min(255, Math.max(0, data[i] + noise));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
    }
    
    ctx.putImageData(imageData, x, y);
  }
  
  // Chromatic aberration effect
  if (effects.includes("chromatic")) {
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.1;
    
    const gradient = ctx.createLinearGradient(x, y, x + width, y);
    gradient.addColorStop(0, "rgba(255,0,0,0.3)");
    gradient.addColorStop(0.33, "transparent");
    gradient.addColorStop(0.66, "rgba(0,255,0,0.3)");
    gradient.addColorStop(1, "rgba(0,0,255,0.3)");
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width, height);
    
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }
}

export function downloadImage(dataUrl: string, filename: string = "photobooth-strip.jpg") {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
