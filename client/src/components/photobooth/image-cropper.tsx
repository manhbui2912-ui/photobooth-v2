import { useState, useRef, useCallback, useEffect } from "react";
import { ZoomIn, ZoomOut, Move, RotateCcw, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface ImageCropperProps {
  imageUrl: string;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (croppedImageUrl: string) => void;
  aspectRatio?: number;
}

export default function ImageCropper({
  imageUrl,
  isOpen,
  onClose,
  onConfirm,
  aspectRatio = 4 / 3,
}: ImageCropperProps) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  // Load image
  useEffect(() => {
    if (!imageUrl) return;
    
    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      // Reset position and scale
      setScale(1);
      setPosition({ x: 0, y: 0 });
    };
    img.src = imageUrl;
  }, [imageUrl]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  }, [position]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({
      x: touch.clientX - position.x,
      y: touch.clientY - position.y,
    });
  }, [position]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    
    setPosition({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y,
    });
  }, [isDragging, dragStart]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleReset = useCallback(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  const handleConfirm = useCallback(() => {
    if (!imageRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const containerRect = container.getBoundingClientRect();
    
    // Create canvas for cropping
    const canvas = document.createElement("canvas");
    const outputWidth = 400;
    const outputHeight = Math.round(outputWidth / aspectRatio);
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = imageRef.current;
    
    // Calculate the visible area of the image
    const containerWidth = containerRect.width;
    const containerHeight = containerRect.height;
    
    // Image dimensions after scaling
    const scaledWidth = img.width * scale;
    const scaledHeight = img.height * scale;
    
    // Calculate source rectangle (what part of original image to use)
    const srcX = (-position.x / scale) + ((containerWidth - scaledWidth) / 2 / scale);
    const srcY = (-position.y / scale) + ((containerHeight - scaledHeight) / 2 / scale);
    const srcWidth = containerWidth / scale;
    const srcHeight = containerHeight / scale;

    // Draw cropped image
    ctx.drawImage(
      img,
      Math.max(0, srcX),
      Math.max(0, srcY),
      Math.min(srcWidth, img.width),
      Math.min(srcHeight, img.height),
      0,
      0,
      outputWidth,
      outputHeight
    );

    const croppedUrl = canvas.toDataURL("image/jpeg", 0.9);
    onConfirm(croppedUrl);
  }, [scale, position, aspectRatio, onConfirm]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl bg-gray-900 border-gray-700 text-white">
        <DialogHeader>
          <DialogTitle>Cắt & Điều chỉnh ảnh</DialogTitle>
        </DialogHeader>

        {/* Image container */}
        <div
          ref={containerRef}
          className="relative w-full bg-black overflow-hidden cursor-move select-none"
          style={{ 
            aspectRatio: `${aspectRatio}`,
            touchAction: "none"
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {imageUrl && (
            <img
              src={imageUrl}
              alt="Crop preview"
              className="absolute max-w-none pointer-events-none"
              style={{
                transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                transformOrigin: "center center",
                left: "50%",
                top: "50%",
                marginLeft: "-50%",
                marginTop: "-50%",
              }}
              draggable={false}
            />
          )}
          
          {/* Crop area indicator */}
          <div className="absolute inset-0 border-2 border-dashed border-white/50 pointer-events-none">
            {/* Corner handles */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-white" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-white" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-white" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-white" />
          </div>
        </div>

        {/* Hint text */}
        <p className="text-center text-sm text-gray-400">
          Có thể kéo giãn, di chuyển vùng chọn để tùy chỉnh to nhỏ ảnh tùy ý và có thể zoom to, zoom nhỏ ảnh gốc
        </p>

        {/* Zoom control */}
        <div className="flex items-center gap-4 px-4">
          <ZoomOut className="w-4 h-4 text-gray-400" />
          <Slider
            value={[scale]}
            onValueChange={([value]) => setScale(value)}
            min={0.5}
            max={3}
            step={0.1}
            className="flex-1"
          />
          <ZoomIn className="w-4 h-4 text-gray-400" />
        </div>

        {/* Action buttons */}
        <div className="flex justify-center gap-3">
          <Button
            variant="outline"
            onClick={handleReset}
            className="border-gray-600"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          <Button
            variant="outline"
            onClick={onClose}
            className="border-gray-600"
          >
            Hủy
          </Button>
          <Button
            onClick={handleConfirm}
            className="bg-pink-500 hover:bg-pink-600"
            data-testid="button-confirm-crop"
          >
            <Check className="w-4 h-4 mr-2" />
            Xác nhận
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
