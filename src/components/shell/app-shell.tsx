'use client';

import { Suspense } from 'react';
import { FullscreenPlayer } from '@/components/player/fullscreen-player';
import { FloatingPlayer } from '@/components/shell/floating-player';
import { LeftSidebar } from '@/components/shell/left-sidebar';
import { MobileNav } from '@/components/shell/mobile-nav';
import { RightNowPlaying } from '@/components/shell/right-now-playing';
import { TopBar } from '@/components/shell/top-bar';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-dvh w-full overflow-hidden bg-[var(--ms-bg)] text-[var(--ms-text)] flex flex-col p-0 md:p-2">
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Suspense fallback={<div className="hidden md:block w-64 shrink-0" />}>
          <LeftSidebar />
        </Suspense>

        <main
          id="main-content"
          className="relative flex-1 min-w-0 h-full overflow-y-auto ms-scroll rounded-none md:rounded-2xl md:border md:border-[var(--ms-border)] bg-[var(--ms-surface)]"
          style={{
            backgroundImage:
              'radial-gradient(90% 340px at 30% 0%, rgba(var(--artwork-rgb), 0.14), transparent 72%)',
          }}
        >
          <TopBar />
          <div className="px-4 sm:px-6 pt-2 pb-40 md:pb-28">
            <Suspense fallback={<div className="py-10 text-sm text-[var(--ms-text-secondary)]">Loading…</div>}>
              {children}
            </Suspense>
          </div>
        </main>

        <RightNowPlaying />
      </div>

      <FloatingPlayer />
      <Suspense fallback={null}>
        <MobileNav />
      </Suspense>
      <FullscreenPlayer />
    </div>
  );
}
