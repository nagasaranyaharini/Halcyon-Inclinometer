(function (global) {
  "use strict";

  const Halcyon = (global.Halcyon = global.Halcyon || {});

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  let viewWidth = 0;
  let viewHeight = 0;
  let lastTime = performance.now();

  function resizeCanvas() {
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    viewWidth = global.innerWidth;
    viewHeight = global.innerHeight;
    canvas.width = Math.floor(viewWidth * dpr);
    canvas.height = Math.floor(viewHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  function hitTestPlumbBob(x, y) {
    if (
      Halcyon.state.mode !== Halcyon.GAME_STATES.INTRO ||
      !Halcyon.getInclinometerGeometry
    ) {
      return -1;
    }
    const geom = Halcyon.getInclinometerGeometry(viewWidth, viewHeight, Halcyon.state);
    for (let i = 0; i < geom.bobs.length; i++) {
      const b = geom.bobs[i];
      const dw = Math.hypot(x - b.weightX, y - (b.weightY + 4));
      const dc = Math.hypot(x - b.collarX, y - b.collarY);
      if (dw <= 24 || dc <= 18) {
        return i;
      }
    }
    return -1;
  }

  function updateDraggedBob(x, y) {
    const inc = Halcyon.state.inclinometer;
    if (inc.draggingBobIndex < 0 || !Halcyon.getInclinometerGeometry) return;

    const geom = Halcyon.getInclinometerGeometry(viewWidth, viewHeight, Halcyon.state);
    const { centerX, centerY, halfSpan, angleRad } = geom;
    const bob = inc.plumbBobs[inc.draggingBobIndex];
    if (!bob) return;

    // Project pointer onto rotated beam axis to slide collar smoothly
    const dx = x - centerX;
    const dy = y - centerY;
    const alongBeam = dx * Math.cos(angleRad) + dy * Math.sin(angleRad);
    bob.normPos = Math.max(-0.88, Math.min(0.88, alongBeam / halfSpan));

    // Adjust cord drop length from collar to pointer Y
    const collarY = centerY + Math.sin(angleRad) * (bob.normPos * halfSpan);
    bob.dropLen = Math.max(24, Math.min(76, y - collarY));
  }

  function handleKeyDown(e) {
    if (Halcyon.menu && Halcyon.menu.handleKeyDown(e)) {
      return;
    }

    if (
      (e.code === "KeyR" || e.code === "Escape") &&
      Halcyon.state.mode === Halcyon.GAME_STATES.INTRO
    ) {
      Halcyon.returnToTitle();
      if (Halcyon.menu) Halcyon.menu.syncMenuVisibility();
      return;
    }

    if (Halcyon.state.mode === Halcyon.GAME_STATES.INTRO) {
      const inc = Halcyon.state.inclinometer;
      if (e.code === "Tab") {
        e.preventDefault();
        inc.selectedBobIndex = (inc.selectedBobIndex + 1) % inc.plumbBobs.length;
        if (Halcyon.playMenuTick) Halcyon.playMenuTick();
        return;
      }
      if (e.code === "Digit1") {
        inc.selectedBobIndex = 0;
        if (Halcyon.playMenuTick) Halcyon.playMenuTick();
        return;
      }
      if (e.code === "Digit2") {
        inc.selectedBobIndex = 1;
        if (Halcyon.playMenuTick) Halcyon.playMenuTick();
        return;
      }
    }

    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      Halcyon.state.keys.left = true;
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      Halcyon.state.keys.right = true;
    } else if (e.code === "ArrowUp" || e.code === "KeyW") {
      Halcyon.state.keys.up = true;
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      Halcyon.state.keys.down = true;
    }
  }

  function handleKeyUp(e) {
    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      Halcyon.state.keys.left = false;
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      Halcyon.state.keys.right = false;
    } else if (e.code === "ArrowUp" || e.code === "KeyW") {
      Halcyon.state.keys.up = false;
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      Halcyon.state.keys.down = false;
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;

    Halcyon.updateState(dt);
    if (Halcyon.menu) {
      Halcyon.menu.syncMenuVisibility();
    }

    ctx.clearRect(0, 0, viewWidth, viewHeight);
    if (Halcyon.state.cameraZoom < 0.99) {
      Halcyon.renderCoastalScene(ctx, viewWidth, viewHeight, Halcyon.state);
    }
    if (Halcyon.renderTidepoolWorld && Halcyon.state.cameraZoom > 0.01) {
      Halcyon.renderTidepoolWorld(
        ctx,
        viewWidth,
        viewHeight,
        Halcyon.state,
        Halcyon.state.cameraZoom
      );
    }
    Halcyon.renderUI(ctx, viewWidth, viewHeight, Halcyon.state);

    global.requestAnimationFrame(frame);
  }

  resizeCanvas();
  global.addEventListener("resize", resizeCanvas);
  global.addEventListener("keydown", handleKeyDown);
  global.addEventListener("keyup", handleKeyUp);

  canvas.addEventListener("pointerdown", (e) => {
    canvas.focus();
    const { x, y } = getCanvasCoords(e);
    const hitIdx = hitTestPlumbBob(x, y);
    if (hitIdx >= 0) {
      const inc = Halcyon.state.inclinometer;
      inc.selectedBobIndex = hitIdx;
      inc.draggingBobIndex = hitIdx;
      canvas.style.cursor = "grabbing";
      if (canvas.setPointerCapture) {
        canvas.setPointerCapture(e.pointerId);
      }
      if (Halcyon.playMenuTick) Halcyon.playMenuTick();
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    const { x, y } = getCanvasCoords(e);
    const inc = Halcyon.state.inclinometer;
    if (inc.draggingBobIndex >= 0) {
      updateDraggedBob(x, y);
      canvas.style.cursor = "grabbing";
      return;
    }

    const hitIdx = hitTestPlumbBob(x, y);
    inc.hoveredBobIndex = hitIdx;
    canvas.style.cursor = hitIdx >= 0 ? "grab" : "default";
  });

  function endDrag(e) {
    const inc = Halcyon.state.inclinometer;
    if (inc.draggingBobIndex >= 0) {
      inc.draggingBobIndex = -1;
      if (canvas.releasePointerCapture && e && e.pointerId !== undefined) {
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch (_) {}
      }
      canvas.style.cursor = inc.hoveredBobIndex >= 0 ? "grab" : "default";
    }
  }

  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  canvas.focus();
  global.requestAnimationFrame(frame);
})(window);
