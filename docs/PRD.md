# Brick Breaker Web App — PRD

## 1. Overview
A modern, high-performance Brick Breaker game for the web featuring a multi-level campaign, in-browser level editor, sharable community levels, database-backed progress and scores, unique brick mechanics (portals, unbreakable, moving), powerups (multi-ball, large paddle, etc.), and polished UI/UX with SFX and music.

## 2. Goals
- Delightful, smooth gameplay at 60 FPS on desktop and mobile browsers
- Accurate collision detection and consistent ball physics
- Level editor enabling users to create, test, and publish levels
- Persistent user state: progress, high scores, and created levels
- Varied and creative mechanics to keep gameplay fresh
- Great UX: simple onboarding, responsive controls, accessible

## 3. Non-Goals (for v1)
- Multiplayer/online synchronous play
- Marketplaces/monetization
- Mods/plugins beyond the built-in editor

## 4. Users and Use Cases
- Casual players: play campaign, try featured community levels
- Creators: build and publish levels, iterate after playtesting
- Competitive players: chase high scores, speedruns, achievements

## 5. Core Gameplay Requirements
- Paddle control with mouse/touch/keyboard
- Ball physics with spin/angle control from paddle hits
- Bricks grid layout; collisions remove or trigger effects
- Lives/health system; level complete when bricks cleared or win condition met
- Scoring: per-brick, combos, speed/precision bonuses; per-level leaderboards (v1 local/global optional)
- Powerups: drop from bricks, time-limited or life-limited effects

## 6. Special Brick Types (v1 scope)
- Standard brick: 1-hit break
- Tough brick: requires N hits (display health)
- Unbreakable brick: blocks ball, no score
- Portal pair: enters A exits B preserving speed and direction; conserve momentum and avoid teleport loops
- Moving brick: follows path or oscillates
- Switch brick: toggles state (e.g., opens gate bricks)
- Explosive brick (stretch): area damage

## 7. Powerups (v1 scope)
- Multi-ball: split into multiple balls (configurable count)
- Large paddle: increased paddle width for duration
- Sticky paddle (stretch): catch-and-release
- Laser paddle (stretch): shoot bricks
- Slow motion (stretch)

## 8. Level Editor Requirements
- Grid-based editor with snapping, palette of brick types, properties panel
- Place portals as pairs with visual link, configure movement paths for moving bricks
- Playtest mode with one click
- Save draft, publish, update (versioned)
- Shareable link, metadata (title, description, tags, difficulty)

### 8.1 Internal DevKit (Team-only)
- Purpose-built variant of the editor to accelerate campaign and featured level production.
- Mechanics:
  - Drag-and-drop and click-to-place for all entities (bricks, portals, moving paths, gates, powerups spawners)
  - Batch operations (select area -> fill with pattern, stagger, randomize textures/colors)
  - Parameter tuning panels for level-wide knobs:
    - Powerup spawn frequency and pool weighting per level or per region
    - Brick HP scaling curves, speed multipliers, difficulty presets
    - Moving brick path helpers (amplitude, speed, easing)
  - Seeds and determinism: set random seed for reproducible layouts/drops
- Debug/QA tools:
  - Overlay: collision shapes, contact points, broadphase cells
  - Step/slow-mo controls; snapshot/rewind; reset with same seed
  - Metrics: brick count, estimated difficulty, average TTK (sim runs)
- Workflow:
  - Save as draft -> iterate -> mark “campaign-ready” -> publish as versioned level
  - Export/import level JSON; create presets/templates for quick starts

## 9. Data and Persistence
- Authenticated users (email/password or OAuth) to save progress and publish levels
- Data: users, levels, level_versions, progress, scores, favorites
- Level JSON schema with deterministic playback

## 10. Performance and Quality
- 60 FPS target; frame budget ~16ms
- Deterministic physics; collision stability under variable FPS
- Mobile responsive with touch controls and reduced effects where needed
- Accessibility: color contrast, reduced motion setting, keyboard navigation for UI

## 11. SFX and Music
- SFX: paddle hit, brick break, powerup, portal, UI
- Music: looped background, level complete, game over
- Volume sliders, mute toggles; persisted per user

## 12. Legal and Safety
- Community content policy (no offensive titles/descriptions)
- Rate limiting for publishing to avoid spam (v1 basic)

## 13. Success Metrics
- Technical: >55 FPS p95 on mid devices, <100ms TTI on desktop
- Engagement: average session length >5 min; 30% return within a week
- Creation: ≥10% of signed-in users publish at least 1 level

## 14. Cross-Platform & PWA
- Mobile-first responsive design; playable on phones, tablets, and desktops.
- Orientation: portrait-first (logical world ~768×1024); desktop adapts with pillarboxing or responsive side UI.
- Safe areas: respect notches (CSS env(safe-area-inset-*)). Anchored HUD.
- Input: unified pointer controls (drag/tap), keyboard optional on desktop.
- Performance tiers: reduced-effects mode for low-end devices; cap devicePixelRatio rendering.
- Audio: user-gesture unlock; volume/mute persisted.
- PWA: web app manifest, service worker for asset caching and offline core play.
- Future native: package web build with Capacitor for iOS/Android; optional haptics, vibration, and OS audio controls.

## 15. Release Plan
- Alpha: core loop + basic bricks + local storage progress
- Beta: auth + DB persistence + editor + portals/moving bricks
- v1: polish, SFX/music, powerups, deployments, basic leaderboards
