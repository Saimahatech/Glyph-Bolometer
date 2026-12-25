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

function toggleRailSwitch(state, railId) {
  const rail = state.rails.find((r) => r.id === railId);
  if (!rail || rail.altX1 === undefined) return;

  if (rail.baseX1 === undefined) {
    rail.baseX1 = rail.x1;
    rail.baseY1 = rail.y1;
    rail.baseX2 = rail.x2;
    rail.baseY2 = rail.y2;
  }

  rail.switched = !rail.switched;
  rail.switchAnim = 1;
  rail.targetX1 = rail.switched ? rail.altX1 : rail.baseX1;
  rail.targetY1 = rail.switched ? rail.altY1 : rail.baseY1;
  rail.targetX2 = rail.switched ? rail.altX2 : rail.baseX2;
  rail.targetY2 = rail.switched ? rail.altY2 : rail.baseY2;
}

export function setupInput(canvas, state) {
  canvas.addEventListener("mousedown", (event) => {
    if (state.screen !== SCREEN_MODES.PLAYING) return;
    const pos = toLogicalCanvasCoords(canvas, event.clientX, event.clientY);

    for (const sw of state.switches || []) {
      if (Math.hypot(pos.x - sw.x, pos.y - sw.y) <= sw.radius + 6) {
        toggleRailSwitch(state, sw.railId);
        return;
      }
    }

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
    } else if (["1", "2", "3", "4", "5", "6"].includes(event.key)) {
      state.selectedNodeId = Number(event.key);
    } else if (event.key === "Tab") {
      event.preventDefault();
      const idx = state.sensors.findIndex((s) => s.id === state.selectedSensorId);
      const next = state.sensors[(idx + 1) % state.sensors.length];
      if (next) {
        state.selectedSensorId = next.id;
        state.sensor = next;
      }
    } else if (event.key === "r" || event.key === "R") {
      const firstRail = state.rails[0];
      if (firstRail) toggleRailSwitch(state, firstRail.id);
    } else if (event.key === "=" || event.key === "+") {
      state.sensor.beamLength = Math.min(640, state.sensor.beamLength + 30);
    } else if (event.key === "-" || event.key === "_") {
      state.sensor.beamLength = Math.max(240, state.sensor.beamLength - 30);
    }
  });

  window.addEventListener("keyup", (event) => {
    if (event.key === "ArrowLeft") state.input.keys.left = false;
    else if (event.key === "ArrowRight") state.input.keys.right = false;
    else if (event.key === "ArrowUp") state.input.keys.up = false;
    else if (event.key === "ArrowDown") state.input.keys.down = false;
  });
}
