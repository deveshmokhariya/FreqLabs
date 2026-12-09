import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export const ACCENTS = {
  emerald: { name: 'Emerald', hex: '#1db954', bright: '#1ed760' },
  crimson: { name: 'Apple Music', hex: '#fa243c', bright: '#ff3b52' },
  azure: { name: 'Studio Blue', hex: '#0a84ff', bright: '#409cff' },
};

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => {
    try {
      return localStorage.getItem('freqlabs_theme_mode') || 'dark';
    } catch {
      return 'dark';
    }
  });

  const [accentKey, setAccentKey] = useState(() => {
    try {
      return localStorage.getItem('freqlabs_theme_accent') || 'emerald';
    } catch {
      return 'emerald';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = mode;
    if (mode === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
    try {
      localStorage.setItem('freqlabs_theme_mode', mode);
    } catch {
      // ignore
    }
  }, [mode]);

  useEffect(() => {
    const accent = ACCENTS[accentKey] || ACCENTS.emerald;
    const root = document.documentElement;
    root.style.setProperty('--accent', accent.hex);
    root.style.setProperty('--accent-bright', accent.bright);
    try {
      localStorage.setItem('freqlabs_theme_accent', accentKey);
    } catch {
      // ignore
    }
  }, [accentKey]);

  const toggleMode = () => setMode((m) => (m === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeContext.Provider
      value={{
        mode,
        setMode,
        toggleMode,
        accentKey,
        setAccentKey,
        accent: ACCENTS[accentKey] || ACCENTS.emerald,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}

