import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, ChevronRight, TrendingUp, History, Sparkles, Radio } from 'lucide-react';
import { musicApi } from '../api/client';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import Tilt3DCard from '../components/Tilt3DCard';
import PageTransition3D from '../components/PageTransition3D';
import ProceduralCover from '../components/ProceduralCover';
import TrackRow from '../components/TrackRow';

export default function HomePage() {
  const [musics, setMusics] = useState([]);
  const [trending, setTrending] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  const { currentTrack, isPlaying, playTrack, togglePlay, recentlyPlayed } = usePlayer();
  const { user, showToast } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [mRes, tRes, aRes] = await Promise.all([
          musicApi.getAllMusics({ limit: 30, sort: 'newest' }),
          musicApi.getAllMusics({ limit: 5, sort: 'plays' }),
          musicApi.getAllAlbums(),
        ]);
        if (!mounted) return;
        setMusics(mRes.musics || []);
        setTrending(tRes.musics || []);
        setAlbums(aRes.albums || []);
      } catch (err) {
        if (mounted) showToast(err.message || 'Failed to load catalog', 'error');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [showToast]);

  const heroTrack = currentTrack || musics[0];
  const isHeroPlaying =
    heroTrack &&
    currentTrack &&
    (currentTrack._id || currentTrack.id) === (heroTrack._id || heroTrack.id) &&
    isPlaying;

  return (
    <PageTransition3D className="space-y-9 pb-28">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div className="cursor-parallax-slow">
          <p className="text-xs font-medium text-zinc-400">Listen Now</p>
          <h1 className="font-display mt-0.5 text-3xl font-bold text-white">
            Welcome back, {user?.username || 'Listener'}
          </h1>
        </div>
        <button
          onClick={() => navigate('/explore')}
          className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 transition-colors hover:text-white"
        >
          <span>See All</span>
          <ChevronRight className="h-4 w-4 text-zinc-400" />
        </button>
      </div>

      {/* Recently Played Quick Grid (Apple Music style) */}
      {recentlyPlayed.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-zinc-400" />
            <h3 className="font-display text-sm font-semibold text-zinc-200">
              Recently Played
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {recentlyPlayed.slice(0, 4).map((t) => {
              const active = (currentTrack?._id || currentTrack?.id) === (t._id || t.id);
              return (
                <button
                  key={t._id || t.id}
                  onClick={() => playTrack(t, recentlyPlayed)}
                  className={`group flex items-center gap-3 rounded-xl border p-2 text-left transition-colors ${
                    active
                      ? 'border-white/20 bg-white/[0.09]'
                      : 'border-white/[0.06] bg-white/[0.03] hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg">
                    <ProceduralCover src={t.coverUri} title={t.title} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className={`truncate text-xs font-semibold ${active ? 'text-[#1ed760]' : 'text-white'}`}>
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
        </section>
      )}

      {/* Curated Apple-style Smart Mixes */}
      {musics.length > 0 && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              title: 'Heavy Rotation Mix',
              subtitle: `${trending.length} top streamed tracks`,
              icon: TrendingUp,
              grad: 'from-emerald-600/80 to-teal-900/90',
              list: trending,
            },
            {
              title: 'New Arrivals Radio',
              subtitle: `${musics.length} latest releases`,
              icon: Radio,
              grad: 'from-indigo-600/80 to-slate-900/90',
              list: musics,
            },
            {
              title: 'Discovery Shuffle',
              subtitle: 'Instant randomized session',
              icon: Sparkles,
              grad: 'from-rose-600/80 to-zinc-900/90',
              list: [...musics].sort(() => Math.random() - 0.5),
            },
          ].map(({ title, subtitle, icon: Icon, grad, list }) => (
            <Tilt3DCard
              key={title}
              intensity={2}
              onClick={() => list.length > 0 && playTrack(list[0], list)}
              className="group cursor-pointer glass-panel glass-panel-hover rounded-2xl p-4"
            >
              <div className="relative z-20 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${grad} text-white shadow-lg`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-white">{title}</div>
                    <div className="truncate text-xs text-zinc-400">{subtitle}</div>
                  </div>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-black opacity-80 transition-transform group-hover:scale-105 group-hover:opacity-100">
                  <Play className="h-3.5 w-3.5 translate-x-0.5 fill-black" />
                </span>
              </div>
            </Tilt3DCard>
          ))}
        </section>
      )}

      {/* Featured Spotlight */}
      <Tilt3DCard intensity={2} className="glass-panel rounded-2xl p-6 sm:p-7">
        <div className="relative z-20 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <div className="h-36 w-36 shrink-0 overflow-hidden rounded-2xl border border-white/10 shadow-xl sm:h-44 sm:w-44">
            <ProceduralCover
              src={heroTrack?.coverUri}
              title={heroTrack?.title || 'Music'}
              subtitle={heroTrack?.artist?.username}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              {currentTrack ? 'Now Playing' : 'Featured Track'}
            </div>
            <h2 className="font-display truncate text-2xl font-bold text-white sm:text-3xl">
              {heroTrack ? heroTrack.title : 'Ready to Listen'}
            </h2>
            <p className="text-sm text-zinc-400">
              {heroTrack
                ? `${heroTrack.artist?.username || 'Artist'} · ${heroTrack.genre || 'Electronic'}`
                : 'Select a track below or upload new music in Artist Studio.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {heroTrack && (
                <button
                  onClick={() => {
                    if (
                      currentTrack &&
                      (currentTrack._id || currentTrack.id) === (heroTrack._id || heroTrack.id)
                    ) {
                      togglePlay();
                    } else {
                      playTrack(heroTrack, musics);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  {isHeroPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5 fill-black" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-black" />
                      <span>Play</span>
                    </>
                  )}
                </button>
              )}
              {user?.role === 'artist' && (
                <button
                  onClick={() => navigate('/studio')}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08]"
                >
                  Artist Studio
                </button>
              )}
            </div>
          </div>
        </div>
      </Tilt3DCard>

      {/* Albums */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-white">Albums</h3>
          <span className="font-mono-tech text-xs text-zinc-500">
            {albums.length} {albums.length === 1 ? 'album' : 'albums'}
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-56 animate-pulse rounded-2xl bg-white/[0.04]" />
            ))}
          </div>
        ) : albums.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-zinc-400">
            No albums yet. Artists can create albums in Artist Studio.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {albums.map((album) => (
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
                        if (album.musics?.length > 0) {
                          playTrack(album.musics[0], album.musics);
                        } else {
                          navigate(`/album/${album._id}`);
                        }
                      }}
                      className="absolute bottom-2.5 right-2.5 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-white text-black opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 hover:scale-105"
                    >
                      <Play className="h-4 w-4 translate-x-0.5 fill-black" />
                    </button>
                  </div>
                  <div>
                    <h4 className="truncate text-sm font-semibold text-white">{album.title}</h4>
                    <p className="truncate text-xs text-zinc-400">
                      {album.artist?.username || 'Artist'} · {album.musics?.length || 0} tracks
                    </p>
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        )}
      </section>

      {/* Top Charts & Recently Added Dual Columns */}
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#1ed760]" />
            <h3 className="font-display text-lg font-semibold text-white">Top Charts</h3>
          </div>
          <div className="glass-panel rounded-2xl p-2 sm:p-3">
            {loading ? (
              <div className="space-y-2 p-2">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-12 animate-pulse rounded-xl bg-white/[0.04]" />
                ))}
              </div>
            ) : trending.length === 0 ? (
              <div className="py-8 text-center text-sm text-zinc-400">No chart data yet.</div>
            ) : (
              <div className="space-y-0.5">
                {trending.map((track, idx) => (
                  <TrackRow
                    key={track._id}
                    track={track}
                    index={idx}
                    trackList={trending}
                    showPlays
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-white">Recently Added</h3>
            <span className="font-mono-tech text-xs text-zinc-500">{musics.length} tracks</span>
          </div>

          <div className="glass-panel rounded-2xl p-2 sm:p-3">
            {loading ? (
              <div className="space-y-2 p-2">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-12 animate-pulse rounded-xl bg-white/[0.04]" />
                ))}
              </div>
            ) : musics.length === 0 ? (
              <div className="py-10 text-center text-sm text-zinc-400">
                No tracks uploaded yet.
              </div>
            ) : (
              <div className="space-y-0.5">
                {musics.slice(0, 8).map((track, idx) => (
                  <TrackRow
                    key={track._id}
                    track={track}
                    index={idx}
                    trackList={musics}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </PageTransition3D>
  );
}
