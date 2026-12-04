import type { LrcLine } from '@/types/music';

const TIME_TAG_RE = /\[(\d{1,3}):(\d{2})(?:\.(\d{1,3}))?\]/g;

/**
 * Parse genuine LRC timed lyric text into sorted LrcLine entries.
 * Returns empty array if no valid timestamps exist.
 */
export function parseLrc(raw: string): LrcLine[] {
  const lines: LrcLine[] = [];
  for (const rawLine of raw.split(/\r?\n/)) {
    const matches = [...rawLine.matchAll(TIME_TAG_RE)];
    if (matches.length === 0) continue;
    const text = rawLine.replace(TIME_TAG_RE, '').trim();
    if (!text) continue;
    for (const match of matches) {
      const mins = Number(match[1]);
      const secs = Number(match[2]);
      const fracRaw = match[3] ?? '0';
      const frac = Number(fracRaw) / Math.pow(10, fracRaw.length);
      lines.push({
        time: mins * 60 + secs + frac,
        text,
      });
    }
  }
  return lines.sort((a, b) => a.time - b.time);
}

export function findActiveLrcIndex(lines: LrcLine[], currentTime: number): number {
  if (lines.length === 0) return -1;
  let active = -1;
  for (let i = 0; i < lines.length; i += 1) {
    if (currentTime >= lines[i].time) {
      active = i;
    } else {
      break;
    }
  }
  return active;
}
