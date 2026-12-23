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

  function getBalancePalette(balanceState) {
    const STATES = Halcyon.BALANCE_STATES || {
      BALANCED: "balanced",
      SLIGHTLY_TILTED: "slightly_tilted",
      UNSTABLE: "unstable",
    };

    if (balanceState === STATES.BALANCED) {
      return {
        accent: "#8de3b8",
        border: "rgba(141, 227, 184, 0.7)",
        fluidTop: "#8de3b8",
        statusText: "BALANCED · EQUILIBRIUM",
      };
    }
    if (balanceState === STATES.SLIGHTLY_TILTED) {
      return {
        accent: "#f2c17d",
        border: "rgba(242, 193, 125, 0.65)",
        fluidTop: "#60b8c4",
        statusText: "SLIGHTLY TILTED",
      };
    }
    return {
      accent: "#e87461",
      border: "rgba(232, 116, 97, 0.75)",
      fluidTop: "#e87461",
      statusText: "UNSTABLE · REBALANCE",
    };
  }

  function drawNodeChamber(ctx, x, y, ballast, label, palette, t) {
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
    fluidGrad.addColorStop(0, palette.fluidTop);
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

  /**
   * Returns shared screen-space geometry for the two-node beam and plumb-bobs.
   */
  Halcyon.getInclinometerGeometry = function getInclinometerGeometry(w, h, state) {
    const presets = Halcyon.LEVEL_PRESETS || {};
    const preset = presets[state.level] || { waterYRatio: 0.52 };
    const inc = state.inclinometer;

    const centerX = w * 0.5;
    const centerY = h * preset.waterYRatio;
    const baseHalfSpan = Math.min(185, Math.max(115, w * 0.16));
    const halfSpan = baseHalfSpan * (inc.thermalScale || 1.0);
    const leftArmRad = ((inc.leftArmDeg || 0) * Math.PI) / 180;
    const rightArmRad = ((inc.rightArmDeg || 0) * Math.PI) / 180;
    const angleRad = (inc.beamAngleDeg * Math.PI) / 180;

    const leftX = centerX - Math.cos(leftArmRad) * halfSpan;
    const leftY = centerY - Math.sin(leftArmRad) * halfSpan;
    const rightX = centerX + Math.cos(rightArmRad) * halfSpan;
    const rightY = centerY + Math.sin(rightArmRad) * halfSpan;

    // Platform A, C & B slot coordinates perched above each node
    const platOffsetY = -36;
    const slotSpacing = 24;
    const platformSlots = [];
    ["A", "B"].forEach((plat) => {
      const px = plat === "A" ? leftX : rightX;
      const py = (plat === "A" ? leftY : rightY) + platOffsetY;
      for (let s = 0; s < 3; s++) {
        const localSx = (s - 1) * slotSpacing;
        platformSlots.push({
          location: plat,
          slot: s,
          x: px + localSx,
          y: py,
        });
      }
    });

    // Center Node C 2-slot platform
    for (let s = 0; s < 2; s++) {
      platformSlots.push({
        location: "C",
        slot: s,
        x: centerX + (s === 0 ? -14 : 14),
        y: centerY - 46,
      });
    }

    // Reserve Ballast Tray slots (centered above bottom card)
    const trayY = h - 114;
    const traySlots = [0, 1, 2, 3].map((s) => ({
      location: "tray",
      slot: s,
      x: centerX + (s - 1.5) * 46,
      y: trayY,
    }));

    const allSlots = platformSlots.concat(traySlots);

    const loads = (inc.loads || []).map((load) => {
      if (inc.draggingLoadId === load.id && inc.dragPointer) {
        return { load, x: inc.dragPointer.x, y: inc.dragPointer.y };
      }
      const match = allSlots.find(
        (sl) => sl.location === load.location && sl.slot === load.slot
      );
      return {
        load,
        x: match ? match.x : centerX,
        y: match ? match.y : trayY,
      };
    });

    const bobs = inc.plumbBobs.map((bob) => {
      const localX = bob.normPos * halfSpan;
      const armRad = bob.normPos < 0 ? leftArmRad : rightArmRad;
      const armVel = bob.normPos < 0 ? inc.leftArmVel || 0 : inc.rightArmVel || 0;
      const collarX = centerX + Math.cos(armRad) * localX;
      const collarY = centerY + Math.sin(armRad) * localX;
      // Plumb-bob hangs vertically under gravity (with slight damped lag)
      const swayX = -armVel * 0.15;
      const weightX = collarX + swayX;
      const weightY = collarY + bob.dropLen;
      return { bob, collarX, collarY, weightX, weightY };
    });

    return {
      centerX,
      centerY,
      halfSpan,
      angleRad,
      leftArmRad,
      rightArmRad,
      leftX,
      leftY,
      rightX,
      rightY,
      platformSlots,
      traySlots,
      allSlots,
      loads,
      bobs,
    };
  };

  function drawNodePlatform(ctx, cx, cy, label, isDraggingLoad, slotCount) {
    const slots = slotCount || 3;
    const platW = slots === 2 ? 54 : 78;
    const platH = 9;

    ctx.save();
    ctx.translate(cx, cy);

    // Support struts down to node cap
    ctx.strokeStyle = "#b78c47";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-8, 14);
    ctx.moveTo(14, 0);
    ctx.lineTo(8, 14);
    ctx.stroke();

    // Brass platform deck
    const grad = ctx.createLinearGradient(-platW / 2, 0, platW / 2, 0);
    grad.addColorStop(0, "#9e7738");
    grad.addColorStop(0.5, "#ebd098");
    grad.addColorStop(1, "#9e7738");
    ctx.fillStyle = grad;
    ctx.strokeStyle = "#f7ebd2";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-platW / 2, -platH / 2, platW, platH, 4);
    ctx.fill();
    ctx.stroke();

    // Slot sockets
    for (let s = 0; s < slots; s++) {
      const sx = slots === 2 ? (s === 0 ? -14 : 14) : (s - 1) * 24;
      ctx.fillStyle = isDraggingLoad
        ? "rgba(141, 227, 184, 0.35)"
        : "rgba(9, 21, 33, 0.72)";
      ctx.strokeStyle = isDraggingLoad ? "#8de3b8" : "rgba(226, 194, 134, 0.6)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sx, -platH / 2 - 1, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "rgba(247, 235, 210, 0.78)";
    ctx.font = `700 9px "Courier New", monospace`;
    ctx.fillText(`PLAT ${label}`, 0, -28);

    ctx.restore();
  }

  function drawLoadTray(ctx, w, h, traySlots, isDraggingLoad) {
    const trayW = 212;
    const trayH = 38;
    const trayX = w * 0.5 - trayW / 2;
    const trayY = h - 134;

    ctx.save();
    ctx.fillStyle = "rgba(9, 21, 33, 0.72)";
    ctx.strokeStyle = isDraggingLoad
      ? "rgba(141, 227, 184, 0.6)"
      : "rgba(226, 194, 134, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(trayX, trayY, trayW, trayH, 10);
    ctx.fill();
    ctx.stroke();

    traySlots.forEach((sl) => {
      ctx.fillStyle = "rgba(18, 42, 60, 0.85)";
      ctx.strokeStyle = "rgba(226, 194, 134, 0.32)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "rgba(226, 194, 134, 0.78)";
    ctx.font = `600 9px "Courier New", monospace`;
    ctx.fillText("BALLAST TRAY (DRAG LOADS TO PLATFORMS)", w * 0.5, trayY - 3);
    ctx.restore();
  }

  function drawMovableLoad(ctx, geomLoad, isHovered, isDragging) {
    const { load, x, y } = geomLoad;
    ctx.save();
    ctx.translate(x, y - (isDragging ? 6 : 8));

    if (isHovered || isDragging) {
      ctx.strokeStyle = isDragging ? "#8de3b8" : "#f5dfb0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = load.color;
    ctx.strokeStyle = "#f7ebd2";
    ctx.lineWidth = 1.4;

    if (load.shape === "cylinder") {
      ctx.beginPath();
      ctx.roundRect(-10, -11, 20, 20, 3);
      ctx.fill();
      ctx.stroke();
    } else if (load.shape === "stone") {
      ctx.beginPath();
      ctx.moveTo(-10, 8);
      ctx.lineTo(-11, -2);
      ctx.lineTo(-4, -10);
      ctx.lineTo(7, -9);
      ctx.lineTo(11, 2);
      ctx.lineTo(8, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (load.shape === "weight") {
      ctx.beginPath();
      ctx.moveTo(-9, 8);
      ctx.lineTo(-6, -7);
      ctx.lineTo(6, -7);
      ctx.lineTo(9, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 1, 11, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Weight badge
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#091521";
    ctx.font = `700 9px "Courier New", monospace`;
    ctx.fillText(load.short, 0, 1);

    ctx.restore();
  }

  function drawPlumbBob(ctx, geomBob, isSelected, isHovered, isDragging) {
    const { bob, collarX, collarY, weightX, weightY } = geomBob;

    ctx.save();

    // Plumb line cord
    ctx.strokeStyle = isDragging || isSelected ? "#f7ebd2" : "rgba(232, 198, 134, 0.78)";
    ctx.lineWidth = isDragging ? 2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(collarX, collarY);
    ctx.lineTo(weightX, weightY);
    ctx.stroke();

    // Sliding brass collar on the beam
    ctx.fillStyle = isSelected || isHovered ? "#f5dfb0" : "#c89f58";
    ctx.strokeStyle = isSelected ? "#8de3b8" : "#162c3d";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(collarX - 7, collarY - 7, 14, 14, 3);
    ctx.fill();
    ctx.stroke();

    // Selection / hover halo around the hanging brass plumb-bob
    if (isSelected || isHovered || isDragging) {
      ctx.strokeStyle = isDragging
        ? "#8de3b8"
        : isSelected
        ? "rgba(141, 227, 184, 0.75)"
        : "rgba(245, 223, 176, 0.55)";
      ctx.lineWidth = isDragging ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.arc(weightX, weightY + 4, 16, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Faceted brass plumb-bob weight (teardrop/cone)
    ctx.save();
    ctx.translate(weightX, weightY);
    const bobGrad = ctx.createLinearGradient(-8, -4, 8, 14);
    bobGrad.addColorStop(0, "#f5dfb0");
    bobGrad.addColorStop(0.55, "#c89f58");
    bobGrad.addColorStop(1, "#7c5e2c");

    ctx.fillStyle = bobGrad;
    ctx.strokeStyle = isSelected ? "#8de3b8" : "#223645";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(8, 3);
    ctx.lineTo(0, 15);
    ctx.lineTo(-8, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Label below weight
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = isSelected ? "#8de3b8" : "rgba(247, 235, 210, 0.88)";
    ctx.font = `700 9.5px "Courier New", monospace`;
    ctx.fillText(bob.label, 0, 18);
    ctx.restore();

    ctx.restore();
  }

  function drawArticulatedArm(ctx, centerX, centerY, halfSpan, armRad, armDeg, dir, inc, palette) {
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(armRad);

    const xStart = dir < 0 ? -halfSpan : 0;
    const width = halfSpan;

    ctx.fillStyle = "#7c5e2c";
    ctx.fillRect(xStart, -5, width, 10);

    const beamGrad = ctx.createLinearGradient(0, -6, 0, 6);
    if (inc.thermalPhase === "expansion") {
      beamGrad.addColorStop(0, "#f7c797");
      beamGrad.addColorStop(0.5, "#cc8649");
      beamGrad.addColorStop(1, "#7c4c24");
    } else if (inc.thermalPhase === "contraction") {
      beamGrad.addColorStop(0, "#cbe6f0");
      beamGrad.addColorStop(0.5, "#87a9b8");
      beamGrad.addColorStop(1, "#4e6a78");
    } else {
      beamGrad.addColorStop(0, "#ebd098");
      beamGrad.addColorStop(0.5, "#b78c47");
      beamGrad.addColorStop(1, "#7c5e2c");
    }
    ctx.fillStyle = beamGrad;
    ctx.fillRect(xStart, -4, width, 8);

    // Rivets along arm
    ctx.fillStyle = "#f7ebd2";
    for (let rx = xStart + 24; rx <= xStart + width - 20; rx += 32) {
      ctx.beginPath();
      ctx.arc(rx, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Independent Spirit-Level Vial per arm
    const vialX = dir < 0 ? -halfSpan * 0.5 : halfSpan * 0.5;
    const vialW = 46;
    const vialH = 13;
    ctx.fillStyle = "rgba(10, 26, 38, 0.9)";
    ctx.strokeStyle = "#e2c286";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(vialX - vialW / 2, -vialH / 2 - 13, vialW, vialH, 6);
    ctx.fill();
    ctx.stroke();

    const bubbleOffset = Math.max(-14, Math.min(14, -armDeg * 0.85));
    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.ellipse(vialX + bubbleOffset, -13, 5.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawTwoNodeEquipment(ctx, w, h, state) {
    const inc = state.inclinometer;
    const t = state.elapsed;
    const palette = getBalancePalette(inc.balanceState);
    const portPalette = getBalancePalette(
      (inc.portBalance && inc.portBalance.status) || inc.balanceState
    );
    const stbdPalette = getBalancePalette(
      (inc.starboardBalance && inc.starboardBalance.status) || inc.balanceState
    );
    const geom = Halcyon.getInclinometerGeometry(w, h, state);
    const {
      centerX,
      centerY,
      halfSpan,
      leftArmRad,
      rightArmRad,
      leftX,
      leftY,
      rightX,
      rightY,
      traySlots,
      loads,
      bobs,
    } = geom;

    ctx.save();

    // Central anchor mast descending from Node C to the tidepool floor
    ctx.strokeStyle = "rgba(200, 159, 88, 0.48)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX, h * 0.87);
    ctx.stroke();

    // Interconnected Port (A-C) and Starboard (C-B) articulated arms
    drawArticulatedArm(
      ctx,
      centerX,
      centerY,
      halfSpan,
      leftArmRad,
      inc.leftArmDeg || 0,
      -1,
      inc,
      portPalette
    );
    drawArticulatedArm(
      ctx,
      centerX,
      centerY,
      halfSpan,
      rightArmRad,
      inc.rightArmDeg || 0,
      1,
      inc,
      stbdPalette
    );

    // Render Node A (Port), Node C (Center), and Node B (Starboard)
    drawNodeChamber(ctx, leftX, leftY, inc.nodeABallast, "NODE A", portPalette, t);
    drawNodeChamber(ctx, centerX, centerY + 14, inc.nodeCBallast || 0.5, "NODE C", palette, t + 0.7);
    drawNodeChamber(ctx, rightX, rightY, inc.nodeBBallast, "NODE B", stbdPalette, t + 1.4);

    // Central Node C gimbal hub
    ctx.fillStyle = "#162c3d";
    ctx.strokeStyle = "#e6c788";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Render Platforms A, C, and B
    const isDraggingLoad = Boolean(inc.draggingLoadId);
    drawNodePlatform(ctx, leftX, leftY - 36, "A", isDraggingLoad, 3);
    drawNodePlatform(ctx, centerX, centerY - 46, "C", isDraggingLoad, 2);
    drawNodePlatform(ctx, rightX, rightY - 36, "B", isDraggingLoad, 3);

    // Render Reserve Ballast Tray & Movable Loads
    drawLoadTray(ctx, w, h, traySlots, isDraggingLoad);
    loads.forEach((geomLoad) => {
      drawMovableLoad(
        ctx,
        geomLoad,
        inc.hoveredLoadId === geomLoad.load.id,
        inc.draggingLoadId === geomLoad.load.id
      );
    });

    // Render interactive plumb-bobs suspended from the beam
    bobs.forEach((geomBob, idx) => {
      drawPlumbBob(
        ctx,
        geomBob,
        inc.selectedBobIndex === idx,
        inc.hoveredBobIndex === idx,
        inc.draggingBobIndex === idx
      );
    });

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

    // Top status pill (Level + Score + Time)
    const pillW = Math.min(480, w * 0.72);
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
    ctx.font = `600 11.5px "Courier New", monospace`;
    const preset = (Halcyon.LEVEL_PRESETS && Halcyon.LEVEL_PRESETS[state.level]) || {
      name: "Morning Calm",
    };
    const scoreVal = state.switchback ? state.switchback.score : 0;
    const timeVal = state.switchback ? state.switchback.levelElapsed.toFixed(1) : "0.0";
    ctx.fillText(
      `LVL ${state.level}/5 · ${preset.name.toUpperCase()}  |  SCORE ${scoreVal}  |  ${timeVal}s`,
      centerX,
      pillY + pillH / 2
    );

    // Top-right Quick Audio Pill
    const audioSettings = Halcyon.audio && Halcyon.audio.settings;
    const audioOn =
      !audioSettings || audioSettings.musicEnabled || audioSettings.sfxEnabled;
    const audW = 102;
    const audH = 32;
    const audX = w - audW - 16;
    const audY = 20;
    ctx.fillStyle = "rgba(9, 21, 33, 0.78)";
    ctx.strokeStyle = audioOn
      ? "rgba(141, 227, 184, 0.55)"
      : "rgba(226, 194, 134, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(audX, audY, audW, audH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = audioOn ? "#8de3b8" : "rgba(244, 235, 217, 0.65)";
    ctx.font = `700 11px "Courier New", monospace`;
    ctx.fillText(audioOn ? "♪ AUDIO [M]" : "♪ MUTED [M]", audX + audW / 2, audY + audH / 2);

    // Compact Telemetry & Equilibrium HUD in upper sky (above tidepool)
    const palette = getBalancePalette(inc.balanceState);
    const hudW = Math.min(440, w * 0.9);
    const hudH = 82;
    const hudX = centerX - hudW / 2;
    const hudY = 66;

    ctx.fillStyle = "rgba(9, 21, 33, 0.74)";
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(hudX, hudY, hudW, hudH, 12);
    ctx.fill();
    ctx.stroke();

    // Node A, Node C & Node B load weight + independent arm readouts
    const portCol = getBalancePalette(
      (inc.portBalance && inc.portBalance.status) || inc.balanceState
    ).accent;
    const stbdCol = getBalancePalette(
      (inc.starboardBalance && inc.starboardBalance.status) || inc.balanceState
    ).accent;

    ctx.font = `600 10.5px "Courier New", monospace`;
    ctx.fillStyle = portCol;
    ctx.fillText(
      `A:${inc.nodeALoadKg.toFixed(0)}kg (${(inc.leftArmDeg || 0).toFixed(1)}°)`,
      hudX + 74,
      hudY + 24
    );
    ctx.fillStyle = stbdCol;
    ctx.fillText(
      `B:${inc.nodeBLoadKg.toFixed(0)}kg (${(inc.rightArmDeg || 0).toFixed(1)}°)`,
      hudX + hudW - 74,
      hudY + 24
    );

    // Center Inclination Readout
    const angleText = `${inc.beamAngleDeg >= 0 ? "+" : ""}${inc.beamAngleDeg.toFixed(1)}°`;
    ctx.fillStyle = palette.accent;
    ctx.font = `700 22px "Courier New", monospace`;
    ctx.fillText(angleText, centerX, hudY + 26);

    // Equilibrium Stability Bar (Section Grading Progress)
    const barW = hudW - 48;
    const barH = 8;
    const barX = hudX + 24;
    const barY = hudY + 50;

    ctx.fillStyle = "rgba(18, 40, 58, 0.9)";
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 4);
    ctx.fill();

    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.roundRect(barX, barY, Math.max(4, barW * inc.equilibriumHold), barH, 4);
    ctx.fill();

    const tiltDirTag =
      inc.tiltDirection === "level" ? "" : ` (${inc.tiltDirection.toUpperCase()})`;
    ctx.fillStyle = palette.accent;
    ctx.font = `600 10.5px "Courier New", monospace`;
    const sbState = state.switchback;
    const instPct = sbState ? Math.round(sbState.instabilityMeter * 100) : 0;
    const instTag = instPct > 5 ? `  ·  RISK ${instPct}%` : "";
    ctx.fillText(
      `${palette.statusText}${tiltDirTag}  ·  STABILITY ${inc.stabilityScore}%${instTag}`,
      centerX,
      hudY + 69
    );

    // Coastal Switchback Route Progress Panel (top-left or centered below HUD)
    const sb = state.switchback;
    if (sb && sb.sections) {
      const routeW = Math.min(440, w * 0.9);
      const routeH = 44;
      const routeX = centerX - routeW / 2;
      const routeY = hudY + hudH + 10;

      ctx.fillStyle = "rgba(9, 21, 33, 0.72)";
      ctx.strokeStyle =
        sb.sectionFlashTimer > 0
          ? "#8de3b8"
          : "rgba(226, 194, 134, 0.38)";
      ctx.lineWidth = sb.sectionFlashTimer > 0 ? 1.8 : 1;
      ctx.beginPath();
      ctx.roundRect(routeX, routeY, routeW, routeH, 10);
      ctx.fill();
      ctx.stroke();

      // Draw switchback zigzag nodes & segments on left side of route bar
      const startX = routeX + 26;
      const stepX = 34;
      const baseY = routeY + 22;
      const zigOffsets = [6, -6, 6];

      ctx.strokeStyle = "rgba(226, 194, 134, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      sb.sections.forEach((sec, idx) => {
        const sx = startX + idx * stepX;
        const sy = baseY + (zigOffsets[idx] || 0);
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.stroke();

      sb.sections.forEach((sec, idx) => {
        const sx = startX + idx * stepX;
        const sy = baseY + (zigOffsets[idx] || 0);
        const isCurrent = !sb.routeCompleted && idx === sb.currentSectionIndex;

        ctx.fillStyle = sec.completed
          ? "#8de3b8"
          : isCurrent
          ? "#f2c17d"
          : "rgba(244, 235, 217, 0.3)";
        ctx.beginPath();
        ctx.arc(sx, sy, isCurrent ? 5.5 : 4.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Active Switchback Section Label & Target Grade
      const activeSec = sb.sections[sb.currentSectionIndex];
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      if (sb.routeCompleted) {
        ctx.fillStyle = "#8de3b8";
        ctx.font = `700 11.5px "Courier New", monospace`;
        ctx.fillText(
          `ROUTE GRADED (3/3) · PRESS SPACE FOR LEVEL ${state.level >= 5 ? 1 : state.level + 1}`,
          routeX + 124,
          routeY + routeH / 2
        );
      } else if (activeSec) {
        const effGrade = activeSec.gradeDeg + (state.eddyGradeShiftDeg || 0) * 0.45;
        const gradeSign = effGrade >= 0 ? "+" : "";
        ctx.fillStyle = "#f7ebd2";
        ctx.font = `600 11px "Courier New", monospace`;
        ctx.fillText(
          `SEC ${sb.currentSectionIndex + 1}/3: ${activeSec.name.toUpperCase()}`,
          routeX + 124,
          routeY + 15
        );
        ctx.fillStyle = "#e2c286";
        ctx.font = `600 10px "Courier New", monospace`;
        ctx.fillText(
          `GRADE ${gradeSign}${effGrade.toFixed(1)}° · ☾ ${state.eddyAdvisory || "DRIFTING"}`,
          routeX + 124,
          routeY + 31
        );
      }
      ctx.textAlign = "center";
    }

    // Dynamic Temperature & Thermal Phase Gauge
    const thermW = Math.min(280, w * 0.72);
    const thermH = 26;
    const thermX = centerX - thermW / 2;
    const thermY = hudY + hudH + 60;

    const thermColor =
      inc.thermalPhase === "expansion"
        ? "#f29f67"
        : inc.thermalPhase === "contraction"
        ? "#7ad3e6"
        : "#f7ebd2";
    const thermIcon =
      inc.thermalPhase === "expansion"
        ? "▲"
        : inc.thermalPhase === "contraction"
        ? "▼"
        : "●";

    ctx.fillStyle = "rgba(9, 21, 33, 0.72)";
    ctx.strokeStyle = "rgba(226, 194, 134, 0.32)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(thermX, thermY, thermW, thermH, 13);
    ctx.fill();
    ctx.stroke();

    // Mini thermometer bar
    const tBarX = thermX + 14;
    const tBarW = 68;
    const tBarY = thermY + 10;
    ctx.fillStyle = "rgba(18, 40, 58, 0.9)";
    ctx.beginPath();
    ctx.roundRect(tBarX, tBarY, tBarW, 6, 3);
    ctx.fill();

    const normTemp = Math.max(0.08, Math.min(1, ((inc.thermalValue || 0) + 1) * 0.5));
    ctx.fillStyle = thermColor;
    ctx.beginPath();
    ctx.roundRect(tBarX, tBarY, tBarW * normTemp, 6, 3);
    ctx.fill();

    ctx.fillStyle = thermColor;
    ctx.font = `700 10.5px "Courier New", monospace`;
    ctx.textAlign = "left";
    ctx.fillText(
      `${thermIcon} ${inc.thermalLabel}  ${(inc.tempC || 18).toFixed(1)}°C`,
      tBarX + tBarW + 12,
      thermY + 13.5
    );
    ctx.textAlign = "center";

    // Bottom briefing & directional guidance card
    const cardW = Math.min(560, w * 0.9);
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

    let guidance = "Balance Node A and Node B to grade the active switchback section.";
    if (sb && sb.routeCompleted) {
      guidance = "All 3 switchback sections graded! Press SPACE to advance.";
    } else if (inc.isBalanced) {
      guidance = "Level! Hold steady until the equilibrium bar locks in.";
    } else if (state.level === 2 && sb && sb.levelElapsed < 6.0) {
      guidance = "Rising Flood: Use Platform C to dampen eddies & counter thermal drift.";
    } else if (state.level === 3 && sb && sb.levelElapsed < 6.0) {
      guidance = "Eddy Surge: Coordinate all 5 loads across Platforms A, C & B for steep hairpins.";
    } else if (state.level === 4 && sb && sb.levelElapsed < 6.0) {
      guidance = "Golden Ebb: 3 moon-tide eddies & rapid thermal shifts — coordinate all 3 platforms.";
    } else if (state.level >= 5 && sb && sb.levelElapsed < 6.0) {
      guidance = "Twilight Squall: Master 3 fast eddies, rapid thermal shifts & ±13° summit grades!";
    } else if (inc.tiltDirection === "left") {
      guidance = "Tilted Left — drag weight or slide plumb-bob toward Node B (right).";
    } else if (inc.tiltDirection === "right") {
      guidance = "Tilted Right — drag weight or slide plumb-bob toward Node A (left).";
    }

    ctx.fillStyle = inc.isBalanced ? "#8de3b8" : "#f7ebd2";
    ctx.font = `500 14px Georgia, "Times New Roman", serif`;
    ctx.fillText(guidance, centerX, cardY + 23);

    ctx.fillStyle = "rgba(226, 194, 134, 0.9)";
    ctx.font = `500 10.5px "Courier New", monospace`;
    ctx.fillText(
      "Drag Loads & Bobs · Tab/1-2 Bob · WASD/Arrows · M Mute · R Restart · ESC Menu",
      centerX,
      cardY + 46
    );

    // Section Graded Toast
    if (sb && sb.sectionFlashTimer > 0 && !sb.routeCompleted && sb.lastCompletedName) {
      const toastAlpha = Math.min(1, sb.sectionFlashTimer);
      ctx.save();
      ctx.globalAlpha = alpha * toastAlpha;
      const toastW = Math.min(340, w * 0.8);
      const toastH = 34;
      const toastX = centerX - toastW / 2;
      const toastY = hudY + hudH + 92;
      ctx.fillStyle = "rgba(12, 34, 42, 0.92)";
      ctx.strokeStyle = "#8de3b8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(toastX, toastY, toastW, toastH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#8de3b8";
      ctx.font = `700 11.5px "Courier New", monospace`;
      ctx.fillText(`✓ GRADED: ${sb.lastCompletedName.toUpperCase()}`, centerX, toastY + 17);
      ctx.restore();
    }

    // Level Complete & Performance Evaluation Overlay (WIN)
    if (sb && sb.outcome === "won") {
      const winW = Math.min(440, w * 0.9);
      const winH = 268;
      const winX = centerX - winW / 2;
      const winY = h * 0.5 - winH / 2;

      ctx.fillStyle = "rgba(9, 21, 33, 0.94)";
      ctx.strokeStyle = "#8de3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(winX, winY, winW, winH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#8de3b8";
      ctx.font = `700 11.5px "Courier New", monospace`;
      ctx.fillText(
        state.level >= 5
          ? "ALL 5 COASTAL STATIONS GRADED · CAMPAIGN COMPLETE"
          : "COASTAL SWITCHBACK COMPLETE",
        centerX,
        winY + 24
      );

      ctx.fillStyle = "#f7ebd2";
      ctx.font = `600 22px Georgia, "Times New Roman", serif`;
      ctx.fillText(`Level ${state.level}: ${preset.name}`, centerX, winY + 52);

      // Star rating & performance evaluation badge
      const starStr = "★".repeat(sb.stars) + "☆".repeat(3 - sb.stars);
      ctx.fillStyle = "#f5dfb0";
      ctx.font = `700 20px Georgia, serif`;
      ctx.fillText(starStr, centerX, winY + 84);

      ctx.fillStyle = "#8de3b8";
      ctx.font = `700 12px "Courier New", monospace`;
      ctx.fillText(
        `GRADE ${sb.perfGrade} · ${sb.perfTitle}`,
        centerX,
        winY + 108
      );

      ctx.font = `500 11.5px "Courier New", monospace`;
      sb.sections.forEach((sec, idx) => {
        ctx.fillStyle = "rgba(141, 227, 184, 0.9)";
        ctx.fillText(`✓ ${sec.name}`, centerX, winY + 134 + idx * 18);
      });

      ctx.fillStyle = "#e2c286";
      ctx.font = `700 12px "Courier New", monospace`;
      ctx.fillText(
        `SCORE: ${sb.score}  ·  AVG STABILITY: ${sb.avgStability}%  ·  TIME: ${sb.levelElapsed.toFixed(1)}s`,
        centerX,
        winY + 202
      );

      ctx.fillStyle = "#8de3b8";
      ctx.font = `600 11px "Courier New", monospace`;
      if (state.level < 5) {
        ctx.fillText(`LEVEL ${state.level + 1} UNLOCKED`, centerX, winY + 224);
      } else {
        ctx.fillText("MASTER OF THE TIDEPOOL EDDY", centerX, winY + 224);
      }

      ctx.fillStyle = "#f7ebd2";
      ctx.font = `700 12px "Courier New", monospace`;
      const nextLbl = state.level >= 5 ? "PLAY AGAIN" : `LEVEL ${state.level + 1}`;
      ctx.fillText(
        `[ SPACE: ${nextLbl}  ·  R: RESTART  ·  ESC: MENU ]`,
        centerX,
        winY + 246
      );
    }

    // Survey Failed Overlay (LOSE)
    if (sb && sb.outcome === "lost") {
      const loseW = Math.min(420, w * 0.88);
      const loseH = 196;
      const loseX = centerX - loseW / 2;
      const loseY = h * 0.5 - loseH / 2;

      ctx.fillStyle = "rgba(22, 12, 16, 0.94)";
      ctx.strokeStyle = "#e87461";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(loseX, loseY, loseW, loseH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e87461";
      ctx.font = `700 12px "Courier New", monospace`;
      ctx.fillText("SURVEY FAILED", centerX, loseY + 28);

      ctx.fillStyle = "#f7ebd2";
      ctx.font = `600 21px Georgia, "Times New Roman", serif`;
      ctx.fillText("Inclinometer Rig Capsized", centerX, loseY + 60);

      ctx.fillStyle = "rgba(242, 193, 125, 0.9)";
      ctx.font = `600 11.5px "Courier New", monospace`;
      ctx.fillText(sb.loseReason, centerX, loseY + 92);

      const gradedCount = sb.sections.filter((s) => s.completed).length;
      ctx.fillStyle = "rgba(244, 235, 217, 0.8)";
      ctx.font = `500 11.5px "Courier New", monospace`;
      ctx.fillText(
        `SECTIONS GRADED: ${gradedCount}/3  ·  SCORE: ${sb.score}`,
        centerX,
        loseY + 124
      );

      ctx.fillStyle = "#f7ebd2";
      ctx.font = `700 12px "Courier New", monospace`;
      ctx.fillText(
        "[ PRESS SPACE OR R TO RESTART  ·  ESC: MENU ]",
        centerX,
        loseY + 162
      );
    }

    ctx.restore();
  }

  Halcyon.renderUI = function renderUI(ctx, w, h, state) {
    const titleAlpha = 1 - state.cameraZoom;
    const introAlpha = state.cameraZoom;

    drawTitleBackdropAccents(ctx, w, h, state, titleAlpha);
    drawIntroOverlay(ctx, w, h, state, introAlpha);
  };
})(window);
