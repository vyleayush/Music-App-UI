'use client';

import { ArrowUp, ArrowDown, Heart, Mic2, PanelRightClose, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { usePlayerStore } from '@/store/player-store';

export function RightNowPlaying() {
  const preferences = usePlayerStore((s) => s.preferences);
  const updatePreferences = usePlayerStore((s) => s.updatePreferences);
  const currentTrackId = usePlayerStore((s) => s.currentTrackId);
  const queueTrackIds = usePlayerStore((s) => s.queueTrackIds);
  const getTrackById = usePlayerStore((s) => s.getTrackById);
  const artists = usePlayerStore((s) => s.artists);
  const likedTrackIds = usePlayerStore((s) => s.likedTrackIds);
  const followedArtistIds = usePlayerStore((s) => s.followedArtistIds);
  const toggleLikeTrack = usePlayerStore((s) => s.toggleLikeTrack);
  const toggleFollowArtist = usePlayerStore((s) => s.toggleFollowArtist);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const removeFromQueue = usePlayerStore((s) => s.removeFromQueue);
  const reorderQueue = usePlayerStore((s) => s.reorderQueue);

  const [tab, setTab] = useState<'now' | 'queue'>('now');

  if (!preferences.rightPanelOpen) return null;

  const track = getTrackById(currentTrackId);
  const artist = track ? artists.find((a) => a.id === track.artistId) : undefined;
  const isLiked = track ? likedTrackIds.includes(track.id) : false;
  const isFollowing = artist ? followedArtistIds.includes(artist.id) : false;

  const currentIdx = track ? queueTrackIds.indexOf(track.id) : -1;
  const upNext = queueTrackIds
    .map((id, index) => ({ track: getTrackById(id), index }))
    .filter((item): item is { track: NonNullable<typeof item.track>; index: number } => Boolean(item.track))
    .slice(Math.max(0, currentIdx + 1), Math.max(0, currentIdx + 12));

  return (
    <aside
      aria-label="Now Playing and Queue"
      className="hidden lg:flex w-[320px] xl:w-[344px] shrink-0 flex-col h-full pl-2"
    >
      <div
        className="flex flex-col h-full rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(120% 55% at 50% 0%, rgba(var(--artwork-rgb), 0.16), transparent 68%)',
        }}
      >
        {/* Top segmented header */}
        <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
          <div className="inline-flex rounded-full bg-black/[0.06] dark:bg-white/[0.08] p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setTab('now')}
              className={`pressable rounded-full px-3 py-1 transition-colors ${
                tab === 'now'
                  ? 'bg-[var(--ms-surface)] text-[var(--ms-text)] shadow-xs'
                  : 'text-[var(--ms-text-secondary)]'
              }`}
            >
              Now Playing
            </button>
            <button
              type="button"
              onClick={() => setTab('queue')}
              className={`pressable rounded-full px-3 py-1 transition-colors ${
                tab === 'queue'
                  ? 'bg-[var(--ms-surface)] text-[var(--ms-text)] shadow-xs'
                  : 'text-[var(--ms-text-secondary)]'
              }`}
            >
              Queue ({upNext.length})
            </button>
          </div>
          <button
            type="button"
            onClick={() => updatePreferences({ rightPanelOpen: false })}
            aria-label="Close right sidebar"
            className="pressable inline-flex size-7 items-center justify-center rounded-full text-[var(--ms-text-secondary)] hover:bg-black/5 dark:hover:bg-white/10"
          >
            <PanelRightClose className="size-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto ms-scroll px-4 pb-24">
          {tab === 'now' && track && (
            <div className="space-y-4 pt-2">
              <div className="aspect-square w-full overflow-hidden rounded-2xl bg-[var(--ms-elevated)] shadow-md">
                <img
                  src={track.coverUrl}
                  alt={track.title}
                  className="size-full object-cover"
                />
              </div>

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-lg font-semibold tracking-[-0.02em] text-[var(--ms-text)]">
                    {track.title}
                  </h2>
                  <p className="truncate text-sm text-[var(--ms-text-secondary)]">
                    {track.sourceKind === 'local-catalog' ? (
                      <Link href={`/artist/${track.artistId}`} className="hover:underline">
                        {track.artistName}
                      </Link>
                    ) : (
                      track.artistName
                    )}
                  </p>
                  <p className="truncate text-xs text-[var(--ms-text-muted)] mt-0.5">
                    {track.sourceKind === 'local-catalog' ? (
                      <Link href={`/album/${track.albumId}`} className="hover:underline">
                        {track.albumTitle} · {track.releaseYear}
                      </Link>
                    ) : (
                      `${track.albumTitle} · Local audio`
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleLikeTrack(track.id)}
                  aria-label={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
                  className={`pressable mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full ${
                    isLiked
                      ? 'text-[var(--ms-accent-text)]'
                      : 'text-[var(--ms-text-secondary)] hover:text-[var(--ms-text)]'
                  }`}
                >
                  <Heart className={`size-5 ${isLiked ? 'fill-current' : ''}`} />
                </button>
              </div>

              <Link
                href="/lyrics"
                className="pressable flex items-center justify-between rounded-xl border border-[var(--ms-border)] bg-[var(--ms-elevated)] px-3.5 py-2.5 text-xs font-medium text-[var(--ms-text)] hover:border-[var(--ms-accent)]/40"
              >
                <span className="flex items-center gap-2">
                  <Mic2 className="size-4 text-[var(--ms-accent-text)]" />
                  {track.lrcLines && track.lrcLines.length > 0
                    ? 'Open synchronized lyrics'
                    : 'Open lyrics view'}
                </span>
                <span className="text-[var(--ms-text-secondary)]">Open</span>
              </Link>

              {artist && (
                <div className="rounded-xl bg-[var(--ms-elevated)] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Link href={`/artist/${artist.id}`} className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={artist.imageUrl}
                        alt={artist.name}
                        className="size-10 rounded-full object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[var(--ms-text)] hover:underline">
                          {artist.name}
                        </div>
                        <div className="truncate text-xs text-[var(--ms-text-secondary)]">
                          {artist.origin}
                        </div>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFollowArtist(artist.id)}
                      className={`pressable rounded-full px-3 py-1 text-xs font-semibold ${
                        isFollowing
                          ? 'bg-black/10 text-[var(--ms-text)] dark:bg-white/15'
                          : 'bg-[var(--ms-text)] text-[var(--ms-bg)]'
                      }`}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--ms-text-secondary)]">
                    {artist.bio}
                  </p>
                </div>
              )}

              {upNext.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--ms-text-secondary)]">
                      Next in queue
                    </span>
                    <button
                      type="button"
                      onClick={() => setTab('queue')}
                      className="text-xs font-medium text-[var(--ms-accent-text)] hover:underline"
                    >
                      Manage
                    </button>
                  </div>
                  {upNext.slice(0, 3).map(({ track: nextT, index }) => (
                    <button
                      key={`${nextT.id}-${index}`}
                      type="button"
                      onClick={() => void playTrack(nextT.id)}
                      className="pressable flex w-full items-center gap-2.5 rounded-xl p-1.5 text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                    >
                      <img
                        src={nextT.coverUrl}
                        alt=""
                        className="size-9 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-medium text-[var(--ms-text)]">
                          {nextT.title}
                        </div>
                        <div className="truncate text-[11px] text-[var(--ms-text-secondary)]">
                          {nextT.artistName}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'queue' && (
            <div className="space-y-1.5 pt-2">
              {upNext.length === 0 ? (
                <p className="py-10 text-center text-xs text-[var(--ms-text-muted)]">
                  Queue is empty after this track.
                </p>
              ) : (
                upNext.map(({ track: nextT, index }, pos) => (
                  <div
                    key={`${nextT.id}-${index}`}
                    className="group flex items-center gap-2 rounded-xl p-1.5 hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                  >
                    <button
                      type="button"
                      onClick={() => void playTrack(nextT.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <img
                        src={nextT.coverUrl}
                        alt=""
                        className="size-9 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-medium text-[var(--ms-text)]">
                          {nextT.title}
                        </div>
                        <div className="truncate text-[11px] text-[var(--ms-text-secondary)]">
                          {nextT.artistName}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                      {pos > 0 && (
                        <button
                          type="button"
                          aria-label={`Move ${nextT.title} up`}
                          onClick={() => reorderQueue(index, index - 1)}
                          className="pressable inline-flex size-6 items-center justify-center rounded-md text-[var(--ms-text-secondary)] hover:bg-black/10 dark:hover:bg-white/10"
                        >
                          <ArrowUp className="size-3" />
                        </button>
                      )}
                      {pos < upNext.length - 1 && (
                        <button
                          type="button"
                          aria-label={`Move ${nextT.title} down`}
                          onClick={() => reorderQueue(index, index + 1)}
                          className="pressable inline-flex size-6 items-center justify-center rounded-md text-[var(--ms-text-secondary)] hover:bg-black/10 dark:hover:bg-white/10"
                        >
                          <ArrowDown className="size-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove ${nextT.title} from queue`}
                        onClick={() => removeFromQueue(index)}
                        className="pressable inline-flex size-6 items-center justify-center rounded-md text-[var(--ms-text-secondary)] hover:text-red-500"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
