import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Disc3 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CursorProvider } from './context/CursorContext';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import { PlaylistProvider } from './context/PlaylistContext';
import { ThemeProvider } from './context/ThemeContext';
import SonicScene3D from './components/SonicScene3D';
import ReactiveCursor from './components/ReactiveCursor';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import PlayerBar from './components/PlayerBar';
import VisualizerModal from './components/VisualizerModal';
import QueueDrawer from './components/QueueDrawer';
import CommandPalette from './components/CommandPalette';
import EqualizerModal from './components/EqualizerModal';
import CreatePlaylistModal from './components/CreatePlaylistModal';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import AlbumDetailPage from './pages/AlbumDetailPage';
import LikedPage from './pages/LikedPage';
import StudioPage from './pages/StudioPage';
import PlaylistDetailPage from './pages/PlaylistDetailPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Disc3 className="h-8 w-8 animate-spin text-zinc-400" />
          <span className="text-xs font-medium text-zinc-500">
            Loading library...
          </span>
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  return children;
}

function ToastOverlay() {
  const { toast } = useAuth();
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className={`fixed right-5 top-5 z-[9990] rounded-xl border px-4 py-2.5 text-xs font-medium shadow-2xl backdrop-blur-2xl ${
            toast.type === 'error'
              ? 'border-rose-500/35 bg-rose-950/85 text-rose-200'
              : 'border-white/15 bg-zinc-900/85 text-zinc-100'
          }`}
        >
          {toast.message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function GlobalShortcuts() {
  const { user } = useAuth();
  const {
    togglePlay,
    nextTrack,
    prevTrack,
    toggleMute,
    setIsCommandOpen,
    setIsVisualizerOpen,
    setIsEqOpen,
  } = usePlayer();

  useEffect(() => {
    if (!user) return;
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen((v) => !v);
        return;
      }

      if (isTyping) return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.shiftKey && e.key === 'ArrowRight') {
        e.preventDefault();
        nextTrack();
      } else if (e.shiftKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        prevTrack();
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute();
      } else if (e.key.toLowerCase() === 'l') {
        setIsVisualizerOpen((v) => !v);
      } else if (e.key.toLowerCase() === 'e') {
        setIsEqOpen((v) => !v);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [user, togglePlay, nextTrack, prevTrack, toggleMute, setIsCommandOpen, setIsVisualizerOpen, setIsEqOpen]);

  return null;
}

function AppShell() {
  const location = useLocation();
  const { user } = useAuth();
  const isAuthPage = location.pathname === '/auth';

  return (
    <div className="relative min-h-screen w-full text-white">
      <SonicScene3D />
      <ReactiveCursor />
      <ToastOverlay />
      <GlobalShortcuts />

      <div className="relative z-10 mx-auto max-w-[1440px] px-3 py-4 sm:px-5 sm:py-5">
        {isAuthPage || !user ? (
          <div>
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route
                  path="/auth"
                  element={user ? <Navigate to="/" replace /> : <AuthPage />}
                />
                <Route path="*" element={<Navigate to="/auth" replace />} />
              </Routes>
            </AnimatePresence>
          </div>
        ) : (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            <div className="lg:sticky lg:top-5">
              <Sidebar />
            </div>

            <main className="min-w-0 flex-1">
              <TopBar />
              <AnimatePresence mode="wait">
                <Routes location={location} key={location.pathname}>
                  <Route
                    path="/"
                    element={
                      <ProtectedRoute>
                        <HomePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/explore"
                    element={
                      <ProtectedRoute>
                        <ExplorePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/album/:albumId"
                    element={
                      <ProtectedRoute>
                        <AlbumDetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/playlist/:playlistId"
                    element={
                      <ProtectedRoute>
                        <PlaylistDetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/liked"
                    element={
                      <ProtectedRoute>
                        <LikedPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/studio"
                    element={
                      <ProtectedRoute>
                        <StudioPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </AnimatePresence>
            </main>
          </div>
        )}
      </div>

      {user && (
        <>
          <PlayerBar />
          <QueueDrawer />
          <VisualizerModal />
          <CommandPalette />
          <EqualizerModal />
          <CreatePlaylistModal />
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <CursorProvider>
        <AuthProvider>
          <PlaylistProvider>
            <PlayerProvider>
              <AppShell />
            </PlayerProvider>
          </PlaylistProvider>
        </AuthProvider>
      </CursorProvider>
    </ThemeProvider>
  );
}
