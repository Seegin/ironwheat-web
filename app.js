// 《铁与麦 / Iron & Wheat》 Main Interactive Controller
import { TRANSLATIONS } from './i18n.js';
import { initTacticsTable } from './tactics-canvas.js';

const AUDIO_TRACKS = [
  {
    id: 'dawn',
    mp3: 'assets/audio/dawn-preview.mp3',
    ogg: 'assets/audio/dawn-preview.ogg',
    labelKey: 'audioDawn'
  },
  {
    id: 'theme',
    mp3: 'assets/audio/theme-preview.mp3',
    ogg: 'assets/audio/theme-preview.ogg',
    labelKey: 'audioTheme'
  }
];

const SPLIT_SOURCES = {
  beauty: {
    left: 'assets/beauty/beauty-valley-panorama.webp',
    right: 'assets/beauty/beauty-battle-panorama.webp'
  },
  hud: {
    left: 'assets/media/shot-strategy-map.webp',
    right: 'assets/media/shot-battle-bridge.webp'
  }
};

const state = {
  lang: resolveInitialLang(),
  splitPct: 50,
  hudMode: false,
  formation: 'line',
  lastOutcomeKey: 'idle',
  arsenalView: 'lineup',
  selectedUnitId: 'pikeman',
  selectedDistrictId: 'citadel',
  selectedCivId: 'agrarian',
  galleryFilter: 'selected',
  lightboxIndex: -1,
  lightboxItems: [],
  audioPlaying: false,
  audioTrackIndex: 0,
  creditsData: null,
  creditsError: false,
  activeModalId: null,
  lastFocusedEl: null
};

let tacticsController = null;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */
function resolveInitialLang() {
  try {
    const params = new URLSearchParams(window.location.search);
    const qp = params.get('lang');
    if (qp === 'en' || qp === 'zh') return qp;
    const saved = localStorage.getItem('iw_lang');
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    // Ignore storage/URL restrictions
  }
  return 'zh';
}

function getDict() {
  return TRANSLATIONS[state.lang] || TRANSLATIONS.zh;
}

function getNested(obj, dottedPath) {
  return dottedPath.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function setLang(nextLang) {
  if (nextLang !== 'zh' && nextLang !== 'en') return;
  state.lang = nextLang;
  try {
    localStorage.setItem('iw_lang', nextLang);
  } catch {
    // Ignore storage errors
  }

  const t = getDict();
  document.documentElement.lang = t.meta.lang;
  document.title = t.meta.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', t.meta.description);

  // Sync static [data-i18n] and [data-i18n-aria]
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const val = getNested(t, el.dataset.i18n);
    if (typeof val === 'string') el.textContent = val;
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const val = getNested(t, el.dataset.i18nAria);
    if (typeof val === 'string') el.setAttribute('aria-label', val);
  });

  // Update language switch active states
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const isActive = btn.dataset.langBtn === nextLang;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });

  // Re-render all dynamic components in new language
  syncDualLayerModeUI();
  renderDualSteps();
  renderTacticsButtons();
  updateTelemetry(state.lastOutcomeKey);
  syncArsenalViewUI();
  renderUnits();
  renderDistrictsAndWonders();
  renderCivilizations();
  renderScenarios();
  renderGalleryFilters();
  renderGalleryGrid();
  renderChronicleAndMetrics();
  syncAudioUI();

  if (state.activeModalId === 'lightbox-modal' && state.lightboxIndex >= 0) {
    // Refresh current lightbox caption in the new language
    const currentItem = state.lightboxItems[state.lightboxIndex];
    const refreshedList = getFilteredGalleryItems();
    state.lightboxItems = refreshedList;
    const matchIdx = currentItem ? refreshedList.findIndex((item) => item.id === currentItem.id) : 0;
    state.lightboxIndex = matchIdx >= 0 ? matchIdx : 0;
    renderLightboxSlide();
  }

  if (state.creditsData) {
    renderCreditsModal();
  }

  if (tacticsController && typeof tacticsController.setLang === 'function') {
    tacticsController.setLang(nextLang);
  }
}

/* ==========================================================================
   HEADER, MOBILE DRAWER & SCROLL REVEAL
   ========================================================================== */
function initHeaderAndScroll() {
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const closeDrawer = () => {
    if (!drawer || !menuToggle || !header) return;
    drawer.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', getDict().a11y.mobileMenuOpen);
    header.classList.remove('is-menu-open');
  };

  if (menuToggle && drawer && header) {
    menuToggle.addEventListener('click', () => {
      const opening = drawer.hidden;
      drawer.hidden = !opening;
      menuToggle.setAttribute('aria-expanded', String(opening));
      menuToggle.setAttribute('aria-label', opening ? getDict().a11y.mobileMenuClose : getDict().a11y.mobileMenuOpen);
      header.classList.toggle('is-menu-open', opening);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && !drawer.hidden) closeDrawer();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) closeDrawer();
    });
  }

  // Scroll Reveal Observer
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // Active Navigation Indicator
  const navSections = ['dual-layer', 'arsenal', 'civilizations', 'gallery']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && navSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.id;
          document.querySelectorAll('[data-nav-link]').forEach((a) => {
            a.classList.toggle('is-active', a.dataset.navLink === activeId);
          });
        });
      },
      { rootMargin: '-38% 0px -52% 0px' }
    );
    navSections.forEach((sec) => navObserver.observe(sec));
  }

  // Language switcher listeners
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.langBtn));
  });
}

/* ==========================================================================
   HERO VIDEO (REDUCED MOTION) & AMBIENT SOUNDTRACK
   ========================================================================== */
function initHeroVideo() {
  const heroVideo = document.getElementById('hero-video');
  if (!heroVideo) return;

  const applyMotionPref = () => {
    if (prefersReducedMotion.matches) {
      heroVideo.pause();
    } else if (!state.activeModalId) {
      heroVideo.play().catch(() => {});
    }
  };

  applyMotionPref();
  if (typeof prefersReducedMotion.addEventListener === 'function') {
    prefersReducedMotion.addEventListener('change', applyMotionPref);
  }
}

function loadAudioTrack(index) {
  const audio = document.getElementById('bgm-audio');
  if (!audio) return;
  const track = AUDIO_TRACKS[index % AUDIO_TRACKS.length];
  audio.innerHTML = '';
  const srcMp3 = document.createElement('source');
  srcMp3.src = track.mp3;
  srcMp3.type = 'audio/mpeg';
  const srcOgg = document.createElement('source');
  srcOgg.src = track.ogg;
  srcOgg.type = 'audio/ogg';
  audio.append(srcMp3, srcOgg);
  audio.volume = 0.55;
  audio.load();
}

function syncAudioUI() {
  const t = getDict();
  const track = AUDIO_TRACKS[state.audioTrackIndex];
  const labelText = state.audioPlaying ? t.nav[track.labelKey] : t.nav.audioOff;

  const pill = document.getElementById('audio-pill');
  const toggleBtn = document.getElementById('audio-toggle');
  const label = document.getElementById('audio-label');
  const mobileBtn = document.getElementById('mobile-audio-btn');
  const mobileLabel = document.getElementById('mobile-audio-label');

  if (pill) pill.classList.toggle('is-playing', state.audioPlaying);
  if (toggleBtn) toggleBtn.setAttribute('aria-pressed', String(state.audioPlaying));
  if (label) label.textContent = labelText;
  if (mobileBtn) mobileBtn.classList.toggle('is-playing', state.audioPlaying);
  if (mobileLabel) mobileLabel.textContent = labelText;
}

function pauseAmbientAudio() {
  const audio = document.getElementById('bgm-audio');
  if (audio && !audio.paused) {
    audio.pause();
  }
  state.audioPlaying = false;
  syncAudioUI();
}

function initAudioControls() {
  const audio = document.getElementById('bgm-audio');
  const toggleBtn = document.getElementById('audio-toggle');
  const switchBtn = document.getElementById('audio-switch');
  const mobileToggle = document.getElementById('mobile-audio-btn');
  const mobileSwitch = document.getElementById('mobile-track-btn');
  if (!audio) return;

  let initializedSource = false;

  const togglePlayback = () => {
    if (!initializedSource) {
      loadAudioTrack(state.audioTrackIndex);
      initializedSource = true;
    }
    if (audio.paused) {
      audio
        .play()
        .then(() => {
          state.audioPlaying = true;
          syncAudioUI();
        })
        .catch(() => {
          state.audioPlaying = false;
          syncAudioUI();
        });
    } else {
      pauseAmbientAudio();
    }
  };

  const switchTrack = () => {
    state.audioTrackIndex = (state.audioTrackIndex + 1) % AUDIO_TRACKS.length;
    loadAudioTrack(state.audioTrackIndex);
    initializedSource = true;
    audio
      .play()
      .then(() => {
        state.audioPlaying = true;
        syncAudioUI();
      })
      .catch(() => {
        state.audioPlaying = false;
        syncAudioUI();
      });
  };

  toggleBtn?.addEventListener('click', togglePlayback);
  switchBtn?.addEventListener('click', switchTrack);
  mobileToggle?.addEventListener('click', togglePlayback);
  mobileSwitch?.addEventListener('click', switchTrack);
}

/* ==========================================================================
   SECTION 2 · DUAL-LAYER SPLIT-CURTAIN SHOWCASE
   ========================================================================== */
function setSplitPercent(pct) {
  const clamped = Math.max(5, Math.min(95, Math.round(pct * 10) / 10));
  state.splitPct = clamped;

  const stage = document.getElementById('split-stage');
  const handle = document.getElementById('split-handle');
  if (stage) stage.style.setProperty('--split', `${clamped}%`);
  if (handle) handle.setAttribute('aria-valuenow', String(Math.round(clamped)));

  document.querySelectorAll('[data-split-preset]').forEach((btn) => {
    const presetVal = Number(btn.dataset.splitPreset);
    btn.classList.toggle('is-active', Math.abs(presetVal - clamped) < 3);
  });
}

function syncDualLayerModeUI() {
  const t = getDict();
  const srcSet = state.hudMode ? SPLIT_SOURCES.hud : SPLIT_SOURCES.beauty;
  const imgLeft = document.getElementById('split-img-left');
  const imgRight = document.getElementById('split-img-right');
  const toggleBtn = document.getElementById('hud-toggle-btn');
  const hint = document.getElementById('hud-mode-hint');

  if (imgLeft && imgLeft.getAttribute('src') !== srcSet.left) {
    imgLeft.setAttribute('src', srcSet.left);
  }
  if (imgRight && imgRight.getAttribute('src') !== srcSet.right) {
    imgRight.setAttribute('src', srcSet.right);
  }
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-pressed', String(state.hudMode));
    toggleBtn.textContent = state.hudMode ? t.dualLayer.hudToggleLive : t.dualLayer.hudToggleBeauty;
  }
  if (hint) {
    hint.textContent = state.hudMode ? t.dualLayer.hudHintLive : t.dualLayer.hudHintBeauty;
  }
}

function renderDualSteps() {
  const container = document.getElementById('dual-steps');
  if (!container) return;
  const t = getDict();
  container.innerHTML = t.dualLayer.steps
    .map(
      (step) => `
      <li class="loop-step">
        <span class="loop-num">${escapeHtml(step.num)}</span>
        <h3 class="loop-title">${escapeHtml(step.title)}</h3>
        <p class="loop-desc">${escapeHtml(step.desc)}</p>
      </li>
    `
    )
    .join('');
}

function initDualLayer() {
  const stage = document.getElementById('split-stage');
  const handle = document.getElementById('split-handle');
  const hudBtn = document.getElementById('hud-toggle-btn');
  if (!stage || !handle) return;

  let dragging = false;

  const updateFromClientX = (clientX) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(pct);
  };

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true;
    handle.classList.add('is-dragging');
    stage.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  });

  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });

  const stopDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    handle.classList.remove('is-dragging');
    if (e && stage.hasPointerCapture?.(e.pointerId)) {
      stage.releasePointerCapture(e.pointerId);
    }
  };

  stage.addEventListener('pointerup', stopDrag);
  stage.addEventListener('pointercancel', stopDrag);

  handle.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 1 : 5;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplitPercent(state.splitPct - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplitPercent(state.splitPct + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSplitPercent(5);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSplitPercent(95);
    }
  });

  document.querySelectorAll('[data-split-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setSplitPercent(Number(btn.dataset.splitPreset));
    });
  });

  hudBtn?.addEventListener('click', () => {
    state.hudMode = !state.hudMode;
    syncDualLayerModeUI();
  });

  setSplitPercent(state.splitPct);
}

/* ==========================================================================
   SECTION 3 · INTERACTIVE COMMANDER'S WAR TABLE
   ========================================================================== */
function updateTelemetry(outcomeKey) {
  const t = getDict();
  const key = outcomeKey && t.tactics.outcomes[outcomeKey] ? outcomeKey : 'idle';
  state.lastOutcomeKey = key;
  const el = document.getElementById('tactics-telemetry');
  if (el) el.textContent = t.tactics.outcomes[key];
}

function renderTacticsButtons() {
  const row = document.getElementById('formation-buttons');
  if (!row) return;
  const t = getDict();

  row.innerHTML = t.tactics.formations
    .map((f) => {
      const active = f.id === state.formation;
      return `
        <button
          type="button"
          class="formation-pill${active ? ' is-active' : ''}"
          data-formation="${escapeHtml(f.id)}"
          aria-pressed="${active}"
        >
          <span class="keycap">${escapeHtml(f.key)}</span>
          <span>${escapeHtml(f.label)}</span>
        </button>
      `;
    })
    .join('');

  row.querySelectorAll('[data-formation]').forEach((btn) => {
    btn.addEventListener('click', () => selectFormation(btn.dataset.formation));
  });
}

function selectFormation(formationId) {
  if (!['line', 'square', 'loose', 'wedge'].includes(formationId)) return;
  state.formation = formationId;
  renderTacticsButtons();
  updateTelemetry(`form_${formationId}`);
  if (tacticsController && typeof tacticsController.setFormation === 'function') {
    tacticsController.setFormation(formationId);
  }
}

function triggerTacticsAction(action) {
  if (action === 'reset') {
    updateTelemetry('reset');
  }
  if (tacticsController && typeof tacticsController.triggerAction === 'function') {
    tacticsController.triggerAction(action);
  }
}

function initTacticsSection() {
  const canvasEl = document.getElementById('tactics-canvas');
  if (canvasEl && typeof initTacticsTable === 'function') {
    try {
      tacticsController = initTacticsTable(canvasEl, {
        lang: state.lang,
        onEvent: (evt) => {
          if (!evt) return;
          if (evt.formation && ['line', 'square', 'loose', 'wedge'].includes(evt.formation)) {
            if (evt.formation !== state.formation) {
              state.formation = evt.formation;
              renderTacticsButtons();
            }
          }
          if (evt.outcomeKey) {
            updateTelemetry(evt.outcomeKey);
          }
        }
      });
    } catch {
      tacticsController = null;
    }
  }

  document.querySelectorAll('[data-tactics-action]').forEach((btn) => {
    btn.addEventListener('click', () => triggerTacticsAction(btn.dataset.tacticsAction));
  });

  // Keyboard shortcuts [Z/X/C/V] when tactics board is in view and no modal is open
  const tacticsSec = document.getElementById('tactics');
  document.addEventListener('keydown', (e) => {
    if (state.activeModalId || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!tacticsSec) return;
    const rect = tacticsSec.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15;
    if (!inView) return;

    const keyMap = { z: 'line', x: 'square', c: 'loose', v: 'wedge' };
    const matched = keyMap[e.key.toLowerCase()];
    if (matched) {
      e.preventDefault();
      selectFormation(matched);
    }
  });
}

/* ==========================================================================
   SECTION 4 · 3D SCULPTED ARSENAL & FLOATING CITADEL DIORAMA
   ========================================================================== */
function syncArsenalViewUI() {
  const t = getDict();
  const isLineup = state.arsenalView === 'lineup';
  const imgLineup = document.getElementById('arsenal-img-lineup');
  const imgCloseup = document.getElementById('arsenal-img-closeup');
  const caption = document.getElementById('arsenal-caption');

  imgLineup?.classList.toggle('is-visible', isLineup);
  imgCloseup?.classList.toggle('is-visible', !isLineup);
  if (caption) caption.textContent = isLineup ? t.arsenal.captionLineup : t.arsenal.captionCloseup;

  document.querySelectorAll('[data-arsenal-view]').forEach((btn) => {
    const active = btn.dataset.arsenalView === state.arsenalView;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
}

function renderUnits() {
  const strip = document.getElementById('unit-strip');
  const folio = document.getElementById('unit-folio');
  if (!strip || !folio) return;
  const t = getDict();
  const units = t.arsenal.units;

  strip.innerHTML = units
    .map((u) => {
      const active = u.id === state.selectedUnitId;
      return `
        <button
          type="button"
          class="unit-tab${active ? ' is-active' : ''}"
          role="tab"
          aria-selected="${active}"
          data-unit-id="${escapeHtml(u.id)}"
        >
          <img class="unit-tab-icon" src="${escapeHtml(u.icon)}" alt="" width="34" height="34" loading="lazy">
          <span class="unit-tab-name">${escapeHtml(u.name)}</span>
        </button>
      `;
    })
    .join('');

  strip.querySelectorAll('[data-unit-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedUnitId = btn.dataset.unitId;
      renderUnits();
    });
  });

  const activeUnit = units.find((u) => u.id === state.selectedUnitId) || units[0];
  folio.innerHTML = `
    <div class="unit-medallion">
      <img src="${escapeHtml(activeUnit.icon)}" alt="${escapeHtml(activeUnit.name)}" width="58" height="58">
    </div>
    <div>
      <div class="unit-meta-row">
        <span class="unit-era">${escapeHtml(activeUnit.era)}</span>
        <span class="unit-role">${escapeHtml(activeUnit.role)}</span>
      </div>
      <h3 class="unit-name">${escapeHtml(activeUnit.name)}</h3>
      <p class="unit-sub">${escapeHtml(activeUnit.en)}</p>
      <p class="unit-doctrine">${escapeHtml(activeUnit.doctrine)}</p>
    </div>
    <div class="unit-stats">
      <div class="stat-row">
        <div class="stat-head">
          <span class="stat-label">${escapeHtml(t.arsenal.statHp)}</span>
          <span class="stat-val">${escapeHtml(activeUnit.hp)}</span>
        </div>
        <div class="stat-track"><div class="stat-fill" style="width:${activeUnit.hpPct}%"></div></div>
      </div>
      <div class="stat-row">
        <div class="stat-head">
          <span class="stat-label">${escapeHtml(t.arsenal.statAtk)}</span>
          <span class="stat-val">${activeUnit.atk > 0 ? escapeHtml(activeUnit.atk) : '—'}</span>
        </div>
        <div class="stat-track"><div class="stat-fill" style="width:${activeUnit.atkPct}%"></div></div>
      </div>
      <div class="stat-row">
        <div class="stat-head">
          <span class="stat-label">${escapeHtml(t.arsenal.statSpec)}</span>
          <span class="stat-val">${escapeHtml(activeUnit.specLabel)}</span>
        </div>
        <div class="stat-track"><div class="stat-fill" style="width:${activeUnit.specPct}%"></div></div>
      </div>
    </div>
  `;
}

function renderDistrictsAndWonders() {
  const pillsEl = document.getElementById('district-pills');
  const detailEl = document.getElementById('district-detail');
  const wondersEl = document.getElementById('wonders-list');
  const t = getDict();

  if (pillsEl && detailEl) {
    const districts = t.arsenal.districts;
    pillsEl.innerHTML = districts
      .map((d) => {
        const active = d.id === state.selectedDistrictId;
        return `
          <button
            type="button"
            class="pill-btn${active ? ' is-active' : ''}"
            role="tab"
            aria-selected="${active}"
            data-district-id="${escapeHtml(d.id)}"
          >
            ${escapeHtml(d.name)}
          </button>
        `;
      })
      .join('');

    pillsEl.querySelectorAll('[data-district-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedDistrictId = btn.dataset.districtId;
        renderDistrictsAndWonders();
      });
    });

    const active = districts.find((d) => d.id === state.selectedDistrictId) || districts[0];
    detailEl.innerHTML = `
      <div class="district-detail-head">
        <h4 class="district-detail-name">${escapeHtml(active.name)}</h4>
        <span class="district-detail-badge">${escapeHtml(active.badge)}</span>
      </div>
      <p class="district-detail-desc">${escapeHtml(active.desc)}</p>
    `;
  }

  if (wondersEl) {
    wondersEl.innerHTML = t.arsenal.wonders
      .map(
        (w) => `
        <div class="wonder-item">
          <span class="wonder-name">${escapeHtml(w.name)}</span>
          <span class="wonder-sub">${escapeHtml(w.sub)}</span>
          <p class="wonder-desc">${escapeHtml(w.desc)}</p>
        </div>
      `
      )
      .join('');
  }
}

function initArsenalControls() {
  document.querySelectorAll('[data-arsenal-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.arsenalView = btn.dataset.arsenalView;
      syncArsenalViewUI();
    });
  });
}

/* ==========================================================================
   SECTION 5 · FOUR CIVILIZATIONS & SCENARIOS (PARCHMENT BAND)
   ========================================================================== */
function renderCivilizations() {
  const tabsEl = document.getElementById('civ-tabs');
  const dossierEl = document.getElementById('civ-dossier');
  if (!tabsEl || !dossierEl) return;
  const t = getDict();
  const civs = t.civilizations.civs;

  tabsEl.innerHTML = civs
    .map((c) => {
      const active = c.id === state.selectedCivId;
      return `
        <button
          type="button"
          class="civ-tab${active ? ' is-active' : ''}"
          role="tab"
          aria-selected="${active}"
          data-civ-id="${escapeHtml(c.id)}"
          style="--civ-hex:${escapeHtml(c.hex)};--civ-accent:${escapeHtml(c.accent)}"
        >
          <span class="civ-sigil-sm">
            <img src="${escapeHtml(c.icon)}" alt="" width="24" height="24" loading="lazy">
          </span>
          <span class="civ-tab-text">
            <span class="civ-tab-title">${escapeHtml(c.name)}</span>
            <span class="civ-tab-sub">${escapeHtml(c.en)}</span>
          </span>
        </button>
      `;
    })
    .join('');

  tabsEl.querySelectorAll('[data-civ-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedCivId = btn.dataset.civId;
      renderCivilizations();
    });
  });

  const active = civs.find((c) => c.id === state.selectedCivId) || civs[0];
  dossierEl.style.setProperty('--civ-hex', active.hex);
  dossierEl.style.setProperty('--civ-accent', active.accent);
  dossierEl.innerHTML = `
    <div class="civ-heraldry-col">
      <div class="civ-crest-lg">
        <img src="${escapeHtml(active.icon)}" alt="${escapeHtml(active.name)}" width="48" height="48">
      </div>
      <h3 class="civ-dossier-name">${escapeHtml(active.name)}</h3>
      <p class="civ-dossier-en">${escapeHtml(active.en)}</p>
    </div>
    <div class="civ-details-col">
      <div class="civ-kv-grid">
        <div>
          <span class="civ-kv-label">${escapeHtml(t.civilizations.originLabel)}</span>
          <p class="civ-kv-value">${escapeHtml(active.origin)}</p>
        </div>
        <div>
          <span class="civ-kv-label">${escapeHtml(t.civilizations.unitLabel)}</span>
          <p class="civ-kv-value">${escapeHtml(active.uniqueUnit)}</p>
        </div>
      </div>
      <div>
        <span class="civ-kv-label">${escapeHtml(t.civilizations.traitLabel)}</span>
        <h4 class="civ-trait-title">【${escapeHtml(active.traitName)}】</h4>
        <p class="civ-trait-desc">${escapeHtml(active.traitDesc)}</p>
      </div>
      <div>
        <span class="civ-kv-label">${escapeHtml(t.civilizations.philosophyLabel)}</span>
        <p class="civ-philosophy">${escapeHtml(active.philosophy)}</p>
      </div>
    </div>
  `;
}

function renderScenarios() {
  const grid = document.getElementById('scenarios-grid');
  if (!grid) return;
  const t = getDict();

  grid.innerHTML = t.civilizations.scenarios
    .map(
      (s) => `
      <article class="scenario-card${s.featured ? ' is-featured' : ''}">
        <span class="scenario-badge">${escapeHtml(s.badge)}</span>
        <h4 class="scenario-title">${escapeHtml(s.title)}</h4>
        <span class="scenario-en">${escapeHtml(s.en)}</span>
        <p class="scenario-meta">${escapeHtml(s.meta)}</p>
        <p class="scenario-desc">${escapeHtml(s.desc)}</p>
      </article>
    `
    )
    .join('');
}

/* ==========================================================================
   SECTION 6 · EDITORIAL GALLERY, LIGHTBOX & CHRONICLE
   ========================================================================== */
function getFilteredGalleryItems() {
  const items = getDict().gallery.items;
  if (state.galleryFilter === 'beauty') {
    return items.filter((i) => i.category === 'beauty');
  }
  if (state.galleryFilter === 'gameplay') {
    return items.filter((i) => i.category === 'gameplay');
  }
  return items.filter((i) => i.selected);
}

function renderGalleryFilters() {
  const el = document.getElementById('gallery-filters');
  if (!el) return;
  const t = getDict();

  el.innerHTML = t.gallery.filters
    .map((f) => {
      const active = f.id === state.galleryFilter;
      return `
        <button
          type="button"
          class="pill-btn${active ? ' is-active' : ''}"
          role="tab"
          aria-selected="${active}"
          data-gallery-filter="${escapeHtml(f.id)}"
        >
          ${escapeHtml(f.label)}
        </button>
      `;
    })
    .join('');

  el.querySelectorAll('[data-gallery-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.galleryFilter = btn.dataset.galleryFilter;
      renderGalleryFilters();
      renderGalleryGrid();
    });
  });
}

function renderGalleryGrid() {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;
  const t = getDict();
  const list = getFilteredGalleryItems();

  grid.dataset.count = String(list.length);
  grid.innerHTML = list
    .map(
      (item, idx) => `
      <button type="button" class="gallery-card" data-gallery-idx="${idx}">
        <div class="gallery-thumb">
          <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title)}" width="1600" height="900" loading="lazy">
          <span class="gallery-tag">${escapeHtml(item.tag)}</span>
          <span class="gallery-zoom">${escapeHtml(t.gallery.zoomHint)} ↗</span>
        </div>
        <div class="gallery-body">
          <h3 class="gallery-title">${escapeHtml(item.title)}</h3>
          <p class="gallery-desc">${escapeHtml(item.desc)}</p>
        </div>
      </button>
    `
    )
    .join('');

  grid.querySelectorAll('[data-gallery-idx]').forEach((card) => {
    card.addEventListener('click', () => {
      openLightbox(list, Number(card.dataset.galleryIdx));
    });
  });
}

function renderChronicleAndMetrics() {
  const timeline = document.getElementById('chronicle-timeline');
  const metrics = document.getElementById('metrics-bar');
  const t = getDict();

  if (timeline) {
    timeline.innerHTML = t.gallery.milestones
      .map(
        (m) => `
        <li class="milestone-node">
          <span class="milestone-dot" aria-hidden="true"></span>
          <span class="milestone-date">${escapeHtml(m.date)}</span>
          <span class="milestone-tag">${escapeHtml(m.tag)} · ${escapeHtml(m.commit)}</span>
          <h4 class="milestone-title">${escapeHtml(m.title)}</h4>
          <p class="milestone-desc">${escapeHtml(m.desc)}</p>
        </li>
      `
      )
      .join('');
  }

  if (metrics) {
    metrics.innerHTML = t.gallery.metrics
      .map(
        (m) => `
        <div class="metric-item">
          <dt class="metric-val">${escapeHtml(m.value)}</dt>
          <dd class="metric-label">${escapeHtml(m.label)}</dd>
        </div>
      `
      )
      .join('');
  }
}

/* ==========================================================================
   MODALS: TRAILER, LIGHTBOX & CREDITS
   ========================================================================== */
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  if (state.activeModalId && state.activeModalId !== modalId) {
    closeActiveModal();
  }
  state.lastFocusedEl = document.activeElement;
  state.activeModalId = modalId;
  modal.hidden = false;
  document.body.classList.add('modal-open');

  const closeBtn = modal.querySelector('.modal-close');
  closeBtn?.focus();
}

function closeActiveModal() {
  if (!state.activeModalId) return;
  const modalId = state.activeModalId;
  const modal = document.getElementById(modalId);
  if (modal) modal.hidden = true;

  if (modalId === 'trailer-modal') {
    const trailerVideo = document.getElementById('trailer-video');
    if (trailerVideo) {
      trailerVideo.pause();
      trailerVideo.currentTime = 0;
    }
    const heroVideo = document.getElementById('hero-video');
    if (heroVideo && !prefersReducedMotion.matches) {
      heroVideo.play().catch(() => {});
    }
  }

  state.activeModalId = null;
  document.body.classList.remove('modal-open');

  if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === 'function') {
    state.lastFocusedEl.focus();
    state.lastFocusedEl = null;
  }
}

function openTrailerModal() {
  // Auto-pause ambient BGM & hero video so the 41s reel plays cleanly
  pauseAmbientAudio();
  const heroVideo = document.getElementById('hero-video');
  if (heroVideo && !heroVideo.paused) heroVideo.pause();

  openModal('trailer-modal');
  const trailerVideo = document.getElementById('trailer-video');
  if (trailerVideo) {
    trailerVideo.play().catch(() => {});
  }
}

function renderLightboxSlide() {
  const item = state.lightboxItems[state.lightboxIndex];
  if (!item) return;

  const img = document.getElementById('lightbox-img');
  const tag = document.getElementById('lightbox-tag');
  const counter = document.getElementById('lightbox-counter');
  const title = document.getElementById('lightbox-title');
  const desc = document.getElementById('lightbox-desc');

  if (img) {
    img.src = item.src;
    img.alt = item.title;
  }
  if (tag) tag.textContent = item.tag;
  if (counter) counter.textContent = `${state.lightboxIndex + 1} / ${state.lightboxItems.length}`;
  if (title) title.textContent = item.title;
  if (desc) desc.textContent = item.desc;
}

function openLightbox(items, startIndex) {
  if (!items.length) return;
  state.lightboxItems = items;
  state.lightboxIndex = startIndex;
  renderLightboxSlide();
  openModal('lightbox-modal');
}

function stepLightbox(delta) {
  if (!state.lightboxItems.length) return;
  state.lightboxIndex = (state.lightboxIndex + delta + state.lightboxItems.length) % state.lightboxItems.length;
  renderLightboxSlide();
}

function renderCreditsModal() {
  const body = document.getElementById('credits-body');
  if (!body) return;
  const t = getDict();

  if (state.creditsError) {
    body.innerHTML = `<p class="credits-status">${escapeHtml(t.modals.creditsError)}</p>`;
    return;
  }
  if (!state.creditsData) {
    body.innerHTML = `<p class="credits-status">${escapeHtml(t.modals.creditsLoading)}</p>`;
    return;
  }

  const data = state.creditsData;
  const isZh = state.lang === 'zh';

  const renderEntryCard = (entry) => {
    const titleText = isZh && entry.title_zh ? `${entry.title_zh} · ${entry.title}` : entry.title;
    const isShareAlike = String(entry.license || '').includes('SA');
    const modText = entry.share_alike_disclosure || entry.modifications || '';
    const noticeText = entry.required_notice || entry.copyright || '';

    const licenseHref = entry.license_url || '#';
    const sourceHref = entry.source_url || entry.website || '';

    return `
      <div class="credit-row">
        <div class="credit-row-top">
          <h4 class="credit-title">${escapeHtml(titleText)}</h4>
          <div class="credit-links">
            ${
              entry.license
                ? `<a class="license-pill${isShareAlike ? ' is-sharealike' : ''}" href="${escapeHtml(licenseHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(entry.license)}</a>`
                : ''
            }
            ${
              sourceHref
                ? `<a class="source-link" href="${escapeHtml(sourceHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.modals.creditsSource)} ↗</a>`
                : ''
            }
          </div>
        </div>
        <p class="credit-author">${escapeHtml(entry.author || '')}</p>
        ${noticeText ? `<p class="credit-note"><strong>${escapeHtml(t.modals.creditsNoticeLabel)}:</strong> ${escapeHtml(noticeText)}</p>` : ''}
        ${modText ? `<p class="credit-note"><strong>${escapeHtml(t.modals.creditsModLabel)}:</strong> ${escapeHtml(modText)}</p>` : ''}
      </div>
    `;
  };

  let html = '';

  if (Array.isArray(data.web_showcase_assets) && data.web_showcase_assets.length) {
    html += `
      <section>
        <h3 class="credits-group-title">
          <span>${escapeHtml(t.modals.creditsWebHeading)}</span>
          <span class="credits-group-id">WEB SHOWCASE</span>
        </h3>
        <div class="credits-list">
          ${data.web_showcase_assets.map(renderEntryCard).join('')}
        </div>
      </section>
    `;
  }

  if (Array.isArray(data.categories)) {
    html += data.categories
      .map((cat) => {
        const heading = isZh ? `${cat.name_zh} · ${cat.name_en}` : cat.name_en;
        return `
          <section>
            <h3 class="credits-group-title">
              <span>${escapeHtml(heading)}</span>
              <span class="credits-group-id">${escapeHtml(cat.id)}</span>
            </h3>
            <div class="credits-list">
              ${(cat.entries || []).map(renderEntryCard).join('')}
            </div>
          </section>
        `;
      })
      .join('');
  }

  body.innerHTML = html;
}

async function openCreditsModal() {
  openModal('credits-modal');
  if (state.creditsData) {
    renderCreditsModal();
    return;
  }
  state.creditsError = false;
  renderCreditsModal();
  try {
    const res = await fetch('assets/credits.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.creditsData = await res.json();
    renderCreditsModal();
  } catch {
    state.creditsError = true;
    renderCreditsModal();
  }
}

function initModalsAndFooter() {
  document.getElementById('open-trailer-hero')?.addEventListener('click', openTrailerModal);
  document.getElementById('open-trailer-footer')?.addEventListener('click', openTrailerModal);
  document.getElementById('open-credits-btn')?.addEventListener('click', openCreditsModal);

  document.querySelectorAll('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', closeActiveModal);
  });

  document.getElementById('lightbox-prev')?.addEventListener('click', () => stepLightbox(-1));
  document.getElementById('lightbox-next')?.addEventListener('click', () => stepLightbox(1));

  // Touch swipe inside Lightbox
  const lightboxStage = document.querySelector('.lightbox-stage');
  let touchStartX = null;
  lightboxStage?.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.changedTouches[0]?.clientX ?? null;
    },
    { passive: true }
  );
  lightboxStage?.addEventListener(
    'touchend',
    (e) => {
      if (touchStartX === null) return;
      const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 48) stepLightbox(dx < 0 ? 1 : -1);
    },
    { passive: true }
  );

  // Global Modal Keyboard Navigation
  document.addEventListener('keydown', (e) => {
    if (!state.activeModalId) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeActiveModal();
    } else if (state.activeModalId === 'lightbox-modal') {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
      }
    }
  });

  // Copy email button
  const copyBtn = document.getElementById('copy-email-btn');
  let copyResetTimer = null;
  copyBtn?.addEventListener('click', async () => {
    const email = 'seegin@ironwheat.com';
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      ta.remove();
    }
    if (ok && copyBtn) {
      copyBtn.textContent = getDict().footer.copied;
      clearTimeout(copyResetTimer);
      copyResetTimer = setTimeout(() => {
        copyBtn.textContent = getDict().footer.copyEmail;
      }, 2000);
    }
  });
}

/* ==========================================================================
   BOOT
   ========================================================================== */
function boot() {
  initHeaderAndScroll();
  initHeroVideo();
  initAudioControls();
  initDualLayer();
  initArsenalControls();
  initModalsAndFooter();
  setLang(state.lang);
  initTacticsSection();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
