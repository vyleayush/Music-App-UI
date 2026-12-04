'use client';

import {
  ChevronDown,
  Heart,
  ListMusic,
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
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { audioEngine } from '@/lib/audio/engine';
import { findActiveLrcIndex } from '@/lib/audio/lrc';
import { formatDuration } from '@/lib/format';
import { usePlayerStore } from '@/store/player-store';

export function FullscreenPlayer() {
  const prefersReduced = useReducedMotion();
  const fullscreenOpen = usePlayerStore((s) => s.fullscreenOpen);
  const setFullscreenOpen = usePlayerStore((s) => s.setFullscreenOpen);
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
  const queueTrackIds = usePlayerStore((s) => s.queueTrackIds);
  const activeAccentRgb = usePlayerStore((s) => s.activeAccentRgb);

  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const nextTrack = usePlayerStore((s) => s.nextTrack);
  const prevTrack = usePlayerStore((s) => s.prevTrack);
  const seek = usePlayerStore((s) => s.seek);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const toggleMute = usePlayerStore((s) => s.toggleMute);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);
  const toggleLikeTrack = usePlayerStore((s) => s.toggleLikeTrack);
  const playTrack = usePlayerStore((s) => s.playTrack);

  const [panelTab, setPanelTab] = useState<'lyrics' | 'queue'>('lyrics');
  const [spectrum, setSpectrum] = useState<number[]>(() => Array.from({ length: 24 }, () => 0.08));
  const activeLineRef = useRef<HTMLButtonElement | null>(null);

  const track = getTrackById(currentTrackId);
  const lrcLines = track?.lrcLines ?? [];
  const activeLineIndex = findActiveLrcIndex(lrcLines, currentTime);

  // Live audio frequency visualizer while fullscreen & playing & tab visible
  useEffect(() => {
    if (!fullscreenOpen || !isPlaying || prefersReduced) return;
    let raf = 0;
    const tick = () => {
      if (document.visibilityState === 'visible') {
        const bars = audioEngine.getSpectrumBars(24);
        setSpectrum(bars.map((v) => Math.max(0.08, v)));
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [fullscreenOpen, isPlaying, prefersReduced]);

  // Auto-scroll active lyric line smoothly
  useEffect(() => {
    if (fullscreenOpen && panelTab === 'lyrics' && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'center',
      });
    }
  }, [activeLineIndex, fullscreenOpen, panelTab, prefersReduced]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 350) {
      setFullscreenOpen(false);
    }
  };

  if (!track) return null;

  const isLiked = likedTrackIds.includes(track.id);
  const effectiveDuration = duration > 0 ? duration : track.duration || 1;
  const progressPct = Math.min(100, Math.max(0, (currentTime / effectiveDuration) * 100));
  const [r, g, b] = activeAccentRgb;

  const currentIdx = queueTrackIds.indexOf(track.id);
  const upcoming = queueTrackIds
    .slice(Math.max(0, currentIdx + 1))
    .map((id) => getTrackById(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <AnimatePresence>
      {fullscreenOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Now playing ${track.title}`}
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, transform: 'translateY(28px)' }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1, transform: 'translateY(0px)' }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, transform: 'translateY(32px)' }}
          transition={{ duration: 0.42, ease: [0.23, 1, 0.32, 1] }}
          drag={prefersReduced ? false : 'y'}
          dragConstraints={{ top: 0, bottom: 260 }}
          dragElastic={{ top: 0, bottom: 0.28 }}
          onDragEnd={handleDragEnd}
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#09090B] text-[#F5F5F7]"
        >
          {/* Ambient dynamic artwork-derived background */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 transition-colors duration-700"
            style={{
              background: `radial-gradient(circle at 22% 28%, rgba(${r}, ${g}, ${b}, 0.38) 0%, transparent 56%), radial-gradient(circle at 82% 72%, rgba(${r}, ${g}, ${b}, 0.24) 0%, transparent 52%), #09090B`,
            }}
          />

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between px-5 sm:px-10 pt-5 pb-2">
            <button
              type="button"
              onClick={() => setFullscreenOpen(false)}
              aria-label="Minimize fullscreen player"
              className="pressable inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-xl hover:bg-white/15"
            >
              <ChevronDown className="size-4" />
              <span>Minimize</span>
            </button>

            <GlassTabs
              aria-label="Fullscreen view panel"
              size="sm"
              value={panelTab}
              onValueChange={setPanelTab}
              highlightClassName="bg-white/25"
              className="bg-white/10 [&_button]:text-white/75 [&_button[aria-checked=true]]:text-white"
              options={[
                { value: 'lyrics', label: 'Lyrics', icon: <Mic2 className="size-3.5" /> },
                { value: 'queue', label: `Queue (${upcoming.length})`, icon: <ListMusic className="size-3.5" /> },
              ]}
            />
          </div>

          {/* Mobile drag handle indicator */}
          <div className="md:hidden mx-auto mt-1 h-1 w-10 rounded-full bg-white/25" aria-hidden />

          {/* Main Grid */}
          <div className="relative z-10 flex-1 min-h-0 mx-auto w-full max-w-6xl px-5 sm:px-10 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-y-auto ms-scroll">
            {/* Left: Large Artwork + Controls */}
            <div className="lg:col-span-5 flex flex-col items-center lg:items-start">
              <div
                className={`relative aspect-square w-full max-w-[340px] sm:max-w-[380px] overflow-hidden rounded-3xl shadow-2xl border border-white/15 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                  isPlaying && !prefersReduced ? 'scale-100' : 'scale-[0.95]'
                }`}
              >
                <img
                  src={track.coverUrl}
                  alt={track.title}
                  className="size-full object-cover"
                />
              </div>

              {/* Subtle Real-Time Spectrum */}
              <div
                aria-hidden
                className="mt-4 flex h-6 w-full max-w-[380px] items-end justify-between gap-1 px-1"
              >
                {spectrum.map((lvl, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-full bg-white/40 transition-transform duration-75 origin-bottom"
                    style={{
                      height: '100%',
                      transform: `scaleY(${isPlaying ? lvl : 0.12})`,
                      backgroundColor: `rgba(${r}, ${g}, ${b}, ${isPlaying ? 0.8 : 0.35})`,
                    }}
                  />
                ))}
              </div>

              {/* Metadata + Like */}
              <div className="mt-4 flex w-full max-w-[380px] items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-2xl font-semibold tracking-[-0.02em] text-white">
                    {track.title}
                  </h2>
                  <p className="truncate text-base text-white/70 mt-0.5">
                    {track.artistName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleLikeTrack(track.id)}
                  aria-label={isLiked ? 'Unlike' : 'Like'}
                  className={`pressable mt-1 inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 ${
                    isLiked ? 'text-[#1ED760]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  <Heart className={`size-5 ${isLiked ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Progress */}
              <div className="mt-5 w-full max-w-[380px]">
                <div className="relative flex items-center h-4">
                  <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    aria-label="Fullscreen playback position"
                    min={0}
                    max={effectiveDuration}
                    step={0.25}
                    value={Math.min(currentTime, effectiveDuration)}
                    onChange={(e) => seek(Number(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
                <div className="mt-1 flex justify-between text-xs tabular-nums text-white/60">
                  <span>{formatDuration(currentTime)}</span>
                  <span>{formatDuration(effectiveDuration)}</span>
                </div>
              </div>

              {/* Transport */}
              <div className="mt-4 flex w-full max-w-[380px] items-center justify-between">
                <button
                  type="button"
                  onClick={toggleShuffle}
                  aria-label="Toggle shuffle"
                  className={`pressable inline-flex size-10 items-center justify-center rounded-full ${
                    shuffle ? 'text-[#1ED760]' : 'text-white/65 hover:text-white'
                  }`}
                >
                  <Shuffle className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => void prevTrack()}
                  aria-label="Previous track"
                  className="pressable inline-flex size-11 items-center justify-center rounded-full text-white hover:bg-white/10"
                >
                  <SkipBack className="size-6 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={() => void togglePlay()}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="pressable flex size-16 items-center justify-center rounded-full bg-white text-[#09090B] shadow-xl"
                >
                  {isPlaying ? (
                    <Pause className="size-7 fill-current" />
                  ) : (
                    <Play className="size-7 fill-current translate-x-[1px]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void nextTrack()}
                  aria-label="Next track"
                  className="pressable inline-flex size-11 items-center justify-center rounded-full text-white hover:bg-white/10"
                >
                  <SkipForward className="size-6 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={cycleRepeat}
                  aria-label={`Repeat ${repeat}`}
                  className={`pressable inline-flex size-10 items-center justify-center rounded-full ${
                    repeat !== 'off' ? 'text-[#1ED760]' : 'text-white/65 hover:text-white'
                  }`}
                >
                  {repeat === 'one' ? <Repeat1 className="size-5" /> : <Repeat className="size-5" />}
                </button>
              </div>

              {/* Volume */}
              <div className="mt-5 flex w-full max-w-[380px] items-center gap-3">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Unmute' : 'Mute'}
                  className="pressable text-white/70 hover:text-white"
                >
                  {muted || volume === 0 ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
                </button>
                <div className="relative flex-1 flex items-center h-4">
                  <div className="w-full h-1 rounded-full bg-white/20 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white/85"
                      style={{ width: `${(muted ? 0 : volume) * 100}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    aria-label="Fullscreen volume"
                    min={0}
                    max={1}
                    step={0.01}
                    value={muted ? 0 : volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Right: Synchronized Lyrics or Queue */}
            <div className="lg:col-span-7 h-[360px] lg:h-[520px] rounded-3xl border border-white/12 bg-white/[0.06] backdrop-blur-2xl p-6 sm:p-8 overflow-y-auto ms-scroll">
              {panelTab === 'lyrics' ? (
                lrcLines.length > 0 ? (
                  <div className="space-y-5 py-8">
                    {lrcLines.map((line, idx) => {
                      const isActive = idx === activeLineIndex;
                      const isPast = idx < activeLineIndex;
                      return (
                        <button
                          key={`${line.time}-${idx}`}
                          ref={isActive ? activeLineRef : null}
                          type="button"
                          onClick={() => seek(line.time)}
                          className={`block w-full text-left text-xl sm:text-2xl font-semibold tracking-[-0.02em] leading-snug transition-all duration-300 ${
                            isActive
                              ? 'text-white scale-100 opacity-100'
                              : isPast
                                ? 'text-white/45 hover:text-white/75'
                                : 'text-white/35 hover:text-white/75'
                          }`}
                        >
                          {line.text}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center px-6">
                    <Mic2 className="size-8 text-white/40 mb-3" />
                    <p className="text-base font-medium text-white/85">
                      No synchronized lyrics for this track
                    </p>
                    <p className="mt-1.5 max-w-sm text-sm text-white/55">
                      MusicStream never fabricates lyrics or timestamps. Attach an LRC file on the Lyrics page for synced playback.
                    </p>
                    <Link
                      href="/lyrics"
                      onClick={() => setFullscreenOpen(false)}
                      className="pressable mt-5 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25"
                    >
                      Manage lyrics
                    </Link>
                  </div>
                )
              ) : (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-white/75 mb-3">Up Next</h3>
                  {upcoming.length === 0 ? (
                    <p className="text-sm text-white/50 py-8 text-center">No tracks remaining in queue.</p>
                  ) : (
                    upcoming.map((item, idx) => (
                      <button
                        key={`${item.id}-${idx}`}
                        type="button"
                        onClick={() => void playTrack(item.id)}
                        className="pressable flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-white/10"
                      >
                        <img
                          src={item.coverUrl}
                          alt=""
                          className="size-11 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium text-white">
                            {item.title}
                          </div>
                          <div className="truncate text-xs text-white/60">
                            {item.artistName}
                          </div>
                        </div>
                        <span className="text-xs tabular-nums text-white/50">
                          {formatDuration(item.duration)}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
