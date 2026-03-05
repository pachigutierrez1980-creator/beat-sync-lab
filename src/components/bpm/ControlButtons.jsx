import React from "react";
import { RotateCcw, Plus, Minus } from "lucide-react";

export default function ControlButtons({ onReset, onAdjust, bpm }) {
  return (
    <div className="flex items-center justify-center gap-3">
      <button
        onClick={() => onAdjust(-1)}
        disabled={!bpm}
        className="dj-pad w-14 h-14 md:w-16 md:h-16 rounded-xl bg-gradient-to-br from-[#000d30] to-[#00052a] border border-blue-600/30
          flex items-center justify-center text-blue-300 hover:border-blue-400/50 disabled:opacity-30 disabled:cursor-not-allowed
          hover:shadow-[0_0_15px_rgba(0,100,255,0.3)] shadow-[0_0_8px_rgba(0,80,200,0.15)] transition-all"
      >
        <Minus className="w-5 h-5" />
      </button>

      <button
        onClick={onReset}
        className="dj-pad w-14 h-14 md:w-16 md:h-16 rounded-xl bg-gradient-to-br from-red-950/80 to-red-900/50 border border-red-600/40
          flex items-center justify-center text-red-400 hover:border-red-400/60
          hover:shadow-[0_0_15px_rgba(200,0,0,0.3)] shadow-[0_0_8px_rgba(180,0,0,0.2)] transition-all"
      >
        <RotateCcw className="w-5 h-5" />
      </button>

      <button
        onClick={() => onAdjust(1)}
        disabled={!bpm}
        className="dj-pad w-14 h-14 md:w-16 md:h-16 rounded-xl bg-gradient-to-br from-[#000d30] to-[#00052a] border border-blue-600/30
          flex items-center justify-center text-blue-300 hover:border-blue-400/50 disabled:opacity-30 disabled:cursor-not-allowed
          hover:shadow-[0_0_15px_rgba(0,100,255,0.3)] shadow-[0_0_8px_rgba(0,80,200,0.15)] transition-all"
      >
        <Plus className="w-5 h-5" />
      </button>
    </div>
  );
}