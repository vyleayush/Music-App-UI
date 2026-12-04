'use client';

import { Maximize2, Mic2, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { findActiveLrcIndex, parseLrc } from '@/lib/audio/lrc';
import { formatDuration } from '@/lib/format';
import { usePlayerStore } from '@/store/player-store';

export default function LyricsPage() {
  const currentTrackId = usePlayerStore((s) => s.currentTrackId);
  const getTrackById = usePlayerStore((s) => s.getTrackById);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const seek = usePlayerStore((s) => s.seek);
  const activeAccentRgb = usePlayerStore((s) => s.activeAccentRgb);
  const attachLyricsToTrack = usePlayerStore((s) => s.attachLyricsToTrack);
  const setFullscreenOpen = usePlayerStore((s) => s.setFullscreenOpen);

  const track = getTrackById(currentTrackId);
  const lrcLines = track?.lrcLines ?? [];
  const activeIndex = findActiveLrcIndex(lrcLines, currentTime);

  const activeRef = useRef<HTMLButtonElement | null>(null);
  const lrcFileRef = useRef<HTMLInputElement>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [lrcDraft, setLrcDraft] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeIndex]);

  if (!track) {
    return (
      <div className="py-16 text-center text-sm text-[var(--ms-text-secondary)]">
        Select a track to view lyrics.
      </div>
    );
  }

  const handleLrcUpload = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseLrc(text);
    if (parsed.length === 0) {
      setStatusMessage('No valid [mm:ss.xx] timestamps found in that LRC file.');
      return;
    }
    await attachLyricsToTrack(track.id, parsed);
    setStatusMessage(`Loaded ${parsed.length} synchronized lines from ${file.name}.`);
  };

  const handleSavePasted = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseLrc(lrcDraft);
    if (parsed.length === 0) {
      setStatusMessage('Include timestamps like [00:12.00] Line text to synchronize.');
      return;
    }
    await attachLyricsToTrack(track.id, parsed);
    setLrcDraft('');
    setPasteOpen(false);
    setStatusMessage(`Saved ${parsed.length} timed lines for ${track.title}.`);
  };

  const [r, g, b] = activeAccentRgb;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <img
            src={track.coverUrl}
            alt={track.title}
            className="size-14 rounded-xl object-cover shrink-0 shadow-sm"
          />
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-[-0.02em] text-[var(--ms-text)]">
              {track.title}
            </h1>
            <p className="truncate text-xs text-[var(--ms-text-secondary)]">
              {track.artistName} · {track.albumTitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => lrcFileRef.current?.click()}
            className="pressable inline-flex items-center gap-1.5 rounded-full border border-[var(--ms-border)] bg-[var(--ms-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--ms-text)]"
          >
            <Upload className="size-3.5" />
            Load .lrc
          </button>
          <button
            type="button"
            onClick={() => setPasteOpen((v) => !v)}
            className="pressable rounded-full border border-[var(--ms-border)] bg-[var(--ms-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--ms-text)]"
          >
            Paste LRC
          </button>
          <button
            type="button"
            onClick={() => setFullscreenOpen(true)}
            className="pressable inline-flex items-center gap-1.5 rounded-full bg-[var(--ms-accent)] px-4 py-2 text-xs font-semibold text-[#09090B]"
          >
            <Maximize2 className="size-3.5" />
            Fullscreen
          </button>
          <input
            ref={lrcFileRef}
            type="file"
            accept=".lrc,text/plain"
            className="hidden"
            onChange={(e) => void handleLrcUpload(e.target.files)}
          />
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-[var(--ms-border)] bg-[var(--ms-elevated)] px-4 py-2.5 text-xs text-[var(--ms-text)]">
          {statusMessage}
        </div>
      )}

      {pasteOpen && (
        <form
          onSubmit={handleSavePasted}
          className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-elevated)] p-4 space-y-3"
        >
          <label className="block text-xs font-medium text-[var(--ms-text-secondary)]">
            Paste LRC timed lyrics (e.g. [00:05.00] Opening chord)
          </label>
          <textarea
            value={lrcDraft}
            onChange={(e) => setLrcDraft(e.target.value)}
            rows={5}
            placeholder="[00:00.00] First line&#10;[00:08.50] Second line"
            className="w-full rounded-xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-3 font-mono text-xs text-[var(--ms-text)]"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="pressable rounded-full bg-[var(--ms-accent)] px-4 py-1.5 text-xs font-semibold text-[#09090B]"
            >
              Save timed lyrics
            </button>
            <button
              type="button"
              onClick={() => setPasteOpen(false)}
              className="pressable rounded-full bg-[var(--ms-surface)] px-4 py-1.5 text-xs font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div
        className="rounded-3xl border border-[var(--ms-border)] p-6 sm:p-10 min-h-[420px]"
        style={{
          background: `radial-gradient(110% 80% at 25% 15%, rgba(${r}, ${g}, ${b}, 0.24) 0%, var(--ms-elevated) 75%)`,
        }}
      >
        {lrcLines.length > 0 ? (
          <div className="max-w-3xl mx-auto space-y-6 py-4">
            {lrcLines.map((line, i) => {
              const active = i === activeIndex;
              return (
                <button
                  key={`${line.time}-${i}`}
                  ref={active ? activeRef : null}
                  type="button"
                  onClick={() => seek(line.time)}
                  className={`group flex w-full items-baseline gap-4 text-left transition-all duration-300 ${
                    active ? 'opacity-100 scale-100' : 'opacity-40 hover:opacity-75'
                  }`}
                >
                  <span className="w-12 shrink-0 text-xs tabular-nums text-[var(--ms-text-secondary)]">
                    {formatDuration(line.time)}
                  </span>
                  <span
                    className={`text-xl sm:text-3xl font-semibold tracking-[-0.025em] leading-snug ${
                      active ? 'text-[var(--ms-text)]' : 'text-[var(--ms-text-secondary)]'
                    }`}
                  >
                    {line.text}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-20 px-4">
            <Mic2 className="size-9 text-[var(--ms-text-muted)] mb-3" />
            <h2 className="text-base font-semibold text-[var(--ms-text)]">
              Instrumental or un-synced track
            </h2>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--ms-text-secondary)]">
              Timed lyrics are only shown when genuine synchronization timestamps are available. Use &ldquo;Load .lrc&rdquo; or &ldquo;Paste LRC&rdquo; above to attach synced cues.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
