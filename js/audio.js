(function (global) {
  "use strict";

  const Halcyon = (global.Halcyon = global.Halcyon || {});
  const AUDIO_STORAGE_KEY = "tidepool_eddy_audio_v1";

  function loadAudioSettings() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(AUDIO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          musicEnabled: parsed.musicEnabled !== false,
          sfxEnabled: parsed.sfxEnabled !== false,
          masterVolume:
            typeof parsed.masterVolume === "number"
              ? Math.max(0, Math.min(1, parsed.masterVolume))
              : 0.7,
        };
      }
    } catch (_) {}
    return { musicEnabled: true, sfxEnabled: true, masterVolume: 0.7 };
  }

  function saveAudioSettings(settings) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(settings));
      }
    } catch (_) {}
  }

  const audioSettings = loadAudioSettings();
  let audioCtx = null;
  let masterGain = null;
  let musicGain = null;
  let musicTimer = null;
  let musicStep = 0;

  // Warm C-major / A-minor coastal pentatonic motif
  const MELODY_NOTES = [
    261.63, 329.63, 392.0, 523.25,
    293.66, 392.0, 440.0, 329.63,
    220.0, 261.63, 329.63, 392.0,
    196.0, 293.66, 392.0, 329.63,
  ];

  function ensureContext() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = audioSettings.masterVolume;
      masterGain.connect(audioCtx.destination);

      musicGain = audioCtx.createGain();
      musicGain.gain.value = audioSettings.musicEnabled ? 0.16 : 0;
      musicGain.connect(masterGain);
    } catch (_) {
      audioCtx = null;
    }
    return audioCtx;
  }

  function updateGains() {
    if (!audioCtx || !masterGain || !musicGain) return;
    const now = audioCtx.currentTime;
    masterGain.gain.setTargetAtTime(audioSettings.masterVolume, now, 0.04);
    musicGain.gain.setTargetAtTime(
      audioSettings.musicEnabled ? 0.16 : 0.0001,
      now,
      0.08
    );
  }

  function scheduleMusicNote() {
    if (!audioCtx || !musicGain || !audioSettings.musicEnabled) return;
    if (audioCtx.state !== "running") return;

    const now = audioCtx.currentTime;
    const freq = MELODY_NOTES[musicStep % MELODY_NOTES.length];
    musicStep += 1;

    // Soft coastal marimba / pad tone
    const osc = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.28, now + 0.08);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

    osc.connect(noteGain);
    noteGain.connect(musicGain);
    osc.start(now);
    osc.stop(now + 1.4);

    // Subtle warm bass root every 4 steps
    if ((musicStep - 1) % 4 === 0) {
      const bassOsc = audioCtx.createOscillator();
      const bassGain = audioCtx.createGain();
      bassOsc.type = "triangle";
      bassOsc.frequency.setValueAtTime(freq * 0.5, now);

      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.14, now + 0.15);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

      bassOsc.connect(bassGain);
      bassGain.connect(musicGain);
      bassOsc.start(now);
      bassOsc.stop(now + 2.5);
    }
  }

  function startMusic() {
    const ctx = ensureContext();
    if (!ctx) return;
    updateGains();
    if (musicTimer === null) {
      scheduleMusicNote();
      musicTimer = global.setInterval(scheduleMusicNote, 700);
    }
  }

  function playSfx(freqs, duration, peakGain, waveType) {
    if (!audioSettings.sfxEnabled || audioSettings.masterVolume <= 0.01) return;
    const ctx = ensureContext();
    if (!ctx || !masterGain) return;

    try {
      const now = ctx.currentTime;
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = waveType || "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.045);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.045);
        gain.gain.exponentialRampToValueAtTime(
          peakGain / (idx + 1),
          now + idx * 0.045 + 0.025
        );
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          now + idx * 0.045 + duration
        );

        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + duration + 0.05);
      });
    } catch (_) {}
  }

  Halcyon.audio = {
    settings: audioSettings,
    unlockAndStartMusic() {
      startMusic();
    },
    setMusicEnabled(val) {
      audioSettings.musicEnabled = Boolean(val);
      saveAudioSettings(audioSettings);
      if (audioSettings.musicEnabled) startMusic();
      updateGains();
    },
    setSfxEnabled(val) {
      audioSettings.sfxEnabled = Boolean(val);
      if (Halcyon.state && Halcyon.state.settings) {
        Halcyon.state.settings.soundEnabled = audioSettings.sfxEnabled;
      }
      saveAudioSettings(audioSettings);
    },
    setMasterVolume(vol) {
      audioSettings.masterVolume = Math.max(0, Math.min(1, vol));
      saveAudioSettings(audioSettings);
      updateGains();
    },
    toggleMuteAll() {
      const isMuted =
        !audioSettings.musicEnabled && !audioSettings.sfxEnabled;
      if (isMuted) {
        audioSettings.musicEnabled = true;
        audioSettings.sfxEnabled = true;
        startMusic();
      } else {
        audioSettings.musicEnabled = false;
        audioSettings.sfxEnabled = false;
      }
      if (Halcyon.state && Halcyon.state.settings) {
        Halcyon.state.settings.soundEnabled = audioSettings.sfxEnabled;
      }
      saveAudioSettings(audioSettings);
      updateGains();
      return !isMuted;
    },
    playMenuTick: () => playSfx([660], 0.08, 0.05, "sine"),
    playGrab: () => playSfx([440, 554.37], 0.09, 0.05, "triangle"),
    playDrop: () => playSfx([329.63, 261.63], 0.12, 0.07, "triangle"),
    playBalanceLock: () => playSfx([783.99], 0.18, 0.045, "sine"),
    playStartChime: () => playSfx([523.25, 659.25, 783.99], 0.85, 0.1, "sine"),
    playSectionComplete: () => playSfx([587.33, 739.99, 880.0], 0.65, 0.09, "sine"),
    playLevelWin: () => playSfx([523.25, 659.25, 783.99, 1046.5], 0.95, 0.1, "sine"),
    playLose: () => playSfx([261.63, 220.0, 174.61], 0.6, 0.09, "triangle"),
  };

  // Backward-compatible global hooks
  Halcyon.playStartChime = Halcyon.audio.playStartChime;
  Halcyon.playMenuTick = Halcyon.audio.playMenuTick;
  Halcyon.playSectionCompleteChime = Halcyon.audio.playSectionComplete;
  Halcyon.playLoseTone = Halcyon.audio.playLose;
})(window);
