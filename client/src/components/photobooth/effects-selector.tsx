import { Clock, Sparkles, Circle, Film, Droplets, Check } from "lucide-react";
import { effects, type EffectId } from "@shared/schema";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ReactNode> = {
  Calendar: <Clock className="w-3.5 h-3.5" />,
  Sun: <Sparkles className="w-3.5 h-3.5" />,
  Circle: <Circle className="w-3.5 h-3.5" />,
  Film: <Film className="w-3.5 h-3.5" />,
  Rainbow: <Droplets className="w-3.5 h-3.5" />,
};

interface EffectsSelectorProps {
  selected: EffectId[];
  onToggle: (id: EffectId) => void;
}

export default function EffectsSelector({ selected, onToggle }: EffectsSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-gray-700 dark:text-white/80">
        Hiệu ứng <span className="text-gray-400 font-normal">(Chụp Xong Sẽ Thấy Hiệu Ứng)</span>
      </h3>
      <div className="flex flex-wrap gap-2">
        {effects.map((effect) => {
          const isSelected = selected.includes(effect.id);
          
          return (
            <button
              key={effect.id}
              onClick={() => onToggle(effect.id)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all border",
                isSelected
                  ? "bg-pink-100 text-pink-700 border-pink-300"
                  : "bg-white text-gray-600 border-gray-200 hover:border-pink-200 hover:bg-pink-50"
              )}
              data-testid={`button-effect-${effect.id}`}
            >
              <div
                className={cn(
                  "h-4 w-4 rounded border-2 flex items-center justify-center",
                  isSelected ? "border-pink-500 bg-pink-500" : "border-gray-300 bg-white"
                )}
              >
                {isSelected && <Check className="w-3 h-3 text-white" />}
              </div>
              <span className="text-current">{iconMap[effect.iconName]}</span>
              <span>{effect.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
