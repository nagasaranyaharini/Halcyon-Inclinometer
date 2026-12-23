(function (global) {
  "use strict";

  const Halcyon = (global.Halcyon = global.Halcyon || {});

  const CLOUDS = [
    { x: 0.12, y: 0.18, scale: 1.1, speed: 0.008, alpha: 0.35 },
    { x: 0.45, y: 0.12, scale: 1.4, speed: 0.005, alpha: 0.25 },
    { x: 0.78, y: 0.22, scale: 0.9, speed: 0.011, alpha: 0.3 },
    { x: 0.92, y: 0.15, scale: 1.2, speed: 0.006, alpha: 0.22 },
  ];

  const BIRDS = [
    { x: 0.22, y: 0.29, speed: 0.018, phase: 0.0, size: 7 },
    { x: 0.26, y: 0.31, speed: 0.016, phase: 1.4, size: 5.5 },
    { x: 0.68, y: 0.24, speed: 0.014, phase: 2.6, size: 6 },
  ];

  function drawSkyAndSun(ctx, w, h, horizonY, t) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, "#0f2438");
    skyGrad.addColorStop(0.42, "#244c6b");
    skyGrad.addColorStop(0.76, "#c27d5b");
    skyGrad.addColorStop(1, "#f2c17d");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizonY + 2);

    // Warm halcyon sun near horizon
    const sunX = w * 0.64;
    const sunY = horizonY - h * 0.055;
    const sunPulse = 1 + Math.sin(t * 0.8) * 0.03;
    const sunRadius = Math.min(w, h) * 0.075 * sunPulse;

    const glow = ctx.createRadialGradient(
      sunX,
      sunY,
      sunRadius * 0.2,
      sunX,
      sunY,
      sunRadius * 4.2
    );
    glow.addColorStop(0, "rgba(255, 236, 185, 0.95)");
    glow.addColorStop(0.25, "rgba(247, 188, 114, 0.45)");
    glow.addColorStop(0.65, "rgba(214, 121, 82, 0.14)");
    glow.addColorStop(1, "rgba(214, 121, 82, 0)");

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius * 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff1cc";
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius * 0.65, 0, Math.PI * 2);
    ctx.fill();

    return { sunX, sunY };
  }

  function drawClouds(ctx, w, h, t) {
    CLOUDS.forEach((c) => {
      const cx = ((c.x + t * c.speed) % 1.25 - 0.12) * w;
      const cy = c.y * h;
      const rw = 90 * c.scale;
      const rh = 18 * c.scale;

      ctx.save();
      ctx.fillStyle = `rgba(252, 224, 188, ${c.alpha})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - rw * 0.45, cy + 4, rw * 0.6, rh * 0.75, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + rw * 0.42, cy + 5, rw * 0.55, rh * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawHeadlandAndLighthouse(ctx, w, h, horizonY, t, zoom) {
    const baseRight = w * (0.28 - zoom * 0.06);
    const cliffPeakY = horizonY - h * (0.12 + zoom * 0.02);

    // Distant headland silhouette
    ctx.save();
    ctx.fillStyle = "#192d3f";
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 2);
    ctx.lineTo(0, horizonY - h * 0.09);
    ctx.quadraticCurveTo(baseRight * 0.4, cliffPeakY, baseRight * 0.72, horizonY - h * 0.06);
    ctx.lineTo(baseRight, horizonY + 2);
    ctx.closePath();
    ctx.fill();

    // Lighthouse tower
    const lhX = baseRight * 0.52;
    const lhBaseY = cliffPeakY + h * 0.025;
    const lhH = h * 0.065;
    const lhW = Math.max(6, w * 0.007);

    ctx.fillStyle = "#e6dcc8";
    ctx.beginPath();
    ctx.moveTo(lhX - lhW * 0.65, lhBaseY);
    ctx.lineTo(lhX - lhW * 0.42, lhBaseY - lhH);
    ctx.lineTo(lhX + lhW * 0.42, lhBaseY - lhH);
    ctx.lineTo(lhX + lhW * 0.65, lhBaseY);
    ctx.closePath();
    ctx.fill();

    // Lantern room
    const lanternY = lhBaseY - lhH;
    ctx.fillStyle = "#12212e";
    ctx.fillRect(lhX - lhW * 0.5, lanternY - 6, lhW, 6);

    // Sweeping lighthouse beam
    const sweep = Math.sin(t * 0.9);
    const beamAlpha = 0.14 + 0.12 * Math.max(0, Math.cos(t * 0.9));
    const beamLen = w * 0.36;
    const beamAngle = -0.08 + sweep * 0.22;

    ctx.save();
    ctx.translate(lhX, lanternY - 3);
    ctx.rotate(beamAngle);
    const beamGrad = ctx.createLinearGradient(0, 0, beamLen, 0);
    beamGrad.addColorStop(0, `rgba(255, 232, 165, ${beamAlpha * 1.9})`);
    beamGrad.addColorStop(1, "rgba(255, 232, 165, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(beamLen, -34);
    ctx.lineTo(beamLen, 34);
    ctx.lineTo(0, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Lantern glow core
    ctx.fillStyle = "#ffe9a3";
    ctx.beginPath();
    ctx.arc(lhX, lanternY - 3, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBirds(ctx, w, h, horizonY, t) {
    ctx.save();
    ctx.strokeStyle = "rgba(20, 38, 56, 0.65)";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";

    BIRDS.forEach((b) => {
      const bx = ((b.x + t * b.speed) % 1.2 - 0.1) * w;
      const by = horizonY * (b.y / 0.35) + Math.sin(t * 1.5 + b.phase) * 6;
      const flap = Math.sin(t * 5.2 + b.phase) * (b.size * 0.45);

      ctx.beginPath();
      ctx.moveTo(bx - b.size, by + flap);
      ctx.quadraticCurveTo(bx - b.size * 0.4, by - Math.abs(flap) * 0.4, bx, by);
      ctx.quadraticCurveTo(bx + b.size * 0.4, by - Math.abs(flap) * 0.4, bx + b.size, by + flap);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawOcean(ctx, w, h, horizonY, sunX, t, zoom) {
    const seaGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    seaGrad.addColorStop(0, "#245473");
    seaGrad.addColorStop(0.35, "#163b54");
    seaGrad.addColorStop(1, "#091b2b");
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Sun shimmer path on the water
    const shimmerW = w * 0.14;
    const shimmerGrad = ctx.createLinearGradient(0, horizonY, 0, h * 0.88);
    shimmerGrad.addColorStop(0, "rgba(255, 224, 158, 0.45)");
    shimmerGrad.addColorStop(0.5, "rgba(242, 178, 102, 0.14)");
    shimmerGrad.addColorStop(1, "rgba(242, 178, 102, 0)");
    ctx.fillStyle = shimmerGrad;
    ctx.beginPath();
    ctx.moveTo(sunX - shimmerW * 0.25, horizonY);
    ctx.lineTo(sunX + shimmerW * 0.25, horizonY);
    ctx.lineTo(sunX + shimmerW * 1.1, h * 0.9);
    ctx.lineTo(sunX - shimmerW * 1.1, h * 0.9);
    ctx.closePath();
    ctx.fill();

    // Multi-layered animated swells
    const layers = [
      { depth: 0.08, amp: 4, freq: 0.012, speed: 0.8, color: "rgba(31, 74, 102, 0.72)", foam: 0.18 },
      { depth: 0.24, amp: 7, freq: 0.009, speed: 1.1, color: "rgba(22, 57, 82, 0.82)", foam: 0.22 },
      { depth: 0.48, amp: 11, freq: 0.0065, speed: 1.45, color: "rgba(15, 42, 62, 0.9)", foam: 0.26 },
      { depth: 0.74, amp: 15, freq: 0.0048, speed: 1.75, color: "rgba(10, 29, 44, 0.96)", foam: 0.3 },
    ];

    const seaHeight = h - horizonY;

    layers.forEach((layer, idx) => {
      const baseY = horizonY + seaHeight * layer.depth;
      ctx.beginPath();
      ctx.moveTo(0, h);

      const step = Math.max(12, Math.floor(w / 70));
      for (let x = 0; x <= w + step; x += step) {
        const wave =
          Math.sin(x * layer.freq + t * layer.speed + idx * 1.3) * layer.amp +
          Math.cos(x * layer.freq * 0.5 - t * layer.speed * 0.6) * (layer.amp * 0.45);
        ctx.lineTo(x, baseY + wave);
      }

      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = layer.color;
      ctx.fill();

      // Subtle crest highlight
      ctx.beginPath();
      for (let x = 0; x <= w + step; x += step) {
        const wave =
          Math.sin(x * layer.freq + t * layer.speed + idx * 1.3) * layer.amp +
          Math.cos(x * layer.freq * 0.5 - t * layer.speed * 0.6) * (layer.amp * 0.45);
        if (x === 0) ctx.moveTo(x, baseY + wave);
        else ctx.lineTo(x, baseY + wave);
      }
      ctx.strokeStyle = `rgba(247, 218, 168, ${layer.foam})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    });

    // Bobbing coastal survey buoy / vessel in foreground-midground
    const buoyX = w * (0.76 - zoom * 0.08);
    const buoyBaseY = horizonY + seaHeight * 0.48;
    const buoyWave =
      Math.sin(buoyX * 0.0065 + t * 1.45 + 2.6) * 11 +
      Math.cos(buoyX * 0.00325 - t * 0.87) * 4.95;
    const buoyTilt = Math.cos(buoyX * 0.0065 + t * 1.45 + 2.6) * 0.14;

    ctx.save();
    ctx.translate(buoyX, buoyBaseY + buoyWave);
    ctx.rotate(buoyTilt);

    // Hull
    ctx.fillStyle = "#111f2c";
    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.lineTo(16, 4);
    ctx.lineTo(11, 13);
    ctx.lineTo(-11, 13);
    ctx.closePath();
    ctx.fill();

    // Mast & brass beacon
    ctx.strokeStyle = "#c9a463";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(0, -18);
    ctx.stroke();

    const beaconAlpha = 0.55 + 0.45 * Math.sin(t * 3.1);
    ctx.fillStyle = `rgba(255, 218, 130, ${beaconAlpha})`;
    ctx.beginPath();
    ctx.arc(0, -20, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  Halcyon.renderCoastalScene = function renderCoastalScene(ctx, w, h, state) {
    const t = state.elapsed;
    const zoom = state.cameraZoom;
    const horizonY = h * (0.56 - zoom * 0.06);

    const { sunX } = drawSkyAndSun(ctx, w, h, horizonY, t);
    drawClouds(ctx, w, h, t);
    drawHeadlandAndLighthouse(ctx, w, h, horizonY, t, zoom);
    drawBirds(ctx, w, h, horizonY, t);
    drawOcean(ctx, w, h, horizonY, sunX, t, zoom);
  };
})(window);
