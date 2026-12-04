import { EQ_BANDS_META } from '@/lib/providers/catalog';
import type { Track } from '@/types/music';

interface EngineCallbacks {
  onTimeUpdate: (time: number, duration: number) => void;
  onEnded: () => void;
  onPlayStateChange: (playing: boolean) => void;
  onError: (message: string) => void;
  onNext: () => void;
  onPrev: () => void;
}

/**
 * Persistent singleton HTML5 Audio + Web Audio API engine.
 * Routes audio through a 6-band peaking BiquadFilter chain, GainNode, and AnalyserNode.
 */
class AudioEngine {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private filters: BiquadFilterNode[] = [];
  private spectrumData: Uint8Array<ArrayBuffer> | null = null;
  private callbacks: EngineCallbacks | null = null;
  private currentTrackId: string | null = null;
  private crossfadeTimer: number | null = null;

  init(callbacks: EngineCallbacks) {
    this.callbacks = callbacks;
    if (typeof window === 'undefined' || this.audio) return;

    const audio = new Audio();
    audio.preload = 'metadata';
    audio.crossOrigin = 'anonymous';

    audio.addEventListener('timeupdate', () => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      this.callbacks?.onTimeUpdate(audio.currentTime, dur);
    });

    audio.addEventListener('loadedmetadata', () => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      this.callbacks?.onTimeUpdate(audio.currentTime, dur);
    });

    audio.addEventListener('ended', () => {
      this.callbacks?.onEnded();
    });

    audio.addEventListener('play', () => {
      this.callbacks?.onPlayStateChange(true);
      if (this.ctx?.state === 'suspended') {
        void this.ctx.resume();
      }
    });

    audio.addEventListener('pause', () => {
      this.callbacks?.onPlayStateChange(false);
    });

    audio.addEventListener('error', () => {
      const errMsg = audio.error?.message || 'Unable to decode or load audio source.';
      this.callbacks?.onPlayStateChange(false);
      this.callbacks?.onError(errMsg);
    });

    this.audio = audio;
  }

  private ensureWebAudioGraph(eqGains: number[]) {
    if (!this.audio || typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(this.audio);
      const gain = ctx.createGain();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.82;

      const filters = EQ_BANDS_META.map((band, index) => {
        const filter = ctx.createBiquadFilter();
        filter.type = index === 0 ? 'lowshelf' : index === EQ_BANDS_META.length - 1 ? 'highshelf' : 'peaking';
        filter.frequency.value = band.frequency;
        filter.Q.value = 1.1;
        filter.gain.value = eqGains[index] ?? 0;
        return filter;
      });

      let head: AudioNode = source;
      for (const f of filters) {
        head.connect(f);
        head = f;
      }
      head.connect(gain);
      gain.connect(analyser);
      analyser.connect(ctx.destination);

      this.ctx = ctx;
      this.sourceNode = source;
      this.gainNode = gain;
      this.analyser = analyser;
      this.filters = filters;
      this.spectrumData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    }

    if (this.ctx?.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  async loadAndPlay(
    track: Track,
    options: {
      startAt?: number;
      autoplay?: boolean;
      volume?: number;
      muted?: boolean;
      crossfadeSeconds?: number;
      eqGains?: number[];
    } = {},
  ) {
    if (!this.audio) return;
    const isSameTrack = this.currentTrackId === track.id && this.audio.src;

    if (options.autoplay) {
      this.ensureWebAudioGraph(options.eqGains ?? [0, 0, 0, 0, 0, 0]);
    }

    if (!isSameTrack) {
      this.currentTrackId = track.id;
      this.audio.src = track.audioUrl;
      this.audio.load();
    }

    this.setVolume(options.volume ?? 0.8, options.muted ?? false);

    if (typeof options.startAt === 'number' && options.startAt > 0) {
      const targetTime = options.startAt;
      if (this.audio.readyState >= 1) {
        this.audio.currentTime = targetTime;
      } else {
        const onLoaded = () => {
          if (this.audio) this.audio.currentTime = targetTime;
          this.audio?.removeEventListener('loadedmetadata', onLoaded);
        };
        this.audio.addEventListener('loadedmetadata', onLoaded);
      }
    }

    this.updateMediaSession(track);

    if (options.autoplay) {
      if (this.gainNode && this.ctx && (options.crossfadeSeconds ?? 0) > 0) {
        const now = this.ctx.currentTime;
        const fadeDur = Math.min(2.5, Math.max(0.25, (options.crossfadeSeconds ?? 0) * 0.45));
        this.gainNode.gain.cancelScheduledValues(now);
        this.gainNode.gain.setValueAtTime(0.05, now);
        this.gainNode.gain.linearRampToValueAtTime(1.0, now + fadeDur);
      }
      try {
        await this.audio.play();
      } catch (err) {
        // Ignore AbortError caused by rapid track switching
        if ((err as DOMException)?.name !== 'AbortError') {
          this.callbacks?.onPlayStateChange(false);
        }
      }
    }
  }

  async play(eqGains: number[]) {
    if (!this.audio) return;
    this.ensureWebAudioGraph(eqGains);
    try {
      await this.audio.play();
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') {
        this.callbacks?.onError('Playback blocked by browser audio policy.');
      }
    }
  }

  pause() {
    this.audio?.pause();
  }

  seek(seconds: number) {
    if (!this.audio) return;
    const dur = Number.isFinite(this.audio.duration) ? this.audio.duration : 0;
    const clamped = Math.max(0, dur > 0 ? Math.min(dur, seconds) : seconds);
    this.audio.currentTime = clamped;
    this.callbacks?.onTimeUpdate(clamped, dur);
  }

  setVolume(volume: number, muted: boolean) {
    if (!this.audio) return;
    const clamped = Math.max(0, Math.min(1, volume));
    this.audio.volume = muted ? 0 : clamped;
    this.audio.muted = muted;
  }

  setEqGains(gains: number[]) {
    for (let i = 0; i < this.filters.length; i += 1) {
      const f = this.filters[i];
      if (!f) continue;
      f.gain.value = Math.max(-12, Math.min(12, gains[i] ?? 0));
    }
  }

  getFrequencyLevel(): number {
    if (!this.analyser || !this.spectrumData) return 0;
    this.analyser.getByteFrequencyData(this.spectrumData);
    let sum = 0;
    const bins = Math.min(24, this.spectrumData.length);
    for (let i = 0; i < bins; i += 1) {
      sum += this.spectrumData[i];
    }
    return bins > 0 ? sum / (bins * 255) : 0;
  }

  getSpectrumBars(count = 24): number[] {
    if (!this.analyser || !this.spectrumData) {
      return Array.from({ length: count }, () => 0);
    }
    this.analyser.getByteFrequencyData(this.spectrumData);
    const out: number[] = [];
    const usable = Math.max(1, Math.floor(this.spectrumData.length * 0.65));
    for (let i = 0; i < count; i += 1) {
      const idx = Math.floor((i / count) * usable);
      out.push(this.spectrumData[idx] / 255);
    }
    return out;
  }

  private updateMediaSession(track: Track) {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artistName,
        album: track.albumTitle,
        artwork: [
          {
            src: track.coverUrl,
            sizes: '640x640',
            type: 'image/png',
          },
        ],
      });
      navigator.mediaSession.setActionHandler('play', () => void this.play([0, 0, 0, 0, 0, 0]));
      navigator.mediaSession.setActionHandler('pause', () => this.pause());
      navigator.mediaSession.setActionHandler('nexttrack', () => this.callbacks?.onNext());
      navigator.mediaSession.setActionHandler('previoustrack', () => this.callbacks?.onPrev());
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (typeof details.seekTime === 'number') {
          this.seek(details.seekTime);
        }
      });
    } catch {
      // Some browsers restrict MediaMetadata fields
    }
  }

  dispose() {
    if (this.crossfadeTimer) {
      window.clearTimeout(this.crossfadeTimer);
    }
    this.audio?.pause();
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close();
    }
    this.sourceNode = null;
    this.ctx = null;
    this.audio = null;
  }
}

export const audioEngine = new AudioEngine();
