'use client';

import { Grid, List, Plus, Upload } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useRef, useState } from 'react';
import { MediaCard } from '@/components/cards/media-card';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { TrackRow } from '@/components/tracks/track-row';
import { buildImportedTrackRecord } from '@/lib/audio/import-file';
import { usePlayerStore } from '@/store/player-store';

type LibTab = 'all' | 'liked' | 'playlists' | 'albums' | 'artists' | 'recent' | 'imports';

function LibraryInner() {
  const params = useSearchParams();
  const urlTab = (params.get('tab') as LibTab | null) ?? 'all';
  return <LibraryContent key={urlTab} initialTab={urlTab} />;
}

function LibraryContent({ initialTab }: { initialTab: LibTab }) {
  const router = useRouter();
  const [tab, setTab] = useState<LibTab>(initialTab);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [query, setQuery] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [creatingPlaylist, setCreatingPlaylist] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const getAllTracks = usePlayerStore((s) => s.getAllTracks);
  const importedTracks = usePlayerStore((s) => s.importedTracks);
  const likedTrackIds = usePlayerStore((s) => s.likedTrackIds);
  const historyTrackIds = usePlayerStore((s) => s.historyTrackIds);
  const playlists = usePlayerStore((s) => s.playlists);
  const albums = usePlayerStore((s) => s.albums);
  const artists = usePlayerStore((s) => s.artists);
  const savedAlbumIds = usePlayerStore((s) => s.savedAlbumIds);
  const followedArtistIds = usePlayerStore((s) => s.followedArtistIds);
  const importTrack = usePlayerStore((s) => s.importTrack);
  const createPlaylist = usePlayerStore((s) => s.createPlaylist);
  const playTrack = usePlayerStore((s) => s.playTrack);

  const allTracks = getAllTracks();
  const q = query.trim().toLowerCase();

  const likedTracks = useMemo(
    () =>
      allTracks.filter(
        (t) =>
          likedTrackIds.includes(t.id) &&
          (!q || t.title.toLowerCase().includes(q) || t.artistName.toLowerCase().includes(q)),
      ),
    [allTracks, likedTrackIds, q],
  );

  const recentTracks = useMemo(
    () =>
      historyTrackIds
        .map((id) => allTracks.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t))
        .filter((t) => !q || t.title.toLowerCase().includes(q) || t.artistName.toLowerCase().includes(q)),
    [historyTrackIds, allTracks, q],
  );

  const savedAlbums = useMemo(
    () =>
      albums.filter(
        (a) =>
          savedAlbumIds.includes(a.id) &&
          (!q || a.title.toLowerCase().includes(q) || a.artistName.toLowerCase().includes(q)),
      ),
    [albums, savedAlbumIds, q],
  );

  const followedArtists = useMemo(
    () =>
      artists.filter(
        (a) => followedArtistIds.includes(a.id) && (!q || a.name.toLowerCase().includes(q)),
      ),
    [artists, followedArtistIds, q],
  );

  const filteredPlaylists = useMemo(
    () =>
      playlists.filter((p) => !q || p.title.toLowerCase().includes(q)),
    [playlists, q],
  );

  const filteredImports = useMemo(
    () =>
      importedTracks.filter(
        (t) => !q || t.title.toLowerCase().includes(q) || t.artistName.toLowerCase().includes(q),
      ),
    [importedTracks, q],
  );

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const audioFiles: File[] = [];
    const lrcFiles: File[] = [];
    for (const file of Array.from(files)) {
      if (file.name.toLowerCase().endsWith('.lrc')) lrcFiles.push(file);
      else if (file.type.startsWith('audio/') || /\.(mp3|wav|ogg|flac|m4a|aac)$/i.test(file.name)) {
        audioFiles.push(file);
      }
    }
    for (const audio of audioFiles) {
      const base = audio.name.replace(/\.[^.]+$/, '').toLowerCase();
      const lrc = lrcFiles.find((l) => l.name.replace(/\.[^.]+$/, '').toLowerCase() === base);
      const rec = await buildImportedTrackRecord(audio, lrc);
      await importTrack(rec);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--ms-text)]">
          Your Library
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter library..."
            aria-label="Filter library"
            className="h-9 rounded-full border border-[var(--ms-border)] bg-[var(--ms-elevated)] px-3.5 text-xs text-[var(--ms-text)] placeholder:text-[var(--ms-text-muted)]"
          />

          <div className="inline-flex rounded-full border border-[var(--ms-border)] bg-[var(--ms-elevated)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={`pressable inline-flex size-7 items-center justify-center rounded-full ${
                viewMode === 'list' ? 'bg-[var(--ms-surface)] text-[var(--ms-text)]' : 'text-[var(--ms-text-secondary)]'
              }`}
            >
              <List className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={`pressable inline-flex size-7 items-center justify-center rounded-full ${
                viewMode === 'grid' ? 'bg-[var(--ms-surface)] text-[var(--ms-text)]' : 'text-[var(--ms-text-secondary)]'
              }`}
            >
              <Grid className="size-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCreatingPlaylist((v) => !v)}
            className="pressable inline-flex items-center gap-1.5 rounded-full border border-[var(--ms-border)] bg-[var(--ms-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--ms-text)]"
          >
            <Plus className="size-3.5" />
            New Playlist
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="pressable inline-flex items-center gap-1.5 rounded-full bg-[var(--ms-accent)] px-3.5 py-1.5 text-xs font-semibold text-[#09090B]"
          >
            <Upload className="size-3.5" />
            Import Audio
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="audio/*,.lrc"
            multiple
            className="hidden"
            onChange={(e) => void handleFiles(e.target.files)}
          />
        </div>
      </div>

      {creatingPlaylist && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newPlaylistName.trim()) return;
            const created = createPlaylist(newPlaylistName);
            setNewPlaylistName('');
            setCreatingPlaylist(false);
            router.push(`/playlist/${created.id}`);
          }}
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-elevated)] p-3"
        >
          <input
            type="text"
            value={newPlaylistName}
            onChange={(e) => setNewPlaylistName(e.target.value)}
            placeholder="Playlist title"
            autoFocus
            className="flex-1 min-w-[200px] h-9 rounded-xl border border-[var(--ms-border)] bg-[var(--ms-surface)] px-3 text-sm text-[var(--ms-text)]"
          />
          <button
            type="submit"
            className="pressable h-9 rounded-xl bg-[var(--ms-accent)] px-4 text-xs font-semibold text-[#09090B]"
          >
            Create
          </button>
        </form>
      )}

      {/* Dropzone for local audio */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-2xl border border-dashed px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2 transition-colors ${
          dragOver
            ? 'border-[var(--ms-accent)] bg-emerald-500/10 text-[var(--ms-text)]'
            : 'border-[var(--ms-border)] bg-[var(--ms-elevated)]/40 text-[var(--ms-text-secondary)]'
        }`}
      >
        <span>
          Drop MP3, WAV, FLAC, OGG, or M4A files (plus matching .lrc files) to store locally in IndexedDB.
        </span>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="font-semibold text-[var(--ms-accent-text)] hover:underline"
        >
          Browse files
        </button>
      </div>

      <div className="overflow-x-auto pb-1">
        <GlassTabs
          aria-label="Library sections"
          size="sm"
          value={tab}
          onValueChange={setTab}
          options={[
            { value: 'all', label: 'All' },
            { value: 'liked', label: `Liked (${likedTrackIds.length})` },
            { value: 'playlists', label: `Playlists (${playlists.length})` },
            { value: 'albums', label: `Albums (${savedAlbums.length})` },
            { value: 'artists', label: `Artists (${followedArtists.length})` },
            { value: 'recent', label: `Recent (${recentTracks.length})` },
            { value: 'imports', label: `Imported (${importedTracks.length})` },
          ]}
        />
      </div>

      {/* Playlists */}
      {(tab === 'all' || tab === 'playlists') && filteredPlaylists.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-[var(--ms-text)]">Playlists</h2>
          <div className={viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5' : 'space-y-1'}>
            {filteredPlaylists.map((pl) =>
              viewMode === 'grid' ? (
                <MediaCard
                  key={pl.id}
                  href={`/playlist/${pl.id}`}
                  imageUrl={pl.coverUrl}
                  title={pl.title}
                  subtitle={`${pl.trackIds.length} tracks`}
                  onPlay={(e) => {
                    e.preventDefault();
                    if (pl.trackIds[0]) void playTrack(pl.trackIds[0], pl.trackIds);
                  }}
                />
              ) : (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => router.push(`/playlist/${pl.id}`)}
                  className="pressable flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                >
                  <img src={pl.coverUrl} alt="" className="size-11 rounded-lg object-cover shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-[var(--ms-text)]">{pl.title}</div>
                    <div className="truncate text-xs text-[var(--ms-text-secondary)]">
                      {pl.trackIds.length} tracks · {pl.creatorName}
                    </div>
                  </div>
                </button>
              ),
            )}
          </div>
        </section>
      )}

      {/* Liked Songs */}
      {(tab === 'all' || tab === 'liked') && (
        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-[var(--ms-text)]">Liked Songs</h2>
          {likedTracks.length === 0 ? (
            <p className="text-xs text-[var(--ms-text-muted)] py-4">No liked songs match your filter.</p>
          ) : (
            <div className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-2">
              {likedTracks.map((t, i) => (
                <TrackRow key={t.id} track={t} index={i} queueIds={likedTracks.map((x) => x.id)} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Saved Albums */}
      {(tab === 'all' || tab === 'albums') && savedAlbums.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-[var(--ms-text)]">Saved Albums</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {savedAlbums.map((al) => (
              <MediaCard
                key={al.id}
                href={`/album/${al.id}`}
                imageUrl={al.coverUrl}
                title={al.title}
                subtitle={`${al.artistName} · ${al.releaseYear}`}
              />
            ))}
          </div>
        </section>
      )}

      {/* Followed Artists */}
      {(tab === 'all' || tab === 'artists') && followedArtists.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-[var(--ms-text)]">Followed Artists</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {followedArtists.map((ar) => (
              <MediaCard
                key={ar.id}
                href={`/artist/${ar.id}`}
                imageUrl={ar.imageUrl}
                title={ar.name}
                subtitle={ar.genres.join(' · ')}
                roundImage
              />
            ))}
          </div>
        </section>
      )}

      {/* Recently Played */}
      {tab === 'recent' && (
        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-[var(--ms-text)]">Recently Played</h2>
          {recentTracks.length === 0 ? (
            <p className="text-xs text-[var(--ms-text-muted)] py-4">Play a track to record history.</p>
          ) : (
            <div className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-2">
              {recentTracks.map((t, i) => (
                <TrackRow key={t.id} track={t} index={i} queueIds={recentTracks.map((x) => x.id)} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Imported Audio */}
      {(tab === 'all' || tab === 'imports') && filteredImports.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-[var(--ms-text)]">Imported Local Tracks</h2>
          <div className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-2">
            {filteredImports.map((t, i) => (
              <TrackRow key={t.id} track={t} index={i} queueIds={filteredImports.map((x) => x.id)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function LibraryPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-[var(--ms-text-secondary)]">Loading library…</div>}>
      <LibraryInner />
    </Suspense>
  );
}
