import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { musicApi } from '../api/client';

const PlayerContext = createContext(null);

export const EQ_BANDS = [
  { freq: 60, label: '60Hz' },
  { freq: 230, label: '230Hz' },
  { freq: 910, label: '910Hz' },
  { freq: 3600, label: '3.6kHz' },
  { freq: 14000, label: '14kHz' },
];

export const EQ_PRESETS = {
  Flat: [0, 0, 0, 0, 0],
  'Bass Boost': [6, 3.5, 0, 0.5, 1],
  Electronic: [4.5, 1.5, -1, 2.5, 4.5],
  Vocal: [-2, -0.5, 4, 3.5, 1.5],
  'Late Night': [3, 1.5, 0, 1, -2],
  Studio: [1.5, 0.5, 0, 2, 3],
};

const HISTORY_STORAGE_KEY = 'freqlabs_recent_tracks_v1';

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const pannerRef = useRef(null);
  const filtersRef = useRef([]);
  const sourceConnectedRef = useRef(false);
  const corsAudioOkRef = useRef(true);
  const fadeIntervalRef = useRef(null);

  const audioDataRef = useRef({
    bass: 0,
    mid: 0,
    treble: 0,
    overall: 0,
    bins: new Uint8Array(64),
  });

  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState('all'); // 'off' | 'all' | 'one'
  const [playbackRate, setPlaybackRateState] = useState(1);

  // Equalizer, Stereo Pan & Smooth Fade
  const [eqGains, setEqGains] = useState([0, 0, 0, 0, 0]);
  const [activePreset, setActivePreset] = useState('Flat');
  const [stereoPan, setStereoPanState] = useState(0); // -1 (L) to +1 (R)
  const [fadeDuration, setFadeDuration] = useState(0); // 0, 1.5, 3 seconds

  // A-B Section Looper
  const [loopA, setLoopA] = useState(null);
  const [loopB, setLoopB] = useState(null);

  // Sleep timer
  const [sleepRemaining, setSleepRemaining] = useState(null);

  // Global UI sheets/modals
  const [isVisualizerOpen, setIsVisualizerOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [isEqOpen, setIsEqOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);
  const [isMiniPlayer, setIsMiniPlayer] = useState(false);

  const [recentlyPlayed, setRecentlyPlayed] = useState(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const currentTrack = currentIndex >= 0 && currentIndex < queue.length ? queue[currentIndex] : null;

  const pushRecentTrack = useCallback((track) => {
    if (!track) return;
    const id = track._id || track.id;
    setRecentlyPlayed((prev) => {
      const next = [track, ...prev.filter((t) => (t._id || t.id) !== id)].slice(0, 12);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, []);

  const initAnalyser = useCallback(() => {
    if (sourceConnectedRef.current || !audioRef.current) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.82;

      const source = ctx.createMediaElementSource(audioRef.current);

      const filters = EQ_BANDS.map((band, i) => {
        const filter = ctx.createBiquadFilter();
        filter.type = i === 0 ? 'lowshelf' : i === EQ_BANDS.length - 1 ? 'highshelf' : 'peaking';
        filter.frequency.value = band.freq;
        filter.Q.value = 1.0;
        filter.gain.value = eqGains[i] || 0;
        return filter;
      });

      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (panner) panner.pan.value = stereoPan;

      let node = source;
      filters.forEach((f) => {
        node.connect(f);
        node = f;
      });
      if (panner) {
        node.connect(panner);
        node = panner;
      }
      node.connect(analyser);
      analyser.connect(ctx.destination);

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      filtersRef.current = filters;
      pannerRef.current = panner;
      sourceConnectedRef.current = true;
    } catch {
      corsAudioOkRef.current = false;
    }
  }, [eqGains, stereoPan]);

  useEffect(() => {
    filtersRef.current.forEach((filter, i) => {
      if (filter) filter.gain.value = eqGains[i] || 0;
    });
  }, [eqGains]);

  useEffect(() => {
    if (pannerRef.current) {
      pannerRef.current.pan.value = stereoPan;
    }
  }, [stereoPan]);

  const setBandGain = useCallback((index, value) => {
    setActivePreset('Custom');
    setEqGains((prev) => prev.map((g, i) => (i === index ? value : g)));
  }, []);

  const applyEqPreset = useCallback((presetName) => {
    const gains = EQ_PRESETS[presetName];
    if (!gains) return;
    setActivePreset(presetName);
    setEqGains([...gains]);
  }, []);

  const setStereoPan = useCallback((val) => {
    setStereoPanState(Math.max(-1, Math.min(1, val)));
  }, []);

  const setPlaybackRate = useCallback((rate) => {
    setPlaybackRateState(rate);
    if (audioRef.current) audioRef.current.playbackRate = rate;
  }, []);

  const clearLoop = useCallback(() => {
    setLoopA(null);
    setLoopB(null);
  }, []);

  // Reset A-B loop when changing tracks
  useEffect(() => {
    clearLoop();
  }, [currentIndex, clearLoop]);

  useEffect(() => {
    if (sleepRemaining === null) return;
    if (sleepRemaining <= 0) {
      setIsPlaying(false);
      setSleepRemaining(null);
      return;
    }
    const timer = setInterval(() => {
      setSleepRemaining((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearInterval(timer);
  }, [sleepRemaining]);

  const startSleepTimer = useCallback((minutes) => {
    if (!minutes) {
      setSleepRemaining(null);
      return;
    }
    setSleepRemaining(minutes * 60);
  }, []);

  // 60fps spectrum sampling loop
  useEffect(() => {
    let rafId;
    const dataArray = new Uint8Array(64);

    const sample = (t) => {
      const target = audioDataRef.current;

      if (analyserRef.current && isPlaying && corsAudioOkRef.current) {
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];

        if (sum > 0) {
          let bassSum = 0;
          let midSum = 0;
          let trebleSum = 0;
          for (let i = 0; i < 8; i++) bassSum += dataArray[i];
          for (let i = 8; i < 28; i++) midSum += dataArray[i];
          for (let i = 28; i < 56; i++) trebleSum += dataArray[i];

          target.bass = bassSum / (8 * 255);
          target.mid = midSum / (20 * 255);
          target.treble = trebleSum / (28 * 255);
          target.overall = target.bass * 0.5 + target.mid * 0.35 + target.treble * 0.15;
          target.bins.set(dataArray);
          rafId = requestAnimationFrame(sample);
          return;
        }
      }

      if (isPlaying) {
        const timeSec = t * 0.001;
        const beat = Math.pow(Math.max(0, Math.sin(timeSec * 4.2)), 3);
        target.bass = 0.25 + beat * 0.45 + Math.sin(timeSec * 2.1) * 0.08;
        target.mid = 0.2 + Math.abs(Math.sin(timeSec * 6.4)) * 0.32;
        target.treble = 0.16 + Math.abs(Math.cos(timeSec * 9.5)) * 0.28;
        target.overall = (target.bass + target.mid + target.treble) / 3;
        for (let i = 0; i < 64; i++) {
          const wave = Math.sin(timeSec * 5 + i * 0.28) * 0.5 + 0.5;
          const falloff = 1 - i / 72;
          target.bins[i] = Math.min(255, Math.floor((0.25 + wave * 0.65 * (0.6 + beat * 0.6)) * falloff * 220));
        }
      } else {
        target.bass *= 0.92;
        target.mid *= 0.92;
        target.treble *= 0.92;
        target.overall *= 0.92;
        for (let i = 0; i < 64; i++) {
          target.bins[i] = Math.floor(target.bins[i] * 0.9);
        }
      }

      rafId = requestAnimationFrame(sample);
    };

    rafId = requestAnimationFrame(sample);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const rampVolumeIn = useCallback(
    (audioEl, targetVol, sec) => {
      if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
      if (!sec || sec <= 0 || muted) {
        audioEl.volume = muted ? 0 : targetVol;
        return;
      }
      audioEl.volume = 0;
      const steps = Math.max(10, Math.floor(sec * 20));
      let step = 0;
      fadeIntervalRef.current = setInterval(() => {
        step += 1;
        const progress = Math.min(1, step / steps);
        if (audioEl) audioEl.volume = targetVol * progress;
        if (progress >= 1) {
          clearInterval(fadeIntervalRef.current);
          fadeIntervalRef.current = null;
        }
      }, (sec * 1000) / steps);
    },
    [muted]
  );

  const playTrack = useCallback(
    async (track, trackList = null) => {
      if (!track) return;

      if (trackList && trackList.length > 0) {
        setQueue(trackList);
        const idx = trackList.findIndex((t) => (t._id || t.id) === (track._id || track.id));
        setCurrentIndex(idx >= 0 ? idx : 0);
      } else {
        const existingIdx = queue.findIndex((t) => (t._id || t.id) === (track._id || track.id));
        if (existingIdx >= 0) {
          setCurrentIndex(existingIdx);
        } else {
          setQueue((prev) => [track, ...prev]);
          setCurrentIndex(0);
        }
      }

      setIsPlaying(true);
      pushRecentTrack(track);
      try {
        const id = track._id || track.id;
        if (id) musicApi.recordPlay(id).catch(() => {});
      } catch {
        // non-blocking
      }
    },
    [queue, pushRecentTrack]
  );

  const togglePlay = useCallback(() => {
    if (!currentTrack) return;
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    setIsPlaying((p) => !p);
  }, [currentTrack]);

  const nextTrack = useCallback(() => {
    if (queue.length === 0) return;
    if (repeat === 'one' && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
      return;
    }
    if (shuffle && queue.length > 1) {
      let nextIdx = Math.floor(Math.random() * queue.length);
      if (nextIdx === currentIndex) nextIdx = (currentIndex + 1) % queue.length;
      setCurrentIndex(nextIdx);
      setIsPlaying(true);
      pushRecentTrack(queue[nextIdx]);
      return;
    }
    if (currentIndex + 1 < queue.length) {
      const next = currentIndex + 1;
      setCurrentIndex(next);
      setIsPlaying(true);
      pushRecentTrack(queue[next]);
    } else if (repeat === 'all') {
      setCurrentIndex(0);
      setIsPlaying(true);
      pushRecentTrack(queue[0]);
    } else {
      setIsPlaying(false);
    }
  }, [queue, currentIndex, shuffle, repeat, pushRecentTrack]);

  const prevTrack = useCallback(() => {
    if (queue.length === 0) return;
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    const prevIdx = currentIndex - 1 >= 0 ? currentIndex - 1 : queue.length - 1;
    setCurrentIndex(prevIdx);
    setIsPlaying(true);
    pushRecentTrack(queue[prevIdx]);
  }, [queue, currentIndex, pushRecentTrack]);

  const seek = useCallback((time) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  }, []);

  const setVolume = useCallback((val) => {
    if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
    setVolumeState(val);
    setMuted(val === 0);
    if (audioRef.current) {
      audioRef.current.volume = val;
      audioRef.current.muted = val === 0;
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      if (audioRef.current) audioRef.current.muted = next;
      return next;
    });
  }, []);

  const addToQueue = useCallback((track) => {
    setQueue((prev) => {
      if (prev.some((t) => (t._id || t.id) === (track._id || track.id))) return prev;
      return [...prev, track];
    });
  }, []);

  const removeFromQueue = useCallback(
    (indexToRemove) => {
      setQueue((prev) => {
        const next = prev.filter((_, i) => i !== indexToRemove);
        if (indexToRemove < currentIndex) {
          setCurrentIndex((ci) => Math.max(0, ci - 1));
        } else if (indexToRemove === currentIndex) {
          if (next.length === 0) {
            setCurrentIndex(-1);
            setIsPlaying(false);
          } else {
            setCurrentIndex((ci) => Math.min(ci, next.length - 1));
          }
        }
        return next;
      });
    },
    [currentIndex]
  );

  const clearQueue = useCallback(() => {
    if (currentTrack) {
      setQueue([currentTrack]);
      setCurrentIndex(0);
    } else {
      setQueue([]);
      setCurrentIndex(-1);
    }
  }, [currentTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    audio.crossOrigin = 'anonymous';
    audio.src = currentTrack.uri;
    audio.playbackRate = playbackRate;
    rampVolumeIn(audio, volume, fadeDuration);

    const startPlayback = async () => {
      try {
        initAnalyser();
        if (audioCtxRef.current?.state === 'suspended') {
          await audioCtxRef.current.resume();
        }
        if (isPlaying) {
          await audio.play();
        }
      } catch {
        if (audio.crossOrigin) {
          corsAudioOkRef.current = false;
          audio.removeAttribute('crossorigin');
          audio.src = currentTrack.uri;
          audio.playbackRate = playbackRate;
          rampVolumeIn(audio, volume, fadeDuration);
          if (isPlaying) {
            audio.play().catch(() => setIsPlaying(false));
          }
        }
      }
    };

    startPlayback();
  }, [currentTrack]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (isPlaying) {
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrack]);

  return (
    <PlayerContext.Provider
      value={{
        audioRef,
        audioDataRef,
        queue,
        currentIndex,
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        muted,
        shuffle,
        repeat,
        playbackRate,
        eqGains,
        activePreset,
        stereoPan,
        fadeDuration,
        loopA,
        loopB,
        sleepRemaining,
        recentlyPlayed,
        isVisualizerOpen,
        isQueueOpen,
        isEqOpen,
        isCommandOpen,
        isCreatePlaylistOpen,
        isMiniPlayer,
        playTrack,
        togglePlay,
        nextTrack,
        prevTrack,
        seek,
        setVolume,
        toggleMute,
        setShuffle,
        setRepeat,
        setPlaybackRate,
        setBandGain,
        applyEqPreset,
        setStereoPan,
        setFadeDuration,
        setLoopA,
        setLoopB,
        clearLoop,
        startSleepTimer,
        addToQueue,
        removeFromQueue,
        clearQueue,
        setIsVisualizerOpen,
        setIsQueueOpen,
        setIsEqOpen,
        setIsCommandOpen,
        setIsCreatePlaylistOpen,
        setIsMiniPlayer,
      }}
    >
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          if (loopA !== null && loopB !== null && loopB > loopA && t >= loopB) {
            e.currentTarget.currentTime = loopA;
            setCurrentTime(loopA);
          } else {
            setCurrentTime(t);
          }
        }}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={nextTrack}
        onError={() => {
          const audio = audioRef.current;
          if (audio && audio.crossOrigin) {
            corsAudioOkRef.current = false;
            audio.removeAttribute('crossorigin');
            if (currentTrack?.uri) {
              audio.src = currentTrack.uri;
              if (isPlaying) audio.play().catch(() => {});
            }
          }
        }}
      />
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
  return ctx;
}
