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
    settings: {
      soundEnabled: true,
      calmSwell: false,
    },
  };

  Halcyon.state = state;

  function playTone(freqs, duration, peakGain) {
    if (!state.settings.soundEnabled) return;
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.045);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.045);
        gain.gain.exponentialRampToValueAtTime(
          peakGain / (idx + 1),
          now + idx * 0.045 + 0.03
        );
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          now + idx * 0.045 + duration
        );

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + duration + 0.05);
      });
    } catch (_) {
      // Ignore audio errors when autoplay/audio hardware is restricted.
    }
  }

  Halcyon.playStartChime = function playStartChime() {
    playTone([523.25, 659.25, 783.99], 0.85, 0.06);
  };

  Halcyon.playMenuTick = function playMenuTick() {
    playTone([660], 0.08, 0.025);
  };

  function announce(text) {
    const el = document.getElementById("sr-status");
    if (el) {
      el.textContent = text;
    }
  }

  Halcyon.announce = announce;

  Halcyon.transitionToIntro = function transitionToIntro() {
    if (state.mode !== GAME_STATES.TITLE) return false;
    state.mode = GAME_STATES.TRANSITIONING;
    state.transitionProgress = 0;
    Halcyon.playStartChime();
    announce("Transitioning to introductory survey state.");
    return true;
  };

  Halcyon.returnToTitle = function returnToTitle() {
    state.mode = GAME_STATES.TITLE;
    state.transitionProgress = 0;
    state.cameraZoom = 0;
    state.playerTrimDeg = 0;
    announce("Tidepool Eddy Inclinometer main menu. Press Space to begin survey.");
  };

  Halcyon.updateState = function updateState(dt) {
    const timeScale = state.settings.calmSwell ? 0.55 : 1;
    state.elapsed += dt * timeScale;

    // Gentle oceanic swell oscillation (in degrees)
    const t = state.elapsed;
    const swellAmp = state.settings.calmSwell ? 0.5 : 1;
    state.swellAngleDeg =
      (Math.sin(t * 0.85) * 4.2 + Math.sin(t * 0.37 + 1.1) * 2.1) * swellAmp;

    if (state.mode === GAME_STATES.TRANSITIONING) {
      state.transitionProgress = Math.min(
        1,
        state.transitionProgress + dt / state.transitionDuration
      );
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
      const trimSpeed = 14;
      if (state.keys.left) state.playerTrimDeg -= trimSpeed * dt;
      if (state.keys.right) state.playerTrimDeg += trimSpeed * dt;
      state.playerTrimDeg = Math.max(-25, Math.min(25, state.playerTrimDeg));
    }

    state.measuredAngleDeg = state.swellAngleDeg + state.playerTrimDeg;
    state.isLevel = Math.abs(state.measuredAngleDeg) <= 1.5;
  };
})(window);
