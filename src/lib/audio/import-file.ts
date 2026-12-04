import { extractAccentRgb } from '@/lib/audio/artwork-color';
import { parseLrc } from '@/lib/audio/lrc';
import type { StoredImportedTrack } from '@/lib/storage/indexeddb';
import type { LrcLine } from '@/types/music';

function cleanTitleFromFilename(name: string): { title: string; artist: string } {
  const withoutExt = name.replace(/\.[^.]+$/, '').replace(/_/g, ' ').trim();
  const dashSplit = withoutExt.split(/\s+[-–]\s+/);
  if (dashSplit.length >= 2) {
    return {
      artist: dashSplit[0].trim(),
      title: dashSplit.slice(1).join(' - ').trim(),
    };
  }
  return {
    artist: 'Local File',
    title: withoutExt || 'Untitled Track',
  };
}

function probeDuration(blob: Blob): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const el = new Audio();
    const cleanup = (dur: number) => {
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(dur) ? Math.round(dur) : 0);
    };
    el.preload = 'metadata';
    el.onloadedmetadata = () => cleanup(el.duration);
    el.onerror = () => cleanup(0);
    el.src = url;
  });
}

export async function buildImportedTrackRecord(
  file: File,
  lrcFile?: File,
): Promise<StoredImportedTrack> {
  const { title, artist } = cleanTitleFromFilename(file.name);
  const duration = await probeDuration(file);
  const id = `import-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  let lrcLines: LrcLine[] | undefined;
  if (lrcFile) {
    const rawLrc = await lrcFile.text();
    const parsed = parseLrc(rawLrc);
    if (parsed.length > 0) lrcLines = parsed;
  }

  const coverDataUrl = '/covers/playlist-liked.png';
  const accentRgb = await extractAccentRgb(coverDataUrl, [30, 215, 96]);

  return {
    id,
    title,
    artistName: artist,
    albumTitle: 'Imported Audio',
    duration,
    genre: 'Imported',
    releaseYear: new Date().getFullYear(),
    accentRgb,
    audioBlob: file,
    coverDataUrl,
    lrcLines,
    addedAt: Date.now(),
  };
}
