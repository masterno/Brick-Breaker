import { Container, Text } from "pixi.js";
import { LOGICAL_WIDTH } from "../../game/constants";

export type HUDApi = {
  container: Container;
  updateHUD: () => void;
};

export function createHUD(
  world: Container,
  getScore: () => number,
  getLives: () => number,
  getLevel: () => number
): HUDApi {
  const hud = new Container();
  world.addChild(hud);

  const hudMargin = 16;
  const textStyle = { fill: 0xffffff, fontSize: 28 as number, fontFamily: "Inter, Arial, sans-serif" };
  const scoreText = new Text({ text: "Score: 0", style: textStyle });
  scoreText.position.set(hudMargin, hudMargin);
  const livesText = new Text({ text: "Lives: 0", style: textStyle });
  livesText.position.set(LOGICAL_WIDTH / 2 - 60, hudMargin);
  const levelText = new Text({ text: "Level: 0", style: textStyle });
  levelText.position.set(LOGICAL_WIDTH - 180, hudMargin);
  hud.addChild(scoreText, livesText, levelText);

  const updateHUD = () => {
    scoreText.text = `Score: ${getScore()}`;
    livesText.text = `Lives: ${getLives()}`;
    levelText.text = `Level: ${getLevel()}`;
  };

  return { container: hud, updateHUD };
}
