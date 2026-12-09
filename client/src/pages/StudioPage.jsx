import React, { useEffect, useState, useCallback } from 'react';
import {
  Upload,
  Disc3,
  Image as ImageIcon,
  Music,
  Check,
  Trash2,
  Lock,
  Headphones,
  Heart,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { musicApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Tilt3DCard from '../components/Tilt3DCard';
import PageTransition3D from '../components/PageTransition3D';
import TrackRow from '../components/TrackRow';
import ProceduralCover from '../components/ProceduralCover';

const GENRES = ['Electronic', 'Hip-Hop', 'Pop', 'Lo-Fi', 'Synthwave', 'Rock', 'Ambient', 'Indie'];

function probeAudioDuration(file) {
  return new Promise((resolve) => {
    try {
      const url = URL.createObjectURL(file);
      const audio = new Audio();
      audio.src = url;
      audio.addEventListener('loadedmetadata', () => {
        const dur = Math.round(audio.duration || 0);
        URL.revokeObjectURL(url);
        resolve(dur);
      });
      audio.addEventListener('error', () => {
        URL.revokeObjectURL(url);
        resolve(0);
      });
    } catch {
      resolve(0);
    }
  });
}

export default function StudioPage() {
  const { user, showToast } = useAuth();

  const [myMusics, setMyMusics] = useState([]);
  const [myAlbums, setMyAlbums] = useState([]);
  const [stats, setStats] = useState({ totalPlays: 0, totalLikes: 0, tracksCount: 0, albumsCount: 0 });
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('Electronic');
  const [audioFile, setAudioFile] = useState(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState('');
  const [coverFile, setCoverFile] = useState(null);
  const [coverUri, setCoverUri] = useState('');
  const [uploading, setUploading] = useState(false);

  const [albumTitle, setAlbumTitle] = useState('');
  const [albumDesc, setAlbumDesc] = useState('');
  const [albumGenre, setAlbumGenre] = useState('Album');
  const [albumCoverUri, setAlbumCoverUri] = useState('');
  const [selectedTracks, setSelectedTracks] = useState([]);
  const [creatingAlbum, setCreatingAlbum] = useState(false);

  // Edit Track Modal state
  const [editingTrack, setEditingTrack] = useState(null);
  const [editTrackTitle, setEditTrackTitle] = useState('');
  const [editTrackGenre, setEditTrackGenre] = useState('Electronic');
  const [editTrackCover, setEditTrackCover] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const isArtist = user?.role === 'artist';

  const loadMyCatalog = useCallback(async () => {
    if (!isArtist) {
      setLoading(false);
      return;
    }
    try {
      const res = await musicApi.getMyUploads();
      setMyMusics(res.musics || []);
      setMyAlbums(res.albums || []);
      if (res.stats) setStats(res.stats);
    } catch (err) {
      showToast(err.message || 'Could not load studio catalog', 'error');
    } finally {
      setLoading(false);
    }
  }, [isArtist, showToast]);

  useEffect(() => {
    loadMyCatalog();
  }, [loadMyCatalog]);

  useEffect(() => {
    if (!audioFile) {
      setAudioPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(audioFile);
    setAudioPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [audioFile]);

  const handleUploadTrack = async (e) => {
    e.preventDefault();
    if (!audioFile || !title.trim()) {
      showToast('Provide both a track title and an audio file', 'error');
      return;
    }
    setUploading(true);
    try {
      const duration = await probeAudioDuration(audioFile);
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('genre', genre);
      fd.append('duration', String(duration));
      if (coverUri.trim()) fd.append('coverUri', coverUri.trim());
      fd.append('music', audioFile);
      if (coverFile) fd.append('cover', coverFile);

      const res = await musicApi.uploadMusic(fd);
      setMyMusics((prev) => [res.music, ...prev]);
      setStats((s) => ({ ...s, tracksCount: s.tracksCount + 1 }));
      setTitle('');
      setAudioFile(null);
      setCoverFile(null);
      setCoverUri('');
      showToast(`"${res.music.title}" published`);
    } catch (err) {
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    if (!albumTitle.trim()) {
      showToast('Enter an album title', 'error');
      return;
    }
    setCreatingAlbum(true);
    try {
      const res = await musicApi.createAlbum({
        title: albumTitle.trim(),
        description: albumDesc.trim(),
        genre: albumGenre,
        coverUri: albumCoverUri.trim(),
        musics: selectedTracks,
      });
      setMyAlbums((prev) => [res.album, ...prev]);
      setStats((s) => ({ ...s, albumsCount: s.albumsCount + 1 }));
      setAlbumTitle('');
      setAlbumDesc('');
      setAlbumCoverUri('');
      setSelectedTracks([]);
      showToast(`Album "${res.album.title}" created`);
    } catch (err) {
      showToast(err.message || 'Album creation failed', 'error');
    } finally {
      setCreatingAlbum(false);
    }
  };

  const openEditModal = (track) => {
    setEditingTrack(track);
    setEditTrackTitle(track.title);
    setEditTrackGenre(track.genre || 'Electronic');
    setEditTrackCover(track.coverUri || '');
  };

  const handleSaveTrackEdit = async (e) => {
    e.preventDefault();
    if (!editingTrack) return;
    setSavingEdit(true);
    try {
      const res = await musicApi.updateMusic(editingTrack._id, {
        title: editTrackTitle,
        genre: editTrackGenre,
        coverUri: editTrackCover,
      });
      setMyMusics((prev) =>
        prev.map((m) => (m._id === res.music._id ? res.music : m))
      );
      setEditingTrack(null);
      showToast('Track updated');
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const toggleTrackSelection = (id) => {
    setSelectedTracks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteTrack = async (id) => {
    try {
      await musicApi.deleteMusic(id);
      setMyMusics((prev) => prev.filter((m) => m._id !== id));
      setStats((s) => ({ ...s, tracksCount: Math.max(0, s.tracksCount - 1) }));
      showToast('Track deleted');
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    }
  };

  const handleDeleteAlbum = async (id) => {
    try {
      await musicApi.deleteAlbum(id);
      setMyAlbums((prev) => prev.filter((a) => a._id !== id));
      setStats((s) => ({ ...s, albumsCount: Math.max(0, s.albumsCount - 1) }));
      showToast('Album deleted');
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    }
  };

  if (!isArtist) {
    return (
      <PageTransition3D className="pb-28">
        <div className="glass-panel mx-auto max-w-lg rounded-2xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-zinc-300">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-xl font-semibold text-white">
            Artist Studio
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            You are signed in as <span className="text-white">{user?.username}</span> (listener). Create or sign in with an artist account to upload tracks and manage albums.
          </p>
        </div>
      </PageTransition3D>
    );
  }

  return (
    <PageTransition3D className="space-y-8 pb-28">
      <div className="border-b border-white/[0.07] pb-5">
        <p className="text-xs font-medium text-zinc-400">Creators</p>
        <h1 className="font-display mt-0.5 text-3xl font-bold text-white">Artist Studio</h1>
      </div>

      {/* Analytics KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Streams', value: stats.totalPlays, icon: Headphones },
          { label: 'Total Likes', value: stats.totalLikes, icon: Heart },
          { label: 'Published Tracks', value: stats.tracksCount, icon: Music },
          { label: 'Albums', value: stats.albumsCount, icon: Disc3 },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="glass-panel rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>{label}</span>
              <Icon className="h-4 w-4 text-zinc-500" />
            </div>
            <div className="font-mono-tech mt-2 text-2xl font-bold text-white">
              {value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Upload Track */}
        <Tilt3DCard intensity={2} className="glass-panel rounded-2xl p-6">
          <form onSubmit={handleUploadTrack} className="relative z-20 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.07] text-white">
                <Upload className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-white">Upload Track</h2>
                <p className="text-xs text-zinc-400">Audio is stored on ImageKit & synced to MongoDB</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Track title"
                  className="w-full rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-sm text-white outline-none focus:border-white/30"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Genre</label>
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-sm text-white outline-none focus:border-white/30 [&>option]:bg-zinc-900 [&>option]:text-white"
                >
                  {GENRES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-4 text-center transition-colors hover:border-white/30 hover:bg-white/[0.04]">
                <Music className="h-5 w-5 text-zinc-300" />
                <span className="max-w-full truncate text-xs text-zinc-300">
                  {audioFile ? audioFile.name : 'Select audio file'}
                </span>
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                />
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-4 text-center transition-colors hover:border-white/30 hover:bg-white/[0.04]">
                <ImageIcon className="h-5 w-5 text-zinc-300" />
                <span className="max-w-full truncate text-xs text-zinc-300">
                  {coverFile ? coverFile.name : 'Optional cover image'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            {audioPreviewUrl && (
              <div className="rounded-xl border border-white/10 bg-black/30 p-2.5">
                <div className="mb-1 text-[10px] uppercase tracking-wider text-zinc-400">
                  Local Audio Preview
                </div>
                <audio controls src={audioPreviewUrl} className="h-8 w-full" />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Or Cover URL (Optional)
              </label>
              <input
                type="url"
                value={coverUri}
                onChange={(e) => setCoverUri(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-xs text-white outline-none focus:border-white/30"
              />
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="w-full rounded-xl bg-white py-2.5 text-sm font-semibold text-black transition-colors hover:bg-zinc-200 disabled:opacity-60"
            >
              {uploading ? 'Uploading...' : 'Publish Track'}
            </button>
          </form>
        </Tilt3DCard>

        {/* Create Album */}
        <Tilt3DCard intensity={2} className="glass-panel rounded-2xl p-6">
          <form onSubmit={handleCreateAlbum} className="relative z-20 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.07] text-white">
                <Disc3 className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-white">Create Album</h2>
                <p className="text-xs text-zinc-400">Group your uploaded tracks into a release</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Album Title</label>
                <input
                  type="text"
                  required
                  value={albumTitle}
                  onChange={(e) => setAlbumTitle(e.target.value)}
                  placeholder="Album title"
                  className="w-full rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-sm text-white outline-none focus:border-white/30"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Format / Genre</label>
                <input
                  type="text"
                  value={albumGenre}
                  onChange={(e) => setAlbumGenre(e.target.value)}
                  placeholder="Album"
                  className="w-full rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-sm text-white outline-none focus:border-white/30"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Description</label>
              <input
                type="text"
                value={albumDesc}
                onChange={(e) => setAlbumDesc(e.target.value)}
                placeholder="Notes about this release..."
                className="w-full rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-xs text-white outline-none focus:border-white/30"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Cover URL (Optional)
              </label>
              <input
                type="url"
                value={albumCoverUri}
                onChange={(e) => setAlbumCoverUri(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-xs text-white outline-none focus:border-white/30"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Tracks ({selectedTracks.length} selected)
              </label>
              <div className="max-h-32 space-y-1 overflow-y-auto rounded-xl border border-white/10 bg-black/25 p-2">
                {myMusics.length === 0 ? (
                  <p className="py-3 text-center text-xs text-zinc-500">
                    Upload a track first to add it here.
                  </p>
                ) : (
                  myMusics.map((m) => {
                    const checked = selectedTracks.includes(m._id);
                    return (
                      <button
                        type="button"
                        key={m._id}
                        onClick={() => toggleTrackSelection(m._id)}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs transition-colors ${
                          checked
                            ? 'bg-white/12 text-white'
                            : 'text-zinc-400 hover:bg-white/[0.05]'
                        }`}
                      >
                        <span className="truncate">{m.title}</span>
                        {checked && <Check className="h-3.5 w-3.5 shrink-0 text-[#1ed760]" />}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={creatingAlbum}
              className="w-full rounded-xl border border-white/15 bg-white/10 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15 disabled:opacity-60"
            >
              {creatingAlbum ? 'Creating...' : 'Create Album'}
            </button>
          </form>
        </Tilt3DCard>
      </div>

      {/* Uploaded Tracks */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-white">
          Your Tracks ({myMusics.length})
        </h2>
        <div className="glass-panel rounded-2xl p-2 sm:p-3">
          {loading ? (
            <div className="h-24 animate-pulse rounded-xl bg-white/[0.04]" />
          ) : myMusics.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-400">
              No uploaded tracks yet.
            </p>
          ) : (
            <div className="space-y-0.5">
              {myMusics.map((track, idx) => (
                <TrackRow
                  key={track._id}
                  track={track}
                  index={idx}
                  trackList={myMusics}
                  showPlays
                  showDelete
                  onEdit={openEditModal}
                  onDelete={handleDeleteTrack}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {myAlbums.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-white">
            Your Albums ({myAlbums.length})
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {myAlbums.map((album) => (
              <div
                key={album._id}
                className="flex items-center justify-between gap-3 glass-panel rounded-xl p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg">
                    <ProceduralCover
                      src={album.coverUri || album.musics?.[0]?.coverUri}
                      title={album.title}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-white">{album.title}</div>
                    <div className="text-xs text-zinc-400">
                      {album.musics?.length || 0} tracks
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteAlbum(album._id)}
                  className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-rose-500/15 hover:text-rose-400"
                  title="Delete album"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Edit Track Modal */}
      <AnimatePresence>
        {editingTrack && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingTrack(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel w-full max-w-md rounded-2xl p-6 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-white">Edit Track</h3>
                <button
                  onClick={() => setEditingTrack(null)}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleSaveTrackEdit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-300">Title</label>
                  <input
                    type="text"
                    required
                    value={editTrackTitle}
                    onChange={(e) => setEditTrackTitle(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-300">Genre</label>
                  <select
                    value={editTrackGenre}
                    onChange={(e) => setEditTrackGenre(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-sm text-white outline-none focus:border-white/30 [&>option]:bg-zinc-900 [&>option]:text-white"
                  >
                    {GENRES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-300">Cover URL</label>
                  <input
                    type="url"
                    value={editTrackCover}
                    onChange={(e) => setEditTrackCover(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-white/10 bg-black/35 px-3.5 py-2 text-xs text-white outline-none focus:border-white/30"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="w-full rounded-xl bg-white py-2.5 text-sm font-semibold text-black hover:bg-zinc-200 disabled:opacity-60"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition3D>
  );
}
