import React, { useState } from 'react';
import {
  Play,
  Pause,
  Heart,
  ListPlus,
  Trash2,
  FolderPlus,
  Pencil,
  Check,
  Plus,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { usePlaylists } from '../context/PlaylistContext';
import { musicApi } from '../api/client';
import ProceduralCover from './ProceduralCover';

function formatDuration(sec) {
  if (!sec || sec <= 0) return '—:—';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function TrackRow({
  track,
  index,
  trackList,
  onLikeChange,
  onDelete,
  onEdit,
  onRemoveFromPlaylist,
  showDelete = false,
  showPlays = false,
}) {
  const { currentTrack, isPlaying, playTrack, togglePlay, addToQueue, setIsCreatePlaylistOpen } =
    usePlayer();
  const { user, updateUserLikes, showToast } = useAuth();
  const { playlists, addTrackToPlaylist } = usePlaylists();

  const [playlistMenuOpen, setPlaylistMenuOpen] = useState(false);

  const trackId = track._id || track.id;
  const activeId = currentTrack?._id || currentTrack?.id;
  const isCurrent = activeId === trackId;
  const isLiked = user?.likedMusics?.includes(trackId);
  const ownedPlaylists = playlists.filter(
    (p) => (p.owner?._id || p.owner) === user?.id
  );

  const handlePlay = () => {
    if (isCurrent) {
      togglePlay();
    } else {
      playTrack(track, trackList);
    }
  };

  const handleLike = async (e) => {
    e.stopPropagation();
    try {
      const res = await musicApi.toggleLike(trackId);
      updateUserLikes(trackId, res.liked);
      onLikeChange?.(trackId, res.liked, res.likes);
    } catch (err) {
      showToast(err.message || 'Could not update like', 'error');
    }
  };

  const handleQueue = (e) => {
    e.stopPropagation();
    addToQueue(track);
    showToast(`Added "${track.title}" to Playing Next`);
  };

  const handleAddToPlaylist = async (e, playlistId) => {
    e.stopPropagation();
    try {
      await addTrackToPlaylist(playlistId, trackId);
      setPlaylistMenuOpen(false);
    } catch (err) {
      showToast(err.message || 'Failed to add track', 'error');
    }
  };

  return (
    <div
      onClick={handlePlay}
      onMouseLeave={() => setPlaylistMenuOpen(false)}
      className={`group relative flex cursor-pointer items-center justify-between gap-4 rounded-xl px-3 py-2 transition-colors duration-200 ${
        isCurrent ? 'bg-white/[0.08]' : 'hover:bg-white/[0.05]'
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <div className="flex w-5 shrink-0 items-center justify-center font-mono-tech text-xs text-zinc-500">
          {isCurrent && isPlaying ? (
            <span className="h-2 w-2 rounded-full bg-[#1ed760]" />
          ) : (
            <>
              <span className="group-hover:hidden">{index + 1}</span>
              <span className="hidden text-white group-hover:inline">
                {isCurrent ? (
                  <Pause className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" />
                )}
              </span>
            </>
          )}
        </div>

        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-white/10">
          <ProceduralCover
            src={track.coverUri}
            title={track.title}
            subtitle={track.artist?.username}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div
            className={`truncate text-sm font-medium ${
              isCurrent ? 'text-[#1ed760]' : 'text-zinc-100'
            }`}
          >
            {track.title}
          </div>
          <div className="truncate text-xs text-zinc-400">
            {track.artist?.username || 'Artist'}
          </div>
        </div>
      </div>

      <div className="hidden items-center gap-6 text-xs text-zinc-500 sm:flex">
        <span>{track.genre || 'Electronic'}</span>
        {showPlays && (
          <span className="font-mono-tech w-14 text-right text-zinc-400">
            {track.plays || 0} plays
          </span>
        )}
        <span className="font-mono-tech w-11 text-right">
          {formatDuration(track.duration)}
        </span>
      </div>

      <div className="relative flex items-center gap-1">
        <button
          onClick={handleLike}
          className={`rounded-lg p-1.5 transition-colors ${
            isLiked
              ? 'text-[#1ed760]'
              : 'text-zinc-500 opacity-0 hover:text-white group-hover:opacity-100'
          }`}
          title="Favorite"
        >
          <Heart className={`h-4 w-4 ${isLiked ? 'fill-[#1ed760]' : ''}`} />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            setPlaylistMenuOpen((v) => !v);
          }}
          className="rounded-lg p-1.5 text-zinc-500 opacity-0 transition-colors hover:bg-white/[0.08] hover:text-white group-hover:opacity-100"
          title="Add to Playlist"
        >
          <FolderPlus className="h-4 w-4" />
        </button>

        <button
          onClick={handleQueue}
          className="rounded-lg p-1.5 text-zinc-500 opacity-0 transition-colors hover:bg-white/[0.08] hover:text-white group-hover:opacity-100"
          title="Play Next"
        >
          <ListPlus className="h-4 w-4" />
        </button>

        {onEdit && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(track);
            }}
            className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-white/[0.08] hover:text-white"
            title="Edit track"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}

        {onRemoveFromPlaylist && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemoveFromPlaylist(trackId);
            }}
            className="rounded-lg p-1.5 text-zinc-500 opacity-0 transition-colors group-hover:opacity-100 hover:bg-rose-500/15 hover:text-rose-400"
            title="Remove from playlist"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}

        {showDelete && onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(trackId);
            }}
            className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-rose-500/15 hover:text-rose-400"
            title="Delete track"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}

        {/* Add to Playlist Popover */}
        {playlistMenuOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel absolute right-0 top-9 z-40 w-52 rounded-xl p-1.5 shadow-2xl"
          >
            <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Add to Playlist
            </div>
            {ownedPlaylists.length === 0 ? (
              <button
                onClick={() => {
                  setPlaylistMenuOpen(false);
                  setIsCreatePlaylistOpen(true);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-zinc-200 hover:bg-white/[0.08]"
              >
                <Plus className="h-3.5 w-3.5 text-[#1ed760]" />
                <span>Create first playlist</span>
              </button>
            ) : (
              <div className="max-h-44 overflow-y-auto space-y-0.5">
                {ownedPlaylists.map((pl) => {
                  const alreadyIn = pl.musics?.some((m) => (m._id || m) === trackId);
                  return (
                    <button
                      key={pl._id}
                      onClick={(e) => handleAddToPlaylist(e, pl._id)}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-zinc-200 hover:bg-white/[0.08]"
                    >
                      <span className="truncate">{pl.title}</span>
                      {alreadyIn && <Check className="h-3.5 w-3.5 shrink-0 text-[#1ed760]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
