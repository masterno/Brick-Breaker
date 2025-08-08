# Tech Stack

## Frontend
- Framework: Next.js 14 (App Router) + TypeScript
- Rendering: PixiJS (WebGL) scene graph with batching, filters, particle support; fallback CanvasRenderer if needed
- State: Zustand for game/editor UI state, React Context for settings
- Styling: Tailwind CSS + Headless UI/shadcn for components
- Audio: Howler.js for SFX/music
- Forms: React Hook Form + Zod validation
- PWA: Web App Manifest + Service Worker (Workbox or Next PWA plugin)

## Backend & Persistence
- Database: Postgres (Supabase)
- Auth: Supabase Auth (email/password + OAuth providers)
- Data access: Supabase JS client (RLS-enabled) for app data, optionally Prisma for server actions if needed
- Hosting: Vercel (frontend + Next server actions) + Supabase (DB/Auth/Storage)

## Game Architecture
- Game loop: requestAnimationFrame with fixed-step simulation using accumulator (dt clamped)
- Collision: AABB for bricks/paddle, circle vs AABB for ball; swept collision to avoid tunneling
- Level format: JSON schema (versioned) with entities, properties, and metadata
- Editor: React Canvas overlay + gizmos, snapping, property inspector

## Tooling
- Package manager: pnpm
- Lint/format: ESLint + Prettier
- Testing: Vitest + React Testing Library; Playwright for e2e (editor/basic gameplay)
- CI: GitHub Actions (lint, test, preview deploy)

## Observability & Analytics
- Logging: client console with optional Sentry integration (later)
- Analytics: PostHog or Umami (page views, funnels; events: level start/finish, publish)

## Packaging
- Mobile (future): Capacitor to wrap the web build for iOS/Android (haptics, vibration, native audio controls).

## Alternatives Considered
- Canvas 2D for rendering: pros (simplicity, smaller bundle) cons (no GPU batching/filters; harder to scale effects). Chosen: PixiJS for performance and editor interactions.
- Prisma vs Supabase client: Prisma great DX, but Supabase client + RLS simplifies auth. Start with Supabase client.

