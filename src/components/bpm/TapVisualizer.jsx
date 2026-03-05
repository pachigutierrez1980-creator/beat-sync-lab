import React, { useState, useEffect, useRef } from "react";

export default function TapVisualizer({ tapTimestamp, bpm }) {
  const [bars, setBars] = useState(Array(24).fill(0.15));
  const animRef = useRef(null);

  useEffect(() => {
    if (!tapTimestamp) return;
    
    const newBars = Array(24).fill(0).map((_, i) => {
      const center = 12;
      const dist = Math.abs(i - center);
      return Math.max(0.15, 1 - dist * 0.08 + Math.random() * 0.3);
    });
    setBars(newBars);

    if (animRef.current) clearTimeout(animRef.current);
    animRef.current = setTimeout(() => {
      setBars(prev => prev.map(v => Math.max(0.15, v * 0.4)));
    }, 200);
  }, [tapTimestamp]);

  return (
    <div className="flex items-end justify-center gap-[2px] h-10 md:h-12 px-4">
      {bars.map((height, i) => (
        <div
          key={i}
          className="w-[3px] md:w-1 rounded-full transition-all duration-150 ease-out"
          style={{
            height: `${height * 100}%`,
            background: `linear-gradient(to top, rgba(168,85,247,${height * 0.8}), rgba(0,212,255,${height * 0.6}))`,
            boxShadow: height > 0.5 ? `0 0 4px rgba(168,85,247,${height * 0.4})` : 'none',
          }}
        />
      ))}
    </div>
  );
}