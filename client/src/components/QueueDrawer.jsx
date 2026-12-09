import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Trash2 } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import ProceduralCover from './ProceduralCover';

export default function QueueDrawer() {
  const {
    queue,
    currentIndex,
    isQueueOpen,
    setIsQueueOpen,
    playTrack,
    removeFromQueue,
    clearQueue,
  } = usePlayer();

  return (
    <AnimatePresence>
      {isQueueOpen && (
        <motion.aside
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-24 right-4 top-4 z-40 flex w-80 flex-col glass-panel rounded-2xl p-4 shadow-2xl"
        >
          <div className="mb-4 flex items-center justify-between px-1">
            <div>
              <h3 className="font-display text-sm font-semibold text-white">Playing Next</h3>
              <p className="text-[11px] text-zinc-400">{queue.length} tracks in queue</p>
            </div>
            <div className="flex items-center gap-1">
              {queue.length > 1 && (
                <button
                  onClick={clearQueue}
                  className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                  title="Clear upcoming queue"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                onClick={() => setIsQueueOpen(false)}
                className="rounded-lg p-1 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto pr-1">
            {queue.length === 0 ? (
              <p className="py-12 text-center text-xs text-zinc-500">
                Queue is empty.
              </p>
            ) : (
              queue.map((track, i) => {
                const active = i === currentIndex;
                return (
                  <div
                    key={(track._id || track.id) + '-' + i}
                    className={`group flex items-center gap-2 rounded-xl p-2 transition-colors ${
                      active ? 'bg-white/[0.1]' : 'hover:bg-white/[0.05]'
                    }`}
                  >
                    <button
                      onClick={() => playTrack(track, queue)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg">
                        <ProceduralCover src={track.coverUri} title={track.title} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`truncate text-xs font-medium ${
                            active ? 'text-[#1ed760]' : 'text-zinc-100'
                          }`}
                        >
                          {track.title}
                        </div>
                        <div className="truncate text-[11px] text-zinc-400">
                          {track.artist?.username || 'Artist'}
                        </div>
                      </div>
                    </button>

                    {!active ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => playTrack(track, queue)}
                          className="rounded p-1 text-zinc-500 opacity-0 group-hover:opacity-100 hover:text-white"
                          title="Play"
                        >
                          <Play className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => removeFromQueue(i)}
                          className="rounded p-1 text-zinc-500 opacity-0 group-hover:opacity-100 hover:text-rose-400"
                          title="Remove from queue"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-[#1ed760] mr-1" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
