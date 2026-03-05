import React from "react";
import { Clock } from "lucide-react";

export default function BpmHistory({ history }) {
  if (history.length === 0) return null;

  return (
    <div className="dj-panel rounded-xl p-4 slide-in">
      <div className="flex items-center gap-2 mb-3">
        <Clock className="w-3 h-3 text-purple-400/60" />
        <span className="text-[9px] uppercase tracking-[0.25em] text-purple-400/60 font-medium">
          Last BPMs
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {history.map((entry, i) => (
          <div
            key={i}
            className="px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/30 text-sm tabular-nums text-slate-300 slide-in"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            {Math.round(entry)}
          </div>
        ))}
      </div>
    </div>
  );
}