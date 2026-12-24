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

export function updateBolometerSystem(state) {
  const { nodes, rails, drag } = state;

  // 1. Node-to-node collision separation
  if (nodes.length >= 2) {
    const a = nodes[0];
    const b = nodes[1];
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

  if (hasInvalid) {
    state.feedback = {
      message: "INVALID: Identically charged nodes cannot occupy or touch the same rail!",
      type: "invalid",
    };
  } else if (validCount === nodes.length) {
    state.feedback = {
      message: "VALID: Both radiant nodes etched and resonant on obelisk rails.",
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
