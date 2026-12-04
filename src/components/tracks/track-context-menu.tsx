'use client';

import {
  Disc3,
  Heart,
  ListEnd,
  ListPlus,
  MoreHorizontal,
  Play,
  PlusCircle,
  Trash2,
  User,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from '@/components/liquid-glass/glass-dropdown-menu';
import { usePlayerStore } from '@/store/player-store';
import type { Track } from '@/types/music';

interface TrackContextMenuProps {
  track: Track;
  onRemoveFromPlaylist?: () => void;
}

export function TrackContextMenu({ track, onRemoveFromPlaylist }: TrackContextMenuProps) {
  const router = useRouter();
  const playTrack = usePlayerStore((s) => s.playTrack);
  const playNextInQueue = usePlayerStore((s) => s.playNextInQueue);
  const addToQueue = usePlayerStore((s) => s.addToQueue);
  const toggleLikeTrack = usePlayerStore((s) => s.toggleLikeTrack);
  const likedTrackIds = usePlayerStore((s) => s.likedTrackIds);
  const playlists = usePlayerStore((s) => s.playlists);
  const addTrackToPlaylist = usePlayerStore((s) => s.addTrackToPlaylist);
  const removeImportedTrack = usePlayerStore((s) => s.removeImportedTrack);

  const isLiked = likedTrackIds.includes(track.id);

  return (
    <GlassDropdownMenu tempo="quick">
      <GlassDropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`More options for ${track.title}`}
          className="pressable inline-flex size-8 items-center justify-center rounded-full text-[var(--ms-text-secondary)] hover:bg-black/5 hover:text-[var(--ms-text)] dark:hover:bg-white/10"
        >
          <MoreHorizontal className="size-4" />
        </button>
      </GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent className="min-w-52 p-1.5 text-[13px]">
        <GlassDropdownMenuItem onSelect={() => void playTrack(track.id)}>
          <Play className="mr-2 size-3.5" />
          Play now
        </GlassDropdownMenuItem>
        <GlassDropdownMenuItem onSelect={() => playNextInQueue(track.id)}>
          <ListEnd className="mr-2 size-3.5" />
          Play next
        </GlassDropdownMenuItem>
        <GlassDropdownMenuItem onSelect={() => addToQueue(track.id)}>
          <ListPlus className="mr-2 size-3.5" />
          Add to queue
        </GlassDropdownMenuItem>
        <GlassDropdownMenuItem onSelect={() => toggleLikeTrack(track.id)}>
          <Heart className="mr-2 size-3.5" />
          {isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
        </GlassDropdownMenuItem>

        {playlists.length > 0 && (
          <>
            <GlassDropdownMenuSeparator />
            {playlists.slice(0, 4).map((pl) => (
              <GlassDropdownMenuItem
                key={pl.id}
                onSelect={() => addTrackToPlaylist(pl.id, track.id)}
              >
                <PlusCircle className="mr-2 size-3.5" />
                Add to {pl.title}
              </GlassDropdownMenuItem>
            ))}
          </>
        )}

        <GlassDropdownMenuSeparator />
        {track.sourceKind === 'local-catalog' && (
          <>
            <GlassDropdownMenuItem onSelect={() => router.push(`/album/${track.albumId}`)}>
              <Disc3 className="mr-2 size-3.5" />
              Go to album
            </GlassDropdownMenuItem>
            <GlassDropdownMenuItem onSelect={() => router.push(`/artist/${track.artistId}`)}>
              <User className="mr-2 size-3.5" />
              Go to artist
            </GlassDropdownMenuItem>
          </>
        )}

        {onRemoveFromPlaylist && (
          <GlassDropdownMenuItem destructive onSelect={onRemoveFromPlaylist}>
            <Trash2 className="mr-2 size-3.5" />
            Remove from playlist
          </GlassDropdownMenuItem>
        )}

        {track.sourceKind === 'user-import' && (
          <GlassDropdownMenuItem
            destructive
            onSelect={() => void removeImportedTrack(track.id)}
          >
            <Trash2 className="mr-2 size-3.5" />
            Delete imported file
          </GlassDropdownMenuItem>
        )}
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  );
}
