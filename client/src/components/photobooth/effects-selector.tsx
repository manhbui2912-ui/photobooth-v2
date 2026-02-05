import { Calendar, Sun, Circle, Film, Sparkles } from "lucide-react";
import { effects, type EffectId } from "@shared/schema";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ReactNode> = {
  Calendar: <Calendar className="w-4 h-4" />,
  Sun: <Sun className="w-4 h-4" />,
  Circle: <Circle className="w-4 h-4" />,
  Film: <Film className="w-4 h-4" />,
  Rainbow: <Sparkles className="w-4 h-4" />,
};

interface EffectsSelectorProps {
  selected: EffectId[];
  onToggle: (id: EffectId) => void;
}

export default function EffectsSelector({ selected, onToggle }: EffectsSelectorProps) {
  return (
    <div className="space-y-3">
      <p className="text-white/60 text-sm">
        Chọn các hiệu ứng (có thể chọn nhiều):
      </p>
      <div className="flex flex-wrap gap-2">
        {effects.map((effect) => {
          const isSelected = selected.includes(effect.id);
          
          return (
            <button
              key={effect.id}
              onClick={() => onToggle(effect.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-all",
                isSelected
                  ? "border-pink-500 bg-pink-500/20 text-white"
                  : "border-white/10 bg-white/5 text-white/70 hover-elevate"
              )}
              data-testid={`button-effect-${effect.id}`}
            >
              <span className="text-current">{iconMap[effect.iconName]}</span>
              <span className="text-sm font-medium">{effect.name}</span>
              
              {isSelected && (
                <div className="w-4 h-4 rounded-full bg-pink-500 flex items-center justify-center ml-1">
                  <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>
      
      {selected.length > 0 && (
        <p className="text-white/40 text-xs" data-testid="text-selected-effects">
          Đã chọn {selected.length} hiệu ứng
        </p>
      )}
    </div>
  );
}
