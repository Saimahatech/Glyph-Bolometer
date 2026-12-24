import { GAME_CONFIG } from "./config.js";

export function renderCourtScene(ctx, state) {
  const { logicalWidth: width, logicalHeight: height, palette } = GAME_CONFIG;

  drawSkyBackdrop(ctx, width, height, palette);
  drawCourtyardFloor(ctx, width, height, palette);
  drawMonolithPillars(ctx, width, height, palette, state.elapsedTime);
  drawCentralGlyphChannel(ctx, width, height, palette, state.elapsedTime);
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
