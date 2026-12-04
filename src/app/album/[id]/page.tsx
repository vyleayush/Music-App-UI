'use client';

import { BookmarkCheck, BookmarkPlus, Pause, Play, Shuffle } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { TrackRow } from '@/components/tracks/track-row';
import { formatTotalCollectionDuration } from '@/lib/format';
import { usePlayerStore } from '@/store/player-store';

export default function AlbumPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const albums = usePlayerStore((s) => s.albums);
  const getAllTracks = usePlayerStore((s) => s.getAllTracks);
  const savedAlbumIds = usePlayerStore((s) => s.savedAlbumIds);
  const toggleSaveAlbum = usePlayerStore((s) => s.toggleSaveAlbum);
  const currentTrackId = usePlayerStore((s) => s.currentTrackId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);

  const album = albums.find((a) => a.id === id);
  if (!album) {
    return (
      <div className="py-16 text-center space-y-3">
        <h1 className="text-xl font-semibold">Album not found</h1>
        <button
          type="button"
          onClick={() => router.push('/')}
          className="pressable rounded-full bg-[var(--ms-elevated)] px-4 py-2 text-xs font-medium"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const allTracks = getAllTracks();
  const albumTracks = album.trackIds
    .map((tid) => allTracks.find((t) => t.id === tid))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const totalDur = albumTracks.reduce((acc, t) => acc + t.duration, 0);
  const isSaved = savedAlbumIds.includes(album.id);
  const isAlbumPlaying = isPlaying && album.trackIds.includes(currentTrackId ?? '');

  return (
    <div className="space-y-6">
      <div
        className="rounded-3xl p-5 sm:p-8 flex flex-col sm:flex-row items-start sm:items-end gap-6"
        style={{
          background: `linear-gradient(155deg, rgba(${album.accentRgb.join(',')}, 0.28) 0%, var(--ms-elevated) 100%)`,
        }}
      >
        <img
          src={album.coverUrl}
          alt={album.title}
          className="size-36 sm:size-44 rounded-2xl object-cover shadow-xl shrink-0"
        />

        <div className="min-w-0 flex-1 space-y-2">
          <div className="text-xs font-medium text-[var(--ms-text-secondary)]">
            Album · {album.genre}
          </div>
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--ms-text)]">
            {album.title}
          </h1>
          <div className="text-xs sm:text-sm text-[var(--ms-text-secondary)] tabular-nums">
            <Link href={`/artist/${album.artistId}`} className="font-semibold text-[var(--ms-text)] hover:underline">
              {album.artistName}
            </Link>{' '}
            · {album.releaseYear} · {albumTracks.length} tracks · {formatTotalCollectionDuration(totalDur)}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                if (isAlbumPlaying) void togglePlay();
                else if (album.trackIds[0]) void playTrack(album.trackIds[0], album.trackIds);
              }}
              className="pressable inline-flex items-center gap-2 rounded-full bg-[var(--ms-accent)] px-5 py-2.5 text-xs font-semibold text-[#09090B]"
            >
              {isAlbumPlaying ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
              {isAlbumPlaying ? 'Pause' : 'Play'}
            </button>

            <button
              type="button"
              onClick={() => {
                toggleShuffle();
                if (album.trackIds[0]) void playTrack(album.trackIds[0], album.trackIds);
              }}
              className="pressable inline-flex items-center gap-1.5 rounded-full border border-[var(--ms-border)] bg-[var(--ms-surface)]/80 px-4 py-2 text-xs font-medium text-[var(--ms-text)]"
            >
              <Shuffle className="size-3.5" />
              Shuffle
            </button>

            <button
              type="button"
              onClick={() => toggleSaveAlbum(album.id)}
              aria-pressed={isSaved}
              className={`pressable inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium ${
                isSaved
                  ? 'bg-[var(--ms-text)] text-[var(--ms-bg)]'
                  : 'border border-[var(--ms-border)] bg-[var(--ms-surface)]/80 text-[var(--ms-text)]'
              }`}
            >
              {isSaved ? <BookmarkCheck className="size-3.5" /> : <BookmarkPlus className="size-3.5" />}
              {isSaved ? 'Saved' : 'Save album'}
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-2">
        {albumTracks.map((track, idx) => (
          <TrackRow
            key={track.id}
            track={track}
            index={idx}
            queueIds={album.trackIds}
            showAlbum={false}
          />
        ))}
      </div>
    </div>
  );
}
