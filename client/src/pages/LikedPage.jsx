import React, { useEffect, useState } from 'react';
import { Heart, Play } from 'lucide-react';
import { musicApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import Tilt3DCard from '../components/Tilt3DCard';
import PageTransition3D from '../components/PageTransition3D';
import TrackRow from '../components/TrackRow';

export default function LikedPage() {
  const [musics, setMusics] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, showToast } = useAuth();
  const { playTrack } = usePlayer();

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await musicApi.getAllMusics({ limit: 100 });
        if (!mounted) return;
        setMusics(res.musics || []);
      } catch (err) {
        if (mounted) showToast(err.message || 'Failed to load liked tracks', 'error');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [showToast]);

  const likedIds = user?.likedMusics || [];
  const likedTracks = musics.filter(
    (m) => likedIds.includes(m._id) || m.likes?.includes(user?.id)
  );

  return (
    <PageTransition3D className="space-y-7 pb-28">
      <Tilt3DCard intensity={2} className="glass-panel rounded-2xl p-6 sm:p-7">
        <div className="relative z-20 flex flex-col items-center gap-6 sm:flex-row sm:items-end">
          <div className="flex h-36 w-36 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-600 via-pink-700 to-zinc-900 shadow-2xl sm:h-44 sm:w-44">
            <Heart className="h-14 w-14 fill-white/90 text-white" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Collection
            </span>
            <h1 className="font-display mt-1 text-3xl font-bold text-white sm:text-4xl">
              Liked Songs
            </h1>
            <p className="mt-2 text-xs text-zinc-400">
              {user?.username} · {likedTracks.length}{' '}
              {likedTracks.length === 1 ? 'track' : 'tracks'}
            </p>
            {likedTracks.length > 0 && (
              <button
                onClick={() => playTrack(likedTracks[0], likedTracks)}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition-transform hover:scale-[1.02]"
              >
                <Play className="h-3.5 w-3.5 fill-black" />
                <span>Play</span>
              </button>
            )}
          </div>
        </div>
      </Tilt3DCard>

      <div className="glass-panel rounded-2xl p-2 sm:p-3">
        {loading ? (
          <div className="space-y-2 p-2">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 animate-pulse rounded-xl bg-white/[0.04]" />
            ))}
          </div>
        ) : likedTracks.length === 0 ? (
          <div className="py-12 text-center text-sm text-zinc-400">
            Tap the heart icon on any track to save it here.
          </div>
        ) : (
          <div className="space-y-0.5">
            {likedTracks.map((track, idx) => (
              <TrackRow
                key={track._id}
                track={track}
                index={idx}
                trackList={likedTracks}
              />
            ))}
          </div>
        )}
      </div>
    </PageTransition3D>
  );
}
