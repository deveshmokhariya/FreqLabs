import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Home,
  Compass,
  Heart,
  Mic2,
  LogOut,
  Disc3,
  Plus,
  ListMusic,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePlaylists } from '../context/PlaylistContext';
import { usePlayer } from '../context/PlayerContext';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { playlists } = usePlaylists();
  const { currentTrack, isMiniPlayer, setIsCreatePlaylistOpen } = usePlayer();
  const location = useLocation();

  const navItems = [
    { to: '/', label: 'Listen Now', icon: Home },
    { to: '/explore', label: 'Browse', icon: Compass },
    { to: '/liked', label: 'Liked Songs', icon: Heart },
    { to: '/studio', label: 'Artist Studio', icon: Mic2 },
  ];

  // Reserve bottom space when the dock PlayerBar is visible so the account/logout card never gets covered
  const reservePlayerSpace = Boolean(currentTrack) && !isMiniPlayer;

  return (
    <>
      {/* Desktop macOS-style Sidebar */}
      <aside
        className={`hidden w-60 shrink-0 flex-col justify-between glass-panel rounded-2xl p-4 transition-[height] duration-300 lg:flex ${
          reservePlayerSpace ? 'h-[calc(100vh-7.75rem)]' : 'h-[calc(100vh-2.5rem)]'
        }`}
      >
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Brand */}
          <div className="mb-6 flex items-center gap-3 px-2.5 pt-1">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-xl text-black"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Disc3 className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="font-display text-base font-semibold tracking-tight text-white">
              FreqLabs
            </span>
          </div>

          {/* Primary Nav */}
          <div className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Library
          </div>
          <nav className="space-y-1">
            {navItems.map(({ to, label, icon: Icon }) => {
              const isActive =
                to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
              return (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className="relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors"
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebarActivePill"
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-white/[0.09] border border-white/[0.08]"
                    />
                  )}
                  <Icon
                    className={`relative z-10 h-4 w-4 transition-colors ${
                      isActive ? 'text-[var(--accent-bright)]' : 'text-zinc-400'
                    }`}
                    style={isActive ? { color: 'var(--accent-bright)' } : undefined}
                  />
                  <span
                    className={`relative z-10 transition-colors ${
                      isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {label}
                  </span>
                </NavLink>
              );
            })}
          </nav>

          {/* Playlists Section */}
          <div className="mt-6 flex items-center justify-between px-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Playlists
            </span>
            <button
              onClick={() => setIsCreatePlaylistOpen(true)}
              className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
              title="New Playlist"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-1.5 flex-1 space-y-0.5 overflow-y-auto pr-1">
            {playlists.length === 0 ? (
              <button
                onClick={() => setIsCreatePlaylistOpen(true)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-zinc-500 transition-colors hover:bg-white/[0.04] hover:text-zinc-300"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create playlist</span>
              </button>
            ) : (
              playlists.map((pl) => {
                const to = `/playlist/${pl._id}`;
                const isActive = location.pathname === to;
                return (
                  <NavLink
                    key={pl._id}
                    to={to}
                    className="relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors"
                  >
                    {isActive && (
                      <motion.div
                        layoutId="sidebarActivePill"
                        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                        className="absolute inset-0 rounded-xl bg-white/[0.09] border border-white/[0.08]"
                      />
                    )}
                    <ListMusic
                      className="relative z-10 h-3.5 w-3.5 shrink-0 text-zinc-400"
                      style={isActive ? { color: 'var(--accent-bright)' } : undefined}
                    />
                    <span
                      className={`relative z-10 truncate ${
                        isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {pl.title}
                    </span>
                  </NavLink>
                );
              })
            )}
          </div>
        </div>

        {/* User Footer — now safely positioned above PlayerBar */}
        {user && (
          <div className="mt-3 flex shrink-0 items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-zinc-800 text-xs font-semibold uppercase text-white">
                {user.username?.[0] || 'U'}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-medium text-white">
                  {user.username}
                </div>
                <div className="text-[10px] capitalize text-zinc-400">
                  {user.role}
                </div>
              </div>
            </div>
            <button
              onClick={logout}
              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-rose-500/15 hover:text-rose-400"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Top Nav Bar */}
      <div className="mb-4 flex items-center justify-between glass-panel rounded-2xl px-4 py-2.5 lg:hidden">
        <div className="flex items-center gap-2">
          <div
            className="flex h-7 w-7 items-center justify-center rounded-lg"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Disc3 className="h-4 w-4 text-white" />
          </div>
          <span className="font-display text-sm font-semibold text-white">FreqLabs</span>
        </div>
        <div className="flex items-center gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              title={label}
              className={({ isActive }) =>
                `rounded-lg p-2 transition-colors ${
                  isActive ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4" />
            </NavLink>
          ))}
          <button
            onClick={() => setIsCreatePlaylistOpen(true)}
            title="New Playlist"
            className="rounded-lg p-2 text-zinc-400 hover:text-white"
          >
            <Plus className="h-4 w-4" />
          </button>
          {user && (
            <button
              onClick={logout}
              title="Sign out"
              className="rounded-lg p-2 text-zinc-400 hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </>
  );
}
