import { filters, type FilterId } from "@shared/schema";
import { cn } from "@/lib/utils";

interface FilterSelectorProps {
  selected: FilterId;
  onSelect: (id: FilterId) => void;
}

export default function FilterSelector({ selected, onSelect }: FilterSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {filters.map((filter) => (
        <button
          key={filter.id}
          onClick={() => onSelect(filter.id)}
          className={cn(
            "relative p-3 rounded-lg border-2 transition-all",
            selected === filter.id
              ? "border-pink-500 bg-pink-500/20"
              : "border-white/10 bg-white/5 hover-elevate"
          )}
          data-testid={`button-filter-${filter.id}`}
        >
          {/* Filter preview */}
          <div
            className="w-full aspect-square rounded-md bg-gradient-to-br from-pink-300 via-purple-300 to-blue-300 mb-2"
            style={{ filter: filter.cssFilter }}
          />
          
          <span className={cn(
            "text-xs font-medium",
            selected === filter.id ? "text-white" : "text-white/70"
          )}>
            {filter.name}
          </span>

          {/* Selected indicator */}
          {selected === filter.id && (
            <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-pink-500 flex items-center justify-center">
              <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}
        </button>
      ))}
    </div>
  );
}
