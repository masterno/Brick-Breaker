# Working Task List

Status: planning

## Phase 0 — Docs & Setup
- [ ] Finalize PRD, Tech Stack, Design Doc
- [x] Initialize repo (pnpm, Next.js, TS, Tailwind, ESLint/Prettier)
- [ ] Set up CI (GitHub Actions) and Vercel project
- [ ] Create Supabase project (Dev), set tables and RLS
- [ ] Document Internal DevKit requirements (drag/drop editor, tuning panels, debug overlays)
- [ ] PWA scaffold: web app manifest + service worker (Workbox/Next-PWA)

## Phase 1 — Core Game Loop
- [x] Pixi scaffolding and render loop
- [x] Fixed-step simulation with accumulator
- [x] Paddle controls (mouse/touch/keyboard)
- [x] Ball physics and wall collisions
- [x] Brick grid and basic collision + destruction
- [x] Scoring and lives
- [x] Basic UI HUD (score, lives, level)
- [ ] SFX plumbing (Howler)
- [x] Responsive scaling (DPR cap) and touch gesture handling
- [x] Portrait-first logical world 768×1024; desktop pillarboxing or responsive side UI

## Phase 2 — Persistence & Auth
- [ ] Supabase Auth integration (email/oauth)
- [ ] Schemas: users, levels, level_versions, progress, scores
- [ ] Save/load campaign progress
- [ ] Save scores per level

## Phase 3 — Special Bricks & Powerups
- [ ] Tough bricks (HP)
- [ ] Unbreakable bricks
- [ ] Portal bricks (paired teleport)
- [ ] Moving bricks (paths: line, ping-pong)
- [ ] Powerups: multiball, big paddle
- [ ] Balance drop rates and durations

## Phase 4 — Level Editor
- [ ] Editor UI shell (toolbar, canvas, properties)
- [ ] Placement, selection, transform (move/resize)
- [ ] Portal linking tool and path editor for moving bricks
- [ ] Undo/redo stack
- [ ] Validate and save draft to DB
- [ ] Publish flow and share link
- [ ] Playtest in-page
- [ ] Internal DevKit (team-only)
  - [ ] Drag & drop and click-to-place for all entities
  - [ ] Batch tools: area fill, patterns, randomize tint/variant
  - [ ] Parameter tuning: powerup spawn frequency/weights; brick HP curves; speed multipliers; difficulty presets
  - [ ] Debug overlays: collision shapes, broadphase, contacts, vectors
  - [ ] QA controls: pause/step, slow-mo, seed lock, snapshot/restore
  - [ ] Export/import JSON; templates/presets; mark “campaign-ready”

## Phase 5 — Polish
- [ ] Mobile UX polish and performance tuning
- [ ] Music and additional SFX; volume settings
- [ ] Animations, particles, hit effects
- [ ] Accessibility pass, reduced motion
- [ ] Basic leaderboards (global per level)
- [ ] QA + E2E tests
- [ ] Mobile specifics: safe areas, audio unlock UX, reduced-effects mode toggle

## Packaging (post-v1, optional)
- [ ] Capacitor wrap iOS/Android (smoke test builds)

## Stretch Goals
- [ ] Additional powerups (sticky, laser, slow-mo)
- [ ] Achievements and progression stars
- [ ] Community moderation tools

## Milestones
- Alpha: Phase 1 complete
- Beta: Phases 1–4 complete
- v1: Phases 1–5 complete
