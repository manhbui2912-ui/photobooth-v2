import { motion, AnimatePresence } from "framer-motion";

interface CountdownOverlayProps {
  count: number;
}

export default function CountdownOverlay({ count }: CountdownOverlayProps) {
  if (count === 0) {
    return (
      <div className="absolute inset-0 bg-white/90 flex items-center justify-center z-50">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          className="text-black font-bold text-6xl"
        >
          Click!
        </motion.div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-50">
      <AnimatePresence mode="wait">
        <motion.div
          key={count}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="relative"
        >
          {/* Outer ring animation */}
          <motion.div
            initial={{ scale: 1, opacity: 0.8 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 1, repeat: Infinity }}
            className="absolute inset-0 w-32 h-32 rounded-full border-4 border-white"
            style={{ margin: "-16px" }}
          />
          
          {/* Main countdown number */}
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-500 to-violet-600 flex items-center justify-center shadow-2xl">
            <span className="text-white font-bold text-5xl">{count}</span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
