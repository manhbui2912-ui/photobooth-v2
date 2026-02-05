import { frames, type FrameId } from "@shared/schema";
import { cn } from "@/lib/utils";

interface FrameSelectorProps {
  selected: FrameId;
  onSelect: (id: FrameId) => void;
}

export default function FrameSelector({ selected, onSelect }: FrameSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {frames.map((frame) => (
        <button
          key={frame.id}
          onClick={() => onSelect(frame.id)}
          className={cn(
            "relative p-3 rounded-lg border-2 transition-all",
            selected === frame.id
              ? "border-pink-500 bg-pink-500/20"
              : "border-white/10 bg-white/5 hover-elevate"
          )}
          data-testid={`button-frame-${frame.id}`}
        >
          {/* Frame preview */}
          <div 
            className="w-full aspect-[3/4] rounded-sm flex flex-col gap-1 p-1"
            style={{ 
              backgroundColor: frame.borderColor,
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)"
            }}
          >
            {[1, 2, 3, 4].map((i) => (
              <div 
                key={i} 
                className="flex-1 rounded-sm bg-gradient-to-br from-pink-300 via-purple-300 to-blue-300"
              />
            ))}
          </div>
          
          <span className={cn(
            "text-xs font-medium mt-2 block",
            selected === frame.id ? "text-white" : "text-white/70"
          )}>
            {frame.name}
          </span>

          {/* Selected indicator */}
          {selected === frame.id && (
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
