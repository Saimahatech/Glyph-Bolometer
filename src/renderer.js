import { GAME_CONFIG } from "./config.js";

export function renderCourtScene(ctx, state) {
  const { logicalWidth: width, logicalHeight: height, palette } = GAME_CONFIG;

  if (state.currentLevel >= 5) {
    drawGrandNexusBackground(ctx, width, height, palette, state.elapsedTime);
  } else if (state.currentLevel >= 3) {
    drawSunkenObelisksBackground(ctx, width, height, palette, state.elapsedTime);
  } else if (state.currentLevel === 2) {
    drawEchoingChambersBackground(ctx, width, height, palette, state.elapsedTime);
  } else {
    drawSkyBackdrop(ctx, width, height, palette);
    drawCourtyardFloor(ctx, width, height, palette);
    drawMonolithPillars(ctx, width, height, palette, state.elapsedTime);
    drawCentralGlyphChannel(ctx, width, height, palette, state.elapsedTime);
  }
  drawHeatSources(ctx, state.heatSources, palette, state.elapsedTime);
  drawObstacles(ctx, state.obstacles, palette);
  drawObeliskRails(ctx, state.rails, palette, state.elapsedTime);
  drawRailSwitches(ctx, state.switches, state.rails, palette);
  drawBolometerNetworkLinks(ctx, state.nodes, state.sensor, palette);
  drawBolometerNodes(ctx, state.nodes, state.selectedNodeId, palette, state.elapsedTime);
  for (const s of state.sensors) {
    drawAimingBeam(ctx, s, palette, state.elapsedTime);
    drawRadiantSensor(ctx, s, s.id === state.selectedSensorId, palette);
  }
  drawTargetingCursor(ctx, state, palette);
  drawHeatDetectionMeter(ctx, state, palette);
  drawConnectionFeedback(ctx, width, state.feedback, palette);
  drawCompletionAnimation(ctx, width, height, state.mission, palette);
  drawDesertWindEffects(ctx, width, height, state.wind, state.elapsedTime, palette);
  drawAmbientParticles(ctx, state.environment.ambientParticles, palette);
  drawVignette(ctx, width, height);
}

function drawSkyBackdrop(ctx, width, height, palette) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.62);
  skyGrad.addColorStop(0, palette.skyTop);
  skyGrad.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);
}

function drawCourtyardFloor(ctx, width, height, palette) {
  const horizonY = height * 0.56;
  const floorGrad = ctx.createLinearGradient(0, horizonY, 0, height);
  floorGrad.addColorStop(0, palette.sandDark);
  floorGrad.addColorStop(0.55, "#473422");
  floorGrad.addColorStop(1, palette.stoneShadow);
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // Perspective sandstone tile lines
  ctx.strokeStyle = "rgba(217, 185, 139, 0.14)";
  ctx.lineWidth = 1.5;

  const vanishX = width * 0.5;
  for (let i = -6; i <= 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(vanishX + i * 65, horizonY);
    ctx.lineTo(vanishX + i * 210, height);
    ctx.stroke();
  }

  for (let row = 1; row <= 5; row += 1) {
    const t = row / 5;
    const y = horizonY + t * t * (height - horizonY);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function drawMonolithPillars(ctx, width, height, palette, elapsedTime) {
  const pillars = [
    { x: 140, y: 170, w: 86, h: 290 },
    { x: 270, y: 210, w: 68, h: 230 },
    { x: width - 226, y: 170, w: 86, h: 290 },
    { x: width - 338, y: 210, w: 68, h: 230 },
  ];

  const pulse = 0.55 + 0.45 * Math.sin(elapsedTime * 1.8);

  pillars.forEach((pillar, idx) => {
    const grad = ctx.createLinearGradient(pillar.x, pillar.y, pillar.x + pillar.w, pillar.y);
    grad.addColorStop(0, palette.sandMid);
    grad.addColorStop(0.65, palette.sandDark);
    grad.addColorStop(1, "#3b2a1a");

    ctx.fillStyle = grad;
    ctx.fillRect(pillar.x, pillar.y, pillar.w, pillar.h);

    ctx.strokeStyle = "rgba(217, 185, 139, 0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(pillar.x, pillar.y, pillar.w, pillar.h);

    // Carved glowing glyph slit on each monolith
    const slitX = pillar.x + pillar.w * 0.5 - 3;
    const slitY = pillar.y + 36;
    const slitH = pillar.h - 72;
    ctx.fillStyle = idx % 2 === 0
      ? `rgba(244, 162, 54, ${0.35 + pulse * 0.35})`
      : `rgba(89, 208, 198, ${0.28 + pulse * 0.3})`;
    ctx.fillRect(slitX, slitY, 6, slitH);
  });
}

function drawCentralGlyphChannel(ctx, width, height, palette, elapsedTime) {
  const cx = width * 0.5;
  const cy = height * 0.72;
  const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 2.2);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.42);

  ctx.beginPath();
  ctx.arc(0, 0, 175, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(244, 162, 54, ${0.35 + pulse * 0.3})`;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 115, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(89, 208, 198, ${0.28 + pulse * 0.25})`;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.restore();
}

function drawAmbientParticles(ctx, particles, palette) {
  particles.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = palette.sandLight;
    ctx.globalAlpha = p.alpha;
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function drawVignette(ctx, width, height) {
  const vignette = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    width * 0.28,
    width * 0.5,
    height * 0.5,
    width * 0.72
  );
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, "rgba(10, 7, 5, 0.62)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

function drawObeliskRails(ctx, rails, palette, elapsedTime) {
  const pulse = 0.55 + 0.45 * Math.sin(elapsedTime * 4);
  for (const rail of rails) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(rail.x1, rail.y1);
    ctx.lineTo(rail.x2, rail.y2);

    if (rail.status === "valid") {
      ctx.strokeStyle = `rgba(89, 208, 198, ${0.7 + pulse * 0.3})`;
      ctx.lineWidth = 8;
    } else if (rail.status === "invalid") {
      ctx.setLineDash([10, 6]);
      ctx.strokeStyle = `rgba(235, 87, 87, ${0.75 + pulse * 0.25})`;
      ctx.lineWidth = 8;
    } else {
      ctx.strokeStyle = "rgba(217, 185, 139, 0.35)";
      ctx.lineWidth = 6;
    }
    ctx.lineCap = "round";
    ctx.stroke();

    // Rail end caps
    ctx.setLineDash([]);
    ctx.fillStyle = palette.sandLight;
    ctx.beginPath();
    ctx.arc(rail.x1, rail.y1, 5, 0, Math.PI * 2);
    ctx.arc(rail.x2, rail.y2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawRailSwitches(ctx, switches, rails, palette) {
  if (!switches) return;
  for (const sw of switches) {
    const rail = rails.find((r) => r.id === sw.railId);
    const isSwitched = rail?.switched;
    const anim = rail?.switchAnim || 0;

    ctx.save();
    if (anim > 0) {
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius + (1 - anim) * 18, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(89, 208, 198, ${anim})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
    ctx.fillStyle = isSwitched ? palette.glyphCyan : "#2b1f15";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = palette.glyphAmber;
    ctx.stroke();

    ctx.fillStyle = isSwitched ? "#14100d" : palette.sandLight;
    ctx.font = "bold 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("⇄", sw.x, sw.y + 1);
    ctx.restore();
  }
}

function drawBolometerNetworkLinks(ctx, nodes, sensor, palette) {
  ctx.save();
  for (const node of nodes) {
    if (node.connectionStatus !== "valid") continue;
    ctx.beginPath();
    ctx.moveTo(sensor.x, sensor.y);
    ctx.lineTo(node.x, node.y);
    ctx.strokeStyle = "rgba(89, 208, 198, 0.22)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawBolometerNodes(ctx, nodes, selectedNodeId, palette, elapsedTime) {
  const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 3);
  for (const node of nodes) {
    const isPositive = node.charge === "positive";
    const isNegative = node.charge === "negative";
    const isNeutral = node.charge === "neutral";
    const isRadiant = node.charge === "radiant";
    const isVoid = node.charge === "void";
    const baseColor = isPositive
      ? palette.glyphAmber
      : isNegative
      ? palette.glyphCyan
      : isNeutral
      ? "#c084fc"
      : isRadiant
      ? "#fb7185"
      : isVoid
      ? "#34d399"
      : "#fde047";
    const symbol = isPositive ? "+" : isNegative ? "−" : isNeutral ? "◈" : isRadiant ? "✦" : isVoid ? "◉" : "❖";
    const isSelected = node.id === selectedNodeId;

    ctx.save();
    if (isSelected) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius + 8, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(245, 234, 216, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.beginPath();
    ctx.arc(node.x, node.y, node.radius + (node.aligned ? 4 : 0), 0, Math.PI * 2);
    ctx.fillStyle = "rgba(28, 21, 16, 0.9)";
    ctx.fill();

    if (node.connectionStatus === "invalid") {
      ctx.lineWidth = 4;
      ctx.strokeStyle = `rgba(235, 87, 87, ${0.7 + pulse * 0.3})`;
    } else if (node.connectionStatus === "valid") {
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = baseColor;
    } else {
      ctx.lineWidth = 2;
      ctx.strokeStyle = node.aligned ? palette.sandLight : baseColor;
    }
    ctx.stroke();

    // Distinct charge symbol (+, −, or ◈)
    ctx.fillStyle = baseColor;
    ctx.font = "bold 16px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(symbol, node.x, node.y + 1);
    ctx.restore();
  }
}

function drawConnectionFeedback(ctx, width, feedback, palette) {
  if (!feedback || !feedback.message) return;

  const isInvalid = feedback.type === "invalid";
  const isValid = feedback.type === "valid";
  const bg = isInvalid
    ? "rgba(120, 28, 28, 0.85)"
    : isValid
    ? "rgba(24, 78, 74, 0.85)"
    : "rgba(28, 21, 16, 0.78)";
  const border = isInvalid
    ? "#eb5757"
    : isValid
    ? palette.glyphCyan
    : "rgba(217, 185, 139, 0.35)";

  ctx.save();
  ctx.font = "600 14px Segoe UI, sans-serif";
  const textWidth = ctx.measureText(feedback.message).width;
  const boxW = textWidth + 36;
  const boxH = 34;
  const boxX = (width - boxW) * 0.5;
  const boxY = 20;

  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f5ead8";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(feedback.message, width * 0.5, boxY + boxH * 0.5);
  ctx.restore();
}

function drawHeatSources(ctx, heatSources, palette, elapsedTime) {
  const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 4);
  for (const source of heatSources) {
    ctx.save();
    if (!source.mapped) {
      // Undiscovered heat source: faint thermal shimmer when probed
      const shimmerAlpha = source.progress > 0 ? 0.15 + source.progress * 0.45 : 0.06 + pulse * 0.05;
      ctx.beginPath();
      ctx.arc(source.x, source.y, source.radius * (0.7 + pulse * 0.15), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(244, 162, 54, ${shimmerAlpha})`;
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      // Successfully detected heat source: bright radial core + intensity badge
      const grad = ctx.createRadialGradient(
        source.x,
        source.y,
        4,
        source.x,
        source.y,
        source.radius + 14
      );
      grad.addColorStop(0, "rgba(244, 162, 54, 0.85)");
      grad.addColorStop(0.6, "rgba(235, 87, 87, 0.42)");
      grad.addColorStop(1, "rgba(235, 87, 87, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(source.x, source.y, source.radius + 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(source.x, source.y, source.radius + pulse * 4, 0, Math.PI * 2);
      ctx.strokeStyle = palette.glyphAmber;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#f5ead8";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(source.label || "HEAT", source.x, source.y - source.radius - 10);
    }
    ctx.restore();
  }
}

function drawHeatDetectionMeter(ctx, state, palette) {
  const { bolometer, heatSources } = state;
  const mappedCount = heatSources.filter((s) => s.mapped).length;
  const x = 28;
  const y = 24;
  const w = 230;
  const h = 12;

  ctx.save();
  ctx.fillStyle = "rgba(20, 16, 13, 0.84)";
  ctx.strokeStyle = "rgba(217, 185, 139, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 10, w + 20, 82, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f5ead8";
  ctx.font = "600 12px Segoe UI, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`HEAT DETECTION: ${bolometer.thermalReading}%`, x, y + 6);

  ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
  ctx.fillRect(x, y + 13, w, h);

  const fillW = (w * Math.max(0, Math.min(100, bolometer.thermalReading))) / 100;
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, palette.glyphAmber);
  grad.addColorStop(1, palette.glyphCyan);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y + 13, fillW, h);

  const intensityText = bolometer.activeIntensity > 0 ? `${bolometer.activeIntensity.toFixed(2)}x` : "—";
  ctx.fillStyle = "#c2b097";
  ctx.font = "12px Segoe UI, sans-serif";
  ctx.fillText(`Intensity: ${intensityText}  |  Accuracy: ${bolometer.accuracy}%`, x, y + 44);
  ctx.fillStyle = palette.glyphCyan;
  const secText = state.mission.totalSections > 1 ? ` (Sec ${state.mission.section}/${state.mission.totalSections})` : "";
  ctx.fillText(`Mission Progress: ${mappedCount} / ${heatSources.length} Mapped${secText}`, x, y + 62);

  if (state.mission.useTimer) {
    const rx = state.sensor.x * 2 - 260;
    ctx.fillStyle = "rgba(20, 16, 13, 0.84)";
    ctx.strokeStyle = "rgba(217, 185, 139, 0.35)";
    ctx.beginPath();
    ctx.roundRect(rx, y - 10, 232, 62, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = state.mission.timeRemaining <= 15 ? "#eb5757" : "#f5ead8";
    ctx.font = "600 13px Segoe UI, sans-serif";
    ctx.fillText(`TIME: ${Math.ceil(state.mission.timeRemaining)}s`, rx + 12, y + 10);

    ctx.fillStyle = "#c2b097";
    ctx.font = "12px Segoe UI, sans-serif";
    ctx.fillText(`SENSOR ENERGY: ${Math.round(bolometer.energy)}%`, rx + 12, y + 30);

    ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
    ctx.fillRect(rx + 12, y + 38, 208, 8);
    ctx.fillStyle = bolometer.energy <= 25 ? "#eb5757" : palette.glyphAmber;
    ctx.fillRect(rx + 12, y + 38, (208 * Math.max(0, bolometer.energy)) / 100, 8);

    // Sensor stability meter
    const stabPct = Math.round((bolometer.stability ?? 1) * 100);
    ctx.fillStyle = stabPct < 60 ? "#eb5757" : palette.glyphCyan;
    ctx.font = "11px Segoe UI, sans-serif";
    ctx.fillText(`STABILITY: ${stabPct}%`, rx + 12, y + 60);
  }
  ctx.restore();
}

function drawCompletionAnimation(ctx, width, height, mission, palette) {
  if (!mission || mission.completionAnim <= 0) return;
  const t = Math.min(1, mission.completionAnim);
  const radius = t * width * 0.65;
  ctx.save();
  ctx.beginPath();
  ctx.arc(width * 0.5, height * 0.5, radius, 0, Math.PI * 2);
  ctx.strokeStyle = palette.glyphCyan;
  ctx.globalAlpha = Math.max(0, 1 - t);
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();
}

function drawDesertWindEffects(ctx, width, height, wind, elapsedTime, palette) {
  if (!wind || !wind.active) return;

  ctx.save();
  const streakCount = 14;
  ctx.strokeStyle = `rgba(217, 185, 139, ${0.08 + wind.strength * 0.18})`;
  ctx.lineWidth = 1.5;

  for (let i = 0; i < streakCount; i += 1) {
    const y = ((i * 53 + elapsedTime * 20) % (height - 80)) + 40;
    const speed = 260 + (i % 4) * 80;
    const rawX = (i * 190 + elapsedTime * speed * wind.direction) % width;
    const x = rawX < 0 ? rawX + width : rawX;
    const len = 45 + wind.strength * 75;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len * wind.direction, y + 4);
    ctx.stroke();
  }

  // Wind intensity meter & warning indicator
  const dirLabel = wind.direction > 0 ? "EAST →" : "← WEST";
  const isStrong = wind.phaseLabel === "STRONG";
  const isModerate = wind.phaseLabel === "MODERATE";
  const borderCol = isStrong ? "#eb5757" : isModerate ? palette.glyphAmber : palette.glyphCyan;

  ctx.fillStyle = isStrong ? "rgba(95, 22, 22, 0.86)" : "rgba(20, 16, 13, 0.84)";
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(width - 260, 92, 232, 54, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = borderCol;
  ctx.font = "bold 12px Segoe UI, sans-serif";
  ctx.textAlign = "left";
  const warnPrefix = isStrong ? "⚠ " : "";
  ctx.fillText(`${warnPrefix}WIND: ${wind.phaseLabel} (${dirLabel})`, width - 248, 110);

  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  ctx.fillRect(width - 248, 118, 208, 8);
  ctx.fillStyle = borderCol;
  ctx.fillRect(width - 248, 118, 208 * wind.strength, 8);

  ctx.fillStyle = "#c2b097";
  ctx.font = "11px Segoe UI, sans-serif";
  ctx.fillText(`Next shift in ${wind.nextPhaseIn}s`, width - 248, 139);
  ctx.restore();
}

function drawEchoingChambersBackground(ctx, width, height, palette, elapsedTime) {
  // Deep subterranean sandstone backdrop
  ctx.fillStyle = "#120d0a";
  ctx.fillRect(0, 0, width, height);

  const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 2.1);

  // Connecting corridors between the three chambers
  ctx.fillStyle = "#1e1610";
  ctx.fillRect(100, 230, width - 200, 120);
  ctx.strokeStyle = "rgba(217, 185, 139, 0.22)";
  ctx.lineWidth = 2;
  ctx.strokeRect(100, 230, width - 200, 120);

  // Three dark sandstone chambers
  const chambers = [
    { x: 90, y: 120, w: 260, h: 330 },
    { x: 480, y: 100, w: 320, h: 360 },
    { x: width - 350, y: 120, w: 260, h: 330 },
  ];

  chambers.forEach((ch, idx) => {
    const grad = ctx.createLinearGradient(ch.x, ch.y, ch.x, ch.y + ch.h);
    grad.addColorStop(0, "#261c14");
    grad.addColorStop(1, "#16100c");
    ctx.fillStyle = grad;
    ctx.fillRect(ch.x, ch.y, ch.w, ch.h);

    ctx.strokeStyle = "rgba(217, 185, 139, 0.3)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(ch.x, ch.y, ch.w, ch.h);

    // Ancient chamber pillars
    ctx.fillStyle = "#3a2a1d";
    ctx.fillRect(ch.x + 18, ch.y + 24, 24, ch.h - 48);
    ctx.fillRect(ch.x + ch.w - 42, ch.y + 24, 24, ch.h - 48);

    // Glowing glyph inscriptions along chamber walls
    ctx.strokeStyle = idx === 1
      ? `rgba(89, 208, 198, ${0.3 + pulse * 0.35})`
      : `rgba(244, 162, 54, ${0.3 + pulse * 0.35})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ch.x + 60, ch.y + 22);
    ctx.lineTo(ch.x + ch.w - 60, ch.y + 22);
    ctx.stroke();
  });

  // Lower sensor dais
  drawCentralGlyphChannel(ctx, width, height, palette, elapsedTime);
}

function drawGrandNexusBackground(ctx, width, height, palette, elapsedTime) {
  ctx.fillStyle = "#0e0a08";
  ctx.fillRect(0, 0, width, height);

  const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 2.5);

  // Interconnected grand chambers
  ctx.fillStyle = "#19120d";
  ctx.fillRect(70, 90, width - 140, 340);
  ctx.strokeStyle = "rgba(217, 185, 139, 0.28)";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(70, 90, width - 140, 340);

  // Glowing nexus rings
  ctx.save();
  ctx.translate(width * 0.5, 220);
  ctx.rotate(elapsedTime * 0.2);
  ctx.strokeStyle = `rgba(253, 224, 71, ${0.18 + pulse * 0.18})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, 170, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Central bolometer control station dais
  drawCentralGlyphChannel(ctx, width, height, palette, elapsedTime);
}

function drawSunkenObelisksBackground(ctx, width, height, palette, elapsedTime) {
  ctx.fillStyle = "#100c09";
  ctx.fillRect(0, 0, width, height);

  // Sunken sandstone strata
  ctx.fillStyle = "#1c1510";
  ctx.fillRect(0, height * 0.48, width, height * 0.52);

  // Ancient rotating mechanism rings
  ctx.save();
  ctx.translate(width * 0.5, 230);
  ctx.rotate(elapsedTime * 0.25);
  ctx.strokeStyle = "rgba(217, 185, 139, 0.16)";
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.arc(0, 0, 145, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Buried tilted obelisks
  const obelisks = [
    { x: 160, y: 260, w: 64, h: 220, tilt: -0.18 },
    { x: width - 160, y: 260, w: 64, h: 220, tilt: 0.18 },
  ];
  for (const ob of obelisks) {
    ctx.save();
    ctx.translate(ob.x, ob.y);
    ctx.rotate(ob.tilt);
    ctx.fillStyle = "#332418";
    ctx.fillRect(-ob.w * 0.5, -ob.h * 0.5, ob.w, ob.h);
    ctx.strokeStyle = "rgba(217, 185, 139, 0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(-ob.w * 0.5, -ob.h * 0.5, ob.w, ob.h);
    ctx.restore();
  }

  // Broken pillars
  ctx.fillStyle = "#2b1f15";
  ctx.fillRect(390, 310, 44, 140);
  ctx.fillRect(width - 434, 310, 44, 140);

  drawCentralGlyphChannel(ctx, width, height, palette, elapsedTime);
}

function drawAimingBeam(ctx, sensor, palette, elapsedTime) {
  const len = sensor.effectiveBeamLength ?? sensor.beamLength;
  const endX = sensor.x + Math.cos(sensor.angle) * len;
  const endY = sensor.y + Math.sin(sensor.angle) * len;
  const pulse = 0.75 + 0.25 * Math.sin(elapsedTime * 6);

  const grad = ctx.createLinearGradient(sensor.x, sensor.y, endX, endY);
  grad.addColorStop(0, `rgba(244, 162, 54, ${0.75 * pulse})`);
  grad.addColorStop(0.6, `rgba(89, 208, 198, ${0.42 * pulse})`);
  grad.addColorStop(1, "rgba(89, 208, 198, 0)");

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(sensor.x, sensor.y);
  ctx.lineTo(endX, endY);
  ctx.strokeStyle = grad;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();
}

function drawObstacles(ctx, obstacles, palette) {
  for (const obs of obstacles) {
    ctx.save();
    ctx.fillStyle = "#3a2a1d";
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
    ctx.strokeStyle = palette.sandMid;
    ctx.lineWidth = 2;
    ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
    ctx.restore();
  }
}

function drawRadiantSensor(ctx, sensor, isSelected, palette) {
  ctx.save();
  ctx.translate(sensor.x, sensor.y);

  if (isSelected) {
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(89, 208, 198, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Outer sensor ring
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fillStyle = "#241c16";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = palette.sandLight;
  ctx.stroke();

  // Rotating emitter + direction indicator
  ctx.rotate(sensor.angle);
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.lineTo(14, -10);
  ctx.lineTo(14, 10);
  ctx.closePath();
  ctx.fillStyle = palette.glyphAmber;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fillStyle = palette.glyphCyan;
  ctx.fill();

  ctx.restore();
}

function drawTargetingCursor(ctx, state, palette) {
  const { sensor, input } = state;
  const cursorX =
    sensor.aimMode === "mouse" && input.mouse.active
      ? input.mouse.x
      : sensor.x + Math.cos(sensor.angle) * 240;
  const cursorY =
    sensor.aimMode === "mouse" && input.mouse.active
      ? input.mouse.y
      : sensor.y + Math.sin(sensor.angle) * 240;

  ctx.save();
  ctx.translate(cursorX, cursorY);
  ctx.strokeStyle = palette.glyphCyan;
  ctx.lineWidth = 1.8;

  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.stroke();

  const arm = 18;
  const gap = 6;
  ctx.beginPath();
  ctx.moveTo(-arm, 0);
  ctx.lineTo(-gap, 0);
  ctx.moveTo(gap, 0);
  ctx.lineTo(arm, 0);
  ctx.moveTo(0, -arm);
  ctx.lineTo(0, -gap);
  ctx.moveTo(0, gap);
  ctx.lineTo(0, arm);
  ctx.stroke();

  ctx.restore();
}
