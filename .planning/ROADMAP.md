# Roadmap — MusicStream Liquid Glass Edition

## Phase 1: Foundation, Design Tokens & Liquid Glass Setup
- Bootstrap Next.js App Router + TypeScript strict + Tailwind v4
- Install `zustand`, `motion`, `lucide-react`, `@supabase/supabase-js`, `@supabase/ssr`
- Configure shadcn/ui and install `@/components/liquid-glass` components
- Define dark/light semantic tokens, optical refraction SVG/CSS fallbacks, typography scale

## Phase 2: Data Providers, Bundled Audio Assets & Persistent Playback Engine
- Generate 10 real harmonic WAV compositions + SVG/PNG album covers in `public/`
- Implement provider abstraction (`local-catalog`, IndexedDB user uploads, optional Spotify metadata config)
- Build centralized Zustand store + persistent HTML5/Web Audio engine (play/pause, seek, queue, shuffle, repeat, crossfade, 6-band EQ, Media Session API, keyboard shortcuts)
- Build IndexedDB persistence for imported audio files, playlists, play history, likes, settings

## Phase 3: Desktop Shell, Sidebars, Search & Core Routes
- Collapsible/resizable left sidebar, main scroll viewport, optional right now-playing sidebar
- Floating Liquid Glass bottom player bar with expandable fullscreen portal
- Routes: Home (`/`), Search (`/search`), Library (`/library`), Playlist (`/playlist/[id]`), Artist (`/artist/[id]`), Album (`/album/[id]`), Lyrics (`/lyrics`), Settings (`/settings`)

## Phase 4: Immersive Fullscreen Player, Synchronized Lyrics & Mobile Experience
- Fullscreen Apple Music-inspired Now Playing overlay with slow ambient album-derived motion + real AnalyserNode visualization
- Click-to-seek synchronized lyrics (and `.lrc` import for user tracks)
- Native-feeling mobile bottom navigation, persistent mini-player, swipe-to-dismiss fullscreen player, bottom sheets

## Phase 5: Supabase Backend, Security, Motion Audit & Live Verification
- Supabase PostgreSQL migration + RLS policies (`supabase/migrations/001_initial_schema.sql`) + auth flows
- Run `npm run typecheck` / `tsc --noEmit`, `npm run build`
- Live Playwright visual, console, responsive, accessibility, and interactive audio verification
