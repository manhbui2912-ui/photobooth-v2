import { X, ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { type EffectId, type OverlayFrame, type Layout } from "@shared/schema";

interface PhotoStripProps {
  photos: string[];
  maxPhotos: number;
  filter: string;
  effects: EffectId[];
  frame: {
    id: string;
    name: string;
    borderColor: string;
    borderWidth: number;
  };
  overlayFrame?: OverlayFrame | null;
  layout?: Layout;
  onUpload: (index: number) => void;
  onRemove: (index: number) => void;
}

export default function PhotoStrip({
  photos,
  maxPhotos,
  filter,
  effects,
  frame,
  overlayFrame,
  layout,
  onUpload,
  onRemove,
}: PhotoStripProps) {
  // Use layout config or default to 1-column
  const cols = layout?.cols || 1;
  const rows = layout?.rows || maxPhotos;
  // Generate effect styles
  const getEffectStyles = (): React.CSSProperties => {
    const styles: React.CSSProperties = {};
    
    if (effects.includes("vignette")) {
      styles.boxShadow = "inset 0 0 100px 20px rgba(0,0,0,0.5)";
    }
    
    return styles;
  };

  // Generate effect overlays
  const renderEffectOverlays = () => {
    const overlays: React.ReactNode[] = [];

    if (effects.includes("grain")) {
      overlays.push(
        <div
          key="grain"
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          }}
        />
      );
    }

    if (effects.includes("lightleak")) {
      overlays.push(
        <div
          key="lightleak"
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            background: "linear-gradient(135deg, rgba(255,100,100,0.3) 0%, transparent 40%, rgba(255,200,100,0.3) 100%)",
          }}
        />
      );
    }

    if (effects.includes("chromatic")) {
      overlays.push(
        <div
          key="chromatic"
          className="absolute inset-0 opacity-20 pointer-events-none mix-blend-screen"
          style={{
            background: "linear-gradient(90deg, rgba(255,0,0,0.3) 0%, transparent 33%, rgba(0,255,0,0.3) 66%, rgba(0,0,255,0.3) 100%)",
          }}
        />
      );
    }

    return overlays;
  };

  // Current date for timestamp
  const getTimestamp = () => {
    const now = new Date();
    return now.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Determine grid dimensions based on layout
  const getGridClass = () => {
    if (cols === 2) {
      return "grid grid-cols-2 gap-2";
    }
    return "flex flex-col gap-2";
  };

  // Photo slot size based on layout
  const getPhotoSlotClass = () => {
    if (cols === 2) {
      return "relative w-24 h-24 bg-black/20 rounded-sm overflow-hidden group";
    }
    return "relative w-48 h-36 bg-black/20 rounded-sm overflow-hidden group";
  };

  return (
    <div className="flex flex-col items-center">
      {/* Photo Strip Container */}
      <div
        className="relative shadow-2xl"
        style={{
          backgroundColor: overlayFrame ? "transparent" : frame.borderColor,
          padding: overlayFrame ? "0" : `${frame.borderWidth}px`,
          borderRadius: "4px",
        }}
      >
        {/* Photos grid */}
        <div className="relative">
          <div className={getGridClass()} style={{ padding: overlayFrame ? "8px" : "0" }}>
            {Array.from({ length: maxPhotos }).map((_, index) => {
              const photo = photos[index];
              
              return (
                <div
                  key={index}
                  className={getPhotoSlotClass()}
                  style={getEffectStyles()}
                >
                  {photo ? (
                    <>
                      <img
                        src={photo}
                        alt={`Photo ${index + 1}`}
                        className="w-full h-full object-cover"
                        style={{ filter }}
                        data-testid={`img-photo-${index}`}
                      />
                      
                      {/* Effect overlays */}
                      {renderEffectOverlays()}

                      {/* Timestamp overlay */}
                      {effects.includes("timestamp") && (
                        <div className="absolute bottom-2 right-2 bg-black/50 px-2 py-0.5 rounded text-white text-xs font-mono">
                          {getTimestamp()}
                        </div>
                      )}

                      {/* Remove button */}
                      <button
                        onClick={() => onRemove(index)}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                        data-testid={`button-remove-photo-${index}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => onUpload(index)}
                      className="w-full h-full flex flex-col items-center justify-center text-white/40 hover:text-white/60 hover:bg-white/5 transition-colors"
                      data-testid={`button-upload-slot-${index}`}
                    >
                      <ImagePlus className="w-8 h-8 mb-1" />
                      <span className="text-xs">Ảnh {index + 1}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Overlay frame on top */}
          {overlayFrame && (
            <div className="absolute inset-0 pointer-events-none z-10">
              <img 
                src={overlayFrame.imageUrl} 
                alt={overlayFrame.name}
                className="w-full h-full object-contain"
              />
            </div>
          )}
        </div>

        {/* Branding (only when not using overlay frame) */}
        {!overlayFrame && (
          <div 
            className="text-center mt-2 pb-1"
            style={{ 
              color: frame.borderColor === "#1a1a1a" || frame.borderColor === "#9d4edd" ? "#ffffff" : "#333333" 
            }}
          >
            <p className="text-xs font-medium opacity-60">PhotoBooth</p>
            <p className="text-[10px] opacity-40">{getTimestamp()}</p>
          </div>
        )}
      </div>

      {/* Photo count indicator */}
      <div className="mt-4 flex items-center gap-1">
        {Array.from({ length: maxPhotos }).map((_, index) => (
          <div
            key={index}
            className={cn(
              "w-2 h-2 rounded-full transition-colors",
              index < photos.length ? "bg-pink-500" : "bg-white/20"
            )}
          />
        ))}
      </div>
      <p className="text-white/40 text-xs mt-1">
        {photos.length}/{maxPhotos} ảnh
      </p>
    </div>
  );
}
