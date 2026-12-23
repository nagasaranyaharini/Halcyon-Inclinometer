(function (global) {
  "use strict";

  const GAME_STATES = Object.freeze({
    TITLE: "title",
    TRANSITIONING: "transitioning",
    INTRO: "intro",
  });

  const Halcyon = (global.Halcyon = global.Halcyon || {});
  Halcyon.GAME_STATES = GAME_STATES;

  const state = {
    mode: GAME_STATES.TITLE,
    elapsed: 0,
    transitionProgress: 0,
    transitionDuration: 0.85,
    cameraZoom: 0, // 0 = wide coastal title vista, 1 = settled intro survey view
    swellAngleDeg: 0,
    playerTrimDeg: 0,
    measuredAngleDeg: 0,
    isLevel: false,
    keys: {
      left: false,
      right: false,
    },
  };

  Halcyon.state = state;

  /**
   * Plays a soft, warm brass chime when transitioning into the game.
   * Silently no-ops if Web Audio is unavailable.
   */
  function playStartChime() {
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const freqs = [523.25, 659.25, 783.99]; // C5, E5, G5 warm triad

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.045);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.06 / (idx + 1), now + idx * 0.045 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.9);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + 0.95);
      });
    } catch (_) {
      // Ignore audio errors when autoplay/audio hardware is restricted.
    }
  }

  function announce(text) {
    const el = document.getElementById("sr-status");
    if (el) {
      el.textContent = text;
    }
  }

  Halcyon.transitionToIntro = function transitionToIntro() {
    if (state.mode !== GAME_STATES.TITLE) return false;
    state.mode = GAME_STATES.TRANSITIONING;
    state.transitionProgress = 0;
    playStartChime();
    announce("Transitioning to introductory survey state.");
    return true;
  };

  Halcyon.returnToTitle = function returnToTitle() {
    state.mode = GAME_STATES.TITLE;
    state.transitionProgress = 0;
    state.cameraZoom = 0;
    state.playerTrimDeg = 0;
    announce("Halcyon Inclinometer title screen. Press Space to begin.");
  };

  Halcyon.updateState = function updateState(dt) {
    state.elapsed += dt;

    // Gentle oceanic swell oscillation (in degrees)
    const t = state.elapsed;
    state.swellAngleDeg =
      Math.sin(t * 0.85) * 4.2 + Math.sin(t * 0.37 + 1.1) * 2.1;

    if (state.mode === GAME_STATES.TRANSITIONING) {
      state.transitionProgress = Math.min(
        1,
        state.transitionProgress + dt / state.transitionDuration
      );
      // Smooth easeInOutCubic
      const p = state.transitionProgress;
      state.cameraZoom =
        p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

      if (state.transitionProgress >= 1) {
        state.mode = GAME_STATES.INTRO;
        state.cameraZoom = 1;
        announce(
          "Introductory survey active. Use A and D or Left and Right arrows to trim the inclinometer."
        );
      }
    } else if (state.mode === GAME_STATES.INTRO) {
      const trimSpeed = 14; // degrees per second
      if (state.keys.left) state.playerTrimDeg -= trimSpeed * dt;
      if (state.keys.right) state.playerTrimDeg += trimSpeed * dt;
      state.playerTrimDeg = Math.max(-25, Math.min(25, state.playerTrimDeg));
    }

    state.measuredAngleDeg = state.swellAngleDeg + state.playerTrimDeg;
    state.isLevel = Math.abs(state.measuredAngleDeg) <= 1.5;
  };
})(window);
