import React, { useState, useCallback } from "react";

export default function TapPad({ onTap }) {
  const [isFlashing, setIsFlashing] = useState(false);

  const handleTap = useCallback((e) => {
    e.preventDefault();
    setIsFlashing(true);
    onTap();
    setTimeout(() => setIsFlashing(false), 300);
  }, [onTap]);

  return (
    <button
      onPointerDown={handleTap}
      className={`dj-pad w-36 h-36 md:w-44 md:h-44 rounded-3xl flex flex-col items-center justify-center gap-2
        ${isFlashing 
          ? "tap-flash" 
          : "bg-gradient-to-br from-[#1a003a] to-[#0a0060] neon-pulse"
        }
        border border-purple-600/40 shadow-[0_0_25px_rgba(100,0,200,0.25)] active:border-purple-400/60`}
    >
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-purple-200 md:w-10 md:h-10">
        <path d="M12 18V6M6 12l6-6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.4"/>
        <circle cx="12" cy="18" r="3" fill="currentColor" opacity="0.6"/>
      </svg>
      <span className="text-xl md:text-2xl font-bold text-purple-100 tracking-wider">TAP</span>
      <span className="text-[9px] uppercase tracking-[0.2em] text-purple-300/50">Beat Detect</span>
    </button>
  );
}