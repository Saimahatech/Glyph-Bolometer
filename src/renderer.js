import { GAME_CONFIG } from "./config.js";

export function renderCourtScene(ctx, state) {
  const { logicalWidth: width, logicalHeight: height, palette } = GAME_CONFIG;

  drawSkyBackdrop(ctx, width, height, palette);
  drawCourtyardFloor(ctx, width, height, palette);
  drawMonolithPillars(ctx, width, height, palette, state.elapsedTime);
  drawCentralGlyphChannel(ctx, width, height, palette, state.elapsedTime);
  drawBolometerNodes(ctx, state.nodes, palette, state.elapsedTime);
  drawAimingBeam(ctx, state.sensor, palette, state.elapsedTime);
  drawRadiantSensor(ctx, state.sensor, palette);
  drawTargetingCursor(ctx, state, palette);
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

function drawBolometerNodes(ctx, nodes, palette, elapsedTime) {
  const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 3);
  for (const node of nodes) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.radius + (node.aligned ? 4 : 0), 0, Math.PI * 2);
    ctx.fillStyle = node.aligned
      ? `rgba(89, 208, 198, ${0.28 + pulse * 0.2})`
      : "rgba(36, 28, 22, 0.85)";
    ctx.fill();
    ctx.lineWidth = node.aligned ? 3 : 2;
    ctx.strokeStyle = node.aligned ? palette.glyphCyan : palette.sandMid;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(node.x, node.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = node.aligned ? palette.glyphCyan : palette.glyphAmber;
    ctx.fill();
    ctx.restore();
  }
}

function drawAimingBeam(ctx, sensor, palette, elapsedTime) {
  const endX = sensor.x + Math.cos(sensor.angle) * sensor.beamLength;
  const endY = sensor.y + Math.sin(sensor.angle) * sensor.beamLength;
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

function drawRadiantSensor(ctx, sensor, palette) {
  ctx.save();
  ctx.translate(sensor.x, sensor.y);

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
