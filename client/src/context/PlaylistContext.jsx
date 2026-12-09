import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { playlistApi } from '../api/client';
import { useAuth } from './AuthContext';

const PlaylistContext = createContext(null);

export function PlaylistProvider({ children }) {
  const { user, showToast } = useAuth();
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshPlaylists = useCallback(async () => {
    if (!user) {
      setPlaylists([]);
      return;
    }
    setLoading(true);
    try {
      const res = await playlistApi.getAll();
      setPlaylists(res.playlists || []);
    } catch {
      // non-blocking
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshPlaylists();
  }, [refreshPlaylists]);

  const createPlaylist = async (payload) => {
    const res = await playlistApi.create(payload);
    setPlaylists((prev) => [res.playlist, ...prev]);
    showToast(`Playlist "${res.playlist.title}" created`);
    return res.playlist;
  };

  const addTrackToPlaylist = async (playlistId, musicId) => {
    const res = await playlistApi.addTrack(playlistId, musicId);
    setPlaylists((prev) =>
      prev.map((p) => (p._id === playlistId ? res.playlist : p))
    );
    showToast(`Added to "${res.playlist.title}"`);
    return res.playlist;
  };

  const removeTrackFromPlaylist = async (playlistId, musicId) => {
    const res = await playlistApi.removeTrack(playlistId, musicId);
    setPlaylists((prev) =>
      prev.map((p) => (p._id === playlistId ? res.playlist : p))
    );
    showToast(`Removed from "${res.playlist.title}"`);
    return res.playlist;
  };

  const updatePlaylist = async (playlistId, payload) => {
    const res = await playlistApi.update(playlistId, payload);
    setPlaylists((prev) =>
      prev.map((p) => (p._id === playlistId ? res.playlist : p))
    );
    showToast('Playlist updated');
    return res.playlist;
  };

  const deletePlaylist = async (playlistId) => {
    await playlistApi.remove(playlistId);
    setPlaylists((prev) => prev.filter((p) => p._id !== playlistId));
    showToast('Playlist deleted');
  };

  return (
    <PlaylistContext.Provider
      value={{
        playlists,
        loading,
        refreshPlaylists,
        createPlaylist,
        addTrackToPlaylist,
        removeTrackFromPlaylist,
        updatePlaylist,
        deletePlaylist,
      }}
    >
      {children}
    </PlaylistContext.Provider>
  );
}

export function usePlaylists() {
  const ctx = useContext(PlaylistContext);
  if (!ctx) throw new Error('usePlaylists must be used inside PlaylistProvider');
  return ctx;
}
