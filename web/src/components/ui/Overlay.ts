import { Container, Graphics, Text } from "pixi.js";
import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from "../../game/constants";
import type { GameState } from "../../game/state";

export type OverlayApi = {
  container: Container;
  updateOverlay: () => void;
};

export function createOverlay(
  world: Container,
  getState: () => GameState,
  getScore: () => number,
  getLevel: () => number
): OverlayApi {
  const overlay = new Container();
  world.addChild(overlay);

  const buildPanel = (title: string, lines: string[]) => {
    overlay.removeChildren();
    const bg = new Graphics().rect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT).fill(0x000000, 0.6);
    overlay.addChild(bg);

    const cardW = Math.min(560, LOGICAL_WIDTH - 64);
    const cardH = 280;
    const cardX = (LOGICAL_WIDTH - cardW) / 2;
    const cardY = LOGICAL_HEIGHT * 0.28;
    const card = new Graphics()
      .roundRect(cardX, cardY, cardW, cardH, 16)
      .fill(0x0e0e14)
      .stroke({ color: 0x4cc9f0, width: 2, alpha: 0.9 });
    overlay.addChild(card);

    const accent = new Graphics().roundRect(cardX, cardY, cardW, 8, 8).fill(0xf72585);
    overlay.addChild(accent);

    const titleText = new Text({
      text: title,
      style: { fill: 0xffffff, fontSize: 44 as number, letterSpacing: 1.5, fontFamily: "Inter, Arial, sans-serif" },
    });
    titleText.anchor.set(0.5, 0.5);
    titleText.position.set(LOGICAL_WIDTH / 2, cardY + 72);
    overlay.addChild(titleText);

    let y = cardY + 120;
    for (const ln of lines) {
      const t = new Text({ text: ln, style: { fill: 0xaad4ff, fontSize: 22 as number, fontFamily: "Inter, Arial, sans-serif" } });
      t.anchor.set(0.5, 0);
      t.position.set(LOGICAL_WIDTH / 2, y);
      overlay.addChild(t);
      y += 32;
    }
  };

  const updateOverlay = () => {
    const state = getState();
    if (state === "playing") {
      overlay.visible = false;
      overlay.removeChildren();
      return;
    }
    overlay.visible = true;
    if (state === "menu") {
      buildPanel("BRICK BREAKER", [
        "Click or Press Enter to Start",
        "Move: mouse or A/D / Arrows",
        "Launch: Click/Space  •  Pause: P",
      ]);
    } else if (state === "paused") {
      buildPanel("Paused", ["Click or Press P to Resume", "Press R to Restart"]);
    } else if (state === "gameover") {
      buildPanel("Game Over", [
        `Score: ${getScore()}   •   Level: ${getLevel()}`,
        "Click, Press Enter or R to Restart",
      ]);
    }
  };

  return { container: overlay, updateOverlay };
}
