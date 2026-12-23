(function (global) {
  "use strict";

  const Halcyon = (global.Halcyon = global.Halcyon || {});

  const menuEl = document.getElementById("main-menu");
  const modalEl = document.getElementById("menu-modal");
  const modalEyebrow = document.getElementById("modal-eyebrow");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalCloseBtn = document.getElementById("modal-close");
  const menuButtons = Array.from(document.querySelectorAll(".menu-btn"));
  const levelPillsEl = document.getElementById("level-pills");

  let activeIndex = 0;

  function renderLevelPills() {
    if (!levelPillsEl) return;
    const unlocked = Halcyon.state.unlockedLevel || 1;
    const current = Halcyon.state.level || 1;
    levelPillsEl.innerHTML = "";

    for (let lvl = 1; lvl <= 5; lvl++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `level-pill${lvl === current ? " is-selected" : ""}`;
      btn.disabled = lvl > unlocked;
      btn.textContent = lvl > unlocked ? `🔒${lvl}` : `L${lvl}`;
      btn.title =
        lvl > unlocked
          ? `Complete Level ${lvl - 1} to unlock`
          : `Start Level ${lvl}`;
      btn.addEventListener("click", () => {
        Halcyon.loadLevel(lvl);
        renderLevelPills();
        triggerAction("start");
      });
      levelPillsEl.appendChild(btn);
    }
  }

  function setActiveIndex(index, playSound) {
    const count = menuButtons.length;
    if (count === 0) return;
    activeIndex = (index + count) % count;

    menuButtons.forEach((btn, idx) => {
      btn.classList.toggle("is-active", idx === activeIndex);
    });

    if (playSound && Halcyon.playMenuTick) {
      Halcyon.playMenuTick();
    }
  }

  function isModalOpen() {
    return modalEl && !modalEl.hidden;
  }

  function closeModal() {
    if (!modalEl) return;
    modalEl.hidden = true;
    if (menuButtons[activeIndex]) {
      menuButtons[activeIndex].focus();
    }
  }

  function openControlsModal() {
    modalEyebrow.textContent = "INSTRUMENT HANDBOOK";
    modalTitle.textContent = "Calibration & Controls";
    modalBody.innerHTML = `
      <p>Distribute coastal loads across Platform A and Platform B for coarse balance, then fine-tune with the brass plumb-bobs.</p>
      <ul class="control-list">
        <li><span>Drag Loads to Platform Slots</span><span class="keycap">MOUSE DRAG</span></li>
        <li><span>Select &amp; Drag Plumb-Bobs</span><span class="keycap">MOUSE DRAG</span></li>
        <li><span>Switch Selected Plumb-Bob</span><span class="keycap">TAB or 1 / 2</span></li>
        <li><span>Slide Plumb-Bob / Adjust Cord</span><span class="keycap">WASD / ARROWS</span></li>
        <li><span>Return to Main Menu</span><span class="keycap">R / ESC</span></li>
      </ul>
    `;
    modalEl.hidden = false;
    modalCloseBtn.focus();
  }

  function openNotesModal() {
    modalEyebrow.textContent = "LITTORAL LOGBOOK · ENTRY 01";
    modalTitle.textContent = "Field Notes";
    modalBody.innerHTML = `
      <p><strong>Tidepool Eddy</strong> marks the sheltered shelf below Cape Halcyon where incoming Atlantic swells curl into rhythmic, measurable eddies.</p>
      <p>The Mk IV Brass Inclinometer pairs a damped spirit horizon with a manual counterweight trim, letting coastal surveyors log true inclination before the evening squall arrives.</p>
    `;
    modalEl.hidden = false;
    modalCloseBtn.focus();
  }

  function renderSettingsBody() {
    const s = Halcyon.state.settings;
    const a = Halcyon.audio
      ? Halcyon.audio.settings
      : { musicEnabled: true, sfxEnabled: s.soundEnabled, masterVolume: 0.7 };
    const volPct = Math.round(a.masterVolume * 100);

    modalBody.innerHTML = `
      <div class="setting-row">
        <span>Background Coastal Music</span>
        <button type="button" id="toggle-music" class="toggle-btn ${a.musicEnabled ? "is-on" : ""}">
          ${a.musicEnabled ? "ON" : "OFF"}
        </button>
      </div>
      <div class="setting-row">
        <span>Gameplay Sound Effects</span>
        <button type="button" id="toggle-sfx" class="toggle-btn ${a.sfxEnabled ? "is-on" : ""}">
          ${a.sfxEnabled ? "ON" : "OFF"}
        </button>
      </div>
      <div class="setting-row">
        <span>Master Volume (<span id="vol-label">${volPct}%</span>)</span>
        <input type="range" id="volume-slider" class="volume-slider" min="0" max="100" value="${volPct}" />
      </div>
      <div class="setting-row">
        <span>Gentle Swell (Reduced Motion)</span>
        <button type="button" id="toggle-motion" class="toggle-btn ${s.calmSwell ? "is-on" : ""}">
          ${s.calmSwell ? "ON" : "OFF"}
        </button>
      </div>
    `;

    const musicBtn = document.getElementById("toggle-music");
    const sfxBtn = document.getElementById("toggle-sfx");
    const volSlider = document.getElementById("volume-slider");
    const volLabel = document.getElementById("vol-label");
    const motionBtn = document.getElementById("toggle-motion");

    musicBtn.addEventListener("click", () => {
      if (Halcyon.audio) {
        Halcyon.audio.unlockAndStartMusic();
        Halcyon.audio.setMusicEnabled(!a.musicEnabled);
        Halcyon.audio.playMenuTick();
      }
      renderSettingsBody();
    });

    sfxBtn.addEventListener("click", () => {
      if (Halcyon.audio) {
        Halcyon.audio.setSfxEnabled(!a.sfxEnabled);
        if (a.sfxEnabled) Halcyon.audio.playMenuTick();
      }
      renderSettingsBody();
    });

    volSlider.addEventListener("input", () => {
      const val = parseInt(volSlider.value, 10) / 100;
      if (volLabel) volLabel.textContent = `${volSlider.value}%`;
      if (Halcyon.audio) {
        Halcyon.audio.setMasterVolume(val);
      }
    });

    motionBtn.addEventListener("click", () => {
      s.calmSwell = !s.calmSwell;
      Halcyon.playMenuTick();
      renderSettingsBody();
    });
  }

  function openSettingsModal() {
    modalEyebrow.textContent = "SURVEY PREFERENCES";
    modalTitle.textContent = "Audio & Display";
    renderSettingsBody();
    modalEl.hidden = false;
    modalCloseBtn.focus();
  }

  function triggerAction(action) {
    if (action === "start") {
      closeModal();
      Halcyon.transitionToIntro();
      syncMenuVisibility();
    } else if (action === "controls") {
      Halcyon.playMenuTick();
      openControlsModal();
    } else if (action === "notes") {
      Halcyon.playMenuTick();
      openNotesModal();
    } else if (action === "settings") {
      Halcyon.playMenuTick();
      openSettingsModal();
    }
  }

  function syncMenuVisibility() {
    if (!menuEl) return;
    const showMenu = Halcyon.state.mode === Halcyon.GAME_STATES.TITLE;
    menuEl.classList.toggle("is-visible", showMenu);
    menuEl.setAttribute("aria-hidden", String(!showMenu));
    if (showMenu) {
      renderLevelPills();
    }
  }

  menuButtons.forEach((btn, idx) => {
    btn.addEventListener("mouseenter", () => {
      if (activeIndex !== idx) {
        setActiveIndex(idx, false);
      }
    });
    btn.addEventListener("focus", () => {
      if (activeIndex !== idx) {
        setActiveIndex(idx, false);
      }
    });
    btn.addEventListener("click", () => {
      setActiveIndex(idx, false);
      triggerAction(btn.dataset.action);
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", () => {
      Halcyon.playMenuTick();
      closeModal();
    });
  }

  if (modalEl) {
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) {
        closeModal();
      }
    });
  }

  Halcyon.menu = {
    isModalOpen,
    closeModal,
    syncMenuVisibility,
    handleKeyDown(e) {
      if (isModalOpen()) {
        if (e.code === "Escape") {
          e.preventDefault();
          closeModal();
        }
        return true;
      }

      if (Halcyon.state.mode !== Halcyon.GAME_STATES.TITLE) {
        return false;
      }

      if (e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        setActiveIndex(activeIndex - 1, true);
        return true;
      }

      if (e.code === "ArrowDown" || e.code === "KeyS") {
        e.preventDefault();
        setActiveIndex(activeIndex + 1, true);
        return true;
      }

      if (e.code === "Space" || e.key === " ") {
        e.preventDefault();
        // Pressing SPACE from the main menu directly transitions to the introductory game state.
        triggerAction("start");
        return true;
      }

      if (e.code === "Enter") {
        e.preventDefault();
        const btn = menuButtons[activeIndex];
        if (btn) {
          triggerAction(btn.dataset.action);
        }
        return true;
      }

      return false;
    },
  };

  syncMenuVisibility();
})(window);
