'use client';

import { create } from 'zustand';
import { extractAccentRgb } from '@/lib/audio/artwork-color';
import { audioEngine } from '@/lib/audio/engine';
import { ALBUMS, ARTISTS, CATALOG_TRACKS, DEFAULT_PLAYLISTS, EQ_PRESETS } from '@/lib/providers/catalog';
import {
  deleteImportedTrack,
  loadImportedTracks,
  loadPersistedUserData,
  saveImportedTrack,
  savePersistedUserData,
  updateImportedTrackLrc,
  type StoredImportedTrack,
} from '@/lib/storage/indexeddb';
import type {
  Album,
  AnimationIntensity,
  AppPreferences,
  Artist,
  AudioQualityPreset,
  LrcLine,
  PersistedUserData,
  Playlist,
  RepeatMode,
  ThemeMode,
  Track,
} from '@/types/music';

const DEFAULT_PREFS: AppPreferences = {
  theme: 'dark',
  audioQuality: 'high',
  crossfadeSeconds: 2,
  autoplay: true,
  allowExplicit: true,
  animationIntensity: 'full',
  sidebarCollapsed: false,
  sidebarWidth: 256,
  rightPanelOpen: true,
  eqPreset: 'Flat',
  eqGains: [...EQ_PRESETS.Flat],
};

interface PlayerStore {
  hydrated: boolean;
  catalogTracks: Track[];
  importedTracks: Track[];
  albums: Album[];
  artists: Artist[];
  playlists: Playlist[];

  likedTrackIds: string[];
  followedArtistIds: string[];
  savedAlbumIds: string[];
  historyTrackIds: string[];
  recentSearches: string[];
  preferences: AppPreferences;

  currentTrackId: string | null;
  queueTrackIds: string[];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  audioError: string | null;

  fullscreenOpen: boolean;
  mobileQueueOpen: boolean;
  activeAccentRgb: [number, number, number];

  hydrate: () => Promise<void>;
  getAllTracks: () => Track[];
  getTrackById: (id: string | null) => Track | undefined;

  playTrack: (trackId: string, queueIds?: string[]) => Promise<void>;
  togglePlay: () => Promise<void>;
  nextTrack: () => Promise<void>;
  prevTrack: () => Promise<void>;
  seek: (seconds: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;

  addToQueue: (trackId: string) => void;
  playNextInQueue: (trackId: string) => void;
  removeFromQueue: (index: number) => void;
  reorderQueue: (fromIndex: number, toIndex: number) => void;

  toggleLikeTrack: (trackId: string) => void;
  toggleFollowArtist: (artistId: string) => void;
  toggleSaveAlbum: (albumId: string) => void;

  createPlaylist: (title: string, description?: string) => Playlist;
  updatePlaylist: (id: string, patch: Partial<Pick<Playlist, 'title' | 'description'>>) => void;
  deletePlaylist: (id: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackIndex: number) => void;
  reorderPlaylistTracks: (playlistId: string, fromIndex: number, toIndex: number) => void;

  importTrack: (record: StoredImportedTrack) => Promise<void>;
  removeImportedTrack: (id: string) => Promise<void>;
  attachLyricsToTrack: (trackId: string, lrcLines: LrcLine[]) => Promise<void>;

  addSearchHistory: (term: string) => void;
  clearSearchHistory: () => void;
  removeSearchHistoryItem: (term: string) => void;

  updatePreferences: (patch: Partial<AppPreferences>) => void;
  setTheme: (theme: ThemeMode) => void;
  setAudioQuality: (q: AudioQualityPreset) => void;
  setAnimationIntensity: (intensity: AnimationIntensity) => void;
  setEqPreset: (preset: string) => void;
  setEqBandGain: (index: number, gain: number) => void;

  setFullscreenOpen: (open: boolean) => void;
  setMobileQueueOpen: (open: boolean) => void;
  clearAudioError: () => void;
}

let revokeImportedUrls: (() => void) | null = null;
let persistTimeout: number | null = null;

function schedulePersist(state: PlayerStore) {
  if (typeof window === 'undefined' || !state.hydrated) return;
  if (persistTimeout) window.clearTimeout(persistTimeout);
  persistTimeout = window.setTimeout(() => {
    const payload: PersistedUserData = {
      likedTrackIds: state.likedTrackIds,
      followedArtistIds: state.followedArtistIds,
      savedAlbumIds: state.savedAlbumIds,
      historyTrackIds: state.historyTrackIds,
      recentSearches: state.recentSearches,
      playlists: state.playlists,
      preferences: state.preferences,
      playbackSnapshot: {
        trackId: state.currentTrackId,
        positionSeconds: Math.floor(state.currentTime),
        volume: state.volume,
        muted: state.muted,
        shuffle: state.shuffle,
        repeat: state.repeat,
        queueTrackIds: state.queueTrackIds,
      },
    };
    void savePersistedUserData(payload);
  }, 250);
}

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  hydrated: false,
  catalogTracks: CATALOG_TRACKS,
  importedTracks: [],
  albums: ALBUMS,
  artists: ARTISTS,
  playlists: DEFAULT_PLAYLISTS,

  likedTrackIds: ['trk-glass-horizon', 'trk-rain-on-slate'],
  followedArtistIds: ['artist-arjun', 'artist-mira'],
  savedAlbumIds: ['album-glass-horizon'],
  historyTrackIds: ['trk-glass-horizon', 'trk-midnight-drift', 'trk-rain-on-slate'],
  recentSearches: ['Arjun Mehta', 'Ambient', 'Rain on Slate'],
  preferences: DEFAULT_PREFS,

  currentTrackId: CATALOG_TRACKS[0].id,
  queueTrackIds: CATALOG_TRACKS.map((t) => t.id),
  isPlaying: false,
  currentTime: 0,
  duration: CATALOG_TRACKS[0].duration,
  volume: 0.8,
  muted: false,
  shuffle: false,
  repeat: 'all',
  audioError: null,

  fullscreenOpen: false,
  mobileQueueOpen: false,
  activeAccentRgb: CATALOG_TRACKS[0].accentRgb,

  hydrate: async () => {
    if (get().hydrated) return;

    audioEngine.init({
      onTimeUpdate: (time, dur) => {
        set((state) => ({
          currentTime: time,
          duration: dur > 0 ? dur : state.duration,
        }));
      },
      onEnded: () => {
        const s = get();
        if (s.repeat === 'one' && s.currentTrackId) {
          audioEngine.seek(0);
          void audioEngine.play(s.preferences.eqGains);
          return;
        }
        if (s.preferences.autoplay) {
          void s.nextTrack();
        } else {
          set({ isPlaying: false });
        }
      },
      onPlayStateChange: (playing) => set({ isPlaying: playing }),
      onError: (msg) => set({ audioError: msg, isPlaying: false }),
      onNext: () => void get().nextTrack(),
      onPrev: () => void get().prevTrack(),
    });

    const [{ tracks: imported, revokeAll }, persisted] = await Promise.all([
      loadImportedTracks(),
      loadPersistedUserData(),
    ]);

    if (revokeImportedUrls) revokeImportedUrls();
    revokeImportedUrls = revokeAll;

    set((state) => {
      const mergedPrefs: AppPreferences = persisted?.preferences
        ? { ...DEFAULT_PREFS, ...persisted.preferences }
        : DEFAULT_PREFS;

      const allTracks = [...imported, ...state.catalogTracks];
      const snap = persisted?.playbackSnapshot;
      const validTrack =
        allTracks.find((t) => t.id === snap?.trackId) ?? state.catalogTracks[0];

      const validQueue = (snap?.queueTrackIds ?? [])
        .filter((id) => allTracks.some((t) => t.id === id));

      return {
        hydrated: true,
        importedTracks: imported,
        likedTrackIds: persisted?.likedTrackIds ?? state.likedTrackIds,
        followedArtistIds: persisted?.followedArtistIds ?? state.followedArtistIds,
        savedAlbumIds: persisted?.savedAlbumIds ?? state.savedAlbumIds,
        historyTrackIds: persisted?.historyTrackIds ?? state.historyTrackIds,
        recentSearches: persisted?.recentSearches ?? state.recentSearches,
        playlists: persisted?.playlists?.length ? persisted.playlists : state.playlists,
        preferences: mergedPrefs,
        currentTrackId: validTrack?.id ?? null,
        queueTrackIds: validQueue.length > 0 ? validQueue : allTracks.map((t) => t.id),
        currentTime: snap?.positionSeconds ?? 0,
        duration: validTrack?.duration ?? 0,
        volume: snap?.volume ?? 0.8,
        muted: snap?.muted ?? false,
        shuffle: snap?.shuffle ?? false,
        repeat: snap?.repeat ?? 'all',
        activeAccentRgb: validTrack?.accentRgb ?? [30, 215, 96],
      };
    });

    const active = get().getTrackById(get().currentTrackId);
    if (active) {
      await audioEngine.loadAndPlay(active, {
        startAt: get().currentTime,
        autoplay: false,
        volume: get().volume,
        muted: get().muted,
        eqGains: get().preferences.eqGains,
      });
    }
  },

  getAllTracks: () => {
    const s = get();
    return [...s.importedTracks, ...s.catalogTracks];
  },

  getTrackById: (id) => {
    if (!id) return undefined;
    return get().getAllTracks().find((t) => t.id === id);
  },

  playTrack: async (trackId, queueIds) => {
    const track = get().getTrackById(trackId);
    if (!track) return;

    const accent = await extractAccentRgb(track.coverUrl, track.accentRgb);

    set((state) => {
      const nextHistory = [trackId, ...state.historyTrackIds.filter((id) => id !== trackId)].slice(0, 30);
      const nextQueue =
        queueIds && queueIds.length > 0
          ? queueIds
          : state.queueTrackIds.includes(trackId)
            ? state.queueTrackIds
            : [trackId, ...state.queueTrackIds];

      return {
        currentTrackId: trackId,
        queueTrackIds: nextQueue,
        historyTrackIds: nextHistory,
        currentTime: 0,
        duration: track.duration,
        audioError: null,
        activeAccentRgb: accent,
      };
    });

    const state = get();
    await audioEngine.loadAndPlay(track, {
      startAt: 0,
      autoplay: true,
      volume: state.volume,
      muted: state.muted,
      crossfadeSeconds: state.preferences.crossfadeSeconds,
      eqGains: state.preferences.eqGains,
    });
    schedulePersist(get());
  },

  togglePlay: async () => {
    const s = get();
    if (!s.currentTrackId) {
      const first = s.getAllTracks()[0];
      if (first) await s.playTrack(first.id);
      return;
    }
    if (s.isPlaying) {
      audioEngine.pause();
    } else {
      const track = s.getTrackById(s.currentTrackId);
      if (track) {
        await audioEngine.loadAndPlay(track, {
          startAt: s.currentTime,
          autoplay: true,
          volume: s.volume,
          muted: s.muted,
          eqGains: s.preferences.eqGains,
        });
      }
    }
    schedulePersist(get());
  },

  nextTrack: async () => {
    const s = get();
    const queue = s.queueTrackIds.length > 0 ? s.queueTrackIds : s.getAllTracks().map((t) => t.id);
    if (queue.length === 0) return;

    if (s.shuffle && queue.length > 1) {
      const candidates = queue.filter((id) => id !== s.currentTrackId);
      const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? queue[0];
      await s.playTrack(pick, queue);
      return;
    }

    const idx = s.currentTrackId ? queue.indexOf(s.currentTrackId) : -1;
    const nextIdx = idx + 1;
    if (nextIdx < queue.length) {
      await s.playTrack(queue[nextIdx], queue);
    } else if (s.repeat === 'all') {
      await s.playTrack(queue[0], queue);
    } else {
      audioEngine.pause();
      set({ isPlaying: false });
    }
  },

  prevTrack: async () => {
    const s = get();
    if (s.currentTime > 3) {
      audioEngine.seek(0);
      return;
    }
    const queue = s.queueTrackIds.length > 0 ? s.queueTrackIds : s.getAllTracks().map((t) => t.id);
    if (queue.length === 0) return;
    const idx = s.currentTrackId ? queue.indexOf(s.currentTrackId) : 0;
    const prevIdx = idx - 1 >= 0 ? idx - 1 : s.repeat === 'all' ? queue.length - 1 : 0;
    await s.playTrack(queue[prevIdx], queue);
  },

  seek: (seconds) => {
    audioEngine.seek(seconds);
    schedulePersist(get());
  },

  setVolume: (vol) => {
    const clamped = Math.max(0, Math.min(1, vol));
    audioEngine.setVolume(clamped, clamped === 0);
    set({ volume: clamped, muted: clamped === 0 });
    schedulePersist(get());
  },

  toggleMute: () => {
    set((s) => {
      const nextMuted = !s.muted;
      audioEngine.setVolume(s.volume, nextMuted);
      return { muted: nextMuted };
    });
    schedulePersist(get());
  },

  toggleShuffle: () => {
    set((s) => ({ shuffle: !s.shuffle }));
    schedulePersist(get());
  },

  cycleRepeat: () => {
    const order: RepeatMode[] = ['off', 'all', 'one'];
    set((s) => ({
      repeat: order[(order.indexOf(s.repeat) + 1) % order.length],
    }));
    schedulePersist(get());
  },

  addToQueue: (trackId) => {
    set((s) => ({
      queueTrackIds: [...s.queueTrackIds, trackId],
    }));
    schedulePersist(get());
  },

  playNextInQueue: (trackId) => {
    set((s) => {
      const idx = s.currentTrackId ? s.queueTrackIds.indexOf(s.currentTrackId) : -1;
      const copy = [...s.queueTrackIds];
      copy.splice(idx + 1, 0, trackId);
      return { queueTrackIds: copy };
    });
    schedulePersist(get());
  },

  removeFromQueue: (index) => {
    set((s) => ({
      queueTrackIds: s.queueTrackIds.filter((_, i) => i !== index),
    }));
    schedulePersist(get());
  },

  reorderQueue: (fromIndex, toIndex) => {
    set((s) => {
      const copy = [...s.queueTrackIds];
      const [moved] = copy.splice(fromIndex, 1);
      if (!moved) return s;
      copy.splice(toIndex, 0, moved);
      return { queueTrackIds: copy };
    });
    schedulePersist(get());
  },

  toggleLikeTrack: (trackId) => {
    set((s) => ({
      likedTrackIds: s.likedTrackIds.includes(trackId)
        ? s.likedTrackIds.filter((id) => id !== trackId)
        : [trackId, ...s.likedTrackIds],
    }));
    schedulePersist(get());
  },

  toggleFollowArtist: (artistId) => {
    set((s) => ({
      followedArtistIds: s.followedArtistIds.includes(artistId)
        ? s.followedArtistIds.filter((id) => id !== artistId)
        : [artistId, ...s.followedArtistIds],
    }));
    schedulePersist(get());
  },

  toggleSaveAlbum: (albumId) => {
    set((s) => ({
      savedAlbumIds: s.savedAlbumIds.includes(albumId)
        ? s.savedAlbumIds.filter((id) => id !== albumId)
        : [albumId, ...s.savedAlbumIds],
    }));
    schedulePersist(get());
  },

  createPlaylist: (title, description = '') => {
    const newPl: Playlist = {
      id: `pl-${Date.now().toString(36)}`,
      title: title.trim() || 'Untitled Playlist',
      description: description.trim(),
      creatorName: 'You',
      coverUrl: '/covers/playlist-liked.png',
      accentRgb: [30, 215, 96],
      trackIds: [],
      isUserCreated: true,
      createdAt: Date.now(),
    };
    set((s) => ({ playlists: [newPl, ...s.playlists] }));
    schedulePersist(get());
    return newPl;
  },

  updatePlaylist: (id, patch) => {
    set((s) => ({
      playlists: s.playlists.map((pl) => (pl.id === id ? { ...pl, ...patch } : pl)),
    }));
    schedulePersist(get());
  },

  deletePlaylist: (id) => {
    set((s) => ({
      playlists: s.playlists.filter((pl) => pl.id !== id),
    }));
    schedulePersist(get());
  },

  addTrackToPlaylist: (playlistId, trackId) => {
    set((s) => ({
      playlists: s.playlists.map((pl) =>
        pl.id === playlistId ? { ...pl, trackIds: [...pl.trackIds, trackId] } : pl,
      ),
    }));
    schedulePersist(get());
  },

  removeTrackFromPlaylist: (playlistId, trackIndex) => {
    set((s) => ({
      playlists: s.playlists.map((pl) =>
        pl.id === playlistId
          ? { ...pl, trackIds: pl.trackIds.filter((_, idx) => idx !== trackIndex) }
          : pl,
      ),
    }));
    schedulePersist(get());
  },

  reorderPlaylistTracks: (playlistId, fromIndex, toIndex) => {
    set((s) => ({
      playlists: s.playlists.map((pl) => {
        if (pl.id !== playlistId) return pl;
        const copy = [...pl.trackIds];
        const [item] = copy.splice(fromIndex, 1);
        if (!item) return pl;
        copy.splice(toIndex, 0, item);
        return { ...pl, trackIds: copy };
      }),
    }));
    schedulePersist(get());
  },

  importTrack: async (record) => {
    await saveImportedTrack(record);
    const { tracks, revokeAll } = await loadImportedTracks();
    if (revokeImportedUrls) revokeImportedUrls();
    revokeImportedUrls = revokeAll;
    set((s) => ({
      importedTracks: tracks,
      queueTrackIds: [record.id, ...s.queueTrackIds.filter((id) => id !== record.id)],
    }));
    schedulePersist(get());
  },

  removeImportedTrack: async (id) => {
    await deleteImportedTrack(id);
    set((s) => ({
      importedTracks: s.importedTracks.filter((t) => t.id !== id),
      queueTrackIds: s.queueTrackIds.filter((q) => q !== id),
      likedTrackIds: s.likedTrackIds.filter((l) => l !== id),
    }));
    schedulePersist(get());
  },

  attachLyricsToTrack: async (trackId, lrcLines) => {
    const isImported = get().importedTracks.some((t) => t.id === trackId);
    if (isImported) {
      await updateImportedTrackLrc(trackId, lrcLines);
    }
    set((s) => ({
      importedTracks: s.importedTracks.map((t) => (t.id === trackId ? { ...t, lrcLines } : t)),
      catalogTracks: s.catalogTracks.map((t) => (t.id === trackId ? { ...t, lrcLines } : t)),
    }));
  },

  addSearchHistory: (term) => {
    const cleaned = term.trim();
    if (!cleaned) return;
    set((s) => ({
      recentSearches: [cleaned, ...s.recentSearches.filter((x) => x.toLowerCase() !== cleaned.toLowerCase())].slice(0, 8),
    }));
    schedulePersist(get());
  },

  clearSearchHistory: () => {
    set({ recentSearches: [] });
    schedulePersist(get());
  },

  removeSearchHistoryItem: (term) => {
    set((s) => ({
      recentSearches: s.recentSearches.filter((x) => x !== term),
    }));
    schedulePersist(get());
  },

  updatePreferences: (patch) => {
    set((s) => ({
      preferences: { ...s.preferences, ...patch },
    }));
    schedulePersist(get());
  },

  setTheme: (theme) => {
    set((s) => ({ preferences: { ...s.preferences, theme } }));
    schedulePersist(get());
  },

  setAudioQuality: (audioQuality) => {
    set((s) => ({ preferences: { ...s.preferences, audioQuality } }));
    schedulePersist(get());
  },

  setAnimationIntensity: (animationIntensity) => {
    set((s) => ({ preferences: { ...s.preferences, animationIntensity } }));
    schedulePersist(get());
  },

  setEqPreset: (preset) => {
    const gains = EQ_PRESETS[preset] ?? EQ_PRESETS.Flat;
    audioEngine.setEqGains(gains);
    set((s) => ({
      preferences: { ...s.preferences, eqPreset: preset, eqGains: [...gains] },
    }));
    schedulePersist(get());
  },

  setEqBandGain: (index, gain) => {
    set((s) => {
      const next = [...s.preferences.eqGains];
      next[index] = gain;
      audioEngine.setEqGains(next);
      return {
        preferences: { ...s.preferences, eqPreset: 'Custom', eqGains: next },
      };
    });
    schedulePersist(get());
  },

  setFullscreenOpen: (fullscreenOpen) => set({ fullscreenOpen }),
  setMobileQueueOpen: (mobileQueueOpen) => set({ mobileQueueOpen }),
  clearAudioError: () => set({ audioError: null }),
}));
