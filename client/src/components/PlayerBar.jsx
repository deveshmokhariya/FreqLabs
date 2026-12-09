import React from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  Heart,
  Maximize2,
  Minimize2,
  ListMusic,
  SlidersHorizontal,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { musicApi } from '../api/client';
import ProceduralCover from './ProceduralCover';

function formatTime(sec) {
  if (!sec || !Number.isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function PlayerBar() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    muted,
    shuffle,
    repeat,
    playbackRate,
    loopA,
    loopB,
    isQueueOpen,
    isMiniPlayer,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    setShuffle,
    setRepeat,
    setIsVisualizerOpen,
    setIsQueueOpen,
    setIsEqOpen,
    setIsMiniPlayer,
  } = usePlayer();
  const { user, updateUserLikes, showToast } = useAuth();

  if (!currentTrack) return null;

  const trackId = currentTrack._id || currentTrack.id;
  const isLiked = user?.likedMusics?.includes(trackId);
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const loopAPct = duration > 0 && loopA !== null ? (loopA / duration) * 100 : null;
  const loopBPct = duration > 0 && loopB !== null ? (loopB / duration) * 100 : null;

  const handleLike = async () => {
    try {
      const res = await musicApi.toggleLike(trackId);
      updateUserLikes(trackId, res.liked);
    } catch (err) {
      showToast(err.message || 'Could not update like', 'error');
    }
  };

  const cycleRepeat = () => {
    setRepeat((r) => (r === 'all' ? 'one' : r === 'one' ? 'off' : 'all'));
  };

  // Compact Corner Mini-Player Mode
  if (isMiniPlayer) {
    return (
      <div className="fixed bottom-4 right-4 z-40 w-80">
        <div className="glass-panel rounded-2xl p-3 shadow-2xl">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsVisualizerOpen(true)}
              className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/10"
            >
              <ProceduralCover
                src={currentTrack.coverUri}
                title={currentTrack.title}
                subtitle={currentTrack.artist?.username}
              />
            </button>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-white">
                {currentTrack.title}
              </div>
              <div className="truncate text-[11px] text-zinc-400">
                {currentTrack.artist?.username || 'Artist'}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={togglePlay}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-105"
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5 fill-black" />
                ) : (
                  <Play className="h-3.5 w-3.5 translate-x-0.5 fill-black" />
                )}
              </button>
              <button
                onClick={nextTrack}
                className="rounded-lg p-1.5 text-zinc-400 hover:text-white"
                title="Next"
              >
                <SkipForward className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIsMiniPlayer(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:text-white"
                title="Restore full player"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-white transition-[width] duration-75"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-[1380px]">
      <div className="glass-panel rounded-2xl px-4 py-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
        <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[1.1fr_1.6fr_1.1fr]">
          {/* Track Info */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setIsVisualizerOpen(true)}
              className="group relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/10 transition-transform duration-300 hover:scale-105"
              title="Open Now Playing"
            >
              <ProceduralCover
                src={currentTrack.coverUri}
                title={currentTrack.title}
                subtitle={currentTrack.artist?.username}
              />
            </button>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-white">
                {currentTrack.title}
              </div>
              <div className="truncate text-xs text-zinc-400">
                {currentTrack.artist?.username || 'Artist'}
              </div>
            </div>
            <button
              onClick={handleLike}
              className={`rounded-full p-1.5 transition-colors ${
                isLiked ? '' : 'text-zinc-400 hover:text-white'
              }`}
              style={isLiked ? { color: 'var(--accent-bright)' } : undefined}
              title={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
            >
              <Heart
                className="h-4 w-4"
                style={isLiked ? { fill: 'var(--accent-bright)' } : undefined}
              />
            </button>
          </div>

          {/* Center Controls & Scrubber */}
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShuffle((s) => !s)}
                className="rounded-full p-1.5 transition-colors text-zinc-400 hover:text-white"
                style={shuffle ? { color: 'var(--accent-bright)' } : undefined}
                title="Shuffle"
              >
                <Shuffle className="h-3.5 w-3.5" />
              </button>

              <button
                onClick={prevTrack}
                className="rounded-full p-1.5 text-zinc-200 transition-transform duration-150 hover:scale-105 hover:text-white active:scale-95"
                title="Previous (Shift + Left)"
              >
                <SkipBack className="h-4.5 w-4.5 fill-current" />
              </button>

              <button
                onClick={togglePlay}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition-transform duration-200 hover:scale-105 active:scale-95"
                title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-black" />
                ) : (
                  <Play className="h-4 w-4 translate-x-0.5 fill-black" />
                )}
              </button>

              <button
                onClick={nextTrack}
                className="rounded-full p-1.5 text-zinc-200 transition-transform duration-150 hover:scale-105 hover:text-white active:scale-95"
                title="Next (Shift + Right)"
              >
                <SkipForward className="h-4.5 w-4.5 fill-current" />
              </button>

              <button
                onClick={cycleRepeat}
                className="rounded-full p-1.5 transition-colors text-zinc-400 hover:text-white"
                style={repeat !== 'off' ? { color: 'var(--accent-bright)' } : undefined}
                title={`Repeat: ${repeat}`}
              >
                {repeat === 'one' ? (
                  <Repeat1 className="h-3.5 w-3.5" />
                ) : (
                  <Repeat className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="flex w-full max-w-md items-center gap-2.5">
              <span className="font-mono-tech w-9 text-right text-[11px] text-zinc-400">
                {formatTime(currentTime)}
              </span>
              <div className="group relative flex h-3.5 flex-1 items-center">
                <div className="relative h-1 w-full overflow-hidden rounded-full bg-white/15 transition-all group-hover:h-1.5">
                  {loopAPct !== null && loopBPct !== null && loopBPct > loopAPct && (
                    <div
                      className="absolute top-0 bottom-0 opacity-45"
                      style={{
                        left: `${loopAPct}%`,
                        width: `${loopBPct - loopAPct}%`,
                        backgroundColor: 'var(--accent-bright)',
                      }}
                    />
                  )}
                  <div
                    className="h-full rounded-full bg-white transition-[width] duration-75"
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
              <span className="font-mono-tech w-9 text-[11px] text-zinc-400">
                {formatTime(duration || currentTrack.duration)}
              </span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="hidden items-center justify-end gap-2 md:flex">
            {playbackRate !== 1 && (
              <button
                onClick={() => setIsEqOpen(true)}
                className="font-mono-tech rounded-md bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-semibold"
                style={{ color: 'var(--accent-bright)' }}
                title="Playback speed"
              >
                {playbackRate}x
              </button>
            )}

            <button
              onClick={() => setIsEqOpen(true)}
              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
              title="Equalizer & Speed (E)"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>

            <button
              onClick={toggleMute}
              className="text-zinc-400 transition-colors hover:text-white"
              title={muted ? 'Unmute (M)' : 'Mute (M)'}
            >
              {muted || volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>

            <div className="group relative flex w-20 items-center">
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-white/80"
                  style={{ width: `${(muted ? 0 : volume) * 100}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={muted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>

            <button
              onClick={() => setIsQueueOpen(!isQueueOpen)}
              className={`rounded-lg p-1.5 transition-colors ${
                isQueueOpen
                  ? 'bg-white/12 text-white'
                  : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
              }`}
              title="Playing Next"
            >
              <ListMusic className="h-4 w-4" />
            </button>

            <button
              onClick={() => setIsMiniPlayer(true)}
              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
              title="Mini Player"
            >
              <Minimize2 className="h-4 w-4" />
            </button>

            <button
              onClick={() => setIsVisualizerOpen(true)}
              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
              title="Now Playing Sheet (L)"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
