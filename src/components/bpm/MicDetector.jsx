import React, { useState, useRef, useCallback, useEffect } from "react";
import { Mic, MicOff, Radio } from "lucide-react";

export default function MicDetector({ onBpmDetected }) {
  const [listening, setListening] = useState(false);
  const [level, setLevel] = useState(0);
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState(0);

  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);

  // Energy-based onset detection buffers
  const energyHistoryRef = useRef([]);
  const onsetTimesRef = useRef([]);
  const frameCountRef = useRef(0);
  const prevEnergyRef = useRef(0);

  const SAMPLE_WINDOW = 43; // ~1 sec of history at 43fps (2048/44100*2)
  const ONSET_THRESHOLD = 1.5; // local energy ratio threshold

  const detectBpm = useCallback(() => {
    if (!analyserRef.current) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.fftSize;
    const dataArray = new Float32Array(bufferLength);

    const tick = () => {
      if (!analyserRef.current) return;

      analyser.getFloatTimeDomainData(dataArray);

      // Compute sub-band energy (focus on bass/kick range ~50-200Hz)
      // Using full buffer energy with squaring for better transient detection
      let energy = 0;
      for (let i = 0; i < bufferLength; i++) {
        energy += dataArray[i] * dataArray[i];
      }
      energy /= bufferLength;

      // Smooth display level
      setLevel(prev => prev * 0.8 + Math.sqrt(energy) * 5 * 0.2);

      // Build local energy history
      energyHistoryRef.current.push(energy);
      if (energyHistoryRef.current.length > SAMPLE_WINDOW) {
        energyHistoryRef.current.shift();
      }

      // Local average energy
      const localAvg =
        energyHistoryRef.current.reduce((a, b) => a + b, 0) /
        energyHistoryRef.current.length;

      const now = performance.now();

      // Detect onset: current energy significantly higher than local average
      // AND energy is increasing (derivative positive)
      const ratio = localAvg > 0 ? energy / localAvg : 0;
      const isDeltaPositive = energy > prevEnergyRef.current;

      if (
        ratio > ONSET_THRESHOLD &&
        isDeltaPositive &&
        energyHistoryRef.current.length >= 10
      ) {
        // Minimum interval between onsets: 250ms (max 240 BPM)
        const lastOnset = onsetTimesRef.current[onsetTimesRef.current.length - 1] || 0;
        if (now - lastOnset > 250) {
          onsetTimesRef.current.push(now);

          // Keep last 24 onsets
          if (onsetTimesRef.current.length > 24) {
            onsetTimesRef.current = onsetTimesRef.current.slice(-24);
          }

          // Update progress indicator
          setProgress(Math.min(100, (onsetTimesRef.current.length / 8) * 100));

          // Need at least 4 onsets to estimate BPM
          if (onsetTimesRef.current.length >= 4) {
            const intervals = [];
            for (let i = 1; i < onsetTimesRef.current.length; i++) {
              intervals.push(onsetTimesRef.current[i] - onsetTimesRef.current[i - 1]);
            }

            // Remove outliers: keep intervals within 30% of median
            const sorted = [...intervals].sort((a, b) => a - b);
            const median = sorted[Math.floor(sorted.length / 2)];
            const filtered = intervals.filter(
              (v) => v > median * 0.7 && v < median * 1.3
            );

            if (filtered.length >= 3) {
              const avgInterval =
                filtered.reduce((a, b) => a + b, 0) / filtered.length;
              let detectedBpm = 60000 / avgInterval;

              // Normalize to DJ range 70-180 BPM
              while (detectedBpm < 70) detectedBpm *= 2;
              while (detectedBpm > 180) detectedBpm /= 2;

              onBpmDetected(detectedBpm);
            }
          }
        }
      }

      prevEnergyRef.current = energy;
      frameCountRef.current++;
      rafRef.current = requestAnimationFrame(tick);
    };

    tick();
  }, [onBpmDetected]);

  const startListening = useCallback(async () => {
    try {
      setStatus("connecting");
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;

      const ctx = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: 44100,
      });
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);

      // Apply a low-pass filter to focus on bass frequencies (kick drum)
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 200;
      lowpass.Q.value = 0.7;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.0; // No smoothing for transient detection

      source.connect(lowpass);
      lowpass.connect(analyser);
      analyserRef.current = analyser;

      // Reset state
      energyHistoryRef.current = [];
      onsetTimesRef.current = [];
      frameCountRef.current = 0;
      prevEnergyRef.current = 0;
      setProgress(0);

      setListening(true);
      setStatus("listening");
      detectBpm();
    } catch (err) {
      setStatus("error");
      console.error("Microphone access denied:", err);
    }
  }, [detectBpm]);

  const stopListening = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    if (audioCtxRef.current) audioCtxRef.current.close();
    analyserRef.current = null;
    setListening(false);
    setLevel(0);
    setProgress(0);
    setStatus("idle");
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  const levelBars = 20;
  const activeBars = Math.round(Math.min(level, 1) * levelBars);

  return (
    <div className="dj-panel rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Radio className="w-3 h-3 text-purple-400/60" />
          <span className="text-[9px] uppercase tracking-[0.25em] text-purple-400/60 font-medium">
            Auto BPM Detection
          </span>
        </div>
        {listening && (
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_6px_rgba(239,68,68,0.6)]" />
            <span className="text-[9px] text-red-400/80 uppercase tracking-wider">Live</span>
          </div>
        )}
      </div>

      {/* Level meter */}
      {listening && (
        <div className="mb-3 space-y-2">
          <div className="flex items-end justify-center gap-[2px] h-8">
            {Array(levelBars)
              .fill(0)
              .map((_, i) => (
                <div
                  key={i}
                  className="w-[4px] rounded-full transition-all duration-75"
                  style={{
                    height: i < activeBars ? `${40 + Math.random() * 60}%` : "15%",
                    background:
                      i < activeBars
                        ? i > levelBars * 0.75
                          ? "#ef4444"
                          : i > levelBars * 0.5
                          ? "#f59e0b"
                          : "#22d3ee"
                        : "rgba(100,116,139,0.3)",
                  }}
                />
              ))}
          </div>
          {/* Analysis progress */}
          <div className="space-y-1">
            <div className="flex justify-between text-[9px] text-slate-500">
              <span>Analizando pulsos...</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      <button
        onClick={listening ? stopListening : startListening}
        className={`dj-pad w-full py-3 rounded-xl flex items-center justify-center gap-2 border transition-all
          ${
            listening
              ? "bg-gradient-to-r from-red-950/60 to-red-900/40 border-red-500/30 text-red-300 hover:border-red-400/50"
              : "bg-gradient-to-r from-cyan-950/40 to-blue-950/40 border-cyan-500/20 text-cyan-300 hover:border-cyan-400/40"
          }`}
      >
        {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        <span className="text-xs font-medium uppercase tracking-wider">
          {status === "connecting"
            ? "Conectando..."
            : listening
            ? "Detener Micrófono"
            : "Iniciar Detección"}
        </span>
      </button>

      {status === "error" && (
        <p className="text-[10px] text-red-400/70 text-center mt-2">
          Acceso al micrófono denegado. Por favor permite el acceso e intenta de nuevo.
        </p>
      )}

      {listening && progress < 50 && (
        <p className="text-[10px] text-slate-500 text-center mt-2">
          Acerca el dispositivo a los parlantes para mejor detección
        </p>
      )}
    </div>
  );
}