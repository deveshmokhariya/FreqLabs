import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Play } from 'lucide-react';
import { musicApi } from '../api/client';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import Tilt3DCard from '../components/Tilt3DCard';
import PageTransition3D from '../components/PageTransition3D';
import ProceduralCover from '../components/ProceduralCover';
import TrackRow from '../components/TrackRow';

const GENRES = ['All', 'Electronic', 'Hip-Hop', 'Pop', 'Lo-Fi', 'Synthwave', 'Rock', 'Ambient', 'Indie'];
const SORTS = [
  { id: 'newest', label: 'Newest' },
  { id: 'plays', label: 'Most Played' },
  { id: 'likes', label: 'Most Liked' },
  { id: 'title', label: 'A–Z' },
];

export default function ExplorePage() {
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('All');
  const [sort, setSort] = useState('newest');
  const [musics, setMusics] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  const { playTrack } = usePlayer();
  const { showToast } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const [mRes, aRes] = await Promise.all([
          musicApi.getAllMusics({ search, genre, sort, limit: 60 }),
          musicApi.getAllAlbums(),
        ]);
        if (!active) return;
        setMusics(mRes.musics || []);
        setAlbums(aRes.albums || []);
      } catch (err) {
        if (active) showToast(err.message || 'Search failed', 'error');
      } finally {
        if (active) setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, genre, sort, showToast]);

  const filteredAlbums = albums.filter((a) =>
    search.trim() ? a.title.toLowerCase().includes(search.toLowerCase()) : true
  );

  return (
    <PageTransition3D className="space-y-8 pb-28">
      {/* Header + Search */}
      <div className="flex flex-col gap-4 border-b border-white/[0.07] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-zinc-400">Catalog</p>
          <h1 className="font-display mt-0.5 text-3xl font-bold text-white">Browse</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter tracks or albums"
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-white/25 focus:bg-white/[0.06]"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 outline-none focus:border-white/25 [&>option]:bg-zinc-900 [&>option]:text-white"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                Sort: {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Smooth Sliding Genre Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {GENRES.map((g) => {
          const active = genre === g;
          return (
            <button
              key={g}
              onClick={() => setGenre(g)}
              className="relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors"
            >
              {active && (
                <motion.div
                  layoutId="genreActivePill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-white"
                />
              )}
              <span
                className={`relative z-10 ${
                  active ? 'text-black font-semibold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {g}
              </span>
            </button>
          );
        })}
      </div>

      {/* Albums */}
      {filteredAlbums.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">Albums</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {filteredAlbums.map((album) => (
              <Tilt3DCard
                key={album._id}
                intensity={2.2}
                onClick={() => navigate(`/album/${album._id}`)}
                className="group cursor-pointer glass-panel glass-panel-hover rounded-2xl p-3.5"
              >
                <div className="relative z-20 space-y-3">
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-white/[0.08]">
                    <ProceduralCover
                      src={album.coverUri || album.musics?.[0]?.coverUri}
                      title={album.title}
                      subtitle={album.artist?.username}
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (album.musics?.length) playTrack(album.musics[0], album.musics);
                        else navigate(`/album/${album._id}`);
                      }}
                      className="absolute bottom-2.5 right-2.5 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-white text-black opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100"
                    >
                      <Play className="h-4 w-4 translate-x-0.5 fill-black" />
                    </button>
                  </div>
                  <div>
                    <h3 className="truncate text-sm font-semibold text-white">{album.title}</h3>
                    <p className="truncate text-xs text-zinc-400">
                      {album.artist?.username || 'Artist'} · {album.musics?.length || 0} tracks
                    </p>
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </section>
      )}

      {/* Tracks */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-white">
            {genre === 'All' ? 'Tracks' : `${genre}`}
          </h2>
          <span className="font-mono-tech text-xs text-zinc-500">{musics.length} items</span>
        </div>

        <div className="glass-panel rounded-2xl p-2 sm:p-3">
          {loading ? (
            <div className="space-y-2 p-2">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-12 animate-pulse rounded-xl bg-white/[0.04]" />
              ))}
            </div>
          ) : musics.length === 0 ? (
            <div className="py-12 text-center text-sm text-zinc-400">
              No tracks matched your search.
            </div>
          ) : (
            <div className="space-y-0.5">
              {musics.map((track, idx) => (
                <TrackRow
                  key={track._id}
                  track={track}
                  index={idx}
                  trackList={musics}
                  showPlays
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </PageTransition3D>
  );
}
