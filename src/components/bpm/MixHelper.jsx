import React from "react";

export default function MixHelper({ bpm }) {
  if (!bpm) return null;

  const rounded = Math.round(bpm);
  const low = rounded - 4;
  const high = rounded + 4;

  return (
    <div className="dj-panel rounded-xl p-4 slide-in">
      <div className="text-[9px] uppercase tracking-[0.25em] text-purple-400/60 font-medium mb-2">
        Compatible Mixing Range
      </div>
      <div className="flex items-center justify-center gap-3">
        <span className="text-lg md:text-xl font-semibold text-cyan-300 tabular-nums">{low}</span>
        <div className="flex-1 max-w-[120px] h-[2px] bg-gradient-to-r from-cyan-500/30 via-purple-500/50 to-cyan-500/30 rounded-full relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-purple-400 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.6)]" />
        </div>
        <span className="text-lg md:text-xl font-semibold text-cyan-300 tabular-nums">{high}</span>
      </div>
      <div className="text-center mt-1 text-[9px] text-slate-500 tracking-wider">±4 BPM</div>
    </div>
  );
}