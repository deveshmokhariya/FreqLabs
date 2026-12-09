import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RotateCcw, Clock } from 'lucide-react';
import { usePlayer, EQ_BANDS, EQ_PRESETS } from '../context/PlayerContext';

const SPEEDS = [0.75, 1, 1.25, 1.5];
const FADES = [0, 1.5, 3];
const TIMERS = [
  { label: 'Off', mins: 0 },
  { label: '15m', mins: 15 },
  { label: '30m', mins: 30 },
  { label: '60m', mins: 60 },
];

export default function EqualizerModal() {
  const {
    isEqOpen,
    setIsEqOpen,
    eqGains,
    activePreset,
    setBandGain,
    applyEqPreset,
    playbackRate,
    setPlaybackRate,
    stereoPan,
    setStereoPan,
    fadeDuration,
    setFadeDuration,
    sleepRemaining,
    startSleepTimer,
  } = usePlayer();

  const svgPoints = eqGains.map((gain, idx) => {
    const x = 24 + idx * 78;
    const y = 55 - (gain / 12) * 38;
    return { x, y };
  });

  const pathD = svgPoints.reduce((acc, pt, idx, arr) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    const prev = arr[idx - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  return (
    <AnimatePresence>
      {isEqOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setIsEqOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-lg rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Studio Audio & Equalizer
                </h2>
                <p className="text-xs text-zinc-400">
                  Parametric EQ, stereo balance, smooth fade & sleep timer
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    applyEqPreset('Flat');
                    setStereoPan(0);
                    setPlaybackRate(1);
                    setFadeDuration(0);
                  }}
                  className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                  title="Reset all audio settings"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setIsEqOpen(false)}
                  className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Presets */}
            <div className="mb-4 flex flex-wrap gap-1.5">
              {Object.keys(EQ_PRESETS).map((name) => (
                <button
                  key={name}
                  onClick={() => applyEqPreset(name)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    activePreset === name
                      ? 'bg-white text-black font-semibold'
                      : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>

            {/* Live Bezier Curve + 5 Sliders */}
            <div className="mb-4 rounded-xl border border-white/[0.07] bg-black/30 p-3">
              <svg viewBox="0 0 360 110" className="h-24 w-full overflow-visible">
                <line x1="12" y1="55" x2="348" y2="55" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
                <path
                  d={pathD}
                  fill="none"
                  stroke="var(--accent-bright)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {svgPoints.map((pt, i) => (
                  <circle
                    key={EQ_BANDS[i].label}
                    cx={pt.x}
                    cy={pt.y}
                    r="4.5"
                    fill="#ffffff"
                    stroke="var(--accent-bright)"
                    strokeWidth="2"
                  />
                ))}
              </svg>

              <div className="mt-2 grid grid-cols-5 gap-3">
                {EQ_BANDS.map((band, i) => (
                  <div key={band.label} className="flex flex-col items-center gap-1.5">
                    <span className="font-mono-tech text-[10px] text-zinc-400">
                      {eqGains[i] > 0 ? `+${eqGains[i].toFixed(1)}` : eqGains[i].toFixed(1)}dB
                    </span>
                    <input
                      type="range"
                      min={-12}
                      max={12}
                      step={0.5}
                      value={eqGains[i]}
                      onChange={(e) => setBandGain(i, Number(e.target.value))}
                      className="h-20 w-1.5 cursor-pointer accent-[#1ed760] [writing-mode:vertical-lr] [direction:rtl]"
                    />
                    <span className="text-[11px] font-medium text-zinc-300">{band.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stereo Balance + Smooth Track Fade */}
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-400">
                  <span>Stereo Balance</span>
                  <span className="font-mono-tech text-[11px] text-zinc-300">
                    {stereoPan === 0
                      ? 'Center'
                      : stereoPan < 0
                      ? `L ${Math.round(Math.abs(stereoPan) * 100)}%`
                      : `R ${Math.round(stereoPan * 100)}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.05}
                  value={stereoPan}
                  onChange={(e) => setStereoPan(Number(e.target.value))}
                  className="w-full cursor-pointer accent-[#1ed760]"
                />
              </div>

              <div>
                <div className="mb-1.5 text-xs font-medium text-zinc-400">
                  Track Fade-In
                </div>
                <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/[0.07] bg-white/[0.03] p-1">
                  {FADES.map((sec) => (
                    <button
                      key={sec}
                      onClick={() => setFadeDuration(sec)}
                      className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                        fadeDuration === sec
                          ? 'bg-white text-black font-semibold'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {sec === 0 ? 'Off' : `${sec}s`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Playback Speed & Sleep Timer */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 text-xs font-medium text-zinc-400">Playback Speed</div>
                <div className="grid grid-cols-4 gap-1 rounded-xl border border-white/[0.07] bg-white/[0.03] p-1">
                  {SPEEDS.map((spd) => (
                    <button
                      key={spd}
                      onClick={() => setPlaybackRate(spd)}
                      className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                        playbackRate === spd
                          ? 'bg-white text-black font-semibold'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Sleep Timer</span>
                </div>
                <div className="grid grid-cols-4 gap-1 rounded-xl border border-white/[0.07] bg-white/[0.03] p-1">
                  {TIMERS.map((t) => {
                    const isOff = t.mins === 0 && sleepRemaining === null;
                    return (
                      <button
                        key={t.label}
                        onClick={() => startSleepTimer(t.mins)}
                        className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                          isOff
                            ? 'bg-white/15 text-white'
                            : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
