'use client';

import { Heart, Pause, Play } from 'lucide-react';
import Link from 'next/link';
import { TrackContextMenu } from '@/components/tracks/track-context-menu';
import { formatDuration } from '@/lib/format';
import { usePlayerStore } from '@/store/player-store';
import type { Track } from '@/types/music';

interface TrackRowProps {
  track: Track;
  index: number;
  queueIds?: string[];
  showAlbum?: boolean;
  onRemoveFromPlaylist?: () => void;
}

export function TrackRow({
  track,
  index,
  queueIds,
  showAlbum = true,
  onRemoveFromPlaylist,
}: TrackRowProps) {
  const currentTrackId = usePlayerStore((s) => s.currentTrackId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const toggleLikeTrack = usePlayerStore((s) => s.toggleLikeTrack);
  const likedTrackIds = usePlayerStore((s) => s.likedTrackIds);

  const isCurrent = currentTrackId === track.id;
  const isLiked = likedTrackIds.includes(track.id);

  const handleRowPlay = () => {
    if (isCurrent) {
      void togglePlay();
    } else {
      void playTrack(track.id, queueIds);
    }
  };

  return (
    <div
      className={`group flex items-center gap-3 rounded-xl px-3 py-2 transition-colors duration-150 ${
        isCurrent
          ? 'bg-black/[0.06] dark:bg-white/[0.08]'
          : 'hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
      }`}
    >
      <button
        type="button"
        onClick={handleRowPlay}
        aria-label={isCurrent && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        className="pressable relative flex size-9 shrink-0 items-center justify-center rounded-lg overflow-hidden bg-[var(--ms-elevated)]"
      >
        <img
          src={track.coverUrl}
          alt=""
          className={`size-full object-cover transition-opacity duration-150 ${
            isCurrent ? 'opacity-40' : 'group-hover:opacity-45'
          }`}
        />
        <span
          className={`absolute inset-0 flex items-center justify-center text-[var(--ms-text)] transition-opacity duration-150 ${
            isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
          }`}
        >
          {isCurrent && isPlaying ? (
            <Pause className="size-4 fill-current" />
          ) : (
            <Play className="size-4 fill-current translate-x-[1px]" />
          )}
        </span>
      </button>

      <div className="w-6 shrink-0 text-center text-xs tabular-nums text-[var(--ms-text-muted)] hidden sm:block">
        {index + 1}
      </div>

      <div className="min-w-0 flex-1">
        <div
          className={`truncate text-sm font-medium ${
            isCurrent ? 'text-[var(--ms-accent-text)]' : 'text-[var(--ms-text)]'
          }`}
        >
          {track.title}
        </div>
        <div className="truncate text-xs text-[var(--ms-text-secondary)]">
          {track.sourceKind === 'local-catalog' ? (
            <Link href={`/artist/${track.artistId}`} className="hover:underline">
              {track.artistName}
            </Link>
          ) : (
            track.artistName
          )}
        </div>
      </div>

      {showAlbum && (
        <div className="hidden md:block w-44 shrink-0 truncate text-xs text-[var(--ms-text-secondary)]">
          {track.sourceKind === 'local-catalog' ? (
            <Link href={`/album/${track.albumId}`} className="hover:underline">
              {track.albumTitle}
            </Link>
          ) : (
            track.albumTitle
          )}
        </div>
      )}

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => toggleLikeTrack(track.id)}
          aria-label={isLiked ? `Unlike ${track.title}` : `Like ${track.title}`}
          aria-pressed={isLiked}
          className={`pressable inline-flex size-8 items-center justify-center rounded-full transition-colors ${
            isLiked
              ? 'text-[var(--ms-accent-text)]'
              : 'text-[var(--ms-text-muted)] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 hover:text-[var(--ms-text)]'
          }`}
        >
          <Heart className={`size-4 ${isLiked ? 'fill-current' : ''}`} />
        </button>

        <span className="w-11 text-right text-xs tabular-nums text-[var(--ms-text-secondary)]">
          {formatDuration(track.duration)}
        </span>

        <TrackContextMenu
          track={track}
          onRemoveFromPlaylist={onRemoveFromPlaylist}
        />
      </div>
    </div>
  );
}
