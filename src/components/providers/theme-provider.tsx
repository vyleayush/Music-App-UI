'use client';

import { MotionConfig } from 'motion/react';
import { useEffect } from 'react';
import { usePlayerStore } from '@/store/player-store';

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const hydrate = usePlayerStore((s) => s.hydrate);
  const theme = usePlayerStore((s) => s.preferences.theme);
  const animationIntensity = usePlayerStore((s) => s.preferences.animationIntensity);
  const activeAccentRgb = usePlayerStore((s) => s.activeAccentRgb);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  // Sync dark/light/system class on <html>
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const resolvedDark = theme === 'dark' || (theme === 'system' && media.matches);
      root.classList.toggle('dark', resolvedDark);
      root.style.colorScheme = resolvedDark ? 'dark' : 'light';
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [theme]);

  // Sync dynamic artwork RGB token onto root CSS variable
  useEffect(() => {
    const [r, g, b] = activeAccentRgb;
    document.documentElement.style.setProperty('--artwork-rgb', `${r}, ${g}, ${b}`);
  }, [activeAccentRgb]);

  // Global keyboard media shortcuts (skip when focused inside form controls)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }

      const store = usePlayerStore.getState();

      if (e.code === 'Space') {
        e.preventDefault();
        void store.togglePlay();
      } else if (e.code === 'ArrowRight' && e.shiftKey) {
        e.preventDefault();
        void store.nextTrack();
      } else if (e.code === 'ArrowLeft' && e.shiftKey) {
        e.preventDefault();
        void store.prevTrack();
      } else if (e.code === 'ArrowRight' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        store.seek(store.currentTime + 5);
      } else if (e.code === 'ArrowLeft' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        store.seek(store.currentTime - 5);
      } else if (e.key === 'm' || e.key === 'M') {
        store.toggleMute();
      } else if (e.key === 'f' || e.key === 'F') {
        store.setFullscreenOpen(!store.fullscreenOpen);
      } else if (e.key === 'Escape' && store.fullscreenOpen) {
        store.setFullscreenOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <MotionConfig
      reducedMotion={animationIntensity === 'reduced' ? 'always' : 'user'}
      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </MotionConfig>
  );
}
