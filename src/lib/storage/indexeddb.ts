import type { LrcLine, PersistedUserData, Track } from '@/types/music';

const DB_NAME = 'musicstream_glass_db';
const DB_VERSION = 1;
const TRACKS_STORE = 'imported_tracks';
const STATE_STORE = 'user_state';
const STATE_KEY = 'primary';

export interface StoredImportedTrack {
  id: string;
  title: string;
  artistName: string;
  albumTitle: string;
  duration: number;
  genre: string;
  releaseYear: number;
  accentRgb: [number, number, number];
  audioBlob: Blob;
  coverDataUrl?: string;
  lrcLines?: LrcLine[];
  addedAt: number;
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(TRACKS_STORE)) {
        db.createObjectStore(TRACKS_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STATE_STORE)) {
        db.createObjectStore(STATE_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

export async function saveImportedTrack(record: StoredImportedTrack): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(TRACKS_STORE, 'readwrite');
    tx.objectStore(TRACKS_STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadImportedTracks(): Promise<{
  tracks: Track[];
  revokeAll: () => void;
}> {
  const db = await openDb();
  if (!db) return { tracks: [], revokeAll: () => {} };

  const records = await new Promise<StoredImportedTrack[]>((resolve) => {
    const tx = db.transaction(TRACKS_STORE, 'readonly');
    const req = tx.objectStore(TRACKS_STORE).getAll();
    req.onsuccess = () => resolve((req.result as StoredImportedTrack[]) ?? []);
    req.onerror = () => resolve([]);
  });

  const urls: string[] = [];
  const tracks: Track[] = records
    .sort((a, b) => b.addedAt - a.addedAt)
    .map((item) => {
      const audioUrl = URL.createObjectURL(item.audioBlob);
      urls.push(audioUrl);
      return {
        id: item.id,
        title: item.title,
        artistId: 'artist-local',
        artistName: item.artistName || 'Local Import',
        albumId: 'album-local-imports',
        albumTitle: item.albumTitle || 'Imported Library',
        coverUrl: item.coverDataUrl || '/covers/playlist-liked.png',
        audioUrl,
        duration: item.duration || 0,
        genre: item.genre || 'Imported',
        releaseYear: item.releaseYear || new Date().getFullYear(),
        accentRgb: item.accentRgb || [30, 215, 96],
        sourceKind: 'user-import',
        lrcLines: item.lrcLines,
      };
    });

  return {
    tracks,
    revokeAll: () => {
      for (const u of urls) URL.revokeObjectURL(u);
    },
  };
}

export async function deleteImportedTrack(id: string): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction(TRACKS_STORE, 'readwrite');
    tx.objectStore(TRACKS_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function updateImportedTrackLrc(id: string, lrcLines: LrcLine[]): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction(TRACKS_STORE, 'readwrite');
    const store = tx.objectStore(TRACKS_STORE);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const existing = getReq.result as StoredImportedTrack | undefined;
      if (existing) {
        store.put({ ...existing, lrcLines });
      }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function savePersistedUserData(data: PersistedUserData): Promise<void> {
  const db = await openDb();
  if (db) {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STATE_STORE, 'readwrite');
      tx.objectStore(STATE_STORE).put(data, STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }
  try {
    window.localStorage.setItem('musicstream_state_backup', JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export async function loadPersistedUserData(): Promise<PersistedUserData | null> {
  const db = await openDb();
  if (db) {
    const fromDb = await new Promise<PersistedUserData | null>((resolve) => {
      const tx = db.transaction(STATE_STORE, 'readonly');
      const req = tx.objectStore(STATE_STORE).get(STATE_KEY);
      req.onsuccess = () => resolve((req.result as PersistedUserData) ?? null);
      req.onerror = () => resolve(null);
    });
    if (fromDb) return fromDb;
  }
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem('musicstream_state_backup');
      if (raw) return JSON.parse(raw) as PersistedUserData;
    } catch {
      return null;
    }
  }
  return null;
}
