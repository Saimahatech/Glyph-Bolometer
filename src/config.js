export const GAME_CONFIG = {
  title: "G1499 Glyph Bolometer",
  logicalWidth: 1280,
  logicalHeight: 720,
  totalLevels: 5,
  phasesPerLevel: 4,
  totalPhases: 20,
  palette: {
    skyTop: "#1a130e",
    skyBottom: "#2f2319",
    sandLight: "#d9b98b",
    sandMid: "#b38c5a",
    sandDark: "#6b4f31",
    stoneShadow: "#140f0b",
    glyphAmber: "#f4a236",
    glyphCyan: "#59d0c6",
  },
};

const LEVEL_NAMES = [
  "Monolith Court",
  "Echoing Chambers",
  "Sunken Obelisks",
  "Desert Wind Trials",
  "Grand Bolometer Nexus",
];

export const LEVEL_DEFINITIONS = Array.from(
  { length: GAME_CONFIG.totalLevels },
  (_, index) => {
    const levelNumber = index + 1;
    const startPhase = index * GAME_CONFIG.phasesPerLevel + 1;
    const endPhase = startPhase + GAME_CONFIG.phasesPerLevel - 1;
    return {
      level: levelNumber,
      name: LEVEL_NAMES[index] || `Court ${levelNumber}`,
      phaseRange: [startPhase, endPhase],
    };
  }
);
