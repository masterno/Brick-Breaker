"use client";

import React, { useEffect, useRef } from "react";
import { Application, Container, Graphics, Ticker } from "pixi.js";
import { LOGICAL_WIDTH, LOGICAL_HEIGHT, DPR_CAP, BALL_SPEED, KEY_PADDLE_SPEED, BRICK_SCORE, INITIAL_LIVES } from "../game/constants";
import type { GameState } from "../game/state";
import { createHUD } from "./ui/HUD";
import { createOverlay } from "./ui/Overlay";
import { createLevel } from "../game/level";
import { attachInput } from "../game/input";
import { simulatePlayingStep } from "../game/physics";

export default function PixiStage() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const appRef = useRef<Application | null>(null);
  const worldRef = useRef<Container | null>(null);
  const bricksLayerRef = useRef<Container | null>(null);
  const scaleRef = useRef(1);
  const worldOffsetRef = useRef({ x: 0, y: 0 });
  const ballVelRef = useRef({ x: 180, y: -240 }); // px/s in logical space
  const livesRef = useRef(INITIAL_LIVES);
  const scoreRef = useRef(0);
  const levelRef = useRef(1);
  const attachedRef = useRef(true); // ball starts attached on first serve
  const pointerLockedRef = useRef(false);
  const gameStateRef = useRef<GameState>("menu");

  useEffect(() => {
    let destroyed = false;

    async function setup() {
      if (!hostRef.current) return;

      // Ensure the host itself is the intended gray; keep it simple (no padding here)
      hostRef.current.style.setProperty("background", "#050508", "important");

      // Create a dedicated frame inside host to hold the canvas and the neon border/glow
      const frame = document.createElement("div");
      frame.style.setProperty("display", "block", "important");
      frame.style.setProperty("margin", "0 auto", "important");
      frame.style.setProperty("position", "relative", "important");
      frame.style.setProperty("width", "100%", "important");
      // Let height be driven by aspect-ratio so the frame hugs the canvas
      frame.style.setProperty("height", "auto", "important");
      frame.style.setProperty("aspect-ratio", `${LOGICAL_WIDTH} / ${LOGICAL_HEIGHT}`, "important");
      frame.style.setProperty("background", "transparent", "important");
      hostRef.current.appendChild(frame);

      // Helper: get frame content-box size for renderer sizing
      const getFrameContentSize = () => {
        const w = Math.max(0, frame.clientWidth);
        let h = Math.max(0, frame.clientHeight);
        // If height hasn't been computed yet, derive from aspect ratio
        if (!h && w) {
          h = Math.round((w * LOGICAL_HEIGHT) / LOGICAL_WIDTH);
        }
        return { w: w || LOGICAL_WIDTH, h: h || LOGICAL_HEIGHT };
      };

      const app = new Application();
      const { w: initW, h: initH } = getFrameContentSize();
      await app.init({
        // Solid black in-canvas background
        background: "#000000",
        backgroundAlpha: 1,
        clearBeforeRender: true,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, DPR_CAP),
        powerPreference: "high-performance",
        // Size renderer to the frame content box; world is scaled to logical size
        width: initW,
        height: initH,
      });

      if (destroyed) {
        app.destroy(true);
        return;
      }

      appRef.current = app;
      frame.appendChild(app.canvas);
      // Ensure CSS-level background is also black (in case of any transparency)
      app.canvas.style.setProperty("background", "#000000", "important");
      // Neon border + glow to fit the game's visual style
      const neon = "#00eaff"; // cyan neon
      // Apply the neon to the frame so it surrounds the canvas area only
      frame.style.setProperty("border", `2px solid ${neon}`, "important");
      frame.style.setProperty("outline", `2px solid ${neon}`, "important");
      frame.style.setProperty("outline-offset", "4px", "important");
      frame.style.setProperty("box-shadow", `0 0 16px 2px ${neon}, 0 0 36px 8px rgba(0, 234, 255, 0.5)`, "important");
      frame.style.setProperty("border-radius", "10px", "important");
      frame.style.setProperty("overflow", "hidden", "important");
      app.canvas.style.setProperty("display", "block", "important");
      app.canvas.style.setProperty("width", "100%", "important");
      app.canvas.style.setProperty("height", "100%", "important");

      // After applying styles, ensure renderer dimensions account for the frame
      {
        const { w, h } = getFrameContentSize();
        app.renderer.resize(w, h);
      }

      // Create a world container rendered in logical coordinates
      const world = new Container();
      worldRef.current = world;
      app.stage.addChild(world);

      // Thin in-world border showing the actual bounce walls (left, right, top)
      // Bottom is intentionally open (no wall) because the ball can fall through there
      const wallThickness = 2; // in logical units, scales with world
      const wallColor = 0x00eaff; // cyan to match neon theme
      const walls = new Graphics()
        // Top wall
        .rect(0, 0, LOGICAL_WIDTH, wallThickness)
        // Left wall
        .rect(0, 0, wallThickness, LOGICAL_HEIGHT)
        // Right wall
        .rect(LOGICAL_WIDTH - wallThickness, 0, wallThickness, LOGICAL_HEIGHT)
        .fill(wallColor);
      world.addChild(walls);

      // UI modules
      const hudApi = createHUD(world, () => scoreRef.current, () => livesRef.current, () => levelRef.current);
      const overlayApi = createOverlay(world, () => gameStateRef.current, () => scoreRef.current, () => levelRef.current);

      // HUD now handled by module (hudApi)

      // Level (bricks)
      const levelApi = createLevel(world);
      bricksLayerRef.current = levelApi.layer;

      // Demo: simple paddle and ball to validate rendering
      const paddle = new Graphics()
        .roundRect(0, 0, 160, 18, 9)
        .fill(0x4cc9f0);
      const ballRadius = 10;
      const ball = new Graphics()
        .circle(0, 0, ballRadius)
        .fill(0xf72585);
      world.addChild(paddle, ball);

      const serveBall = () => {
        // Attach ball to paddle awaiting user launch
        attachedRef.current = true;
        ballVelRef.current.x = 0;
        ballVelRef.current.y = 0;
        ball.x = paddle.x + paddle.width / 2;
        ball.y = paddle.y - ballRadius - 1;
      };

      const launchBall = () => {
        if (!attachedRef.current) return;
        if (gameStateRef.current !== "playing") return;
        const speed = BALL_SPEED;
        const angle = (-60 + Math.random() * 20) * (Math.PI / 180); // between -60 and -40 deg
        ballVelRef.current.x = Math.sin(angle) * speed;
        ballVelRef.current.y = -Math.abs(Math.cos(angle) * speed);
        attachedRef.current = false;
      };

      // Position in logical coordinates
      const resetLayout = () => {
        const { w, h } = getFrameContentSize();

        // Resize renderer to the frame content box for crisp interactivity
        app.renderer.resize(w, h);

        // Compute scale to fit portrait logical world
        const scale = Math.min(w / LOGICAL_WIDTH, h / LOGICAL_HEIGHT);
        world.scale.set(scale);
        world.x = Math.floor((w - LOGICAL_WIDTH * scale) / 2);
        world.y = Math.floor((h - LOGICAL_HEIGHT * scale) / 2);
        scaleRef.current = scale;
        worldOffsetRef.current = { x: world.x, y: world.y };

        // Place demo entities in logical space
        paddle.position.set((LOGICAL_WIDTH - 160) / 2, LOGICAL_HEIGHT - 80);
        ball.position.set(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT - 120);
      };

      resetLayout();
      levelApi.buildBricks();
      // Initial serve
      serveBall();
      hudApi.updateHUD();
      overlayApi.updateOverlay();

      const ro = new ResizeObserver(resetLayout);
      ro.observe(hostRef.current);

      // Helpers for input module
      const pointerToWorldX = (clientX: number) => {
        const host = hostRef.current!;
        const rect = host.getBoundingClientRect();
        const localX = clientX - rect.left - worldOffsetRef.current.x;
        const x = localX / scaleRef.current;
        return Math.max(0, Math.min(LOGICAL_WIDTH, x));
      };
      let leftHeld = false;
      let rightHeld = false;
      const inputApi = attachInput({
        canvas: app.canvas,
        pointerLockedRef,
        getState: () => gameStateRef.current,
        setState: (s) => {
          gameStateRef.current = s;
        },
        onStart: () => {
          // no-op; ball is attached and will launch on click/space
        },
        onResume: () => {
          // no-op
        },
        onRestart: () => {
          livesRef.current = INITIAL_LIVES;
          scoreRef.current = 0;
          levelRef.current = 1;
          levelApi.buildBricks();
          serveBall();
          hudApi.updateHUD();
        },
        onOverlayChange: () => {
          overlayApi.updateOverlay();
        },
        launchBall,
        movePaddleTo: (x) => {
          paddle.x = Math.max(0, Math.min(LOGICAL_WIDTH - paddle.width, x - paddle.width / 2));
        },
        addPaddleDX: (dxLogical) => {
          const newX = Math.max(0, Math.min(LOGICAL_WIDTH - paddle.width, paddle.x + dxLogical));
          paddle.x = newX;
        },
        pointerToWorldX,
        attachedRef,
        setLeftHeld: (v) => (leftHeld = v),
        setRightHeld: (v) => (rightHeld = v),
        getScale: () => scaleRef.current,
      });

      // Fixed-step simulation with accumulator (60Hz)
      const STEP = 1 / 60;
      let accumulator = 0;
      const ticker = new Ticker();
      ticker.add((tk: Ticker) => {
        const deltaMS = tk.deltaMS ?? 16.6667;
        accumulator += deltaMS / 1000;
        let steps = 0;
        while (accumulator >= STEP && steps < 5) {
          // Freeze when not playing (menu, paused, gameover)
          if (gameStateRef.current !== "playing") {
            // Keep ball attached to paddle for visual consistency
            if (attachedRef.current) {
              ball.x = paddle.x + paddle.width / 2;
              ball.y = paddle.y - ballRadius - 1;
            }
            accumulator -= STEP;
            steps++;
            continue;
          }

          simulatePlayingStep({
            STEP,
            paddle,
            ball,
            ballRadius,
            vel: ballVelRef.current,
            leftHeld,
            rightHeld,
            keyPaddleSpeed: KEY_PADDLE_SPEED,
            level: levelApi,
            logicalWidth: LOGICAL_WIDTH,
            logicalHeight: LOGICAL_HEIGHT,
            attachedRef,
            onBrickHit: () => {
              scoreRef.current += BRICK_SCORE;
              hudApi.updateHUD();
            },
            onLevelCleared: () => {
              levelRef.current += 1;
              levelApi.buildBricks();
              serveBall();
              hudApi.updateHUD();
            },
            onLifeLost: () => {
              livesRef.current = Math.max(0, livesRef.current - 1);
              hudApi.updateHUD();
              serveBall();
            },
            onGameOver: () => {
              gameStateRef.current = "gameover";
              overlayApi.updateOverlay();
            },
            livesLeft: () => livesRef.current,
          });

          accumulator -= STEP;
          steps++;
        }
      });
      ticker.start();
      return () => {
        ro.disconnect();
        inputApi.detach();
        ticker.stop();
        app.destroy(true);
      };
    }

    const cleanupPromise = setup();

    return () => {
      destroyed = true;
      // Ensure cleanup if setup resolved
      Promise.resolve(cleanupPromise).then((cleanup) => {
        if (typeof cleanup === "function") cleanup();
      });
    };
  }, []);

  return (
    <div
      ref={hostRef}
      style={{
        // Constrain and center the game area so the neon border surrounds only the canvas
        // Width is capped by: container width, a max px, and a height-derived width so it never overflows vertically
        width: `min(100%, 820px, calc((100vh - 16px - 16px) * ${LOGICAL_WIDTH} / ${LOGICAL_HEIGHT}))`,
        aspectRatio: `${LOGICAL_WIDTH} / ${LOGICAL_HEIGHT}`,
        height: "auto",
        margin: "8px auto",
        touchAction: "none", // prevent scroll during drag on mobile
        background: "#050508",
      }}
    />
  );
}
