'use client';

import {
  ChevronLeft,
  ChevronRight,
  Disc3,
  ListMusic,
  Moon,
  Music,
  Settings,
  Sun,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import {
  GlassSearch,
  type GlassSearchItem,
  type GlassSearchLayer,
} from '@/components/liquid-glass/glass-search';
import { usePlayerStore } from '@/store/player-store';

export function TopBar() {
  const router = useRouter();
  const getAllTracks = usePlayerStore((s) => s.getAllTracks);
  const albums = usePlayerStore((s) => s.albums);
  const artists = usePlayerStore((s) => s.artists);
  const playlists = usePlayerStore((s) => s.playlists);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const addSearchHistory = usePlayerStore((s) => s.addSearchHistory);
  const preferences = usePlayerStore((s) => s.preferences);
  const setTheme = usePlayerStore((s) => s.setTheme);

  const tracks = getAllTracks();

  const searchLayers: GlassSearchLayer[] = useMemo(
    () => [
      {
        value: 'tracks',
        label: 'Tracks',
        icon: <Music className="size-4" />,
        items: tracks.map((t) => ({
          value: t.id,
          label: t.title,
          description: `${t.artistName} · ${t.albumTitle}`,
          keywords: [t.genre, t.artistName, t.albumTitle],
        })),
      },
      {
        value: 'artists',
        label: 'Artists',
        icon: <User className="size-4" />,
        items: artists.map((a) => ({
          value: a.id,
          label: a.name,
          description: a.genres.join(' · '),
          keywords: a.genres,
        })),
      },
      {
        value: 'albums',
        label: 'Albums',
        icon: <Disc3 className="size-4" />,
        items: albums.map((al) => ({
          value: al.id,
          label: al.title,
          description: `${al.artistName} · ${al.releaseYear}`,
          keywords: [al.genre, al.artistName],
        })),
      },
      {
        value: 'playlists',
        label: 'Playlists',
        icon: <ListMusic className="size-4" />,
        items: playlists.map((p) => ({
          value: p.id,
          label: p.title,
          description: `${p.trackIds.length} tracks · ${p.creatorName}`,
        })),
      },
    ],
    [tracks, artists, albums, playlists],
  );

  const handleSearchAction = async (item: GlassSearchItem, layer: GlassSearchLayer) => {
    addSearchHistory(item.label);
    if (layer.value === 'tracks') {
      await playTrack(item.value);
    } else if (layer.value === 'artists') {
      router.push(`/artist/${item.value}`);
    } else if (layer.value === 'albums') {
      router.push(`/album/${item.value}`);
    } else if (layer.value === 'playlists') {
      router.push(`/playlist/${item.value}`);
    }
  };

  const toggleDarkLight = () => {
    setTheme(preferences.theme === 'light' ? 'dark' : 'light');
  };

  return (
    <header className="sticky top-0 z-30 px-4 sm:px-6 pt-3 pb-2 pointer-events-none">
      <div className="pointer-events-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="md:hidden flex items-center gap-2 mr-1">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[var(--ms-accent)] text-[#09090B] font-bold text-sm">
                M
              </span>
            </Link>
          </div>
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="pressable liquid-chrome inline-flex size-9 items-center justify-center rounded-full text-[var(--ms-text)]"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => router.forward()}
            aria-label="Go forward"
            className="pressable liquid-chrome hidden sm:inline-flex size-9 items-center justify-center rounded-full text-[var(--ms-text)]"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        {/* Liquid Glass Omnisearch */}
        <div className="hidden sm:block flex-1 max-w-md">
          <GlassSearch
            label="Quick search music"
            placeholder="Search tracks, artists, albums..."
            layers={searchLayers}
            tempo="quick"
            className="w-full"
            onAction={handleSearchAction}
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDarkLight}
            aria-label={`Switch to ${preferences.theme === 'light' ? 'dark' : 'light'} theme`}
            className="pressable liquid-chrome inline-flex size-9 items-center justify-center rounded-full text-[var(--ms-text)]"
          >
            {preferences.theme === 'light' ? (
              <Moon className="size-4" />
            ) : (
              <Sun className="size-4" />
            )}
          </button>

          <GlassButton asChild size="sm" tempo="quick">
            <Link href="/settings" aria-label="Settings">
              <Settings className="size-3.5" />
              <span className="hidden xl:inline">Settings</span>
            </Link>
          </GlassButton>
        </div>
      </div>
    </header>
  );
}
