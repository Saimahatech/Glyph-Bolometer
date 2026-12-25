import { GAME_CONFIG, LEVEL_DEFINITIONS } from "./config.js";
import { createInitialState, loadLevel, SCREEN_MODES, startGame } from "./state.js";
import { renderCourtScene } from "./renderer.js";
import { setupInput } from "./input.js";
import { updateBolometerSystem } from "./bolometer.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const startScreenEl = document.getElementById("start-screen");
const startButtonEl = document.getElementById("start-button");
const victoryScreenEl = document.getElementById("victory-screen");
const nextLevelButtonEl = document.getElementById("next-level-button");
const replayButtonEl = document.getElementById("replay-button");
const hudLevelEl = document.getElementById("hud-level");
const hudPhaseEl = document.getElementById("hud-phase");

let gameState = createInitialState();
let lastTimestamp = 0;

function lerpAngle(current, target, factor) {
  const diff = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + diff * Math.min(1, factor);
}

function updateSensorAiming(dt) {
  const { sensor, input } = gameState;

  if (sensor.aimMode === "mouse" && input.mouse.active) {
    sensor.targetAngle = Math.atan2(
      input.mouse.y - sensor.y,
      input.mouse.x - sensor.x
    );
  } else if (sensor.aimMode === "keyboard") {
    let rotateDir = 0;
    if (input.keys.left || input.keys.up) rotateDir -= 1;
    if (input.keys.right || input.keys.down) rotateDir += 1;
    sensor.targetAngle += rotateDir * sensor.rotationSpeed * dt;
  }

  sensor.angle = lerpAngle(sensor.angle, sensor.targetAngle, 14 * dt);

  // Check if aiming beam points toward any bolometer node
  const dirX = Math.cos(sensor.angle);
  const dirY = Math.sin(sensor.angle);
  for (const node of gameState.nodes) {
    const toNodeX = node.x - sensor.x;
    const toNodeY = node.y - sensor.y;
    const proj = toNodeX * dirX + toNodeY * dirY;
    if (proj > 0 && proj <= sensor.beamLength) {
      const perpDist = Math.abs(toNodeX * dirY - toNodeY * dirX);
      node.aligned = perpDist <= node.radius;
    } else {
      node.aligned = false;
    }
  }
}

function updateSimulation(dt) {
  gameState.elapsedTime += dt;

  if (gameState.screen === SCREEN_MODES.PLAYING) {
    updateSensorAiming(dt);
    updateBolometerSystem(gameState, dt);
    if (gameState.screen === SCREEN_MODES.VICTORY) {
      const victoryTitleEl = document.getElementById("victory-title");
      if (gameState.currentLevel === 2) {
        victoryTitleEl.textContent = "Echoing Chambers Mastered";
        nextLevelButtonEl.textContent = "Enter Level 3";
      } else {
        victoryTitleEl.textContent = "Sandstone Court Mapped";
        nextLevelButtonEl.textContent = "Enter Level 2: Echoing Chambers";
      }
      victoryScreenEl.classList.remove("is-hidden");
    }
  } else if (gameState.screen === SCREEN_MODES.VICTORY && gameState.mission.completionAnim > 0) {
    gameState.mission.completionAnim = Math.min(1, gameState.mission.completionAnim + dt * 0.9);
  }

  const { logicalWidth, logicalHeight } = GAME_CONFIG;
  for (const particle of gameState.environment.ambientParticles) {
    particle.y += particle.speedY * dt;
    particle.x += particle.driftX * dt;

    if (particle.y < -10) {
      particle.y = logicalHeight + 10;
    }
    if (particle.x < -10) {
      particle.x = logicalWidth + 10;
    } else if (particle.x > logicalWidth + 10) {
      particle.x = -10;
    }
  }
}

function syncHud() {
  const def = LEVEL_DEFINITIONS[gameState.currentLevel - 1];
  const levelName = def ? ` — ${def.name}` : "";
  hudLevelEl.textContent = `Level ${gameState.currentLevel} / ${gameState.totalLevels}${levelName}`;
  hudPhaseEl.textContent = `Phase ${gameState.currentPhase} / ${gameState.totalPhases}`;
}

function handleStart() {
  if (gameState.screen !== SCREEN_MODES.START) return;
  startGame(gameState);
  startScreenEl.classList.add("is-hidden");
  syncHud();
}

function gameLoop(timestamp) {
  if (!lastTimestamp) lastTimestamp = timestamp;
  const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
  lastTimestamp = timestamp;

  updateSimulation(dt);
  renderCourtScene(ctx, gameState);

  requestAnimationFrame(gameLoop);
}

function handleNextLevel() {
  const next = Math.min(gameState.totalLevels, gameState.currentLevel + 1);
  loadLevel(gameState, next);
  startGame(gameState);
  victoryScreenEl.classList.add("is-hidden");
  syncHud();
}

function handleReplay() {
  const current = gameState.currentLevel;
  gameState = createInitialState();
  loadLevel(gameState, current);
  startGame(gameState);
  victoryScreenEl.classList.add("is-hidden");
  setupInput(canvas, gameState);
  syncHud();
}

startButtonEl.addEventListener("click", handleStart);
nextLevelButtonEl.addEventListener("click", handleNextLevel);
replayButtonEl.addEventListener("click", handleReplay);
window.addEventListener("keydown", (event) => {
  if (
    gameState.screen === SCREEN_MODES.START &&
    (event.key === "Enter" || event.key === " ")
  ) {
    event.preventDefault();
    handleStart();
  }
});

setupInput(canvas, gameState);
syncHud();
requestAnimationFrame(gameLoop);
