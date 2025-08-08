import type { GameState } from "./state";

export type InputApi = { detach: () => void };

export function attachInput(opts: {
  canvas: HTMLCanvasElement;
  pointerLockedRef: { current: boolean };
  getState: () => GameState;
  setState: (s: GameState) => void;
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onOverlayChange: () => void;
  launchBall: () => void;
  movePaddleTo: (x: number) => void;
  addPaddleDX: (dxLogical: number) => void;
  pointerToWorldX: (clientX: number) => number;
  attachedRef: { current: boolean };
  setLeftHeld: (v: boolean) => void;
  setRightHeld: (v: boolean) => void;
  getScale: () => number;
}): InputApi {
  const {
    canvas,
    pointerLockedRef,
    getState,
    setState,
    onStart,
    onResume,
    onRestart,
    onOverlayChange,
    launchBall,
    movePaddleTo,
    addPaddleDX,
    pointerToWorldX,
    attachedRef,
    setLeftHeld,
    setRightHeld,
    getScale,
  } = opts;

  const isLocked = () => document.pointerLockElement === canvas;
  const requestLock = () => {
    canvas.requestPointerLock?.();
  };

  let dragging = false;

  const onPointerLockChange = () => {
    pointerLockedRef.current = isLocked();
    if (pointerLockedRef.current) dragging = false; // stop drag when lock acquired
  };
  const onPointerLockError = () => {
    pointerLockedRef.current = false;
  };

  const onPointerDown = (e: PointerEvent) => {
    const state = getState();
    if (state === "menu") {
      if (!isLocked()) requestLock();
      setState("playing");
      onOverlayChange();
      onStart();
      return;
    }
    if (state === "paused") {
      setState("playing");
      onOverlayChange();
      onResume();
      return;
    }
    if (state === "gameover") {
      onRestart();
      setState("playing");
      onOverlayChange();
      return;
    }

    if (!isLocked()) {
      requestLock();
      return;
    }
    dragging = true;
    if (attachedRef.current && (e.button === 0 || e.button === -1)) {
      launchBall();
    }
    const x = pointerToWorldX(e.clientX);
    movePaddleTo(x);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!dragging || pointerLockedRef.current) return;
    const x = pointerToWorldX(e.clientX);
    movePaddleTo(x);
  };
  const onPointerUp = () => {
    dragging = false;
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!pointerLockedRef.current) return;
    const dxLogical = (e.movementX || 0) / (getScale() || 1);
    addPaddleDX(dxLogical);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "a") setLeftHeld(true);
    if (e.key === "ArrowRight" || e.key === "d") setRightHeld(true);
    if (e.key === " " || e.code === "Space") launchBall();
    if (e.key === "Enter") {
      const st = getState();
      if (st === "menu" || st === "gameover") {
        if (st === "gameover") onRestart();
        setState("playing");
        onOverlayChange();
        onStart();
      }
    }
    if (e.key.toLowerCase() === "p") {
      const st = getState();
      if (st === "playing") {
        setState("paused");
        onOverlayChange();
      } else if (st === "paused") {
        setState("playing");
        onOverlayChange();
      }
    }
    if (e.key.toLowerCase() === "r") {
      onRestart();
      setState("playing");
      onOverlayChange();
    }
  };

  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "a") setLeftHeld(false);
    if (e.key === "ArrowRight" || e.key === "d") setRightHeld(false);
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointermove", onPointerMove);
  window.addEventListener("mousemove", onMouseMove);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  document.addEventListener("pointerlockchange", onPointerLockChange);
  document.addEventListener("pointerlockerror", onPointerLockError);

  onPointerLockChange();

  return {
    detach: () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      document.removeEventListener("pointerlockerror", onPointerLockError);
    },
  };
}
