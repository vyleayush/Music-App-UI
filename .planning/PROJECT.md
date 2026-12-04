# MusicStream — Apple Liquid Glass Edition

## Project Goal
Redesign `projects/music-app-ui` into a production-ready music streaming web application inspired by Spotify and rebuilt with Apple's Liquid Glass material language, optical depth, spring-driven motion, and a persistent HTML5/Web Audio playback engine.

## Stack
- Next.js (App Router, React 19, TypeScript strict)
- Tailwind CSS v4 + Official WebGL2 Liquid Glass components (`liquidglass.onemorethink.dev`) + optical CSS/SVG fallback layers
- Motion (`motion.dev`) + GSAP (only where scrub/timeline adds value)
- Lucide React icons
- Zustand global state
- HTML5 Audio + Web Audio API (6-band EQ, AnalyserNode, gain crossfade)
- IndexedDB local audio + library persistence (`idb` / native IndexedDB)
- Supabase Auth, PostgreSQL (RLS), and Storage (with honest local IndexedDB fallback when env vars are unset)

## Design Constraints
- Dark (`#09090B` / `#111113` / `#19191C`, `#1ED760` accent) and Light (`#F5F5F7` / `#FFFFFF`) modes + System preference
- Apple system typography (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", Inter, sans-serif`)
- Selective Liquid Glass only on floating navigation, player controls, search, dropdowns, context menus, volume, queue, now-playing overlays, mobile nav, and dialogs
- Zero AI slop, zero fake playback/metrics, WCAG 2.2 AA, `prefers-reduced-motion` and `prefers-reduced-transparency` support
