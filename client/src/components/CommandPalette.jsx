import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Music,
  Disc3,
  ListMusic,
  SlidersHorizontal,
  Plus,
  Compass,
  Heart,
  Mic2,
  Play,
} from 'lucide-react';
import { musicApi } from '../api/client';
import { usePlayer } from '../context/PlayerContext';
import { usePlaylists } from '../context/PlaylistContext';
import ProceduralCover from './ProceduralCover';

export default function CommandPalette() {
  const {
    isCommandOpen,
    setIsCommandOpen,
    playTrack,
    setIsEqOpen,
    setIsCreatePlaylistOpen,
    setIsVisualizerOpen,
  } = usePlayer();
  const { playlists } = usePlaylists();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [musics, setMusics] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    if (!isCommandOpen) {
      setQuery('');
      setSelectedIdx(0);
      return;
    }
    let active = true;
    Promise.all([musicApi.getAllMusics({ limit: 50 }), musicApi.getAllAlbums()])
      .then(([mRes, aRes]) => {
        if (!active) return;
        setMusics(mRes.musics || []);
        setAlbums(aRes.albums || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isCommandOpen]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    const actions = [
      { id: 'act-browse', type: 'action', label: 'Browse Catalog', icon: Compass, run: () => navigate('/explore') },
      { id: 'act-liked', type: 'action', label: 'Open Liked Songs', icon: Heart, run: () => navigate('/liked') },
      { id: 'act-studio', type: 'action', label: 'Open Artist Studio', icon: Mic2, run: () => navigate('/studio') },
      { id: 'act-eq', type: 'action', label: 'Audio Equalizer & Speed', icon: SlidersHorizontal, run: () => setIsEqOpen(true) },
      { id: 'act-pl', type: 'action', label: 'Create New Playlist', icon: Plus, run: () => setIsCreatePlaylistOpen(true) },
      { id: 'act-np', type: 'action', label: 'Open Now Playing Sheet', icon: Disc3, run: () => setIsVisualizerOpen(true) },
    ];

    musics
      .filter((m) => !q || m.title.toLowerCase().includes(q) || m.artist?.username?.toLowerCase().includes(q))
      .slice(0, q ? 6 : 4)
      .forEach((m) => {
        list.push({
          id: `track-${m._id}`,
          type: 'track',
          label: m.title,
          sublabel: m.artist?.username || 'Track',
          coverUri: m.coverUri,
          run: () => playTrack(m, musics),
        });
      });

    albums
      .filter((a) => !q || a.title.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((a) => {
        list.push({
          id: `album-${a._id}`,
          type: 'album',
          label: a.title,
          sublabel: `Album · ${a.artist?.username || 'Artist'}`,
          coverUri: a.coverUri || a.musics?.[0]?.coverUri,
          run: () => navigate(`/album/${a._id}`),
        });
      });

    playlists
      .filter((p) => !q || p.title.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((p) => {
        list.push({
          id: `pl-${p._id}`,
          type: 'playlist',
          label: p.title,
          sublabel: `Playlist · ${p.musics?.length || 0} tracks`,
          run: () => navigate(`/playlist/${p._id}`),
        });
      });

    actions
      .filter((a) => !q || a.label.toLowerCase().includes(q))
      .forEach((a) => list.push(a));

    return list;
  }, [query, musics, albums, playlists, navigate, playTrack, setIsEqOpen, setIsCreatePlaylistOpen, setIsVisualizerOpen]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => (items.length ? (i + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[selectedIdx]) {
      e.preventDefault();
      items[selectedIdx].run();
      setIsCommandOpen(false);
    } else if (e.key === 'Escape') {
      setIsCommandOpen(false);
    }
  };

  return (
    <AnimatePresence>
      {isCommandOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setIsCommandOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-24 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-xl overflow-hidden rounded-2xl shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search tracks, albums, playlists, or commands..."
                className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 outline-none"
              />
              <kbd className="rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-zinc-400">
                ESC
              </kbd>
            </div>

            <div className="max-h-96 overflow-y-auto p-2">
              {items.length === 0 ? (
                <p className="py-10 text-center text-xs text-zinc-500">No results found.</p>
              ) : (
                items.map((item, idx) => {
                  const Icon = item.icon || (item.type === 'playlist' ? ListMusic : item.type === 'album' ? Disc3 : Music);
                  const active = idx === selectedIdx;
                  return (
                    <button
                      key={item.id}
                      onMouseEnter={() => setSelectedIdx(idx)}
                      onClick={() => {
                        item.run();
                        setIsCommandOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                        active ? 'bg-white/[0.1] text-white' : 'text-zinc-300 hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {item.type === 'track' || item.type === 'album' ? (
                          <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-white/10">
                            <ProceduralCover src={item.coverUri} title={item.label} />
                          </div>
                        ) : (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-zinc-300">
                            <Icon className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-white">{item.label}</div>
                          {item.sublabel && (
                            <div className="truncate text-[11px] text-zinc-400">{item.sublabel}</div>
                          )}
                        </div>
                      </div>

                      <span className="shrink-0 text-[10px] uppercase tracking-wider text-zinc-500">
                        {item.type === 'track' ? (
                          <Play className="h-3.5 w-3.5 text-[#1ed760]" />
                        ) : (
                          item.type
                        )}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
