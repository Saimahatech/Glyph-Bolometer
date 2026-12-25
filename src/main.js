import { GAME_CONFIG, LEVEL_DEFINITIONS } from "./config.js";
import { createInitialState, loadLevel, SCREEN_MODES, startGame } from "./state.js";
import { renderCourtScene } from "./renderer.js";
import { setupInput } from "./input.js";
import { updateBolometerSystem } from "./bolometer.js";
import { audioManager } from "./audio.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const startScreenEl = document.getElementById("start-screen");
const startButtonEl = document.getElementById("start-button");
const openLevelsBtn = document.getElementById("open-levels-button");
const closeLevelsBtn = document.getElementById("close-levels-button");
const levelSelectEl = document.getElementById("level-select-screen");
const levelGridEl = document.getElementById("level-grid");
const pauseScreenEl = document.getElementById("pause-screen");
const resumeBtn = document.getElementById("resume-button");
const pauseRestartBtn = document.getElementById("pause-restart-button");
const pauseMenuBtn = document.getElementById("pause-menu-button");
const loseScreenEl = document.getElementById("lose-screen");
const loseReplayBtn = document.getElementById("lose-replay-button");
const loseMenuBtn = document.getElementById("lose-menu-button");
const hudAudioBtn = document.getElementById("hud-audio");
const hudPauseBtn = document.getElementById("hud-pause");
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

function rayRectDistance(ox, oy, dx, dy, rect, maxDist) {
  let tmin = 0;
  let tmax = maxDist;

  if (Math.abs(dx) < 1e-6) {
    if (ox < rect.x || ox > rect.x + rect.w) return maxDist;
  } else {
    const invD = 1 / dx;
    let t1 = (rect.x - ox) * invD;
    let t2 = (rect.x + rect.w - ox) * invD;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return maxDist;
  }

  if (Math.abs(dy) < 1e-6) {
    if (oy < rect.y || oy > rect.y + rect.h) return maxDist;
  } else {
    const invD = 1 / dy;
    let t1 = (rect.y - oy) * invD;
    let t2 = (rect.y + rect.h - oy) * invD;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return maxDist;
  }

  return tmin > 0 ? tmin : maxDist;
}

function updateSensorAiming(dt) {
  const { input, sensors, obstacles } = gameState;
  const activeSensor = sensors.find((s) => s.id === gameState.selectedSensorId) || gameState.sensor;
  gameState.sensor = activeSensor;

  if (activeSensor.aimMode === "mouse" && input.mouse.active) {
    activeSensor.targetAngle = Math.atan2(
      input.mouse.y - activeSensor.y,
      input.mouse.x - activeSensor.x
    );
  } else if (activeSensor.aimMode === "keyboard") {
    let rotateDir = 0;
    if (input.keys.left || input.keys.up) rotateDir -= 1;
    if (input.keys.right || input.keys.down) rotateDir += 1;
    activeSensor.targetAngle += rotateDir * activeSensor.rotationSpeed * dt;
  }

  for (const s of sensors) {
    s.angle = lerpAngle(s.angle, s.targetAngle, 14 * dt);
    const dx = Math.cos(s.angle);
    const dy = Math.sin(s.angle);
    let minDist = s.beamLength;
    for (const obs of obstacles) {
      const hitDist = rayRectDistance(s.x, s.y, dx, dy, obs, s.beamLength);
      if (hitDist < minDist) minDist = hitDist;
    }
    s.effectiveBeamLength = minDist;
  }

  // Check if any sensor's unblocked aiming beam points toward each bolometer node
  for (const node of gameState.nodes) {
    node.aligned = false;
    for (const s of sensors) {
      const dirX = Math.cos(s.angle);
      const dirY = Math.sin(s.angle);
      const toNodeX = node.x - s.x;
      const toNodeY = node.y - s.y;
      const proj = toNodeX * dirX + toNodeY * dirY;
      if (proj > 0 && proj <= s.effectiveBeamLength) {
        const perpDist = Math.abs(toNodeX * dirY - toNodeY * dirX);
        if (perpDist <= node.radius) {
          node.aligned = true;
          break;
        }
      }
    }
  }
}

function updateWindSimulation(dt) {
  const { wind, sensors } = gameState;
  if (!wind.active) return;

  wind.gustTimer += dt;
  if (wind.gustTimer >= wind.gustDuration) {
    wind.gustTimer = 0;
    wind.direction *= -1;
  }

  const prevPhase = wind.phaseLabel;
  const stageLen = wind.gustDuration / 3;
  if (wind.gustTimer < stageLen) {
    wind.phaseLabel = "CALM";
    wind.strength = 0.1;
    wind.nextPhaseIn = Math.ceil(stageLen - wind.gustTimer);
  } else if (wind.gustTimer < stageLen * 2) {
    wind.phaseLabel = "MODERATE";
    wind.strength = 0.55;
    wind.nextPhaseIn = Math.ceil(stageLen * 2 - wind.gustTimer);
  } else {
    wind.phaseLabel = "STRONG";
    wind.strength = 0.95;
    wind.nextPhaseIn = Math.ceil(wind.gustDuration - wind.gustTimer);
  }

  // Temporary sensor instability during strong wind + recovery feedback
  const isStrong = wind.phaseLabel === "STRONG";
  gameState.bolometer.stability = isStrong ? 0.45 : 1;
  if (prevPhase === "STRONG" && !isStrong) {
    gameState.feedback = {
      message: "STABILIZED: Wind subsided — sensor precision restored.",
      type: "valid",
    };
  }

  // Wind subtly drifts sensor aiming (and adds jitter during strong gusts)
  for (const s of sensors) {
    s.targetAngle += wind.direction * wind.strength * 0.18 * dt;
    if (isStrong) {
      s.angle += Math.sin(gameState.elapsedTime * 24 + s.id) * 0.012;
    }
  }

  // Move sand obstacles
  for (const obs of gameState.obstacles) {
    if (obs.vx) {
      obs.x += obs.vx * dt;
      if (Math.abs(obs.x - obs.baseX) >= obs.range) {
        obs.vx *= -1;
      }
    }
  }
}

function updateSimulation(dt) {
  gameState.elapsedTime += dt;

  if (gameState.screen === SCREEN_MODES.PLAYING) {
    for (const rail of gameState.rails) {
      if (rail.targetX1 !== undefined) {
        const speed = 10 * dt;
        rail.x1 += (rail.targetX1 - rail.x1) * speed;
        rail.y1 += (rail.targetY1 - rail.y1) * speed;
        rail.x2 += (rail.targetX2 - rail.x2) * speed;
        rail.y2 += (rail.targetY2 - rail.y2) * speed;
      }
      if (rail.switchAnim > 0) {
        rail.switchAnim = Math.max(0, rail.switchAnim - dt * 2.5);
      }
    }
    updateWindSimulation(dt);
    updateSensorAiming(dt);
    updateBolometerSystem(gameState, dt);

    if (gameState.mission.useTimer && (gameState.mission.timeRemaining <= 0 || gameState.bolometer.energy <= 0)) {
      gameState.screen = SCREEN_MODES.PAUSED;
      audioManager.playLose();
      loseScreenEl.classList.remove("is-hidden");
    }

    if (gameState.screen === SCREEN_MODES.VICTORY) {
      audioManager.playVictory();
      const victoryTitleEl = document.getElementById("victory-title");
      if (gameState.currentLevel >= 5) {
        victoryTitleEl.textContent = "Grand Bolometer Nexus Mastered";
        nextLevelButtonEl.textContent = "Play Again from Level 1";
      } else if (gameState.currentLevel === 4) {
        victoryTitleEl.textContent = "Desert Wind Trials Mastered";
        nextLevelButtonEl.textContent = "Enter Level 5";
      } else if (gameState.currentLevel === 3) {
        victoryTitleEl.textContent = "Sunken Obelisks Mastered";
        nextLevelButtonEl.textContent = "Enter Level 4";
      } else if (gameState.currentLevel === 2) {
        victoryTitleEl.textContent = "Echoing Chambers Mastered";
        nextLevelButtonEl.textContent = "Enter Level 3: Sunken Obelisks";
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
  const windDrift = gameState.wind.active ? gameState.wind.direction * gameState.wind.strength * 240 : 0;
  for (const particle of gameState.environment.ambientParticles) {
    particle.y += particle.speedY * dt;
    particle.x += (particle.driftX + windDrift) * dt;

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
  const next = gameState.currentLevel >= gameState.totalLevels ? 1 : gameState.currentLevel + 1;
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

function togglePause() {
  if (gameState.screen === SCREEN_MODES.PLAYING) {
    gameState.screen = SCREEN_MODES.PAUSED;
    pauseScreenEl.classList.remove("is-hidden");
  } else if (gameState.screen === SCREEN_MODES.PAUSED) {
    gameState.screen = SCREEN_MODES.PLAYING;
    pauseScreenEl.classList.add("is-hidden");
  }
}

function showMainMenu() {
  gameState = createInitialState();
  setupInput(canvas, gameState);
  pauseScreenEl.classList.add("is-hidden");
  victoryScreenEl.classList.add("is-hidden");
  loseScreenEl.classList.add("is-hidden");
  levelSelectEl.classList.add("is-hidden");
  startScreenEl.classList.remove("is-hidden");
  syncHud();
}

function buildLevelSelect() {
  levelGridEl.innerHTML = "";
  for (const def of LEVEL_DEFINITIONS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "level-btn";
    btn.innerHTML = `<span>Level ${def.level}: ${def.name}</span><span>Phases ${def.phaseRange[0]}–${def.phaseRange[1]}</span>`;
    btn.addEventListener("click", () => {
      gameState = createInitialState();
      loadLevel(gameState, def.level);
      startGame(gameState);
      setupInput(canvas, gameState);
      levelSelectEl.classList.add("is-hidden");
      startScreenEl.classList.add("is-hidden");
      syncHud();
    });
    levelGridEl.appendChild(btn);
  }
}

startButtonEl.addEventListener("click", handleStart);
nextLevelButtonEl.addEventListener("click", handleNextLevel);
replayButtonEl.addEventListener("click", handleReplay);
openLevelsBtn.addEventListener("click", () => {
  buildLevelSelect();
  levelSelectEl.classList.remove("is-hidden");
});
closeLevelsBtn.addEventListener("click", () => levelSelectEl.classList.add("is-hidden"));
hudPauseBtn.addEventListener("click", togglePause);
resumeBtn.addEventListener("click", togglePause);
pauseRestartBtn.addEventListener("click", () => {
  pauseScreenEl.classList.add("is-hidden");
  handleReplay();
});
pauseMenuBtn.addEventListener("click", showMainMenu);
loseReplayBtn.addEventListener("click", () => {
  loseScreenEl.classList.add("is-hidden");
  handleReplay();
});
loseMenuBtn.addEventListener("click", showMainMenu);
hudAudioBtn.addEventListener("click", () => {
  const playing = audioManager.toggleMusic();
  hudAudioBtn.textContent = playing ? "Music: On" : "Music: Off";
});

window.addEventListener("keydown", (event) => {
  if (
    gameState.screen === SCREEN_MODES.START &&
    (event.key === "Enter" || event.key === " ")
  ) {
    event.preventDefault();
    handleStart();
  } else if (event.key === "p" || event.key === "P" || event.key === "Escape") {
    if (gameState.screen === SCREEN_MODES.PLAYING || gameState.screen === SCREEN_MODES.PAUSED) {
      togglePause();
    }
  }
});

setupInput(canvas, gameState);
syncHud();
requestAnimationFrame(gameLoop);
