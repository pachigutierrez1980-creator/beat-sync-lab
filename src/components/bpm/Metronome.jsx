import React, { useState, useRef, useCallback, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";

function createClick(audioCtx, time, isAccent) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.frequency.value = isAccent ? 1200 : 800;
  osc.type = "sine";
  
  gain.gain.setValueAtTime(isAccent ? 0.4 : 0.25, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
  
  osc.start(time);
  osc.stop(time + 0.06);
}

export default function Metronome({ bpm }) {
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(0);
  const audioCtxRef = useRef(null);
  const timerRef = useRef(null);
  const beatRef = useRef(0);

  const startMetronome = useCallback(() => {
    if (!bpm || bpm < 30) return;
    
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    audioCtxRef.current = ctx;
    
    const interval = 60000 / bpm;
    beatRef.current = 0;
    setBeat(0);

    const tick = () => {
      const isAccent = beatRef.current % 4 === 0;
      createClick(ctx, ctx.currentTime, isAccent);
      setBeat(beatRef.current % 4);
      beatRef.current++;
      timerRef.current = setTimeout(tick, interval);
    };
    
    tick();
    setPlaying(true);
  }, [bpm]);

  const stopMetronome = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (audioCtxRef.current) audioCtxRef.current.close();
    setPlaying(false);
    setBeat(0);
  }, []);

  // Update interval when BPM changes while playing
  useEffect(() => {
    if (playing) {
      stopMetronome();
      startMetronome();
    }
  }, [bpm]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  const beats = [0, 1, 2, 3];

  return (
    <div className="dj-panel rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Volume2 className="w-3 h-3 text-purple-400/60" />
        <span className="text-[9px] uppercase tracking-[0.25em] text-purple-400/60 font-medium">
          Metronome
        </span>
      </div>

      {playing && (
        <div className="flex items-center justify-center gap-3 mb-3">
          {beats.map((b) => (
            <div
              key={b}
              className={`w-4 h-4 rounded-full transition-all duration-100 ${
                beat === b
                  ? b === 0
                    ? "bg-cyan-400 shadow-[0_0_12px_rgba(0,212,255,0.7)] scale-110"
                    : "bg-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.6)] scale-105"
                  : "bg-slate-700/50 border border-slate-600/30"
              }`}
            />
          ))}
        </div>
      )}

      <button
        onClick={playing ? stopMetronome : startMetronome}
        disabled={!bpm || bpm < 30}
        className={`dj-pad w-full py-3 rounded-xl flex items-center justify-center gap-2 border transition-all
          disabled:opacity-30 disabled:cursor-not-allowed
          ${playing
            ? "bg-gradient-to-r from-purple-950/60 to-violet-900/40 border-purple-500/30 text-purple-300 hover:border-purple-400/50 shadow-[0_0_15px_rgba(168,85,247,0.1)]"
            : "bg-gradient-to-r from-slate-800/50 to-slate-700/30 border-slate-600/20 text-slate-300 hover:border-slate-500/30"
          }`}
      >
        {playing ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        <span className="text-xs font-medium uppercase tracking-wider">
          {playing ? "Stop Metronome" : "Start Metronome"}
        </span>
      </button>

      {!bpm && (
        <p className="text-[10px] text-slate-500 text-center mt-2">
          Detect a BPM first to use the metronome
        </p>
      )}
    </div>
  );
}