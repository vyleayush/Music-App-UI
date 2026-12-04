export type AudioSourceKind = 'local-catalog' | 'user-import' | 'supabase-storage';

export interface LrcLine {
  time: number; // seconds
  text: string;
}

export interface Track {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  albumId: string;
  albumTitle: string;
  coverUrl: string;
  audioUrl: string;
  duration: number; // seconds
  genre: string;
  releaseYear: number;
  accentRgb: [number, number, number];
  sourceKind: AudioSourceKind;
  lrcLines?: LrcLine[];
  explicit?: boolean;
  trackNumber?: number;
}

export interface Album {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  coverUrl: string;
  releaseYear: number;
  genre: string;
  accentRgb: [number, number, number];
  trackIds: string[];
}

export interface Artist {
  id: string;
  name: string;
  imageUrl: string;
  genres: string[];
  bio: string;
  origin: string;
  accentRgb: [number, number, number];
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  creatorName: string;
  coverUrl: string;
  accentRgb: [number, number, number];
  trackIds: string[];
  isUserCreated?: boolean;
  createdAt: number;
}

export type RepeatMode = 'off' | 'all' | 'one';
export type ThemeMode = 'dark' | 'light' | 'system';
export type AudioQualityPreset = 'standard' | 'high' | 'lossless-local';
export type AnimationIntensity = 'full' | 'subtle' | 'reduced';

export interface EQBand {
  frequency: number;
  label: string;
  gain: number; // -12 to +12 dB
}

export interface AppPreferences {
  theme: ThemeMode;
  audioQuality: AudioQualityPreset;
  crossfadeSeconds: number; // 0 - 8
  autoplay: boolean;
  allowExplicit: boolean;
  animationIntensity: AnimationIntensity;
  sidebarCollapsed: boolean;
  sidebarWidth: number;
  rightPanelOpen: boolean;
  eqPreset: string;
  eqGains: number[]; // length 6 matching EQ_BANDS
}

export interface PersistedUserData {
  likedTrackIds: string[];
  followedArtistIds: string[];
  savedAlbumIds: string[];
  historyTrackIds: string[];
  recentSearches: string[];
  playlists: Playlist[];
  preferences: AppPreferences;
  playbackSnapshot: {
    trackId: string | null;
    positionSeconds: number;
    volume: number;
    muted: boolean;
    shuffle: boolean;
    repeat: RepeatMode;
    queueTrackIds: string[];
  };
}
