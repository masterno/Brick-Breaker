import { Container, Graphics } from "pixi.js";
import { LOGICAL_WIDTH } from "./constants";

export type Brick = { g: Graphics; x: number; y: number; w: number; h: number; alive: boolean };

export type LevelApi = {
  layer: Container;
  bricks: Brick[];
  buildBricks: () => void;
  remaining: () => number;
  removeBrick: (b: Brick) => void;
};

export function createLevel(world: Container): LevelApi {
  const layer = new Container();
  world.addChild(layer);

  const bricks: Brick[] = [];
  let remainingCount = 0;

  const buildBricks = () => {
    layer.removeChildren();
    bricks.length = 0;
    const cols = 10;
    const rows = 6;
    const marginX = 16;
    const marginTop = 80;
    const gap = 6;
    const totalGapW = gap * (cols - 1);
    const cellW = Math.floor((LOGICAL_WIDTH - marginX * 2 - totalGapW) / cols);
    const cellH = 28;
    const palette = [
      0xff6b6b, // coral red
      0xf72585, // pink
      0xfee440, // yellow
      0x4cc9f0, // sky blue
      0x64dfdf, // teal
      0xb8f2e6, // mint
    ];
    remainingCount = cols * rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = marginX + c * (cellW + gap);
        const y = marginTop + r * (cellH + gap);
        const color = palette[r % palette.length];
        const g = new Graphics().roundRect(0, 0, cellW, cellH, 6).fill(color);
        g.position.set(x, y);
        layer.addChild(g);
        bricks.push({ g, x, y, w: cellW, h: cellH, alive: true });
      }
    }
  };

  const removeBrick = (b: Brick) => {
    if (!b.alive) return;
    b.alive = false;
    b.g.parent?.removeChild(b.g);
    remainingCount = Math.max(0, remainingCount - 1);
  };

  return {
    layer,
    bricks,
    buildBricks,
    remaining: () => remainingCount,
    removeBrick,
  };
}
