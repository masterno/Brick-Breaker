import { Graphics } from "pixi.js";
import type { LevelApi } from "./level";
import { handleWallCollisions, handlePaddleCollision, handleBrickCollisions } from "./collisions";

export function simulatePlayingStep(opts: {
  STEP: number;
  paddle: Graphics;
  ball: Graphics;
  ballRadius: number;
  vel: { x: number; y: number };
  leftHeld: boolean;
  rightHeld: boolean;
  keyPaddleSpeed: number; // px/s logical
  level: LevelApi;
  logicalWidth: number;
  logicalHeight: number;
  attachedRef: { current: boolean };
  onBrickHit: () => void;
  onLevelCleared: () => void;
  onLifeLost: () => void;
  onGameOver: () => void;
  livesLeft: () => number;
}) {
  const {
    STEP,
    paddle,
    ball,
    ballRadius,
    vel,
    leftHeld,
    rightHeld,
    keyPaddleSpeed,
    level,
    logicalWidth,
    logicalHeight,
    attachedRef,
    onBrickHit,
    onLevelCleared,
    onLifeLost,
    onGameOver,
    livesLeft,
  } = opts;

  // Keyboard paddle movement
  if (leftHeld) paddle.x = Math.max(0, paddle.x - keyPaddleSpeed * STEP);
  if (rightHeld) paddle.x = Math.min(logicalWidth - paddle.width, paddle.x + keyPaddleSpeed * STEP);

  // If ball is attached, follow paddle and skip physics for the ball
  if (attachedRef.current) {
    ball.x = paddle.x + paddle.width / 2;
    ball.y = paddle.y - ballRadius - 1;
    return;
  }

  // Integrate ball
  ball.x += vel.x * STEP;
  ball.y += vel.y * STEP;

  // Walls
  handleWallCollisions(ball, vel, ballRadius, logicalWidth);

  // Paddle
  handlePaddleCollision(ball, paddle, vel, ballRadius);

  // Bricks (one per step)
  const hit = handleBrickCollisions(ball, ballRadius, level, vel);
  if (hit) {
    onBrickHit();
    if (level.remaining() <= 0) onLevelCleared();
  }

  // Bottom
  if (ball.y - ballRadius > logicalHeight) {
    onLifeLost();
    if (livesLeft() <= 0) onGameOver();
  }
}
