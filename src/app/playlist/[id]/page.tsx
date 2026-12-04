'use client';

import { ArrowDown, ArrowUp, Edit3, Pause, Play, Plus, Shuffle, Trash2 } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { TrackRow } from '@/components/tracks/track-row';
import { formatTotalCollectionDuration } from '@/lib/format';
import { usePlayerStore } from '@/store/player-store';

export default function PlaylistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const playlists = usePlayerStore((s) => s.playlists);
  const getAllTracks = usePlayerStore((s) => s.getAllTracks);
  const currentTrackId = usePlayerStore((s) => s.currentTrackId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const updatePlaylist = usePlayerStore((s) => s.updatePlaylist);
  const deletePlaylist = usePlayerStore((s) => s.deletePlaylist);
  const addTrackToPlaylist = usePlayerStore((s) => s.addTrackToPlaylist);
  const removeTrackFromPlaylist = usePlayerStore((s) => s.removeTrackFromPlaylist);
  const reorderPlaylistTracks = usePlayerStore((s) => s.reorderPlaylistTracks);

  const playlist = playlists.find((p) => p.id === id);
  const allTracks = getAllTracks();

  const [editing, setEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [descDraft, setDescDraft] = useState('');
  const [filterText, setFilterText] = useState('');
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const tracks = useMemo(() => {
    if (!playlist) return [];
    return playlist.trackIds
      .map((tid, idx) => ({ track: allTracks.find((t) => t.id === tid), originalIndex: idx }))
      .filter((x): x is { track: NonNullable<typeof x.track>; originalIndex: number } => Boolean(x.track));
  }, [playlist, allTracks]);

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return tracks;
    return tracks.filter(
      ({ track }) =>
        track.title.toLowerCase().includes(q) || track.artistName.toLowerCase().includes(q),
    );
  }, [tracks, filterText]);

  if (!playlist) {
    return (
      <div className="py-16 text-center space-y-3">
        <h1 className="text-xl font-semibold text-[var(--ms-text)]">Playlist not found</h1>
        <button
          type="button"
          onClick={() => router.push('/library')}
          className="pressable rounded-full bg-[var(--ms-elevated)] px-4 py-2 text-xs font-medium"
        >
          Back to Library
        </button>
      </div>
    );
  }

  const totalDuration = tracks.reduce((acc, item) => acc + item.track.duration, 0);
  const queueIds = tracks.map((x) => x.track.id);
  const isPlaylistPlaying = isPlaying && queueIds.includes(currentTrackId ?? '');

  const availableToAdd = allTracks.filter((t) => !playlist.trackIds.includes(t.id));

  const startEdit = () => {
    setTitleDraft(playlist.title);
    setDescDraft(playlist.description);
    setEditing(true);
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlaylist(playlist.id, {
      title: titleDraft.trim() || playlist.title,
      description: descDraft.trim(),
    });
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Header */}
      <div
        className="rounded-3xl p-5 sm:p-7 flex flex-col sm:flex-row items-start sm:items-end gap-5"
        style={{
          background: `linear-gradient(155deg, rgba(${playlist.accentRgb.join(',')}, 0.28) 0%, var(--ms-elevated) 100%)`,
        }}
      >
        <img
          src={playlist.coverUrl}
          alt={playlist.title}
          className="size-36 sm:size-44 rounded-2xl object-cover shadow-lg shrink-0"
        />

        <div className="min-w-0 flex-1 space-y-2">
          <div className="text-xs font-medium text-[var(--ms-text-secondary)]">Playlist</div>
          {editing ? (
            <form onSubmit={saveEdit} className="space-y-2 max-w-lg">
              <input
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                className="w-full rounded-xl border border-[var(--ms-border)] bg-[var(--ms-surface)] px-3 py-1.5 text-lg font-semibold text-[var(--ms-text)]"
              />
              <textarea
                value={descDraft}
                onChange={(e) => setDescDraft(e.target.value)}
                rows={2}
                placeholder="Playlist description"
                className="w-full rounded-xl border border-[var(--ms-border)] bg-[var(--ms-surface)] px-3 py-1.5 text-xs text-[var(--ms-text)]"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="pressable rounded-full bg-[var(--ms-accent)] px-4 py-1.5 text-xs font-semibold text-[#09090B]"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="pressable rounded-full bg-[var(--ms-surface)] px-4 py-1.5 text-xs font-medium text-[var(--ms-text)]"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--ms-text)]">
                {playlist.title}
              </h1>
              {playlist.description && (
                <p className="text-sm text-[var(--ms-text-secondary)] max-w-2xl">
                  {playlist.description}
                </p>
              )}
              <div className="text-xs text-[var(--ms-text-secondary)] tabular-nums">
                {playlist.creatorName} · {tracks.length} tracks · {formatTotalCollectionDuration(totalDuration)}
              </div>
            </>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              disabled={tracks.length === 0}
              onClick={() => {
                if (isPlaylistPlaying) void togglePlay();
                else if (queueIds[0]) void playTrack(queueIds[0], queueIds);
              }}
              className="pressable inline-flex items-center gap-2 rounded-full bg-[var(--ms-accent)] px-5 py-2.5 text-xs font-semibold text-[#09090B] disabled:opacity-40"
            >
              {isPlaylistPlaying ? (
                <Pause className="size-4 fill-current" />
              ) : (
                <Play className="size-4 fill-current" />
              )}
              {isPlaylistPlaying ? 'Pause' : 'Play'}
            </button>

            <button
              type="button"
              disabled={tracks.length === 0}
              onClick={() => {
                toggleShuffle();
                if (queueIds[0]) void playTrack(queueIds[0], queueIds);
              }}
              className="pressable inline-flex items-center gap-1.5 rounded-full border border-[var(--ms-border)] bg-[var(--ms-surface)]/75 px-4 py-2 text-xs font-medium text-[var(--ms-text)] disabled:opacity-40"
            >
              <Shuffle className="size-3.5" />
              Shuffle
            </button>

            <button
              type="button"
              onClick={startEdit}
              className="pressable inline-flex items-center gap-1.5 rounded-full border border-[var(--ms-border)] bg-[var(--ms-surface)]/75 px-3.5 py-2 text-xs font-medium text-[var(--ms-text)]"
            >
              <Edit3 className="size-3.5" />
              Edit details
            </button>

            {playlist.isUserCreated && (
              <button
                type="button"
                onClick={() => {
                  deletePlaylist(playlist.id);
                  router.push('/library');
                }}
                className="pressable inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-500"
              >
                <Trash2 className="size-3.5" />
                Delete
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Track filter */}
      <div className="flex items-center justify-between gap-3">
        <input
          type="search"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="Search inside playlist"
          aria-label="Search inside playlist"
          className="h-9 w-full max-w-xs rounded-full border border-[var(--ms-border)] bg-[var(--ms-elevated)] px-3.5 text-xs text-[var(--ms-text)]"
        />
        <span className="text-xs text-[var(--ms-text-muted)] hidden sm:inline">
          Drag rows to reorder
        </span>
      </div>

      {/* Playlist Tracklist */}
      <div className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-2 space-y-0.5">
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-xs text-[var(--ms-text-muted)]">
            No tracks in this playlist yet. Add tracks below.
          </p>
        ) : (
          filtered.map(({ track, originalIndex }, idx) => (
            <div
              key={`${track.id}-${originalIndex}`}
              draggable={!filterText}
              onDragStart={() => setDragIndex(originalIndex)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== originalIndex) {
                  reorderPlaylistTracks(playlist.id, dragIndex, originalIndex);
                }
                setDragIndex(null);
              }}
              className="flex items-center gap-1"
            >
              <div className="flex-1 min-w-0">
                <TrackRow
                  track={track}
                  index={idx}
                  queueIds={queueIds}
                  onRemoveFromPlaylist={() => removeTrackFromPlaylist(playlist.id, originalIndex)}
                />
              </div>
              {!filterText && (
                <div className="hidden sm:flex items-center gap-0.5 pr-1">
                  {originalIndex > 0 && (
                    <button
                      type="button"
                      aria-label={`Move ${track.title} up`}
                      onClick={() => reorderPlaylistTracks(playlist.id, originalIndex, originalIndex - 1)}
                      className="pressable inline-flex size-7 items-center justify-center rounded-md text-[var(--ms-text-muted)] hover:text-[var(--ms-text)]"
                    >
                      <ArrowUp className="size-3.5" />
                    </button>
                  )}
                  {originalIndex < tracks.length - 1 && (
                    <button
                      type="button"
                      aria-label={`Move ${track.title} down`}
                      onClick={() => reorderPlaylistTracks(playlist.id, originalIndex, originalIndex + 1)}
                      className="pressable inline-flex size-7 items-center justify-center rounded-md text-[var(--ms-text-muted)] hover:text-[var(--ms-text)]"
                    >
                      <ArrowDown className="size-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add tracks to playlist */}
      {availableToAdd.length > 0 && (
        <section className="space-y-3 pt-2">
          <h2 className="text-base font-semibold text-[var(--ms-text)]">Recommended additions</h2>
          <div className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-2 divide-y divide-[var(--ms-border)]">
            {availableToAdd.slice(0, 6).map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 px-2.5 py-2">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={t.coverUrl} alt="" className="size-10 rounded-lg object-cover shrink-0" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-[var(--ms-text)]">{t.title}</div>
                    <div className="truncate text-xs text-[var(--ms-text-secondary)]">{t.artistName}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => addTrackToPlaylist(playlist.id, t.id)}
                  className="pressable inline-flex items-center gap-1 rounded-full border border-[var(--ms-border)] bg-[var(--ms-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--ms-text)] hover:border-[var(--ms-accent)]"
                >
                  <Plus className="size-3.5" />
                  Add
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
