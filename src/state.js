import { GAME_CONFIG } from "./config.js";

export const SCREEN_MODES = {
  START: "start",
  PLAYING: "playing",
  PAUSED: "paused",
  VICTORY: "victory",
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
      activeIntensity: 0,
      accuracy: 100,
      aimSamples: 0,
      aimHits: 0,
      energy: 100,
      maxEnergy: 100,
    },
    mission: {
      timeRemaining: 90,
      useTimer: false,
      score: 0,
      completionAnim: 0,
      section: 1,
      totalSections: 1,
    },
    windActive: false,
    wind: {
      active: false,
      direction: 1, // 1 = East, -1 = West
      strength: 0,
      phaseLabel: "CALM", // "CALM" | "MODERATE" | "STRONG"
      nextPhaseIn: 3,
      gustTimer: 0,
      gustDuration: 9,
    },
    heatSources: [
      { id: 1, x: 280, y: 290, radius: 34, intensity: 0.7, label: "LOW", mapped: false, progress: 0 },
      { id: 2, x: 1000, y: 290, radius: 34, intensity: 1.2, label: "HIGH", mapped: false, progress: 0 },
    ],
    sensor: {
      id: 1,
      x: GAME_CONFIG.logicalWidth * 0.5,
      y: GAME_CONFIG.logicalHeight * 0.72,
      angle: -Math.PI * 0.5,
      targetAngle: -Math.PI * 0.5,
      rotationSpeed: 2.8,
      beamLength: 540,
      effectiveBeamLength: 540,
      aimMode: "mouse",
    },
    sensors: [
      {
        id: 1,
        x: GAME_CONFIG.logicalWidth * 0.5,
        y: GAME_CONFIG.logicalHeight * 0.72,
        angle: -Math.PI * 0.5,
        targetAngle: -Math.PI * 0.5,
        rotationSpeed: 2.8,
        beamLength: 540,
        effectiveBeamLength: 540,
        aimMode: "mouse",
      },
      {
        id: 2,
        x: 210,
        y: 540,
        angle: -Math.PI * 0.35,
        targetAngle: -Math.PI * 0.35,
        rotationSpeed: 3.2,
        beamLength: 390,
        effectiveBeamLength: 390,
        aimMode: "keyboard",
      },
    ],
    selectedSensorId: 1,
    obstacles: [
      { x: 430, y: 310, w: 46, h: 86 },
      { x: 804, y: 310, w: 46, h: 86 },
    ],
    input: {
      mouse: {
        x: GAME_CONFIG.logicalWidth * 0.5,
        y: GAME_CONFIG.logicalHeight * 0.35,
        active: false,
      },
      keys: {
        left: false,
        right: false,
        up: false,
        down: false,
      },
    },
    nodes: [
      {
        id: 1,
        label: "Solaris (+)",
        charge: "positive",
        x: 360,
        y: 340,
        radius: 22,
        aligned: false,
        railId: null,
        connectionStatus: "idle", // "idle" | "valid" | "invalid"
      },
      {
        id: 2,
        label: "Aether (-)",
        charge: "negative",
        x: 920,
        y: 340,
        radius: 22,
        aligned: false,
        railId: null,
        connectionStatus: "idle",
      },
      {
        id: 3,
        label: "Zenith (◈)",
        charge: "neutral",
        x: 640,
        y: 420,
        radius: 22,
        aligned: false,
        railId: null,
        connectionStatus: "idle",
      },
    ],
    selectedNodeId: 1,
    rails: [
      { id: "rail-west", label: "West Obelisk Rail", x1: 280, y1: 190, x2: 280, y2: 390, targetX1: 280, targetY1: 190, targetX2: 280, targetY2: 390, altX1: 220, altY1: 220, altX2: 360, altY2: 360, switched: false, switchAnim: 0, status: "idle" },
      { id: "rail-center", label: "Central Obelisk Rail", x1: 640, y1: 150, x2: 640, y2: 350, targetX1: 640, targetY1: 150, targetX2: 640, targetY2: 350, altX1: 520, altY1: 250, altX2: 760, altY2: 250, switched: false, switchAnim: 0, status: "idle" },
      { id: "rail-east", label: "East Obelisk Rail", x1: 1000, y1: 190, x2: 1000, y2: 390, targetX1: 1000, targetY1: 190, targetX2: 1000, targetY2: 390, altX1: 1060, altY1: 220, altX2: 920, altY2: 360, switched: false, switchAnim: 0, status: "idle" },
    ],
    switches: [
      { id: "sw-west", railId: "rail-west", x: 280, y: 165, radius: 14 },
      { id: "sw-center", railId: "rail-center", x: 640, y: 125, radius: 14 },
      { id: "sw-east", railId: "rail-east", x: 1000, y: 165, radius: 14 },
    ],
    drag: {
      activeNodeId: null,
      offsetX: 0,
      offsetY: 0,
    },
    feedback: {
      message: "Drag radiant nodes onto obelisk rails to etch connections.",
      type: "info", // "info" | "valid" | "invalid"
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

export function loadLevel(state, levelNumber) {
  state.currentLevel = levelNumber;
  state.currentPhase = (levelNumber - 1) * GAME_CONFIG.phasesPerLevel + 1;
  state.bolometer.thermalReading = 0;
  state.bolometer.activeIntensity = 0;
  state.bolometer.accuracy = 100;
  state.bolometer.aimSamples = 0;
  state.bolometer.aimHits = 0;
  state.bolometer.energy = 100;
  state.mission.completionAnim = 0;
  state.mission.score = 0;
  state.drag.activeNodeId = null;

  if (levelNumber >= 5) {
    state.mission.useTimer = true;
    state.mission.timeRemaining = 180;
    state.mission.section = 1;
    state.mission.totalSections = 3;
    state.rails = [
      { id: "nexus-nw", label: "NW Nexus Rail", x1: 160, y1: 150, x2: 300, y2: 290, targetX1: 160, targetY1: 150, targetX2: 300, targetY2: 290, altX1: 140, altY1: 220, altX2: 320, altY2: 220, switched: false, switchAnim: 0, status: "idle" },
      { id: "nexus-ne", label: "NE Nexus Rail", x1: 1120, y1: 150, x2: 980, y2: 290, targetX1: 1120, targetY1: 150, targetX2: 980, targetY2: 290, altX1: 1140, altY1: 220, altX2: 960, altY2: 220, switched: false, switchAnim: 0, status: "idle" },
      { id: "nexus-wm", label: "West Conduit", x1: 390, y1: 160, x2: 390, y2: 330, targetX1: 390, targetY1: 160, targetX2: 390, targetY2: 330, altX1: 330, altY1: 245, altX2: 450, altY2: 245, switched: false, switchAnim: 0, status: "idle" },
      { id: "nexus-em", label: "East Conduit", x1: 890, y1: 160, x2: 890, y2: 330, targetX1: 890, targetY1: 160, targetX2: 890, targetY2: 330, altX1: 830, altY1: 245, altX2: 950, altY2: 245, switched: false, switchAnim: 0, status: "idle" },
      { id: "nexus-core-l", label: "Core Left", x1: 560, y1: 130, x2: 560, y2: 310, targetX1: 560, targetY1: 130, targetX2: 560, targetY2: 310, altX1: 500, altY1: 210, altX2: 620, altY2: 210, switched: false, switchAnim: 0, status: "idle" },
      { id: "nexus-core-r", label: "Core Right", x1: 720, y1: 130, x2: 720, y2: 310, targetX1: 720, targetY1: 130, targetX2: 720, targetY2: 310, altX1: 660, altY1: 210, altX2: 780, altY2: 210, switched: false, switchAnim: 0, status: "idle" },
    ];
    state.switches = [
      { id: "sw-nx-nw", railId: "nexus-nw", x: 160, y: 125, radius: 14 },
      { id: "sw-nx-ne", railId: "nexus-ne", x: 1120, y: 125, radius: 14 },
      { id: "sw-nx-wm", railId: "nexus-wm", x: 390, y: 135, radius: 14 },
      { id: "sw-nx-em", railId: "nexus-em", x: 890, y: 135, radius: 14 },
      { id: "sw-nx-cl", railId: "nexus-core-l", x: 560, y: 105, radius: 14 },
      { id: "sw-nx-cr", railId: "nexus-core-r", x: 720, y: 105, radius: 14 },
    ];
    state.nodes = [
      { id: 1, label: "Solaris (+)", charge: "positive", x: 180, y: 420, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 2, label: "Aether (-)", charge: "negative", x: 1100, y: 420, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 3, label: "Zenith (◈)", charge: "neutral", x: 360, y: 430, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 4, label: "Pyre (✦)", charge: "radiant", x: 920, y: 430, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 5, label: "Umbra (◉)", charge: "void", x: 540, y: 440, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 6, label: "Nexus (❖)", charge: "nexus", x: 740, y: 440, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
    ];
    state.heatSources = [
      { id: 1, x: 230, y: 220, radius: 28, intensity: 0.7, label: "LOW", mapped: false, progress: 0 },
      { id: 2, x: 1050, y: 220, radius: 28, intensity: 0.85, label: "MOD", mapped: false, progress: 0 },
      { id: 3, x: 390, y: 245, radius: 28, intensity: 1.0, label: "MOD", mapped: false, progress: 0 },
      { id: 4, x: 890, y: 245, radius: 28, intensity: 1.15, label: "HIGH", mapped: false, progress: 0 },
      { id: 5, x: 560, y: 180, radius: 30, intensity: 1.3, label: "HIGH", mapped: false, progress: 0 },
      { id: 6, x: 720, y: 180, radius: 30, intensity: 1.5, label: "MAX", mapped: false, progress: 0 },
    ];
    state.obstacles = [
      { x: 320, y: 310, w: 44, h: 76, baseX: 320, vx: 50, range: 55 },
      { x: 916, y: 310, w: 44, h: 76, baseX: 916, vx: -50, range: 55 },
    ];
    state.feedback = {
      message: "Grand Bolometer Nexus: Coordinate all 6 nodes across the final monolith nexus.",
      type: "info",
    };
  } else if (levelNumber === 4) {
    state.mission.section = 1;
    state.mission.totalSections = 1;
    state.windActive = true;
    state.wind.active = true;
    state.wind.direction = 1;
    state.wind.strength = 0.45;
    state.wind.gustTimer = 0;
  } else {
    state.windActive = false;
    state.wind.active = false;
    state.wind.strength = 0;
  }

  if (levelNumber === 2) {
    state.mission.useTimer = true;
    state.mission.timeRemaining = 90;
    state.rails = [
      { id: "chamber-west", label: "West Chamber Rail", x1: 220, y1: 180, x2: 220, y2: 380, status: "idle" },
      { id: "chamber-center", label: "Central Chamber Rail", x1: 640, y1: 160, x2: 640, y2: 360, status: "idle" },
      { id: "chamber-east", label: "East Chamber Rail", x1: 1060, y1: 180, x2: 1060, y2: 380, status: "idle" },
    ];
    state.nodes = [
      { id: 1, label: "Solaris (+)", charge: "positive", x: 320, y: 420, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 2, label: "Aether (-)", charge: "negative", x: 960, y: 420, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 3, label: "Zenith (◈)", charge: "neutral", x: 640, y: 430, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
    ];
    state.heatSources = [
      { id: 1, x: 220, y: 280, radius: 34, intensity: 0.65, label: "LOW", mapped: false, progress: 0 },
      { id: 2, x: 640, y: 250, radius: 34, intensity: 0.95, label: "MOD", mapped: false, progress: 0 },
      { id: 3, x: 1060, y: 280, radius: 34, intensity: 1.3, label: "HIGH", mapped: false, progress: 0 },
    ];
    state.feedback = {
      message: "Echoing Chambers: Connect all 3 nodes to rails and map all 3 heat sources.",
      type: "info",
    };
  } else if (levelNumber >= 4) {
    state.mission.useTimer = true;
    state.mission.timeRemaining = 120;
    state.rails = [
      { id: "wind-nw", label: "NW Dune Rail", x1: 180, y1: 160, x2: 320, y2: 300, targetX1: 180, targetY1: 160, targetX2: 320, targetY2: 300, altX1: 160, altY1: 230, altX2: 340, altY2: 230, switched: false, switchAnim: 0, status: "idle" },
      { id: "wind-ne", label: "NE Dune Rail", x1: 1100, y1: 160, x2: 960, y2: 300, targetX1: 1100, targetY1: 160, targetX2: 960, targetY2: 300, altX1: 1120, altY1: 230, altX2: 940, altY2: 230, switched: false, switchAnim: 0, status: "idle" },
      { id: "wind-west-mid", label: "West Mid Rail", x1: 430, y1: 180, x2: 430, y2: 330, targetX1: 430, targetY1: 180, targetX2: 430, targetY2: 330, altX1: 370, altY1: 255, altX2: 490, altY2: 255, switched: false, switchAnim: 0, status: "idle" },
      { id: "wind-east-mid", label: "East Mid Rail", x1: 850, y1: 180, x2: 850, y2: 330, targetX1: 850, targetY1: 180, targetX2: 850, targetY2: 330, altX1: 790, altY1: 255, altX2: 910, altY2: 255, switched: false, switchAnim: 0, status: "idle" },
      { id: "wind-core", label: "Apex Core Rail", x1: 640, y1: 130, x2: 640, y2: 320, targetX1: 640, targetY1: 130, targetX2: 640, targetY2: 320, altX1: 540, altY1: 210, altX2: 740, altY2: 210, switched: false, switchAnim: 0, status: "idle" },
    ];
    state.switches = [
      { id: "sw-nw", railId: "wind-nw", x: 180, y: 135, radius: 14 },
      { id: "sw-ne", railId: "wind-ne", x: 1100, y: 135, radius: 14 },
      { id: "sw-wm", railId: "wind-west-mid", x: 430, y: 155, radius: 14 },
      { id: "sw-em", railId: "wind-east-mid", x: 850, y: 155, radius: 14 },
      { id: "sw-core", railId: "wind-core", x: 640, y: 105, radius: 14 },
    ];
    state.nodes = [
      { id: 1, label: "Solaris (+)", charge: "positive", x: 220, y: 420, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 2, label: "Aether (-)", charge: "negative", x: 1060, y: 420, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 3, label: "Zenith (◈)", charge: "neutral", x: 430, y: 430, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 4, label: "Pyre (✦)", charge: "radiant", x: 850, y: 430, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 5, label: "Umbra (◉)", charge: "void", x: 640, y: 440, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
    ];
    state.heatSources = [
      { id: 1, x: 250, y: 230, radius: 30, intensity: 0.7, label: "LOW", mapped: false, progress: 0 },
      { id: 2, x: 1030, y: 230, radius: 30, intensity: 0.85, label: "MOD", mapped: false, progress: 0 },
      { id: 3, x: 430, y: 255, radius: 30, intensity: 1.0, label: "MOD", mapped: false, progress: 0 },
      { id: 4, x: 850, y: 255, radius: 30, intensity: 1.2, label: "HIGH", mapped: false, progress: 0 },
      { id: 5, x: 640, y: 170, radius: 32, intensity: 1.45, label: "MAX", mapped: false, progress: 0 },
    ];
    state.obstacles = [
      { x: 350, y: 310, w: 46, h: 78, baseX: 350, vx: 45, range: 60 },
      { x: 880, y: 310, w: 46, h: 78, baseX: 880, vx: -45, range: 60 },
    ];
    state.feedback = {
      message: "Desert Wind Trials: Coordinate 5 nodes, moving sand obstacles, and wind cycles.",
      type: "info",
    };
  } else if (levelNumber >= 3) {
    state.mission.useTimer = true;
    state.mission.timeRemaining = 105;
    state.rails = [
      { id: "sunken-nw", label: "NW Sunken Rail", x1: 200, y1: 160, x2: 340, y2: 300, targetX1: 200, targetY1: 160, targetX2: 340, targetY2: 300, altX1: 180, altY1: 240, altX2: 360, altY2: 240, switched: false, switchAnim: 0, status: "idle" },
      { id: "sunken-ne", label: "NE Sunken Rail", x1: 1080, y1: 160, x2: 940, y2: 300, targetX1: 1080, targetY1: 160, targetX2: 940, targetY2: 300, altX1: 1100, altY1: 240, altX2: 920, altY2: 240, switched: false, switchAnim: 0, status: "idle" },
      { id: "sunken-bridge", label: "Central Bridge Rail", x1: 420, y1: 220, x2: 860, y2: 220, targetX1: 420, targetY1: 220, targetX2: 860, targetY2: 220, altX1: 480, altY1: 150, altX2: 800, altY2: 290, switched: false, switchAnim: 0, status: "idle" },
      { id: "sunken-core", label: "Sunken Core Rail", x1: 640, y1: 140, x2: 640, y2: 340, targetX1: 640, targetY1: 140, targetX2: 640, targetY2: 340, altX1: 540, altY1: 240, altX2: 740, altY2: 240, switched: false, switchAnim: 0, status: "idle" },
    ];
    state.switches = [
      { id: "sw-nw", railId: "sunken-nw", x: 200, y: 135, radius: 14 },
      { id: "sw-ne", railId: "sunken-ne", x: 1080, y: 135, radius: 14 },
      { id: "sw-bridge", railId: "sunken-bridge", x: 420, y: 195, radius: 14 },
      { id: "sw-core", railId: "sunken-core", x: 640, y: 115, radius: 14 },
    ];
    state.nodes = [
      { id: 1, label: "Solaris (+)", charge: "positive", x: 260, y: 420, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 2, label: "Aether (-)", charge: "negative", x: 1020, y: 420, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 3, label: "Zenith (◈)", charge: "neutral", x: 520, y: 430, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 4, label: "Pyre (✦)", charge: "radiant", x: 760, y: 430, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
    ];
    state.heatSources = [
      { id: 1, x: 270, y: 230, radius: 32, intensity: 0.7, label: "LOW", mapped: false, progress: 0 },
      { id: 2, x: 1010, y: 230, radius: 32, intensity: 0.95, label: "MOD", mapped: false, progress: 0 },
      { id: 3, x: 520, y: 220, radius: 32, intensity: 1.15, label: "HIGH", mapped: false, progress: 0 },
      { id: 4, x: 640, y: 170, radius: 32, intensity: 1.4, label: "MAX", mapped: false, progress: 0 },
    ];
    state.feedback = {
      message: "Sunken Obelisks: Connect all 4 nodes to interconnected rails and map 4 heat sources.",
      type: "info",
    };
  } else {
    state.mission.useTimer = false;
    state.rails = [
      { id: "rail-west", label: "West Obelisk Rail", x1: 280, y1: 190, x2: 280, y2: 390, status: "idle" },
      { id: "rail-center", label: "Central Obelisk Rail", x1: 640, y1: 150, x2: 640, y2: 350, status: "idle" },
      { id: "rail-east", label: "East Obelisk Rail", x1: 1000, y1: 190, x2: 1000, y2: 390, status: "idle" },
    ];
    state.nodes = [
      { id: 1, label: "Solaris (+)", charge: "positive", x: 360, y: 340, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 2, label: "Aether (-)", charge: "negative", x: 920, y: 340, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
      { id: 3, label: "Zenith (◈)", charge: "neutral", x: 640, y: 420, radius: 22, aligned: false, railId: null, connectionStatus: "idle" },
    ];
    state.heatSources = [
      { id: 1, x: 280, y: 290, radius: 34, intensity: 0.7, label: "LOW", mapped: false, progress: 0 },
      { id: 2, x: 1000, y: 290, radius: 34, intensity: 1.2, label: "HIGH", mapped: false, progress: 0 },
    ];
    state.feedback = {
      message: "Drag radiant nodes onto obelisk rails to etch connections.",
      type: "info",
    };
  }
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
