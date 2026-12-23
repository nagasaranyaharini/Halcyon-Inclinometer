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

    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      Halcyon.state.keys.left = true;
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      Halcyon.state.keys.right = true;
    }
  }

  function handleKeyUp(e) {
    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      Halcyon.state.keys.left = false;
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      Halcyon.state.keys.right = false;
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

  canvas.addEventListener("pointerdown", () => {
    canvas.focus();
  });

  canvas.focus();
  global.requestAnimationFrame(frame);
})(window);
