function closestPointOnSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return { x: x1, y: y1, dist: Math.hypot(px - x1, py - y1) };
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return { x: cx, y: cy, dist: Math.hypot(px - cx, py - cy) };
}

export function updateBolometerSystem(state, dt = 0.016) {
  const { nodes, rails, drag, heatSources } = state;

  // 1. Pairwise node-to-node collision separation for all nodes
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i];
      const b = nodes[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = a.radius + b.radius + 6;
      if (dist < minDist && dist > 0.001) {
        const overlap = (minDist - dist) * 0.5;
        const nx = dx / dist;
        const ny = dy / dist;
        if (drag.activeNodeId !== a.id) {
          a.x -= nx * overlap;
          a.y -= ny * overlap;
        }
        if (drag.activeNodeId !== b.id) {
          b.x += nx * overlap;
          b.y += ny * overlap;
        }
      }
    }
  }

  // Reset rail statuses
  for (const rail of rails) {
    rail.status = "idle";
  }

  let hasInvalid = false;
  let validCount = 0;

  // 2. Check rail proximity, snapping, and same-charge conflict
  for (const node of nodes) {
    node.connectionStatus = "idle";
    let nearestRail = null;
    let nearestHit = null;

    for (const rail of rails) {
      const hit = closestPointOnSegment(node.x, node.y, rail.x1, rail.y1, rail.x2, rail.y2);
      if (hit.dist <= node.radius + 14 && (!nearestHit || hit.dist < nearestHit.dist)) {
        nearestRail = rail;
        nearestHit = hit;
      }
    }

    if (nearestRail && nearestHit) {
      const sameChargeConflict = nodes.some(
        (other) =>
          other.id !== node.id &&
          other.charge === node.charge &&
          (other.railId === nearestRail.id ||
            closestPointOnSegment(
              other.x,
              other.y,
              nearestRail.x1,
              nearestRail.y1,
              nearestRail.x2,
              nearestRail.y2
            ).dist <=
              other.radius + 14)
      );

      if (sameChargeConflict) {
        node.connectionStatus = "invalid";
        node.railId = null;
        nearestRail.status = "invalid";
        hasInvalid = true;
      } else {
        if (drag.activeNodeId !== node.id) {
          node.x = nearestHit.x;
          node.y = nearestHit.y;
        }
        node.railId = nearestRail.id;
        node.connectionStatus = "valid";
        nearestRail.status = "valid";
        validCount += 1;
      }
    } else {
      node.railId = null;
    }
  }

  // 3. Map hidden heat sources when sensor aims at connected bolometer nodes
  let activeIntensity = 0;
  let anyAligned = false;

  if (state.mission.useTimer) {
    state.mission.timeRemaining = Math.max(0, state.mission.timeRemaining - dt);
    if (state.bolometer.energy > 0) {
      state.bolometer.energy = Math.max(0, state.bolometer.energy - dt * 1.4);
    }
  }

  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    const source = heatSources[i % heatSources.length];
    if (!source) continue;

    if (node.aligned && node.connectionStatus === "valid" && state.bolometer.energy > 0) {
      anyAligned = true;
      activeIntensity = Math.max(activeIntensity, source.intensity || 1);
      if (!source.mapped) {
        const rate = 0.75 * (source.intensity || 1);
        source.progress = Math.min(1, source.progress + dt * rate);
        if (source.progress >= 1) {
          source.mapped = true;
          state.bolometer.energy = Math.min(100, state.bolometer.energy + 12);
        }
      }
    }
  }

  state.bolometer.activeIntensity = activeIntensity;
  if (validCount > 0) {
    state.bolometer.aimSamples += 1;
    if (anyAligned) state.bolometer.aimHits += 1;
    state.bolometer.accuracy = Math.round(
      (state.bolometer.aimHits / Math.max(1, state.bolometer.aimSamples)) * 100
    );
  }

  const totalProgress = heatSources.reduce((sum, s) => sum + s.progress, 0);
  state.bolometer.thermalReading = Math.round((totalProgress / heatSources.length) * 100);
  const allMapped = heatSources.every((s) => s.mapped);
  const requiresAllNodes = state.currentLevel >= 2 ? validCount === nodes.length : true;

  if (allMapped && requiresAllNodes) {
    if (state.currentLevel >= 5 && state.mission.section < state.mission.totalSections) {
      state.mission.section += 1;
      for (const s of heatSources) {
        s.mapped = false;
        s.progress = 0;
        s.intensity = Math.min(1.6, +(s.intensity + 0.15).toFixed(2));
      }
      state.bolometer.energy = Math.min(100, state.bolometer.energy + 30);
      state.feedback = {
        message: `SECTION ${state.mission.section} / ${state.mission.totalSections}: New thermal signatures detected!`,
        type: "valid",
      };
      return;
    }

    const timeBonus = state.mission.useTimer ? Math.round(state.mission.timeRemaining * 15) : 500;
    const energyBonus = Math.round(state.bolometer.energy * 10);
    const accuracyBonus = state.bolometer.accuracy * 10;
    state.mission.score = timeBonus + energyBonus + accuracyBonus;
    state.mission.completionAnim = 0.01;
    state.feedback = {
      message: `MISSION COMPLETE! Score: ${state.mission.score} | Accuracy: ${state.bolometer.accuracy}%`,
      type: "valid",
    };
    state.screen = "victory";
  } else if (state.mission.useTimer && (state.mission.timeRemaining <= 0 || state.bolometer.energy <= 0)) {
    state.feedback = {
      message: state.bolometer.energy <= 0 ? "SENSOR ENERGY DEPLETED — Try again!" : "TIME EXPIRED — Try again!",
      type: "invalid",
    };
  } else if (hasInvalid) {
    state.feedback = {
      message: "INVALID: Identically charged nodes cannot occupy or touch the same rail!",
      type: "invalid",
    };
  } else if (validCount === nodes.length) {
    state.feedback = {
      message: "Aim the radiant sensor at both connected nodes to map hidden heat sources.",
      type: "valid",
    };
  } else if (validCount > 0) {
    state.feedback = {
      message: "VALID: Node connected. Position the remaining node on a rail.",
      type: "valid",
    };
  } else {
    state.feedback = {
      message: "Drag radiant nodes onto obelisk rails to etch connections.",
      type: "info",
    };
  }
}
