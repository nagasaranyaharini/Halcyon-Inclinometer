(function (global) {
  "use strict";

  const GAME_STATES = Object.freeze({
    TITLE: "title",
    TRANSITIONING: "transitioning",
    INTRO: "intro",
  });

  const BALANCE_STATES = Object.freeze({
    BALANCED: "balanced",
    SLIGHTLY_TILTED: "slightly_tilted",
    UNSTABLE: "unstable",
  });

  const LEVEL_PRESETS = Object.freeze({
    1: {
      name: "Morning Calm",
      skyTop: "#10283d",
      skyMid: "#295575",
      skyHorizon: "#e4b278",
      waterYRatio: 0.52,
      waveSpeed: 1.15,
      eddySpeed: 0.75,
      swellAmp: 0.32,
      thermalRate: 0.22,
      thermalIntensity: 1.5,
      eddyStrength: 1.6,
      eddyDriftMult: 1.0,
      holdRate: 0.55,
    },
    2: {
      name: "Rising Flood",
      skyTop: "#13314a",
      skyMid: "#346a8a",
      skyHorizon: "#d8c18b",
      waterYRatio: 0.48,
      waveSpeed: 1.45,
      eddySpeed: 0.95,
      swellAmp: 0.52,
      thermalRate: 0.28,
      thermalIntensity: 2.4,
      eddyStrength: 2.3,
      eddyDriftMult: 1.25,
      holdRate: 0.48,
    },
    3: {
      name: "Eddy Surge",
      skyTop: "#0f2438",
      skyMid: "#25506d",
      skyHorizon: "#c9956b",
      waterYRatio: 0.5,
      waveSpeed: 1.75,
      eddySpeed: 1.3,
      swellAmp: 0.72,
      thermalRate: 0.34,
      thermalIntensity: 3.2,
      eddyStrength: 2.9,
      eddyDriftMult: 1.45,
      holdRate: 0.44,
    },
    4: {
      name: "Golden Ebb",
      skyTop: "#192940",
      skyMid: "#614c63",
      skyHorizon: "#efa96e",
      waterYRatio: 0.56,
      waveSpeed: 1.55,
      eddySpeed: 1.15,
      swellAmp: 0.88,
      thermalRate: 0.42,
      thermalIntensity: 4.2,
      eddyStrength: 3.4,
      eddyDriftMult: 1.65,
      holdRate: 0.42,
    },
    5: {
      name: "Twilight Squall",
      skyTop: "#0a1624",
      skyMid: "#1e374f",
      skyHorizon: "#8f6965",
      waterYRatio: 0.49,
      waveSpeed: 2.0,
      eddySpeed: 1.55,
      swellAmp: 1.05,
      thermalRate: 0.48,
      thermalIntensity: 5.0,
      eddyStrength: 3.9,
      eddyDriftMult: 1.9,
      holdRate: 0.4,
    },
  });

  const PLATFORM_SLOTS = Object.freeze([
    { platform: "A", slot: 0, label: "A-OUT", lever: -1.25 },
    { platform: "A", slot: 1, label: "A-MID", lever: -1.0 },
    { platform: "A", slot: 2, label: "A-IN", lever: -0.75 },
    { platform: "C", slot: 0, label: "C-PORT", lever: -0.35 },
    { platform: "C", slot: 1, label: "C-STBD", lever: 0.35 },
    { platform: "B", slot: 0, label: "B-IN", lever: 0.75 },
    { platform: "B", slot: 1, label: "B-MID", lever: 1.0 },
    { platform: "B", slot: 2, label: "B-OUT", lever: 1.25 },
  ]);

  function createInitialLoads(level) {
    if (level >= 5) {
      return [
        { id: "iron", name: "Iron Ballast", short: "4kg", mass: 4, color: "#7a8c99", shape: "cylinder", location: "A", slot: 0 },
        { id: "stone", name: "Basalt Core", short: "3kg", mass: 3, color: "#687882", shape: "stone", location: "A", slot: 1 },
        { id: "copper", name: "Copper Core", short: "2kg", mass: 2, color: "#c97a57", shape: "cylinder", location: "tray", slot: 0 },
        { id: "brass", name: "Brass Weight", short: "2kg", mass: 2, color: "#d8b470", shape: "weight", location: "tray", slot: 1 },
        { id: "buoy", name: "Cedar Float", short: "1kg", mass: 1, color: "#c28c59", shape: "float", location: "B", slot: 0 },
      ];
    }
    if (level === 4) {
      return [
        { id: "iron", name: "Iron Ballast", short: "4kg", mass: 4, color: "#7a8c99", shape: "cylinder", location: "A", slot: 0 },
        { id: "stone", name: "Basalt Core", short: "3kg", mass: 3, color: "#687882", shape: "stone", location: "C", slot: 0 },
        { id: "copper", name: "Copper Core", short: "2kg", mass: 2, color: "#c97a57", shape: "cylinder", location: "C", slot: 1 },
        { id: "brass", name: "Brass Weight", short: "2kg", mass: 2, color: "#d8b470", shape: "weight", location: "B", slot: 0 },
        { id: "buoy", name: "Cedar Float", short: "1kg", mass: 1, color: "#c28c59", shape: "float", location: "tray", slot: 0 },
      ];
    }
    if (level === 3) {
      return [
        { id: "iron", name: "Iron Ballast", short: "4kg", mass: 4, color: "#7a8c99", shape: "cylinder", location: "A", slot: 0 },
        { id: "stone", name: "Basalt Core", short: "3kg", mass: 3, color: "#687882", shape: "stone", location: "B", slot: 2 },
        { id: "brass", name: "Brass Weight", short: "2kg", mass: 2, color: "#d8b470", shape: "weight", location: "C", slot: 1 },
        { id: "copper", name: "Copper Core", short: "2kg", mass: 2, color: "#c97a57", shape: "cylinder", location: "tray", slot: 0 },
        { id: "buoy", name: "Cedar Float", short: "1kg", mass: 1, color: "#c28c59", shape: "float", location: "tray", slot: 1 },
      ];
    }
    if (level === 2) {
      return [
        { id: "iron", name: "Iron Ballast", short: "4kg", mass: 4, color: "#7a8c99", shape: "cylinder", location: "A", slot: 0 },
        { id: "stone", name: "Basalt Core", short: "3kg", mass: 3, color: "#687882", shape: "stone", location: "C", slot: 0 },
        { id: "brass", name: "Brass Weight", short: "2kg", mass: 2, color: "#d8b470", shape: "weight", location: "tray", slot: 0 },
        { id: "buoy", name: "Cedar Float", short: "1kg", mass: 1, color: "#c28c59", shape: "float", location: "B", slot: 0 },
      ];
    }
    return [
      { id: "iron", name: "Iron Ballast", short: "4kg", mass: 4, color: "#7a8c99", shape: "cylinder", location: "A", slot: 1 },
      { id: "stone", name: "Basalt Core", short: "3kg", mass: 3, color: "#687882", shape: "stone", location: "tray", slot: 0 },
      { id: "brass", name: "Brass Weight", short: "2kg", mass: 2, color: "#d8b470", shape: "weight", location: "B", slot: 1 },
      { id: "buoy", name: "Cedar Float", short: "1kg", mass: 1, color: "#c28c59", shape: "float", location: "tray", slot: 1 },
    ];
  }

  const SWITCHBACK_ROUTES = Object.freeze({
    1: [
      { name: "Lower Cove Approach", gradeDeg: -5.5 },
      { name: "Basalt Turn", gradeDeg: 6.5 },
      { name: "Shelf Overlook", gradeDeg: -8.0 },
    ],
    2: [
      { name: "Tidewall Ramp", gradeDeg: 7.0 },
      { name: "Floodgate Bend", gradeDeg: -9.5 },
      { name: "Upper Ledge", gradeDeg: 8.5 },
    ],
    3: [
      { name: "Eddy Traverse", gradeDeg: -10.0 },
      { name: "Hairpin Crest", gradeDeg: 11.0 },
      { name: "Channel Point", gradeDeg: -7.5 },
    ],
    4: [
      { name: "Ebb Terrace", gradeDeg: 9.5 },
      { name: "Granite Switch", gradeDeg: -11.5 },
      { name: "Beacon Ridge", gradeDeg: 10.5 },
    ],
    5: [
      { name: "Squall Ascent", gradeDeg: -12.0 },
      { name: "Gale Hairpin", gradeDeg: 13.0 },
      { name: "Cape Summit", gradeDeg: -11.0 },
    ],
  });

  function createSwitchbackState(level) {
    const route = SWITCHBACK_ROUTES[level] || SWITCHBACK_ROUTES[1];
    return {
      sections: route.map((sec, idx) => ({
        index: idx,
        name: sec.name,
        gradeDeg: sec.gradeDeg,
        completed: false,
      })),
      currentSectionIndex: 0,
      routeCompleted: false,
      sectionFlashTimer: 0,
      lastCompletedName: "",
      levelElapsed: 0,
      outcome: "playing", // "playing" | "won" | "lost"
      loseReason: "",
      instabilityMeter: 0, // 0..1; reaches 1 => lost
      score: 0,
      stabilitySum: 0,
      stabilitySamples: 0,
      avgStability: 100,
      stars: 0,
      perfGrade: "A",
      perfTitle: "MASTER SURVEYOR",
    };
  }

  const STORAGE_KEY = "tidepool_eddy_progress_v1";

  function loadUnlockedLevel() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? parseInt(raw, 10) : 1;
      return Number.isFinite(parsed) ? Math.max(1, Math.min(5, parsed)) : 1;
    } catch (_) {
      return 1;
    }
  }

  function saveUnlockedLevel(lvl) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, String(lvl));
      }
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  const Halcyon = (global.Halcyon = global.Halcyon || {});
  Halcyon.GAME_STATES = GAME_STATES;
  Halcyon.BALANCE_STATES = BALANCE_STATES;
  Halcyon.LEVEL_PRESETS = LEVEL_PRESETS;
  Halcyon.PLATFORM_SLOTS = PLATFORM_SLOTS;
  Halcyon.SWITCHBACK_ROUTES = SWITCHBACK_ROUTES;

  const state = {
    mode: GAME_STATES.TITLE,
    level: 1,
    unlockedLevel: loadUnlockedLevel(),
    elapsed: 0,
    transitionProgress: 0,
    transitionDuration: 0.85,
    cameraZoom: 0, // 0 = wide coastal title vista, 1 = settled intro survey view
    swellAngleDeg: 0,
    playerTrimDeg: 0,
    measuredAngleDeg: 0,
    // Multi-node interconnected inclinometer equipment state (Node A - Node C - Node B)
    inclinometer: {
      beamAngleDeg: 0,
      beamAngularVel: 0,
      leftArmDeg: 0,
      leftArmVel: 0,
      rightArmDeg: 0,
      rightArmVel: 0,
      portBalance: { status: BALANCE_STATES.BALANCED, label: "BALANCED", stabilityScore: 100 },
      starboardBalance: { status: BALANCE_STATES.BALANCED, label: "BALANCED", stabilityScore: 100 },
      trimBias: 0,
      nodeABallast: 0.5,
      nodeCBallast: 0.5,
      nodeBBallast: 0.5,
      equilibriumHold: 0, // 0..1 progress while held level
      isBalanced: false,
      balanceState: BALANCE_STATES.BALANCED,
      balanceLabel: "BALANCED",
      tiltDirection: "level",
      stabilityScore: 100,
      plumbBobs: [
        { id: 0, label: "BOB 1", normPos: -0.45, dropLen: 46, mass: 1.0 },
        { id: 1, label: "BOB 2", normPos: 0.45, dropLen: 46, mass: 1.0 },
      ],
      selectedBobIndex: 0,
      hoveredBobIndex: -1,
      draggingBobIndex: -1,
      loads: createInitialLoads(),
      hoveredLoadId: null,
      draggingLoadId: null,
      nodeALoadKg: 4.0,
      nodeCLoadKg: 0.0,
      nodeBLoadKg: 2.0,
      thermalValue: 0, // -1 (contraction) .. +1 (expansion)
      tempC: 18.0,
      thermalPhase: "ambient", // "expansion" | "contraction" | "ambient"
      thermalLabel: "AMBIENT",
      thermalScale: 1.0,
    },
    switchback: createSwitchbackState(1),
    moonEddies: [
      { id: 0, normX: 0.3, speed: 0.045, radius: 0.13, polarity: 1, phase: 0 },
      { id: 1, normX: 0.7, speed: -0.036, radius: 0.12, polarity: -1, phase: 1.8 },
    ],
    eddyAdvisory: "DRIFTING",
    eddyGradeShiftDeg: 0,
    isLevel: false,
    keys: {
      left: false,
      right: false,
      up: false,
      down: false,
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

  Halcyon.playSectionCompleteChime = function playSectionCompleteChime() {
    playTone([587.33, 739.99, 880.0], 0.65, 0.055);
  };

  Halcyon.playLoseTone = function playLoseTone() {
    playTone([261.63, 220.0, 174.61], 0.6, 0.055);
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

  Halcyon.loadLevel = function loadLevel(levelNum) {
    const clamped = Math.max(1, Math.min(state.unlockedLevel || 1, levelNum));
    state.level = clamped;
    state.inclinometer.beamAngleDeg = 0;
    state.inclinometer.beamAngularVel = 0;
    state.inclinometer.leftArmDeg = 0;
    state.inclinometer.leftArmVel = 0;
    state.inclinometer.rightArmDeg = 0;
    state.inclinometer.rightArmVel = 0;
    state.inclinometer.portBalance = { status: BALANCE_STATES.BALANCED, label: "BALANCED", stabilityScore: 100 };
    state.inclinometer.starboardBalance = { status: BALANCE_STATES.BALANCED, label: "BALANCED", stabilityScore: 100 };
    state.inclinometer.trimBias = 0;
    state.inclinometer.equilibriumHold = 0;
    state.inclinometer.isBalanced = false;
    state.inclinometer.balanceState = BALANCE_STATES.BALANCED;
    state.inclinometer.balanceLabel = "BALANCED";
    state.inclinometer.tiltDirection = "level";
    state.inclinometer.stabilityScore = 100;
    state.inclinometer.plumbBobs[0].normPos = -0.45;
    state.inclinometer.plumbBobs[0].dropLen = 46;
    state.inclinometer.plumbBobs[1].normPos = 0.45;
    state.inclinometer.plumbBobs[1].dropLen = 46;
    state.inclinometer.selectedBobIndex = 0;
    state.inclinometer.hoveredBobIndex = -1;
    state.inclinometer.draggingBobIndex = -1;
    state.inclinometer.loads = createInitialLoads(clamped);
    state.inclinometer.hoveredLoadId = null;
    state.inclinometer.draggingLoadId = null;
    state.switchback = createSwitchbackState(clamped);
    const preset = LEVEL_PRESETS[clamped] || LEVEL_PRESETS[1];
    const driftMult = preset.eddyDriftMult || 1.0;
    if (clamped >= 4) {
      state.moonEddies = [
        { id: 0, normX: 0.24, speed: 0.048 * driftMult, radius: 0.12, polarity: 1, phase: 0 },
        { id: 1, normX: 0.5, speed: -0.04 * driftMult, radius: 0.11, polarity: -1, phase: 1.5 },
        { id: 2, normX: 0.76, speed: 0.035 * driftMult, radius: 0.12, polarity: 1, phase: 3.1 },
      ];
    } else {
      state.moonEddies = [
        { id: 0, normX: 0.3, speed: 0.045 * driftMult, radius: 0.13, polarity: 1, phase: 0 },
        { id: 1, normX: 0.7, speed: -0.036 * driftMult, radius: 0.12, polarity: -1, phase: 1.8 },
      ];
    }
    announce(`Level ${clamped} of 5: ${preset.name}. Grade the coastal switchback route.`);
  };

  Halcyon.restartLevel = function restartLevel() {
    Halcyon.loadLevel(state.level);
    Halcyon.playMenuTick();
  };

  Halcyon.advanceToNextLevel = function advanceToNextLevel() {
    const next = state.level >= 5 ? 1 : state.level + 1;
    if (next <= state.unlockedLevel) {
      Halcyon.loadLevel(next);
      Halcyon.playStartChime();
    }
  };

  Halcyon.returnToTitle = function returnToTitle() {
    state.mode = GAME_STATES.TITLE;
    state.transitionProgress = 0;
    state.cameraZoom = 0;
    state.playerTrimDeg = 0;
    Halcyon.loadLevel(1);
    state.inclinometer.plumbBobs[0].normPos = -0.45;
    state.inclinometer.plumbBobs[0].dropLen = 46;
    state.inclinometer.plumbBobs[1].normPos = 0.45;
    state.inclinometer.plumbBobs[1].dropLen = 46;
    state.inclinometer.selectedBobIndex = 0;
    state.inclinometer.hoveredBobIndex = -1;
    announce("Tidepool Eddy Inclinometer main menu. Press Space to begin survey.");
  };

  /**
   * Core balance calculation system: evaluates whether the two inclinometer
   * nodes are balanced, slightly tilted, or unstable based on beam angle,
   * angular velocity, and level tolerances.
   */
  Halcyon.calculateBalanceState = function calculateBalanceState(
    beamAngleDeg,
    beamAngularVel,
    level
  ) {
    const absAngle = Math.abs(beamAngleDeg);
    const absVel = Math.abs(beamAngularVel);

    // Slight tolerance tightening on higher levels while keeping Level 1 forgiving
    const levelFactor = Math.max(0, (level || 1) - 1) * 0.1;
    const balancedMaxDeg = Math.max(1.4, 2.0 - levelFactor);
    const tiltedMaxDeg = Math.max(6.5, 8.5 - levelFactor * 2);

    let status = BALANCE_STATES.UNSTABLE;
    let label = "UNSTABLE";

    if (absAngle <= balancedMaxDeg && absVel <= 6.5) {
      status = BALANCE_STATES.BALANCED;
      label = "BALANCED";
    } else if (absAngle <= tiltedMaxDeg && absVel <= 18.0) {
      status = BALANCE_STATES.SLIGHTLY_TILTED;
      label = "SLIGHTLY TILTED";
    }

    const tiltDirection =
      absAngle <= 0.6 ? "level" : beamAngleDeg < 0 ? "left" : "right";

    // Normalized 0..100 stability score combining angle deviation and angular motion
    const anglePenalty = Math.min(1, absAngle / 16) * 75;
    const velPenalty = Math.min(1, absVel / 25) * 25;
    const stabilityScore = Math.max(
      0,
      Math.min(100, Math.round(100 - anglePenalty - velPenalty))
    );

    return { status, label, tiltDirection, stabilityScore };
  };

  /**
   * Returns localized moon-tide eddy vertical force (in degrees-equivalent) at normX.
   */
  Halcyon.getEddyForceAt = function getEddyForceAt(normX) {
    const preset = LEVEL_PRESETS[state.level] || LEVEL_PRESETS[1];
    const strength = preset.eddyStrength || 1.6;
    let force = 0;
    state.moonEddies.forEach((eddy) => {
      const dist = Math.abs(normX - eddy.normX);
      if (dist < eddy.radius) {
        const falloff = Math.cos((dist / eddy.radius) * (Math.PI * 0.5));
        force += falloff * eddy.polarity * strength;
      }
    });
    return force;
  };

  /**
   * Computes vertical wave offset (px) at normalized x (0..1) for the tidepool surface.
   */
  Halcyon.getWaveOffsetAt = function getWaveOffsetAt(normX) {
    const preset = LEVEL_PRESETS[state.level] || LEVEL_PRESETS[1];
    const t = state.elapsed;
    const swellAmp = (state.settings.calmSwell ? 0.5 : 1) * preset.swellAmp;
    return (
      (Math.sin(normX * 9.5 + t * preset.waveSpeed) * 5.5 +
        Math.cos(normX * 16 - t * preset.waveSpeed * 0.7) * 2.5) *
      swellAmp
    );
  };

  Halcyon.updateState = function updateState(dt) {
    const timeScale = state.settings.calmSwell ? 0.55 : 1;
    state.elapsed += dt * timeScale;

    // Gentle oceanic swell oscillation (in degrees), scaled by level preset
    const t = state.elapsed;
    const preset = LEVEL_PRESETS[state.level] || LEVEL_PRESETS[1];
    const swellAmp = (state.settings.calmSwell ? 0.5 : 1) * preset.swellAmp;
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
      const inc = state.inclinometer;
      const slideSpeed = 0.85; // normalized beam units per second
      const dropSpeed = 42; // pixels per second

      // Keyboard repositioning of the currently selected plumb-bob
      const selBob = inc.plumbBobs[inc.selectedBobIndex];
      if (selBob && inc.draggingBobIndex === -1) {
        if (state.keys.left) selBob.normPos -= slideSpeed * dt;
        if (state.keys.right) selBob.normPos += slideSpeed * dt;
        if (state.keys.up) selBob.dropLen -= dropSpeed * dt;
        if (state.keys.down) selBob.dropLen += dropSpeed * dt;

        selBob.normPos = Math.max(-0.88, Math.min(0.88, selBob.normPos));
        selBob.dropLen = Math.max(24, Math.min(76, selBob.dropLen));
      }

      // Compute strategic weight distribution from movable loads across Nodes A, C, and B
      let nodeAKg = 0;
      let nodeCKg = 0;
      let nodeBKg = 0;
      let portLoadMoment = 0;
      let stbdLoadMoment = 0;

      inc.loads.forEach((load) => {
        if (load.location === "A" || load.location === "C" || load.location === "B") {
          const slotDef = PLATFORM_SLOTS.find(
            (s) => s.platform === load.location && s.slot === load.slot
          );
          const lever = slotDef ? slotDef.lever : 0;
          if (load.location === "A") {
            nodeAKg += load.mass;
            portLoadMoment += load.mass * lever;
          } else if (load.location === "B") {
            nodeBKg += load.mass;
            stbdLoadMoment += load.mass * lever;
          } else {
            nodeCKg += load.mass;
            // Center Node C distributes coupling trim across both arms
            portLoadMoment += load.mass * lever * 0.65;
            stbdLoadMoment += load.mass * lever * 0.65;
          }
        }
      });

      inc.nodeALoadKg = nodeAKg;
      inc.nodeCLoadKg = nodeCKg;
      inc.nodeBLoadKg = nodeBKg;

      // Dynamic temperature system: alternates between expansion and contraction
      const levelPreset = LEVEL_PRESETS[state.level] || LEVEL_PRESETS[1];
      const thermalWave = Math.sin(state.elapsed * levelPreset.thermalRate);
      inc.thermalValue = thermalWave;
      inc.tempC = 18.0 + thermalWave * 8.0; // 10.0°C to 26.0°C
      inc.thermalScale = 1.0 + thermalWave * 0.065; // physical beam expansion/contraction

      if (thermalWave > 0.25) {
        inc.thermalPhase = "expansion";
        inc.thermalLabel = "EXPANSION";
      } else if (thermalWave < -0.25) {
        inc.thermalPhase = "contraction";
        inc.thermalLabel = "CONTRACTION";
      } else {
        inc.thermalPhase = "ambient";
        inc.thermalLabel = "AMBIENT";
      }

      const thermalTorqueDeg = thermalWave * levelPreset.thermalIntensity;
      const leverExpansionFactor = 1.0 + thermalWave * 0.1;

      // Independent plumb-bob moments + combined rig moment
      let portBobMoment = 0;
      let stbdBobMoment = 0;
      inc.plumbBobs.forEach((bob) => {
        const m = bob.normPos * bob.mass * (0.85 + (bob.dropLen / 76) * 0.3);
        if (bob.normPos < 0) portBobMoment += m;
        else stbdBobMoment += m;
      });

      const netLoadMoment = portLoadMoment + stbdLoadMoment;
      const netBobMoment = portBobMoment + stbdBobMoment;
      const combinedMoment =
        netLoadMoment * 0.24 * leverExpansionFactor + netBobMoment * 0.72;
      inc.trimBias = Math.max(-1, Math.min(1, combinedMoment / 1.4));

      // Local arm flex bias from asymmetric node loading & plumb-bob positions
      const portLocalFlex =
        (portLoadMoment * 0.06 + portBobMoment * 0.18) * leverExpansionFactor;
      const stbdLocalFlex =
        (stbdLoadMoment * 0.06 + stbdBobMoment * 0.18) * leverExpansionFactor;

      // Distribute visual ballast across Node A, Node C, and Node B
      inc.nodeABallast = Math.max(0.15, Math.min(0.9, 0.5 - inc.trimBias * 0.35));
      inc.nodeCBallast = Math.max(0.2, Math.min(0.9, 0.4 + nodeCKg * 0.08));
      inc.nodeBBallast = Math.max(0.15, Math.min(0.9, 0.5 + inc.trimBias * 0.35));

      // Update moving moon-tide eddies drifting across the tidepool
      state.moonEddies.forEach((eddy) => {
        eddy.normX += eddy.speed * dt;
        if (eddy.normX > 0.8) {
          eddy.normX = 0.8;
          eddy.speed = -Math.abs(eddy.speed);
        } else if (eddy.normX < 0.2) {
          eddy.normX = 0.2;
          eddy.speed = Math.abs(eddy.speed);
        }
      });

      const eddyForceA = Halcyon.getEddyForceAt(0.36);
      const eddyForceC = Halcyon.getEddyForceAt(0.5);
      const eddyForceB = Halcyon.getEddyForceAt(0.64);
      const eddyShift = (eddyForceB - eddyForceA) * 0.65 + eddyForceC * 0.35;
      state.eddyGradeShiftDeg = eddyShift;

      if (Math.abs(eddyForceA) > Math.abs(eddyForceB) && Math.abs(eddyForceA) > 0.4) {
        state.eddyAdvisory = eddyForceA > 0 ? "PORT SURGE" : "PORT VORTEX";
      } else if (Math.abs(eddyForceB) > 0.4) {
        state.eddyAdvisory = eddyForceB > 0 ? "STBD SURGE" : "STBD VORTEX";
      } else if (Math.abs(eddyForceC) > 0.4) {
        state.eddyAdvisory = "CENTER EDDY";
      } else {
        state.eddyAdvisory = "DRIFTING";
      }

      // Differential wave heights across Node A (0.36), Node C (0.50), and Node B (0.64)
      const waveA = Halcyon.getWaveOffsetAt(0.36);
      const waveC = Halcyon.getWaveOffsetAt(0.5);
      const waveB = Halcyon.getWaveOffsetAt(0.64);
      const portWaveSlope =
        (waveC - waveA) * 1.1 + state.swellAngleDeg * 0.55 - eddyForceA * 0.7;
      const stbdWaveSlope =
        (waveB - waveC) * 1.1 + state.swellAngleDeg * 0.55 + eddyForceB * 0.7;

      // Active switchback section terrain grade + dynamic moon-tide eddy shift
      const sb = state.switchback;
      const activeSection = sb.sections[sb.currentSectionIndex];
      const sectionGradeDeg =
        !sb.routeCompleted && activeSection
          ? activeSection.gradeDeg + eddyShift * 0.45
          : 0;

      if (sb.sectionFlashTimer > 0) {
        sb.sectionFlashTimer = Math.max(0, sb.sectionFlashTimer - dt);
      }

      // Interconnected arm physics with cross-node coupling at Center Node C
      const springK = 14.0;
      const damping = 5.2;
      const coupling = Math.max(0.12, 0.28 - nodeCKg * 0.025);

      const targetLeft =
        portWaveSlope +
        sectionGradeDeg +
        thermalTorqueDeg +
        inc.trimBias * 20.0 +
        portLocalFlex * 3.0 +
        inc.rightArmDeg * coupling;
      const targetRight =
        stbdWaveSlope +
        sectionGradeDeg +
        thermalTorqueDeg +
        inc.trimBias * 20.0 +
        stbdLocalFlex * 3.0 +
        inc.leftArmDeg * coupling;

      const accelLeft =
        (targetLeft - inc.leftArmDeg) * springK - inc.leftArmVel * damping;
      const accelRight =
        (targetRight - inc.rightArmDeg) * springK - inc.rightArmVel * damping;

      inc.leftArmVel += accelLeft * dt;
      inc.rightArmVel += accelRight * dt;
      inc.leftArmDeg = Math.max(
        -32,
        Math.min(32, inc.leftArmDeg + inc.leftArmVel * dt)
      );
      inc.rightArmDeg = Math.max(
        -32,
        Math.min(32, inc.rightArmDeg + inc.rightArmVel * dt)
      );

      inc.beamAngleDeg = (inc.leftArmDeg + inc.rightArmDeg) * 0.5;
      inc.beamAngularVel = (inc.leftArmVel + inc.rightArmVel) * 0.5;

      // Independent balance calculations for Port (A-C) and Starboard (C-B)
      inc.portBalance = Halcyon.calculateBalanceState(
        inc.leftArmDeg,
        inc.leftArmVel,
        state.level
      );
      inc.starboardBalance = Halcyon.calculateBalanceState(
        inc.rightArmDeg,
        inc.rightArmVel,
        state.level
      );

      // Coordinated multi-node system balance
      if (
        inc.portBalance.status === BALANCE_STATES.UNSTABLE ||
        inc.starboardBalance.status === BALANCE_STATES.UNSTABLE
      ) {
        inc.balanceState = BALANCE_STATES.UNSTABLE;
        inc.balanceLabel = "UNSTABLE";
      } else if (
        inc.portBalance.status === BALANCE_STATES.BALANCED &&
        inc.starboardBalance.status === BALANCE_STATES.BALANCED
      ) {
        inc.balanceState = BALANCE_STATES.BALANCED;
        inc.balanceLabel = "BALANCED";
      } else {
        inc.balanceState = BALANCE_STATES.SLIGHTLY_TILTED;
        inc.balanceLabel = "SLIGHTLY TILTED";
      }

      inc.tiltDirection =
        Math.abs(inc.beamAngleDeg) <= 0.6
          ? "level"
          : inc.beamAngleDeg < 0
          ? "left"
          : "right";
      inc.stabilityScore = Math.round(
        (inc.portBalance.stabilityScore + inc.starboardBalance.stabilityScore) * 0.5
      );
      const wasBalanced = inc.isBalanced;
      inc.isBalanced = inc.balanceState === BALANCE_STATES.BALANCED;
      if (!wasBalanced && inc.isBalanced && Halcyon.audio) {
        Halcyon.audio.playBalanceLock();
      }

      if (sb.outcome === "playing") {
        sb.levelElapsed += dt;
        sb.stabilitySum += inc.stabilityScore;
        sb.stabilitySamples += 1;
        sb.avgStability = Math.round(sb.stabilitySum / sb.stabilitySamples);

        if (inc.balanceState === BALANCE_STATES.BALANCED) {
          sb.instabilityMeter = Math.max(0, sb.instabilityMeter - dt * 0.18);
          const holdRate = levelPreset.holdRate || 0.52;
          inc.equilibriumHold = Math.min(1, inc.equilibriumHold + dt * holdRate);
          if (inc.equilibriumHold >= 1) {
            if (activeSection) {
              activeSection.completed = true;
              sb.lastCompletedName = activeSection.name;
            }
            inc.equilibriumHold = 0;
            sb.score += 300;
            sb.sectionFlashTimer = 1.6;
            Halcyon.playSectionCompleteChime();

            if (sb.currentSectionIndex < sb.sections.length - 1) {
              sb.currentSectionIndex += 1;
              const nextSec = sb.sections[sb.currentSectionIndex];
              announce(`Section graded! Next: ${nextSec.name}.`);
            } else {
              sb.routeCompleted = true;
              sb.outcome = "won";

              // Compute final score & performance evaluation
              const timeBonus = Math.max(0, Math.round((75 - sb.levelElapsed) * 6));
              const stabilityBonus = sb.avgStability * 5;
              sb.score += timeBonus + stabilityBonus;

              if (sb.score >= 1450) {
                sb.stars = 3;
                sb.perfGrade = "S";
                sb.perfTitle = "MASTER SURVEYOR";
              } else if (sb.score >= 1150) {
                sb.stars = 2;
                sb.perfGrade = "A";
                sb.perfTitle = "CERTIFIED SURVEYOR";
              } else {
                sb.stars = 1;
                sb.perfGrade = "B";
                sb.perfTitle = "FIELD QUALIFIED";
              }

              // Unlock next level
              if (state.level < 5 && state.unlockedLevel <= state.level) {
                state.unlockedLevel = state.level + 1;
                saveUnlockedLevel(state.unlockedLevel);
              }
              if (Halcyon.audio) {
                Halcyon.audio.playLevelWin();
              }

              announce(
                `Level ${state.level} complete! Score ${sb.score}, Grade ${sb.perfGrade}. Press Space for next level.`
              );
            }
          }
        } else if (inc.balanceState === BALANCE_STATES.SLIGHTLY_TILTED) {
          sb.instabilityMeter = Math.max(0, sb.instabilityMeter - dt * 0.04);
          inc.equilibriumHold = Math.max(0, inc.equilibriumHold - dt * 0.12);
        } else {
          sb.instabilityMeter = Math.min(1, sb.instabilityMeter + dt * 0.14);
          inc.equilibriumHold = Math.max(0, inc.equilibriumHold - dt * 0.45);
          if (sb.instabilityMeter >= 1) {
            sb.outcome = "lost";
            sb.loseReason = "PROLONGED INSTABILITY · RIG CAPSIZED";
            Halcyon.playLoseTone();
            announce("Survey failed due to prolonged instability. Press Space or R to restart.");
          }
        }
      }

      state.playerTrimDeg = inc.trimBias * 20.0;
    }

    state.measuredAngleDeg =
      state.mode === GAME_STATES.INTRO
        ? state.inclinometer.beamAngleDeg
        : state.swellAngleDeg + state.playerTrimDeg;
    state.isLevel = Math.abs(state.measuredAngleDeg) <= 1.5;
  };
})(window);
