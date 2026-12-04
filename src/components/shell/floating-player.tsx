'use client';

import {
  Heart,
  ListMusic,
  Maximize2,
  Mic2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import Link from 'next/link';
import { formatDuration } from '@/lib/format';
import { usePlayerStore } from '@/store/player-store';

export function FloatingPlayer() {
  const currentTrackId = usePlayerStore((s) => s.currentTrackId);
  const getTrackById = usePlayerStore((s) => s.getTrackById);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const duration = usePlayerStore((s) => s.duration);
  const volume = usePlayerStore((s) => s.volume);
  const muted = usePlayerStore((s) => s.muted);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const repeat = usePlayerStore((s) => s.repeat);
  const likedTrackIds = usePlayerStore((s) => s.likedTrackIds);
  const preferences = usePlayerStore((s) => s.preferences);
  const audioError = usePlayerStore((s) => s.audioError);

  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const nextTrack = usePlayerStore((s) => s.nextTrack);
  const prevTrack = usePlayerStore((s) => s.prevTrack);
  const seek = usePlayerStore((s) => s.seek);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const toggleMute = usePlayerStore((s) => s.toggleMute);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);
  const toggleLikeTrack = usePlayerStore((s) => s.toggleLikeTrack);
  const updatePreferences = usePlayerStore((s) => s.updatePreferences);
  const setFullscreenOpen = usePlayerStore((s) => s.setFullscreenOpen);
  const clearAudioError = usePlayerStore((s) => s.clearAudioError);

  const track = getTrackById(currentTrackId);
  if (!track) return null;

  const isLiked = likedTrackIds.includes(track.id);
  const effectiveDuration = duration > 0 ? duration : track.duration || 1;
  const progressPct = Math.min(100, Math.max(0, (currentTime / effectiveDuration) * 100));

  return (
    <>
      {audioError && (
        <div
          role="alert"
          className="fixed bottom-28 left-1/2 z-50 -translate-x-1/2 liquid-chrome-elevated rounded-full px-4 py-2 text-xs font-medium text-[var(--ms-text)] flex items-center gap-3"
        >
          <span>{audioError}</span>
          <button
            type="button"
            onClick={clearAudioError}
            className="text-[var(--ms-accent-text)] font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Desktop Floating Liquid Glass Bar */}
      <div className="hidden md:block fixed bottom-3 left-3 right-3 z-40 pointer-events-none">
        <div
          role="region"
          aria-label="Audio Player Controls"
          className="pointer-events-auto mx-auto max-w-[1680px] liquid-chrome rounded-[22px] px-4 py-2.5 flex items-center justify-between gap-4"
        >
          {/* Left: Track identity */}
          <div className="flex items-center gap-3 min-w-0 w-[28%]">
            <button
              type="button"
              onClick={() => setFullscreenOpen(true)}
              aria-label="Expand now playing"
              className="pressable relative size-12 shrink-0 overflow-hidden rounded-xl bg-[var(--ms-elevated)] shadow-sm group"
            >
              <img src={track.coverUrl} alt={track.title} className="size-full object-cover" />
              <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity text-white">
                <Maximize2 className="size-4" />
              </span>
            </button>

            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setFullscreenOpen(true)}
                className="block w-full truncate text-left text-[14px] font-semibold tracking-[-0.01em] text-[var(--ms-text)] hover:underline"
              >
                {track.title}
              </button>
              <div className="truncate text-[12px] text-[var(--ms-text-secondary)]">
                {track.sourceKind === 'local-catalog' ? (
                  <Link href={`/artist/${track.artistId}`} className="hover:underline">
                    {track.artistName}
                  </Link>
                ) : (
                  track.artistName
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleLikeTrack(track.id)}
              aria-label={isLiked ? 'Unlike current track' : 'Like current track'}
              aria-pressed={isLiked}
              className={`pressable inline-flex size-8 shrink-0 items-center justify-center rounded-full ${
                isLiked
                  ? 'text-[var(--ms-accent-text)]'
                  : 'text-[var(--ms-text-secondary)] hover:text-[var(--ms-text)]'
              }`}
            >
              <Heart className={`size-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Center: Transport + Interactive Seek Bar */}
          <div className="flex flex-col items-center gap-1.5 flex-1 max-w-[560px]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleShuffle}
                aria-label="Toggle shuffle"
                aria-pressed={shuffle}
                className={`pressable inline-flex size-8 items-center justify-center rounded-full transition-colors ${
                  shuffle
                    ? 'text-[var(--ms-accent-text)]'
                    : 'text-[var(--ms-text-secondary)] hover:text-[var(--ms-text)]'
                }`}
              >
                <Shuffle className="size-4" />
              </button>

              <button
                type="button"
                onClick={() => void prevTrack()}
                aria-label="Previous track"
                className="pressable inline-flex size-8 items-center justify-center rounded-full text-[var(--ms-text)] hover:bg-black/5 dark:hover:bg-white/10"
              >
                <SkipBack className="size-[18px] fill-current" />
              </button>

              <button
                type="button"
                onClick={() => void togglePlay()}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="pressable flex size-10 items-center justify-center rounded-full bg-[var(--ms-text)] text-[var(--ms-bg)] shadow-sm hover:opacity-90"
              >
                {isPlaying ? (
                  <Pause className="size-4 fill-current" />
                ) : (
                  <Play className="size-4 fill-current translate-x-[1px]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => void nextTrack()}
                aria-label="Next track"
                className="pressable inline-flex size-8 items-center justify-center rounded-full text-[var(--ms-text)] hover:bg-black/5 dark:hover:bg-white/10"
              >
                <SkipForward className="size-[18px] fill-current" />
              </button>

              <button
                type="button"
                onClick={cycleRepeat}
                aria-label={`Repeat mode: ${repeat}`}
                className={`pressable inline-flex size-8 items-center justify-center rounded-full transition-colors ${
                  repeat !== 'off'
                    ? 'text-[var(--ms-accent-text)]'
                    : 'text-[var(--ms-text-secondary)] hover:text-[var(--ms-text)]'
                }`}
              >
                {repeat === 'one' ? <Repeat1 className="size-4" /> : <Repeat className="size-4" />}
              </button>
            </div>

            <div className="flex w-full items-center gap-2.5">
              <span className="w-9 text-right text-[11px] tabular-nums text-[var(--ms-text-secondary)]">
                {formatDuration(currentTime)}
              </span>
              <div className="relative flex-1 flex items-center h-4 group">
                <div className="w-full h-1 rounded-full bg-black/15 dark:bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--ms-accent)] transition-[width] duration-75"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <input
                  type="range"
                  aria-label="Playback position"
                  min={0}
                  max={effectiveDuration}
                  step={0.25}
                  value={Math.min(currentTime, effectiveDuration)}
                  onChange={(e) => seek(Number(e.target.value))}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
              <span className="w-9 text-[11px] tabular-nums text-[var(--ms-text-secondary)]">
                {formatDuration(effectiveDuration)}
              </span>
            </div>
          </div>

          {/* Right: Lyrics, Queue, Volume, Fullscreen */}
          <div className="flex items-center justify-end gap-1.5 w-[28%]">
            <Link
              href="/lyrics"
              aria-label="Open Lyrics"
              className="pressable inline-flex size-8 items-center justify-center rounded-full text-[var(--ms-text-secondary)] hover:bg-black/5 hover:text-[var(--ms-text)] dark:hover:bg-white/10"
            >
              <Mic2 className="size-4" />
            </Link>

            <button
              type="button"
              onClick={() => updatePreferences({ rightPanelOpen: !preferences.rightPanelOpen })}
              aria-label="Toggle queue and now playing panel"
              aria-pressed={preferences.rightPanelOpen}
              className={`pressable hidden lg:inline-flex size-8 items-center justify-center rounded-full transition-colors ${
                preferences.rightPanelOpen
                  ? 'text-[var(--ms-accent-text)] bg-black/5 dark:bg-white/10'
                  : 'text-[var(--ms-text-secondary)] hover:text-[var(--ms-text)]'
              }`}
            >
              <ListMusic className="size-4" />
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="pressable inline-flex size-8 items-center justify-center rounded-full text-[var(--ms-text-secondary)] hover:text-[var(--ms-text)]"
            >
              {muted || volume === 0 ? (
                <VolumeX className="size-4" />
              ) : (
                <Volume2 className="size-4" />
              )}
            </button>

            <div className="relative w-20 flex items-center h-4">
              <div className="w-full h-1 rounded-full bg-black/15 dark:bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--ms-text)]"
                  style={{ width: `${(muted ? 0 : volume) * 100}%` }}
                />
              </div>
              <input
                type="range"
                aria-label="Volume"
                min={0}
                max={1}
                step={0.01}
                value={muted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => setFullscreenOpen(true)}
              aria-label="Enter fullscreen now playing"
              className="pressable inline-flex size-8 items-center justify-center rounded-full text-[var(--ms-text-secondary)] hover:bg-black/5 hover:text-[var(--ms-text)] dark:hover:bg-white/10"
            >
              <Maximize2 className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Compact Floating Liquid Glass Mini-Player */}
      <div className="md:hidden fixed bottom-[76px] left-3 right-3 z-40">
        <div
          role="region"
          aria-label="Mobile mini player"
          className="liquid-chrome rounded-2xl px-3 py-2 flex items-center gap-3 overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setFullscreenOpen(true)}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
          >
            <img
              src={track.coverUrl}
              alt={track.title}
              className="size-10 rounded-lg object-cover shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-semibold text-[var(--ms-text)]">
                {track.title}
              </div>
              <div className="truncate text-[11px] text-[var(--ms-text-secondary)]">
                {track.artistName}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => toggleLikeTrack(track.id)}
            aria-label={isLiked ? 'Unlike' : 'Like'}
            className={`pressable inline-flex size-9 items-center justify-center rounded-full ${
              isLiked ? 'text-[var(--ms-accent-text)]' : 'text-[var(--ms-text-secondary)]'
            }`}
          >
            <Heart className={`size-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => void togglePlay()}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="pressable flex size-9 items-center justify-center rounded-full bg-[var(--ms-text)] text-[var(--ms-bg)]"
          >
            {isPlaying ? (
              <Pause className="size-4 fill-current" />
            ) : (
              <Play className="size-4 fill-current translate-x-[1px]" />
            )}
          </button>

          {/* Thin progress edge along bottom */}
          <div className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[var(--ms-accent)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
