'use client';

import {
  Clock,
  Disc3,
  Heart,
  Home,
  Library,
  Mic2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  Upload,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo, useRef, useState } from 'react';
import { buildImportedTrackRecord } from '@/lib/audio/import-file';
import { usePlayerStore } from '@/store/player-store';

type LibraryFilter = 'all' | 'playlists' | 'artists' | 'albums';

export function LeftSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const playlists = usePlayerStore((s) => s.playlists);
  const artists = usePlayerStore((s) => s.artists);
  const albums = usePlayerStore((s) => s.albums);
  const followedArtistIds = usePlayerStore((s) => s.followedArtistIds);
  const savedAlbumIds = usePlayerStore((s) => s.savedAlbumIds);
  const likedTrackIds = usePlayerStore((s) => s.likedTrackIds);
  const preferences = usePlayerStore((s) => s.preferences);
  const updatePreferences = usePlayerStore((s) => s.updatePreferences);
  const createPlaylist = usePlayerStore((s) => s.createPlaylist);
  const importTrack = usePlayerStore((s) => s.importTrack);

  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [libraryQuery, setLibraryQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'alpha'>('recent');
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const collapsed = preferences.sidebarCollapsed;
  const width = collapsed ? 76 : preferences.sidebarWidth;

  const followedArtists = useMemo(
    () => artists.filter((a) => followedArtistIds.includes(a.id)),
    [artists, followedArtistIds],
  );
  const savedAlbums = useMemo(
    () => albums.filter((a) => savedAlbumIds.includes(a.id)),
    [albums, savedAlbumIds],
  );

  const filteredItems = useMemo(() => {
    const q = libraryQuery.trim().toLowerCase();
    const entries: Array<{
      id: string;
      kind: 'playlist' | 'artist' | 'album';
      title: string;
      subtitle: string;
      href: string;
      imageUrl: string;
      round?: boolean;
    }> = [];

    if (filter === 'all' || filter === 'playlists') {
      for (const p of playlists) {
        entries.push({
          id: p.id,
          kind: 'playlist',
          title: p.title,
          subtitle: `Playlist · ${p.trackIds.length} tracks`,
          href: `/playlist/${p.id}`,
          imageUrl: p.coverUrl,
        });
      }
    }
    if (filter === 'all' || filter === 'artists') {
      for (const a of followedArtists) {
        entries.push({
          id: a.id,
          kind: 'artist',
          title: a.name,
          subtitle: 'Artist',
          href: `/artist/${a.id}`,
          imageUrl: a.imageUrl,
          round: true,
        });
      }
    }
    if (filter === 'all' || filter === 'albums') {
      for (const al of savedAlbums) {
        entries.push({
          id: al.id,
          kind: 'album',
          title: al.title,
          subtitle: `Album · ${al.artistName}`,
          href: `/album/${al.id}`,
          imageUrl: al.coverUrl,
        });
      }
    }

    const queried = q
      ? entries.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q),
        )
      : entries;

    if (sortBy === 'alpha') {
      return [...queried].sort((a, b) => a.title.localeCompare(b.title));
    }
    return queried;
  }, [playlists, followedArtists, savedAlbums, filter, libraryQuery, sortBy]);

  const startResize = (e: React.PointerEvent<HTMLDivElement>) => {
    if (collapsed) return;
    e.preventDefault();
    const startX = e.clientX;
    const startW = width;

    const onMove = (ev: PointerEvent) => {
      const next = Math.max(220, Math.min(340, startW + (ev.clientX - startX)));
      updatePreferences({ sidebarWidth: next });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const pl = createPlaylist(newTitle);
    setNewTitle('');
    setCreating(false);
    router.push(`/playlist/${pl.id}`);
  };

  const handleImportFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const audioFiles: File[] = [];
    const lrcFiles: File[] = [];
    for (const file of Array.from(files)) {
      if (file.name.toLowerCase().endsWith('.lrc')) {
        lrcFiles.push(file);
      } else if (file.type.startsWith('audio/') || /\.(mp3|wav|ogg|flac|m4a|aac)$/i.test(file.name)) {
        audioFiles.push(file);
      }
    }
    for (const audio of audioFiles) {
      const base = audio.name.replace(/\.[^.]+$/, '').toLowerCase();
      const matchingLrc = lrcFiles.find(
        (l) => l.name.replace(/\.[^.]+$/, '').toLowerCase() === base,
      );
      const record = await buildImportedTrackRecord(audio, matchingLrc);
      await importTrack(record);
    }
    router.push('/library');
  };

  const navLinks = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/search', label: 'Search', icon: Search },
    { href: '/library', label: 'Your Library', icon: Library },
    { href: '/lyrics', label: 'Lyrics', icon: Mic2 },
    { href: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      aria-label="Primary Sidebar"
      style={{ width }}
      className="relative hidden md:flex shrink-0 flex-col h-full select-none pr-2 transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
    >
      {/* Top Brand + Primary Nav */}
      <div className="rounded-2xl bg-[var(--ms-surface)] border border-[var(--ms-border)] p-3">
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} mb-3 px-1`}>
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[var(--ms-accent)] text-[#09090B] font-bold text-sm tracking-tight">
                M
              </span>
              <span className="text-[15px] font-semibold tracking-[-0.02em] text-[var(--ms-text)]">
                MusicStream
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => updatePreferences({ sidebarCollapsed: !collapsed })}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="pressable inline-flex size-8 items-center justify-center rounded-lg text-[var(--ms-text-secondary)] hover:bg-black/5 hover:text-[var(--ms-text)] dark:hover:bg-white/10"
          >
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          </button>
        </div>

        <nav className="flex flex-col gap-0.5" aria-label="Main navigation">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                className={`pressable flex items-center gap-3 rounded-xl px-3 py-2 text-[14px] font-medium transition-colors ${
                  collapsed ? 'justify-center px-0' : ''
                } ${
                  active
                    ? 'bg-black/[0.07] text-[var(--ms-text)] dark:bg-white/[0.1]'
                    : 'text-[var(--ms-text-secondary)] hover:bg-black/[0.04] hover:text-[var(--ms-text)] dark:hover:bg-white/[0.05]'
                }`}
              >
                <Icon className={`size-[18px] shrink-0 ${active ? 'text-[var(--ms-accent-text)]' : ''}`} />
                {!collapsed && <span className="truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Library Collections */}
      <div className="mt-2 flex-1 min-h-0 flex flex-col rounded-2xl bg-[var(--ms-surface)] border border-[var(--ms-border)] p-3">
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} mb-2`}>
          {!collapsed && (
            <span className="px-1 text-xs font-semibold text-[var(--ms-text-secondary)]">
              Collections
            </span>
          )}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Import local audio"
              title="Import local audio"
              className="pressable inline-flex size-7 items-center justify-center rounded-lg text-[var(--ms-text-secondary)] hover:bg-black/5 hover:text-[var(--ms-text)] dark:hover:bg-white/10"
            >
              <Upload className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (collapsed) updatePreferences({ sidebarCollapsed: false });
                setCreating((v) => !v);
              }}
              aria-label="Create playlist"
              title="Create playlist"
              className="pressable inline-flex size-7 items-center justify-center rounded-lg text-[var(--ms-text-secondary)] hover:bg-black/5 hover:text-[var(--ms-text)] dark:hover:bg-white/10"
            >
              <Plus className="size-4" />
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,.lrc"
            multiple
            className="hidden"
            onChange={(e) => void handleImportFiles(e.target.files)}
          />
        </div>

        {!collapsed && creating && (
          <form onSubmit={handleCreatePlaylist} className="mb-2 flex gap-1.5">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Playlist name..."
              autoFocus
              className="min-w-0 flex-1 rounded-lg border border-[var(--ms-border)] bg-[var(--ms-elevated)] px-2.5 py-1.5 text-xs text-[var(--ms-text)] placeholder:text-[var(--ms-text-muted)]"
            />
            <button
              type="submit"
              className="pressable rounded-lg bg-[var(--ms-accent)] px-2.5 py-1 text-xs font-semibold text-[#09090B]"
            >
              Add
            </button>
          </form>
        )}

        {!collapsed && (
          <>
            <div className="flex flex-wrap gap-1 mb-2">
              {(['all', 'playlists', 'artists', 'albums'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`pressable rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${
                    filter === tab
                      ? 'bg-[var(--ms-text)] text-[var(--ms-bg)]'
                      : 'bg-[var(--ms-elevated)] text-[var(--ms-text-secondary)] hover:text-[var(--ms-text)]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="mb-2 flex items-center gap-1.5">
              <input
                type="search"
                value={libraryQuery}
                onChange={(e) => setLibraryQuery(e.target.value)}
                placeholder="Filter library"
                aria-label="Filter library items"
                className="min-w-0 flex-1 rounded-lg bg-[var(--ms-elevated)] px-2.5 py-1 text-xs text-[var(--ms-text)] placeholder:text-[var(--ms-text-muted)] border border-transparent focus:border-[var(--ms-border)]"
              />
              <button
                type="button"
                onClick={() => setSortBy((s) => (s === 'recent' ? 'alpha' : 'recent'))}
                className="pressable rounded-lg px-2 py-1 text-[11px] font-medium text-[var(--ms-text-secondary)] hover:bg-[var(--ms-elevated)]"
                title="Toggle sort order"
              >
                {sortBy === 'recent' ? 'Recent' : 'A–Z'}
              </button>
            </div>
          </>
        )}

        <div className="flex-1 overflow-y-auto ms-scroll space-y-0.5 pb-24">
          {/* Quick access: Liked Songs & Recent */}
          <Link
            href="/library?tab=liked"
            title={collapsed ? 'Liked Songs' : undefined}
            className={`pressable flex items-center gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.06] ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-[var(--ms-accent-text)]">
              <Heart className="size-4 fill-current" />
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-medium text-[var(--ms-text)]">
                  Liked Songs
                </div>
                <div className="truncate text-[11px] text-[var(--ms-text-secondary)] tabular-nums">
                  {likedTrackIds.length} tracks
                </div>
              </div>
            )}
          </Link>

          <Link
            href="/library?tab=recent"
            title={collapsed ? 'Recently Played' : undefined}
            className={`pressable flex items-center gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.06] ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--ms-elevated)] text-[var(--ms-text-secondary)]">
              <Clock className="size-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-medium text-[var(--ms-text)]">
                  Recently Played
                </div>
                <div className="truncate text-[11px] text-[var(--ms-text-secondary)]">
                  Listening history
                </div>
              </div>
            )}
          </Link>

          {filteredItems.map((item) => (
            <Link
              key={`${item.kind}-${item.id}`}
              href={item.href}
              title={collapsed ? item.title : undefined}
              className={`pressable flex items-center gap-2.5 rounded-xl p-1.5 transition-colors ${
                pathname === item.href
                  ? 'bg-black/[0.06] dark:bg-white/[0.08]'
                  : 'hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
              } ${collapsed ? 'justify-center' : ''}`}
            >
              <img
                src={item.imageUrl}
                alt=""
                className={`size-10 shrink-0 object-cover ${
                  item.round ? 'rounded-full' : 'rounded-lg'
                }`}
              />
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium text-[var(--ms-text)]">
                    {item.title}
                  </div>
                  <div className="truncate text-[11px] text-[var(--ms-text-secondary)]">
                    {item.subtitle}
                  </div>
                </div>
              )}
            </Link>
          ))}

          {!collapsed && filteredItems.length === 0 && (
            <div className="px-2 py-6 text-center text-xs text-[var(--ms-text-muted)]">
              <Disc3 className="mx-auto mb-1.5 size-4 opacity-60" />
              No matching collections
            </div>
          )}
        </div>
      </div>

      {/* Resize drag handle */}
      {!collapsed && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sidebar"
          onPointerDown={startResize}
          className="absolute top-4 right-0 bottom-4 w-1.5 cursor-col-resize rounded-full opacity-0 hover:opacity-100 hover:bg-[var(--ms-accent)]/40 transition-opacity"
        />
      )}
    </aside>
  );
}
