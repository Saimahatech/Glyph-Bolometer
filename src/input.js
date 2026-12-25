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
  canvas.addEventListener("mousedown", (event) => {
    if (state.screen !== SCREEN_MODES.PLAYING) return;
    const pos = toLogicalCanvasCoords(canvas, event.clientX, event.clientY);

    for (const sensor of state.sensors) {
      if (Math.hypot(pos.x - sensor.x, pos.y - sensor.y) <= 30) {
        state.selectedSensorId = sensor.id;
        state.sensor = sensor;
        return;
      }
    }

    for (const node of state.nodes) {
      const dx = pos.x - node.x;
      const dy = pos.y - node.y;
      if (Math.hypot(dx, dy) <= node.radius + 8) {
        state.selectedNodeId = node.id;
        state.drag.activeNodeId = node.id;
        state.drag.offsetX = dx;
        state.drag.offsetY = dy;
        node.railId = null;
        node.connectionStatus = "idle";
        break;
      }
    }
  });

  canvas.addEventListener("mousemove", (event) => {
    const pos = toLogicalCanvasCoords(canvas, event.clientX, event.clientY);
    state.input.mouse.x = pos.x;
    state.input.mouse.y = pos.y;
    state.input.mouse.active = true;
    state.sensor.aimMode = "mouse";

    if (state.drag.activeNodeId !== null) {
      const node = state.nodes.find((n) => n.id === state.drag.activeNodeId);
      if (node) {
        node.x = Math.max(40, Math.min(GAME_CONFIG.logicalWidth - 40, pos.x - state.drag.offsetX));
        node.y = Math.max(40, Math.min(GAME_CONFIG.logicalHeight - 40, pos.y - state.drag.offsetY));
      }
    }
  });

  window.addEventListener("mouseup", () => {
    if (state.drag.activeNodeId !== null) {
      state.drag.activeNodeId = null;
    }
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
    } else if (event.key === "1" || event.key === "2" || event.key === "3" || event.key === "4") {
      state.selectedNodeId = Number(event.key);
    } else if (event.key === "Tab") {
      event.preventDefault();
      const idx = state.sensors.findIndex((s) => s.id === state.selectedSensorId);
      const next = state.sensors[(idx + 1) % state.sensors.length];
      if (next) {
        state.selectedSensorId = next.id;
        state.sensor = next;
      }
    }
  });

  window.addEventListener("keyup", (event) => {
    if (event.key === "ArrowLeft") state.input.keys.left = false;
    else if (event.key === "ArrowRight") state.input.keys.right = false;
    else if (event.key === "ArrowUp") state.input.keys.up = false;
    else if (event.key === "ArrowDown") state.input.keys.down = false;
  });
}
