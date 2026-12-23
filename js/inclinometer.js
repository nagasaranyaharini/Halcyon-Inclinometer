(function (global) {
  "use strict";

  const Halcyon = (global.Halcyon = global.Halcyon || {});

  function drawTitleBackdropAccents(ctx, w, h, state, alpha) {
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;

    const centerX = w * 0.5;
    const arcRadius = Math.min(w, h) * 0.43;
    ctx.save();
    ctx.translate(centerX, h * 0.5);
    ctx.rotate(((state.swellAngleDeg * Math.PI) / 180) * 0.35);

    ctx.strokeStyle = "rgba(232, 198, 134, 0.24)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, 0, arcRadius, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    for (let deg = -40; deg <= 40; deg += 10) {
      const a = -Math.PI / 2 + (deg * Math.PI) / 180;
      const r1 = arcRadius - 5;
      const r2 = arcRadius + (deg === 0 ? 11 : 5);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  function drawNodeChamber(ctx, x, y, ballast, label, isBalanced, t) {
    const nodeW = 28;
    const nodeH = 44;

    ctx.save();
    ctx.translate(x, y);

    // Submerged tether line
    ctx.strokeStyle = "rgba(226, 194, 134, 0.35)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, nodeH * 0.5);
    ctx.lineTo(0, nodeH * 0.5 + 52);
    ctx.stroke();
    ctx.setLineDash([]);

    // Waterline ripple ring around node
    const rippleR = 20 + Math.sin(t * 2.5) * 2.5;
    ctx.strokeStyle = "rgba(180, 242, 224, 0.38)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 4, rippleR, 5.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Glass cylinder body
    ctx.fillStyle = "rgba(11, 28, 42, 0.82)";
    ctx.strokeStyle = "#d8b470";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-nodeW / 2, -nodeH / 2, nodeW, nodeH, 8);
    ctx.fill();
    ctx.stroke();

    // Internal ballast fluid level
    const fillH = Math.max(6, (nodeH - 10) * ballast);
    const fluidGrad = ctx.createLinearGradient(0, nodeH / 2 - fillH, 0, nodeH / 2);
    fluidGrad.addColorStop(0, isBalanced ? "#8de3b8" : "#60b8c4");
    fluidGrad.addColorStop(1, "#1e5d6b");
    ctx.fillStyle = fluidGrad;
    ctx.beginPath();
    ctx.roundRect(-nodeW / 2 + 4, nodeH / 2 - 4 - fillH, nodeW - 8, fillH, 4);
    ctx.fill();

    // Brass top & bottom caps
    ctx.fillStyle = "#c89f58";
    ctx.fillRect(-nodeW / 2 - 2, -nodeH / 2 - 3, nodeW + 4, 6);
    ctx.fillRect(-nodeW / 2 - 2, nodeH / 2 - 3, nodeW + 4, 6);

    // Node label
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f7ebd2";
    ctx.font = `700 10px "Courier New", monospace`;
    ctx.fillText(label, 0, -nodeH / 2 - 14);

    ctx.restore();
  }

  function drawTwoNodeEquipment(ctx, w, h, state) {
    const presets = Halcyon.LEVEL_PRESETS || {};
    const preset = presets[state.level] || { waterYRatio: 0.52 };
    const inc = state.inclinometer;
    const t = state.elapsed;

    const centerX = w * 0.5;
    const centerY = h * preset.waterYRatio;
    const halfSpan = Math.min(185, Math.max(115, w * 0.16));
    const angleRad = (inc.beamAngleDeg * Math.PI) / 180;

    const leftX = centerX - Math.cos(angleRad) * halfSpan;
    const leftY = centerY - Math.sin(angleRad) * halfSpan;
    const rightX = centerX + Math.cos(angleRad) * halfSpan;
    const rightY = centerY + Math.sin(angleRad) * halfSpan;

    ctx.save();

    // Central anchor mast descending to the tidepool floor
    ctx.strokeStyle = "rgba(200, 159, 88, 0.48)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX, h * 0.87);
    ctx.stroke();

    // Articulated connecting brass beam
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(angleRad);

    // Truss shadow & main brass bar
    ctx.fillStyle = "#7c5e2c";
    ctx.fillRect(-halfSpan, -5, halfSpan * 2, 10);

    const beamGrad = ctx.createLinearGradient(0, -6, 0, 6);
    beamGrad.addColorStop(0, "#ebd098");
    beamGrad.addColorStop(0.5, "#b78c47");
    beamGrad.addColorStop(1, "#7c5e2c");
    ctx.fillStyle = beamGrad;
    ctx.fillRect(-halfSpan, -4, halfSpan * 2, 8);

    // Rivets along beam
    ctx.fillStyle = "#f7ebd2";
    for (let rx = -halfSpan + 24; rx <= halfSpan - 24; rx += 32) {
      ctx.beginPath();
      ctx.arc(rx, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Central Spirit-Level Vial
    const vialW = 68;
    const vialH = 16;
    ctx.fillStyle = "rgba(10, 26, 38, 0.9)";
    ctx.strokeStyle = "#e2c286";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-vialW / 2, -vialH / 2 - 14, vialW, vialH, 8);
    ctx.fill();
    ctx.stroke();

    // Center hairlines on spirit vial
    ctx.strokeStyle = "rgba(247, 235, 210, 0.65)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-7, -vialH / 2 - 14);
    ctx.lineTo(-7, vialH / 2 - 14);
    ctx.moveTo(7, -vialH / 2 - 14);
    ctx.lineTo(7, vialH / 2 - 14);
    ctx.stroke();

    // Animated air bubble inside vial (shifts toward high side)
    const bubbleOffset = Math.max(-22, Math.min(22, -inc.beamAngleDeg * 1.1));
    ctx.fillStyle = inc.isBalanced ? "#8de3b8" : "#f2c17d";
    ctx.beginPath();
    ctx.ellipse(bubbleOffset, -14, 7.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Central fulcrum gimbal
    ctx.fillStyle = "#162c3d";
    ctx.strokeStyle = "#e6c788";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = inc.isBalanced ? "#8de3b8" : "#e6c788";
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Render Node A (Left) and Node B (Right)
    drawNodeChamber(ctx, leftX, leftY, inc.nodeABallast, "NODE A", inc.isBalanced, t);
    drawNodeChamber(ctx, rightX, rightY, inc.nodeBBallast, "NODE B", inc.isBalanced, t + 1.4);

    ctx.restore();
  }

  function drawIntroOverlay(ctx, w, h, state, alpha) {
    if (alpha <= 0.01) return;

    const inc = state.inclinometer;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Draw the physical two-node inclinometer equipment in the tidepool
    drawTwoNodeEquipment(ctx, w, h, state);

    const centerX = w * 0.5;

    // Top status pill
    const pillW = Math.min(380, w * 0.84);
    const pillH = 32;
    const pillX = centerX - pillW / 2;
    const pillY = 20;

    ctx.fillStyle = "rgba(9, 21, 33, 0.78)";
    ctx.strokeStyle = "rgba(226, 194, 134, 0.55)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#e8c88a";
    ctx.font = `600 12.5px "Courier New", monospace`;
    const preset = (Halcyon.LEVEL_PRESETS && Halcyon.LEVEL_PRESETS[state.level]) || {
      name: "Morning Calm",
    };
    ctx.fillText(
      `LEVEL ${state.level}/5 · ${preset.name.toUpperCase()}`,
      centerX,
      pillY + pillH / 2
    );

    // Compact Telemetry & Equilibrium HUD in upper sky (above tidepool)
    const hudW = Math.min(430, w * 0.9);
    const hudH = 78;
    const hudX = centerX - hudW / 2;
    const hudY = 66;

    ctx.fillStyle = "rgba(9, 21, 33, 0.74)";
    ctx.strokeStyle = inc.isBalanced
      ? "rgba(141, 227, 184, 0.65)"
      : "rgba(226, 194, 134, 0.42)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(hudX, hudY, hudW, hudH, 12);
    ctx.fill();
    ctx.stroke();

    // Node A & Node B ballast readouts
    ctx.font = `600 11px "Courier New", monospace`;
    ctx.fillStyle = "rgba(244, 235, 217, 0.85)";
    ctx.fillText(`NODE A: ${Math.round(inc.nodeABallast * 100)}%`, hudX + 70, hudY + 24);
    ctx.fillText(`NODE B: ${Math.round(inc.nodeBBallast * 100)}%`, hudX + hudW - 70, hudY + 24);

    // Center Inclination Readout
    const angleText = `${inc.beamAngleDeg >= 0 ? "+" : ""}${inc.beamAngleDeg.toFixed(1)}°`;
    ctx.fillStyle = inc.isBalanced ? "#8de3b8" : "#f7ebd2";
    ctx.font = `700 22px "Courier New", monospace`;
    ctx.fillText(angleText, centerX, hudY + 26);

    // Equilibrium Stability Bar
    const barW = hudW - 48;
    const barH = 8;
    const barX = hudX + 24;
    const barY = hudY + 52;

    ctx.fillStyle = "rgba(18, 40, 58, 0.9)";
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 4);
    ctx.fill();

    ctx.fillStyle = inc.isBalanced ? "#8de3b8" : "#e2c286";
    ctx.beginPath();
    ctx.roundRect(barX, barY, Math.max(4, barW * inc.equilibriumHold), barH, 4);
    ctx.fill();

    ctx.fillStyle = inc.isBalanced ? "#8de3b8" : "rgba(226, 194, 134, 0.85)";
    ctx.font = `600 10px "Courier New", monospace`;
    ctx.fillText(
      inc.isBalanced ? "EQUILIBRIUM LOCKED" : "SHIFT BALLAST TO LEVEL",
      centerX,
      hudY + 68
    );

    // Bottom briefing & controls card
    const cardW = Math.min(540, w * 0.88);
    const cardH = 66;
    const cardX = centerX - cardW / 2;
    const cardY = h - cardH - 18;

    ctx.fillStyle = "rgba(9, 21, 33, 0.78)";
    ctx.strokeStyle = "rgba(226, 194, 134, 0.42)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f7ebd2";
    ctx.font = `500 14.5px Georgia, "Times New Roman", serif`;
    ctx.fillText(
      "Balance Node A and Node B against the Tidepool Eddy swell.",
      centerX,
      cardY + 23
    );

    ctx.fillStyle = "rgba(226, 194, 134, 0.9)";
    ctx.font = `500 11.5px "Courier New", monospace`;
    ctx.fillText(
      "A / D or ← / → to Shift Ballast   ·   R / ESC for Menu",
      centerX,
      cardY + 46
    );

    ctx.restore();
  }

  Halcyon.renderUI = function renderUI(ctx, w, h, state) {
    const titleAlpha = 1 - state.cameraZoom;
    const introAlpha = state.cameraZoom;

    drawTitleBackdropAccents(ctx, w, h, state, titleAlpha);
    drawIntroOverlay(ctx, w, h, state, introAlpha);
  };
})(window);
