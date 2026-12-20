/**
 * Iron & Wheat (《铁与麦》) — Interactive Cartographic War-Table Canvas
 * Pure vanilla ES module, zero external dependencies, HiDPI 60fps canvas exhibit.
 *
 * Contract:
 *   export function initTacticsTable(canvasEl, options = {})
 *   Returns { setFormation, triggerAction, setLang, destroy }
 */

const VALID_FORMATIONS = new Set(['line', 'square', 'loose', 'wedge']);

const FORMATION_OUTCOME = {
  line: 'form_line',
  square: 'form_square',
  loose: 'form_loose',
  wedge: 'form_wedge',
};

const CAVALRY_OUTCOME = {
  square: 'cav_vs_square',
  line: 'cav_vs_line',
  loose: 'cav_vs_loose',
  wedge: 'cav_vs_wedge',
};

const VOLLEY_OUTCOME = {
  loose: 'volley_vs_loose',
  line: 'volley_vs_tight',
  square: 'volley_vs_tight',
  wedge: 'volley_vs_tight',
};

const I18N = {
  zh: {
    cartouche: '沙盘推演 · 双桥阵图',
    bridges: '双桥 · 浅滩',
    woods: '西翼林缘',
    ridge: '东岸箭坡',
    scale: '50 PASSUS',
    hint: '轻点沙盘可微调阵面朝向',
    formations: {
      line: '横阵 · 两列平推',
      square: '方阵 · 360° 拒马',
      loose: '散阵 · 疏散避箭',
      wedge: '楔阵 · 锋矢破阵',
    },
    callouts: {
      cav_vs_square: '360° 拒马反制 · BraceCounter 2.8×',
      cav_vs_line: '重骑冲阵 · 冲击 2.2×',
      cav_vs_loose: '散阵凿穿 · 间隙被破',
      cav_vs_wedge: '锋矢对冲 · 钢尘交锋',
      volley_vs_loose: '散阵避箭 · 齐射大幅衰减',
      volley_vs_tight: '密集受箭 · 盾阵硬扛齐射',
      brace: '360° BRACE',
    },
  },
  en: {
    cartouche: 'WAR TABLE · TWIN BRIDGES',
    bridges: 'TWIN BRIDGES',
    woods: 'WEST WOOD',
    ridge: 'EAST RIDGE',
    scale: '50 PASSUS',
    hint: 'CLICK TABLE TO WHEEL FACING',
    formations: {
      line: 'BATTLE LINE · 2×12 RANKS',
      square: 'PIKE SQUARE · 360° BRACE',
      loose: 'LOOSE ORDER · ANTI-VOLLEY',
      wedge: 'ASSAULT WEDGE · SPEARHEAD',
    },
    callouts: {
      cav_vs_square: '360° BRACE COUNTER · 2.8×',
      cav_vs_line: 'SHOCK IMPACT · 2.2×',
      cav_vs_loose: 'HEAVY BREAKTHROUGH · OPEN GAPS',
      cav_vs_wedge: 'HEAD-ON CLASH · COUNTER-CHARGE',
      volley_vs_loose: 'DISPERSED · VOLLEY MITIGATED',
      volley_vs_tight: 'DENSE RANKS · FULL VOLLEY IMPACT',
      brace: '360° BRACE',
    },
  },
};

const PALETTE = {
  bgDeep: '#0a1522',
  bgCenter: '#13263c',
  bgEdge: '#060d16',
  brass: '#d8b263',
  brassBright: '#f4cc6c',
  brassMuted: 'rgba(216, 178, 99, 0.42)',
  brassLine: 'rgba(216, 178, 99, 0.08)',
  contour: 'rgba(216, 178, 99, 0.075)',
  contourMajor: 'rgba(216, 178, 99, 0.12)',
  cobalt: '#2f72c4',
  cobaltLight: '#4f96e8',
  cobaltDark: '#193f73',
  steel: '#dce7f4',
  steelEdge: '#ffffff',
  woodShaft: '#856947',
  crimson: '#a8322a',
  crimsonDark: '#6b1d18',
  crimsonGold: '#f5b841',
  riverDeep: '#112639',
  riverMid: '#183650',
  riverBank: 'rgba(164, 206, 230, 0.20)',
  forestDeep: 'rgba(18, 52, 50, 0.62)',
  forestMid: 'rgba(29, 75, 70, 0.50)',
  forestEdge: 'rgba(148, 200, 182, 0.16)',
};

// Logical world space (centered at 0,0; exact 16:9 canonical board matching .war-table-stage)
const BOARD_W = 960;
const BOARD_H = 540;
const REGIMENT_CENTER = { x: -74, y: 10 };
const SOLDIER_COUNT = 24;

// Cubic Bezier defining the Twin Bridges river curving across the right flank
const RIVER_P0 = { x: 95, y: -420 };
const RIVER_P1 = { x: 185, y: -140 };
const RIVER_P2 = { x: 250, y: 80 };
const RIVER_P3 = { x: 465, y: 430 };
const BRIDGE_T = [0.37, 0.62]; // North Bridge & South Bridge

function sampleRiver(t) {
  const u = 1 - t;
  const u2 = u * u;
  const u3 = u2 * u;
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x: u3 * RIVER_P0.x + 3 * u2 * t * RIVER_P1.x + 3 * u * t2 * RIVER_P2.x + t3 * RIVER_P3.x,
    y: u3 * RIVER_P0.y + 3 * u2 * t * RIVER_P1.y + 3 * u * t2 * RIVER_P2.y + t3 * RIVER_P3.y,
  };
}

function sampleRiverTangent(t) {
  const u = 1 - t;
  const dx =
    3 * u * u * (RIVER_P1.x - RIVER_P0.x) +
    6 * u * t * (RIVER_P2.x - RIVER_P1.x) +
    3 * t * t * (RIVER_P3.x - RIVER_P2.x);
  const dy =
    3 * u * u * (RIVER_P1.y - RIVER_P0.y) +
    6 * u * t * (RIVER_P2.y - RIVER_P1.y) +
    3 * t * t * (RIVER_P3.y - RIVER_P2.y);
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutCubic(t) {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

function easeInOutQuad(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function normalizeAngle(a) {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function lerpAngle(a, b, t) {
  return a + normalizeAngle(b - a) * t;
}

/** Deterministic PRNG for organic but consistent cartographic grain & forest trees. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Strict 2D segment proper-intersection test for non-crossing verification. */
function segmentsProperlyIntersect(a, b, c, d) {
  const eps = 1e-6;
  const cross = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const d1 = cross(a, b, c);
  const d2 = cross(a, b, d);
  const d3 = cross(c, d, a);
  const d4 = cross(c, d, b);
  return (
    ((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) &&
    ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps))
  );
}

/**
 * Exact O(N^3) Hungarian algorithm minimizing total Euclidean distance,
 * followed by a 2-opt uncrossing safeguard for exact floating-point ties.
 * Guarantees crossing-free disciplined troop movement for all 24 soldiers.
 */
function solveNonCrossingAssignment(sources, targets) {
  const n = sources.length;
  const cost = Array.from({ length: n + 1 }, () => new Float64Array(n + 1));

  for (let i = 1; i <= n; i++) {
    const sx = sources[i - 1].x;
    const sy = sources[i - 1].y;
    for (let j = 1; j <= n; j++) {
      cost[i][j] = Math.hypot(sx - targets[j - 1].x, sy - targets[j - 1].y);
    }
  }

  const u = new Float64Array(n + 1);
  const v = new Float64Array(n + 1);
  const p = new Int32Array(n + 1);
  const way = new Int32Array(n + 1);

  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = new Float64Array(n + 1);
    minv.fill(Infinity);
    const used = new Uint8Array(n + 1);

    do {
      used[j0] = 1;
      const i0 = p[j0];
      let delta = Infinity;
      let j1 = 0;
      for (let j = 1; j <= n; j++) {
        if (!used[j]) {
          const cur = cost[i0][j] - u[i0] - v[j];
          if (cur < minv[j]) {
            minv[j] = cur;
            way[j] = j0;
          }
          if (minv[j] < delta) {
            delta = minv[j];
            j1 = j;
          }
        }
      }
      for (let j = 0; j <= n; j++) {
        if (used[j]) {
          u[p[j]] += delta;
          v[j] -= delta;
        } else {
          minv[j] -= delta;
        }
      }
      j0 = j1;
    } while (p[j0] !== 0);

    do {
      const j1 = way[j0];
      p[j0] = p[j1];
      j0 = j1;
    } while (j0 !== 0);
  }

  const assignment = new Int32Array(n);
  for (let j = 1; j <= n; j++) {
    if (p[j] > 0) {
      assignment[p[j] - 1] = j - 1;
    }
  }

  // 2-opt refinement pass to resolve any geometric symmetry ties without crossings
  for (let pass = 0; pass < 10; pass++) {
    let changed = false;
    for (let i = 0; i < n; i++) {
      for (let k = i + 1; k < n; k++) {
        const a1 = sources[i];
        const b1 = targets[assignment[i]];
        const a2 = sources[k];
        const b2 = targets[assignment[k]];
        const cur = Math.hypot(a1.x - b1.x, a1.y - b1.y) + Math.hypot(a2.x - b2.x, a2.y - b2.y);
        const alt = Math.hypot(a1.x - b2.x, a1.y - b2.y) + Math.hypot(a2.x - b1.x, a2.y - b1.y);
        const tieCross = Math.abs(alt - cur) <= 1e-4 && segmentsProperlyIntersect(a1, b1, a2, b2);
        if (alt + 1e-5 < cur || tieCross) {
          const tmp = assignment[i];
          assignment[i] = assignment[k];
          assignment[k] = tmp;
          changed = true;
        }
      }
    }
    if (!changed) break;
  }

  return assignment;
}

/**
 * Computes the 24 exact formation target slots in world coordinates.
 * Each slot provides { x, y, facing, rank, pikeLen, isOuter }.
 */
function buildFormationSlots(formationKey, center, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const slots = [];

  const pushLocal = (lx, ly, localFacing, rank, pikeLen, isOuter = true) => {
    slots.push({
      x: center.x + lx * cos - ly * sin,
      y: center.y + lx * sin + ly * cos,
      facing: normalizeAngle(angle + localFacing),
      rank,
      pikeLen,
      isOuter,
    });
  };

  if (formationKey === 'line') {
    // 2 disciplined ranks × 12 files; rear rank projects long over-shoulder pikes
    const stepY = 23.5;
    for (let f = 0; f < 12; f++) {
      const ly = (f - 5.5) * stepY;
      pushLocal(19, ly, 0, 0, 26, true);
    }
    for (let f = 0; f < 12; f++) {
      const ly = (f - 5.5) * stepY + 4.5;
      pushLocal(-18, ly, 0, 1, 32, false);
    }
  } else if (formationKey === 'square') {
    // Exact 24-troop hollow pike square (7 per side incl. corners = 4 * 6 = 24)
    // Outward 360° radiating pikes guarding the standard at center
    const half = 78;
    const step = (half * 2) / 6;

    // Right face (front) top-to-bottom: 7 troops including top-right & bottom-right corners
    for (let i = 0; i <= 6; i++) {
      const ly = -half + i * step;
      let lf = 0;
      if (i === 0) lf = -Math.PI / 4;
      else if (i === 6) lf = Math.PI / 4;
      pushLocal(half, ly, lf, 0, 27, true);
    }
    // Bottom face right-to-left (excluding bottom-right corner): 6 troops
    for (let i = 1; i <= 6; i++) {
      const lx = half - i * step;
      const lf = i === 6 ? (3 * Math.PI) / 4 : Math.PI / 2;
      pushLocal(lx, half, lf, 0, 27, true);
    }
    // Left face (rear) bottom-to-top (excluding bottom-left corner): 6 troops
    for (let i = 1; i <= 6; i++) {
      const ly = half - i * step;
      const lf = i === 6 ? (-3 * Math.PI) / 4 : Math.PI;
      pushLocal(-half, ly, lf, 0, 27, true);
    }
    // Top face left-to-right (excluding both corners): 5 troops
    for (let i = 1; i <= 5; i++) {
      const lx = -half + i * step;
      pushLocal(lx, -half, -Math.PI / 2, 0, 27, true);
    }
  } else if (formationKey === 'loose') {
    // 4 staggered ranks × 6 wide skirmish files (~58-62px nearest-neighbor clearance)
    const stepX = 62;
    const stepY = 51;
    for (let c = 0; c < 4; c++) {
      const lx = (1.5 - c) * stepX; // front column is c = 0
      const stagger = c % 2 === 0 ? -12 : 12;
      for (let r = 0; r < 6; r++) {
        const ly = (r - 2.5) * stepY + stagger;
        pushLocal(lx, ly, 0, c, 23, c === 0);
      }
    }
  } else {
    // 'wedge' — Razor spearhead triangle (1+2+3+4+5+6 = 21) + 3-troop central reserve lock = 24
    const rows = [
      { lx: 102, count: 1 },
      { lx: 74, count: 2 },
      { lx: 46, count: 3 },
      { lx: 18, count: 4 },
      { lx: -10, count: 5 },
      { lx: -38, count: 6 },
      { lx: -68, count: 3 },
    ];
    const spacingY = 31;
    rows.forEach((row, rIdx) => {
      for (let k = 0; k < row.count; k++) {
        const ly = (k - (row.count - 1) / 2) * spacingY;
        const isEdgeTop = rIdx >= 1 && rIdx <= 5 && k === 0;
        const isEdgeBot = rIdx >= 1 && rIdx <= 5 && k === row.count - 1;
        let lf = 0;
        if (isEdgeTop) lf = -0.22;
        else if (isEdgeBot) lf = 0.22;
        const isOuter = rIdx === 0 || isEdgeTop || isEdgeBot;
        pushLocal(row.lx, ly, lf, rIdx, isOuter ? 28 : 25, isOuter);
      }
    });
  }

  return slots;
}

/** Draw rounded rectangle helper (compatible with all Canvas2D engines). */
function roundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/** Draw a smooth closed organic contour loop in world space. */
function traceOrganicLoop(ctx, cx, cy, rx, ry, rot, seed, wobble = 0.12) {
  const steps = 40;
  const pts = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const mod =
      1 +
      wobble * Math.sin(a * 2 + seed * 1.7) +
      wobble * 0.55 * Math.cos(a * 3 - seed * 2.3) +
      wobble * 0.25 * Math.sin(a * 5 + seed * 0.9);
    const lx = Math.cos(a) * rx * mod;
    const ly = Math.sin(a) * ry * mod;
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    pts.push({
      x: cx + lx * cos - ly * sin,
      y: cy + lx * sin + ly * cos,
    });
  }
  ctx.beginPath();
  const last = pts[pts.length - 1];
  const first = pts[0];
  ctx.moveTo((last.x + first.x) * 0.5, (last.y + first.y) * 0.5);
  for (let i = 0; i < pts.length; i++) {
    const cur = pts[i];
    const nxt = pts[(i + 1) % pts.length];
    ctx.quadraticCurveTo(cur.x, cur.y, (cur.x + nxt.x) * 0.5, (cur.y + nxt.y) * 0.5);
  }
  ctx.closePath();
}

/**
 * Initialize the interactive war-table canvas exhibit.
 *
 * @param {HTMLCanvasElement} canvasEl
 * @param {{ lang?: 'zh' | 'en', onEvent?: (evt: { type: string, formation: string, action: string | null, outcomeKey: string }) => void }} [options]
 */
export function initTacticsTable(canvasEl, options = {}) {
  const noopController = {
    setFormation() {},
    triggerAction() {},
    setLang() {},
    destroy() {},
  };

  if (!canvasEl || typeof canvasEl.getContext !== 'function') {
    return noopController;
  }

  const ctx = canvasEl.getContext('2d');
  if (!ctx) {
    return noopController;
  }

  let lang = options.lang === 'en' ? 'en' : 'zh';
  const onEvent = typeof options.onEvent === 'function' ? options.onEvent : null;

  // Viewport & HiDPI metrics
  let viewW = 860;
  let viewH = 520;
  let dpr = 1;
  let worldScale = 1;
  let originX = 430;
  let originY = 260;

  // Cached static cartographic tabletop layer
  let bgCanvas = null;
  let bgDirty = true;

  // Lifecycle & motion preferences
  let destroyed = false;
  let isVisible = true;
  let isPageHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
  let rafId = 0;
  let lastTs = 0;
  let elapsed = 0;

  let reducedMotion = false;
  let motionQuery = null;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion = Boolean(motionQuery.matches);
  }

  // Tactical state
  let currentFormation = 'line';
  let regAngle = 0;
  let targetRegAngle = 0;
  let reformDuration = 0.85;
  let reformElapsed = 1;
  let marchTraceAlpha = 0;
  let braceGlow = 0; // 0..1 defensive brass ring glow during square vs cavalry

  // Pointer interaction state
  let pointerWorld = null;
  let clickPulse = null; // { x, y, age, maxAge }

  // Active simulation actors
  let cavalry = [];
  let arrows = [];
  let embeddedArrows = [];
  let particles = [];
  let rings = [];
  let ridgeFlashes = [];
  let callout = null; // { key, age, duration }

  // Precomputed animated river ripples (deterministic streamlines)
  const riverRipples = [];
  {
    const rng = mulberry32(41827);
    for (let i = 0; i < 24; i++) {
      riverRipples.push({
        t: rng(),
        offset: (rng() - 0.5) * 44,
        len: 16 + rng() * 20,
        speed: 0.022 + rng() * 0.016,
        alpha: 0.09 + rng() * 0.11,
      });
    }
  }

  // Initialize 24 regiment soldiers directly in initial 'line' formation
  const initialSlots = buildFormationSlots(currentFormation, REGIMENT_CENTER, regAngle);
  const soldiers = initialSlots.map((slot, idx) => ({
    id: idx,
    x: slot.x,
    y: slot.y,
    startX: slot.x,
    startY: slot.y,
    targetX: slot.x,
    targetY: slot.y,
    facing: slot.facing,
    startFacing: slot.facing,
    targetFacing: slot.facing,
    rank: slot.rank,
    pikeLen: slot.pikeLen,
    isOuter: slot.isOuter,
    delay: 0,
    staggerX: 0,
    staggerY: 0,
    staggerVx: 0,
    staggerVy: 0,
    shieldFlash: 0,
    bracePulse: 0,
    phase: (idx * 0.73) % (Math.PI * 2),
  }));

  function emitEvent(type, action, outcomeKey) {
    if (!onEvent || destroyed) return;
    try {
      onEvent({
        type,
        formation: currentFormation,
        action,
        outcomeKey,
      });
    } catch {
      // Isolate consumer callback errors from animation loop
    }
  }

  function showCallout(outcomeKey) {
    callout = {
      key: outcomeKey,
      age: 0,
      duration: reducedMotion ? 2.6 : 3.2,
    };
  }

  function worldToScreen(wx, wy) {
    return {
      x: originX + wx * worldScale,
      y: originY + wy * worldScale,
    };
  }

  function screenToWorld(sx, sy) {
    return {
      x: (sx - originX) / (worldScale || 1),
      y: (sy - originY) / (worldScale || 1),
    };
  }

  /** Reassign all 24 soldiers to target slots using exact non-crossing matching. */
  function assignFormationTargets(formationKey, nextAngle, showPaths = true) {
    const slots = buildFormationSlots(formationKey, REGIMENT_CENTER, nextAngle);
    const sources = soldiers.map((s) => ({
      x: s.x + s.staggerX,
      y: s.y + s.staggerY,
    }));

    const assignment = solveNonCrossingAssignment(sources, slots);
    reformDuration = reducedMotion ? 0.2 : 0.88;
    reformElapsed = 0;
    marchTraceAlpha = showPaths ? 1.0 : 0;

    for (let i = 0; i < soldiers.length; i++) {
      const s = soldiers[i];
      const slot = slots[assignment[i]];
      s.startX = s.x + s.staggerX;
      s.startY = s.y + s.staggerY;
      s.x = s.startX;
      s.y = s.startY;
      s.staggerX = 0;
      s.staggerY = 0;
      s.staggerVx = 0;
      s.staggerVy = 0;
      s.startFacing = s.facing;
      s.targetX = slot.x;
      s.targetY = slot.y;
      s.targetFacing = slot.facing;
      s.rank = slot.rank;
      s.pikeLen = slot.pikeLen;
      s.isOuter = slot.isOuter;
      s.delay = reducedMotion ? 0 : (i % 6) * 0.014;
    }
  }

  function spawnRing(x, y, maxRadius, color, duration = 0.55, lineWidth = 2) {
    rings.push({
      x,
      y,
      r: 4,
      maxRadius,
      color,
      age: 0,
      duration: reducedMotion ? duration * 0.55 : duration,
      lineWidth,
    });
  }

  function spawnSparks(x, y, count, baseAngle, spread = Math.PI * 0.9) {
    const n = reducedMotion ? Math.max(3, Math.floor(count * 0.35)) : count;
    for (let i = 0; i < n; i++) {
      const a = baseAngle + (Math.random() - 0.5) * spread;
      const spd = 65 + Math.random() * 145;
      particles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 1.4 + Math.random() * 1.8,
        age: 0,
        maxAge: 0.24 + Math.random() * 0.28,
        color: Math.random() > 0.35 ? PALETTE.brassBright : '#ffffff',
      });
    }
  }

  function spawnDust(x, y, count, vxBias = 0, vyBias = 0, scale = 1) {
    if (reducedMotion && Math.random() > 0.45) return;
    const n = reducedMotion ? Math.max(1, Math.floor(count * 0.35)) : count;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (12 + Math.random() * 30) * scale;
      particles.push({
        kind: 'dust',
        x: x + (Math.random() - 0.5) * 10 * scale,
        y: y + (Math.random() - 0.5) * 10 * scale,
        vx: Math.cos(a) * spd + vxBias,
        vy: Math.sin(a) * spd + vyBias,
        size: (5 + Math.random() * 9) * scale,
        age: 0,
        maxAge: 0.55 + Math.random() * 0.5,
        color: 'rgba(202, 182, 144, 0.24)',
      });
    }
  }

  /** Launch 6 Crimson Heavy Cuirassiers across the Twin Bridges toward the regiment. */
  function startCavalryCharge(outcomeKey) {
    const bridgeNorth = sampleRiver(BRIDGE_T[0]);
    const bridgeSouth = sampleRiver(BRIDGE_T[1]);
    cavalry = [];

    const formationAtTrigger = currentFormation;
    const knightsCount = 6;

    for (let i = 0; i < knightsCount; i++) {
      const northWing = i < 3;
      const laneIdx = northWing ? i : i - 3; // 0, 1, 2
      const bridge = northWing ? bridgeNorth : bridgeSouth;
      const laneSpread = (laneIdx - 1) * 22;

      const startX = (northWing ? 360 : 410) + laneIdx * 24;
      const startY = bridge.y + (northWing ? -55 : 42) + laneSpread;

      const midX = bridge.x - 16;
      const midY = bridge.y + laneSpread * 0.65;

      // Target engagement point tailored to active formation geometry
      let endX = REGIMENT_CENTER.x + 18;
      let endY = REGIMENT_CENTER.y + (i - 2.5) * 34;

      if (formationAtTrigger === 'square') {
        // Aim directly toward the outer perimeter of the hollow square
        const aimAngle = -0.68 + (i / (knightsCount - 1)) * 1.36;
        const braceRadius = 112;
        endX = REGIMENT_CENTER.x + Math.cos(aimAngle) * braceRadius;
        endY = REGIMENT_CENTER.y + Math.sin(aimAngle) * braceRadius;
      } else if (formationAtTrigger === 'line') {
        // Slam hard into the center-right and flank of the 2-rank line
        endX = REGIMENT_CENTER.x + 22;
        endY = REGIMENT_CENTER.y + (i - 2.5) * 38;
      } else if (formationAtTrigger === 'loose') {
        // Pierce clean lanes right through the wide skirmish gaps
        endX = REGIMENT_CENTER.x - 175;
        endY = REGIMENT_CENTER.y + (i - 2.5) * 48;
      } else if (formationAtTrigger === 'wedge') {
        // Head-on clash directly at the vanguard spearhead
        endX = REGIMENT_CENTER.x + 92;
        endY = REGIMENT_CENTER.y + (i - 2.5) * 24;
      }

      const initAngle = Math.atan2(midY - startY, midX - startX);
      cavalry.push({
        id: i,
        wing: northWing ? 0 : 1,
        mode: formationAtTrigger,
        outcomeKey,
        phase: 'approach', // 'approach' -> 'impact' -> 'retreat' | 'through'
        x: startX,
        y: startY,
        vx: 0,
        vy: 0,
        startX,
        startY,
        midX,
        midY,
        endX,
        endY,
        angle: initAngle,
        speed: 0,
        progress: 0,
        delay: laneIdx * 0.06 + (northWing ? 0 : 0.03),
        chargeDuration: reducedMotion ? 0.55 : 0.96,
        phaseTime: 0,
        impacted: false,
        alpha: 0,
        dustTimer: 0,
        trail: [],
      });
    }

    if (formationAtTrigger === 'square') {
      braceGlow = 1.0;
    }
    showCallout(outcomeKey);
  }

  /** Launch 28 parabolic arching arrows from the eastern ridge. */
  function startArrowVolley(outcomeKey) {
    const isLoose = currentFormation === 'loose';
    const arrowCount = 28;

    // Compute regiment tactical footprint bounds
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < soldiers.length; i++) {
      const s = soldiers[i];
      if (s.targetX < minX) minX = s.targetX;
      if (s.targetX > maxX) maxX = s.targetX;
      if (s.targetY < minY) minY = s.targetY;
      if (s.targetY > maxY) maxY = s.targetY;
    }
    const padX = isLoose ? 30 : 22;
    const padY = isLoose ? 28 : 22;

    // Brief ridge bow-draw glint markers
    for (let r = 0; r < 5; r++) {
      ridgeFlashes.push({
        x: 358 + (r % 2) * 28 + Math.random() * 14,
        y: -195 + r * 32 + (Math.random() - 0.5) * 12,
        age: 0,
        maxAge: 0.45,
      });
    }

    for (let i = 0; i < arrowCount; i++) {
      const wave = i < 14 ? 0 : 1;
      const startX = 352 + Math.random() * 68;
      const startY = -205 + Math.random() * 150;

      let tx;
      let ty;
      let hitSoldier = null;

      if (isLoose) {
        // Uniform spread across wide skirmish meadow: most arrows strike empty turf!
        if (i % 7 === 0) {
          // Occasional grazing hit on a dispersed soldier (~4 of 28)
          const targetTroop = soldiers[(i * 5) % soldiers.length];
          tx = targetTroop.targetX + (Math.random() - 0.5) * 8;
          ty = targetTroop.targetY + (Math.random() - 0.5) * 8;
        } else {
          // Deliberately find open turf point between scattered ranks
          let bestX = lerp(minX - padX, maxX + padX, Math.random());
          let bestY = lerp(minY - padY, maxY + padY, Math.random());
          for (let attempt = 0; attempt < 6; attempt++) {
            const cx = lerp(minX - padX, maxX + padX, Math.random());
            const cy = lerp(minY - padY, maxY + padY, Math.random());
            let nearest = Infinity;
            for (let s = 0; s < soldiers.length; s++) {
              const d = Math.hypot(cx - soldiers[s].targetX, cy - soldiers[s].targetY);
              if (d < nearest) nearest = d;
            }
            if (nearest > 20) {
              bestX = cx;
              bestY = cy;
              break;
            }
          }
          tx = bestX;
          ty = bestY;
        }
      } else {
        // Dense formation: ~78% land directly on tight shield ranks, ~22% around fringe
        if (i % 5 !== 0) {
          const targetTroop = soldiers[(i * 7 + wave * 3) % soldiers.length];
          tx = targetTroop.targetX + (Math.random() - 0.5) * 14;
          ty = targetTroop.targetY + (Math.random() - 0.5) * 14;
          hitSoldier = targetTroop;
        } else {
          tx = lerp(minX - padX, maxX + padX, Math.random());
          ty = lerp(minY - padY, maxY + padY, Math.random());
        }
      }

      arrows.push({
        startX,
        startY,
        targetX: tx,
        targetY: ty,
        x: startX,
        y: startY,
        z: 0,
        prevScreenX: startX,
        prevScreenY: startY,
        peakHeight: 118 + Math.random() * 54,
        delay: wave * 0.2 + Math.random() * 0.14,
        duration: (reducedMotion ? 0.52 : 0.88) + Math.random() * 0.16,
        age: 0,
        hitSoldier,
        trail: [],
      });
    }

    showCallout(outcomeKey);
  }

  /** Build the high-craft static cartographic background canvas once per resize/lang change. */
  function rebuildBackgroundCache() {
    bgDirty = false;
    if (!bgCanvas && typeof document !== 'undefined') {
      bgCanvas = document.createElement('canvas');
    }
    if (!bgCanvas) return;

    const pixelW = Math.max(1, Math.round(viewW * dpr));
    const pixelH = Math.max(1, Math.round(viewH * dpr));
    if (bgCanvas.width !== pixelW || bgCanvas.height !== pixelH) {
      bgCanvas.width = pixelW;
      bgCanvas.height = pixelH;
    }

    const bctx = bgCanvas.getContext('2d');
    if (!bctx) return;

    bctx.save();
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Deep navy sea-chart base with warm commander's radial vignette
    bctx.fillStyle = PALETTE.bgDeep;
    bctx.fillRect(0, 0, viewW, viewH);

    const lampGrad = bctx.createRadialGradient(
      originX - 45 * worldScale,
      originY - 20 * worldScale,
      24 * worldScale,
      originX,
      originY,
      Math.max(viewW, viewH) * 0.78
    );
    lampGrad.addColorStop(0, PALETTE.bgCenter);
    lampGrad.addColorStop(0.55, PALETTE.bgDeep);
    lampGrad.addColorStop(1, PALETTE.bgEdge);
    bctx.fillStyle = lampGrad;
    bctx.fillRect(0, 0, viewW, viewH);

    // Subtle deterministic parchment/slate stipple grain
    const grainRng = mulberry32(90311);
    bctx.fillStyle = 'rgba(216, 178, 99, 0.024)';
    const grainCount = Math.min(420, Math.floor((viewW * viewH) / 1400));
    for (let i = 0; i < grainCount; i++) {
      const gx = grainRng() * viewW;
      const gy = grainRng() * viewH;
      const gs = grainRng() > 0.7 ? 1.5 : 1;
      bctx.fillRect(gx, gy, gs, gs);
    }

    // 2. World-space cartographic features (grid, contours, river, bridges, woods)
    bctx.save();
    bctx.translate(originX, originY);
    bctx.scale(worldScale, worldScale);

    // Subtle brass survey grid
    const gridStep = 75;
    const minWX = Math.floor(-originX / worldScale / gridStep) * gridStep - gridStep;
    const maxWX = Math.ceil((viewW - originX) / worldScale / gridStep) * gridStep + gridStep;
    const minWY = Math.floor(-originY / worldScale / gridStep) * gridStep - gridStep;
    const maxWY = Math.ceil((viewH - originY) / worldScale / gridStep) * gridStep + gridStep;

    bctx.strokeStyle = 'rgba(216, 178, 99, 0.048)';
    bctx.lineWidth = 1 / worldScale;
    bctx.beginPath();
    for (let gx = minWX; gx <= maxWX; gx += gridStep) {
      bctx.moveTo(gx, minWY);
      bctx.lineTo(gx, maxWY);
    }
    for (let gy = minWY; gy <= maxWY; gy += gridStep) {
      bctx.moveTo(minWX, gy);
      bctx.lineTo(maxWX, gy);
    }
    bctx.stroke();

    // Small brass survey registration ticks at grid intersections
    bctx.strokeStyle = 'rgba(216, 178, 99, 0.13)';
    bctx.lineWidth = 1 / worldScale;
    bctx.beginPath();
    for (let gx = minWX; gx <= maxWX; gx += gridStep) {
      for (let gy = minWY; gy <= maxWY; gy += gridStep) {
        bctx.moveTo(gx - 3, gy);
        bctx.lineTo(gx + 3, gy);
        bctx.moveTo(gx, gy - 3);
        bctx.lineTo(gx, gy + 3);
      }
    }
    bctx.stroke();

    // Topographic elevation contour lines
    const contourGroups = [
      // Western forest hill
      { cx: -355, cy: -15, baseRx: 68, baseRy: 112, rot: -0.18, seed: 1.2, rings: 4, step: 34 },
      // Central gentle meadow terrace
      { cx: -68, cy: 14, baseRx: 175, baseRy: 145, rot: 0.08, seed: 3.7, rings: 3, step: 52 },
      // Eastern archer ridge beyond the Twin Bridges
      { cx: 388, cy: -152, baseRx: 48, baseRy: 62, rot: -0.35, seed: 6.1, rings: 5, step: 28 },
      // Lower-left subtle knoll
      { cx: -270, cy: 215, baseRx: 62, baseRy: 44, rot: 0.25, seed: 8.4, rings: 3, step: 30 },
    ];

    contourGroups.forEach((grp) => {
      for (let r = 0; r < grp.rings; r++) {
        traceOrganicLoop(
          bctx,
          grp.cx,
          grp.cy,
          grp.baseRx + r * grp.step,
          grp.baseRy + r * grp.step * 0.85,
          grp.rot,
          grp.seed + r * 0.3,
          0.11
        );
        bctx.strokeStyle = r % 2 === 0 ? PALETTE.contourMajor : PALETTE.contour;
        bctx.lineWidth = (r % 2 === 0 ? 1.15 : 0.85) / worldScale;
        bctx.stroke();
      }
    });

    // Subtle dashed cartographic tracks connecting the Twin Bridges to the meadow
    bctx.save();
    bctx.strokeStyle = 'rgba(216, 178, 99, 0.13)';
    bctx.lineWidth = 1.4;
    bctx.setLineDash([6, 6]);
    BRIDGE_T.forEach((bt, idx) => {
      const bp = sampleRiver(bt);
      const tang = sampleRiverTangent(bt);
      const nx = -tang.y;
      const ny = tang.x;
      bctx.beginPath();
      bctx.moveTo(bp.x + nx * 135, bp.y + ny * 135);
      bctx.quadraticCurveTo(bp.x, bp.y, REGIMENT_CENTER.x + 85, REGIMENT_CENTER.y + (idx === 0 ? -42 : 48));
      bctx.stroke();
    });
    bctx.restore();

    // Gently curving sunlit-slate River (Twin Bridges channel)
    const traceRiverCurve = () => {
      bctx.beginPath();
      bctx.moveTo(RIVER_P0.x, RIVER_P0.y);
      bctx.bezierCurveTo(RIVER_P1.x, RIVER_P1.y, RIVER_P2.x, RIVER_P2.y, RIVER_P3.x, RIVER_P3.y);
    };

    bctx.lineCap = 'round';
    bctx.lineJoin = 'round';

    // Outer shallow bank glow
    traceRiverCurve();
    bctx.strokeStyle = 'rgba(216, 178, 99, 0.05)';
    bctx.lineWidth = 96;
    bctx.stroke();

    // River shoreline halo
    traceRiverCurve();
    bctx.strokeStyle = PALETTE.riverBank;
    bctx.lineWidth = 74;
    bctx.stroke();

    // Deep slate water bed
    traceRiverCurve();
    bctx.strokeStyle = PALETTE.riverDeep;
    bctx.lineWidth = 70;
    bctx.stroke();

    // Sunlit mid-stream current
    traceRiverCurve();
    bctx.strokeStyle = PALETTE.riverMid;
    bctx.lineWidth = 42;
    bctx.stroke();

    // Delicate inner bathymetry sheen
    traceRiverCurve();
    bctx.strokeStyle = 'rgba(176, 214, 236, 0.09)';
    bctx.lineWidth = 14;
    bctx.stroke();

    // Two Timber Bridges (Twin Bridges / 双桥) spanning the river perpendicularly
    BRIDGE_T.forEach((bt) => {
      const bp = sampleRiver(bt);
      const tang = sampleRiverTangent(bt);
      const bridgeAngle = Math.atan2(tang.y, tang.x) + Math.PI / 2;
      const span = 88;
      const width = 20;

      bctx.save();
      bctx.translate(bp.x, bp.y);
      bctx.rotate(bridgeAngle);

      // Downstream water shadow
      bctx.fillStyle = 'rgba(4, 9, 16, 0.56)';
      roundedRectPath(bctx, -span / 2 + 2, -width / 2 + 5, span, width + 3, 2);
      bctx.fill();

      // Bank stone abutments
      bctx.fillStyle = '#2d3740';
      bctx.strokeStyle = 'rgba(216, 178, 99, 0.34)';
      bctx.lineWidth = 1;
      bctx.fillRect(-span / 2 - 5, -width / 2 - 3, 12, width + 6);
      bctx.strokeRect(-span / 2 - 5, -width / 2 - 3, 12, width + 6);
      bctx.fillRect(span / 2 - 7, -width / 2 - 3, 12, width + 6);
      bctx.strokeRect(span / 2 - 7, -width / 2 - 3, 12, width + 6);

      // Weathered timber plank deck
      const deckGrad = bctx.createLinearGradient(0, -width / 2, 0, width / 2);
      deckGrad.addColorStop(0, '#5a4632');
      deckGrad.addColorStop(0.5, '#463626');
      deckGrad.addColorStop(1, '#36291d');
      bctx.fillStyle = deckGrad;
      bctx.fillRect(-span / 2, -width / 2, span, width);

      // Individual transverse planks
      bctx.strokeStyle = 'rgba(14, 10, 7, 0.55)';
      bctx.lineWidth = 1;
      bctx.beginPath();
      for (let px = -span / 2 + 6; px < span / 2; px += 6) {
        bctx.moveTo(px, -width / 2);
        bctx.lineTo(px, width / 2);
      }
      bctx.stroke();

      // Subtle worn wheel tracks
      bctx.strokeStyle = 'rgba(216, 178, 99, 0.13)';
      bctx.lineWidth = 1.2;
      bctx.beginPath();
      bctx.moveTo(-span / 2, -3.8);
      bctx.lineTo(span / 2, -3.8);
      bctx.moveTo(-span / 2, 3.8);
      bctx.lineTo(span / 2, 3.8);
      bctx.stroke();

      // Burnished timber-and-brass guardrails + stanchion posts
      bctx.strokeStyle = 'rgba(216, 178, 99, 0.62)';
      bctx.lineWidth = 1.6;
      bctx.beginPath();
      bctx.moveTo(-span / 2 - 2, -width / 2);
      bctx.lineTo(span / 2 + 2, -width / 2);
      bctx.moveTo(-span / 2 - 2, width / 2);
      bctx.lineTo(span / 2 + 2, width / 2);
      bctx.stroke();

      bctx.fillStyle = PALETTE.brass;
      for (let px = -span / 2; px <= span / 2; px += span / 4) {
        bctx.beginPath();
        bctx.arc(px, -width / 2, 1.8, 0, Math.PI * 2);
        bctx.arc(px, width / 2, 1.8, 0, Math.PI * 2);
        bctx.fill();
      }

      bctx.restore();
    });

    // Stylized emerald-teal Forest Patch on the left flank
    const treeRng = mulberry32(55219);
    const forestClusters = [
      { x: -355, y: -158, r: 34 },
      { x: -388, y: -115, r: 40 },
      { x: -332, y: -96, r: 30 },
      { x: -368, y: -50, r: 42 },
      { x: -318, y: -32, r: 28 },
      { x: -382, y: 18, r: 44 },
      { x: -330, y: 36, r: 31 },
      { x: -368, y: 88, r: 38 },
      { x: -322, y: 110, r: 27 },
      { x: -380, y: 152, r: 35 },
      { x: -418, y: -56, r: 40 },
      { x: -422, y: 58, r: 38 },
    ];

    // Forest floor shadow silhouette
    bctx.fillStyle = 'rgba(4, 12, 16, 0.45)';
    forestClusters.forEach((c) => {
      bctx.beginPath();
      bctx.arc(c.x + 5, c.y + 6, c.r * 1.06, 0, Math.PI * 2);
      bctx.fill();
    });

    // Outer pine-teal canopy mass
    bctx.fillStyle = PALETTE.forestDeep;
    forestClusters.forEach((c) => {
      bctx.beginPath();
      bctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      bctx.fill();
    });

    // Layered stylized cartographic tree crowns
    forestClusters.forEach((c) => {
      const subCount = 3;
      for (let k = 0; k < subCount; k++) {
        const a = treeRng() * Math.PI * 2;
        const d = treeRng() * c.r * 0.45;
        const tx = c.x + Math.cos(a) * d;
        const ty = c.y + Math.sin(a) * d;
        const tr = c.r * (0.42 + treeRng() * 0.25);

        bctx.fillStyle = PALETTE.forestMid;
        bctx.beginPath();
        bctx.arc(tx, ty, tr, 0, Math.PI * 2);
        bctx.fill();

        bctx.strokeStyle = PALETTE.forestEdge;
        bctx.lineWidth = 0.9;
        bctx.beginPath();
        bctx.arc(tx, ty, tr * 0.88, -Math.PI * 0.85, Math.PI * 0.1);
        bctx.stroke();

        // Tiny botanical center dot
        bctx.fillStyle = 'rgba(216, 178, 99, 0.12)';
        bctx.beginPath();
        bctx.arc(tx - tr * 0.2, ty - tr * 0.2, 1.4, 0, Math.PI * 2);
        bctx.fill();
      }
    });

    // Quiet engraved map landmark labels
    const strings = I18N[lang];
    bctx.font = 'italic 500 11px Georgia, "Noto Serif SC", serif';
    bctx.fillStyle = 'rgba(216, 178, 99, 0.34)';
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';

    const midBridge = sampleRiver(0.495);
    bctx.fillText(strings.bridges, midBridge.x + 62, midBridge.y - 14);
    bctx.fillText(strings.woods, -352, 202);
    bctx.fillText(strings.ridge, 368, -212);

    bctx.restore(); // end world transform

    // 3. Screen-space engraved brass border, corner reticles, compass rose & scale bar
    const inset = Math.max(8, Math.min(15, Math.min(viewW, viewH) * 0.03));
    const innerInset = inset + 4;
    const isCompact = viewW < 520 || viewH < 280;

    // Outer double-rule brass border
    bctx.strokeStyle = 'rgba(216, 178, 99, 0.32)';
    bctx.lineWidth = 1;
    bctx.strokeRect(inset + 0.5, inset + 0.5, viewW - inset * 2 - 1, viewH - inset * 2 - 1);

    bctx.strokeStyle = 'rgba(216, 178, 99, 0.13)';
    bctx.strokeRect(innerInset + 0.5, innerInset + 0.5, viewW - innerInset * 2 - 1, viewH - innerInset * 2 - 1);

    // Corner brass registration brackets
    const cornerLen = isCompact ? 11 : 16;
    bctx.strokeStyle = 'rgba(216, 178, 99, 0.68)';
    bctx.lineWidth = 1.5;
    const corners = [
      [inset, inset, 1, 1],
      [viewW - inset, inset, -1, 1],
      [inset, viewH - inset, 1, -1],
      [viewW - inset, viewH - inset, -1, -1],
    ];
    bctx.beginPath();
    corners.forEach(([cx, cy, dx, dy]) => {
      bctx.moveTo(cx, cy + dy * cornerLen);
      bctx.lineTo(cx, cy);
      bctx.lineTo(cx + dx * cornerLen, cy);
    });
    bctx.stroke();

    // Top-left quiet cartouche title
    const titleFont = isCompact ? 10 : 11;
    bctx.font = `600 ${titleFont}px ui-monospace, SFMono-Regular, Menlo, "Noto Sans SC", monospace`;
    bctx.fillStyle = 'rgba(216, 178, 99, 0.64)';
    bctx.textAlign = 'left';
    bctx.textBaseline = 'top';
    bctx.fillText(strings.cartouche, innerInset + 10, innerInset + 8);

    // Subtle hairline underline beneath cartouche
    const titleW = Math.min(viewW * 0.45, bctx.measureText(strings.cartouche).width + 8);
    bctx.strokeStyle = 'rgba(216, 178, 99, 0.22)';
    bctx.lineWidth = 1;
    bctx.beginPath();
    bctx.moveTo(innerInset + 10, innerInset + 8 + titleFont + 5);
    bctx.lineTo(innerInset + 10 + titleW, innerInset + 8 + titleFont + 5);
    bctx.stroke();

    // Top-left Engraved Compass Rose (N ↗) tucked neatly below cartouche (keeps top-right clear for HTML badge)
    const compR = isCompact ? 11 : 16;
    const compX = innerInset + 10 + compR;
    const compY = innerInset + (isCompact ? 30 : 36) + compR;
    const northAngle = -Math.PI * 0.28; // N ↗

    bctx.save();
    bctx.translate(compX, compY);

    bctx.strokeStyle = 'rgba(216, 178, 99, 0.34)';
    bctx.lineWidth = 1;
    bctx.beginPath();
    bctx.arc(0, 0, compR, 0, Math.PI * 2);
    bctx.stroke();

    // Minor cardinal ticks
    bctx.strokeStyle = 'rgba(216, 178, 99, 0.26)';
    for (let k = 0; k < 8; k++) {
      const a = northAngle + (k * Math.PI) / 4;
      const r0 = k % 2 === 0 ? compR * 0.72 : compR * 0.84;
      bctx.beginPath();
      bctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      bctx.lineTo(Math.cos(a) * compR, Math.sin(a) * compR);
      bctx.stroke();
    }

    // Main north pointer needle (split brass & shadow facets)
    bctx.rotate(northAngle);
    bctx.fillStyle = PALETTE.brassBright;
    bctx.beginPath();
    bctx.moveTo(compR * 0.9, 0);
    bctx.lineTo(0, -3.0);
    bctx.lineTo(-compR * 0.25, 0);
    bctx.closePath();
    bctx.fill();

    bctx.fillStyle = 'rgba(216, 178, 99, 0.38)';
    bctx.beginPath();
    bctx.moveTo(compR * 0.9, 0);
    bctx.lineTo(0, 3.0);
    bctx.lineTo(-compR * 0.25, 0);
    bctx.closePath();
    bctx.fill();

    // South tail
    bctx.strokeStyle = 'rgba(216, 178, 99, 0.45)';
    bctx.lineWidth = 1;
    bctx.beginPath();
    bctx.moveTo(-compR * 0.25, 0);
    bctx.lineTo(-compR * 0.75, 0);
    bctx.stroke();

    bctx.restore();

    // 'N ↗' label beside compass
    bctx.font = `600 ${isCompact ? 9 : 10}px Georgia, serif`;
    bctx.fillStyle = 'rgba(244, 204, 108, 0.78)';
    bctx.textAlign = 'left';
    bctx.textBaseline = 'middle';
    bctx.fillText('N ↗', compX + compR + 6, compY);

    // Bottom-right Cartographic Scale Bar (50 PASSUS)
    const barW = isCompact ? 64 : 88;
    const barH = 4;
    const barX = viewW - innerInset - barW - 12;
    const barY = viewH - innerInset - 14;

    bctx.font = `500 ${isCompact ? 8.5 : 9.5}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    bctx.fillStyle = 'rgba(216, 178, 99, 0.56)';
    bctx.textAlign = 'right';
    bctx.textBaseline = 'bottom';
    bctx.fillText(strings.scale, barX + barW, barY - 4);

    const segs = 4;
    const segW = barW / segs;
    for (let s = 0; s < segs; s++) {
      bctx.fillStyle = s % 2 === 0 ? 'rgba(216, 178, 99, 0.65)' : 'rgba(216, 178, 99, 0.12)';
      bctx.fillRect(barX + s * segW, barY, segW, barH);
    }
    bctx.strokeStyle = 'rgba(216, 178, 99, 0.45)';
    bctx.lineWidth = 0.8;
    bctx.strokeRect(barX, barY, barW, barH);

    bctx.restore();
  }

  /** Update canvas logical & backing-store dimensions cleanly without style writes. */
  function syncCanvasSize() {
    if (destroyed) return;
    const rect = typeof canvasEl.getBoundingClientRect === 'function' ? canvasEl.getBoundingClientRect() : null;
    const nextW = Math.round(rect && rect.width > 0 ? rect.width : canvasEl.clientWidth || canvasEl.width || 860);
    const nextH = Math.round(rect && rect.height > 0 ? rect.height : canvasEl.clientHeight || canvasEl.height || 520);
    const nextDpr = Math.min(typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1, 2);

    if (nextW < 2 || nextH < 2) return;

    const sizeChanged = nextW !== viewW || nextH !== viewH || nextDpr !== dpr;
    viewW = nextW;
    viewH = nextH;
    dpr = nextDpr;

    const targetPixelW = Math.round(viewW * dpr);
    const targetPixelH = Math.round(viewH * dpr);
    if (canvasEl.width !== targetPixelW || canvasEl.height !== targetPixelH) {
      canvasEl.width = targetPixelW;
      canvasEl.height = targetPixelH;
    }

    worldScale = Math.min(viewW / BOARD_W, viewH / BOARD_H);
    originX = viewW * 0.5;
    originY = viewH * 0.5;

    if (sizeChanged || !bgCanvas) {
      bgDirty = true;
    }
  }

  // ---- Per-frame Simulation Step ----
  function step(dt) {
    elapsed += dt;

    // Smoothly track regiment angle toward target angle
    regAngle = lerpAngle(regAngle, targetRegAngle, clamp(dt * 8, 0, 1));

    // Advance formation transition & fade march hairlines over ~1.15s
    if (reformElapsed < reformDuration + 0.35) {
      reformElapsed += dt;
    }
    if (marchTraceAlpha > 0) {
      const fadeSpeed = reducedMotion ? 2.4 : 0.86;
      marchTraceAlpha = Math.max(0, marchTraceAlpha - dt * fadeSpeed);
    }

    // Decay brace glow unless cavalry is actively colliding with square
    const squareUnderAttack =
      currentFormation === 'square' &&
      cavalry.some((c) => c.phase === 'approach' || c.phase === 'impact');
    if (squareUnderAttack) {
      braceGlow = Math.min(1, braceGlow + dt * 3.8);
    } else {
      braceGlow = Math.max(0, braceGlow - dt * 1.15);
    }

    // Update 24 regiment soldiers
    for (let i = 0; i < soldiers.length; i++) {
      const s = soldiers[i];
      const localT = clamp((reformElapsed - s.delay) / Math.max(0.01, reformDuration), 0, 1);
      const eased = easeOutCubic(localT);
      s.x = lerp(s.startX, s.targetX, eased);
      s.y = lerp(s.startY, s.targetY, eased);
      s.facing = lerpAngle(s.startFacing, s.targetFacing, eased);

      // Spring-damped knockback recovery
      if (Math.abs(s.staggerX) > 0.05 || Math.abs(s.staggerY) > 0.05 || Math.abs(s.staggerVx) > 0.05 || Math.abs(s.staggerVy) > 0.05) {
        const springK = reducedMotion ? 48 : 26;
        const damp = reducedMotion ? 12 : 6.4;
        const ax = -springK * s.staggerX - damp * s.staggerVx;
        const ay = -springK * s.staggerY - damp * s.staggerVy;
        s.staggerVx += ax * dt;
        s.staggerVy += ay * dt;
        s.staggerX += s.staggerVx * dt;
        s.staggerY += s.staggerVy * dt;
      } else {
        s.staggerX = 0;
        s.staggerY = 0;
        s.staggerVx = 0;
        s.staggerVy = 0;
      }

      if (s.shieldFlash > 0) s.shieldFlash = Math.max(0, s.shieldFlash - dt * 2.8);
      if (s.bracePulse > 0) s.bracePulse = Math.max(0, s.bracePulse - dt * 2.2);
    }

    // Update animated river streamlines
    if (!reducedMotion) {
      for (let i = 0; i < riverRipples.length; i++) {
        const r = riverRipples[i];
        r.t += r.speed * dt;
        if (r.t > 1) r.t -= 1;
      }
    }

    // Update Cavalry Squadron
    for (let i = cavalry.length - 1; i >= 0; i--) {
      const c = cavalry[i];
      if (c.delay > 0) {
        c.delay -= dt;
        continue;
      }

      c.phaseTime += dt;

      if (c.phase === 'approach') {
        c.progress = Math.min(1, c.phaseTime / c.chargeDuration);
        c.alpha = Math.min(1, c.progress * 4.5);

        // Quadratic Bezier path: east bank -> Twin Bridge -> engagement point
        const t = easeInOutQuad(c.progress);
        const u = 1 - t;
        const prevX = c.x;
        const prevY = c.y;
        c.x = u * u * c.startX + 2 * u * t * c.midX + t * t * c.endX;
        c.y = u * u * c.startY + 2 * u * t * c.midY + t * t * c.endY;

        const dx = c.x - prevX;
        const dy = c.y - prevY;
        if (Math.hypot(dx, dy) > 0.01) {
          c.angle = Math.atan2(dy, dx);
        }

        // Motion trail & galloping dust puffs
        c.trail.push({ x: c.x, y: c.y });
        if (c.trail.length > 9) c.trail.shift();

        c.dustTimer += dt;
        if (c.dustTimer > 0.065) {
          c.dustTimer = 0;
          spawnDust(c.x - Math.cos(c.angle) * 14, c.y - Math.sin(c.angle) * 14, 1, -dx * 0.6, -dy * 0.6, 0.72);
        }

        if (c.progress >= 1 && !c.impacted) {
          c.impacted = true;
          c.phaseTime = 0;
          const liveMode = currentFormation === 'square' ? 'square' : c.mode;

          if (liveMode === 'square') {
            // 360° BRACE COUNTER: Knights slam into braced pikes -> sparks & sharp recoil!
            c.phase = 'recoil';
            const outAngle = Math.atan2(c.y - REGIMENT_CENTER.y, c.x - REGIMENT_CENTER.x);
            c.vx = Math.cos(outAngle) * 110;
            c.vy = Math.sin(outAngle) * 110;
            spawnSparks(c.x - Math.cos(outAngle) * 10, c.y - Math.sin(outAngle) * 10, 11, outAngle, 1.4);
            spawnRing(c.x, c.y, 34, PALETTE.brassBright, 0.48, 2.2);
            if (c.id === 0) {
              spawnRing(REGIMENT_CENTER.x, REGIMENT_CENTER.y, 128, PALETTE.brassBright, 0.68, 2.6);
            }
            // Subtle disciplined pike-brace flash on nearest outer defenders
            for (let sIdx = 0; sIdx < soldiers.length; sIdx++) {
              const s = soldiers[sIdx];
              const d = Math.hypot(s.x - c.x, s.y - c.y);
              if (d < 56) {
                s.bracePulse = 1.0;
                s.shieldFlash = 0.75;
                s.staggerVx -= Math.cos(outAngle) * 18;
                s.staggerVy -= Math.sin(outAngle) * 18;
              }
            }
          } else if (liveMode === 'line') {
            // Heavy shock impact 2.2× -> front-rank knockback stagger & dust plume
            c.phase = 'wheel';
            const impactAngle = c.angle;
            c.vx = Math.cos(impactAngle) * 55;
            c.vy = (c.wing === 0 ? -1 : 1) * 95;
            spawnDust(c.x, c.y, 6, Math.cos(impactAngle) * 35, 0, 1.35);
            spawnSparks(c.x, c.y, 6, impactAngle + Math.PI, 1.5);
            spawnRing(c.x, c.y, 44, PALETTE.crimsonGold, 0.56, 2.2);

            for (let sIdx = 0; sIdx < soldiers.length; sIdx++) {
              const s = soldiers[sIdx];
              const d = Math.hypot(s.x - c.x, s.y - c.y);
              if (d < 74) {
                const factor = 1 - d / 74;
                s.staggerVx += Math.cos(impactAngle) * (135 + 85 * factor);
                s.staggerVy += (Math.sin(impactAngle) * 65 + (s.y - c.y) * 1.1) * factor;
                s.shieldFlash = 1.0;
              }
            }
          } else if (liveMode === 'loose') {
            // Heavy breakthrough: knights tear right through open skirmish gaps
            c.phase = 'through';
            c.vx = Math.cos(c.angle) * 210;
            c.vy = Math.sin(c.angle) * 120;
            spawnDust(c.x, c.y, 7, -40, 0, 1.45);
            spawnRing(c.x, c.y, 46, PALETTE.crimson, 0.58, 2);

            for (let sIdx = 0; sIdx < soldiers.length; sIdx++) {
              const s = soldiers[sIdx];
              const d = Math.hypot(s.x - c.x, s.y - c.y);
              if (d < 92) {
                const pushAngle = Math.atan2(s.y - c.y, s.x - c.x);
                const strength = (1 - d / 92) * 195;
                s.staggerVx += Math.cos(pushAngle) * strength;
                s.staggerVy += Math.sin(pushAngle) * strength;
                s.shieldFlash = 0.85;
              }
            }
          } else {
            // Wedge counter-charge head-on clash in steel sparks & dust
            c.phase = 'recoil';
            const outAngle = Math.atan2(c.y - REGIMENT_CENTER.y, c.x - REGIMENT_CENTER.x);
            c.vx = Math.cos(outAngle) * 90;
            c.vy = Math.sin(outAngle) * 115 + (c.wing === 0 ? -45 : 45);
            spawnSparks(c.x, c.y, 12, outAngle, 2.2);
            spawnDust(c.x, c.y, 5, 0, 0, 1.3);
            spawnRing(c.x, c.y, 42, PALETTE.brassBright, 0.52, 2.2);

            for (let sIdx = 0; sIdx < soldiers.length; sIdx++) {
              const s = soldiers[sIdx];
              const d = Math.hypot(s.x - c.x, s.y - c.y);
              if (d < 76) {
                const factor = 1 - d / 76;
                s.staggerVx -= Math.cos(outAngle) * (88 * factor);
                s.staggerVy += (s.y - c.y) * 1.4 * factor;
                s.shieldFlash = 1.0;
              }
            }
          }
        }
      } else if (c.phase === 'recoil') {
        // Stagger backward, wheel horses around, then retreat back toward the eastern bridges
        if (c.phaseTime < 0.28) {
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.vx *= Math.max(0, 1 - dt * 5.2);
          c.vy *= Math.max(0, 1 - dt * 5.2);
        } else {
          const retAngle = Math.atan2(c.startY - c.y, c.startX - c.x);
          c.angle = lerpAngle(c.angle, retAngle, clamp(dt * 7.5, 0, 1));
          const retSpeed = 195;
          c.x += Math.cos(c.angle) * retSpeed * dt;
          c.y += Math.sin(c.angle) * retSpeed * dt;
          c.alpha = Math.max(0, 1 - (c.phaseTime - 0.85) / 0.65);
          c.dustTimer += dt;
          if (c.dustTimer > 0.085) {
            c.dustTimer = 0;
            spawnDust(c.x, c.y, 1, 0, 0, 0.65);
          }
        }
        c.trail.push({ x: c.x, y: c.y });
        if (c.trail.length > 7) c.trail.shift();
        if (c.phaseTime > 1.55 || c.alpha <= 0.01) {
          cavalry.splice(i, 1);
        }
      } else if (c.phase === 'wheel' || c.phase === 'through') {
        // Sweep across flank / through gaps and fade smoothly off-board
        if (c.phase === 'wheel') {
          const exitAngle = c.wing === 0 ? -Math.PI * 0.35 : Math.PI * 0.35;
          c.angle = lerpAngle(c.angle, exitAngle, clamp(dt * 4.5, 0, 1));
          c.x += Math.cos(c.angle) * 185 * dt;
          c.y += Math.sin(c.angle) * 185 * dt;
        } else {
          // Pierce straight across toward western edge while scattering nearby skirmishers
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          for (let sIdx = 0; sIdx < soldiers.length; sIdx++) {
            const s = soldiers[sIdx];
            const d = Math.hypot(s.x - c.x, s.y - c.y);
            if (d < 42) {
              const pa = Math.atan2(s.y - c.y, s.x - c.x);
              s.staggerVx += Math.cos(pa) * 90 * dt * 8;
              s.staggerVy += Math.sin(pa) * 90 * dt * 8;
              s.shieldFlash = Math.max(s.shieldFlash, 0.6);
            }
          }
        }
        c.trail.push({ x: c.x, y: c.y });
        if (c.trail.length > 8) c.trail.shift();
        c.dustTimer += dt;
        if (c.dustTimer > 0.075) {
          c.dustTimer = 0;
          spawnDust(c.x, c.y, 1, 0, 0, 0.78);
        }
        c.alpha = Math.max(0, 1 - (c.phaseTime - 0.55) / 0.6);
        if (c.phaseTime > 1.2 || c.alpha <= 0.01) {
          cavalry.splice(i, 1);
        }
      }
    }

    // Update Parabolic Arrows
    for (let i = arrows.length - 1; i >= 0; i--) {
      const a = arrows[i];
      if (a.delay > 0) {
        a.delay -= dt;
        continue;
      }

      a.age += dt;
      const u = clamp(a.age / a.duration, 0, 1);
      a.prevScreenX = a.x;
      a.prevScreenY = a.y - a.z;

      a.x = lerp(a.startX, a.targetX, u);
      a.y = lerp(a.startY, a.targetY, u);
      a.z = 4 * a.peakHeight * u * (1 - u);

      const sx = a.x;
      const sy = a.y - a.z;
      a.trail.push({ x: sx, y: sy });
      if (a.trail.length > 7) a.trail.shift();

      if (u >= 1) {
        // Check if arrow struck a soldier's shield or landed harmlessly in open turf
        let struck = null;
        let bestD = 15;
        for (let sIdx = 0; sIdx < soldiers.length; sIdx++) {
          const s = soldiers[sIdx];
          const d = Math.hypot(s.x + s.staggerX - a.targetX, s.y + s.staggerY - a.targetY);
          if (d < bestD) {
            bestD = d;
            struck = s;
          }
        }

        const impactAngle = Math.atan2(sy - a.prevScreenY, sx - a.prevScreenX);

        if (struck) {
          struck.shieldFlash = 1.0;
          struck.staggerVx += Math.cos(impactAngle) * 26;
          struck.staggerVy += Math.sin(impactAngle) * 14;
          spawnSparks(a.targetX, a.targetY, 3, impactAngle + Math.PI, 1.4);
          spawnRing(a.targetX, a.targetY, 16, PALETTE.brassBright, 0.32, 1.4);
        } else {
          spawnDust(a.targetX, a.targetY, 1, 0, 0, 0.55);
          spawnRing(a.targetX, a.targetY, 11, 'rgba(216, 178, 99, 0.42)', 0.34, 1.0);
        }

        embeddedArrows.push({
          x: a.targetX,
          y: a.targetY,
          angle: impactAngle,
          onShield: Boolean(struck),
          age: 0,
          maxAge: reducedMotion ? 1.8 : 3.2,
        });
        if (embeddedArrows.length > 56) embeddedArrows.shift();

        arrows.splice(i, 1);
      }
    }

    // Update Embedded Turf/Shield Arrows
    for (let i = embeddedArrows.length - 1; i >= 0; i--) {
      embeddedArrows[i].age += dt;
      if (embeddedArrows[i].age >= embeddedArrows[i].maxAge) {
        embeddedArrows.splice(i, 1);
      }
    }

    // Update Ridge Bow-Flash Markers
    for (let i = ridgeFlashes.length - 1; i >= 0; i--) {
      ridgeFlashes[i].age += dt;
      if (ridgeFlashes[i].age >= ridgeFlashes[i].maxAge) {
        ridgeFlashes.splice(i, 1);
      }
    }

    // Update Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.maxAge) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const drag = p.kind === 'spark' ? 5.2 : 2.6;
      p.vx *= Math.max(0, 1 - drag * dt);
      p.vy *= Math.max(0, 1 - drag * dt);
    }

    // Update Shockwave Rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.age += dt;
      if (r.age >= r.duration) {
        rings.splice(i, 1);
        continue;
      }
      r.r = lerp(4, r.maxRadius, easeOutCubic(r.age / r.duration));
    }

    // Update Pointer Click Bearing Pulse
    if (clickPulse) {
      clickPulse.age += dt;
      if (clickPulse.age >= clickPulse.maxAge) clickPulse = null;
    }

    // Update Transient Callout Stamp
    if (callout) {
      callout.age += dt;
      if (callout.age >= callout.duration) callout = null;
    }
  }

  // ---- Per-frame Canvas Renderer ----
  function drawAnimatedRiverRipples() {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < riverRipples.length; i++) {
      const r = riverRipples[i];
      const pt = sampleRiver(r.t);
      const tang = sampleRiverTangent(r.t);
      const nx = -tang.y;
      const ny = tang.x;
      const rx = pt.x + nx * r.offset;
      const ry = pt.y + ny * r.offset;
      const fade = Math.sin(r.t * Math.PI);
      ctx.strokeStyle = `rgba(182, 218, 240, ${(r.alpha * fade).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(rx - tang.x * r.len * 0.5, ry - tang.y * r.len * 0.5);
      ctx.lineTo(rx + tang.x * r.len * 0.5, ry + tang.y * r.len * 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFormationEngraving() {
    ctx.save();
    ctx.translate(REGIMENT_CENTER.x, REGIMENT_CENTER.y);
    ctx.rotate(regAngle);

    if (currentFormation === 'line') {
      // Subtle brass frontage bracket & flank ticks
      ctx.strokeStyle = 'rgba(216, 178, 99, 0.24)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(39, -138);
      ctx.lineTo(44, -134);
      ctx.lineTo(44, 134);
      ctx.lineTo(39, 138);
      ctx.stroke();
    } else if (currentFormation === 'square') {
      // Hollow inscribed square frame + 360° perimeter defensive arc
      ctx.strokeStyle = `rgba(216, 178, 99, ${(0.2 + braceGlow * 0.45).toFixed(3)})`;
      ctx.lineWidth = 1.2 + braceGlow * 1.1;
      ctx.strokeRect(-78, -78, 156, 156);

      // Subtle outer 360° pike-perimeter circle
      const ringR = 112;
      ctx.save();
      ctx.strokeStyle = `rgba(244, 204, 108, ${(0.18 + braceGlow * 0.62).toFixed(3)})`;
      ctx.lineWidth = 1.2 + braceGlow * 1.8;
      ctx.setLineDash(braceGlow > 0.1 ? [] : [5, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Radiant defensive halo when knights strike the braced square
      if (braceGlow > 0.05) {
        const glowGrad = ctx.createRadialGradient(0, 0, 74, 0, 0, 128);
        glowGrad.addColorStop(0, 'rgba(244, 204, 108, 0)');
        glowGrad.addColorStop(0.75, `rgba(244, 204, 108, ${(braceGlow * 0.18).toFixed(3)})`);
        glowGrad.addColorStop(1, 'rgba(244, 204, 108, 0)');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 128, 0, Math.PI * 2);
        ctx.fill();

        // Compact engraved '360° BRACE' arc badge on top rim
        ctx.save();
        ctx.rotate(-regAngle);
        ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = `rgba(244, 204, 108, ${(0.5 + braceGlow * 0.5).toFixed(3)})`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(I18N[lang].callouts.brace, 0, -ringR - 6);
        ctx.restore();
      }
    } else if (currentFormation === 'loose') {
      // Subtle dispersion clearance rings around each skirmisher showing empty turf buffer
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = 'rgba(216, 178, 99, 0.16)';
      ctx.lineWidth = 0.9;
      ctx.setLineDash([3, 4]);
      for (let i = 0; i < soldiers.length; i++) {
        const s = soldiers[i];
        ctx.beginPath();
        ctx.arc(s.x + s.staggerX, s.y + s.staggerY, 21, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    } else if (currentFormation === 'wedge') {
      // Subtle engraved spearhead breakthrough chevrons
      ctx.strokeStyle = 'rgba(216, 178, 99, 0.28)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-46, -96);
      ctx.lineTo(122, 0);
      ctx.lineTo(-46, 96);
      ctx.stroke();

      // Forward thrust arrowhead tick
      ctx.strokeStyle = 'rgba(244, 204, 108, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(118, -11);
      ctx.lineTo(135, 0);
      ctx.lineTo(118, 11);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawMarchHairlines() {
    if (marchTraceAlpha <= 0.01) return;
    ctx.save();
    ctx.strokeStyle = `rgba(216, 178, 99, ${(marchTraceAlpha * 0.36).toFixed(3)})`;
    ctx.fillStyle = `rgba(216, 178, 99, ${(marchTraceAlpha * 0.5).toFixed(3)})`;
    ctx.lineWidth = 1.05;
    ctx.setLineDash([3, 3]);

    for (let i = 0; i < soldiers.length; i++) {
      const s = soldiers[i];
      if (Math.hypot(s.targetX - s.startX, s.targetY - s.startY) < 2) continue;
      ctx.beginPath();
      ctx.moveTo(s.startX, s.startY);
      ctx.lineTo(s.targetX, s.targetY);
      ctx.stroke();
    }

    ctx.setLineDash([]);
    for (let i = 0; i < soldiers.length; i++) {
      const s = soldiers[i];
      if (Math.hypot(s.targetX - s.startX, s.targetY - s.startY) < 2) continue;
      ctx.beginPath();
      ctx.arc(s.targetX, s.targetY, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSoldier(s) {
    const idleSway = reducedMotion ? 0 : Math.sin(elapsed * 2.1 + s.phase) * 0.55;
    const bracePush = s.bracePulse * 3.2;
    const sx = s.x + s.staggerX + Math.cos(s.facing) * bracePush;
    const sy = s.y + s.staggerY + Math.sin(s.facing) * bracePush + idleSway * 0.35;

    ctx.save();
    ctx.translate(sx, sy);

    // 1. Ground contact shadow
    ctx.fillStyle = 'rgba(3, 8, 15, 0.58)';
    ctx.beginPath();
    ctx.ellipse(2.2, 3.2, 8.8, 7.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(s.facing);

    // 2. Long seasoned-ash Pike / Halberd shaft & gleaming steel spearhead
    const shaftBack = -8;
    const shaftTip = s.pikeLen;
    const pikeY = 4.2; // held neatly on right side

    // Pike shadow
    ctx.strokeStyle = 'rgba(3, 8, 15, 0.42)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(shaftBack + 1.5, pikeY + 2.4);
    ctx.lineTo(shaftTip + 2.5, pikeY + 2.4);
    ctx.stroke();

    // Ash shaft
    ctx.strokeStyle = PALETTE.woodShaft;
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shaftBack, pikeY);
    ctx.lineTo(shaftTip - 5, pikeY);
    ctx.stroke();

    // Brass collar below spearhead
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(shaftTip - 6.5, pikeY - 1.3, 2.2, 2.6);

    // Gleaming diamond steel spearhead
    ctx.fillStyle = s.bracePulse > 0.1 ? PALETTE.steelEdge : PALETTE.steel;
    ctx.beginPath();
    ctx.moveTo(shaftTip + 4.8, pikeY);
    ctx.lineTo(shaftTip - 4.5, pikeY - 2.3);
    ctx.lineTo(shaftTip - 2.5, pikeY);
    ctx.lineTo(shaftTip - 4.5, pikeY + 2.3);
    ctx.closePath();
    ctx.fill();

    // Subtle specular glint on spearhead when braced
    if (braceGlow > 0.25 && s.isOuter) {
      ctx.fillStyle = `rgba(255, 245, 210, ${(braceGlow * 0.7).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(shaftTip + 2, pikeY, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Curved forward Heater Shield rim
    ctx.strokeStyle = s.shieldFlash > 0.1 ? '#fff4d4' : PALETTE.brassBright;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(2.5, -1.0, 7.6, -Math.PI * 0.42, Math.PI * 0.36);
    ctx.stroke();

    // 4. Royal Cobalt tunic medallion with spherical depth & Burnished Gold rim
    const medGrad = ctx.createRadialGradient(-2.2, -2.2, 1.2, 0, 0, 7.6);
    medGrad.addColorStop(0, PALETTE.cobaltLight);
    medGrad.addColorStop(0.55, PALETTE.cobalt);
    medGrad.addColorStop(1, PALETTE.cobaltDark);

    ctx.fillStyle = medGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 7.1, 0, Math.PI * 2);
    ctx.fill();

    // Burnished gold outer bezel
    ctx.strokeStyle = s.shieldFlash > 0.1 ? '#fff6dc' : PALETTE.brassBright;
    ctx.lineWidth = 1.45;
    ctx.stroke();

    // Steel helm/shoulder finial dot
    ctx.fillStyle = s.rank === 0 ? '#eef5ff' : 'rgba(220, 234, 248, 0.85)';
    ctx.beginPath();
    ctx.arc(-0.6, -0.4, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Brief golden shield-hit flash aura
    if (s.shieldFlash > 0.05) {
      ctx.strokeStyle = `rgba(255, 232, 165, ${(s.shieldFlash * 0.85).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 9.6 + (1 - s.shieldFlash) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawRegimentStandard() {
    // Anchor standard smoothly at the formation's tactical core
    let bx = REGIMENT_CENTER.x;
    let by = REGIMENT_CENTER.y;
    if (currentFormation === 'line') {
      bx -= Math.cos(regAngle) * 34;
      by -= Math.sin(regAngle) * 34;
    } else if (currentFormation === 'wedge') {
      bx -= Math.cos(regAngle) * 14;
      by -= Math.sin(regAngle) * 14;
    }

    const wave = reducedMotion ? 0 : Math.sin(elapsed * 2.8) * 3.2;
    const wave2 = reducedMotion ? 0 : Math.cos(elapsed * 3.4) * 2.0;

    ctx.save();
    ctx.translate(bx, by);

    // Base shadow & brass plinth ring
    ctx.fillStyle = 'rgba(3, 8, 15, 0.55)';
    ctx.beginPath();
    ctx.ellipse(2, 3, 6.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = PALETTE.brass;
    ctx.fillStyle = '#142942';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tall brass banner mast
    const poleH = 29;
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -poleH);
    ctx.stroke();

    // Pennant swallowtail flag billowing gently rightward
    ctx.fillStyle = PALETTE.cobalt;
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0.8, -poleH + 2);
    ctx.quadraticCurveTo(11, -poleH + 1 + wave * 0.5, 22, -poleH + 3 + wave);
    ctx.lineTo(17, -poleH + 7.5 + wave2 * 0.7);
    ctx.lineTo(22, -poleH + 12 + wave);
    ctx.quadraticCurveTo(11, -poleH + 11 + wave * 0.4, 0.8, -poleH + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden wheat-bar crest stripe inside banner
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(4, -poleH + 7 + wave * 0.15);
    ctx.lineTo(13, -poleH + 7 + wave * 0.45);
    ctx.stroke();

    // Finial spear tip at mast top
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(0, -poleH - 1, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawCavalryUnit(c) {
    if (c.delay > 0 || c.alpha <= 0.01) return;

    // Subtle crimson-gold gallop motion ribbon
    if (c.trail.length > 2) {
      ctx.save();
      ctx.strokeStyle = `rgba(214, 152, 74, ${(c.alpha * 0.22).toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(c.trail[0].x, c.trail[0].y);
      for (let k = 1; k < c.trail.length; k++) {
        ctx.lineTo(c.trail[k].x, c.trail[k].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    const gallopBob = reducedMotion ? 0 : Math.sin(elapsed * 16 + c.id * 1.4) * 1.4;

    ctx.save();
    ctx.globalAlpha = c.alpha;
    ctx.translate(c.x, c.y + gallopBob * 0.35);
    ctx.rotate(c.angle);

    // 1. Elongated charger ground shadow
    ctx.fillStyle = 'rgba(3, 8, 15, 0.58)';
    ctx.beginPath();
    ctx.ellipse(2, 4.2, 16.5, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Couched steel lance with fluttering crimson-gold pennon
    ctx.strokeStyle = '#8b6d46';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-9, 6.2);
    ctx.lineTo(29, 6.2);
    ctx.stroke();

    // Lance steel tip
    ctx.fillStyle = PALETTE.steelEdge;
    ctx.beginPath();
    ctx.moveTo(35, 6.2);
    ctx.lineTo(27, 4.3);
    ctx.lineTo(27, 8.1);
    ctx.closePath();
    ctx.fill();

    // Small fluttering crimson pennant below lance head
    ctx.fillStyle = PALETTE.crimson;
    ctx.beginPath();
    ctx.moveTo(25, 6.5);
    ctx.lineTo(18, 10.5 + gallopBob * 0.5);
    ctx.lineTo(21, 6.5);
    ctx.closePath();
    ctx.fill();

    // 3. Armored charger body (deep crimson caparison + gold barding trim)
    const bodyGrad = ctx.createLinearGradient(-15, -6, 15, 6);
    bodyGrad.addColorStop(0, PALETTE.crimsonDark);
    bodyGrad.addColorStop(0.55, PALETTE.crimson);
    bodyGrad.addColorStop(1, '#c94338');

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = PALETTE.crimsonGold;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 6.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Horse head & chamfered steel chanfron
    ctx.fillStyle = '#3b241c';
    ctx.beginPath();
    ctx.ellipse(13.5, 0, 4.6, 2.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.crimsonGold;
    ctx.fillRect(14, -1.2, 3.2, 2.4);

    // 4. Cuirassier rider torso & burnished gold pauldrons/helm
    ctx.fillStyle = '#2d1c1e';
    ctx.strokeStyle = PALETTE.crimsonGold;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(-1.5, 0, 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gleaming cuirassier helm crest
    ctx.fillStyle = PALETTE.crimsonGold;
    ctx.beginPath();
    ctx.arc(-0.5, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawEmbeddedArrows() {
    for (let i = 0; i < embeddedArrows.length; i++) {
      const ea = embeddedArrows[i];
      const fade = 1 - clamp((ea.age - ea.maxAge * 0.65) / (ea.maxAge * 0.35), 0, 1);
      ctx.save();
      ctx.globalAlpha = fade * (ea.onShield ? 0.68 : 0.56);
      ctx.translate(ea.x, ea.y);

      // Tiny turf pin shadow
      ctx.fillStyle = 'rgba(3, 8, 15, 0.45)';
      ctx.beginPath();
      ctx.ellipse(2, 1.5, 4.5, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Angled shaft sticking out of turf/shield
      const stickAngle = ea.angle - Math.PI + 0.18;
      ctx.strokeStyle = '#c5a16a';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(stickAngle) * 11, Math.sin(stickAngle) * 11);
      ctx.stroke();

      // Tiny ivory fletching
      ctx.strokeStyle = '#efe6d0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(stickAngle) * 8.5, Math.sin(stickAngle) * 8.5);
      ctx.lineTo(Math.cos(stickAngle) * 11.5, Math.sin(stickAngle) * 11.5);
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawAirborneArrows() {
    // 1. Ridge bow-flash markers
    for (let i = 0; i < ridgeFlashes.length; i++) {
      const f = ridgeFlashes[i];
      const k = 1 - f.age / f.maxAge;
      ctx.save();
      ctx.strokeStyle = `rgba(244, 204, 108, ${(k * 0.65).toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 4 + (1 - k) * 12, Math.PI * 0.6, Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Ground shadows & airborne parabolic shafts
    for (let i = 0; i < arrows.length; i++) {
      const a = arrows[i];
      if (a.delay > 0) continue;

      const sx = a.x;
      const sy = a.y - a.z;
      const dirAngle = Math.atan2(sy - a.prevScreenY, sx - a.prevScreenX);

      // Moving ground shadow directly below arrow (size/alpha deepens as z -> 0)
      const altitudeFactor = clamp(a.z / 160, 0, 1);
      ctx.fillStyle = `rgba(3, 8, 15, ${(0.42 - altitudeFactor * 0.25).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(a.x, a.y, 5.5 - altitudeFactor * 2, 1.8, Math.atan2(a.targetY - a.startY, a.targetX - a.startX), 0, Math.PI * 2);
      ctx.fill();

      // Delicate brass-vellum flight arc trail
      if (a.trail.length > 1) {
        ctx.strokeStyle = 'rgba(216, 178, 99, 0.30)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(a.trail[0].x, a.trail[0].y);
        for (let k = 1; k < a.trail.length; k++) {
          ctx.lineTo(a.trail[k].x, a.trail[k].y);
        }
        ctx.stroke();
      }

      // Crisp arrow shaft + steel bodkin head + ivory fletching
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(dirAngle);

      ctx.strokeStyle = '#d8b982';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(5, 0);
      ctx.stroke();

      ctx.fillStyle = PALETTE.steelEdge;
      ctx.beginPath();
      ctx.moveTo(7.5, 0);
      ctx.lineTo(3.5, -1.6);
      ctx.lineTo(3.5, 1.6);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#f2ead7';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-13, -2.2);
      ctx.moveTo(-10, 0);
      ctx.lineTo(-13, 2.2);
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawParticlesAndRings() {
    // Shockwave & impact rings
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      const alpha = 1 - r.age / r.duration;
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Sparks & turf dust plumes
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const t = p.age / p.maxAge;
      const alpha = 1 - t;
      ctx.save();
      if (p.kind === 'spark') {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.032, p.y - p.vy * 0.032);
        ctx.stroke();
      } else {
        ctx.globalAlpha = alpha * 0.72;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.75 + t * 0.9), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawPointerFeedback() {
    if (clickPulse) {
      const t = clickPulse.age / clickPulse.maxAge;
      const alpha = (1 - t) * 0.65;
      ctx.save();
      ctx.strokeStyle = `rgba(244, 204, 108, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(clickPulse.x, clickPulse.y, 4 + easeOutCubic(t) * 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (pointerWorld) {
      const dx = pointerWorld.x - REGIMENT_CENTER.x;
      const dy = pointerWorld.y - REGIMENT_CENTER.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 34) {
        const ang = Math.atan2(dy, dx);
        ctx.save();
        ctx.strokeStyle = 'rgba(216, 178, 99, 0.16)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(REGIMENT_CENTER.x + Math.cos(ang) * 48, REGIMENT_CENTER.y + Math.sin(ang) * 48);
        ctx.lineTo(pointerWorld.x, pointerWorld.y);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = 'rgba(216, 178, 99, 0.34)';
        ctx.beginPath();
        ctx.arc(pointerWorld.x, pointerWorld.y, 5.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawHudPlates() {
    const inset = Math.max(8, Math.min(15, Math.min(viewW, viewH) * 0.03));
    const innerInset = inset + 4;
    const isCompact = viewW < 520 || viewH < 280;
    const strings = I18N[lang];

    // 1. Bottom-left active formation brass plate
    const plateLabel = strings.formations[currentFormation] || '';
    const fontSize = isCompact ? 9.5 : 11;
    ctx.save();
    ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, "Noto Sans SC", monospace`;
    const textW = ctx.measureText(plateLabel).width;
    const padX = isCompact ? 8 : 11;
    const plateH = isCompact ? 20 : 25;
    const maxPlateW = Math.max(96, viewW - innerInset * 2 - (isCompact ? 92 : 124));
    const plateW = Math.min(maxPlateW, textW + padX * 2 + 12);
    const px = innerInset + 10;
    const py = viewH - innerInset - plateH - 8;

    roundedRectPath(ctx, px, py, plateW, plateH, 3);
    ctx.fillStyle = 'rgba(8, 17, 29, 0.84)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(216, 178, 99, 0.42)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Royal cobalt medallion indicator dot
    ctx.fillStyle = PALETTE.cobaltLight;
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(px + padX + 2, py + plateH * 0.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e7d5ad';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(plateLabel, px + padX + 11, py + plateH * 0.5 + 0.5, plateW - padX * 2 - 12);
    ctx.restore();

    // 2. Transient Tactical Outcome Callout Stamp (top-center, safely clamped)
    if (callout && strings.callouts[callout.key]) {
      const label = strings.callouts[callout.key];
      const enterT = clamp(callout.age / 0.22, 0, 1);
      const exitT = clamp((callout.duration - callout.age) / 0.45, 0, 1);
      const alpha = Math.min(enterT, exitT);
      const liftY = (1 - easeOutCubic(enterT)) * 6;

      const isDefenseWin = callout.key === 'cav_vs_square' || callout.key === 'volley_vs_loose';
      const isDanger = callout.key === 'cav_vs_loose' || callout.key === 'cav_vs_line';

      ctx.save();
      ctx.globalAlpha = alpha;
      const cFont = isCompact ? 10 : 12;
      ctx.font = `600 ${cFont}px ui-monospace, SFMono-Regular, Menlo, "Noto Sans SC", monospace`;
      const tw = ctx.measureText(label).width;
      const cw = Math.min(Math.max(120, viewW - innerInset * 2 - 24), tw + 26);
      const ch = isCompact ? 22 : 28;
      const cx = (viewW - cw) * 0.5;
      const cy = innerInset + (isCompact ? 34 : 16) + liftY;

      roundedRectPath(ctx, cx, cy, cw, ch, 4);
      ctx.fillStyle = 'rgba(9, 19, 32, 0.90)';
      ctx.fill();
      ctx.strokeStyle = isDefenseWin
        ? 'rgba(244, 204, 108, 0.85)'
        : isDanger
          ? 'rgba(210, 92, 76, 0.82)'
          : 'rgba(216, 178, 99, 0.65)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.fillStyle = isDefenseWin ? '#f7d98b' : isDanger ? '#f5b59f' : '#ecd49c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, viewW * 0.5, cy + ch * 0.5 + 0.5, cw - 14);
      ctx.restore();
    }
  }

  function render() {
    if (destroyed) return;
    if (bgDirty || !bgCanvas) {
      rebuildBackgroundCache();
    }

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Blit cached static cartographic war table
    if (bgCanvas) {
      ctx.drawImage(bgCanvas, 0, 0, viewW, viewH);
    } else {
      ctx.fillStyle = PALETTE.bgDeep;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    // 2. World-space dynamic simulation layers
    ctx.save();
    ctx.translate(originX, originY);
    ctx.scale(worldScale, worldScale);

    drawAnimatedRiverRipples();
    drawPointerFeedback();
    drawFormationEngraving();
    drawMarchHairlines();
    drawEmbeddedArrows();

    // Depth-sort 24 soldiers by vertical screen position for clean 2.5D layering
    const sortedSoldiers = soldiers.slice().sort((a, b) => a.y + a.staggerY - (b.y + b.staggerY));
    for (let i = 0; i < sortedSoldiers.length; i++) {
      drawSoldier(sortedSoldiers[i]);
    }

    drawRegimentStandard();

    for (let i = 0; i < cavalry.length; i++) {
      drawCavalryUnit(cavalry[i]);
    }

    drawAirborneArrows();
    drawParticlesAndRings();

    ctx.restore(); // end world transform

    // 3. Crisp screen-space cartographic HUD badges
    drawHudPlates();

    ctx.restore();
  }

  // ---- Animation Loop Lifecycle ----
  function shouldRunLoop() {
    return !destroyed && isVisible && !isPageHidden;
  }

  function frame(ts) {
    rafId = 0;
    if (!shouldRunLoop()) return;

    if (!lastTs) lastTs = ts;
    const dt = clamp((ts - lastTs) / 1000, 0.001, 0.05);
    lastTs = ts;

    step(dt);
    render();

    rafId = requestAnimationFrame(frame);
  }

  function startLoop() {
    if (rafId || !shouldRunLoop() || typeof requestAnimationFrame !== 'function') return;
    lastTs = 0;
    rafId = requestAnimationFrame(frame);
  }

  function stopLoop() {
    if (rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
    }
    rafId = 0;
    lastTs = 0;
  }

  // ---- Pointer Interaction (Subtle Regiment Orientation Wheel) ----
  function getCanvasLocalPoint(ev) {
    const rect = canvasEl.getBoundingClientRect();
    return {
      x: ev.clientX - rect.left,
      y: ev.clientY - rect.top,
    };
  }

  function handlePointerMove(ev) {
    if (destroyed || ev.pointerType === 'touch') return;
    const pt = getCanvasLocalPoint(ev);
    pointerWorld = screenToWorld(pt.x, pt.y);
  }

  function handlePointerLeave() {
    pointerWorld = null;
  }

  function handlePointerDown(ev) {
    if (destroyed) return;
    if (ev.button !== undefined && ev.button !== 0) return;
    const pt = getCanvasLocalPoint(ev);
    const wp = screenToWorld(pt.x, pt.y);
    const dx = wp.x - REGIMENT_CENTER.x;
    const dy = wp.y - REGIMENT_CENTER.y;
    if (Math.hypot(dx, dy) < 24) return;

    targetRegAngle = Math.atan2(dy, dx);
    clickPulse = { x: wp.x, y: wp.y, age: 0, maxAge: 0.55 };
    assignFormationTargets(currentFormation, targetRegAngle, true);
  }

  const prevCursor = canvasEl.style ? canvasEl.style.cursor : '';
  if (canvasEl.style) {
    canvasEl.style.cursor = 'crosshair';
  }

  canvasEl.addEventListener('pointermove', handlePointerMove, { passive: true });
  canvasEl.addEventListener('pointerleave', handlePointerLeave, { passive: true });
  canvasEl.addEventListener('pointerdown', handlePointerDown, { passive: true });

  // ---- Observers & System Listeners ----
  let resizeObserver = null;
  const handleWindowResize = () => {
    syncCanvasSize();
    if (!rafId && !destroyed) render();
  };

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      syncCanvasSize();
      if (!rafId && !destroyed) render();
    });
    resizeObserver.observe(canvasEl);
  } else if (typeof window !== 'undefined') {
    window.addEventListener('resize', handleWindowResize, { passive: true });
  }

  let intersectionObserver = null;
  if (typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          if (entries[i].target === canvasEl) {
            isVisible = entries[i].isIntersecting;
            if (shouldRunLoop()) startLoop();
            else stopLoop();
          }
        }
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(canvasEl);
  }

  const handleVisibilityChange = () => {
    isPageHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
    if (shouldRunLoop()) startLoop();
    else stopLoop();
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  const handleMotionChange = (ev) => {
    reducedMotion = Boolean(ev.matches);
  };
  if (motionQuery) {
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', handleMotionChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(handleMotionChange);
    }
  }

  // Initial sizing, first paint, and loop start
  syncCanvasSize();
  render();
  startLoop();

  // ---- Public Controller ----
  return {
    setFormation(key) {
      if (destroyed || !VALID_FORMATIONS.has(key)) return;
      currentFormation = key;
      assignFormationTargets(key, targetRegAngle, true);
      emitEvent('formation', null, FORMATION_OUTCOME[key]);
      if (!rafId) render();
    },

    triggerAction(act) {
      if (destroyed) return;
      if (act === 'cavalry') {
        const outcomeKey = CAVALRY_OUTCOME[currentFormation] || 'cav_vs_line';
        startCavalryCharge(outcomeKey);
        emitEvent('action', 'cavalry', outcomeKey);
      } else if (act === 'volley') {
        const outcomeKey = VOLLEY_OUTCOME[currentFormation] || 'volley_vs_tight';
        startArrowVolley(outcomeKey);
        emitEvent('action', 'volley', outcomeKey);
      } else if (act === 'reset') {
        cavalry = [];
        arrows = [];
        embeddedArrows = [];
        particles = [];
        rings = [];
        ridgeFlashes = [];
        callout = null;
        braceGlow = 0;
        targetRegAngle = 0;
        regAngle = 0;
        assignFormationTargets(currentFormation, 0, true);
        emitEvent('action', 'reset', 'reset');
      }
      if (!rafId) render();
    },

    setLang(nextLang) {
      if (destroyed) return;
      const normalized = nextLang === 'en' ? 'en' : 'zh';
      if (normalized === lang) return;
      lang = normalized;
      bgDirty = true;
      if (!rafId) render();
    },

    destroy() {
      if (destroyed) return;
      destroyed = true;
      stopLoop();

      canvasEl.removeEventListener('pointermove', handlePointerMove);
      canvasEl.removeEventListener('pointerleave', handlePointerLeave);
      canvasEl.removeEventListener('pointerdown', handlePointerDown);
      if (canvasEl.style) {
        canvasEl.style.cursor = prevCursor;
      }

      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      } else if (typeof window !== 'undefined') {
        window.removeEventListener('resize', handleWindowResize);
      }

      if (intersectionObserver) {
        intersectionObserver.disconnect();
        intersectionObserver = null;
      }

      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }

      if (motionQuery) {
        if (typeof motionQuery.removeEventListener === 'function') {
          motionQuery.removeEventListener('change', handleMotionChange);
        } else if (typeof motionQuery.removeListener === 'function') {
          motionQuery.removeListener(handleMotionChange);
        }
      }

      bgCanvas = null;
    },
  };
}
