import { GAME_CONFIG } from "./config.js";
import { SCREEN_MODES } from "./state.js";

export function toLogicalCanvasCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    return { x: GAME_CONFIG.logicalWidth * 0.5, y: GAME_CONFIG.logicalHeight * 0.5 };
  }
  const scaleX = GAME_CONFIG.logicalWidth / rect.width;
  const scaleY = GAME_CONFIG.logicalHeight / rect.height;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

export function setupInput(canvas, state) {
  canvas.addEventListener("mousemove", (event) => {
    const pos = toLogicalCanvasCoords(canvas, event.clientX, event.clientY);
    state.input.mouse.x = pos.x;
    state.input.mouse.y = pos.y;
    state.input.mouse.active = true;
    state.sensor.aimMode = "mouse";
  });

  canvas.addEventListener("mouseleave", () => {
    state.input.mouse.active = false;
  });

  window.addEventListener("keydown", (event) => {
    if (state.screen !== SCREEN_MODES.PLAYING) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      state.input.keys.left = true;
      state.sensor.aimMode = "keyboard";
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      state.input.keys.right = true;
      state.sensor.aimMode = "keyboard";
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      state.input.keys.up = true;
      state.sensor.aimMode = "keyboard";
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      state.input.keys.down = true;
      state.sensor.aimMode = "keyboard";
    }
  });

  window.addEventListener("keyup", (event) => {
    if (event.key === "ArrowLeft") state.input.keys.left = false;
    else if (event.key === "ArrowRight") state.input.keys.right = false;
    else if (event.key === "ArrowUp") state.input.keys.up = false;
    else if (event.key === "ArrowDown") state.input.keys.down = false;
  });
}
