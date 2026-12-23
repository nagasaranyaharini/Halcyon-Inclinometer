(function (global) {
  "use strict";

  const Halcyon = (global.Halcyon = global.Halcyon || {});

  // Deterministic pseudo-random helper for consistent rock/flora placement
  function seeded(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  const PEBBLES = Array.from({ length: 18 }, (_, i) => ({
    xRatio: 0.14 + seeded(i + 200) * 0.72,
    yRatio: 0.87 + seeded(i + 240) * 0.1,
    rx: 6 + seeded(i + 280) * 12,
    rot: seeded(i + 300) * 0.4 - 0.2,
    dark: i % 2 === 0,
  }));

  const MOTES = Array.from({ length: 28 }, (_, i) => ({
    x: seeded(i + 1),
    y: 0.56 + seeded(i + 41) * 0.36,
    r: 1.1 + seeded(i + 81) * 1.8,
    speed: 0.012 + seeded(i + 121) * 0.02,
    phase: seeded(i + 161) * Math.PI * 2,
  }));

  const KELP_CLUSTERS = [
    { xRatio: 0.24, yRatio: 0.88, blades: 4, height: 68, hue: "#2d6e5e" },
    { xRatio: 0.34, yRatio: 0.91, blades: 3, height: 52, hue: "#38806c" },
    { xRatio: 0.67, yRatio: 0.9, blades: 4, height: 64, hue: "#286457" },
    { xRatio: 0.77, yRatio: 0.86, blades: 3, height: 48, hue: "#3a856f" },
  ];

  const ANEMONES = [
    { xRatio: 0.29, yRatio: 0.86, radius: 13, color: "#e58c7c" },
    { xRatio: 0.43, yRatio: 0.92, radius: 11, color: "#d8a86a" },
    { xRatio: 0.61, yRatio: 0.91, radius: 12, color: "#e07f89" },
  ];

  const STARFISH = [
    { xRatio: 0.16, yRatio: 0.74, size: 11, rot: 0.3, color: "#d97254" },
    { xRatio: 0.84, yRatio: 0.77, size: 10, rot: -0.45, color: "#e09153" },
  ];

  const FISH = [
    { cx: 0.45, cy: 0.76, rx: 0.09, ry: 0.025, speed: 0.55, phase: 0.0, size: 7 },
    { cx: 0.56, cy: 0.81, rx: 0.11, ry: 0.03, speed: -0.42, phase: 2.1, size: 6 },
    { cx: 0.5, cy: 0.72, rx: 0.07, ry: 0.018, speed: 0.68, phase: 4.0, size: 5 },
  ];

  function drawDistantCoveSky(ctx, w, h, waterY, preset, t) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, waterY);
    skyGrad.addColorStop(0, preset.skyTop);
    skyGrad.addColorStop(0.58, preset.skyMid);
    skyGrad.addColorStop(1, preset.skyHorizon);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, waterY + 4);

    // Distant sea horizon band beyond the sheltered rock barrier
    const seaBandY = waterY - h * 0.08;
    const seaGrad = ctx.createLinearGradient(0, seaBandY, 0, waterY);
    seaGrad.addColorStop(0, "#1d4a66");
    seaGrad.addColorStop(1, "#123147");
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, seaBandY, w, h * 0.09);

    // Soft distant swell shimmer
    ctx.strokeStyle = "rgba(247, 218, 168, 0.22)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 18) {
      const y = seaBandY + 10 + Math.sin(x * 0.02 + t * 0.9) * 2;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Subtle crescent moon in the upper-right coastal sky
    const moonX = w * 0.84;
    const moonY = h * 0.14;
    ctx.save();
    ctx.fillStyle = "rgba(245, 238, 214, 0.82)";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(moonX + 6, moonY - 3, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSeabed(ctx, w, h, waterY) {
    // Sandy & pebbled tidepool floor
    const bedGrad = ctx.createLinearGradient(0, waterY, 0, h);
    bedGrad.addColorStop(0, "#1a4854");
    bedGrad.addColorStop(0.45, "#153a46");
    bedGrad.addColorStop(1, "#21363d");
    ctx.fillStyle = bedGrad;
    ctx.fillRect(0, waterY, w, h - waterY);

    // Soft sandy basin contour at bottom
    ctx.fillStyle = "#2b4244";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.87);
    ctx.quadraticCurveTo(w * 0.25, h * 0.82, w * 0.5, h * 0.86);
    ctx.quadraticCurveTo(w * 0.75, h * 0.9, w, h * 0.84);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Smooth river/tidepool pebbles on the floor
    PEBBLES.forEach((p) => {
      const px = p.xRatio * w;
      const py = p.yRatio * h;
      const ry = p.rx * 0.45;
      ctx.fillStyle = p.dark ? "rgba(21, 35, 42, 0.75)" : "rgba(56, 79, 82, 0.55)";
      ctx.beginPath();
      ctx.ellipse(px, py, p.rx, ry, p.rot, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawUnderwaterFloraAndFauna(ctx, w, h, waterY, t) {
    // Swaying kelp & seaweeds
    KELP_CLUSTERS.forEach((cluster, cIdx) => {
      const baseX = cluster.xRatio * w;
      const baseY = cluster.yRatio * h;
      for (let b = 0; b < cluster.blades; b++) {
        const offset = (b - cluster.blades / 2) * 7;
        const bladeH = cluster.height * (0.75 + (b % 2) * 0.25);
        const sway1 = Math.sin(t * 1.4 + cIdx + b * 0.7) * 12;
        const sway2 = Math.cos(t * 1.1 + cIdx * 1.3 + b) * 18;

        ctx.strokeStyle = cluster.hue;
        ctx.lineWidth = 4.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(baseX + offset, baseY);
        ctx.bezierCurveTo(
          baseX + offset + sway1,
          baseY - bladeH * 0.4,
          baseX + offset + sway2,
          baseY - bladeH * 0.75,
          baseX + offset + sway2 * 1.15,
          baseY - bladeH
        );
        ctx.stroke();
      }
    });

    // Tidepool anemones
    ANEMONES.forEach((anem, aIdx) => {
      const ax = anem.xRatio * w;
      const ay = anem.yRatio * h;
      const tentacles = 9;
      ctx.save();
      ctx.strokeStyle = anem.color;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      for (let i = 0; i < tentacles; i++) {
        const angle = -Math.PI + (i / (tentacles - 1)) * Math.PI;
        const wobble = Math.sin(t * 2.1 + aIdx + i) * 2.5;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(
          ax + Math.cos(angle) * anem.radius * 0.6 + wobble,
          ay + Math.sin(angle) * anem.radius * 0.6,
          ax + Math.cos(angle) * anem.radius + wobble,
          ay + Math.sin(angle) * anem.radius
        );
        ctx.stroke();
      }
      ctx.fillStyle = "#223b42";
      ctx.beginPath();
      ctx.ellipse(ax, ay + 2, anem.radius * 0.55, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Small tidepool minnows swimming in figure-8 / elliptical loops
    FISH.forEach((f) => {
      const angle = t * f.speed + f.phase;
      const fx = (f.cx + Math.cos(angle) * f.rx) * w;
      const fy = (f.cy + Math.sin(angle * 2) * f.ry) * h;
      const dir = Math.sin(angle) * f.speed >= 0 ? -1 : 1;

      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(dir, 1);
      ctx.fillStyle = "rgba(196, 232, 224, 0.72)";
      ctx.beginPath();
      ctx.ellipse(0, 0, f.size, f.size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-f.size * 0.85, 0);
      ctx.lineTo(-f.size * 1.45, -f.size * 0.4);
      ctx.lineTo(-f.size * 1.45, f.size * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // Underwater sunlit motes / plankton
    MOTES.forEach((m) => {
      const mx = ((m.x + t * m.speed * 0.35) % 0.84 + 0.08) * w;
      const my = m.y * h + Math.sin(t * 1.2 + m.phase) * 5;
      if (my < waterY + 10) return;
      const alpha = 0.22 + 0.2 * Math.sin(t * 2 + m.phase);
      ctx.fillStyle = `rgba(182, 244, 225, ${alpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawWaterSurfaceAndEddy(ctx, w, h, waterY, state, preset, t) {
    // Caustic light ribbons beneath the surface
    ctx.save();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      const yBase = waterY + 18 + i * 24;
      for (let x = w * 0.08; x <= w * 0.92; x += 18) {
        const y =
          yBase +
          Math.sin(x * 0.015 + t * (1.2 + i * 0.2) + i) * 6 +
          Math.cos(x * 0.008 - t * 0.9) * 4;
        if (x === w * 0.08) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(155, 232, 214, ${0.12 - i * 0.02})`;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
    ctx.restore();

    // Central Tidepool Eddy swirl rings
    const eddyX = w * 0.5;
    const eddyY = waterY + (h - waterY) * 0.28;
    ctx.save();
    for (let r = 0; r < 3; r++) {
      const radiusX = 48 + r * 28 + Math.sin(t * 1.5 + r) * 4;
      const radiusY = radiusX * 0.24;
      const rot = t * preset.eddySpeed * (r % 2 === 0 ? 1 : -0.7) + r;
      ctx.strokeStyle = `rgba(180, 242, 224, ${0.22 - r * 0.05})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(eddyX, eddyY, radiusX, radiusY, 0, rot, rot + Math.PI * 1.35);
      ctx.stroke();
    }
    ctx.restore();

    // Animated water surface wave line tilted gently with swell
    const tiltRad = (state.swellAngleDeg * Math.PI) / 180;
    const halfW = w * 0.5;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 14) {
      const tiltOffset = (x - halfW) * Math.tan(tiltRad) * 0.28;
      const ripple =
        Math.sin(x * 0.014 + t * preset.waveSpeed) * 4.5 +
        Math.cos(x * 0.026 - t * preset.waveSpeed * 0.7) * 2.2;
      ctx.lineTo(x, waterY + tiltOffset + ripple);
    }
    ctx.lineTo(w, h);
    ctx.closePath();

    const waterOverlay = ctx.createLinearGradient(0, waterY, 0, h);
    waterOverlay.addColorStop(0, "rgba(64, 168, 174, 0.34)");
    waterOverlay.addColorStop(0.5, "rgba(24, 92, 108, 0.26)");
    waterOverlay.addColorStop(1, "rgba(10, 34, 46, 0.42)");
    ctx.fillStyle = waterOverlay;
    ctx.fill();

    // Bright surface meniscus highlight
    ctx.beginPath();
    for (let x = 0; x <= w; x += 14) {
      const tiltOffset = (x - halfW) * Math.tan(tiltRad) * 0.28;
      const ripple =
        Math.sin(x * 0.014 + t * preset.waveSpeed) * 4.5 +
        Math.cos(x * 0.026 - t * preset.waveSpeed * 0.7) * 2.2;
      const y = waterY + tiltOffset + ripple;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(218, 248, 238, 0.58)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawMoonTideEddies(ctx, w, h, waterY, state, t) {
    const eddies = state.moonEddies;
    if (!eddies || eddies.length === 0) return;

    ctx.save();
    eddies.forEach((eddy) => {
      const ex = eddy.normX * w;
      const ey = waterY + (h - waterY) * 0.22;
      const radiusPx = eddy.radius * w * 0.55;
      const isUpwell = eddy.polarity > 0;
      const baseColor = isUpwell ? "155, 240, 224" : "116, 184, 224";

      // Soft vertical lunar-tide column beneath the surface
      const colGrad = ctx.createRadialGradient(ex, ey, 4, ex, ey + 24, radiusPx);
      colGrad.addColorStop(0, `rgba(${baseColor}, 0.28)`);
      colGrad.addColorStop(1, `rgba(${baseColor}, 0)`);
      ctx.fillStyle = colGrad;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 18, radiusPx, 48, 0, 0, Math.PI * 2);
      ctx.fill();

      // Concentric swirling moon-tide rings
      for (let r = 0; r < 3; r++) {
        const rx = 18 + r * 15 + Math.sin(t * 2 + r + eddy.phase) * 3;
        const ry = rx * 0.28;
        const spin = t * 1.8 * eddy.polarity + r * 1.1 + eddy.phase;
        ctx.strokeStyle = `rgba(${baseColor}, ${0.52 - r * 0.13})`;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.ellipse(ex, ey, rx, ry, 0, spin, spin + Math.PI * 1.3);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  function drawSurveyBuoyInEddy(ctx, w, waterY, state, t) {
    const buoyX = w * 0.5;
    const ripple =
      Math.sin(buoyX * 0.014 + t * 1.6) * 4.5 +
      Math.cos(buoyX * 0.026 - t * 1.12) * 2.2;
    const buoyY = waterY + ripple;
    const tiltRad = (state.swellAngleDeg * Math.PI) / 180;

    ctx.save();
    ctx.translate(buoyX, buoyY);
    ctx.rotate(tiltRad);

    // Brass survey float
    ctx.fillStyle = "#c89f58";
    ctx.beginPath();
    ctx.ellipse(0, 2, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#172d3d";
    ctx.fillRect(-10, -4, 20, 6);

    // Instrument mast
    ctx.strokeStyle = "#e6c788";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, -24);
    ctx.stroke();

    const pulse = 0.6 + 0.4 * Math.sin(t * 3.2);
    ctx.fillStyle = `rgba(141, 227, 184, ${pulse})`;
    ctx.beginPath();
    ctx.arc(0, -26, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawShelteredRocks(ctx, w, h, waterY) {
    // Left protective basalt sea-wall & tidepool ledge
    const leftGrad = ctx.createLinearGradient(0, waterY - h * 0.25, w * 0.25, h);
    leftGrad.addColorStop(0, "#354959");
    leftGrad.addColorStop(0.5, "#1f2e3a");
    leftGrad.addColorStop(1, "#111c26");

    ctx.fillStyle = leftGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, waterY - h * 0.22);
    ctx.lineTo(w * 0.09, waterY - h * 0.2);
    ctx.quadraticCurveTo(w * 0.16, waterY - h * 0.08, w * 0.21, waterY + h * 0.04);
    ctx.quadraticCurveTo(w * 0.24, waterY + h * 0.22, w * 0.15, h);
    ctx.closePath();
    ctx.fill();

    // Warm rim-light on left rock crest
    ctx.strokeStyle = "rgba(242, 198, 134, 0.36)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, waterY - h * 0.22);
    ctx.lineTo(w * 0.09, waterY - h * 0.2);
    ctx.quadraticCurveTo(w * 0.16, waterY - h * 0.08, w * 0.21, waterY + h * 0.04);
    ctx.stroke();

    // Right protective granite shelf (with low sea-channel gap)
    const rightGrad = ctx.createLinearGradient(w * 0.75, waterY - h * 0.25, w, h);
    rightGrad.addColorStop(0, "#374b5b");
    rightGrad.addColorStop(0.5, "#1e2c38");
    rightGrad.addColorStop(1, "#101b24");

    ctx.fillStyle = rightGrad;
    ctx.beginPath();
    ctx.moveTo(w, h);
    ctx.lineTo(w, waterY - h * 0.25);
    ctx.lineTo(w * 0.89, waterY - h * 0.22);
    ctx.quadraticCurveTo(w * 0.81, waterY - h * 0.06, w * 0.77, waterY + h * 0.06);
    ctx.quadraticCurveTo(w * 0.75, waterY + h * 0.24, w * 0.85, h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(242, 198, 134, 0.36)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w, waterY - h * 0.25);
    ctx.lineTo(w * 0.89, waterY - h * 0.22);
    ctx.quadraticCurveTo(w * 0.81, waterY - h * 0.06, w * 0.77, waterY + h * 0.06);
    ctx.stroke();

    // Starfish clinging to the intertidal rock shelves
    STARFISH.forEach((s) => {
      const sx = s.xRatio * w;
      const sy = s.yRatio * h;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? s.size : s.size * 0.42;
        const a = (i * Math.PI) / 5;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  }

  Halcyon.renderTidepoolWorld = function renderTidepoolWorld(ctx, w, h, state, alpha) {
    if (alpha <= 0.01) return;

    const presets = Halcyon.LEVEL_PRESETS || {};
    const preset = presets[state.level] || {
      skyTop: "#10283d",
      skyMid: "#295575",
      skyHorizon: "#e4b278",
      waterYRatio: 0.52,
      waveSpeed: 1.4,
      eddySpeed: 0.8,
    };

    const t = state.elapsed;
    const waterY = h * preset.waterYRatio;

    ctx.save();
    ctx.globalAlpha = alpha;

    drawDistantCoveSky(ctx, w, h, waterY, preset, t);
    drawSeabed(ctx, w, h, waterY);
    drawUnderwaterFloraAndFauna(ctx, w, h, waterY, t);
    drawWaterSurfaceAndEddy(ctx, w, h, waterY, state, preset, t);
    drawMoonTideEddies(ctx, w, h, waterY, state, t);
    drawShelteredRocks(ctx, w, h, waterY);

    ctx.restore();
  };
})(window);
