import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  Keyboard,
  Clock,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { useTheme, ACCENTS } from '../context/ThemeContext';

function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function TopBar() {
  const navigate = useNavigate();
  const { setIsCommandOpen, setIsEqOpen, sleepRemaining, activePreset } = usePlayer();
  const { user, logout } = useAuth();
  const { mode, toggleMode, accentKey, setAccentKey } = useTheme();

  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  return (
    <header className="relative z-30 mb-6 flex items-center justify-between gap-3">
      {/* Left: History + Spotlight Search Trigger */}
      <div className="flex flex-1 items-center gap-2.5">
        <div className="hidden items-center gap-1 sm:flex">
          <button
            onClick={() => navigate(-1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
            title="Back"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => navigate(1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
            title="Forward"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <button
          onClick={() => setIsCommandOpen(true)}
          className="flex w-full max-w-sm items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-2 text-xs text-zinc-400 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-zinc-200"
        >
          <span className="flex items-center gap-2.5 truncate">
            <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <span className="truncate">Search tracks, albums, playlists...</span>
          </span>
          <kbd className="hidden rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-medium text-zinc-400 sm:inline-block">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right: Sleep Timer, Theme Toggle, EQ, Shortcuts & Always-Visible Account Pill */}
      <div className="relative flex items-center gap-2">
        {sleepRemaining !== null && (
          <button
            onClick={() => setIsEqOpen(true)}
            className="font-mono-tech flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-[11px]"
            style={{ color: 'var(--accent-bright)' }}
            title="Sleep Timer active"
          >
            <Clock className="h-3 w-3" />
            <span>{formatTimer(sleepRemaining)}</span>
          </button>
        )}

        <button
          onClick={toggleMode}
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white"
          title={mode === 'dark' ? 'Switch to Apple Silver Light' : 'Switch to Dark Titanium'}
        >
          {mode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          onClick={() => setIsEqOpen(true)}
          className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white"
          title="Audio Equalizer & Speed"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: 'var(--accent-bright)' }} />
          <span className="hidden sm:inline">{activePreset}</span>
        </button>

        <button
          onClick={() => {
            setShowShortcuts((s) => !s);
            setShowAccountMenu(false);
          }}
          className="hidden h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white sm:flex"
          title="Keyboard Shortcuts"
        >
          <Keyboard className="h-4 w-4" />
        </button>

        {/* Always-Visible Account & Sign Out Menu */}
        {user && (
          <div className="relative">
            <button
              onClick={() => {
                setShowAccountMenu((s) => !s);
                setShowShortcuts(false);
              }}
              className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] py-1.5 pl-2 pr-2.5 text-xs font-medium text-white transition-colors hover:bg-white/[0.08]"
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold uppercase text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {user.username?.[0] || 'U'}
              </span>
              <span className="hidden max-w-[90px] truncate md:inline">{user.username}</span>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
            </button>

            {showAccountMenu && (
              <div
                onMouseLeave={() => setShowAccountMenu(false)}
                className="glass-panel absolute right-0 top-11 z-50 w-60 rounded-2xl p-3 shadow-2xl"
              >
                <div className="border-b border-white/[0.07] pb-2.5 mb-2.5">
                  <div className="truncate text-xs font-semibold text-white">{user.username}</div>
                  <div className="truncate text-[11px] text-zinc-400">{user.email}</div>
                  <span
                    className="mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--accent) 18%, transparent)',
                      color: 'var(--accent-bright)',
                    }}
                  >
                    {user.role} account
                  </span>
                </div>

                {/* Theme Accent Dots */}
                <div className="mb-3">
                  <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Accent Color
                  </div>
                  <div className="flex items-center gap-2">
                    {Object.entries(ACCENTS).map(([key, item]) => (
                      <button
                        key={key}
                        onClick={() => setAccentKey(key)}
                        className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] transition-colors ${
                          accentKey === key
                            ? 'border-white/30 bg-white/[0.09] text-white'
                            : 'border-transparent text-zinc-400 hover:bg-white/[0.05]'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: item.hex }}
                        />
                        <span>{item.name.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/15"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        )}

        {showShortcuts && (
          <div
            onMouseLeave={() => setShowShortcuts(false)}
            className="glass-panel absolute right-0 top-11 z-50 w-64 rounded-2xl p-3.5 shadow-2xl"
          >
            <div className="mb-2 text-xs font-semibold text-white">Keyboard Shortcuts</div>
            <div className="space-y-1.5 text-[11px] text-zinc-400">
              {[
                ['Space', 'Play / Pause'],
                ['⌘K / Ctrl+K', 'Quick Search'],
                ['Shift + ← / →', 'Prev / Next Track'],
                ['M', 'Mute / Unmute'],
                ['L', 'Toggle Now Playing'],
                ['E', 'Toggle Equalizer'],
              ].map(([key, desc]) => (
                <div key={key} className="flex items-center justify-between">
                  <span>{desc}</span>
                  <kbd className="rounded border border-white/10 bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-zinc-200">
                    {key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
