import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Shuffle, ListMusic, Trash2, Pencil, Check, Download } from 'lucide-react';
import { playlistApi } from '../api/client';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { usePlaylists } from '../context/PlaylistContext';
import Tilt3DCard from '../components/Tilt3DCard';
import PageTransition3D from '../components/PageTransition3D';
import ProceduralCover from '../components/ProceduralCover';
import TrackRow from '../components/TrackRow';

export default function PlaylistDetailPage() {
  const { playlistId } = useParams();
  const navigate = useNavigate();
  const { playTrack } = usePlayer();
  const { user, showToast } = useAuth();
  const { removeTrackFromPlaylist, updatePlaylist, deletePlaylist } = usePlaylists();

  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const loadPlaylist = useCallback(async () => {
    setLoading(true);
    try {
      const res = await playlistApi.getById(playlistId);
      setPlaylist(res.playlist);
      setEditTitle(res.playlist?.title || '');
      setEditDesc(res.playlist?.description || '');
    } catch (err) {
      showToast(err.message || 'Failed to load playlist', 'error');
    } finally {
      setLoading(false);
    }
  }, [playlistId, showToast]);

  useEffect(() => {
    loadPlaylist();
  }, [loadPlaylist]);

  if (loading) {
    return (
      <PageTransition3D className="space-y-6 pb-28">
        <div className="h-52 animate-pulse rounded-2xl bg-white/[0.04]" />
        <div className="h-44 animate-pulse rounded-2xl bg-white/[0.04]" />
      </PageTransition3D>
    );
  }

  if (!playlist) {
    return (
      <PageTransition3D className="glass-panel rounded-2xl p-10 text-center">
        <p className="text-sm text-zinc-300">Playlist not found.</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black"
        >
          Back Home
        </button>
      </PageTransition3D>
    );
  }

  const tracks = playlist.musics || [];
  const isOwner = (playlist.owner?._id || playlist.owner) === user?.id;

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const updated = await updatePlaylist(playlist._id, {
        title: editTitle,
        description: editDesc,
      });
      setPlaylist(updated);
      setEditing(false);
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  const handleRemoveTrack = async (musicId) => {
    try {
      const updated = await removeTrackFromPlaylist(playlist._id, musicId);
      setPlaylist(updated);
    } catch (err) {
      showToast(err.message || 'Failed to remove track', 'error');
    }
  };

  const handleDeletePlaylist = async () => {
    try {
      await deletePlaylist(playlist._id);
      navigate('/');
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    }
  };

  const handleExportM3U = () => {
    const lines = ['#EXTM3U', `#PLAYLIST:${playlist.title}`];
    tracks.forEach((t) => {
      const dur = Math.round(t.duration || 0);
      lines.push(`#EXTINF:${dur},${t.artist?.username || 'Artist'} - ${t.title}`);
      lines.push(t.uri);
    });
    const blob = new Blob([lines.join('\n')], { type: 'audio/x-mpegurl' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${playlist.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.m3u`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported playlist (.m3u)');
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
          <div className="h-44 w-44 shrink-0 overflow-hidden rounded-2xl border border-white/10 shadow-2xl sm:h-48 sm:w-48">
            <ProceduralCover
              src={playlist.coverUri || tracks[0]?.coverUri}
              title={playlist.title}
              subtitle={playlist.owner?.username}
            />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-zinc-400">
              <ListMusic className="h-3.5 w-3.5 text-[#1ed760]" />
              <span>Playlist</span>
            </div>

            {editing ? (
              <form onSubmit={handleSaveEdit} className="mt-2 space-y-2 max-w-md">
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-lg font-bold text-white outline-none focus:border-white/30"
                />
                <input
                  type="text"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder="Description..."
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-zinc-200 outline-none focus:border-white/30"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-black"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-zinc-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <h1 className="font-display mt-1 text-3xl font-bold text-white sm:text-4xl">
                  {playlist.title}
                </h1>
                {playlist.description && (
                  <p className="mt-1.5 max-w-xl text-sm text-zinc-400">{playlist.description}</p>
                )}
              </>
            )}

            <p className="mt-2 text-xs text-zinc-400">
              By <span className="font-medium text-zinc-200">{playlist.owner?.username || 'Listener'}</span> ·{' '}
              {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'}
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-2.5 sm:justify-start">
              <button
                onClick={() => tracks.length > 0 && playTrack(tracks[0], tracks)}
                disabled={tracks.length === 0}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition-transform hover:scale-[1.02] disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5 fill-black" />
                <span>Play</span>
              </button>
              <button
                onClick={() => {
                  if (tracks.length > 0) {
                    const idx = Math.floor(Math.random() * tracks.length);
                    playTrack(tracks[idx], tracks);
                  }
                }}
                disabled={tracks.length === 0}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/[0.08] disabled:opacity-50"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Shuffle</span>
              </button>

              <button
                onClick={handleExportM3U}
                disabled={tracks.length === 0}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] disabled:opacity-50"
                title="Export M3U playlist"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export</span>
              </button>

              {isOwner && !editing && (
                <>
                  <button
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={handleDeletePlaylist}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </Tilt3DCard>

      <div className="glass-panel rounded-2xl p-2 sm:p-3">
        {tracks.length === 0 ? (
          <div className="py-12 text-center text-sm text-zinc-400">
            This playlist is empty. Hover over any track across the app and click the folder+ icon to add songs.
          </div>
        ) : (
          <div className="space-y-0.5">
            {tracks.map((track, idx) => (
              <TrackRow
                key={track._id || idx}
                track={track}
                index={idx}
                trackList={tracks}
                onRemoveFromPlaylist={isOwner ? handleRemoveTrack : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </PageTransition3D>
  );
}
