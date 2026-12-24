import { GAME_CONFIG } from "./config.js";
import { createInitialState, SCREEN_MODES, startGame } from "./state.js";
import { renderCourtScene } from "./renderer.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const startScreenEl = document.getElementById("start-screen");
const startButtonEl = document.getElementById("start-button");
const hudLevelEl = document.getElementById("hud-level");
const hudPhaseEl = document.getElementById("hud-phase");

const gameState = createInitialState();
let lastTimestamp = 0;

function updateSimulation(dt) {
  gameState.elapsedTime += dt;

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
  hudLevelEl.textContent = `Level ${gameState.currentLevel} / ${gameState.totalLevels}`;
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

startButtonEl.addEventListener("click", handleStart);
window.addEventListener("keydown", (event) => {
  if (
    gameState.screen === SCREEN_MODES.START &&
    (event.key === "Enter" || event.key === " ")
  ) {
    event.preventDefault();
    handleStart();
  }
});

syncHud();
requestAnimationFrame(gameLoop);
