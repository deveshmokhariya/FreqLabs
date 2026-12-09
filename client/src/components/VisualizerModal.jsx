import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Heart,
  Share2,
  Repeat,
  X,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { musicApi } from '../api/client';
import Tilt3DCard from './Tilt3DCard';
import ProceduralCover from './ProceduralCover';
import AudioVisualizerCanvas from './AudioVisualizerCanvas';

function formatTime(sec) {
  if (!sec || !Number.isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function VisualizerModal() {
  const {
    currentTrack,
    queue,
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    loopA,
    loopB,
    isVisualizerOpen,
    setIsVisualizerOpen,
    setIsEqOpen,
    setLoopA,
    setLoopB,
    clearLoop,
    playTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
  } = usePlayer();
  const { user, updateUserLikes, showToast } = useAuth();
  const [rightTab, setRightTab] = useState('queue');

  if (!currentTrack) return null;

  const trackId = currentTrack._id || currentTrack.id;
  const isLiked = user?.likedMusics?.includes(trackId);
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const handleLike = async () => {
    try {
      const res = await musicApi.toggleLike(trackId);
      updateUserLikes(trackId, res.liked);
    } catch (err) {
      showToast(err.message || 'Could not update like', 'error');
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(currentTrack.uri || window.location.href);
      showToast('Track link copied to clipboard');
    } catch {
      showToast('Could not copy link', 'error');
    }
  };

  return (
    <AnimatePresence>
      {isVisualizerOpen && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[var(--bg-canvas)]/92 p-6 backdrop-blur-3xl md:p-10 overflow-y-auto"
        >
          {/* Header */}
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
            <span className="text-xs font-medium tracking-wide text-zinc-400">
              Now Playing
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEqOpen(true)}
                className="flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.14]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: 'var(--accent-bright)' }} />
                <span>Equalizer</span>
              </button>
              <button
                onClick={() => setIsVisualizerOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-zinc-200 transition-colors hover:bg-white/[0.15]"
                title="Close"
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Dual Pane Body */}
          <div className="mx-auto my-6 grid w-full max-w-5xl items-center gap-10 lg:grid-cols-[1fr_0.95fr]">
            {/* Left: Artwork & Transport */}
            <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-6">
              <motion.div
                animate={{ scale: isPlaying ? 1 : 0.94 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-[300px]"
              >
                <Tilt3DCard
                  intensity={2.5}
                  className="aspect-square w-full rounded-2xl border border-white/15 shadow-[0_32px_90px_rgba(0,0,0,0.65)]"
                >
                  <ProceduralCover
                    src={currentTrack.coverUri}
                    title={currentTrack.title}
                    subtitle={currentTrack.artist?.username}
                  />
                </Tilt3DCard>
              </motion.div>

              <div className="flex w-full items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display truncate text-2xl font-semibold text-white">
                    {currentTrack.title}
                  </h2>
                  <p className="mt-0.5 truncate text-sm text-zinc-400">
                    {currentTrack.artist?.username || 'Artist'}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleLike}
                    className="rounded-full p-2 text-zinc-400 transition-colors hover:text-white"
                    style={isLiked ? { color: 'var(--accent-bright)' } : undefined}
                  >
                    <Heart
                      className="h-5 w-5"
                      style={isLiked ? { fill: 'var(--accent-bright)' } : undefined}
                    />
                  </button>
                  <button
                    onClick={handleShare}
                    className="rounded-full p-2 text-zinc-400 transition-colors hover:text-white"
                    title="Copy track link"
                  >
                    <Share2 className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>

              {/* Scrubber */}
              <div className="w-full space-y-1.5">
                <div className="relative flex h-4 w-full items-center">
                  <div className="relative h-1 w-full overflow-hidden rounded-full bg-white/15">
                    {duration > 0 && loopA !== null && loopB !== null && loopB > loopA && (
                      <div
                        className="absolute top-0 bottom-0 opacity-45"
                        style={{
                          left: `${(loopA / duration) * 100}%`,
                          width: `${((loopB - loopA) / duration) * 100}%`,
                          backgroundColor: 'var(--accent-bright)',
                        }}
                      />
                    )}
                    <div
                      className="h-full rounded-full bg-white"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={duration || 100}
                    step={0.1}
                    value={currentTime}
                    onChange={(e) => seek(Number(e.target.value))}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </div>
                <div className="font-mono-tech flex justify-between text-[11px] text-zinc-500">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration || currentTrack.duration)}</span>
                </div>
              </div>

              <div className="flex items-center gap-8">
                <button
                  onClick={prevTrack}
                  className="p-2 text-zinc-300 transition-transform hover:scale-105 hover:text-white active:scale-95"
                >
                  <SkipBack className="h-6 w-6 fill-current" />
                </button>
                <button
                  onClick={togglePlay}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-black shadow-xl transition-transform hover:scale-105 active:scale-95"
                >
                  {isPlaying ? (
                    <Pause className="h-6 w-6 fill-black" />
                  ) : (
                    <Play className="h-6 w-6 translate-x-0.5 fill-black" />
                  )}
                </button>
                <button
                  onClick={nextTrack}
                  className="p-2 text-zinc-300 transition-transform hover:scale-105 hover:text-white active:scale-95"
                >
                  <SkipForward className="h-6 w-6 fill-current" />
                </button>
              </div>

              {/* A-B Section Looper */}
              <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-[11px]">
                <Repeat className="h-3.5 w-3.5 text-zinc-400" />
                <span className="text-zinc-400">Section Loop:</span>
                <button
                  onClick={() => setLoopA(currentTime)}
                  className={`rounded px-2 py-0.5 font-mono-tech transition-colors ${
                    loopA !== null ? 'bg-white/15 text-white' : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  A {loopA !== null ? formatTime(loopA) : 'Set'}
                </button>
                <button
                  onClick={() => setLoopB(currentTime)}
                  className={`rounded px-2 py-0.5 font-mono-tech transition-colors ${
                    loopB !== null ? 'bg-white/15 text-white' : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  B {loopB !== null ? formatTime(loopB) : 'Set'}
                </button>
                {(loopA !== null || loopB !== null) && (
                  <button
                    onClick={clearLoop}
                    className="rounded p-0.5 text-zinc-400 hover:text-white"
                    title="Clear A-B loop"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Right: Queue & Track Telemetry */}
            <div className="glass-panel flex h-[430px] flex-col rounded-2xl p-4">
              <div className="mb-3 grid grid-cols-2 rounded-xl bg-white/[0.04] p-1 border border-white/[0.06]">
                {[
                  { id: 'queue', label: 'Playing Next' },
                  { id: 'info', label: 'Track Details' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setRightTab(tab.id)}
                    className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                      rightTab === tab.id
                        ? 'bg-white/[0.12] text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {rightTab === 'queue' ? (
                <div className="flex-1 space-y-1 overflow-y-auto pr-1">
                  {queue.map((t, i) => {
                    const active = i === currentIndex;
                    return (
                      <button
                        key={(t._id || t.id) + '-' + i}
                        onClick={() => playTrack(t, queue)}
                        className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors ${
                          active ? 'bg-white/[0.1]' : 'hover:bg-white/[0.05]'
                        }`}
                      >
                        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg">
                          <ProceduralCover src={t.coverUri} title={t.title} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div
                            className="truncate text-xs font-medium text-white"
                            style={active ? { color: 'var(--accent-bright)' } : undefined}
                          >
                            {t.title}
                          </div>
                          <div className="truncate text-[11px] text-zinc-400">
                            {t.artist?.username || 'Artist'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-1 flex-col justify-between p-2 text-xs">
                  <div className="space-y-3">
                    <div className="flex justify-between border-b border-white/[0.06] pb-2">
                      <span className="text-zinc-400">Artist</span>
                      <span className="font-medium text-white">
                        {currentTrack.artist?.username || 'Artist'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.06] pb-2">
                      <span className="text-zinc-400">Genre</span>
                      <span className="font-medium text-white">
                        {currentTrack.genre || 'Electronic'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.06] pb-2">
                      <span className="text-zinc-400">Plays</span>
                      <span className="font-mono-tech font-medium text-white">
                        {currentTrack.plays || 0}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.06] pb-2">
                      <span className="text-zinc-400">Likes</span>
                      <span className="font-mono-tech font-medium text-white">
                        {currentTrack.likes?.length || 0}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-black/30 p-3">
                    <div className="mb-2 text-[10px] uppercase tracking-wider text-zinc-500">
                      Live Frequency Spectrum
                    </div>
                    <AudioVisualizerCanvas height={44} barCount={32} />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mx-auto w-full max-w-5xl opacity-60">
            <AudioVisualizerCanvas height={24} barCount={48} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
