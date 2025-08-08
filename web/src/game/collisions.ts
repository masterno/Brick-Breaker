import { Graphics } from "pixi.js";
import { LevelApi } from "./level";

export type Vec2 = { x: number; y: number };

export function handleWallCollisions(ball: Graphics, v: Vec2, ballRadius: number, width: number) {
  // Left
  if (ball.x - ballRadius <= 0) {
    ball.x = ballRadius;
    v.x = Math.abs(v.x);
  }
  // Right
  if (ball.x + ballRadius >= width) {
    ball.x = width - ballRadius;
    v.x = -Math.abs(v.x);
  }
  // Top
  if (ball.y - ballRadius <= 0) {
    ball.y = ballRadius;
    v.y = Math.abs(v.y);
  }
}

export function handlePaddleCollision(ball: Graphics, paddle: Graphics, v: Vec2, ballRadius: number) {
  const px = paddle.x;
  const py = paddle.y;
  const pw = paddle.width;
  const ph = paddle.height;
  // Closest point on paddle rect
  const closestX = Math.max(px, Math.min(ball.x, px + pw));
  const closestY = Math.max(py, Math.min(ball.y, py + ph));
  const dx = ball.x - closestX;
  const dy = ball.y - closestY;
  const dist2 = dx * dx + dy * dy;
  if (dist2 <= ballRadius * ballRadius && v.y > 0) {
    // Position correction: place ball above paddle
    ball.y = py - ballRadius;
    // Hit offset across paddle width [-1, 1]
    const hitCenter = (ball.x - (px + pw / 2)) / (pw / 2);
    const MAX_BOUNCE_ANGLE = (65 * Math.PI) / 180;
    const angle = hitCenter * MAX_BOUNCE_ANGLE;
    const speed = Math.hypot(v.x, v.y) || 300;
    const newVx = Math.sin(angle) * speed;
    const newVy = -Math.cos(angle) * speed;
    const MIN_VY = 180;
    v.x = newVx;
    v.y = Math.min(-MIN_VY, newVy);
  }
}

export function handleBrickCollisions(
  ball: Graphics,
  ballRadius: number,
  level: LevelApi,
  v: Vec2
): boolean {
  for (let i = 0; i < level.bricks.length; i++) {
    const b = level.bricks[i];
    if (!b.alive) continue;
    const closestX = Math.max(b.x, Math.min(ball.x, b.x + b.w));
    const closestY = Math.max(b.y, Math.min(ball.y, b.y + b.h));
    const dx = ball.x - closestX;
    const dy = ball.y - closestY;
    if (dx * dx + dy * dy <= ballRadius * ballRadius) {
      const overlapL = ball.x + ballRadius - b.x;
      const overlapR = b.x + b.w - (ball.x - ballRadius);
      const overlapT = ball.y + ballRadius - b.y;
      const overlapB = b.y + b.h - (ball.y - ballRadius);
      const minX = Math.min(overlapL, overlapR);
      const minY = Math.min(overlapT, overlapB);
      if (minX < minY) {
        // Horizontal bounce
        if (overlapL < overlapR) {
          ball.x = b.x - ballRadius;
          v.x = -Math.abs(v.x);
        } else {
          ball.x = b.x + b.w + ballRadius;
          v.x = Math.abs(v.x);
        }
      } else {
        // Vertical bounce
        if (overlapT < overlapB) {
          ball.y = b.y - ballRadius;
          v.y = -Math.abs(v.y);
        } else {
          ball.y = b.y + b.h + ballRadius;
          v.y = Math.abs(v.y);
        }
      }
      level.removeBrick(b);
      return true; // one brick per step
    }
  }
  return false;
}
