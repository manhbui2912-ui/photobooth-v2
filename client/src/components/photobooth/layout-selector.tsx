import { layouts, type LayoutId } from "@shared/schema";
import { cn } from "@/lib/utils";

interface LayoutSelectorProps {
  selected: LayoutId;
  onSelect: (id: LayoutId) => void;
}

export default function LayoutSelector({ selected, onSelect }: LayoutSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-white/80">Số ảnh</h3>
      <div className="grid grid-cols-4 gap-2">
        {layouts.map((layout) => (
          <button
            key={layout.id}
            onClick={() => onSelect(layout.id)}
            className={cn(
              "flex flex-col items-center p-3 rounded-lg border-2 transition-all",
              selected === layout.id
                ? "border-pink-500 bg-pink-500/20"
                : "border-white/10 bg-white/5 hover-elevate"
            )}
            data-testid={`button-layout-${layout.id}`}
          >
            {/* Layout preview */}
            <div className="w-8 h-10 flex flex-col gap-0.5 mb-1">
              {layout.cols === 1 ? (
                // Vertical layout
                Array.from({ length: layout.rows }).map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex-1 rounded-sm",
                      selected === layout.id ? "bg-pink-400" : "bg-white/40"
                    )}
                  />
                ))
              ) : (
                // Grid layout (2x2)
                <div className="grid grid-cols-2 gap-0.5 w-full h-full">
                  {Array.from({ length: layout.photoCount }).map((_, i) => (
                    <div
                      key={i}
                      className={cn(
                        "rounded-sm",
                        selected === layout.id ? "bg-pink-400" : "bg-white/40"
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
            <span className="text-xs text-white/80">{layout.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
