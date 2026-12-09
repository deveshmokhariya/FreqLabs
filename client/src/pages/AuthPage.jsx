import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Disc3, ArrowRight, User, Mic2, Mail, Lock, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Tilt3DCard from '../components/Tilt3DCard';
import PageTransition3D from '../components/PageTransition3D';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('user');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login, register } = useAuth();
  const { mode: themeMode, toggleMode } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ identifier, password });
      } else {
        await register({ username, email, password, role });
      }
      navigate('/');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition3D className="relative flex min-h-[calc(100vh-3rem)] items-center justify-center px-4 py-10">
      <button
        onClick={toggleMode}
        className="fixed right-5 top-5 z-30 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-zinc-300 backdrop-blur-xl transition-colors hover:text-white"
        title={themeMode === 'dark' ? 'Switch to Apple Silver Light' : 'Switch to Dark Titanium'}
      >
        {themeMode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
      <div className="grid w-full max-w-4xl items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
        {/* Left Editorial Intro */}
        <div className="cursor-parallax-slow space-y-5">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Disc3 className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-semibold text-white">FreqLabs</span>
          </div>

          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">
            Music, crafted with clarity.
          </h1>

          <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
            Stream your library, explore albums, and publish new releases directly to your Artist Studio.
          </p>
        </div>

        {/* Right Frosted Auth Card */}
        <Tilt3DCard intensity={2} className="glass-panel rounded-2xl p-7 sm:p-8">
          <div className="relative z-20">
            {/* Segmented Mode Control (Apple style) */}
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-white/[0.05] p-1 border border-white/[0.06]">
              {[
                { id: 'login', label: 'Sign In' },
                { id: 'register', label: 'Create Account' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id);
                    setError('');
                  }}
                  className="relative rounded-lg py-2 text-xs font-semibold transition-colors"
                >
                  {mode === tab.id && (
                    <motion.div
                      layoutId="authModePill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white/[0.12] border border-white/10"
                    />
                  )}
                  <span
                    className={`relative z-10 ${
                      mode === tab.id ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {tab.label}
                  </span>
                </button>
              ))}
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
              >
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { id: 'user', label: 'Listener', icon: User, desc: 'Stream & save' },
                      { id: 'artist', label: 'Artist', icon: Mic2, desc: 'Upload & albums' },
                    ].map(({ id, label, icon: Icon, desc }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setRole(id)}
                        className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                          role === id
                            ? 'border-white/25 bg-white/[0.09] text-white'
                            : 'border-white/[0.07] bg-white/[0.02] text-zinc-400 hover:border-white/15'
                        }`}
                      >
                        <Icon className={`h-4 w-4 ${role === id ? 'text-[#1ed760]' : ''}`} />
                        <div>
                          <div className="text-xs font-semibold">{label}</div>
                          <div className="text-[11px] text-zinc-400">{desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Username</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="username"
                        className="w-full rounded-xl border border-white/10 bg-black/35 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-white/30"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full rounded-xl border border-white/10 bg-black/35 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-white/30"
                      />
                    </div>
                  </div>
                </>
              )}

              {mode === 'login' && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Email or Username
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="username or email"
                      className="w-full rounded-xl border border-white/10 bg-black/35 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-white/30"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/10 bg-black/35 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-white/30"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-semibold text-black transition-all hover:bg-zinc-200 active:scale-[0.99] disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? 'Connecting...'
                    : mode === 'login'
                    ? 'Continue'
                    : 'Create Account'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </Tilt3DCard>
      </div>
    </PageTransition3D>
  );
}
