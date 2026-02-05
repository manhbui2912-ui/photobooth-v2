import { filters, type FilterId } from "@shared/schema";
import { cn } from "@/lib/utils";

interface FilterSelectorProps {
  selected: FilterId;
  onSelect: (id: FilterId) => void;
}

export default function FilterSelector({ selected, onSelect }: FilterSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-gray-700 dark:text-white/80">Bộ lọc màu</h3>
      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.id}
            onClick={() => onSelect(filter.id)}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-all border",
              selected === filter.id
                ? "bg-pink-100 text-pink-700 border-pink-300"
                : "bg-white text-gray-600 border-gray-200 hover:border-pink-200 hover:bg-pink-50"
            )}
            data-testid={`button-filter-${filter.id}`}
          >
            {filter.name}
          </button>
        ))}
      </div>
    </div>
  );
}
