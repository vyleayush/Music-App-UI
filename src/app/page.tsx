'use client';

import { Heart, Pause, Play, Upload } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { MediaCard } from '@/components/cards/media-card';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { TrackRow } from '@/components/tracks/track-row';
import { buildImportedTrackRecord } from '@/lib/audio/import-file';
import { getGreeting } from '@/lib/format';
import { GENRES } from '@/lib/providers/catalog';
import { usePlayerStore } from '@/store/player-store';

type HomeFilter = 'all' | 'music' | 'playlists' | 'imports';

export default function HomePage() {
  const [filter, setFilter] = useState<HomeFilter>('all');
  const fileRef = useRef<HTMLInputElement>(null);

  const getAllTracks = usePlayerStore((s) => s.getAllTracks);
  const importedTracks = usePlayerStore((s) => s.importedTracks);
  const playlists = usePlayerStore((s) => s.playlists);
  const albums = usePlayerStore((s) => s.albums);
  const artists = usePlayerStore((s) => s.artists);
  const historyTrackIds = usePlayerStore((s) => s.historyTrackIds);
  const likedTrackIds = usePlayerStore((s) => s.likedTrackIds);
  const currentTrackId = usePlayerStore((s) => s.currentTrackId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const importTrack = usePlayerStore((s) => s.importTrack);

  const allTracks = getAllTracks();
  const recentTracks = useMemo(
    () =>
      historyTrackIds
        .map((id) => allTracks.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [historyTrackIds, allTracks],
  );

  const quickAccess = useMemo(() => {
    return playlists.slice(0, 5).map((pl) => ({
      id: pl.id,
      title: pl.title,
      coverUrl: pl.coverUrl,
      href: `/playlist/${pl.id}`,
      firstTrackId: pl.trackIds[0],
      queueIds: pl.trackIds,
    }));
  }, [playlists]);

  const handleQuickPlay = async (trackId: string | undefined, queueIds: string[]) => {
    if (!trackId) return;
    if (currentTrackId === trackId) {
      await togglePlay();
    } else {
      await playTrack(trackId, queueIds);
    }
  };

  const handleImport = async (files: FileList | null) => {
    if (!files) return;
    for (const f of Array.from(files)) {
      if (f.type.startsWith('audio/') || /\.(mp3|wav|ogg|flac|m4a|aac)$/i.test(f.name)) {
        const rec = await buildImportedTrackRecord(f);
        await importTrack(rec);
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Greeting + Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-[28px] font-semibold tracking-[-0.025em] text-[var(--ms-text)]">
          {getGreeting()}
        </h1>
        <GlassTabs
          aria-label="Home content filter"
          size="sm"
          value={filter}
          onValueChange={setFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'music', label: 'Tracks' },
            { value: 'playlists', label: 'Playlists' },
            { value: 'imports', label: `Local (${importedTracks.length})` },
          ]}
        />
      </div>

      {/* Quick Access */}
      {(filter === 'all' || filter === 'playlists') && (
        <section aria-label="Quick access">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
            <div className="group flex items-center gap-3 rounded-xl bg-[var(--ms-elevated)]/70 hover:bg-[var(--ms-elevated)] transition-colors pr-3 overflow-hidden">
              <Link href="/library?tab=liked" className="flex min-w-0 flex-1 items-center gap-3">
                <div className="flex size-14 shrink-0 items-center justify-center bg-emerald-500/20 text-[var(--ms-accent-text)]">
                  <Heart className="size-5 fill-current" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-[var(--ms-text)]">
                    Liked Songs
                  </div>
                  <div className="text-xs text-[var(--ms-text-secondary)] tabular-nums">
                    {likedTrackIds.length} tracks
                  </div>
                </div>
              </Link>
              {likedTrackIds[0] && (
                <button
                  type="button"
                  onClick={() => void handleQuickPlay(likedTrackIds[0], likedTrackIds)}
                  aria-label="Play Liked Songs"
                  className="pressable flex size-9 items-center justify-center rounded-full bg-[var(--ms-accent)] text-[#09090B] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity"
                >
                  {isPlaying && likedTrackIds.includes(currentTrackId ?? '') ? (
                    <Pause className="size-4 fill-current" />
                  ) : (
                    <Play className="size-4 fill-current translate-x-[1px]" />
                  )}
                </button>
              )}
            </div>

            {quickAccess.map((item) => {
              const activeHere = isPlaying && item.queueIds.includes(currentTrackId ?? '');
              return (
                <div
                  key={item.id}
                  className="group flex items-center gap-3 rounded-xl bg-[var(--ms-elevated)]/70 hover:bg-[var(--ms-elevated)] transition-colors pr-3 overflow-hidden"
                >
                  <Link href={item.href} className="flex min-w-0 flex-1 items-center gap-3">
                    <img
                      src={item.coverUrl}
                      alt=""
                      className="size-14 shrink-0 object-cover"
                    />
                    <span className="truncate text-sm font-semibold text-[var(--ms-text)]">
                      {item.title}
                    </span>
                  </Link>
                  {item.firstTrackId && (
                    <button
                      type="button"
                      onClick={() => void handleQuickPlay(item.firstTrackId, item.queueIds)}
                      aria-label={`Play ${item.title}`}
                      className={`pressable flex size-9 items-center justify-center rounded-full bg-[var(--ms-accent)] text-[#09090B] transition-opacity ${
                        activeHere ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                      }`}
                    >
                      {activeHere ? (
                        <Pause className="size-4 fill-current" />
                      ) : (
                        <Play className="size-4 fill-current translate-x-[1px]" />
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Local Imports Filter Empty / Active State */}
      {filter === 'imports' && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--ms-text)]">
              Locally Imported Audio
            </h2>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="pressable inline-flex items-center gap-2 rounded-full bg-[var(--ms-accent)] px-4 py-2 text-xs font-semibold text-[#09090B]"
            >
              <Upload className="size-3.5" />
              Import Audio
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="audio/*"
              multiple
              className="hidden"
              onChange={(e) => void handleImport(e.target.files)}
            />
          </div>

          {importedTracks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--ms-border)] bg-[var(--ms-elevated)]/40 p-8 text-center">
              <p className="text-sm font-medium text-[var(--ms-text)]">
                No local audio files imported yet
              </p>
              <p className="mt-1 text-xs text-[var(--ms-text-secondary)]">
                Import MP3, WAV, FLAC, M4A, or OGG files. Audio stays in IndexedDB inside your browser.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-2">
              {importedTracks.map((t, i) => (
                <TrackRow
                  key={t.id}
                  track={t}
                  index={i}
                  queueIds={importedTracks.map((x) => x.id)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Playlists */}
      {(filter === 'all' || filter === 'playlists') && playlists.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--ms-text)]">
              Curated Playlists
            </h2>
            <Link
              href="/library?tab=playlists"
              className="text-xs font-medium text-[var(--ms-text-secondary)] hover:text-[var(--ms-text)]"
            >
              View all
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
            {playlists.map((pl) => (
              <MediaCard
                key={pl.id}
                href={`/playlist/${pl.id}`}
                imageUrl={pl.coverUrl}
                title={pl.title}
                subtitle={`${pl.trackIds.length} tracks · ${pl.creatorName}`}
                isActivePlaying={isPlaying && pl.trackIds.includes(currentTrackId ?? '')}
                onPlay={(e) => {
                  e.preventDefault();
                  void handleQuickPlay(pl.trackIds[0], pl.trackIds);
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* Recently Played */}
      {(filter === 'all' || filter === 'music') && recentTracks.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--ms-text)]">
              Recently Played
            </h2>
            <Link
              href="/library?tab=recent"
              className="text-xs font-medium text-[var(--ms-text-secondary)] hover:text-[var(--ms-text)]"
            >
              History
            </Link>
          </div>
          <div className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-2">
            {recentTracks.slice(0, 5).map((t, i) => (
              <TrackRow
                key={t.id}
                track={t}
                index={i}
                queueIds={recentTracks.map((x) => x.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Albums */}
      {(filter === 'all' || filter === 'music') && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--ms-text)]">
            Albums & Releases
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3.5">
            {albums.map((al) => (
              <MediaCard
                key={al.id}
                href={`/album/${al.id}`}
                imageUrl={al.coverUrl}
                title={al.title}
                subtitle={`${al.artistName} · ${al.releaseYear}`}
                isActivePlaying={isPlaying && al.trackIds.includes(currentTrackId ?? '')}
                onPlay={(e) => {
                  e.preventDefault();
                  void handleQuickPlay(al.trackIds[0], al.trackIds);
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* Artists */}
      {filter === 'all' && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--ms-text)]">
            Featured Artists
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {artists.map((artist) => {
              const artistTracks = allTracks
                .filter((t) => t.artistId === artist.id)
                .map((t) => t.id);
              return (
                <MediaCard
                  key={artist.id}
                  href={`/artist/${artist.id}`}
                  imageUrl={artist.imageUrl}
                  title={artist.name}
                  subtitle={artist.genres.slice(0, 2).join(' · ')}
                  roundImage
                  isActivePlaying={isPlaying && artistTracks.includes(currentTrackId ?? '')}
                  onPlay={(e) => {
                    e.preventDefault();
                    void handleQuickPlay(artistTracks[0], artistTracks);
                  }}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Genres */}
      {filter === 'all' && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--ms-text)]">
            Browse Genres
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {GENRES.map((genre) => (
              <Link
                key={genre.id}
                href={`/search?genre=${encodeURIComponent(genre.name)}`}
                className="pressable hover-lift relative overflow-hidden rounded-2xl p-4 text-white h-28 flex flex-col justify-between"
                style={{ backgroundColor: genre.color }}
              >
                <span className="text-base font-semibold tracking-[-0.01em]">{genre.name}</span>
                <span className="text-[11px] text-white/85 line-clamp-2">{genre.description}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
