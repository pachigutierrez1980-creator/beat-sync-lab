import React, { useState, useRef, useCallback } from "react";
import BpmDisplay from "../components/bpm/BpmDisplay";
import TapPad from "../components/bpm/TapPad";
import ControlButtons from "../components/bpm/ControlButtons";
import MixHelper from "../components/bpm/MixHelper";
import BpmHistory from "../components/bpm/BpmHistory";
import TapVisualizer from "../components/bpm/TapVisualizer";
import MicDetector from "../components/bpm/MicDetector";
import Metronome from "../components/bpm/Metronome";

export default function Home() {
  const [bpm, setBpm] = useState(0);
  const [history, setHistory] = useState([]);
  const [tapTimestamp, setTapTimestamp] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState("tap"); // "tap" or "mic"

  const tapsRef = useRef([]);
  const timeoutRef = useRef(null);

  const addToHistory = useCallback((newBpm) => {
    setHistory(prev => {
      const rounded = Math.round(newBpm);
      const updated = [rounded, ...prev];
      return updated.slice(0, 8);
    });
  }, []);

  const handleTap = useCallback(() => {
    const now = performance.now();
    setTapTimestamp(now);
    setIsActive(true);

    // Reset if last tap was more than 3 seconds ago
    if (tapsRef.current.length > 0 && now - tapsRef.current[tapsRef.current.length - 1] > 3000) {
      tapsRef.current = [];
    }

    tapsRef.current.push(now);

    // Keep only last 16 taps
    if (tapsRef.current.length > 16) {
      tapsRef.current = tapsRef.current.slice(-16);
    }

    if (tapsRef.current.length >= 2) {
      const intervals = [];
      for (let i = 1; i < tapsRef.current.length; i++) {
        intervals.push(tapsRef.current[i] - tapsRef.current[i - 1]);
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const newBpm = 60000 / avgInterval;
      setBpm(newBpm);
      addToHistory(newBpm);
    }

    // Auto-standby after 4 seconds of no taps
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setIsActive(false), 4000);
  }, [addToHistory]);

  const handleReset = useCallback(() => {
    tapsRef.current = [];
    setBpm(0);
    setIsActive(false);
    setTapTimestamp(0);
  }, []);

  const handleAdjust = useCallback((delta) => {
    setBpm(prev => {
      const newBpm = Math.max(1, prev + delta);
      addToHistory(newBpm);
      return newBpm;
    });
  }, [addToHistory]);

  const handleMicBpm = useCallback((detectedBpm) => {
    setBpm(detectedBpm);
    setIsActive(true);
    addToHistory(detectedBpm);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setIsActive(false), 4000);
  }, [addToHistory]);

  return (
    <div className="vinyl-bg min-h-screen flex flex-col items-center justify-start px-4 py-6 md:py-10 relative">
      {/* Ambient glow orbs */}
      <div className="fixed top-[-150px] left-[-150px] w-[400px] h-[400px] rounded-full bg-purple-700/20 blur-[100px] pointer-events-none" />
      <div className="fixed bottom-[-150px] right-[-150px] w-[400px] h-[400px] rounded-full bg-blue-700/15 blur-[100px] pointer-events-none" />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-violet-900/10 blur-[150px] pointer-events-none" />

      {/* Main container */}
      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-6 md:mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.6)]" />
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(0,212,255,0.5)]" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-blue-400 via-violet-300 to-purple-400 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(140,80,255,0.6)]">
              DJ BPM Calculator
            </span>
          </h1>
          <div className="glow-line mt-3 mx-auto max-w-[200px]" />
        </div>

        {/* Mode Toggle */}
        <div className="flex justify-center mb-5">
          <div className="dj-panel rounded-full p-1 flex gap-1">
            <button
              onClick={() => setMode("tap")}
              className={`px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest font-medium transition-all ${
                mode === "tap"
                  ? "bg-purple-600/30 text-purple-200 shadow-[0_0_10px_rgba(168,85,247,0.15)]"
                  : "text-slate-500 hover:text-slate-400"
              }`}
            >
              Tap Mode
            </button>
            <button
              onClick={() => setMode("mic")}
              className={`px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest font-medium transition-all ${
                mode === "mic"
                  ? "bg-cyan-600/30 text-cyan-200 shadow-[0_0_10px_rgba(0,212,255,0.15)]"
                  : "text-slate-500 hover:text-slate-400"
              }`}
            >
              Mic Mode
            </button>
          </div>
        </div>

        {/* BPM Display */}
        <div className="mb-6">
          <BpmDisplay bpm={bpm} isActive={isActive} />
        </div>

        {/* Tap Visualizer */}
        <div className="mb-5">
          <TapVisualizer tapTimestamp={tapTimestamp} bpm={bpm} />
        </div>

        {mode === "tap" ? (
          <>
            {/* Tap Pad */}
            <div className="flex justify-center mb-5">
              <TapPad onTap={handleTap} />
            </div>

            {/* Control Buttons */}
            <div className="mb-5">
              <ControlButtons onReset={handleReset} onAdjust={handleAdjust} bpm={bpm} />
            </div>
          </>
        ) : (
          <div className="mb-5">
            <MicDetector onBpmDetected={handleMicBpm} />
          </div>
        )}

        {/* Metronome */}
        <div className="mb-4">
          <Metronome bpm={bpm > 0 ? Math.round(bpm) : 0} />
        </div>

        {/* Mix Helper */}
        <div className="mb-4">
          <MixHelper bpm={bpm} />
        </div>

        {/* History */}
        <div className="mb-6">
          <BpmHistory history={history} />
        </div>

        {/* Footer */}
        <div className="text-center py-4">
          <div className="glow-line mx-auto max-w-[100px] mb-3" />
          <p className="text-[9px] uppercase tracking-[0.3em] text-slate-600">
            DJ Utility Tool
          </p>
        </div>
      </div>
    </div>
  );
}