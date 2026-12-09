import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Shuffle } from 'lucide-react';
import { musicApi } from '../api/client';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import Tilt3DCard from '../components/Tilt3DCard';
import PageTransition3D from '../components/PageTransition3D';
import ProceduralCover from '../components/ProceduralCover';
import TrackRow from '../components/TrackRow';

export default function AlbumDetailPage() {
  const { albumId } = useParams();
  const navigate = useNavigate();
  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);
  const { playTrack } = usePlayer();
  const { showToast } = useAuth();

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await musicApi.getAlbumById(albumId);
        if (mounted) setAlbum(res.album);
      } catch (err) {
        if (mounted) showToast(err.message || 'Failed to load album', 'error');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [albumId, showToast]);

  if (loading) {
    return (
      <PageTransition3D className="space-y-6 pb-28">
        <div className="h-56 animate-pulse rounded-2xl bg-white/[0.04]" />
        <div className="h-44 animate-pulse rounded-2xl bg-white/[0.04]" />
      </PageTransition3D>
    );
  }

  if (!album) {
    return (
      <PageTransition3D className="glass-panel rounded-2xl p-10 text-center">
        <p className="text-sm text-zinc-300">Album not found.</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black"
        >
          Back Home
        </button>
      </PageTransition3D>
    );
  }

  const tracks = album.musics || [];

  const handlePlayAll = () => {
    if (tracks.length > 0) playTrack(tracks[0], tracks);
  };

  const handleShufflePlay = () => {
    if (tracks.length > 0) {
      const idx = Math.floor(Math.random() * tracks.length);
      playTrack(tracks[idx], tracks);
    }
  };

  return (
    <PageTransition3D className="space-y-7 pb-28">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back</span>
      </button>

      <Tilt3DCard intensity={2} className="glass-panel rounded-2xl p-6 sm:p-7">
        <div className="relative z-20 flex flex-col items-center gap-6 sm:flex-row sm:items-end">
          <div className="h-44 w-44 shrink-0 overflow-hidden rounded-2xl border border-white/10 shadow-2xl sm:h-52 sm:w-52">
            <ProceduralCover
              src={album.coverUri || tracks[0]?.coverUri}
              title={album.title}
              subtitle={album.artist?.username}
            />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              {album.genre || 'Album'}
            </div>
            <h1 className="font-display mt-1 text-3xl font-bold text-white sm:text-4xl">
              {album.title}
            </h1>
            {album.description && (
              <p className="mt-2 max-w-xl text-sm text-zinc-400">{album.description}</p>
            )}
            <p className="mt-2 text-xs text-zinc-400">
              <span className="font-medium text-zinc-200">{album.artist?.username || 'Artist'}</span> ·{' '}
              {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'}
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
              <button
                onClick={handlePlayAll}
                disabled={tracks.length === 0}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition-transform hover:scale-[1.02] disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5 fill-black" />
                <span>Play</span>
              </button>
              <button
                onClick={handleShufflePlay}
                disabled={tracks.length === 0}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/[0.08] disabled:opacity-50"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Shuffle</span>
              </button>
            </div>
          </div>
        </div>
      </Tilt3DCard>

      <div className="glass-panel rounded-2xl p-2 sm:p-3">
        {tracks.length === 0 ? (
          <div className="py-12 text-center text-sm text-zinc-400">
            This album has no tracks yet.
          </div>
        ) : (
          <div className="space-y-0.5">
            {tracks.map((track, idx) => (
              <TrackRow
                key={track._id || idx}
                track={track}
                index={idx}
                trackList={tracks}
              />
            ))}
          </div>
        )}
      </div>
    </PageTransition3D>
  );
}
