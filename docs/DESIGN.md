# Design Document

## 1. Architecture Overview
- Next.js app with a `game` module encapsulating engine, physics, and rendering.
- React UI shells: Home, Campaign, Editor, Play Level, Profile.
- Supabase for auth and data; server actions for guarded operations when necessary.

```
app/
  (marketing)/
  play/[levelId]
  campaign/
  editor/
  profile/
  api/ (server actions)
lib/
  supabase/
  schemas/
  analytics/
  audio/
  game/
    core/ (Game, loop, timing)
    physics/ (collision, integrator)
    entities/ (Ball, Paddle, Brick, Powerup)
    systems/ (Input, Collision, Effects)
    levels/ (schema, loader, serializer)
    editor/ (tools, gizmos)
```

## 2. Game Loop and Timing
- Use requestAnimationFrame.
- Fixed-step simulation at 120 Hz max with accumulator; render interpolated at display rate.
- Clamp dt to avoid spiral of death.

Pseudo:
```ts
let acc = 0; const STEP = 1/120;
function frame(now){
  const dt = clamp((now - last)/1000, 0, 0.05);
  acc += dt; while(acc >= STEP){ update(STEP); acc -= STEP; }
  render(interp=acc/STEP); requestAnimationFrame(frame);
}
```

## 3. Physics & Collision
- Ball: circle; Paddle/Bricks: AABB.
- Broadphase: spatial grid to reduce checks.
- Narrowphase: circle-vs-AABB swept collision to prevent tunneling at high speed; compute TOI (time of impact) and reflect velocity.
- Paddle spin: adjust reflection angle based on contact point and paddle velocity.

Rendering with PixiJS:
- Use Pixi Application with stage composed of layered Containers: `background`, `bricks`, `actors` (balls/paddle), `effects`, `ui`.
- Sprites for most entities (bricks/paddle/ball); Graphics for editor gizmos; ParticleContainer for hit particles.
- Filters (e.g., glow) applied to specific Containers or Sprites (e.g., portals).

## 4. Entities & Systems
- Entities: Ball, Paddle, Brick (variants), Powerup, Portal, Switch, MovingPlatform.
- Systems:
  - InputSystem: keyboard/mouse/touch, pointer lock optional on desktop.
  - PhysicsSystem: integration, gravity=0, frictional damping.
  - CollisionSystem: ball vs world/paddle/bricks; powerup vs paddle.
  - BrickSystem: behavior per type (hit points, portal links, movement paths).
  - PowerupSystem: spawn, timers, stacking rules.
  - AudioSystem: event-driven SFX.
  - RenderSystem (Pixi): map model state to Pixi Sprites/Containers; apply filters/animations; object pooling for particles.

## 5. Brick Types Behaviors
- Standard: destroy on 1 hit, +score.
- Tough(n): decrement hp; change tint; destroy at 0.
- Unbreakable: reflect only.
- Portal: paired; entering sets position to exit + small offset; preserve speed; prevent immediate re-entry via cooldown.
- Moving: parametric path (line, circle, ping-pong); collision uses swept AABB against moving surface.
- Switch/Gate: switch toggles state; gate becomes passable/breakable on toggle.

## 6. Powerups
- Multi-ball: split current balls into K clones with slight angle offsets; lifespan until life lost or level end.
- Large paddle: scale x for duration; clamp to bounds.
- Sticky (optional): ball sticks once, release on click; timer-based.
- Laser (optional): fire projectiles with cooldown.

## 7. Level Format (JSON)
```json
{
  "version": 1,
  "meta": {"title": "Level 1", "authorId": "uuid", "tags": ["starter"], "difficulty": 1},
  "bounds": {"width": 768, "height": 1024},
  "paddle": {"x": 512, "y": 740, "width": 120},
  "balls": [{"x": 512, "y": 700, "vx": 180, "vy": -240}],
  "bricks": [
    {"type": "standard", "x": 100, "y": 100, "w": 64, "h": 24},
    {"type": "tough", "hp": 3, "x": 164, "y": 100, "w": 64, "h": 24},
    {"type": "unbreakable", "x": 228, "y": 100, "w": 64, "h": 24},
    {"type": "portal", "id": "A", "x": 292, "y": 100, "w": 64, "h": 24},
    {"type": "portal", "id": "B", "x": 356, "y": 200, "w": 64, "h": 24, "link": "A"},
    {"type": "moving", "path": {"type":"line", "from":[420,100], "to":[580,100], "mode":"pingpong", "speed":60}, "w":64, "h":24}
  ],
  "powerups": {"dropRate": 0.1, "pool": ["multiball","bigpaddle"]}
}
```

## 8. Editor Design
- Pixi stage with grid overlay; toolbar for select/move/draw/erase/portal-link/path-edit.
- Property panel reflects selected entity; keyboard shortcuts; undo/redo stack.
- Validation: paired portals, non-overlapping illegal placements, bounds.
- Playtest loads current JSON into game instance in same page/tab.

Implementation notes (Pixi):
- Use Pixi Interaction Manager for pointer events on sprites (interactive=true); custom hitAreas for precise selection.
- Editor gizmos drawn with Graphics in an overlay Container; snapping by rounding to grid.
- cacheAsBitmap static editor grid; rehydrate scene from JSON on edits.

### 8.1 Internal DevKit (Team-only)
- Drag-and-drop or click-to-place entities (bricks, portals, moving bricks, gates, powerup spawners).
- Batch tools: area fill, patterns, offset/stagger, randomize tint/variant.
- Parameter panes to tune level knobs:
  - Powerup spawn frequency and weighting per level/region
  - Brick HP curves, ball speed multipliers, difficulty presets
  - Moving path helpers (line/circle, amplitude, speed, easing)
- Debug overlays: collision AABBs, broadphase cells, contact points, velocity vectors.
- QA controls: pause/step, slow motion, seed lock, snapshot/restore.
- Workflow: save draft → playtest → mark campaign-ready → publish versioned; export/import JSON; templates/presets.

## 9. Data Model
- users(id, display_name, settings)
- levels(id, owner_id, status: draft/published, created_at)
- level_versions(id, level_id, version, json, changelog, created_at)
- progress(id, user_id, level_id, best_score, stars, completed_at)
- scores(id, level_id, user_id, score, created_at)
- favorites(id, user_id, level_id)

## 10. Security & Permissions
- RLS: users can read published levels; write own drafts; update own levels; scores only by self.
- Server actions validate payload against Zod schemas.

## 11. UX & Visual Design
- Clean neon/retro arcade theme; readable fonts; high contrast.
- Responsive layout; mobile controls (drag paddle, tap release).
- Settings: difficulty assists, volume, left/right handed.

## 12. Sound & Music
- Howler.js pools; preload key assets; separate channels for SFX/music; ducking on voiceover (optional later).

## 12.1 Performance Tips (Pixi)
- Prefer Sprites (from atlas) over dynamic Graphics for runtime visuals.
- Use a single texture atlas for bricks/powerups to minimize texture swaps.
- ParticleContainer for many simple particles; object pool to avoid GC spikes.
- cacheAsBitmap for static layers; avoid frequent filter toggles each frame.
- Avoid per-frame allocations in the update loop; reuse vectors/objects.

## 13. Testing Strategy
- Unit: physics step, collision resolution, portal transition.
- Integration: editor save->playtest roundtrip.
- E2E: play level, complete, score saved.

## 14. Deployment
- Vercel (Preview/Prod)
- Supabase (Dev/Prod projects)
- Env via Vercel + Supabase dashboards

## 15. Cross-Platform Considerations
- Scaling: render to a portrait-first logical world (e.g., 768×1024) and scale stage to fit with letter/pillar boxing; cap devicePixelRatio for perf.
- Safe areas: respect CSS env(safe-area-inset-*) and anchor HUD within safe bounds.
- Input: unify mouse/touch with Pixi Interaction Manager; prevent page scroll on drag in game region; keyboard as optional.
- Audio: unlock Howler on first user gesture; persist volume/mute per user.
- Performance modes: toggle reduced effects (disable heavy filters/particles) for low-end devices.
- PWA: web app manifest, service worker for asset caching, offline core loop and editor drafts.
- Native packaging: Capacitor wrapper for iOS/Android; enable haptics/vibration; test orientation policies.
