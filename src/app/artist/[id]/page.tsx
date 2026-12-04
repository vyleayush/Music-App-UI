'use client';

import { Pause, Play, Shuffle } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { MediaCard } from '@/components/cards/media-card';
import { TrackRow } from '@/components/tracks/track-row';
import { usePlayerStore } from '@/store/player-store';

export default function ArtistPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const artists = usePlayerStore((s) => s.artists);
  const albums = usePlayerStore((s) => s.albums);
  const getAllTracks = usePlayerStore((s) => s.getAllTracks);
  const followedArtistIds = usePlayerStore((s) => s.followedArtistIds);
  const toggleFollowArtist = usePlayerStore((s) => s.toggleFollowArtist);
  const currentTrackId = usePlayerStore((s) => s.currentTrackId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);

  const artist = artists.find((a) => a.id === id);
  if (!artist) {
    return (
      <div className="py-16 text-center space-y-3">
        <h1 className="text-xl font-semibold">Artist not found</h1>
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
  const artistTracks = allTracks.filter((t) => t.artistId === artist.id);
  const artistAlbums = albums.filter((al) => al.artistId === artist.id);
  const relatedArtists = artists.filter((a) => a.id !== artist.id);
  const queueIds = artistTracks.map((t) => t.id);
  const isArtistPlaying = isPlaying && queueIds.includes(currentTrackId ?? '');
  const isFollowing = followedArtistIds.includes(artist.id);

  return (
    <div className="space-y-8">
      {/* Artist Header */}
      <div
        className="rounded-3xl p-5 sm:p-8 flex flex-col sm:flex-row items-start sm:items-end gap-6"
        style={{
          background: `linear-gradient(155deg, rgba(${artist.accentRgb.join(',')}, 0.30) 0%, var(--ms-elevated) 100%)`,
        }}
      >
        <img
          src={artist.imageUrl}
          alt={artist.name}
          className="size-36 sm:size-44 rounded-full object-cover shadow-xl shrink-0"
        />

        <div className="min-w-0 flex-1 space-y-2">
          <div className="text-xs font-medium text-[var(--ms-text-secondary)]">
            Artist · {artist.origin}
          </div>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[var(--ms-text)]">
            {artist.name}
          </h1>
          <div className="text-xs text-[var(--ms-text-secondary)]">
            {artist.genres.join(' · ')}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              disabled={queueIds.length === 0}
              onClick={() => {
                if (isArtistPlaying) void togglePlay();
                else if (queueIds[0]) void playTrack(queueIds[0], queueIds);
              }}
              className="pressable inline-flex items-center gap-2 rounded-full bg-[var(--ms-accent)] px-5 py-2.5 text-xs font-semibold text-[#09090B]"
            >
              {isArtistPlaying ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
              {isArtistPlaying ? 'Pause' : 'Play'}
            </button>

            <button
              type="button"
              onClick={() => {
                toggleShuffle();
                if (queueIds[0]) void playTrack(queueIds[0], queueIds);
              }}
              className="pressable inline-flex items-center gap-1.5 rounded-full border border-[var(--ms-border)] bg-[var(--ms-surface)]/80 px-4 py-2 text-xs font-medium text-[var(--ms-text)]"
            >
              <Shuffle className="size-3.5" />
              Shuffle
            </button>

            <button
              type="button"
              onClick={() => toggleFollowArtist(artist.id)}
              aria-pressed={isFollowing}
              className={`pressable rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                isFollowing
                  ? 'bg-[var(--ms-text)] text-[var(--ms-bg)]'
                  : 'border border-[var(--ms-border)] bg-[var(--ms-surface)]/80 text-[var(--ms-text)]'
              }`}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          </div>
        </div>
      </div>

      {/* Tracks */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--ms-text)]">Tracks</h2>
        <div className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-2">
          {artistTracks.map((track, idx) => (
            <TrackRow key={track.id} track={track} index={idx} queueIds={queueIds} />
          ))}
        </div>
      </section>

      {/* Releases */}
      {artistAlbums.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[var(--ms-text)]">Albums</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {artistAlbums.map((al) => (
              <MediaCard
                key={al.id}
                href={`/album/${al.id}`}
                imageUrl={al.coverUrl}
                title={al.title}
                subtitle={`${al.releaseYear} · ${al.genre}`}
                onPlay={(e) => {
                  e.preventDefault();
                  if (al.trackIds[0]) void playTrack(al.trackIds[0], al.trackIds);
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* Biography */}
      <section className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-5 space-y-2 max-w-3xl">
        <h2 className="text-base font-semibold text-[var(--ms-text)]">About {artist.name}</h2>
        <p className="text-sm leading-relaxed text-[var(--ms-text-secondary)]">{artist.bio}</p>
      </section>

      {/* Related Artists */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--ms-text)]">Related Artists</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {relatedArtists.map((rel) => (
            <MediaCard
              key={rel.id}
              href={`/artist/${rel.id}`}
              imageUrl={rel.imageUrl}
              title={rel.name}
              subtitle={rel.genres.slice(0, 2).join(' · ')}
              roundImage
            />
          ))}
        </div>
      </section>
    </div>
  );
}
