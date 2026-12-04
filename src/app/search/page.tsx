'use client';

import { Clock, Search as SearchIcon, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { MediaCard } from '@/components/cards/media-card';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { TrackRow } from '@/components/tracks/track-row';
import { GENRES } from '@/lib/providers/catalog';
import { usePlayerStore } from '@/store/player-store';

type SearchCategory = 'all' | 'tracks' | 'artists' | 'albums' | 'playlists';

function SearchInner() {
  const searchParams = useSearchParams();
  const initialGenre = searchParams.get('genre') ?? '';
  return <SearchContent key={initialGenre} initialGenre={initialGenre} />;
}

function SearchContent({ initialGenre }: { initialGenre: string }) {
  const [input, setInput] = useState(initialGenre);
  const [debounced, setDebounced] = useState(initialGenre);
  const [category, setCategory] = useState<SearchCategory>('all');

  const getAllTracks = usePlayerStore((s) => s.getAllTracks);
  const albums = usePlayerStore((s) => s.albums);
  const artists = usePlayerStore((s) => s.artists);
  const playlists = usePlayerStore((s) => s.playlists);
  const recentSearches = usePlayerStore((s) => s.recentSearches);
  const addSearchHistory = usePlayerStore((s) => s.addSearchHistory);
  const removeSearchHistoryItem = usePlayerStore((s) => s.removeSearchHistoryItem);
  const clearSearchHistory = usePlayerStore((s) => s.clearSearchHistory);
  const playTrack = usePlayerStore((s) => s.playTrack);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(input), 140);
    return () => window.clearTimeout(id);
  }, [input]);

  const tracks = getAllTracks();
  const q = debounced.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) {
      return { tracks: [], artists: [], albums: [], playlists: [] };
    }
    return {
      tracks: tracks.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.artistName.toLowerCase().includes(q) ||
          t.albumTitle.toLowerCase().includes(q) ||
          t.genre.toLowerCase().includes(q),
      ),
      artists: artists.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.genres.some((g) => g.toLowerCase().includes(q)),
      ),
      albums: albums.filter(
        (al) =>
          al.title.toLowerCase().includes(q) ||
          al.artistName.toLowerCase().includes(q) ||
          al.genre.toLowerCase().includes(q),
      ),
      playlists: playlists.filter(
        (pl) =>
          pl.title.toLowerCase().includes(q) ||
          pl.description.toLowerCase().includes(q),
      ),
    };
  }, [q, tracks, artists, albums, playlists]);

  const totalMatches =
    results.tracks.length +
    results.artists.length +
    results.albums.length +
    results.playlists.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) addSearchHistory(input.trim());
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--ms-text)]">
          Search
        </h1>

        <form onSubmit={handleSubmit} className="relative max-w-2xl">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 size-4 text-[var(--ms-text-secondary)]" />
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Songs, artists, albums, genres, or playlists"
            aria-label="Search music library"
            className="w-full h-12 rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-elevated)] pl-11 pr-11 text-sm text-[var(--ms-text)] placeholder:text-[var(--ms-text-muted)] focus:border-[var(--ms-accent)]"
          />
          {input && (
            <button
              type="button"
              onClick={() => {
                setInput('');
                setDebounced('');
              }}
              aria-label="Clear search"
              className="pressable absolute top-1/2 right-3 -translate-y-1/2 inline-flex size-7 items-center justify-center rounded-full text-[var(--ms-text-secondary)] hover:bg-black/10 dark:hover:bg-white/10"
            >
              <X className="size-4" />
            </button>
          )}
        </form>

        {q && (
          <GlassTabs
            aria-label="Search result category"
            size="sm"
            value={category}
            onValueChange={setCategory}
            options={[
              { value: 'all', label: `All (${totalMatches})` },
              { value: 'tracks', label: `Tracks (${results.tracks.length})` },
              { value: 'artists', label: `Artists (${results.artists.length})` },
              { value: 'albums', label: `Albums (${results.albums.length})` },
              { value: 'playlists', label: `Playlists (${results.playlists.length})` },
            ]}
          />
        )}
      </div>

      {!q ? (
        <div className="space-y-8">
          {recentSearches.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--ms-text-secondary)]">
                  Recent searches
                </h2>
                <button
                  type="button"
                  onClick={clearSearchHistory}
                  className="text-xs font-medium text-[var(--ms-text-secondary)] hover:text-[var(--ms-text)]"
                >
                  Clear history
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <div
                    key={term}
                    className="inline-flex items-center rounded-full border border-[var(--ms-border)] bg-[var(--ms-elevated)] pl-3 pr-1.5 py-1 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setInput(term);
                        setDebounced(term);
                      }}
                      className="flex items-center gap-1.5 text-[var(--ms-text)] hover:underline"
                    >
                      <Clock className="size-3 text-[var(--ms-text-muted)]" />
                      {term}
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${term} from recent searches`}
                      onClick={() => removeSearchHistoryItem(term)}
                      className="ml-1.5 inline-flex size-5 items-center justify-center rounded-full text-[var(--ms-text-muted)] hover:text-[var(--ms-text)]"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[var(--ms-text)]">Browse by genre</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {GENRES.map((genre) => (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => {
                    setInput(genre.name);
                    setDebounced(genre.name);
                    addSearchHistory(genre.name);
                  }}
                  className="pressable hover-lift rounded-2xl p-4 text-left text-white h-28 flex flex-col justify-between"
                  style={{ backgroundColor: genre.color }}
                >
                  <span className="text-base font-semibold">{genre.name}</span>
                  <span className="text-[11px] text-white/85">{genre.description}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : totalMatches === 0 ? (
        <div className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-elevated)]/40 p-10 text-center">
          <p className="text-sm font-medium text-[var(--ms-text)]">
            No results for &ldquo;{debounced}&rdquo;
          </p>
          <p className="mt-1 text-xs text-[var(--ms-text-secondary)]">
            Try searching by artist name, genre, or import your own audio files in Library.
          </p>
        </div>
      ) : (
        <div className="space-y-7">
          {(category === 'all' || category === 'tracks') && results.tracks.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-base font-semibold text-[var(--ms-text)]">Tracks</h2>
              <div className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-2">
                {results.tracks.map((track, idx) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    index={idx}
                    queueIds={results.tracks.map((t) => t.id)}
                  />
                ))}
              </div>
            </section>
          )}

          {(category === 'all' || category === 'artists') && results.artists.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-base font-semibold text-[var(--ms-text)]">Artists</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {results.artists.map((artist) => (
                  <MediaCard
                    key={artist.id}
                    href={`/artist/${artist.id}`}
                    imageUrl={artist.imageUrl}
                    title={artist.name}
                    subtitle={artist.genres.join(' · ')}
                    roundImage
                  />
                ))}
              </div>
            </section>
          )}

          {(category === 'all' || category === 'albums') && results.albums.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-base font-semibold text-[var(--ms-text)]">Albums</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {results.albums.map((al) => (
                  <MediaCard
                    key={al.id}
                    href={`/album/${al.id}`}
                    imageUrl={al.coverUrl}
                    title={al.title}
                    subtitle={`${al.artistName} · ${al.releaseYear}`}
                    onPlay={(e) => {
                      e.preventDefault();
                      if (al.trackIds[0]) void playTrack(al.trackIds[0], al.trackIds);
                    }}
                  />
                ))}
              </div>
            </section>
          )}

          {(category === 'all' || category === 'playlists') && results.playlists.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-base font-semibold text-[var(--ms-text)]">Playlists</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {results.playlists.map((pl) => (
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
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-[var(--ms-text-secondary)]">Loading search…</div>}>
      <SearchInner />
    </Suspense>
  );
}
