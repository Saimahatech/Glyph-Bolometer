import { GAME_CONFIG } from "./config.js";

export const SCREEN_MODES = {
  START: "start",
  PLAYING: "playing",
  PAUSED: "paused",
};

export function createInitialState() {
  return {
    screen: SCREEN_MODES.START,
    currentLevel: 1,
    currentPhase: 1,
    totalLevels: GAME_CONFIG.totalLevels,
    totalPhases: GAME_CONFIG.totalPhases,
    elapsedTime: 0,
    bolometer: {
      thermalReading: 0,
      targetReading: 100,
      stability: 1,
    },
    environment: {
      ambientParticles: createAmbientParticles(28),
    },
  };
}

function createAmbientParticles(count) {
  return Array.from({ length: count }, (_, i) => ({
    x: ((i * 197) % GAME_CONFIG.logicalWidth),
    y: ((i * 131) % GAME_CONFIG.logicalHeight),
    radius: 1 + (i % 3) * 0.7,
    speedY: -8 - (i % 5) * 3,
    driftX: (i % 2 === 0 ? 1 : -1) * (3 + (i % 4)),
    alpha: 0.2 + (i % 5) * 0.08,
  }));
}

export function startGame(state) {
  state.screen = SCREEN_MODES.PLAYING;
}

export function advancePhase(state) {
  if (state.currentPhase < state.totalPhases) {
    state.currentPhase += 1;
    state.currentLevel = Math.ceil(state.currentPhase / GAME_CONFIG.phasesPerLevel);
  }
}
