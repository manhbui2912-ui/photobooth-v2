import { layouts, type LayoutId } from "@shared/schema";
import { cn } from "@/lib/utils";

interface LayoutSelectorProps {
  selected: LayoutId;
  onSelect: (id: LayoutId) => void;
}

export default function LayoutSelector({ selected, onSelect }: LayoutSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-gray-700">Chọn Layout</h3>
      <div className="grid grid-cols-4 gap-2">
        {layouts.map((layout) => (
          <button
            key={layout.id}
            onClick={() => onSelect(layout.id)}
            className={cn(
              "flex flex-col items-center p-3 rounded-xl border-2 transition-all bg-white",
              selected === layout.id
                ? "border-pink-400 bg-pink-50"
                : "border-gray-200 hover:border-pink-200"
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
                      selected === layout.id ? "bg-pink-400" : "bg-gray-300"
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
                        selected === layout.id ? "bg-pink-400" : "bg-gray-300"
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
            <span className={cn(
              "text-xs font-medium",
              selected === layout.id ? "text-pink-600" : "text-gray-600"
            )}>
              {layout.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
