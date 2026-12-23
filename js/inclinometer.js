(function (global) {
  "use strict";

  const Halcyon = (global.Halcyon = global.Halcyon || {});

  function drawTitleBackdropAccents(ctx, w, h, state, alpha) {
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Subtle brass framing arc behind the main menu card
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

  function drawIntroOverlay(ctx, w, h, state, alpha) {
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;

    const centerX = w * 0.5;
    const dialY = h * 0.56;
    const dialR = Math.max(92, Math.min(148, Math.min(w, h) * 0.2));

    // Top status pill
    const pillW = Math.min(380, w * 0.84);
    const pillH = 34;
    const pillX = centerX - pillW / 2;
    const pillY = 26;

    ctx.fillStyle = "rgba(9, 21, 33, 0.74)";
    ctx.strokeStyle = "rgba(226, 194, 134, 0.55)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 17);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#e8c88a";
    ctx.font = `600 13px "Courier New", monospace`;
    const preset = (Halcyon.LEVEL_PRESETS && Halcyon.LEVEL_PRESETS[state.level]) || {
      name: "Morning Calm",
    };
    ctx.fillText(
      `LEVEL ${state.level}/5 · ${preset.name.toUpperCase()}`,
      centerX,
      pillY + pillH / 2
    );

    // Brass Inclinometer Dial
    ctx.save();
    ctx.translate(centerX, dialY);

    const bezelGrad = ctx.createLinearGradient(-dialR, -dialR, dialR, dialR);
    bezelGrad.addColorStop(0, "#d8b470");
    bezelGrad.addColorStop(0.5, "#8f6d37");
    bezelGrad.addColorStop(1, "#e5c78a");

    ctx.fillStyle = "rgba(10, 24, 38, 0.78)";
    ctx.strokeStyle = bezelGrad;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, dialR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(232, 198, 134, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, dialR - 12, 0, Math.PI * 2);
    ctx.stroke();

    for (let deg = -40; deg <= 40; deg += 5) {
      const a = -Math.PI / 2 + (deg * Math.PI) / 180;
      const isMajor = deg % 10 === 0;
      const rOuter = dialR - 14;
      const rInner = dialR - (isMajor ? 26 : 20);
      ctx.strokeStyle =
        deg === 0 ? "#8de3b8" : "rgba(244, 235, 217, 0.65)";
      ctx.lineWidth = deg === 0 ? 2.2 : isMajor ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rInner, Math.sin(a) * rInner);
      ctx.lineTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
      ctx.stroke();
    }

    const rad = (state.measuredAngleDeg * Math.PI) / 180;
    ctx.save();
    ctx.rotate(rad);
    ctx.strokeStyle = state.isLevel
      ? "rgba(141, 227, 184, 0.9)"
      : "rgba(242, 193, 125, 0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-dialR * 0.62, 0);
    ctx.lineTo(dialR * 0.62, 0);
    ctx.stroke();

    ctx.strokeStyle = "#f7ebd2";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(0, -(dialR - 22));
    ctx.stroke();

    ctx.fillStyle = state.isLevel ? "#8de3b8" : "#e8c88a";
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const angleText = `${state.measuredAngleDeg >= 0 ? "+" : ""}${state.measuredAngleDeg.toFixed(1)}°`;
    ctx.fillStyle = state.isLevel ? "#8de3b8" : "#f7ebd2";
    ctx.font = `700 22px "Courier New", monospace`;
    ctx.fillText(angleText, 0, dialR * 0.44);

    ctx.fillStyle = state.isLevel
      ? "rgba(141, 227, 184, 0.92)"
      : "rgba(226, 194, 134, 0.85)";
    ctx.font = `600 11px "Courier New", monospace`;
    ctx.fillText(state.isLevel ? "HORIZON LEVEL" : "ADJUST TRIM", 0, dialR * 0.64);

    ctx.restore();

    // Bottom briefing & controls card
    const cardW = Math.min(540, w * 0.88);
    const cardH = 74;
    const cardX = centerX - cardW / 2;
    const cardY = h - cardH - 24;

    ctx.fillStyle = "rgba(9, 21, 33, 0.78)";
    ctx.strokeStyle = "rgba(226, 194, 134, 0.42)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f7ebd2";
    ctx.font = `500 15px Georgia, "Times New Roman", serif`;
    ctx.fillText(
      "Calibrate the brass inclinometer against the Tidepool Eddy swell.",
      centerX,
      cardY + 26
    );

    ctx.fillStyle = "rgba(226, 194, 134, 0.9)";
    ctx.font = `500 12px "Courier New", monospace`;
    ctx.fillText(
      "A / D or ← / → to Trim   ·   R to Return to Menu",
      centerX,
      cardY + 51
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
