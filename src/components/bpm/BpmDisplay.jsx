import React from "react";

export default function BpmDisplay({ bpm, isActive }) {
  const displayBpm = bpm ? Math.round(bpm) : "---";
  const decimal = bpm ? (bpm % 1).toFixed(1).substring(1) : "";

  return (
    <div className="dj-screen rounded-2xl p-6 md:p-8 text-center" style={{boxShadow: 'inset 0 0 60px rgba(0,0,0,0.9), 0 0 30px rgba(80,0,200,0.12), 0 0 60px rgba(0,50,200,0.06)'}}>
      <div className="text-[10px] md:text-xs uppercase tracking-[0.3em] text-cyan-400/60 font-medium mb-3">
        Current BPM
      </div>
      <div className="flex items-baseline justify-center gap-1">
        <span
          className={`text-6xl md:text-8xl font-bold tabular-nums tracking-tight ${
            isActive ? "text-cyan-300 bpm-glow" : "text-slate-500"
          } transition-colors duration-300`}
        >
          {displayBpm}
        </span>
        {bpm > 0 && (
          <span className="text-2xl md:text-3xl text-cyan-400/50 font-light">
            {decimal}
          </span>
        )}
      </div>
      <div className="mt-3 flex items-center justify-center gap-2">
        <div className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-cyan-400 shadow-[0_0_6px_rgba(0,212,255,0.6)]" : "bg-slate-600"} transition-all`} />
        <span className="text-[10px] uppercase tracking-widest text-slate-500">
          {isActive ? "Tracking" : "Standby"}
        </span>
      </div>
    </div>
  );
}