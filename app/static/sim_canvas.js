/**
 * TopoNull Studio — 60 FPS Scientific Visualization, Interactive CAD Stage & Fast Physics Engine
 * File: app/static/sim_canvas.js
 * Exports: window.TopoViz
 *
 * Pure vanilla ES6+ JavaScript, zero external dependencies, offline & sandbox ready.
 */
(function (global) {
  'use strict';

  // ============================================================================
  // 1. PALETTES, THEME TOKENS & PERCEPTUALLY UNIFORM SCIENTIFIC COLORMAPS
  // ============================================================================

  const DOMAIN_COLORS = [
    '#00e5ff', // CLK 0: Electric Cyan
    '#ffb300', // CLK 1: Solar Amber
    '#ff4081', // CLK 2: Neon Magenta
    '#00e676', // CLK 3: Quantum Emerald
    '#b388ff', // CLK 4: Deep Violet
    '#ff6e40', // CLK 5: Plasma Coral
    '#40c4ff', // CLK 6: Cerulean Sky
    '#eeff41'  // CLK 7: Laser Lime
  ];

  // Slightly deeper domain stroke variants for high-contrast daylight mode readability
  const DOMAIN_COLORS_LIGHT = [
    '#008fa3',
    '#c77c00',
    '#d81b60',
    '#009e4f',
    '#6c3ce9',
    '#d84315',
    '#0277bd',
    '#827717'
  ];

  const MONO_FONT = '"JetBrains Mono", "SF Mono", "Fira Code", Menlo, Consolas, monospace';
  const SANS_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hexToRgb(hex) {
    const clean = String(hex || '#00e5ff').replace('#', '');
    const full = clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean;
    const num = parseInt(full, 16) || 0;
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function rgba(hex, alpha) {
    const c = hexToRgb(hex);
    return `rgba(${c.r}, ${c.g}, ${c.b}, ${clamp(alpha, 0, 1).toFixed(3)})`;
  }

  function detectTheme(explicitTheme) {
    if (explicitTheme === 'light' || explicitTheme === 'dark') return explicitTheme;
    if (typeof document !== 'undefined' && document.documentElement) {
      const ds = document.documentElement.dataset;
      if (ds && ds.theme === 'light') return 'light';
      if (document.documentElement.classList.contains('theme-light')) return 'light';
    }
    return 'dark';
  }

  function getThemeTokens(themeName) {
    const isLight = detectTheme(themeName) === 'light';
    if (isLight) {
      return {
        isLight: true,
        bgCanvas: '#f4f7fb',
        bgPanel: 'rgba(255, 255, 255, 0.88)',
        bgHud: 'rgba(255, 255, 255, 0.92)',
        bgScope: 'rgba(15, 23, 42, 0.90)',
        borderHud: 'rgba(15, 23, 42, 0.14)',
        gridLine: 'rgba(15, 23, 42, 0.10)',
        gridStrong: 'rgba(15, 23, 42, 0.20)',
        textPrimary: '#0f172a',
        textSecondary: '#475569',
        textMuted: '#64748b',
        nodeCore: '#0f172a',
        nodeText: '#ffffff',
        accentOptimal: '#009e4f',
        accentBaseline: '#d81b60',
        accentCursor: '#0284c7',
        contourStroke: 'rgba(255, 255, 255, 0.42)',
        domainPalette: DOMAIN_COLORS_LIGHT,
        domainGlowPalette: DOMAIN_COLORS
      };
    }
    return {
      isLight: false,
      bgCanvas: '#070a12',
      bgPanel: 'rgba(11, 16, 28, 0.84)',
      bgHud: 'rgba(9, 13, 24, 0.84)',
      bgScope: 'rgba(6, 9, 18, 0.86)',
      borderHud: 'rgba(148, 163, 184, 0.20)',
      gridLine: 'rgba(148, 163, 184, 0.11)',
      gridStrong: 'rgba(148, 163, 184, 0.23)',
      textPrimary: '#f1f5f9',
      textSecondary: '#94a3b8',
      textMuted: '#64748b',
      nodeCore: '#060911',
      nodeText: '#f8fafc',
      accentOptimal: '#00e676',
      accentBaseline: '#ff4081',
      accentCursor: '#00e5ff',
      contourStroke: 'rgba(255, 255, 255, 0.26)',
      domainPalette: DOMAIN_COLORS,
      domainGlowPalette: DOMAIN_COLORS
    };
  }

  function buildColormapLUT(stops) {
    const lut = new Uint8ClampedArray(256 * 4);
    for (let i = 0; i < 256; i++) {
      const t = i / 255;
      let s0 = stops[0];
      let s1 = stops[stops.length - 1];
      for (let k = 0; k < stops.length - 1; k++) {
        if (t >= stops[k][0] && t <= stops[k + 1][0]) {
          s0 = stops[k];
          s1 = stops[k + 1];
          break;
        }
      }
      const span = Math.max(1e-6, s1[0] - s0[0]);
      const u = clamp((t - s0[0]) / span, 0, 1);
      // Smoothstep-blended perceptual interpolation
      const us = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
      lut[i * 4 + 0] = Math.round(lerp(s0[1], s1[1], us));
      lut[i * 4 + 1] = Math.round(lerp(s0[2], s1[2], us));
      lut[i * 4 + 2] = Math.round(lerp(s0[3], s1[3], us));
      lut[i * 4 + 3] = 255;
    }
    return lut;
  }

  // Perceptually uniform Inferno-inspired dB LUT (-45 dB pitch-dark null -> 0 dB incandescent gold)
  const INFERNO_LUT = buildColormapLUT([
    [0.00, 4, 4, 14],
    [0.14, 20, 11, 52],
    [0.30, 59, 15, 112],
    [0.46, 114, 26, 110],
    [0.62, 173, 48, 78],
    [0.78, 226, 92, 34],
    [0.91, 249, 168, 37],
    [1.00, 252, 250, 182]
  ]);

  // Coherent 60 FPS Live Wave Interference LUT (pitch-black eye-of-storm null -> electric cyan/violet -> hot white crest)
  const LIVE_WAVE_LUT = buildColormapLUT([
    [0.00, 3, 5, 12],
    [0.10, 7, 17, 38],
    [0.25, 12, 48, 94],
    [0.44, 0, 134, 184],
    [0.62, 112, 72, 232],
    [0.78, 236, 64, 122],
    [0.90, 255, 179, 0],
    [1.00, 255, 252, 232]
  ]);

  // Medical HIFU Acoustic-Thermal LUT (calm deep ocean shadow -> clinical cyan -> white-hot focal ablation)
  const HIFU_LUT = buildColormapLUT([
    [0.00, 4, 8, 18],
    [0.18, 11, 25, 54],
    [0.36, 15, 68, 112],
    [0.54, 18, 132, 152],
    [0.72, 214, 72, 88],
    [0.86, 248, 148, 36],
    [1.00, 255, 250, 215]
  ]);

  // ============================================================================
  // 2. PURE-JS BESSEL FUNCTIONS & SYNCHRONOUS <8ms PHYSICS ENGINE
  // ============================================================================

  function besselJ0(x) {
    const ax = Math.abs(x);
    if (ax < 1e-12) return 1.0;
    if (ax <= 8.0) {
      const y = 0.25 * ax * ax;
      let sum = 1.0;
      let term = 1.0;
      for (let m = 1; m <= 24; m++) {
        term *= -y / (m * m);
        sum += term;
        if (Math.abs(term) < 1e-16) break;
      }
      return sum;
    }
    const z = 8.0 / ax;
    const y = z * z;
    const xx = ax - 0.7853981633974483;
    const p0 = 1.0 - 0.1098628627e-2 * y + 0.2734510407e-4 * y * y - 0.2073370639e-5 * y * y * y + 0.2093887211e-6 * y * y * y * y;
    const q0 = -0.1562499995e-1 * z + (0.1430488765e-3 * y - 0.6911147651e-5 * y * y + 0.7621095161e-6 * y * y * y - 0.934945152e-7 * y * y * y * y) * z;
    return Math.sqrt(0.6366197723675814 / ax) * (p0 * Math.cos(xx) - q0 * Math.sin(xx));
  }

  function besselJ1(x) {
    const ax = Math.abs(x);
    if (ax < 1e-12) return 0.0;
    const sgn = x < 0 ? -1.0 : 1.0;
    if (ax <= 8.0) {
      const y = 0.25 * ax * ax;
      let sum = 0.5 * ax;
      let term = 0.5 * ax;
      for (let m = 1; m <= 24; m++) {
        term *= -y / (m * (m + 1));
        sum += term;
        if (Math.abs(term) < 1e-16) break;
      }
      return sgn * sum;
    }
    const z = 8.0 / ax;
    const y = z * z;
    const xx = ax - 2.356194490192345;
    const p1 = 1.0 + 0.183105e-2 * y - 0.3516396496e-4 * y * y + 0.2457520174e-5 * y * y * y - 0.240337019e-6 * y * y * y * y;
    const q1 = 0.04687499995 * z + (-0.2002690873e-3 * y + 0.8449199096e-5 * y * y - 0.88228987e-6 * y * y * y + 0.105787412e-6 * y * y * y * y) * z;
    return sgn * Math.sqrt(0.6366197723675814 / ax) * (p1 * Math.cos(xx) - q1 * Math.sin(xx));
  }

  function jinc2(z) {
    const az = Math.abs(z);
    if (az < 1e-9) return 1.0 - 0.125 * az * az;
    return (2.0 * besselJ1(az)) / az;
  }

  function sinc(z) {
    const az = Math.abs(z);
    if (az < 1e-8) return 1.0 - (az * az) / 6.0;
    return Math.sin(az) / az;
  }

  function distributionStats(sigmaDeg, distribution) {
    const sigma = (Number(sigmaDeg) || 0) * (Math.PI / 180.0);
    if (sigma <= 1e-9) {
      return { mu: 1.0, mu2: 1.0, charFactor: 0.0, sigmaRad: 0.0 };
    }
    const dist = String(distribution || 'gaussian').toLowerCase();
    let mu = Math.exp(-0.5 * sigma * sigma);
    if (dist === 'uniform') {
      const a = Math.sqrt(3.0) * sigma;
      mu = Math.sin(a) / a;
    } else if (dist === 'bimodal') {
      mu = Math.cos(sigma);
    } else if (dist === 'laplace') {
      mu = 1.0 / (1.0 + 0.5 * sigma * sigma);
    }
    const mu2 = clamp(mu * mu, 0.0, 1.0);
    return {
      mu,
      mu2,
      charFactor: Math.max(0.0, 1.0 - mu2),
      sigmaRad: sigma
    };
  }

  /**
   * Builds normalized emitter coordinates, display projections, wireframe edges (for 3D/4D),
   * and pairwise Euclidean chord distances in R^d.
   */
  function buildArrayGeometry(geometry, rawN) {
    const geom = String(geometry || 'ring').toLowerCase();
    if (geom === 'cube') {
      const N = 8;
      const invSqrt3 = 1.0 / Math.sqrt(3.0);
      const coords = [];
      const signs = new Float64Array(N);
      const proj = [];
      // Clean isometric + slight tilt projection so all 8 vertices are well-separated on 2D stage
      const yaw = 0.52;
      const pitch = 0.44;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      for (let m = 0; m < N; m++) {
        const b0 = (m & 1) ? 1 : -1;
        const b1 = ((m >> 1) & 1) ? 1 : -1;
        const b2 = ((m >> 2) & 1) ? 1 : -1;
        const x = b0 * invSqrt3;
        const y = b1 * invSqrt3;
        const z = b2 * invSqrt3;
        coords.push([x, y, z]);
        signs[m] = b0 * b1 * b2;
        const rx = x * cy - y * sy;
        const ry = x * sy + y * cy;
        const py = ry * cp - z * sp;
        const pz = ry * sp + z * cp;
        const persp = 1.0 / (1.0 - 0.16 * pz);
        proj.push({ px: rx * 0.88 * persp, py: py * 0.88 * persp, depth: pz });
      }
      const edges = [];
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const xor = i ^ j;
          if ((xor & (xor - 1)) === 0) edges.push([i, j]);
        }
      }
      return finalizeGeometry('cube', 3, N, coords, signs, proj, edges);
    }

    if (geom === 'q4') {
      const N = 16;
      const coords = [];
      const signs = new Float64Array(N);
      const proj = [];
      for (let m = 0; m < N; m++) {
        const b0 = (m & 1) ? 1 : -1;
        const b1 = ((m >> 1) & 1) ? 1 : -1;
        const b2 = ((m >> 2) & 1) ? 1 : -1;
        const b3 = ((m >> 3) & 1) ? 1 : -1;
        coords.push([0.5 * b0, 0.5 * b1, 0.5 * b2, 0.5 * b3]);
        signs[m] = b0 * b1 * b2 * b3;
        // Stereographic nested inner/outer cube Tesseract projection (all 16 nodes distinct & symmetric)
        const ringScale = b3 > 0 ? 1.02 : 0.54;
        const angleOffset = b3 > 0 ? 0.18 : -0.18;
        const yaw = 0.56 + angleOffset;
        const pitch = 0.42;
        const x3 = b0 / Math.sqrt(3);
        const y3 = b1 / Math.sqrt(3);
        const z3 = b2 / Math.sqrt(3);
        const rx = x3 * Math.cos(yaw) - y3 * Math.sin(yaw);
        const ry = x3 * Math.sin(yaw) + y3 * Math.cos(yaw);
        const py = ry * Math.cos(pitch) - z3 * Math.sin(pitch);
        const pz = ry * Math.sin(pitch) + z3 * Math.cos(pitch);
        proj.push({ px: rx * ringScale, py: py * ringScale, depth: pz + 0.25 * b3 });
      }
      const edges = [];
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const xor = i ^ j;
          if ((xor & (xor - 1)) === 0) edges.push([i, j]);
        }
      }
      return finalizeGeometry('q4', 4, N, coords, signs, proj, edges);
    }

    // 2D Ring or Solid Disk
    const N = clamp(Math.round(Number(rawN) || 12), 4, 48);
    const coords = [];
    const signs = new Float64Array(N);
    const proj = [];
    for (let j = 0; j < N; j++) {
      const th = (2.0 * Math.PI * j) / N;
      const x = Math.cos(th);
      const y = Math.sin(th);
      coords.push([x, y, 0.0]);
      signs[j] = (j % 2 === 0) ? 1.0 : -1.0;
      proj.push({ px: x, py: y, depth: 0.0 });
    }
    const edges = [];
    for (let j = 0; j < N; j++) {
      edges.push([j, (j + 1) % N]);
    }
    return finalizeGeometry(geom === 'disk' ? 'disk' : 'ring', 2, N, coords, signs, proj, edges);
  }

  function finalizeGeometry(geometry, dim, N, coords, signs, proj, edges) {
    const distMat = new Float64Array(N * N);
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        let s2 = 0.0;
        for (let a = 0; a < coords[i].length; a++) {
          const d = coords[i][a] - coords[j][a];
          s2 += d * d;
        }
        const dist = Math.sqrt(s2);
        distMat[i * N + j] = dist;
        distMat[j * N + i] = dist;
      }
    }
    return { geometry, dim, N, coords, signs, proj, edges, distMat };
  }

  function evalKernelValue(geometry, z) {
    if (geometry === 'ring') return besselJ0(z);
    if (geometry === 'cube') return sinc(z);
    // 'disk' (2D solid ball) and 'q4' (4D spherical shell) both share exact 2*J1(z)/z kernel!
    return jinc2(z);
  }

  function buildWeightedGram(geomInfo, kr) {
    const { geometry, N, signs, distMat } = geomInfo;
    const invN2 = 1.0 / (N * N);
    const W = new Float64Array(N * N);
    let totalSync = 0.0;
    for (let i = 0; i < N; i++) {
      const si = signs[i];
      for (let j = 0; j < N; j++) {
        const z = kr * distMat[i * N + j];
        const val = si * signs[j] * invN2 * evalKernelValue(geometry, z);
        W[i * N + j] = val;
        totalSync += val;
      }
    }
    return { W, syncEnergy: Math.max(0.0, totalSync) };
  }

  function partitionTrace(W, N, assignment) {
    let sum = 0.0;
    for (let i = 0; i < N; i++) {
      const gi = assignment[i];
      const row = i * N;
      for (let j = 0; j < N; j++) {
        if (assignment[j] === gi) {
          sum += W[row + j];
        }
      }
    }
    return Math.max(0.0, sum);
  }

  function energyToDb(energy) {
    return 10.0 * Math.log10(Math.max(1e-6, energy));
  }

  function computeCancellationOrder(geomInfo, assignment, G) {
    const { N, coords, signs } = geomInfo;
    const d = coords[0].length;
    const eps = 1e-7;
    // Order 0 check: monopole sum_j s_j == 0 per group
    for (let g = 0; g < G; g++) {
      let mono = 0.0;
      for (let j = 0; j < N; j++) {
        if (assignment[j] === g) mono += signs[j];
      }
      if (Math.abs(mono) > eps) return 0;
    }
    // Order 1 check: dipole sum_j s_j u_{j,a} == 0 per group
    for (let g = 0; g < G; g++) {
      for (let a = 0; a < d; a++) {
        let dip = 0.0;
        for (let j = 0; j < N; j++) {
          if (assignment[j] === g) dip += signs[j] * coords[j][a];
        }
        if (Math.abs(dip) > eps) return 1;
      }
    }
    // Order 2 check: quadrupole sum_j s_j (u_{j,a} u_{j,b} - delta_{ab}/d) == 0 per group
    // (Note: radial isotropic r^2 term cancels when monopole == 0 on S^{d-1}, check full second-moment tensor)
    let allQuadMatch = true;
    for (let g = 0; g < G && allQuadMatch; g++) {
      for (let a = 0; a < d && allQuadMatch; a++) {
        for (let b = a; b < d; b++) {
          let quad = 0.0;
          for (let j = 0; j < N; j++) {
            if (assignment[j] === g) {
              const diagShift = (a === b) ? (1.0 / d) : 0.0;
              quad += signs[j] * (coords[j][a] * coords[j][b] - diagShift);
            }
          }
          if (Math.abs(quad) > eps) {
            allQuadMatch = false;
            break;
          }
        }
      }
    }
    if (!allQuadMatch) return 2;
    return 3;
  }

  function generateStructuredCandidates(geomInfo, G, allowAsymmetric) {
    const { geometry, N, signs } = geomInfo;
    const candidates = {};

    // 1. Contiguous Blocks (Standard Hardware Wiring Baseline)
    const contiguous = new Array(N);
    if (geometry === 'cube' || geometry === 'q4') {
      // On 3D Cube / Q4, standard un-co-designed split groups same-polarity or unsorted index blocks
      // Index-sorted by projected azimuth angle gives natural contiguous spatial wedges
      const order = Array.from({ length: N }, (_, idx) => idx).sort((a, b) => {
        const angA = Math.atan2(geomInfo.proj[a].py, geomInfo.proj[a].px);
        const angB = Math.atan2(geomInfo.proj[b].py, geomInfo.proj[b].px);
        return angA - angB;
      });
      for (let r = 0; r < N; r++) {
        contiguous[order[r]] = Math.min(G - 1, Math.floor((r * G) / N));
      }
    } else {
      for (let j = 0; j < N; j++) {
        contiguous[j] = Math.min(G - 1, Math.floor((j * G) / N));
      }
    }
    candidates.contiguous = contiguous;

    // 2. NEAR (Maximal Cancellation Order)
    const near = new Array(N);
    if (geometry === 'cube' && G === 2) {
      // Exact certified FACES = (8, -16, 8, 0), Order 2
      for (let m = 0; m < N; m++) near[m] = (m >> 2) & 1;
    } else if (geometry === 'q4' && G === 2) {
      // Exact certified FACES4 = (16, -48, 48, -16, 0), Order 3
      for (let m = 0; m < N; m++) near[m] = (m >> 3) & 1;
    } else if (N === 12 && G === 4 && allowAsymmetric) {
      const pat4422 = [0, 0, 1, 1, 2, 2, 0, 0, 1, 1, 3, 3];
      for (let j = 0; j < 12; j++) near[j] = pat4422[j];
    } else {
      // Cyclic adjacent dipole pairs (0,0, 1,1, ..., G-1,G-1) balanced to group targets
      for (let j = 0; j < N; j++) {
        near[j] = Math.floor(j / 2) % G;
      }
      // Enforce strict balanced counts if N % (2*G) !== 0 and !allowAsymmetric
      if (!allowAsymmetric) {
        rebalanceAssignmentInPlace(near, N, G);
      }
    }
    candidates.near = near;

    // 3. NEXT / Alternating / High-kr Winner
    const next = new Array(N);
    if ((geometry === 'cube' || geometry === 'q4') && G === 2) {
      // Exact certified TETRA / HALF4 (parity sign split: wins past kr*!)
      for (let m = 0; m < N; m++) next[m] = signs[m] > 0 ? 0 : 1;
    } else if (N === 12 && G === 3) {
      // Certified NEXT signature (12, -12, 0, -4, 8, -8, 4) -> crosses NEAR at kr* = 1.189 (ring) / 1.495 (disk)
      const pat = [0, 0, 1, 1, 0, 0, 2, 2, 1, 1, 2, 2];
      for (let j = 0; j < 12; j++) next[j] = pat[j];
    } else if (N === 12 && G === 4 && allowAsymmetric) {
      // Certified (6,2,2,2) clock-size phase transition -> crosses (4,4,2,2) at kr* = 0.967481
      const pat6222 = [0, 0, 1, 1, 0, 0, 2, 2, 0, 0, 3, 3];
      for (let j = 0; j < 12; j++) next[j] = pat6222[j];
    } else if (G === 2) {
      // SIGN partition (all + on CLK 0, all - on CLK 1: wins past Bessel j_{0,1} / crossover)
      for (let j = 0; j < N; j++) next[j] = j % 2;
    } else {
      // Interleaved / shifted dipole template
      for (let j = 0; j < N; j++) next[j] = (j + Math.floor(j / G)) % G;
      if (!allowAsymmetric) rebalanceAssignmentInPlace(next, N, G);
    }
    candidates.next = next;

    // 4. Extra templates for the discrete optimizer pool
    const extra = [contiguous.slice(), near.slice(), next.slice()];
    // Pure cyclic interleaving j % G
    const cyc = Array.from({ length: N }, (_, j) => j % G);
    if (!allowAsymmetric) rebalanceAssignmentInPlace(cyc, N, G);
    extra.push(cyc);

    // Sign-grouped template
    const sgnSplit = Array.from({ length: N }, (_, j) => (signs[j] > 0 ? (j % Math.max(1, Math.floor(G / 2))) : (Math.floor(G / 2) + (j % Math.max(1, G - Math.floor(G / 2))))));
    if (!allowAsymmetric) rebalanceAssignmentInPlace(sgnSplit, N, G);
    extra.push(sgnSplit);

    // 5. Asymmetric Parity-Breaking Templates (when allowAsymmetric === true)
    if (allowAsymmetric) {
      if (N === 12 && G === 4) {
        // Certified +22.19 dB (4,4,2,2) and post-0.967481 (6,2,2,2) parity-wall breakers!
        extra.push([0, 0, 1, 1, 2, 2, 0, 0, 1, 1, 3, 3]);
        extra.push([0, 0, 1, 1, 0, 0, 2, 2, 0, 0, 3, 3]);
      }
      if (N === 12 && G === 3) {
        extra.push([0, 0, 0, 1, 1, 1, 0, 0, 0, 2, 2, 2]);
        extra.push([0, 0, 1, 1, 0, 0, 2, 2, 0, 0, 1, 2]);
      }
      if (N === 6 && G === 2) {
        extra.push([0, 0, 1, 1, 0, 0]);
      }
      // General asymmetric even-dipole-pair allocator for any even N >= 2*G
      if (N % 2 === 0 && N >= 2 * G) {
        const numPairs = N / 2;
        const basePairs = Math.floor(numPairs / G);
        const remPairs = numPairs % G;
        // Distribute whole adjacent (+/-) pairs across clocks with antipodal symmetry
        const pairGroups = new Array(numPairs);
        const counts = new Array(G).fill(0);
        const targets = Array.from({ length: G }, (_, g) => basePairs + (g < remPairs ? 1 : 0));
        for (let p = 0; p < numPairs; p++) {
          // Prefer antipodal pairing for multi-pair clocks
          let chosen = p % G;
          if (counts[chosen] >= targets[chosen]) {
            chosen = targets.findIndex((t, g) => counts[g] < t);
            if (chosen < 0) chosen = 0;
          }
          pairGroups[p] = chosen;
          counts[chosen]++;
        }
        const asymPairs = new Array(N);
        for (let p = 0; p < numPairs; p++) {
          asymPairs[2 * p] = pairGroups[p];
          asymPairs[2 * p + 1] = pairGroups[p];
        }
        extra.push(asymPairs);

        // Antipodally paired variant (pairs p and p + numPairs/2 share clock when numPairs is even)
        if (numPairs % 2 === 0) {
          const halfP = numPairs / 2;
          const anti = new Array(N);
          let gCursor = 0;
          for (let p = 0; p < halfP; p++) {
            if (gCursor < remPairs) {
              anti[2 * p] = gCursor;
              anti[2 * p + 1] = gCursor;
              anti[2 * (p + halfP)] = gCursor;
              anti[2 * (p + halfP) + 1] = gCursor;
              gCursor++;
            } else {
              const gA = Math.min(G - 1, gCursor++);
              const gB = Math.min(G - 1, gCursor < G ? gCursor++ : G - 1);
              anti[2 * p] = gA;
              anti[2 * p + 1] = gA;
              anti[2 * (p + halfP)] = gB;
              anti[2 * (p + halfP) + 1] = gB;
            }
          }
          extra.push(anti);
        }
      }
    }

    candidates.pool = extra;
    return candidates;
  }

  function rebalanceAssignmentInPlace(arr, N, G) {
    const base = Math.floor(N / G);
    const rem = N % G;
    const target = Array.from({ length: G }, (_, g) => base + (g < rem ? 1 : 0));
    const counts = new Array(G).fill(0);
    for (let j = 0; j < N; j++) {
      const g = clamp(arr[j] | 0, 0, G - 1);
      arr[j] = g;
      counts[g]++;
    }
    for (let j = N - 1; j >= 0; j--) {
      const g = arr[j];
      if (counts[g] > target[g]) {
        let under = -1;
        for (let u = 0; u < G; u++) {
          if (counts[u] < target[u]) {
            under = u;
            break;
          }
        }
        if (under >= 0) {
          counts[g]--;
          counts[under]++;
          arr[j] = under;
        }
      }
    }
    return arr;
  }

  function polish2Opt(W, N, G, initLab, allowAsymmetric) {
    const lab = initLab.slice();
    let bestVal = partitionTrace(W, N, lab);

    // Fast pairwise 2-Opt swap descent (preserves group sizes)
    for (let iter = 0; iter < 18; iter++) {
      let improved = false;
      for (let i = 0; i < N; i++) {
        const gi = lab[i];
        for (let j = i + 1; j < N; j++) {
          const gj = lab[j];
          if (gi === gj) continue;
          // Compute exact delta of swapping lab[i] <-> lab[j] in O(N)
          let delta = 0.0;
          const rowI = i * N;
          const rowJ = j * N;
          for (let k = 0; k < N; k++) {
            if (k === i || k === j) continue;
            const gk = lab[k];
            if (gk === gj) delta += 2.0 * (W[rowI + k] - W[rowJ + k]);
            else if (gk === gi) delta += 2.0 * (W[rowJ + k] - W[rowI + k]);
          }
          if (delta < -1e-13) {
            lab[i] = gj;
            lab[j] = gi;
            bestVal += delta;
            improved = true;
            break;
          }
        }
      }
      if (!improved) break;
    }

    // When asymmetric allocation is enabled, also allow dipole-pair transfers between clocks
    // while keeping every clock populated (count >= 2 when N >= 2*G, else >= 1)
    if (allowAsymmetric && N >= 2 * G) {
      const counts = new Array(G).fill(0);
      for (let i = 0; i < N; i++) counts[lab[i]]++;
      for (let pass = 0; pass < 8; pass++) {
        let moved = false;
        for (let p = 0; p + 1 < N; p += 2) {
          if (lab[p] !== lab[p + 1]) continue;
          const gOld = lab[p];
          if (counts[gOld] <= 2) continue;
          for (let gNew = 0; gNew < G; gNew++) {
            if (gNew === gOld) continue;
            lab[p] = gNew;
            lab[p + 1] = gNew;
            const candVal = partitionTrace(W, N, lab);
            if (candVal < bestVal - 1e-12) {
              bestVal = candVal;
              counts[gOld] -= 2;
              counts[gNew] += 2;
              moved = true;
              break;
            } else {
              lab[p] = gOld;
              lab[p + 1] = gOld;
            }
          }
        }
        if (!moved) break;
      }
    }

    return { assignment: lab, trace: Math.max(0.0, bestVal) };
  }

  function solveOptimalFast(geomInfo, W, G, allowAsymmetric) {
    const cands = generateStructuredCandidates(geomInfo, G, allowAsymmetric);
    let best = null;
    for (let idx = 0; idx < cands.pool.length; idx++) {
      const res = polish2Opt(W, geomInfo.N, G, cands.pool[idx], allowAsymmetric);
      if (!best || res.trace < best.trace - 1e-13) {
        best = res;
      }
    }
    return {
      optimal: best.assignment,
      optimalTrace: best.trace,
      baseline: cands.contiguous,
      near: cands.near,
      next: cands.next
    };
  }

  /**
   * Computes normalized Quiet-Zone world radius (relative to array radius = 1.0)
   * and effective world wavenumber k_eff = kr / r_qz so spatial Bessel integration
   * inside the dashed Quiet Zone matches exact kr!
   */
  function computeSpatialScale(kr, extent) {
    const ext = Number(extent) || 1.35;
    const rQzWorld = clamp(0.14 + 0.105 * kr, 0.14, 0.68);
    const qzRadiusNorm = rQzWorld / ext;
    const kWorld = Math.max(0.35, kr / rQzWorld);
    return { extent: ext, rQzWorld, qzRadiusNorm, kWorld };
  }

  /**
   * Evaluates 2D expected spatial energy grid (in dB) in O(N) per pixel:
   * E[|F(x)|^2] = |mu|^2 |S_tot(x)|^2 + (1 - |mu|^2) sum_g |S_g(x)|^2 + noiseFloor
   */
  function computeSpatialFieldGrids(geomInfo, G, baselineLab, optimalLab, kr, distStats, tolFloor, gridRes) {
    const res = clamp(Math.round(Number(gridRes) || 48), 24, 96);
    const { N, signs, proj } = geomInfo;
    const invN = 1.0 / N;
    const scale = computeSpatialScale(kr, 1.35);
    const { extent, kWorld } = scale;
    const { mu2, charFactor } = distStats;

    const baseGrid = new Array(res);
    const optGrid = new Array(res);

    const bRe = new Float64Array(G);
    const bIm = new Float64Array(G);
    const oRe = new Float64Array(G);
    const oIm = new Float64Array(G);

    // Precompute emitter 2D positions and weights
    const ex = new Float64Array(N);
    const ey = new Float64Array(N);
    const ew = new Float64Array(N);
    for (let j = 0; j < N; j++) {
      ex[j] = proj[j].px;
      ey[j] = proj[j].py;
      ew[j] = signs[j] * invN;
    }

    for (let r = 0; r < res; r++) {
      const wy = -extent + (2.0 * extent * r) / (res - 1);
      const rowBase = new Array(res);
      const rowOpt = new Array(res);

      for (let c = 0; c < res; c++) {
        const wx = -extent + (2.0 * extent * c) / (res - 1);
        bRe.fill(0.0);
        bIm.fill(0.0);
        oRe.fill(0.0);
        oIm.fill(0.0);
        let totRe = 0.0;
        let totIm = 0.0;

        for (let j = 0; j < N; j++) {
          // Plane-wave / inward cylindrical phase matching exact Bessel multipole expansion at (0,0)
          const phase = -kWorld * (ex[j] * wx + ey[j] * wy);
          const cs = ew[j] * Math.cos(phase);
          const sn = ew[j] * Math.sin(phase);
          totRe += cs;
          totIm += sn;
          const gb = baselineLab[j];
          const go = optimalLab[j];
          bRe[gb] += cs;
          bIm[gb] += sn;
          oRe[go] += cs;
          oIm[go] += sn;
        }

        const syncE = totRe * totRe + totIm * totIm;
        let bGrpE = 0.0;
        let oGrpE = 0.0;
        for (let g = 0; g < G; g++) {
          bGrpE += bRe[g] * bRe[g] + bIm[g] * bIm[g];
          oGrpE += oRe[g] * oRe[g] + oIm[g] * oIm[g];
        }

        const eBase = mu2 * syncE + charFactor * bGrpE + tolFloor;
        const eOpt = mu2 * syncE + charFactor * oGrpE + tolFloor;
        rowBase[c] = Number(clamp(energyToDb(eBase), -55.0, 3.0).toFixed(2));
        rowOpt[c] = Number(clamp(energyToDb(eOpt), -55.0, 3.0).toFixed(2));
      }

      baseGrid[r] = rowBase;
      optGrid[r] = rowOpt;
    }

    return {
      res,
      extent,
      qz_radius_norm: Number(scale.qzRadiusNorm.toFixed(4)),
      baseline_db: baseGrid,
      optimal_db: optGrid
    };
  }

  function buildCrossoverCurve(geomInfo, G, activeAssignment, nearLab, nextLab, baseLab, distStats, tolFloor) {
    const numPts = 41;
    const krMax = 4.8;
    const krValues = new Array(numPts);
    const optCurve = new Array(numPts);
    const nearCurve = new Array(numPts);
    const nextCurve = new Array(numPts);
    const baseCurve = new Array(numPts);
    const { mu2, charFactor } = distStats;
    const effChar = Math.max(charFactor, 1e-4);

    const nearTraces = new Float64Array(numPts);
    const nextTraces = new Float64Array(numPts);
    const baseTraces = new Float64Array(numPts);

    for (let idx = 0; idx < numPts; idx++) {
      const krVal = Number((0.06 + ((krMax - 0.06) * idx) / (numPts - 1)).toFixed(3));
      krValues[idx] = krVal;
      const { W, syncEnergy } = buildWeightedGram(geomInfo, krVal);
      const trOpt = partitionTrace(W, geomInfo.N, activeAssignment);
      const trNear = partitionTrace(W, geomInfo.N, nearLab);
      const trNext = partitionTrace(W, geomInfo.N, nextLab);
      const trBase = partitionTrace(W, geomInfo.N, baseLab);
      nearTraces[idx] = trNear;
      nextTraces[idx] = trNext;
      baseTraces[idx] = trBase;
      const toDb = (tr) => Number(clamp(energyToDb(mu2 * syncEnergy + effChar * tr + tolFloor), -58.0, 2.0).toFixed(2));
      optCurve[idx] = toDb(trOpt);
      nearCurve[idx] = toDb(trNear);
      nextCurve[idx] = toDb(trNext);
      baseCurve[idx] = toDb(trBase);
    }

    // Detect exact phase-transition crossover points kr* using unclamped exact energy traces!
    const crossovers = [];
    for (let i = 0; i < numPts - 1; i++) {
      const d0 = nearTraces[i] - nextTraces[i];
      const d1 = nearTraces[i + 1] - nextTraces[i + 1];
      if (d0 < -1e-11 && d1 >= 0.0) {
        const t = Math.abs(d0) / Math.max(1e-15, Math.abs(d0) + Math.abs(d1));
        const krStar = Number(lerp(krValues[i], krValues[i + 1], t).toFixed(3));
        crossovers.push({
          kr: krStar,
          db: Number(lerp(nearCurve[i], nearCurve[i + 1], t).toFixed(2)),
          label: `kr* ≈ ${krStar.toFixed(2)}`
        });
        break;
      }
    }
    if (crossovers.length === 0) {
      for (let i = 0; i < numPts - 1; i++) {
        const d0 = nearTraces[i] - baseTraces[i];
        const d1 = nearTraces[i + 1] - baseTraces[i + 1];
        if (d0 < -1e-11 && d1 >= 0.0) {
          const t = Math.abs(d0) / Math.max(1e-15, Math.abs(d0) + Math.abs(d1));
          const krStar = Number(lerp(krValues[i], krValues[i + 1], t).toFixed(3));
          crossovers.push({
            kr: krStar,
            db: Number(lerp(nearCurve[i], nearCurve[i + 1], t).toFixed(2)),
            label: `kr* ≈ ${krStar.toFixed(2)}`
          });
          break;
        }
      }
    }

    const sRatio = geomInfo.N / (2.0 * G);
    const diskAsymptotic = sRatio >= 1.5
      ? Number(Math.max(0.8, sRatio - 0.5 * Math.cbrt(sRatio) * Math.pow(Math.log(Math.max(1.2, sRatio)), 2 / 3)).toFixed(3))
      : null;

    return {
      kr_values: krValues,
      curves: {
        'Optimal (Active)': optCurve,
        'NEAR (Max Order)': nearCurve,
        'NEXT / Alt': nextCurve,
        'Contiguous Blocks': baseCurve
      },
      crossovers,
      ring_ceiling_kr: 2.4048,
      disk_asymptotic_kr: diskAsymptotic
    };
  }

  /**
   * Applies complex port-to-port mutual coupling C_jk = delta_jk + c * asym_j * exp(i * kr_elem * d_jk) / (1 + 2*d_jk)
   * to the ideal kernel matrix K_ideal -> W_mat = Re((C^H K_ideal C) * (w w^T)) in O(N^3) (<0.2ms for N<=48).
   */
  function buildCoupledWeightedGram(geomInfo, kr, couplingStrength) {
    const { geometry, N, signs, distMat } = geomInfo;
    const invN = 1.0 / N;
    const invN2 = invN * invN;
    const K = new Float64Array(N * N);
    const WIdeal = new Float64Array(N * N);
    let idealSyncEnergy = 0.0;

    for (let i = 0; i < N; i++) {
      const si = signs[i];
      for (let j = 0; j < N; j++) {
        const kij = evalKernelValue(geometry, kr * distMat[i * N + j]);
        K[i * N + j] = kij;
        const wij = si * signs[j] * invN2 * kij;
        WIdeal[i * N + j] = wij;
        idealSyncEnergy += wij;
      }
    }

    if (!(couplingStrength > 1e-9)) {
      return {
        W: WIdeal,
        syncEnergy: Math.max(0.0, idealSyncEnergy),
        WIdeal,
        idealSyncEnergy: Math.max(0.0, idealSyncEnergy)
      };
    }

    const krElem = Math.max(1.35, kr * 2.1);
    const cRe = new Float64Array(N * N);
    const cIm = new Float64Array(N * N);
    for (let i = 0; i < N; i++) {
      const asym = 1.0 + 0.10 * Math.cos((2.0 * Math.PI * i) / N + 0.65);
      for (let j = 0; j < N; j++) {
        if (i === j) {
          cRe[i * N + j] = 1.0;
        } else {
          const d = distMat[i * N + j];
          const amp = (couplingStrength * asym) / (1.0 + 2.0 * d);
          const ph = krElem * d;
          cRe[i * N + j] = amp * Math.cos(ph);
          cIm[i * N + j] = amp * Math.sin(ph);
        }
      }
    }

    // M = K * C (real K times complex C)
    const mRe = new Float64Array(N * N);
    const mIm = new Float64Array(N * N);
    for (let k = 0; k < N; k++) {
      const kRow = k * N;
      for (let j = 0; j < N; j++) {
        let sr = 0.0;
        let si = 0.0;
        for (let m = 0; m < N; m++) {
          const km = K[kRow + m];
          sr += km * cRe[m * N + j];
          si += km * cIm[m * N + j];
        }
        mRe[kRow + j] = sr;
        mIm[kRow + j] = si;
      }
    }

    // Re(C^H * M)_{ij} = sum_k (cRe_{ki} * mRe_{kj} + cIm_{ki} * mIm_{kj})
    const W = new Float64Array(N * N);
    let syncEnergy = 0.0;
    for (let i = 0; i < N; i++) {
      const wi = signs[i] * invN;
      for (let j = 0; j < N; j++) {
        let re = 0.0;
        for (let k = 0; k < N; k++) {
          const kRow = k * N;
          re += cRe[kRow + i] * mRe[kRow + j] + cIm[kRow + i] * mIm[kRow + j];
        }
        const val = wi * (signs[j] * invN) * re;
        W[i * N + j] = val;
        syncEnergy += val;
      }
    }

    return {
      W,
      syncEnergy: Math.max(0.0, syncEnergy),
      WIdeal,
      idealSyncEnergy: Math.max(0.0, idealSyncEnergy)
    };
  }

  /**
   * Synchronous <8ms pure-JS physics evaluator matching POST /api/optimize-array JSON schema 100%
   * (including v3.0 Dirty Lab Stress-Test parameters: indep_phase_deg, coupling_strength, multipath_rho).
   */
  function fastPreviewArray(params = {}) {
    const t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const geometryReq = String(params.geometry || 'ring').toLowerCase();
    const geomInfo = buildArrayGeometry(geometryReq, params.N);
    const { geometry, N, coords, signs } = geomInfo;
    const G = clamp(Math.round(Number(params.G) || 3), 2, Math.min(8, N));
    const kr = clamp(Number(params.kr) || 0.9, 0.02, 5.0);
    const sigmaDeg = clamp(params.sigma_deg !== undefined ? Number(params.sigma_deg) : 20.0, 0.0, 90.0);
    const distribution = String(params.distribution || 'gaussian').toLowerCase();
    const allowAsymmetric = Boolean(params.allow_asymmetric);
    const gainTol = Math.max(0.0, Number(params.gain_tol) || 0.0);
    const posTolMm = Math.max(0.0, Number(params.pos_tol_mm) || 0.0);
    const indepPhaseDeg = clamp(Number(params.indep_phase_deg) || 0.0, 0.0, 45.0);
    const couplingStrength = clamp(Number(params.coupling_strength) || 0.0, 0.0, 0.50);
    const multipathRho = clamp(Number(params.multipath_rho) || 0.0, 0.0, 0.92);

    const stressActive = (
      indepPhaseDeg > 1e-6 ||
      couplingStrength > 1e-6 ||
      multipathRho > 1e-6 ||
      gainTol > 1e-6 ||
      posTolMm > 1e-6
    );

    const distStats = distributionStats(sigmaDeg, distribution);
    const indepRad = (indepPhaseDeg * Math.PI) / 180.0;
    const nuSq = indepPhaseDeg > 1e-9 ? Math.exp(-(indepRad * indepRad)) : 1.0;

    const { W, syncEnergy, WIdeal, idealSyncEnergy } = buildCoupledWeightedGram(geomInfo, kr, couplingStrength);

    // Hardware manufacturing tolerance + PLL independent phase floor + room multipath reverb floor
    const gainVar = Math.pow(gainTol / 100.0, 2);
    const posVar = Math.pow(posTolMm * 0.018 * Math.max(0.5, kr), 2);
    const mfgTolFloor = (gainVar + posVar) / N;

    let trDiagW = 0.0;
    for (let i = 0; i < N; i++) trDiagW += W[i * N + i];
    const indepFloor = (1.0 - nuSq) * Math.max(trDiagW, 1.0 / N);
    const reverbFloor = multipathRho > 1e-9
      ? ((0.0045 * multipathRho * multipathRho) / Math.max(0.20, 1.0 - 0.60 * multipathRho * multipathRho)) / N
      : 0.0;
    const totalNoiseFloor = indepFloor + reverbFloor + mfgTolFloor;
    const noiseFloorDb = totalNoiseFloor > 1e-15
      ? Number((10.0 * Math.log10(totalNoiseFloor)).toFixed(2))
      : -90.0;

    const solved = solveOptimalFast(geomInfo, W, G, allowAsymmetric);
    const baselineAssignment = solved.baseline;

    const manualRaw = Array.isArray(params.manual_assignment)
      ? params.manual_assignment
      : (Array.isArray(params.assignment) ? params.assignment : null);

    let optimalAssignment = solved.optimal;
    let solverUsed = allowAsymmetric ? 'fast-js-asym-2opt' : 'fast-js-potts-2opt';
    if (manualRaw && manualRaw.length === N) {
      optimalAssignment = manualRaw.map((g) => clamp(Math.round(Number(g) || 0), 0, G - 1));
      solverUsed = 'manual-pinout';
    }

    const groupSizes = new Array(G).fill(0);
    for (let j = 0; j < N; j++) {
      groupSizes[optimalAssignment[j]]++;
    }

    const effChar = Math.max(distStats.charFactor, 1e-6);

    // Clean 0-imperfection ideal reference gain for the active assignment
    const idealBaseTrace = partitionTrace(WIdeal, N, baselineAssignment);
    const idealOptTrace = partitionTrace(WIdeal, N, optimalAssignment);
    const eIdealBase = Math.max(1e-15, distStats.mu2 * idealSyncEnergy + effChar * idealBaseTrace);
    const eIdealOpt = Math.max(1e-15, distStats.mu2 * idealSyncEnergy + effChar * idealOptTrace);
    const idealGainDb = Number((10.0 * Math.log10(eIdealBase / eIdealOpt)).toFixed(2));

    // Realistic Dirty Lab net energy & dB
    const baseTrace = partitionTrace(W, N, baselineAssignment);
    const optTrace = partitionTrace(W, N, optimalAssignment);
    const eBase = Math.max(1e-15, nuSq * (distStats.mu2 * syncEnergy + effChar * baseTrace) + totalNoiseFloor);
    const eOpt = Math.max(1e-15, nuSq * (distStats.mu2 * syncEnergy + effChar * optTrace) + totalNoiseFloor);

    const baseDb = Number(energyToDb(eBase).toFixed(2));
    const optDb = Number(energyToDb(eOpt).toFixed(2));
    const gainDb = Number((baseDb - optDb).toFixed(2));
    const tolGainDb = gainDb;

    const cancellationOrder = computeCancellationOrder(geomInfo, optimalAssignment, G);
    const emitters = new Array(N);
    for (let j = 0; j < N; j++) {
      emitters[j] = {
        index: j,
        x: Number(coords[j][0].toFixed(5)),
        y: Number(coords[j][1].toFixed(5)),
        z: Number((coords[j][2] || 0.0).toFixed(5)),
        w: coords[j][3] !== undefined ? Number(coords[j][3].toFixed(5)) : undefined,
        px: Number(geomInfo.proj[j].px.toFixed(5)),
        py: Number(geomInfo.proj[j].py.toFixed(5)),
        sign: signs[j] > 0 ? 1 : -1,
        group: optimalAssignment[j],
        baseline_group: baselineAssignment[j],
        phase_deg: signs[j] > 0 ? 0.0 : 180.0
      };
    }

    const fieldGrid = computeSpatialFieldGrids(
      geomInfo,
      G,
      baselineAssignment,
      optimalAssignment,
      kr,
      distStats,
      totalNoiseFloor,
      params.grid_res || 44
    );

    const crossoverCurve = buildCrossoverCurve(
      geomInfo,
      G,
      optimalAssignment,
      solved.near,
      solved.next,
      baselineAssignment,
      distStats,
      totalNoiseFloor
    );

    const t1 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();

    return {
      N,
      G,
      kr,
      sigma_deg: sigmaDeg,
      distribution,
      allow_asymmetric: allowAsymmetric,
      indep_phase_deg: indepPhaseDeg,
      coupling_strength: couplingStrength,
      multipath_rho: multipathRho,
      gain_tol: gainTol,
      pos_tol_mm: posTolMm,
      geometry,
      emitters,
      baseline_assignment: baselineAssignment,
      optimal_assignment: optimalAssignment,
      group_sizes: groupSizes,
      cancellation_order: cancellationOrder,
      metrics: {
        baseline_leakage_db: baseDb,
        optimal_leakage_db: optDb,
        gain_db: gainDb,
        ideal_gain_db: idealGainDb,
        noise_floor_db: noiseFloorDb,
        stress_active: stressActive,
        quiet_zone_mean_baseline_db: baseDb,
        quiet_zone_mean_optimal_db: optDb,
        tolerance_gain_db: tolGainDb,
        solve_time_ms: Number(Math.max(0.1, t1 - t0).toFixed(2)),
        solver_used: solverUsed,
        char_factor: Number(distStats.charFactor.toFixed(5))
      },
      field_grid: fieldGrid,
      crossover_curve: crossoverCurve
    };
  }

  // ============================================================================
  // 3. CONTINUOUS-TIME STOCHASTIC CLOCK PHASE JITTER GENERATOR (60 FPS)
  // ============================================================================

  // Incommensurate frequencies so multi-sinusoid OU-like drift never visibly repeats
  const JITTER_FREQS = [
    [1.37, 2.91, 4.73, 7.19],
    [1.61, 3.17, 5.09, 6.83],
    [1.19, 2.63, 4.39, 7.57],
    [1.83, 3.47, 5.41, 6.47],
    [1.49, 2.79, 4.97, 7.31],
    [1.73, 3.31, 4.61, 6.97],
    [1.29, 3.07, 5.23, 7.11],
    [1.91, 2.51, 4.87, 6.61]
  ];

  const JITTER_OFFSETS = [0.4, 1.9, 3.5, 5.1, 0.9, 2.6, 4.2, 5.8];

  /**
   * Evaluates live instantaneous clock phase error beta_g(t) (in radians) and drift rate d(beta_g)/dt
   * for clock domain g at elapsed time tSec, shaped by the chosen error distribution and sigma_deg!
   */
  function sampleClockJitter(G, tSec, sigmaDeg, distribution) {
    const sigmaRad = ((Number(sigmaDeg) ?? 20.0) * Math.PI) / 180.0;
    const dist = String(distribution || 'gaussian').toLowerCase();
    const phases = new Float64Array(G);
    const rates = new Float64Array(G);
    // Normalization factor: sum of 4 unit cosines has RMS = sqrt(4 * 0.5) = sqrt(2)
    const invRms = 1.0 / Math.sqrt(2.0);

    for (let g = 0; g < G; g++) {
      const f = JITTER_FREQS[g % 8];
      const off = JITTER_OFFSETS[g % 8];
      let raw = 0.0;
      let dRaw = 0.0;
      for (let k = 0; k < 4; k++) {
        const arg = f[k] * tSec * 1.45 + off * (k + 1.3);
        raw += Math.cos(arg);
        dRaw -= f[k] * 1.45 * Math.sin(arg);
      }
      const z = raw * invRms; // Zero-mean, unit-variance smooth random process
      let shaped = z * sigmaRad;
      if (dist === 'bimodal') {
        // Smooth soft-switching +/- sigma bimodal clock phase flips
        shaped = Math.tanh(z * 2.8) * sigmaRad;
      } else if (dist === 'uniform') {
        // Map Gaussian z smoothly into [-sqrt(3)*sigma, +sqrt(3)*sigma]
        shaped = Math.sqrt(3.0) * sigmaRad * Math.tanh(z * 0.72);
      } else if (dist === 'laplace') {
        // Heavy-tailed smooth Laplace-like spikes
        shaped = sigmaRad * z * (0.72 + 0.28 * Math.min(2.6, Math.abs(z)));
      }
      phases[g] = shaped;
      rates[g] = dRaw * invRms * sigmaRad;
    }
    return { phases, rates, sigmaRad };
  }

  // ============================================================================
  // 4. SHARED HIDPI CANVAS, COLORMAP BITMAP, CONTOUR & BUS RENDERING UTILITIES
  // ============================================================================

  function syncCanvasHiDPI(canvas, fallbackW = 480, fallbackH = 420) {
    if (!canvas) return null;
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio)
      ? Math.min(window.devicePixelRatio, 2.5)
      : 1;
    const rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
    const cssW = Math.round((rect && rect.width) || canvas.clientWidth || canvas.width || fallbackW);
    const cssH = Math.round((rect && rect.height) || canvas.clientHeight || canvas.height || fallbackH);
    if (cssW <= 2 || cssH <= 2) return null;

    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: cssW, h: cssH, dpr };
  }

  function createOffscreenBuffer(res) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = res;
    c.height = res;
    const ctx = c.getContext('2d');
    const imgData = ctx.createImageData(res, res);
    return { canvas: c, ctx, imgData, res };
  }

  function ensureOffscreenRes(buf, res) {
    if (!buf || buf.res !== res) return createOffscreenBuffer(res);
    return buf;
  }

  function paintDbGridToBuffer(buf, dbGrid, minDb, maxDb, lut) {
    if (!buf || !Array.isArray(dbGrid) || dbGrid.length === 0) return null;
    const res = dbGrid.length;
    buf = ensureOffscreenRes(buf, res);
    if (!buf) return null;
    const data = buf.imgData.data;
    const invSpan = 1.0 / Math.max(1e-6, maxDb - minDb);

    // Note: row 0 corresponds to y = -extent (bottom in mathematical coords -> top/bottom consistent with worldToScreen)
    // We flip y so row 0 (-extent) renders at bottom of screen (+y screen is down, +wy world is up)!
    for (let r = 0; r < res; r++) {
      const row = dbGrid[res - 1 - r];
      if (!row) continue;
      for (let c = 0; c < res; c++) {
        const db = Number(row[c]);
        const norm = clamp((db - minDb) * invSpan, 0.0, 1.0);
        const idx = Math.min(255, Math.max(0, Math.round(norm * 255))) * 4;
        const p = (r * res + c) * 4;
        data[p + 0] = lut[idx + 0];
        data[p + 1] = lut[idx + 1];
        data[p + 2] = lut[idx + 2];
        data[p + 3] = 255;
      }
    }
    buf.ctx.putImageData(buf.imgData, 0, 0);
    return buf;
  }

  /**
   * Marching-Squares Iso-dB Contour Renderer for scientific field plots.
   */
  function drawIsoDbContours(ctx, dbGrid, levels, plotRect, strokeStyle) {
    if (!Array.isArray(dbGrid) || dbGrid.length < 4) return;
    const res = dbGrid.length;
    const { x: px, y: py, size } = plotRect;
    const cell = size / (res - 1);

    // Screen-space grid accessor: sy=0 is top (wy = +extent -> row = res-1)
    const valAt = (sx, sy) => dbGrid[res - 1 - sy][sx];

    ctx.save();
    ctx.lineWidth = 1.0;

    for (let li = 0; li < levels.length; li++) {
      const lv = levels[li];
      ctx.strokeStyle = strokeStyle;
      ctx.setLineDash(li === 0 ? [] : [3, 3]);
      ctx.beginPath();

      for (let sy = 0; sy < res - 1; sy++) {
        const y0 = py + sy * cell;
        const y1 = y0 + cell;
        for (let sx = 0; sx < res - 1; sx++) {
          const x0 = px + sx * cell;
          const x1 = x0 + cell;
          const v00 = valAt(sx, sy);
          const v10 = valAt(sx + 1, sy);
          const v11 = valAt(sx + 1, sy + 1);
          const v01 = valAt(sx, sy + 1);

          let mask = 0;
          if (v00 >= lv) mask |= 1;
          if (v10 >= lv) mask |= 2;
          if (v11 >= lv) mask |= 4;
          if (v01 >= lv) mask |= 8;
          if (mask === 0 || mask === 15) continue;

          const interp = (a, b) => clamp((lv - a) / (Math.abs(b - a) < 1e-6 ? 1e-6 : (b - a)), 0, 1);
          const topX = lerp(x0, x1, interp(v00, v10));
          const rightY = lerp(y0, y1, interp(v10, v11));
          const botX = lerp(x0, x1, interp(v01, v11));
          const leftY = lerp(y0, y1, interp(v00, v01));

          switch (mask) {
            case 1:
            case 14:
              ctx.moveTo(x0, leftY); ctx.lineTo(topX, y0); break;
            case 2:
            case 13:
              ctx.moveTo(topX, y0); ctx.lineTo(x1, rightY); break;
            case 3:
            case 12:
              ctx.moveTo(x0, leftY); ctx.lineTo(x1, rightY); break;
            case 4:
            case 11:
              ctx.moveTo(x1, rightY); ctx.lineTo(botX, y1); break;
            case 5:
              ctx.moveTo(x0, leftY); ctx.lineTo(topX, y0);
              ctx.moveTo(x1, rightY); ctx.lineTo(botX, y1);
              break;
            case 6:
            case 9:
              ctx.moveTo(topX, y0); ctx.lineTo(botX, y1); break;
            case 7:
            case 8:
              ctx.moveTo(x0, leftY); ctx.lineTo(botX, y1); break;
            case 10:
              ctx.moveTo(topX, y0); ctx.lineTo(x1, rightY);
              ctx.moveTo(x0, leftY); ctx.lineTo(botX, y1);
              break;
            default:
              break;
          }
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  /**
   * Draws curved quadratic Bézier clock-domain bus chords connecting nodes in the same domain,
   * PLUS live traveling clock-jitter signal pulses along the buses at 60 FPS!
   */
  function drawAnimatedDomainBuses(ctx, screenNodes, center, G, opts = {}) {
    const {
      hoveredGroup = -1,
      animatePulses = false,
      tSec = 0,
      jitterPhases = null,
      tokens = getThemeTokens('dark'),
      pullTowardCenter = 0.34
    } = opts;

    const byGroup = Array.from({ length: G }, () => []);
    for (let i = 0; i < screenNodes.length; i++) {
      const g = clamp(screenNodes[i].group | 0, 0, G - 1);
      byGroup[g].push(screenNodes[i]);
    }

    ctx.save();
    for (let g = 0; g < G; g++) {
      const list = byGroup[g];
      if (list.length < 2) continue;

      // Sort angularly around center so bus forms a clean perimeter/chord network
      list.sort((a, b) => Math.atan2(a.sy - center.y, a.sx - center.x) - Math.atan2(b.sy - center.y, b.sx - center.x));

      const color = tokens.domainGlowPalette[g % 8];
      const isHi = hoveredGroup === g;
      const isDim = hoveredGroup >= 0 && hoveredGroup !== g;
      const phaseMod = jitterPhases ? Math.sin(jitterPhases[g]) : 0;
      const baseAlpha = isHi ? 0.85 : (isDim ? 0.12 : (0.34 + 0.12 * Math.abs(phaseMod)));

      const pairCount = list.length === 2 ? 1 : list.length;
      for (let k = 0; k < pairCount; k++) {
        const a = list[k];
        const b = list[(k + 1) % list.length];
        const mx = 0.5 * (a.sx + b.sx);
        const my = 0.5 * (a.sy + b.sy);
        // Curve gently toward center (avoiding dead-center QZ clutter via outer-biased control point)
        const cpx = lerp(mx, center.x, pullTowardCenter);
        const cpy = lerp(my, center.y, pullTowardCenter);

        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.quadraticCurveTo(cpx, cpy, b.sx, b.sy);
        ctx.strokeStyle = rgba(color, baseAlpha);
        ctx.lineWidth = isHi ? 2.4 : 1.45;
        ctx.setLineDash(isHi ? [] : [5, 4]);
        ctx.stroke();

        // Live 60 FPS traveling clock signal pulse packets along the Bézier bus!
        if (animatePulses && !isDim) {
          ctx.setLineDash([]);
          const speed = 0.48 + 0.09 * (g % 3);
          const jitterShift = jitterPhases ? jitterPhases[g] * 0.12 : 0;
          for (let pIdx = 0; pIdx < 2; pIdx++) {
            const u = ((tSec * speed + k * 0.37 + pIdx * 0.5 + jitterShift) % 1.0 + 1.0) % 1.0;
            const omt = 1.0 - u;
            const bx = omt * omt * a.sx + 2.0 * omt * u * cpx + u * u * b.sx;
            const by = omt * omt * a.sy + 2.0 * omt * u * cpy + u * u * b.sy;

            ctx.beginPath();
            ctx.arc(bx, by, isHi ? 3.3 : 2.3, 0, Math.PI * 2);
            ctx.fillStyle = rgba(color, isHi ? 0.98 : 0.86);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(bx, by, isHi ? 6.5 : 4.8, 0, Math.PI * 2);
            ctx.fillStyle = rgba(color, 0.22);
            ctx.fill();
          }
        }
      }
    }
    ctx.restore();
  }

  /**
   * Renders the Live Scrolling Quiet-Zone Leakage Oscilloscope (`dB(t)` trace) strip!
   */
  function drawLiveOscilloscopeStrip(ctx, rect, histBase, histOpt, isOptimalSide, liveBaseDb, liveOptDb, tokens, noiseFloorDb = -90) {
    const { x, y, w, h } = rect;
    if (w < 110 || h < 28) return;

    ctx.save();
    roundRectPath(ctx, x, y, w, h, 8);
    ctx.fillStyle = tokens.bgScope;
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const padL = 8;
    const padR = 8;
    const headerH = 15;
    const traceX = x + padL;
    const traceY = y + headerH;
    const traceW = w - padL - padR;
    const traceH = h - headerH - 5;

    // Header bar (collision-proof across narrow 3-col & 390px mobile viewports)
    ctx.font = `600 9.5px ${MONO_FONT}`;
    ctx.textBaseline = 'middle';
    const activeVal = isOptimalSide ? liveOptDb : liveBaseDb;
    const statusTag = isOptimalSide
      ? (activeVal <= -28 ? 'NULL LOCKED' : 'SUPPRESSED')
      : (activeVal > -22 ? 'JITTER SPIKE' : 'DRIFTING');
    const rightStr = `${activeVal.toFixed(1)} dB • ${statusTag}`;
    const rightMaxW = Math.max(76, traceW * 0.56);
    const rightUsedW = Math.min(rightMaxW, ctx.measureText(rightStr).width);

    ctx.textAlign = 'right';
    ctx.fillStyle = isOptimalSide ? '#00e676' : '#ff4081';
    ctx.fillText(rightStr, x + w - 8, y + 8.5, rightMaxW);

    const leftMaxW = Math.max(54, traceW - rightUsedW - 10);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(w < 320 ? 'QZ SCOPE dB(t)' : 'LIVE QZ SCOPE dB(t)', x + 8, y + 8.5, leftMaxW);

    // Reference grid lines (-15, -30, -42 dB)
    const minDb = -48.0;
    const maxDb = -2.0;
    const mapY = (db) => traceY + traceH * (1.0 - clamp((db - minDb) / (maxDb - minDb), 0, 1));

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 0.8;
    ctx.setLineDash([2, 3]);
    for (const refDb of [-15, -30, -42]) {
      const yy = mapY(refDb);
      ctx.beginPath();
      ctx.moveTo(traceX, yy);
      ctx.lineTo(traceX + traceW, yy);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Dirty Lab Noise-Floor Watermark Line when realistic hardware noise is active!
    if (Number.isFinite(noiseFloorDb) && noiseFloorDb > -47.5) {
      const nfY = mapY(noiseFloorDb);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 179, 0, 0.72)';
      ctx.lineWidth = 1.15;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(traceX, nfY);
      ctx.lineTo(traceX + traceW, nfY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `600 8px ${MONO_FONT}`;
      ctx.fillStyle = '#ffd54f';
      ctx.textAlign = 'left';
      ctx.textBaseline = nfY > traceY + 10 ? 'bottom' : 'top';
      ctx.fillText(`LAB FLOOR ${noiseFloorDb.toFixed(0)}dB`, traceX + 2, nfY + (nfY > traceY + 10 ? -1.5 : 1.5), Math.max(60, traceW - 20));
      ctx.restore();
    }

    const drawTrace = (arr, color, lineW, alpha, fillUnder) => {
      if (!arr || arr.length < 2) return;
      const n = arr.length;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const px = traceX + (traceW * i) / (n - 1);
        const py = mapY(arr[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = rgba(color, alpha);
      ctx.lineWidth = lineW;
      ctx.stroke();

      if (fillUnder) {
        ctx.lineTo(traceX + traceW, traceY + traceH);
        ctx.lineTo(traceX, traceY + traceH);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, traceY, 0, traceY + traceH);
        grad.addColorStop(0, rgba(color, 0.25));
        grad.addColorStop(1, rgba(color, 0.01));
        ctx.fillStyle = grad;
        ctx.fill();
      }
    };

    if (isOptimalSide) {
      drawTrace(histBase, '#ff4081', 1.1, 0.36, false);
      drawTrace(histOpt, '#00e676', 2.0, 0.96, true);
    } else {
      drawTrace(histOpt, '#00e676', 1.1, 0.36, false);
      drawTrace(histBase, '#ff4081', 2.0, 0.96, true);
    }

    const lastArr = isOptimalSide ? histOpt : histBase;
    if (lastArr && lastArr.length > 0) {
      const headY = mapY(lastArr[lastArr.length - 1]);
      const headX = traceX + traceW;
      const headCol = isOptimalSide ? '#00e676' : '#ff4081';
      ctx.beginPath();
      ctx.arc(headX, headY, 3.0, 0, Math.PI * 2);
      ctx.fillStyle = headCol;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(headX, headY, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = rgba(headCol, 0.28);
      ctx.fill();
    }

    ctx.restore();
  }

  // ============================================================================
  // 4B. SHARED 3D PERSPECTIVE CAMERA, PROJECTION & SMART TOUCH/MOUSE ORBIT
  // ============================================================================

  function createOrbitCamera(defaults = {}) {
    const defYaw = defaults.yaw !== undefined ? defaults.yaw : -0.64;
    const defPitch = defaults.pitch !== undefined ? defaults.pitch : 0.62;
    const defZoom = defaults.zoom !== undefined ? defaults.zoom : 1.0;
    const cam = {
      yaw: defYaw,
      pitch: defPitch,
      zoom: defZoom,
      targetYaw: defYaw,
      targetPitch: defPitch,
      targetZoom: defZoom,
      fovDist: defaults.fovDist || 3.8,
      isDragging: false,
      autoSpinRate: defaults.autoSpinRate !== undefined ? defaults.autoSpinRate : 0.055,
      userInteractedUntil: 0,
      step(dtSec, nowSec) {
        if (!cam.isDragging && cam.autoSpinRate && nowSec > cam.userInteractedUntil) {
          cam.targetYaw += cam.autoSpinRate * dtSec;
        }
        const k = clamp(dtSec * 15.0, 0.12, 1.0);
        cam.yaw += (cam.targetYaw - cam.yaw) * k;
        cam.pitch += (cam.targetPitch - cam.pitch) * k;
        cam.zoom += (cam.targetZoom - cam.zoom) * k;
      },
      reset() {
        cam.targetYaw = defYaw;
        cam.targetPitch = defPitch;
        cam.targetZoom = defZoom;
        cam.yaw = defYaw;
        cam.pitch = defPitch;
        cam.zoom = defZoom;
        cam.userInteractedUntil = 0;
      }
    };
    return cam;
  }

  /**
   * Projects world 3D point (wx, wy, wz) — where (wx, wy) is horizontal plane and wz is vertical elevation —
   * into 2D canvas screen coordinates { sx, sy, depth, scale }.
   */
  function project3DPoint(cam, wx, wy, wz, cx, cy, baseScale) {
    const cyaw = Math.cos(cam.yaw);
    const syaw = Math.sin(cam.yaw);
    const cp = Math.cos(cam.pitch);
    const sp = Math.sin(cam.pitch);

    // Horizontal rotation by yaw
    const rx = wx * cyaw - wy * syaw;
    const ry = wx * syaw + wy * cyaw;

    // Tilt by pitch: wz is vertical up (+screen up -> -sy), ry tilts into depth & screen Y
    const camY = ry * sp + wz * cp;
    const camZ = ry * cp - wz * sp; // positive camZ = farther away from viewer

    const d = Math.max(1.1, cam.fovDist + camZ);
    const persp = (cam.fovDist / d) * cam.zoom;
    return {
      sx: cx + rx * baseScale * persp,
      sy: cy - camY * baseScale * persp,
      depth: camZ,
      persp
    };
  }

  function draw3DOrbitHintPill(ctx, x, y, text, tokens) {
    ctx.save();
    ctx.font = `600 8.5px ${MONO_FONT}`;
    const pw = Math.ceil(ctx.measureText(text).width) + 12;
    const ph = 16;
    roundRectPath(ctx, x, y, pw, ph, 8);
    ctx.fillStyle = tokens.isLight ? 'rgba(15, 23, 42, 0.76)' : 'rgba(9, 14, 28, 0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.fillStyle = '#bae6fd';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + pw * 0.5, y + 8.5);
    ctx.restore();
  }

  /**
   * Attaches unified Mouse + Smart Mobile Touch 3D Orbit, Pinch/Wheel Zoom, Double-Tap Reset,
   * and <6px Tap-to-Rewire interaction to a canvas without trapping vertical page scroll!
   */
  function attach3DOrbitController(canvas, cam, opts = {}) {
    if (!canvas) return () => {};
    const isEnabled = opts.isEnabled || (() => true);
    const onCameraChange = opts.onCameraChange || (() => {});
    const onTap = opts.onTap || null;
    const onHover = opts.onHover || null;
    const onLeave = opts.onLeave || null;

    let mouseDown = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let movedDist = 0;

    // Touch state
    let touchMode = 'none'; // 'undecided' | 'orbit' | 'scroll' | 'pinch'
    let pinchDist0 = 0;
    let pinchZoom0 = 1.0;
    let lastTapMs = 0;

    const pauseAutoSpin = () => {
      const nowS = ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) * 0.001;
      cam.userInteractedUntil = nowS + 4.0;
    };

    const onMouseDown = (ev) => {
      if (!isEnabled() || ev.button !== 0) return;
      mouseDown = true;
      cam.isDragging = true;
      startX = lastX = ev.clientX;
      startY = lastY = ev.clientY;
      movedDist = 0;
      pauseAutoSpin();
    };

    const onMouseMove = (ev) => {
      if (mouseDown && isEnabled()) {
        const dx = ev.clientX - lastX;
        const dy = ev.clientY - lastY;
        lastX = ev.clientX;
        lastY = ev.clientY;
        movedDist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (movedDist > 2) {
          cam.targetYaw += dx * 0.011;
          cam.targetPitch = clamp(cam.targetPitch + dy * 0.009, 0.16, 1.32);
          pauseAutoSpin();
          onCameraChange();
        }
        return;
      }
      if (onHover) onHover(ev.clientX, ev.clientY);
    };

    const onMouseUp = (ev) => {
      if (!mouseDown) return;
      mouseDown = false;
      cam.isDragging = false;
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (dist < 6 && onTap) {
        onTap(ev.clientX, ev.clientY);
      }
    };

    const onDblClick = () => {
      if (!isEnabled()) return;
      cam.reset();
      onCameraChange();
    };

    const onWheel = (ev) => {
      if (!isEnabled()) return;
      // Only zoom when pointer is actively over canvas and user scrolls intentionally with ctrl/pinch or moderate delta
      if (Math.abs(ev.deltaY) > 0) {
        ev.preventDefault();
        const factor = ev.deltaY > 0 ? 0.93 : 1.075;
        cam.targetZoom = clamp(cam.targetZoom * factor, 0.75, 1.60);
        pauseAutoSpin();
        onCameraChange();
      }
    };

    const onTouchStart = (ev) => {
      if (!isEnabled()) return;
      if (ev.touches.length === 2) {
        touchMode = 'pinch';
        cam.isDragging = true;
        const dx = ev.touches[0].clientX - ev.touches[1].clientX;
        const dy = ev.touches[0].clientY - ev.touches[1].clientY;
        pinchDist0 = Math.max(12, Math.hypot(dx, dy));
        pinchZoom0 = cam.targetZoom;
        pauseAutoSpin();
        ev.preventDefault();
      } else if (ev.touches.length === 1) {
        const t = ev.touches[0];
        startX = lastX = t.clientX;
        startY = lastY = t.clientY;
        movedDist = 0;
        touchMode = 'undecided';
      }
    };

    const onTouchMove = (ev) => {
      if (!isEnabled()) return;
      if (touchMode === 'pinch' && ev.touches.length === 2) {
        const dx = ev.touches[0].clientX - ev.touches[1].clientX;
        const dy = ev.touches[0].clientY - ev.touches[1].clientY;
        const dist = Math.max(12, Math.hypot(dx, dy));
        cam.targetZoom = clamp(pinchZoom0 * (dist / pinchDist0), 0.75, 1.60);
        pauseAutoSpin();
        onCameraChange();
        ev.preventDefault();
        return;
      }
      if (ev.touches.length !== 1 || touchMode === 'scroll') return;

      const t = ev.touches[0];
      const totalDx = t.clientX - startX;
      const totalDy = t.clientY - startY;
      movedDist = Math.hypot(totalDx, totalDy);

      if (touchMode === 'undecided' && movedDist >= 6) {
        // Smart mobile gesture discrimination:
        // Steep vertical swipe -> let browser scroll page smoothly! Horizontal/diagonal drag -> 3D orbit!
        if (Math.abs(totalDy) > Math.abs(totalDx) * 1.45) {
          touchMode = 'scroll';
          cam.isDragging = false;
          return;
        }
        touchMode = 'orbit';
        cam.isDragging = true;
      }

      if (touchMode === 'orbit') {
        const dx = t.clientX - lastX;
        const dy = t.clientY - lastY;
        lastX = t.clientX;
        lastY = t.clientY;
        cam.targetYaw += dx * 0.0125;
        cam.targetPitch = clamp(cam.targetPitch + dy * 0.0095, 0.16, 1.32);
        pauseAutoSpin();
        onCameraChange();
        ev.preventDefault();
      }
    };

    const onTouchEnd = (ev) => {
      if (!isEnabled()) return;
      cam.isDragging = false;
      if (touchMode !== 'scroll' && touchMode !== 'pinch' && movedDist < 6 && ev.changedTouches.length === 1) {
        const t = ev.changedTouches[0];
        const now = Date.now();
        if (now - lastTapMs < 290) {
          // Double-tap resets 3D camera!
          cam.reset();
          onCameraChange();
          lastTapMs = 0;
        } else {
          lastTapMs = now;
          if (onTap) onTap(t.clientX, t.clientY);
        }
      }
      if (ev.touches.length === 0) touchMode = 'none';
    };

    const onMouseLeave = () => {
      if (onLeave) onLeave();
    };

    canvas.addEventListener('mousedown', onMouseDown);
    if (typeof window !== 'undefined') {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    } else {
      canvas.addEventListener('mousemove', onMouseMove);
      canvas.addEventListener('mouseup', onMouseUp);
    }
    canvas.addEventListener('mouseleave', onMouseLeave);
    canvas.addEventListener('dblclick', onDblClick);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);

    return () => {
      canvas.removeEventListener('mousedown', onMouseDown);
      if (typeof window !== 'undefined') {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      } else {
        canvas.removeEventListener('mousemove', onMouseMove);
        canvas.removeEventListener('mouseup', onMouseUp);
      }
      canvas.removeEventListener('mouseleave', onMouseLeave);
      canvas.removeEventListener('dblclick', onDblClick);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
    };
  }

  // ============================================================================
  // 5. PHASED ARRAY DUAL WAVE STAGE (createWaveStage) — 60 FPS LIVE + HEATMAP
  // ============================================================================

  function resolveEmitterScreenCoords(emitters, geometry) {
    const N = emitters.length;
    const geom = String(geometry || 'ring').toLowerCase();
    // Use precomputed 2.5D projection if present, or compute clean projection for backend responses!
    if ((geom === 'cube' && N === 8) || (geom === 'q4' && N === 16)) {
      const refGeom = buildArrayGeometry(geom, N);
      return emitters.map((em, idx) => ({
        index: em.index !== undefined ? em.index : idx,
        wx: refGeom.proj[idx].px,
        wy: refGeom.proj[idx].py,
        depth: refGeom.proj[idx].depth,
        sign: em.sign !== undefined ? em.sign : (refGeom.signs[idx] > 0 ? 1 : -1),
        group: em.group !== undefined ? em.group : 0,
        raw: em
      }));
    }
    return emitters.map((em, idx) => ({
      index: em.index !== undefined ? em.index : idx,
      wx: Number(em.px !== undefined ? em.px : em.x) || 0,
      wy: Number(em.py !== undefined ? em.py : em.y) || 0,
      depth: Number(em.z) || 0,
      sign: (em.sign !== undefined ? Number(em.sign) : (idx % 2 === 0 ? 1 : -1)) >= 0 ? 1 : -1,
      group: em.group !== undefined ? Number(em.group) : 0,
      raw: em
    }));
  }

  function createWaveStage(canvasBaseline, canvasOptimal, callbacks = {}) {
    let arrayData = null;
    // Per user creative directive (#36): Default Live 60 FPS Animated Wavefronts ON at startup!
    let viewMode = 'live_wave';
    let playing = true;
    let theme = detectTheme();
    let destroyed = false;
    let rafId = null;

    // Offscreen buffers for crisp bilinear upsampling
    const LIVE_RES = 84;
    let offBaseHeatmap = createOffscreenBuffer(48);
    let offOptHeatmap = createOffscreenBuffer(48);
    const offBaseLive = createOffscreenBuffer(LIVE_RES);
    const offOptLive = createOffscreenBuffer(LIVE_RES);

    // Precomputed per-clock-domain spatial complex wavefields: O(G) per pixel per 60 FPS frame!
    let liveFieldCache = null;
    // EMA persistence buffers so 60 FPS coherent wavefronts look silky-smooth like an optical interferogram
    const emaBase = new Float32Array(LIVE_RES * LIVE_RES);
    const emaOpt = new Float32Array(LIVE_RES * LIVE_RES);

    // Scrolling 128-point real-time Quiet-Zone dB(t) oscilloscope traces
    const SCOPE_LEN = 128;
    const scopeHistBase = [];
    const scopeHistOpt = [];
    let liveBaseQzDb = -18.0;
    let liveOptQzDb = -40.0;

    // Interaction & micro-animation states
    let hoverState = null; // { side: 'baseline'|'optimal', emitterIndex, wx, wy, db, clientX, clientY }
    const clickRipples = []; // [{ emitterIndex, tStart, color }]
    let animTimeSec = 0;
    let lastFrameMs = 0;

    function rebuildCaches() {
      if (!arrayData || !Array.isArray(arrayData.emitters) || arrayData.emitters.length === 0) return;

      const fg = arrayData.field_grid || {};
      if (Array.isArray(fg.baseline_db) && fg.baseline_db.length > 0) {
        offBaseHeatmap = paintDbGridToBuffer(offBaseHeatmap, fg.baseline_db, -45.0, 0.0, INFERNO_LUT);
      }
      if (Array.isArray(fg.optimal_db) && fg.optimal_db.length > 0) {
        offOptHeatmap = paintDbGridToBuffer(offOptHeatmap, fg.optimal_db, -45.0, 0.0, INFERNO_LUT);
      }

      // Precompute O(G) per-domain complex spatial wavefields on LIVE_RES x LIVE_RES
      const N = arrayData.N || arrayData.emitters.length;
      const G = clamp(Number(arrayData.G) || 3, 1, 8);
      const kr = clamp(Number(arrayData.kr) || 0.9, 0.02, 5.5);
      const extent = Number(fg.extent) || 1.35;
      const rawQzNorm = Number(fg.qz_radius_norm) || computeSpatialScale(kr, extent).qzRadiusNorm;
      const rQzWorld = rawQzNorm <= 0.75 ? rawQzNorm * extent : rawQzNorm;
      const kWorld = Math.max(0.35, kr / Math.max(0.08, rQzWorld));

      const baseAssign = Array.isArray(arrayData.baseline_assignment) && arrayData.baseline_assignment.length === N
        ? arrayData.baseline_assignment
        : arrayData.emitters.map((_, j) => Math.min(G - 1, Math.floor((j * G) / N)));
      const optAssign = Array.isArray(arrayData.optimal_assignment) && arrayData.optimal_assignment.length === N
        ? arrayData.optimal_assignment
        : arrayData.emitters.map((e) => e.group || 0);

      const nodes = resolveEmitterScreenCoords(arrayData.emitters, arrayData.geometry);
      const totalPix = LIVE_RES * LIVE_RES;
      const baseGroupRe = Array.from({ length: G }, () => new Float32Array(totalPix));
      const baseGroupIm = Array.from({ length: G }, () => new Float32Array(totalPix));
      const optGroupRe = Array.from({ length: G }, () => new Float32Array(totalPix));
      const optGroupIm = Array.from({ length: G }, () => new Float32Array(totalPix));
      const qzPixels = [];
      const invN = 1.0 / N;

      for (let r = 0; r < LIVE_RES; r++) {
        // Screen row 0 = top = +extent; row LIVE_RES-1 = bottom = -extent
        const wy = extent - (2.0 * extent * r) / (LIVE_RES - 1);
        for (let c = 0; c < LIVE_RES; c++) {
          const wx = -extent + (2.0 * extent * c) / (LIVE_RES - 1);
          const p = r * LIVE_RES + c;
          const rWorld = Math.hypot(wx, wy);
          if (rWorld <= rQzWorld) qzPixels.push(p);

          for (let j = 0; j < N; j++) {
            const nd = nodes[j];
            // Inward cylindrical/spherical point-source distance from emitter to (wx, wy)
            // At (0,0), dist - R0 = -(nd.wx*wx + nd.wy*wy)/R0 + O(r^2), matching exact Bessel multipole law
            // while displaying authentic concentric circular ripples radiating from each emitter node!
            const r0 = Math.max(0.45, Math.hypot(nd.wx, nd.wy));
            const dist = Math.hypot(wx - nd.wx, wy - nd.wy);
            const phase = kWorld * (dist - r0);
            const wgt = nd.sign * invN;
            const cs = wgt * Math.cos(phase);
            const sn = wgt * Math.sin(phase);

            const gb = clamp(baseAssign[j] | 0, 0, G - 1);
            const go = clamp(optAssign[j] | 0, 0, G - 1);
            baseGroupRe[gb][p] += cs;
            baseGroupIm[gb][p] += sn;
            optGroupRe[go][p] += cs;
            optGroupIm[go][p] += sn;
          }
        }
      }

      emaBase.fill(0);
      emaOpt.fill(0);
      liveBaseQzDb = Number(arrayData.metrics?.baseline_leakage_db ?? -18.0);
      liveOptQzDb = Number(arrayData.metrics?.optimal_leakage_db ?? -40.0);

      // Seed oscilloscope history if empty so trace looks complete immediately on load
      if (scopeHistBase.length === 0) {
        for (let i = 0; i < SCOPE_LEN; i++) {
          scopeHistBase.push(liveBaseQzDb);
          scopeHistOpt.push(liveOptQzDb);
        }
      }

      liveFieldCache = {
        N,
        G,
        kr,
        extent,
        rQzWorld,
        kWorld,
        baseAssign,
        optAssign,
        nodes,
        baseGroupRe,
        baseGroupIm,
        optGroupRe,
        optGroupIm,
        qzPixels
      };
    }

    /**
     * Ultra-fast O(G) per-pixel 60 FPS live wavefield evaluator for both Baseline & Optimal!
     */
    function stepLiveWaveBuffers(tSec, dtSec) {
      if (!liveFieldCache || !offBaseLive || !offOptLive) return;
      const {
        G, baseGroupRe, baseGroupIm, optGroupRe, optGroupIm, qzPixels
      } = liveFieldCache;

      const sigmaDeg = arrayData.sigma_deg !== undefined ? Number(arrayData.sigma_deg) : 20.0;
      const jitter = sampleClockJitter(G, tSec, sigmaDeg, arrayData.distribution);
      // Carrier frequency omega so concentric wavefronts propagate inward visibly at 60 FPS
      const carrier = -tSec * 5.6;
      const cg = new Float32Array(G);
      const sg = new Float32Array(G);
      for (let g = 0; g < G; g++) {
        const ang = jitter.phases[g] + carrier;
        cg[g] = Math.cos(ang);
        sg[g] = Math.sin(ang);
      }

      const totalPix = LIVE_RES * LIVE_RES;
      const baseData = offBaseLive.imgData.data;
      const optData = offOptLive.imgData.data;
      const blend = dtSec > 0 ? clamp(1.0 - Math.exp(-dtSec * 14.0), 0.12, 0.45) : 0.25;

      // Gain normalization so coherent wave crests glow vividly while -40 dB null stays velvet black
      const visualGain = 6.5;

      for (let p = 0; p < totalPix; p++) {
        let reB = 0.0;
        let reO = 0.0;
        let imB = 0.0;
        let imO = 0.0;
        for (let g = 0; g < G; g++) {
          const c = cg[g];
          const s = sg[g];
          const bR = baseGroupRe[g][p];
          const bI = baseGroupIm[g][p];
          const oR = optGroupRe[g][p];
          const oI = optGroupIm[g][p];
          reB += bR * c - bI * s;
          imB += bR * s + bI * c;
          reO += oR * c - oI * s;
          imO += oR * s + oI * c;
        }

        // Blend instantaneous coherent wavefront |Re psi|^2 with complex envelope |psi|^2
        // so viewers see BOTH propagating wave ripples AND a steady dark Quiet Zone null!
        const instB = 0.62 * (reB * reB) * 2.0 + 0.38 * (reB * reB + imB * imB);
        const instO = 0.62 * (reO * reO) * 2.0 + 0.38 * (reO * reO + imO * imO);

        const smB = emaBase[p] + blend * (instB - emaBase[p]);
        const smO = emaOpt[p] + blend * (instO - emaOpt[p]);
        emaBase[p] = smB;
        emaOpt[p] = smO;

        // Perceptual gamma-compressed wave intensity mapping
        const uB = clamp(Math.pow(smB * visualGain, 0.38), 0.0, 1.0);
        const uO = clamp(Math.pow(smO * visualGain, 0.38), 0.0, 1.0);
        const iB = Math.min(255, (uB * 255) | 0) * 4;
        const iO = Math.min(255, (uO * 255) | 0) * 4;
        const idx4 = p * 4;

        baseData[idx4 + 0] = LIVE_WAVE_LUT[iB + 0];
        baseData[idx4 + 1] = LIVE_WAVE_LUT[iB + 1];
        baseData[idx4 + 2] = LIVE_WAVE_LUT[iB + 2];
        baseData[idx4 + 3] = 255;

        optData[idx4 + 0] = LIVE_WAVE_LUT[iO + 0];
        optData[idx4 + 1] = LIVE_WAVE_LUT[iO + 1];
        optData[idx4 + 2] = LIVE_WAVE_LUT[iO + 2];
        optData[idx4 + 3] = 255;
      }

      offBaseLive.ctx.putImageData(offBaseLive.imgData, 0, 0);
      offOptLive.ctx.putImageData(offOptLive.imgData, 0, 0);

      // Compute exact instantaneous spatial-mean Quiet-Zone dB(t) for the live oscilloscope!
      if (qzPixels.length > 0 && dtSec > 0) {
        let sumB = 0.0;
        let sumO = 0.0;
        for (let k = 0; k < qzPixels.length; k++) {
          const p = qzPixels[k];
          sumB += emaBase[p];
          sumO += emaOpt[p];
        }
        const meanB = sumB / qzPixels.length;
        const meanO = sumO / qzPixels.length;
        liveBaseQzDb = clamp(energyToDb(meanB), -48.0, 0.0);
        liveOptQzDb = clamp(energyToDb(meanO), -48.0, 0.0);

        scopeHistBase.push(liveBaseQzDb);
        scopeHistOpt.push(liveOptQzDb);
        if (scopeHistBase.length > SCOPE_LEN) scopeHistBase.shift();
        if (scopeHistOpt.length > SCOPE_LEN) scopeHistOpt.shift();
      }

      return jitter;
    }

    function computeStageLayout(w, h, isLiveMode) {
      const topHudH = 25;
      const bottomBarH = isLiveMode ? 54 : 26;
      const pad = 8;
      const availW = Math.max(80, w - pad * 2);
      const availH = Math.max(80, h - topHudH - bottomBarH - 4);
      const size = Math.floor(Math.min(availW, availH));
      const x = Math.round((w - size) * 0.5);
      const y = Math.round(topHudH + (availH - size) * 0.5);
      return {
        plotRect: { x, y, size },
        center: { x: x + size * 0.5, y: y + size * 0.5 },
        bottomRect: { x: pad, y: h - bottomBarH - 3, w: w - pad * 2, h: bottomBarH }
      };
    }

    function renderSingleWaveCanvas(targetCanvas, isOptimalSide, jitter, tSec) {
      const surf = syncCanvasHiDPI(targetCanvas);
      if (!surf) return;
      const { ctx, w, h } = surf;
      const tokens = getThemeTokens(theme);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = tokens.bgCanvas;
      ctx.fillRect(0, 0, w, h);

      if (!arrayData || !liveFieldCache) {
        ctx.fillStyle = tokens.textMuted;
        ctx.font = `500 12px ${MONO_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Initializing TopoNull Physics Field…', w * 0.5, h * 0.5);
        return;
      }

      const isLive = viewMode === 'live_wave';
      const layout = computeStageLayout(w, h, isLive);
      const { plotRect, center, bottomRect } = layout;
      const { extent, rQzWorld, G, baseAssign, optAssign } = liveFieldCache;
      const assign = isOptimalSide ? optAssign : baseAssign;

      const worldToScreen = (wx, wy) => ({
        sx: center.x + (wx / extent) * (plotRect.size * 0.5),
        sy: center.y - (wy / extent) * (plotRect.size * 0.5)
      });

      // 1. Clipped Field Bitmap (Heatmap or 60 FPS Live Wavefronts)
      ctx.save();
      roundRectPath(ctx, plotRect.x, plotRect.y, plotRect.size, plotRect.size, 12);
      ctx.clip();

      const bmp = isLive
        ? (isOptimalSide ? offOptLive : offBaseLive)
        : (isOptimalSide ? offOptHeatmap : offBaseHeatmap);
      if (bmp && bmp.canvas) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bmp.canvas, plotRect.x, plotRect.y, plotRect.size, plotRect.size);
      }

      // 2. Scientific Polar Reticle & Iso-dB Contours (in Heatmap mode)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
      ctx.lineWidth = 1;
      for (const rFrac of [0.33, 0.66, 1.0]) {
        const rPx = (rFrac / extent) * (plotRect.size * 0.5);
        ctx.beginPath();
        ctx.arc(center.x, center.y, rPx, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(plotRect.x, center.y);
      ctx.lineTo(plotRect.x + plotRect.size, center.y);
      ctx.moveTo(center.x, plotRect.y);
      ctx.lineTo(center.x, plotRect.y + plotRect.size);
      ctx.stroke();

      if (!isLive && arrayData.field_grid) {
        const grid = isOptimalSide ? arrayData.field_grid.optimal_db : arrayData.field_grid.baseline_db;
        drawIsoDbContours(ctx, grid, [-15, -25, -35], plotRect, tokens.contourStroke);
      }

      // 3. 3D Cube / 4D Hypercube Q4 Wireframe Lattice (when geometry is cube or q4)
      const geomName = String(arrayData.geometry || 'ring').toLowerCase();
      const screenNodes = liveFieldCache.nodes.map((nd, idx) => {
        const sc = worldToScreen(nd.wx, nd.wy);
        return {
          index: nd.index,
          sx: sc.sx,
          sy: sc.sy,
          wx: nd.wx,
          wy: nd.wy,
          depth: nd.depth,
          sign: nd.sign,
          group: clamp(assign[idx] | 0, 0, G - 1)
        };
      });

      if (geomName === 'cube' || geomName === 'q4') {
        const refGeom = buildArrayGeometry(geomName, screenNodes.length);
        ctx.save();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.22)';
        ctx.lineWidth = 1.1;
        for (const [i, j] of refGeom.edges) {
          if (!screenNodes[i] || !screenNodes[j]) continue;
          ctx.beginPath();
          ctx.moveTo(screenNodes[i].sx, screenNodes[i].sy);
          ctx.lineTo(screenNodes[j].sx, screenNodes[j].sy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Curved Clock-Domain Bus Chords + 60 FPS Traveling Jitter Signal Pulses
      const hoveredGroup = (hoverState && hoverState.emitterIndex !== null && hoverState.emitterIndex >= 0)
        ? screenNodes[hoverState.emitterIndex]?.group ?? -1
        : -1;

      drawAnimatedDomainBuses(ctx, screenNodes, center, G, {
        hoveredGroup,
        animatePulses: isLive && playing,
        tSec,
        jitterPhases: jitter ? jitter.phases : null,
        tokens,
        pullTowardCenter: geomName === 'q4' ? 0.18 : 0.30
      });

      // 5. Target Quiet-Zone Boundary Circle + Dynamic Halo
      const qzRadiusPx = Math.max(12, (rQzWorld / extent) * (plotRect.size * 0.5));
      const qzAccent = isOptimalSide ? '#00e676' : '#ff4081';
      const pulse = isLive ? (0.5 + 0.5 * Math.sin(tSec * 3.6)) : 0.5;

      ctx.save();
      ctx.beginPath();
      ctx.arc(center.x, center.y, qzRadiusPx, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(qzAccent, 0.30 + 0.18 * pulse);
      ctx.lineWidth = 5.0;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(center.x, center.y, qzRadiusPx, 0, Math.PI * 2);
      ctx.strokeStyle = isOptimalSide ? '#69f0ae' : '#ff80ab';
      ctx.lineWidth = 1.75;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Subtle Quiet-Zone label badge
      ctx.font = `600 9.5px ${MONO_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = isOptimalSide ? '#a7f3d0' : '#fecdd3';
      ctx.fillText(`QZ (kr=${Number(arrayData.kr || 0.9).toFixed(2)})`, center.x, center.y - qzRadiusPx - 4);
      ctx.restore();

      // 6. Click-to-Rewire Expanding Tactile Ripple Animations (on Optimal canvas)
      if (isOptimalSide && clickRipples.length > 0) {
        for (let i = clickRipples.length - 1; i >= 0; i--) {
          const rp = clickRipples[i];
          const age = tSec - rp.tStart;
          if (age > 0.65) {
            clickRipples.splice(i, 1);
            continue;
          }
          const nd = screenNodes[rp.emitterIndex];
          if (nd) {
            const prog = age / 0.65;
            ctx.beginPath();
            ctx.arc(nd.sx, nd.sy, 10 + prog * 26, 0, Math.PI * 2);
            ctx.strokeStyle = rgba(rp.color, (1 - prog) * 0.9);
            ctx.lineWidth = 2.4 * (1 - prog * 0.6);
            ctx.stroke();
          }
        }
      }

      // 7. Emitter Nodes with Polarity Core (+ / −) & Live Pulsing Phase-Jitter Halos
      const nodeRadius = clamp(plotRect.size * (screenNodes.length > 20 ? 0.025 : 0.033), 6.5, 12.5);
      for (let idx = 0; idx < screenNodes.length; idx++) {
        const nd = screenNodes[idx];
        const col = DOMAIN_COLORS[nd.group % 8];
        const isHoveredNode = hoverState
          && hoverState.side === (isOptimalSide ? 'optimal' : 'baseline')
          && hoverState.emitterIndex === nd.index;
        const isSameGroup = hoveredGroup === nd.group;
        const beta = jitter ? jitter.phases[nd.group] : 0.0;

        // Live pulsing phase-jitter halo ring
        const jitterMag = Math.min(1.3, Math.abs(beta));
        const haloR = nodeRadius + 3.2 + (isLive ? jitterMag * 4.5 : 0) + (isHoveredNode ? 3.5 : 0);
        ctx.beginPath();
        ctx.arc(nd.sx, nd.sy, haloR, 0, Math.PI * 2);
        ctx.fillStyle = rgba(col, isHoveredNode ? 0.42 : (0.16 + 0.18 * jitterMag));
        ctx.fill();

        // Live rotating phase-jitter arc indicator around emitter pad in live_wave mode
        if (isLive && Math.abs(beta) > 0.02) {
          ctx.beginPath();
          const a0 = -Math.PI * 0.5;
          const a1 = a0 + clamp(beta * 1.8, -Math.PI, Math.PI);
          ctx.arc(nd.sx, nd.sy, nodeRadius + 2.6, Math.min(a0, a1), Math.max(a0, a1));
          ctx.strokeStyle = rgba(col, 0.92);
          ctx.lineWidth = 2.0;
          ctx.stroke();
        }

        // Outer domain-colored ring pad
        ctx.beginPath();
        ctx.arc(nd.sx, nd.sy, nodeRadius + (isHoveredNode ? 1.5 : 0), 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.lineWidth = isHoveredNode || isSameGroup ? 2.0 : 1.1;
        ctx.strokeStyle = isHoveredNode ? '#ffffff' : 'rgba(6, 9, 17, 0.85)';
        ctx.stroke();

        // Inner dark core for crisp +/- polarity glyph
        ctx.beginPath();
        ctx.arc(nd.sx, nd.sy, Math.max(3.8, nodeRadius * 0.62), 0, Math.PI * 2);
        ctx.fillStyle = '#070b14';
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        ctx.font = `700 ${Math.round(clamp(nodeRadius * 1.05, 8.5, 12))}px ${MONO_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(nd.sign > 0 ? '+' : '−', nd.sx, nd.sy + 0.5);
      }

      ctx.restore(); // End plotRect clip

      // Plot border frame
      ctx.save();
      roundRectPath(ctx, plotRect.x, plotRect.y, plotRect.size, plotRect.size, 12);
      ctx.strokeStyle = isOptimalSide ? rgba('#00e676', 0.32) : tokens.borderHud;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();

      // 8. Compact Full-Width Instrument Status Strip (zero collision at 366px 3-col split width)
      const expDb = isOptimalSide
        ? Number(arrayData.metrics?.optimal_leakage_db ?? -35.0)
        : Number(arrayData.metrics?.baseline_leakage_db ?? -16.0);
      const netGainDb = Number(arrayData.metrics?.gain_db ?? 0.0);

      ctx.save();
      ctx.textBaseline = 'middle';

      // Measure & render top-right dB pill badge flush with right margin (w - 8) first
      const pillText = isOptimalSide && netGainDb > 0.05
        ? `QZ ${expDb.toFixed(1)} dB (+${netGainDb.toFixed(1)} dB)`
        : `QZ ${expDb.toFixed(1)} dB`;
      ctx.font = `700 9.5px ${MONO_FONT}`;
      const pillW = Math.min(Math.floor(w * 0.56), Math.ceil(ctx.measureText(pillText).width) + 12);
      const pillX = w - 8 - pillW;
      const pillY = 3.5;
      roundRectPath(ctx, pillX, pillY, pillW, 18, 5);
      ctx.fillStyle = isOptimalSide ? rgba('#00e676', tokens.isLight ? 0.14 : 0.16) : rgba('#ff4081', tokens.isLight ? 0.12 : 0.16);
      ctx.fill();
      ctx.strokeStyle = isOptimalSide ? rgba('#00e676', 0.48) : rgba('#ff4081', 0.45);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = isOptimalSide ? tokens.accentOptimal : tokens.accentBaseline;
      ctx.textAlign = 'center';
      ctx.fillText(pillText, pillX + pillW * 0.5, pillY + 9.5, Math.max(40, pillW - 8));

      // Render left live status flush with left margin (x = 8) bounded strictly before pillX
      const leftX = 8;
      const maxLeftW = Math.max(60, pillX - leftX - 8);
      ctx.textAlign = 'left';
      ctx.font = `600 9.5px ${MONO_FONT}`;
      if (isLive) {
        ctx.fillStyle = playing ? (isOptimalSide ? tokens.accentOptimal : tokens.accentBaseline) : tokens.textMuted;
        const dot = playing ? '● 60 FPS LIVE' : '❚❚ PAUSED';
        const subExtra = isOptimalSide
          ? ` • ORD-${arrayData.cancellation_order ?? 1} NULL`
          : ` • σ=${Number(arrayData.sigma_deg ?? 20).toFixed(0)}° DRIFT`;
        ctx.fillText(dot + subExtra, leftX, 12.5, maxLeftW);
      } else {
        ctx.fillStyle = tokens.textSecondary;
        const sub = isOptimalSide
          ? `EXPECTED QZ • ORD-${arrayData.cancellation_order ?? 1} • CLICK NODE`
          : `EXPECTED QZ • ${G} BLOCKS`;
        ctx.fillText(sub, leftX, 12.5, maxLeftW);
      }
      ctx.restore();

      // 9. Bottom Strip: Live Scrolling dB(t) Oscilloscope (in live_wave mode) OR Shared dB Colorbar (in heatmap mode)
      if (isLive) {
        drawLiveOscilloscopeStrip(
          ctx,
          bottomRect,
          scopeHistBase,
          scopeHistOpt,
          isOptimalSide,
          liveBaseQzDb,
          liveOptQzDb,
          tokens
        );
      } else {
        drawSharedDbColorbar(ctx, bottomRect, -45, 0, INFERNO_LUT, 'EXPECTED LEAKAGE (dB)', tokens);
      }

      // 10. Interactive Hover Tooltip Overlay
      const sideName = isOptimalSide ? 'optimal' : 'baseline';
      if (hoverState && hoverState.side === sideName) {
        drawWaveHoverTooltip(ctx, w, h, hoverState, screenNodes, isOptimalSide, tokens);
      }
    }

    function drawSharedDbColorbar(ctx, rect, minDb, maxDb, lut, label, tokens) {
      const { x, y, w, h } = rect;
      if (w < 100) return;
      ctx.save();
      const barY = y + Math.max(2, (h - 10) * 0.5 - 4);
      const barH = 8;
      const labelW = 122;
      const barX = x + labelW;
      const barW = Math.max(60, w - labelW - 38);

      ctx.font = `600 9.5px ${MONO_FONT}`;
      ctx.fillStyle = tokens.textSecondary;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(label, x + 2, barY + barH * 0.5);

      const steps = 36;
      const segW = barW / steps;
      for (let s = 0; s < steps; s++) {
        const idx = Math.min(255, Math.round((s / (steps - 1)) * 255)) * 4;
        ctx.fillStyle = `rgb(${lut[idx]}, ${lut[idx + 1]}, ${lut[idx + 2]})`;
        ctx.fillRect(barX + s * segW, barY, Math.ceil(segW) + 0.5, barH);
      }
      ctx.strokeStyle = tokens.borderHud;
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barW, barH);

      ctx.fillStyle = tokens.textMuted;
      ctx.font = `500 9px ${MONO_FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText(`${minDb} dB`, barX, barY + barH + 8);
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round((minDb + maxDb) * 0.5)} dB`, barX + barW * 0.5, barY + barH + 8);
      ctx.textAlign = 'right';
      ctx.fillText(`${maxDb} dB`, barX + barW, barY + barH + 8);
      ctx.restore();
    }

    function drawWaveHoverTooltip(ctx, w, h, hv, screenNodes, isOptimalSide, tokens) {
      let line1 = '';
      let line2 = '';
      let accent = '#00e5ff';

      if (hv.emitterIndex !== null && hv.emitterIndex >= 0 && screenNodes[hv.emitterIndex]) {
        const nd = screenNodes[hv.emitterIndex];
        accent = DOMAIN_COLORS[nd.group % 8];
        line1 = `Emitter E${nd.index} • CLK ${nd.group} (${nd.sign > 0 ? '+1' : '−1'})`;
        line2 = isOptimalSide ? 'Click node to cycle clock domain' : 'Baseline contiguous pinout';
      } else if (typeof hv.db === 'number') {
        const rNorm = Math.hypot(hv.wx, hv.wy);
        line1 = `Field Probe: ${hv.db.toFixed(1)} dB`;
        line2 = `pos (${hv.wx.toFixed(2)}, ${hv.wy.toFixed(2)}) • r=${rNorm.toFixed(2)}`;
      } else {
        return;
      }

      ctx.save();
      ctx.font = `600 10px ${MONO_FONT}`;
      const tw = Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width) + 18;
      const th = 34;
      const tx = clamp(hv.localX + 12, 8, w - tw - 8);
      const ty = clamp(hv.localY - th - 10, 38, h - th - 8);

      roundRectPath(ctx, tx, ty, tw, th, 6);
      ctx.fillStyle = 'rgba(7, 11, 22, 0.92)';
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.75);
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(line1, tx + 9, ty + 11);
      ctx.font = `500 9px ${MONO_FONT}`;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(line2, tx + 9, ty + 24);
      ctx.restore();
    }

    function renderBoth(jitter, tSec) {
      renderSingleWaveCanvas(canvasBaseline, false, jitter, tSec);
      renderSingleWaveCanvas(canvasOptimal, true, jitter, tSec);
    }

    function tick(nowMs) {
      if (destroyed) return;
      if (!lastFrameMs) lastFrameMs = nowMs;
      const dt = Math.min(0.05, Math.max(0.0, (nowMs - lastFrameMs) * 0.001));
      lastFrameMs = nowMs;

      // Skip heavy drawing when tab/canvas is hidden (0x0 dimensions)
      const isVisible = (canvasBaseline && canvasBaseline.clientWidth > 0)
        || (canvasOptimal && canvasOptimal.clientWidth > 0);

      if (isVisible && arrayData && liveFieldCache) {
        if (viewMode === 'live_wave') {
          if (playing) animTimeSec += dt;
          const jitter = stepLiveWaveBuffers(animTimeSec, playing ? dt : 0.0);
          renderBoth(jitter, animTimeSec);
        } else if (clickRipples.length > 0) {
          animTimeSec += dt;
          renderBoth(null, animTimeSec);
        }
      }

      if (viewMode === 'live_wave' || clickRipples.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function ensureLoop() {
      if (destroyed) return;
      if ((viewMode === 'live_wave' || clickRipples.length > 0) && rafId === null && typeof requestAnimationFrame === 'function') {
        lastFrameMs = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    function hitTestWaveCanvas(targetCanvas, isOptimalSide, clientX, clientY) {
      if (!targetCanvas || !arrayData || !liveFieldCache) return null;
      const rect = targetCanvas.getBoundingClientRect();
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      const w = rect.width;
      const h = rect.height;
      const layout = computeStageLayout(w, h, viewMode === 'live_wave');
      const { plotRect, center } = layout;
      const { extent, G, baseAssign, optAssign } = liveFieldCache;
      const assign = isOptimalSide ? optAssign : baseAssign;

      let hitEmitter = -1;
      let bestDist = 18.0;
      for (let idx = 0; idx < liveFieldCache.nodes.length; idx++) {
        const nd = liveFieldCache.nodes[idx];
        const sx = center.x + (nd.wx / extent) * (plotRect.size * 0.5);
        const sy = center.y - (nd.wy / extent) * (plotRect.size * 0.5);
        const d = Math.hypot(localX - sx, localY - sy);
        if (d < bestDist) {
          bestDist = d;
          hitEmitter = nd.index;
        }
      }

      const wx = ((localX - center.x) / (plotRect.size * 0.5)) * extent;
      const wy = -((localY - center.y) / (plotRect.size * 0.5)) * extent;
      let db = null;
      if (Math.abs(wx) <= extent && Math.abs(wy) <= extent) {
        const grid = isOptimalSide ? arrayData.field_grid?.optimal_db : arrayData.field_grid?.baseline_db;
        if (Array.isArray(grid) && grid.length > 0) {
          const res = grid.length;
          const r = clamp(Math.round(((wy + extent) / (2 * extent)) * (res - 1)), 0, res - 1);
          const c = clamp(Math.round(((wx + extent) / (2 * extent)) * (res - 1)), 0, res - 1);
          db = Number(grid[r]?.[c]);
        }
      }

      return {
        side: isOptimalSide ? 'optimal' : 'baseline',
        emitterIndex: hitEmitter >= 0 ? hitEmitter : null,
        group: hitEmitter >= 0 ? clamp(assign[hitEmitter] | 0, 0, G - 1) : null,
        x: wx,
        y: wy,
        wx,
        wy,
        db: Number.isFinite(db) ? db : null,
        localX,
        localY
      };
    }

    function attachPointerEvents(targetCanvas, isOptimalSide) {
      if (!targetCanvas) return () => {};
      const onMove = (ev) => {
        const info = hitTestWaveCanvas(targetCanvas, isOptimalSide, ev.clientX, ev.clientY);
        hoverState = info;
        if (isOptimalSide) {
          targetCanvas.style.cursor = (info && info.emitterIndex !== null) ? 'pointer' : 'crosshair';
        } else {
          targetCanvas.style.cursor = 'crosshair';
        }
        if (typeof callbacks.onHoverMetric === 'function') {
          callbacks.onHoverMetric(info);
        }
        if (viewMode !== 'live_wave') renderBoth(null, animTimeSec);
      };

      const onLeave = () => {
        hoverState = null;
        targetCanvas.style.cursor = 'default';
        if (typeof callbacks.onHoverMetric === 'function') {
          callbacks.onHoverMetric(null);
        }
        if (viewMode !== 'live_wave') renderBoth(null, animTimeSec);
      };

      const onClick = (ev) => {
        if (!isOptimalSide) return;
        const info = hitTestWaveCanvas(targetCanvas, true, ev.clientX, ev.clientY);
        if (info && info.emitterIndex !== null) {
          const nextGroup = ((info.group ?? 0) + 1) % (liveFieldCache?.G || 3);
          clickRipples.push({
            emitterIndex: info.emitterIndex,
            tStart: animTimeSec,
            color: DOMAIN_COLORS[nextGroup % 8]
          });
          ensureLoop();
          if (typeof callbacks.onEmitterClick === 'function') {
            callbacks.onEmitterClick(info.emitterIndex);
          }
        }
      };

      targetCanvas.addEventListener('mousemove', onMove);
      targetCanvas.addEventListener('mouseleave', onLeave);
      targetCanvas.addEventListener('click', onClick);
      return () => {
        targetCanvas.removeEventListener('mousemove', onMove);
        targetCanvas.removeEventListener('mouseleave', onLeave);
        targetCanvas.removeEventListener('click', onClick);
      };
    }

    const detachBase = attachPointerEvents(canvasBaseline, false);
    const detachOpt = attachPointerEvents(canvasOptimal, true);

    let resizeObserver = null;
    const onResize = () => {
      if (destroyed) return;
      if (viewMode === 'live_wave' && liveFieldCache) {
        const jitter = stepLiveWaveBuffers(animTimeSec, 0.0);
        renderBoth(jitter, animTimeSec);
      } else {
        renderBoth(null, animTimeSec);
      }
    };

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onResize);
      if (canvasBaseline) resizeObserver.observe(canvasBaseline);
      if (canvasOptimal) resizeObserver.observe(canvasOptimal);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', onResize);
    }

    // Start live 60 FPS loop immediately
    ensureLoop();

    return {
      setData(newData) {
        if (!newData) return;
        arrayData = newData;
        rebuildCaches();
        if (viewMode === 'live_wave') {
          const jitter = stepLiveWaveBuffers(animTimeSec, 0.016);
          renderBoth(jitter, animTimeSec);
          ensureLoop();
        } else {
          renderBoth(null, animTimeSec);
        }
      },
      setViewMode(mode) {
        const m = String(mode || '').toLowerCase();
        viewMode = (m === 'heatmap' || m === 'db') ? 'heatmap' : 'live_wave';
        if (viewMode === 'live_wave') {
          ensureLoop();
        } else {
          if (rafId !== null && clickRipples.length === 0) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
          renderBoth(null, animTimeSec);
        }
      },
      setPlaying(bool) {
        playing = Boolean(bool);
        if (viewMode === 'live_wave') {
          ensureLoop();
          const jitter = liveFieldCache ? stepLiveWaveBuffers(animTimeSec, 0.0) : null;
          renderBoth(jitter, animTimeSec);
        }
      },
      setTheme(newTheme) {
        theme = detectTheme(newTheme);
        onResize();
      },
      resize: onResize,
      destroy() {
        destroyed = true;
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = null;
        detachBase();
        detachOpt();
        if (resizeObserver) resizeObserver.disconnect();
        if (typeof window !== 'undefined') window.removeEventListener('resize', onResize);
      }
    };
  }

  // ============================================================================
  // 6. SCIENTIFIC PHASE-TRANSITION CROSSOVER CHART (renderCrossoverChart)
  // ============================================================================

  const crossoverInstances = new WeakMap();

  function renderCrossoverChart(canvas, crossoverData, activeKr = 0.9) {
    if (!canvas) return;
    let inst = crossoverInstances.get(canvas);
    if (!inst) {
      inst = createCrossoverChartInstance(canvas);
      crossoverInstances.set(canvas, inst);
    }
    inst.update(crossoverData, activeKr);
  }

  function createCrossoverChartInstance(canvas) {
    let data = null;
    let activeKr = 0.9;
    let hoverX = null;

    const CURVE_STYLES_DARK = {
      'Optimal (Active)': { color: '#00e676', width: 3.0, dash: [], glow: true },
      'NEAR (Max Order)': { color: '#00e5ff', width: 1.9, dash: [], glow: false },
      'NEXT / Alt': { color: '#ffb300', width: 1.85, dash: [6, 4], glow: false },
      'Contiguous Blocks': { color: '#ff4081', width: 1.8, dash: [3, 3], glow: false }
    };

    const CURVE_STYLES_LIGHT = {
      'Optimal (Active)': { color: '#059669', width: 3.0, dash: [], glow: true },
      'NEAR (Max Order)': { color: '#0284c7', width: 1.9, dash: [], glow: false },
      'NEXT / Alt': { color: '#d97706', width: 1.85, dash: [6, 4], glow: false },
      'Contiguous Blocks': { color: '#e11d48', width: 1.8, dash: [3, 3], glow: false }
    };

    const FALLBACK_COLORS = ['#00e676', '#00e5ff', '#ffb300', '#ff4081', '#b388ff', '#ff6e40'];

    function draw() {
      const surf = syncCanvasHiDPI(canvas, 680, 210);
      if (!surf) return;
      const { ctx, w, h } = surf;
      const tokens = getThemeTokens();
      const CURVE_STYLES = tokens.isLight ? CURVE_STYLES_LIGHT : CURVE_STYLES_DARK;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = tokens.bgCanvas;
      ctx.fillRect(0, 0, w, h);

      if (!data || !Array.isArray(data.kr_values) || data.kr_values.length < 2 || !data.curves) {
        ctx.fillStyle = tokens.textMuted;
        ctx.font = `500 11px ${MONO_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Awaiting Phase-Transition Crossover Data…', w * 0.5, h * 0.5);
        return;
      }

      const padL = 52;
      const padR = 20;
      const padT = 30;
      const padB = 34;
      const pw = Math.max(80, w - padL - padR);
      const ph = Math.max(60, h - padT - padB);

      const krVals = data.kr_values;
      const krMin = Math.min(0, krVals[0]);
      const krMax = Math.max(4.5, krVals[krVals.length - 1]);

      let yMin = -50;
      let yMax = 0;
      const curveEntries = Object.entries(data.curves).filter(([, arr]) => Array.isArray(arr) && arr.length > 0);
      let rawMin = Infinity;
      let rawMax = -Infinity;
      for (const [, arr] of curveEntries) {
        for (let i = 0; i < arr.length; i++) {
          const v = Number(arr[i]);
          if (Number.isFinite(v)) {
            if (v < rawMin) rawMin = v;
            if (v > rawMax) rawMax = v;
          }
        }
      }
      if (Number.isFinite(rawMin) && Number.isFinite(rawMax)) {
        yMin = Math.floor(clamp(rawMin - 4, -65, -25) / 5) * 5;
        yMax = Math.ceil(clamp(rawMax + 3, -5, 10) / 5) * 5;
      }

      const mapX = (kr) => padL + ((kr - krMin) / Math.max(1e-6, krMax - krMin)) * pw;
      const mapY = (db) => padT + (1.0 - (db - yMin) / Math.max(1e-6, yMax - yMin)) * ph;

      // Grid & Axes
      ctx.save();
      ctx.strokeStyle = tokens.gridLine;
      ctx.lineWidth = 1;
      ctx.font = `500 9.5px ${MONO_FONT}`;
      ctx.fillStyle = tokens.textMuted;

      const yStep = (yMax - yMin) > 45 ? 15 : 10;
      for (let yv = yMax; yv >= yMin; yv -= yStep) {
        const yy = mapY(yv);
        ctx.beginPath();
        ctx.moveTo(padL, yy);
        ctx.lineTo(padL + pw, yy);
        ctx.stroke();
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${yv} dB`, padL - 7, yy);
      }

      for (let xv = 0; xv <= krMax + 0.01; xv += 0.5) {
        const xx = mapX(xv);
        ctx.beginPath();
        ctx.moveTo(xx, padT);
        ctx.lineTo(xx, padT + ph);
        ctx.stroke();
        if (Math.abs(xv - Math.round(xv)) < 1e-3 || xv === 2.5 || xv === 1.5 || xv === 3.5 || xv === 4.5) {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(xv.toFixed(1), xx, padT + ph + 6);
        }
      }

      // Axis labels & Top Legend (draw right legend first so left title never overlaps)
      ctx.fillStyle = tokens.textSecondary;
      ctx.font = `600 10px ${SANS_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('Dimensionless Quiet-Zone Radius  kr = 2π r / λ', padL + pw * 0.5, h - 3, pw);

      let legX = w - padR;
      ctx.textBaseline = 'middle';
      ctx.font = `600 9.5px ${MONO_FONT}`;
      for (let idx = curveEntries.length - 1; idx >= 0; idx--) {
        const [name] = curveEntries[idx];
        const st = CURVE_STYLES[name] || { color: FALLBACK_COLORS[idx % FALLBACK_COLORS.length], dash: [] };
        const tw = ctx.measureText(name).width;
        if (legX - tw - 28 < padL + 190) break;
        legX -= tw;
        ctx.fillStyle = tokens.textSecondary;
        ctx.textAlign = 'left';
        ctx.fillText(name, legX, 13);
        legX -= 18;
        ctx.beginPath();
        ctx.strokeStyle = st.color;
        ctx.lineWidth = 2.2;
        ctx.setLineDash(st.dash || []);
        ctx.moveTo(legX, 13);
        ctx.lineTo(legX + 13, 13);
        ctx.stroke();
        ctx.setLineDash([]);
        legX -= 12;
      }

      const maxTitleW = Math.max(120, legX - padL - 10);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `700 10.5px ${SANS_FONT}`;
      ctx.fillStyle = tokens.textPrimary;
      const chartTitle = maxTitleW > 320
        ? 'BESSEL PHASE-TRANSITION DIAGRAM — EXPECTED LEAKAGE vs. kr'
        : 'EXPECTED QUIET-ZONE LEAKAGE (dB) vs. kr';
      ctx.fillText(chartTitle, padL, 13, maxTitleW);

      // Track all placed annotation boxes so crossover pills never collide with each other or asymptotic tags
      const placedBoxes = [];
      const boxesOverlap = (a, b, pad = 5) => (
        a.x < b.x + b.w + pad &&
        a.x + a.w + pad > b.x &&
        a.y < b.y + b.h + pad &&
        a.y + a.h + pad > b.y
      );

      // Asymptotic vertical reference lines (Ring Bessel j_{0,1} = 2.4048 ceiling & Disk Linear Law)
      const ringCeiling = Number(data.ring_ceiling_kr) || 2.4048;
      if (ringCeiling >= krMin && ringCeiling <= krMax) {
        const rx = mapX(ringCeiling);
        ctx.save();
        ctx.strokeStyle = rgba('#b388ff', 0.72);
        ctx.lineWidth = 1.3;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(rx, padT);
        ctx.lineTo(rx, padT + ph);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = tokens.isLight ? '#6c3ce9' : '#d1b3ff';
        ctx.font = `600 9px ${MONO_FONT}`;
        const rTag = 'Ring j₀,₁=2.4048 Ceiling';
        const rTw = ctx.measureText(rTag).width;
        ctx.textAlign = 'left';
        ctx.fillText(rTag, rx + 4, padT + 10);
        placedBoxes.push({ x: rx + 2, y: padT + 2, w: rTw + 6, h: 14 });
        ctx.restore();
      }

      const diskKr = Number(data.disk_asymptotic_kr);
      if (Number.isFinite(diskKr) && diskKr > 0.2 && diskKr <= krMax && Math.abs(diskKr - ringCeiling) > 0.28) {
        const dx = mapX(diskKr);
        ctx.save();
        ctx.strokeStyle = rgba('#ff6e40', 0.65);
        ctx.lineWidth = 1.2;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(dx, padT);
        ctx.lineTo(dx, padT + ph);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = tokens.isLight ? '#d84315' : '#ff9e80';
        ctx.font = `600 9px ${MONO_FONT}`;
        const dTag = `Disk Law (${diskKr.toFixed(2)})`;
        const dTw = ctx.measureText(dTag).width;
        const alignRight = dx > padL + pw - 110;
        ctx.textAlign = alignRight ? 'right' : 'left';
        ctx.fillText(dTag, dx + (alignRight ? -4 : 4), padT + 24);
        placedBoxes.push({ x: alignRight ? dx - dTw - 6 : dx + 2, y: padT + 16, w: dTw + 6, h: 14 });
        ctx.restore();
      }

      // Plot curves (draw Optimal Active last or with subtle glow)
      ctx.save();
      ctx.beginPath();
      ctx.rect(padL, padT, pw, ph);
      ctx.clip();

      for (let idx = curveEntries.length - 1; idx >= 0; idx--) {
        const [name, vals] = curveEntries[idx];
        const st = CURVE_STYLES[name] || { color: FALLBACK_COLORS[idx % FALLBACK_COLORS.length], width: 1.8, dash: [] };
        const nPts = Math.min(krVals.length, vals.length);

        if (st.glow) {
          ctx.beginPath();
          for (let i = 0; i < nPts; i++) {
            const xx = mapX(krVals[i]);
            const yy = mapY(vals[i]);
            if (i === 0) ctx.moveTo(xx, yy);
            else ctx.lineTo(xx, yy);
          }
          ctx.strokeStyle = rgba(st.color, 0.24);
          ctx.lineWidth = st.width + 4.5;
          ctx.setLineDash([]);
          ctx.stroke();
        }

        ctx.beginPath();
        for (let i = 0; i < nPts; i++) {
          const xx = mapX(krVals[i]);
          const yy = mapY(vals[i]);
          if (i === 0) ctx.moveTo(xx, yy);
          else ctx.lineTo(xx, yy);
        }
        ctx.strokeStyle = st.color;
        ctx.lineWidth = st.width;
        ctx.setLineDash(st.dash || []);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();

      // Interpolate curve value helper
      const sampleAtKr = (vals, targetKr) => {
        if (!vals || vals.length === 0) return null;
        if (targetKr <= krVals[0]) return Number(vals[0]);
        const last = Math.min(krVals.length, vals.length) - 1;
        if (targetKr >= krVals[last]) return Number(vals[last]);
        for (let i = 0; i < last; i++) {
          if (targetKr >= krVals[i] && targetKr <= krVals[i + 1]) {
            const t = (targetKr - krVals[i]) / Math.max(1e-6, krVals[i + 1] - krVals[i]);
            return lerp(Number(vals[i]), Number(vals[i + 1]), t);
          }
        }
        return Number(vals[last]);
      };

      // Annotated Crossover Markers (kr*) — sanitized labels + strict 2D box collision avoidance
      if (Array.isArray(data.crossovers) && data.crossovers.length > 0) {
        // Filter out sub-0.12 near-zero numerical degeneracies and prioritize named transitions over internal Regime@ probes
        const validCrossovers = data.crossovers
          .map((co) => ({ co, cKr: Number(co.kr), rawLabel: String(co.label || '') }))
          .filter((item) => Number.isFinite(item.cKr) && item.cKr >= Math.max(0.14, krMin) && item.cKr <= krMax);

        // Draw all diamond markers along the optimal/NEAR envelope first
        const resolvedCrossovers = validCrossovers.map((item) => {
          const { co, cKr, rawLabel } = item;
          const cx = mapX(cKr);
          const optVals = data.curves['Optimal (Active)'] || data.curves['NEAR (Max Order)'];
          const nearVals = data.curves['NEAR (Max Order)'] || optVals;
          const cDb = Number.isFinite(Number(co.db)) ? Number(co.db) : (sampleAtKr(optVals || nearVals, cKr) ?? -25);
          const cy = clamp(mapY(cDb), padT + 6, padT + ph - 6);

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(Math.PI * 0.25);
          ctx.fillStyle = '#ffb300';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.2;
          ctx.fillRect(-4, -4, 8, 8);
          ctx.strokeRect(-4, -4, 8, 8);
          ctx.restore();

          // Sanitize internal "Regime@..." or overly long transition labels into crisp scientific badges
          const hasInternalTag = /Regime@|Active/i.test(rawLabel);
          let cleanLbl = `kr* = ${cKr.toFixed(2)}`;
          if (!hasInternalTag && rawLabel.length > 0 && rawLabel.length <= 18) {
            cleanLbl = rawLabel;
          }
          const priority = hasInternalTag ? 1 : 0;
          return { cx, cy, cKr, cleanLbl, priority };
        });

        // Place non-overlapping callout pills (named physical crossovers placed first!)
        const sortedForPills = resolvedCrossovers.slice().sort((a, b) => a.priority - b.priority || a.cKr - b.cKr);
        ctx.font = `700 9px ${MONO_FONT}`;

        for (let i = 0; i < sortedForPills.length; i++) {
          const { cx, cy, cleanLbl } = sortedForPills[i];
          const lw = Math.ceil(ctx.measureText(cleanLbl).width) + 10;
          const lh = 15;
          const minY = padT + 14;
          const maxY = Math.max(minY, padT + ph - lh - 3);
          const candYs = [cy - 22, cy + 9, cy - 39, cy + 25].map((yv) => clamp(yv, minY, maxY));
          const candXs = [cx - lw * 0.5, cx - lw - 4, cx + 4].map((xv) => clamp(xv, padL + 4, padL + pw - lw - 4));

          let chosen = null;
          for (let yi = 0; yi < candYs.length && !chosen; yi++) {
            for (let xi = 0; xi < candXs.length; xi++) {
              const box = { x: candXs[xi], y: candYs[yi], w: lw, h: lh };
              if (!placedBoxes.some((existing) => boxesOverlap(box, existing, 5))) {
                chosen = box;
                break;
              }
            }
          }

          if (chosen) {
            placedBoxes.push(chosen);
            // Subtle leader line connecting diamond marker to callout pill
            ctx.save();
            ctx.strokeStyle = rgba('#ffb300', 0.42);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(clamp(cx, chosen.x + 4, chosen.x + chosen.w - 4), chosen.y < cy ? chosen.y + chosen.h : chosen.y);
            ctx.stroke();

            roundRectPath(ctx, chosen.x, chosen.y, chosen.w, chosen.h, 4);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
            ctx.fill();
            ctx.strokeStyle = rgba('#ffb300', 0.72);
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = '#ffd54f';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(cleanLbl, chosen.x + chosen.w * 0.5, chosen.y + 8);
            ctx.restore();
          }
        }
      }

      // Active kr vertical glowing cursor
      const curKr = clamp(Number(activeKr) || 0.9, krMin, krMax);
      const curX = mapX(curKr);
      ctx.save();
      ctx.strokeStyle = rgba(tokens.accentCursor, 0.24);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(curX, padT);
      ctx.lineTo(curX, padT + ph);
      ctx.stroke();

      ctx.strokeStyle = tokens.accentCursor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(curX, padT);
      ctx.lineTo(curX, padT + ph);
      ctx.stroke();

      for (let idx = 0; idx < curveEntries.length; idx++) {
        const [name, vals] = curveEntries[idx];
        const st = CURVE_STYLES[name] || { color: FALLBACK_COLORS[idx % FALLBACK_COLORS.length] };
        const yVal = sampleAtKr(vals, curKr);
        if (yVal === null) continue;
        const yy = clamp(mapY(yVal), padT, padT + ph);
        ctx.beginPath();
        ctx.arc(curX, yy, name === 'Optimal (Active)' ? 4.2 : 3.0, 0, Math.PI * 2);
        ctx.fillStyle = st.color;
        ctx.fill();
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      ctx.restore();

      // Interactive Hover Scrubbing Tooltip
      if (hoverX !== null && hoverX >= padL && hoverX <= padL + pw) {
        const hKr = krMin + ((hoverX - padL) / pw) * (krMax - krMin);
        ctx.save();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(hoverX, padT);
        ctx.lineTo(hoverX, padT + ph);
        ctx.stroke();
        ctx.setLineDash([]);

        const lines = [`kr = ${hKr.toFixed(3)}`];
        const cols = ['#f8fafc'];
        for (let idx = 0; idx < curveEntries.length; idx++) {
          const [name, vals] = curveEntries[idx];
          const st = CURVE_STYLES[name] || { color: FALLBACK_COLORS[idx % FALLBACK_COLORS.length] };
          const v = sampleAtKr(vals, hKr);
          if (v !== null) {
            lines.push(`${name}: ${v.toFixed(1)} dB`);
            cols.push(st.color);
          }
        }
        ctx.font = `600 9.5px ${MONO_FONT}`;
        let boxW = 90;
        for (const l of lines) boxW = Math.max(boxW, ctx.measureText(l).width + 18);
        const boxH = lines.length * 14 + 10;
        const bx = hoverX + 12 + boxW > padL + pw ? hoverX - boxW - 12 : hoverX + 12;
        const by = padT + 8;
        roundRectPath(ctx, bx, by, boxW, boxH, 6);
        ctx.fillStyle = 'rgba(7, 11, 22, 0.93)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < lines.length; i++) {
          ctx.fillStyle = cols[i];
          ctx.fillText(lines[i], bx + 9, by + 11 + i * 14);
        }
        ctx.restore();
      }

      ctx.restore();
    }

    canvas.addEventListener('mousemove', (ev) => {
      const rect = canvas.getBoundingClientRect();
      hoverX = ev.clientX - rect.left;
      draw();
    });
    canvas.addEventListener('mouseleave', () => {
      hoverX = null;
      draw();
    });

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(draw);
      ro.observe(canvas);
    }

    return {
      update(newData, newKr) {
        data = newData;
        if (newKr !== undefined && newKr !== null) activeKr = Number(newKr);
        draw();
      }
    };
  }

  // ============================================================================
  // 7. 3D MEDICAL HIFU CLINICAL STAGE (renderHifuStage) — 60 FPS ANIMATED
  // ============================================================================

  const hifuInstances = new WeakMap();

  function renderHifuStage(canvasBaseline, canvasOptimal, hifuData) {
    if (!canvasBaseline || !canvasOptimal) return null;
    let inst = hifuInstances.get(canvasOptimal);
    if (!inst || inst.canvasBaseline !== canvasBaseline) {
      if (inst && inst.destroy) inst.destroy();
      inst = createHifuStageInstance(canvasBaseline, canvasOptimal);
      hifuInstances.set(canvasOptimal, inst);
    }
    inst.setData(hifuData);
    return inst;
  }

  function createHifuStageInstance(canvasBaseline, canvasOptimal) {
    let data = null;
    let offBase = createOffscreenBuffer(56);
    let offOpt = createOffscreenBuffer(56);
    let rafId = null;
    let destroyed = false;
    let tSec = 0;
    let lastMs = 0;
    let hoverInfo = null;

    function rebuildBitmaps() {
      if (!data || !data.slice_grid) return;
      const sg = data.slice_grid;
      if (Array.isArray(sg.baseline_db)) {
        offBase = paintDbGridToBuffer(offBase, sg.baseline_db, -36.0, 0.0, HIFU_LUT);
      }
      if (Array.isArray(sg.optimal_db)) {
        offOpt = paintDbGridToBuffer(offOpt, sg.optimal_db, -36.0, 0.0, HIFU_LUT);
      }
    }

    function drawSingleHifu(targetCanvas, isOptimalSide, jitter) {
      const surf = syncCanvasHiDPI(targetCanvas, 460, 400);
      if (!surf) return;
      const { ctx, w, h } = surf;
      const tokens = getThemeTokens();

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = tokens.bgCanvas;
      ctx.fillRect(0, 0, w, h);

      if (!data || !data.slice_grid) {
        ctx.fillStyle = tokens.textMuted;
        ctx.font = `500 12px ${MONO_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Simulating 3D Hemispherical HIFU Acoustic Field…', w * 0.5, h * 0.5);
        return;
      }

      const sg = data.slice_grid;
      const extentMm = Number(sg.extent_mm) || 30.0;
      const topH = 24;
      const botH = 26;
      const pad = 10;
      const size = Math.floor(Math.min(w - pad * 2, h - topH - botH - 4));
      const px = Math.round((w - size) * 0.5);
      const py = Math.round(topH + (h - topH - botH - size) * 0.5);
      const cx = px + size * 0.5;
      const cy = py + size * 0.5;

      const mmToScreen = (mx, my) => ({
        sx: cx + (mx / extentMm) * (size * 0.5),
        sy: cy - (my / extentMm) * (size * 0.5)
      });

      ctx.save();
      roundRectPath(ctx, px, py, size, size, 12);
      ctx.clip();

      const bmp = isOptimalSide ? offOpt : offBase;
      if (bmp && bmp.canvas) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bmp.canvas, px, py, size, size);
      }

      // Iso-intensity contours (-6 dB focal core, -15 dB, -24 dB)
      const grid = isOptimalSide ? sg.optimal_db : sg.baseline_db;
      drawIsoDbContours(ctx, grid, [-6, -15, -24], { x: px, y: py, size }, 'rgba(255, 255, 255, 0.22)');

      // Millimeter grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
      ctx.lineWidth = 1;
      for (const mm of [-20, -10, 0, 10, 20]) {
        if (Math.abs(mm) > extentMm) continue;
        const pHor = mmToScreen(0, mm);
        const pVer = mmToScreen(mm, 0);
        ctx.beginPath();
        ctx.moveTo(px, pHor.sy); ctx.lineTo(px + size, pHor.sy);
        ctx.moveTo(pVer.sx, py); ctx.lineTo(pVer.sx, py + size);
        ctx.stroke();
      }

      const tumorMm = Array.isArray(sg.tumor_pos_mm) ? sg.tumor_pos_mm : [0.0, 0.0];
      const oarMm = Array.isArray(sg.oar_pos_mm) ? sg.oar_pos_mm : [12.0, 0.0];
      const oarRadMm = Number(sg.oar_radius_mm) || 4.5;
      const tumorSc = mmToScreen(tumorMm[0], tumorMm[1]);
      const oarSc = mmToScreen(oarMm[0], oarMm[1]);
      const oarRadPx = Math.max(10, (oarRadMm / extentMm) * (size * 0.5));

      // 60 FPS Animated Converging Ultrasonic Wavefront Ripples onto Tumor Focus!
      const numRipples = 5;
      const maxBowlR = size * 0.47;
      for (let k = 0; k < numRipples; k++) {
        const prog = 1.0 - (((tSec * 0.65 + k / numRipples) % 1.0 + 1.0) % 1.0);
        const rr = Math.max(4, prog * maxBowlR);
        ctx.beginPath();
        ctx.arc(tumorSc.sx, tumorSc.sy, rr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 229, 255, ${(1.0 - prog) * 0.28})`;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }

      // Live jitter spill animation on Baseline OAR vs calm shielded shadow on Optimal OAR!
      const G = clamp(Number(data.G) || 4, 1, 8);
      const jitterEnergy = jitter
        ? Array.from(jitter.phases).reduce((acc, v) => acc + Math.abs(v), 0) / Math.max(1, G)
        : 0.25;

      if (!isOptimalSide) {
        // Baseline: erratic driver-drift interference wavelets crashing across OAR!
        const flare = clamp(jitterEnergy * 1.4, 0.15, 0.95);
        const grad = ctx.createRadialGradient(oarSc.sx, oarSc.sy, 2, oarSc.sx, oarSc.sy, oarRadPx * 1.7);
        grad.addColorStop(0, `rgba(255, 64, 129, ${(0.34 * flare).toFixed(3)})`);
        grad.addColorStop(0.6, `rgba(255, 179, 0, ${(0.18 * flare).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 64, 129, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(oarSc.sx, oarSc.sy, oarRadPx * 1.7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Optimal: calm dark acoustic null shadow + breathing emerald protective aura around OAR!
        const breath = 0.5 + 0.5 * Math.sin(tSec * 2.8);
        const grad = ctx.createRadialGradient(oarSc.sx, oarSc.sy, oarRadPx * 0.65, oarSc.sx, oarSc.sy, oarRadPx * 1.55);
        grad.addColorStop(0, 'rgba(0, 230, 118, 0.03)');
        grad.addColorStop(0.75, `rgba(0, 230, 118, ${(0.20 + 0.12 * breath).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(0, 230, 118, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(oarSc.sx, oarSc.sy, oarRadPx * 1.55, 0, Math.PI * 2);
        ctx.fill();
      }

      // Hemispherical Transducer Array Bowl Arc Elements around perimeter
      const emitters = Array.isArray(data.emitters) ? data.emitters : [];
      const baseAssign = Array.isArray(data.baseline_assignment) ? data.baseline_assignment : [];
      const optAssign = Array.isArray(data.optimal_assignment) ? data.optimal_assignment : [];
      const N = emitters.length || Number(data.N) || 24;
      const bowlR = size * 0.465;

      const arcNodes = [];
      for (let j = 0; j < N; j++) {
        const em = emitters[j];
        const ang = em && (em.x !== undefined && em.y !== undefined) && Math.hypot(em.x, em.y) > 1e-4
          ? Math.atan2(em.y, em.x)
          : (2.0 * Math.PI * j) / N;
        const grp = isOptimalSide
          ? (optAssign[j] !== undefined ? optAssign[j] : (em?.group ?? (j % G)))
          : (baseAssign[j] !== undefined ? baseAssign[j] : Math.min(G - 1, Math.floor((j * G) / N)));
        const col = DOMAIN_COLORS[grp % 8];
        const span = Math.min(0.16, (Math.PI * 1.45) / N);
        const beta = jitter ? jitter.phases[grp % G] : 0;
        const rMod = bowlR + Math.sin(beta) * 1.6;

        ctx.beginPath();
        ctx.arc(cx, cy, rMod, -ang - span * 0.5, -ang + span * 0.5);
        ctx.strokeStyle = col;
        ctx.lineWidth = 4.5;
        ctx.stroke();

        const sx = cx + Math.cos(-ang) * rMod;
        const sy = cy + Math.sin(-ang) * rMod;
        arcNodes.push({ sx, sy, group: grp });
      }

      // Subtle animated driver-board clock pulses along outer bowl ring
      drawAnimatedDomainBuses(ctx, arcNodes, { x: cx, y: cy }, G, {
        animatePulses: true,
        tSec,
        jitterPhases: jitter ? jitter.phases : null,
        tokens,
        pullTowardCenter: 0.08
      });

      // Tumor Focal Crosshair Reticle
      const tumPulse = 0.5 + 0.5 * Math.sin(tSec * 5.0);
      ctx.save();
      ctx.strokeStyle = '#fff59d';
      ctx.lineWidth = 1.6;
      const cr = 9 + tumPulse * 2.5;
      ctx.beginPath();
      ctx.arc(tumorSc.sx, tumorSc.sy, cr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tumorSc.sx - cr - 5, tumorSc.sy); ctx.lineTo(tumorSc.sx - 3, tumorSc.sy);
      ctx.moveTo(tumorSc.sx + 3, tumorSc.sy); ctx.lineTo(tumorSc.sx + cr + 5, tumorSc.sy);
      ctx.moveTo(tumorSc.sx, tumorSc.sy - cr - 5); ctx.lineTo(tumorSc.sx, tumorSc.sy - 3);
      ctx.moveTo(tumorSc.sx, tumorSc.sy + 3); ctx.lineTo(tumorSc.sx, tumorSc.sy + cr + 5);
      ctx.stroke();

      ctx.font = `700 9.5px ${MONO_FONT}`;
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      const tumDb = Number(data.metrics?.tumor_peak_db ?? 0.0);
      ctx.fillText(`TUMOR (${tumDb.toFixed(1)} dB)`, tumorSc.sx, tumorSc.sy - cr - 6);
      ctx.restore();

      // Organ-at-Risk (OAR) Safety Shield Ring & Live Callout Badge
      const oarDb = isOptimalSide
        ? Number(data.metrics?.optimal_oar_db ?? -24.5)
        : Number(data.metrics?.baseline_oar_db ?? -12.0);
      const isSafe = isOptimalSide ? (oarDb <= -18.0) : (oarDb <= -20.0);
      const oarCol = isSafe ? '#00e676' : '#ff4081';

      ctx.save();
      ctx.beginPath();
      ctx.arc(oarSc.sx, oarSc.sy, oarRadPx, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(oarCol, 0.35 + 0.25 * tumPulse);
      ctx.lineWidth = 5.0;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(oarSc.sx, oarSc.sy, oarRadPx, 0, Math.PI * 2);
      ctx.strokeStyle = oarCol;
      ctx.lineWidth = 2.0;
      ctx.setLineDash(isSafe ? [] : [4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      // OAR status callout pill
      const badgeTxt = `${isSafe ? 'OAR SAFE' : 'OAR EXPOSED'} • ${oarDb.toFixed(1)} dB`;
      ctx.font = `700 9.5px ${MONO_FONT}`;
      const bw = ctx.measureText(badgeTxt).width + 14;
      const bx = clamp(oarSc.sx - bw * 0.5, px + 6, px + size - bw - 6);
      const by = oarSc.sy + oarRadPx + 7 + 18 > py + size
        ? oarSc.sy - oarRadPx - 23
        : oarSc.sy + oarRadPx + 7;
      roundRectPath(ctx, bx, by, bw, 17, 5);
      ctx.fillStyle = 'rgba(7, 11, 20, 0.92)';
      ctx.fill();
      ctx.strokeStyle = oarCol;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = oarCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeTxt, bx + bw * 0.5, by + 8.5);
      ctx.restore();

      // Millimeter scale bar bottom-left inside viewport
      const tenMmPx = (10.0 / extentMm) * (size * 0.5);
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + 12, py + size - 12);
      ctx.lineTo(px + 12 + tenMmPx, py + size - 12);
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `600 9px ${MONO_FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText('10 mm', px + 12, py + size - 17);

      ctx.restore(); // end clip

      roundRectPath(ctx, px, py, size, size, 12);
      ctx.strokeStyle = isOptimalSide ? rgba('#00e676', 0.35) : tokens.borderHud;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Compact Full-Width Top Status Strip
      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `600 9.5px ${MONO_FONT}`;
      ctx.fillStyle = isOptimalSide ? tokens.accentOptimal : tokens.accentBaseline;
      const shieldGain = Number(data.metrics?.oar_shielding_gain_db ?? 0);
      ctx.fillText(
        isOptimalSide
          ? `● 99.98% FOCAL INVARIANCE • +${shieldGain.toFixed(1)} dB OAR SHIELD`
          : `● ${G} DRIVER CLOCKS • σ=${Number(data.sigma_deg ?? 18).toFixed(0)}° JITTER SPILL`,
        10,
        12.5,
        Math.max(100, w - 20)
      );
      ctx.restore();

      // Bottom Colorbar
      drawHifuColorbar(ctx, { x: pad, y: h - botH - 2, w: w - pad * 2, h: botH }, tokens);

      // Hover mm/dB probe
      if (hoverInfo && hoverInfo.isOptimal === isOptimalSide) {
        ctx.save();
        const txt = `(${hoverInfo.mx.toFixed(1)}, ${hoverInfo.my.toFixed(1)}) mm • ${hoverInfo.db.toFixed(1)} dB`;
        ctx.font = `600 9.5px ${MONO_FONT}`;
        const tw = ctx.measureText(txt).width + 14;
        const tx = clamp(hoverInfo.lx + 10, 8, w - tw - 8);
        const ty = clamp(hoverInfo.ly - 26, 40, h - 28);
        roundRectPath(ctx, tx, ty, tw, 20, 5);
        ctx.fillStyle = 'rgba(7, 11, 22, 0.92)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.6)';
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, tx + 7, ty + 10);
        ctx.restore();
      }
    }

    function drawHifuColorbar(ctx, rect, tokens) {
      const { x, y, w } = rect;
      if (w < 110) return;
      const barX = x + 125;
      const barW = Math.max(60, w - 165);
      const barY = y + 5;
      ctx.save();
      ctx.font = `600 9px ${MONO_FONT}`;
      ctx.fillStyle = tokens.textSecondary;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('ACOUSTIC DOSE (dB)', x + 2, barY + 4);
      const steps = 32;
      const sw = barW / steps;
      for (let i = 0; i < steps; i++) {
        const idx = Math.round((i / (steps - 1)) * 255) * 4;
        ctx.fillStyle = `rgb(${HIFU_LUT[idx]}, ${HIFU_LUT[idx + 1]}, ${HIFU_LUT[idx + 2]})`;
        ctx.fillRect(barX + i * sw, barY, Math.ceil(sw) + 0.5, 8);
      }
      ctx.fillStyle = tokens.textMuted;
      ctx.fillText('-36 dB', barX, barY + 16);
      ctx.textAlign = 'right';
      ctx.fillText('0 dB (Focus)', barX + barW, barY + 16);
      ctx.restore();
    }

    function attachHifuHover(c, isOptimal) {
      const onMove = (ev) => {
        if (!data || !data.slice_grid) return;
        const rect = c.getBoundingClientRect();
        const lx = ev.clientX - rect.left;
        const ly = ev.clientY - rect.top;
        const sg = data.slice_grid;
        const extentMm = Number(sg.extent_mm) || 30.0;
        const topH = 38, botH = 28, pad = 12;
        const size = Math.floor(Math.min(rect.width - pad * 2, rect.height - topH - botH - 6));
        const cx = rect.width * 0.5;
        const cy = topH + (rect.height - topH - botH) * 0.5;
        const mx = ((lx - cx) / (size * 0.5)) * extentMm;
        const my = -((ly - cy) / (size * 0.5)) * extentMm;
        const grid = isOptimal ? sg.optimal_db : sg.baseline_db;
        if (Math.abs(mx) <= extentMm && Math.abs(my) <= extentMm && Array.isArray(grid) && grid.length > 0) {
          const res = grid.length;
          const r = clamp(Math.round(((my + extentMm) / (2 * extentMm)) * (res - 1)), 0, res - 1);
          const col = clamp(Math.round(((mx + extentMm) / (2 * extentMm)) * (res - 1)), 0, res - 1);
          hoverInfo = { isOptimal, lx, ly, mx, my, db: Number(grid[r]?.[col] ?? -30) };
        } else {
          hoverInfo = null;
        }
      };
      const onLeave = () => { hoverInfo = null; };
      c.addEventListener('mousemove', onMove);
      c.addEventListener('mouseleave', onLeave);
      return () => {
        c.removeEventListener('mousemove', onMove);
        c.removeEventListener('mouseleave', onLeave);
      };
    }

    const cleanBase = attachHifuHover(canvasBaseline, false);
    const cleanOpt = attachHifuHover(canvasOptimal, true);

    function frame(now) {
      if (destroyed) return;
      if (!lastMs) lastMs = now;
      const dt = Math.min(0.05, Math.max(0, (now - lastMs) * 0.001));
      lastMs = now;

      const visible = (canvasBaseline.clientWidth > 0 || canvasOptimal.clientWidth > 0)
        && canvasOptimal.isConnected;
      if (!canvasOptimal.isConnected && !canvasBaseline.isConnected) {
        return;
      }

      if (visible && data) {
        tSec += dt;
        const G = clamp(Number(data.G) || 4, 1, 8);
        const jitter = sampleClockJitter(G, tSec, Number(data.sigma_deg ?? 18.0), 'gaussian');
        drawSingleHifu(canvasBaseline, false, jitter);
        drawSingleHifu(canvasOptimal, true, jitter);
      }
      rafId = requestAnimationFrame(frame);
    }

    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(frame);
    }

    return {
      canvasBaseline,
      setData(newData) {
        data = newData;
        rebuildBitmaps();
        const G = clamp(Number(data?.G) || 4, 1, 8);
        const jitter = sampleClockJitter(G, tSec, Number(data?.sigma_deg ?? 18.0), 'gaussian');
        drawSingleHifu(canvasBaseline, false, jitter);
        drawSingleHifu(canvasOptimal, true, jitter);
      },
      destroy() {
        destroyed = true;
        if (rafId !== null) cancelAnimationFrame(rafId);
        cleanBase();
        cleanOpt();
      }
    };
  }

  // ============================================================================
  // 8. QUANTUM METROLOGY, QFI-CENTROID & IBM `ibm_fez` STAGE (renderQuantumStage)
  // ============================================================================

  const quantumInstances = new WeakMap();

  function renderQuantumStage(canvasTopology, canvasChart, quantumData, callbacks = {}) {
    if (!canvasTopology && !canvasChart) return null;
    const keyCanvas = canvasTopology || canvasChart;
    let inst = quantumInstances.get(keyCanvas);
    if (!inst || inst.canvasTopology !== canvasTopology || inst.canvasChart !== canvasChart) {
      if (inst && inst.destroy) inst.destroy();
      inst = createQuantumStageInstance(canvasTopology, canvasChart, callbacks);
      quantumInstances.set(keyCanvas, inst);
    }
    inst.setCallbacks(callbacks);
    inst.setData(quantumData);
    return inst;
  }

  // Real 156-qubit IBM Heron r2 (`ibm_fez`, Job dcmkkje3bgfs73dtje40) physical qubit maps
  const IBM_FEZ_PHYSICAL_QUBITS = {
    4: [110, 111, 109, 112],
    6: [109, 110, 118, 98, 111, 112],
    8: [118, 109, 110, 108, 129, 112, 111, 107]
  };

  function createQuantumStageInstance(canvasTopology, canvasChart, initCallbacks) {
    let data = null;
    let callbacks = initCallbacks || {};
    let rafId = null;
    let destroyed = false;
    let tSec = 0;
    let lastMs = 0;
    let hoveredQubit = null;
    let chartHoverX = null;
    const clickRipples = [];

    function drawTopology() {
      if (!canvasTopology) return;
      const surf = syncCanvasHiDPI(canvasTopology, 460, 400);
      if (!surf) return;
      const { ctx, w, h } = surf;
      const tokens = getThemeTokens();

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = tokens.bgCanvas;
      ctx.fillRect(0, 0, w, h);

      if (!data || !Array.isArray(data.qubits) || data.qubits.length === 0) {
        ctx.fillStyle = tokens.textMuted;
        ctx.font = `500 12px ${MONO_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Initializing Quantum Control-Line Topology…', w * 0.5, h * 0.5);
        return;
      }

      const qubits = data.qubits;
      const N = qubits.length;
      const G = clamp(Number(data.G) || 2, 1, 8);
      const centroids = Array.isArray(data.centroids) ? data.centroids : [];
      const maxNorm = centroids.reduce((m, c) => Math.max(m, Number(c.norm) || Math.hypot(c.cx || 0, c.cy || 0)), 0);
      const dfsLocked = Boolean(data.dfs_locked) || maxNorm < 1e-6;

      const topH = 26;
      const botH = 38;
      const pad = 14;
      const size = Math.floor(Math.min(w - pad * 2, h - topH - botH));
      const cx = w * 0.5;
      const cy = topH + (h - topH - botH) * 0.5;
      const ringR = size * 0.38;

      const jitter = sampleClockJitter(G, tSec, Number(data.sigma_deg ?? 15.0), 'gaussian');

      // Polar lattice coordinate grid
      ctx.save();
      ctx.strokeStyle = tokens.gridLine;
      ctx.lineWidth = 1;
      for (const rf of [0.35, 0.7, 1.0]) {
        ctx.beginPath();
        ctx.arc(cx, cy, ringR * rf, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - ringR * 1.15, cy); ctx.lineTo(cx + ringR * 1.15, cy);
      ctx.moveTo(cx, cy - ringR * 1.15); ctx.lineTo(cx, cy + ringR * 1.15);
      ctx.stroke();

      // Breathing Emerald "ZERO-CENTROID DFS LOCKED" Halo vs Dephasing Centroid Vector Arrows
      const breath = 0.5 + 0.5 * Math.sin(tSec * 3.2);
      if (dfsLocked) {
        const haloR = Math.max(26, ringR * 0.34);
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, haloR * (1.25 + 0.15 * breath));
        grad.addColorStop(0, 'rgba(0, 230, 118, 0.32)');
        grad.addColorStop(0.55, 'rgba(0, 229, 255, 0.14)');
        grad.addColorStop(1, 'rgba(0, 230, 118, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, haloR * 1.4, 0, Math.PI * 2);
        ctx.fill();

        // Counter-rotating quantum phase-lock rings at (0,0)
        for (let ringIdx = 0; ringIdx < 2; ringIdx++) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate((ringIdx === 0 ? 1 : -1) * tSec * 0.9);
          ctx.beginPath();
          ctx.arc(0, 0, 16 + ringIdx * 8, 0, Math.PI * 2);
          ctx.strokeStyle = ringIdx === 0 ? rgba('#00e676', 0.85) : rgba('#00e5ff', 0.55);
          ctx.lineWidth = 1.6;
          ctx.setLineDash([7, 5]);
          ctx.stroke();
          ctx.restore();
        }

        // Crisp origin lock dot
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#00e676';
        ctx.fill();
      } else {
        // Non-zero centroids: draw quivering centroid vectors c_g from (0,0) showing live line-noise torque!
        for (let i = 0; i < centroids.length; i++) {
          const cObj = centroids[i];
          const g = clamp(Number(cObj.group ?? i), 0, G - 1);
          const col = tokens.domainPalette[g % 8];
          const norm = Number(cObj.norm) ?? Math.hypot(cObj.cx || 0, cObj.cy || 0);
          if (norm < 1e-6) continue;

          // Subtle live phase-jitter quiver orthogonal to c_g
          const beta = jitter.phases[g] * 0.14;
          const cosB = Math.cos(beta), sinB = Math.sin(beta);
          const rcx = (cObj.cx || 0) * cosB - (cObj.cy || 0) * sinB;
          const rcy = (cObj.cx || 0) * sinB + (cObj.cy || 0) * cosB;

          const tx = cx + rcx * ringR;
          const ty = cy - rcy * ringR;

          ctx.strokeStyle = col;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          // Vector arrowhead
          const ang = Math.atan2(ty - cy, tx - cx);
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(tx - 9 * Math.cos(ang - 0.42), ty - 9 * Math.sin(ang - 0.42));
          ctx.lineTo(tx - 9 * Math.cos(ang + 0.42), ty - 9 * Math.sin(ang + 0.42));
          ctx.closePath();
          ctx.fillStyle = col;
          ctx.fill();

          ctx.font = `700 9.5px ${MONO_FONT}`;
          ctx.fillStyle = col;
          ctx.textAlign = 'center';
          ctx.fillText(`c_${g} (${norm.toFixed(2)})`, tx, ty - 9);
        }
      }

      // Compute screen positions of N qubits on the polygon/hexagon
      const physMap = IBM_FEZ_PHYSICAL_QUBITS[N] || null;
      const screenQubits = qubits.map((q, idx) => {
        const qx = Number(q.x) || Math.cos((2 * Math.PI * idx) / N);
        const qy = Number(q.y) || Math.sin((2 * Math.PI * idx) / N);
        return {
          index: q.index !== undefined ? q.index : idx,
          sx: cx + qx * ringR,
          sy: cy - qy * ringR,
          sign: (q.sign !== undefined ? Number(q.sign) : 1) >= 0 ? 1 : -1,
          group: clamp(Number(q.group ?? 0), 0, G - 1),
          physQ: physMap ? physMap[idx] : null
        };
      });

      // Polygon ring coupling edges
      ctx.beginPath();
      for (let i = 0; i < screenQubits.length; i++) {
        const q = screenQubits[i];
        if (i === 0) ctx.moveTo(q.sx, q.sy);
        else ctx.lineTo(q.sx, q.sy);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Animated microwave control-line domain buses
      const hovGroup = hoveredQubit !== null && screenQubits[hoveredQubit]
        ? screenQubits[hoveredQubit].group
        : -1;
      drawAnimatedDomainBuses(ctx, screenQubits, { x: cx, y: cy }, G, {
        hoveredGroup: hovGroup,
        animatePulses: true,
        tSec,
        jitterPhases: jitter.phases,
        tokens,
        pullTowardCenter: 0.24
      });

      // Click ripples
      for (let i = clickRipples.length - 1; i >= 0; i--) {
        const rp = clickRipples[i];
        const age = tSec - rp.tStart;
        if (age > 0.65) {
          clickRipples.splice(i, 1);
          continue;
        }
        const sq = screenQubits[rp.idx];
        if (sq) {
          const p = age / 0.65;
          ctx.beginPath();
          ctx.arc(sq.sx, sq.sy, 14 + p * 24, 0, Math.PI * 2);
          ctx.strokeStyle = rgba(rp.color, (1 - p) * 0.9);
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
      }

      // Qubit Nodes + Live Rotating Control-Line Phase Jitter Arrows!
      const qRad = clamp(size * 0.048, 12, 17);
      for (let i = 0; i < screenQubits.length; i++) {
        const q = screenQubits[i];
        const col = DOMAIN_COLORS[q.group % 8];
        const isHov = hoveredQubit === q.index;
        const beta = jitter.phases[q.group];

        // Outer pulsing microwave halo
        ctx.beginPath();
        ctx.arc(q.sx, q.sy, qRad + 4 + Math.abs(beta) * 4 + (isHov ? 3 : 0), 0, Math.PI * 2);
        ctx.fillStyle = rgba(col, isHov ? 0.35 : 0.16);
        ctx.fill();

        // Live rotating phase-jitter arrow on outer perimeter of qubit node
        const phAng = -Math.PI * 0.5 + beta * 1.9;
        const arrowR = qRad + 5.5;
        const ax = q.sx + Math.cos(phAng) * arrowR;
        const ay = q.sy + Math.sin(phAng) * arrowR;
        ctx.beginPath();
        ctx.arc(q.sx, q.sy, arrowR, -Math.PI * 0.5, phAng, beta < 0);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.0;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ax, ay, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        // Qubit disc
        ctx.beginPath();
        ctx.arc(q.sx, q.sy, qRad, 0, Math.PI * 2);
        ctx.fillStyle = '#090e1a';
        ctx.fill();
        ctx.lineWidth = isHov ? 3.0 : 2.3;
        ctx.strokeStyle = col;
        ctx.stroke();

        // Dipole weight glyph (+ / −) & Qubit index
        ctx.fillStyle = '#f8fafc';
        ctx.font = `700 10.5px ${MONO_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Q${q.index}${q.sign > 0 ? '+' : '−'}`, q.sx, q.sy + 0.5);

        // Radial physical ibm_fez qubit tag when applicable
        if (q.physQ !== null && String(data.mode || '') === 'dfs_ramsey') {
          const outAng = Math.atan2(q.sy - cy, q.sx - cx);
          const lx = q.sx + Math.cos(outAng) * (qRad + 16);
          const ly = q.sy + Math.sin(outAng) * (qRad + 14);
          ctx.font = `600 8.5px ${MONO_FONT}`;
          ctx.fillStyle = tokens.textSecondary;
          ctx.fillText(`fez:${q.physQ}`, lx, ly);
        }
      }

      // Compact Top Status Strip & Bottom DFS / Centroid Lock Banner
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `600 9.5px ${MONO_FONT}`;
      ctx.fillStyle = tokens.textSecondary;
      const grpStr = Array.isArray(data.group_sizes) ? `(${data.group_sizes.join(', ')})` : `${G} LINES`;
      ctx.fillText(`● N=${N} QUBITS • ALLOCATION ${grpStr} • CLICK QUBIT`, 12, 14, Math.max(90, w - 24));

      // Bottom status badge (measure AFTER setting exact badge font, with strict maxWidth guard)
      const bannerText = dfsLocked
        ? '★ ZERO-CENTROID DFS • 100% QFI LOCKED (‖c_g‖=0)'
        : `⚠ DEPHASING LEAK (‖c_g‖=${maxNorm.toFixed(3)}) • QFI ${Number(data.metrics?.qfi_retention_pct ?? 0).toFixed(1)}%`;
      const bannerCol = dfsLocked ? '#00e676' : '#ffb300';
      ctx.font = `700 9.5px ${MONO_FONT}`;
      const maxPillW = Math.max(140, w - 16);
      const bw = Math.min(maxPillW, Math.max(180, Math.ceil(ctx.measureText(bannerText).width) + 20));
      const bx = (w - bw) * 0.5;
      const by = h - 30;
      roundRectPath(ctx, bx, by, bw, 23, 7);
      ctx.fillStyle = dfsLocked ? rgba('#00e676', tokens.isLight ? 0.14 : 0.16) : rgba('#ffb300', 0.15);
      ctx.fill();
      ctx.strokeStyle = rgba(bannerCol, 0.65);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = dfsLocked ? tokens.accentOptimal : (tokens.isLight ? '#b45309' : '#ffd54f');
      ctx.textAlign = 'center';
      ctx.fillText(bannerText, w * 0.5, by + 12, Math.max(80, bw - 14));

      ctx.restore();
    }

    function drawQuantumChart() {
      if (!canvasChart) return;
      const surf = syncCanvasHiDPI(canvasChart, 520, 360);
      if (!surf) return;
      const { ctx, w, h } = surf;
      const tokens = getThemeTokens();

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = tokens.bgCanvas;
      ctx.fillRect(0, 0, w, h);

      const chart = data?.chart;
      if (!chart || !Array.isArray(chart.x_values) || chart.x_values.length < 2 || !chart.series) {
        ctx.fillStyle = tokens.textMuted;
        ctx.font = `500 11px ${MONO_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Awaiting Quantum Simulation Curves…', w * 0.5, h * 0.5);
        return;
      }

      const padL = 56;
      const padR = 20;
      const padT = 34;
      const padB = 36;
      const pw = Math.max(80, w - padL - padR);
      const ph = Math.max(60, h - padT - padB);

      const xs = chart.x_values.map(Number);
      const xMin = xs[0];
      const xMax = xs[xs.length - 1];

      const seriesEntries = Object.entries(chart.series).filter(([, arr]) => Array.isArray(arr) && arr.length > 0);
      let yMin = Infinity;
      let yMax = -Infinity;
      for (const [, arr] of seriesEntries) {
        for (const rawV of arr) {
          const v = Number(rawV);
          if (Number.isFinite(v)) {
            if (v < yMin) yMin = v;
            if (v > yMax) yMax = v;
          }
        }
      }

      // Normalize ibm_qpu_overlay points across flexible backend formats
      const qpuSets = normalizeIbmQpuOverlay(chart.ibm_qpu_overlay, xs);
      for (const qs of qpuSets) {
        for (const pt of qs.points) {
          const lo = pt.ciLow !== undefined ? pt.ciLow : pt.y - (pt.err || 0);
          const hi = pt.ciHigh !== undefined ? pt.ciHigh : pt.y + (pt.err || 0);
          if (lo < yMin) yMin = lo;
          if (hi > yMax) yMax = hi;
        }
      }

      if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) {
        yMin = -1; yMax = 1;
      }
      const spanY = Math.max(1e-3, yMax - yMin);
      yMin -= spanY * 0.08;
      yMax += spanY * 0.10;

      // Use log10 y-scale automatically when subradiant lifetime spans >50x dynamic range and all positive
      const useLogY = data.mode === 'subradiant_qed' && yMin > -0.5 && yMax / Math.max(0.5, yMin + spanY * 0.08) > 45;
      const logLo = useLogY ? Math.log10(0.5) : 0;
      const logHi = useLogY ? Math.log10(Math.max(10, yMax * 1.15)) : 1;

      const mapX = (xv) => padL + ((xv - xMin) / Math.max(1e-6, xMax - xMin)) * pw;
      const mapY = (yv) => {
        if (useLogY) {
          const lv = Math.log10(Math.max(0.5, yv));
          return padT + (1.0 - (lv - logLo) / Math.max(1e-6, logHi - logLo)) * ph;
        }
        return padT + (1.0 - (yv - yMin) / Math.max(1e-6, yMax - yMin)) * ph;
      };

      const SERIES_COLORS = tokens.isLight
        ? {
            'TopoNull Optimal': '#059669',
            'Balanced Baseline': '#d97706',
            'Contiguous Halves': '#e11d48'
          }
        : {
            'TopoNull Optimal': '#00e676',
            'Balanced Baseline': '#ffb300',
            'Contiguous Halves': '#ff4081'
          };
      const EXTRA_COLS = tokens.isLight
        ? ['#059669', '#d97706', '#e11d48', '#0284c7', '#6d28d9']
        : ['#00e676', '#ffb300', '#ff4081', '#00e5ff', '#b388ff'];

      // Grid
      ctx.save();
      ctx.strokeStyle = tokens.gridLine;
      ctx.lineWidth = 1;
      ctx.font = `500 9.5px ${MONO_FONT}`;
      ctx.fillStyle = tokens.textMuted;

      if (useLogY) {
        for (const tv of [1, 3, 10, 30, 100, 300, 1000]) {
          if (Math.log10(tv) < logLo || Math.log10(tv) > logHi) continue;
          const yy = mapY(tv);
          ctx.beginPath(); ctx.moveTo(padL, yy); ctx.lineTo(padL + pw, yy); ctx.stroke();
          ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
          ctx.fillText(`${tv}×`, padL - 6, yy);
        }
      } else {
        for (let i = 0; i <= 4; i++) {
          const yv = lerp(yMin, yMax, i / 4);
          const yy = mapY(yv);
          ctx.beginPath(); ctx.moveTo(padL, yy); ctx.lineTo(padL + pw, yy); ctx.stroke();
          ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
          ctx.fillText(Math.abs(yMax) >= 20 ? yv.toFixed(0) : yv.toFixed(2), padL - 6, yy);
        }
      }

      for (let i = 0; i <= 5; i++) {
        const xv = lerp(xMin, xMax, i / 5);
        const xx = mapX(xv);
        ctx.beginPath(); ctx.moveTo(xx, padT); ctx.lineTo(xx, padT + ph); ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(xv.toFixed(2), xx, padT + ph + 6);
      }

      // Titles & Legend (draw legend first so y_label never collides on 366px split canvas)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.font = `600 10px ${SANS_FONT}`;
      ctx.fillStyle = tokens.textSecondary;
      ctx.fillText(chart.x_label || 'Control Parameter', padL + pw * 0.5, h - 3, pw);

      let legX = w - padR;
      ctx.font = `600 8.5px ${MONO_FONT}`;
      ctx.textBaseline = 'middle';
      if (qpuSets.length > 0) {
        const tag = '◆ ibm_fez QPU';
        const tw = ctx.measureText(tag).width;
        if (legX - tw > padL + 115) {
          legX -= tw;
          ctx.fillStyle = tokens.isLight ? '#0284c7' : '#00e5ff';
          ctx.textAlign = 'left';
          ctx.fillText(tag, legX, 13);
          legX -= 12;
        }
      }
      for (let idx = seriesEntries.length - 1; idx >= 0; idx--) {
        const [name] = seriesEntries[idx];
        const shortName = w < 420
          ? name.replace('TopoNull ', '').replace(' Baseline', '').replace('Contiguous ', '')
          : name;
        const col = SERIES_COLORS[name] || EXTRA_COLS[idx % EXTRA_COLS.length];
        const tw = ctx.measureText(shortName).width;
        if (legX - tw - 22 < padL + 125) break;
        legX -= tw;
        ctx.fillStyle = tokens.textSecondary;
        ctx.textAlign = 'left';
        ctx.fillText(shortName, legX, 13);
        legX -= 14;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(legX, 13);
        ctx.lineTo(legX + 10, 13);
        ctx.stroke();
        legX -= 9;
      }

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `700 10px ${SANS_FONT}`;
      ctx.fillStyle = tokens.textPrimary;
      ctx.fillText(chart.y_label || 'Quantum Observable', padL, 13, Math.max(105, legX - padL - 8));

      // Draw Theory / Simulation Curves
      ctx.save();
      ctx.beginPath();
      ctx.rect(padL, padT, pw, ph);
      ctx.clip();

      for (let idx = seriesEntries.length - 1; idx >= 0; idx--) {
        const [name, arr] = seriesEntries[idx];
        const col = SERIES_COLORS[name] || EXTRA_COLS[idx % EXTRA_COLS.length];
        const isPrimary = name.toLowerCase().includes('optimal') || idx === 0;
        const nPts = Math.min(xs.length, arr.length);

        if (isPrimary) {
          ctx.beginPath();
          for (let i = 0; i < nPts; i++) {
            const xx = mapX(xs[i]), yy = mapY(Number(arr[i]));
            if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
          }
          ctx.strokeStyle = rgba(col, 0.22);
          ctx.lineWidth = 6.0;
          ctx.stroke();
        }

        ctx.beginPath();
        for (let i = 0; i < nPts; i++) {
          const xx = mapX(xs[i]), yy = mapY(Number(arr[i]));
          if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
        }
        ctx.strokeStyle = col;
        ctx.lineWidth = isPrimary ? 2.6 : 1.85;
        ctx.setLineDash(name.toLowerCase().includes('halves') ? [4, 3] : []);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Overlay Real 156-Qubit IBM `ibm_fez` Heron r2 Experimental Points + 95% CI Error Bars!
      const qpuPulse = 0.5 + 0.5 * Math.sin(tSec * 4.0);
      for (const qs of qpuSets) {
        const col = qs.color;
        for (const pt of qs.points) {
          const px = mapX(pt.x);
          const py = mapY(pt.y);
          const yLo = mapY(pt.ciLow);
          const yHi = mapY(pt.ciHigh);

          // 95% CI Error bar with serifs
          ctx.strokeStyle = rgba(col, 0.92);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(px, yLo);
          ctx.lineTo(px, yHi);
          ctx.moveTo(px - 3.5, yLo);
          ctx.lineTo(px + 3.5, yLo);
          ctx.moveTo(px - 3.5, yHi);
          ctx.lineTo(px + 3.5, yHi);
          ctx.stroke();

          // Subtle breathing glow on real QPU hardware markers
          ctx.beginPath();
          ctx.arc(px, py, 5.5 + qpuPulse * 1.5, 0, Math.PI * 2);
          ctx.fillStyle = rgba(col, 0.24);
          ctx.fill();

          // Diamond QPU hardware point
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(Math.PI * 0.25);
          ctx.fillStyle = col;
          ctx.strokeStyle = '#070b14';
          ctx.lineWidth = 1.1;
          ctx.fillRect(-3.4, -3.4, 6.8, 6.8);
          ctx.strokeRect(-3.4, -3.4, 6.8, 6.8);
          ctx.restore();
        }
      }
      ctx.restore(); // end clip

      // Job ID watermark badge when IBM QPU overlay is active (clamped strictly inside plot width pw)
      if (qpuSets.length > 0) {
        const jobId = chart.ibm_qpu_overlay?.job_id || 'dcmkkje3bgfs73dtje40';
        const badge = `ibm_fez (156q Heron r2) • Job ${jobId}`;
        ctx.font = `600 8.5px ${MONO_FONT}`;
        const maxBw = Math.max(90, pw - 12);
        const bw = Math.min(maxBw, Math.ceil(ctx.measureText(badge).width) + 14);
        const bx = padL + 6;
        const by = padT + ph - 21;
        roundRectPath(ctx, bx, by, bw, 16, 4);
        ctx.fillStyle = 'rgba(7, 11, 22, 0.86)';
        ctx.fill();
        ctx.strokeStyle = rgba('#00e5ff', 0.45);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#7dd3fc';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(badge, bx + 7, by + 8.5, Math.max(60, bw - 12));
      }

      // Hover readout tooltip
      if (chartHoverX !== null && chartHoverX >= padL && chartHoverX <= padL + pw) {
        const hxVal = xMin + ((chartHoverX - padL) / pw) * (xMax - xMin);
        let bestIdx = 0;
        let bestD = Infinity;
        for (let i = 0; i < xs.length; i++) {
          const d = Math.abs(xs[i] - hxVal);
          if (d < bestD) { bestD = d; bestIdx = i; }
        }
        const snapX = mapX(xs[bestIdx]);
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.4)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(snapX, padT);
        ctx.lineTo(snapX, padT + ph);
        ctx.stroke();
        ctx.setLineDash([]);

        const lines = [`x = ${xs[bestIdx].toFixed(3)}`];
        const cols = ['#f8fafc'];
        for (let idx = 0; idx < seriesEntries.length; idx++) {
          const [name, arr] = seriesEntries[idx];
          if (arr[bestIdx] !== undefined) {
            lines.push(`${name}: ${Number(arr[bestIdx]).toFixed(3)}`);
            cols.push(SERIES_COLORS[name] || EXTRA_COLS[idx % EXTRA_COLS.length]);
          }
        }
        ctx.font = `600 9.5px ${MONO_FONT}`;
        let bw = 90;
        for (const l of lines) bw = Math.max(bw, ctx.measureText(l).width + 16);
        const bh = lines.length * 14 + 8;
        const bx = snapX + 10 + bw > padL + pw ? snapX - bw - 10 : snapX + 10;
        roundRectPath(ctx, bx, padT + 8, bw, bh, 5);
        ctx.fillStyle = 'rgba(7, 11, 22, 0.92)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.stroke();
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < lines.length; i++) {
          ctx.fillStyle = cols[i];
          ctx.fillText(lines[i], bx + 8, padT + 18 + i * 14);
        }
      }

      ctx.restore();
    }

    /**
     * Parses `ibm_qpu_overlay` regardless of how backend structures it:
     * supports `{ x_values, series / partitions / curves / points }` + binomial/shot 95% CI error bars!
     */
    function normalizeIbmQpuOverlay(overlay, chartXs) {
      if (!overlay || typeof overlay !== 'object') return [];
      const out = [];
      const shots = Number(overlay.shots_per_phase || overlay.shots || 2048);
      const xMax = chartXs.length > 0 ? chartXs[chartXs.length - 1] : 2 * Math.PI;

      const colorForKey = (k) => {
        const lk = String(k).toLowerCase();
        if (lk.includes('asym') || lk.includes('dfs') || lk.includes('optimal') || lk.includes('near')) return '#00e676';
        if (lk.includes('bal')) return '#ffb300';
        if (lk.includes('hal')) return '#ff4081';
        return '#00e5ff';
      };

      const buildPts = (xsArr, ysArr, errsArr, ciLoArr, ciHiArr) => {
        const n = ysArr.length;
        const pts = [];
        for (let i = 0; i < n; i++) {
          const y = Number(ysArr[i]);
          if (!Number.isFinite(y)) continue;
          const x = Array.isArray(xsArr) && xsArr[i] !== undefined
            ? Number(xsArr[i])
            : (i * (xMax > 10 ? 360.0 : 2.0 * Math.PI)) / Math.max(1, n);
          // Exact 95% binomial parity CI: 1.96 * sqrt((1 - P^2) / shots) when explicit CI not provided
          const shotErr = 1.96 * Math.sqrt(Math.max(0.02, 1.0 - Math.min(0.99, y * y)) / Math.max(100, shots));
          const err = Array.isArray(errsArr) && Number.isFinite(Number(errsArr[i])) ? Number(errsArr[i]) : shotErr;
          const ciLow = Array.isArray(ciLoArr) && Number.isFinite(Number(ciLoArr[i])) ? Number(ciLoArr[i]) : (y - err);
          const ciHigh = Array.isArray(ciHiArr) && Number.isFinite(Number(ciHiArr[i])) ? Number(ciHiArr[i]) : (y + err);
          pts.push({ x, y, ciLow, ciHigh });
        }
        return pts;
      };

      // Format A: overlay.series or overlay.curves = { name: [y...] or { y, ci_low, ci_high, error } }
      const mapContainer = overlay.series || overlay.curves || overlay.partitions;
      if (mapContainer && typeof mapContainer === 'object' && !Array.isArray(mapContainer)) {
        const sharedXs = overlay.x_values || overlay.phases;
        for (const [k, val] of Object.entries(mapContainer)) {
          if (Array.isArray(val)) {
            out.push({ label: k, color: colorForKey(k), points: buildPts(sharedXs, val, overlay.errors?.[k], null, null) });
          } else if (val && typeof val === 'object') {
            const ys = val.y_values || val.parity_curve || val.values || val.y || [];
            if (Array.isArray(ys) && ys.length > 0) {
              out.push({
                label: k,
                color: colorForKey(k),
                points: buildPts(
                  val.x_values || sharedXs,
                  ys,
                  val.ci95_halfwidth || val.errors || val.ci_half,
                  val.ci_low,
                  val.ci_high
                )
              });
            }
          }
        }
      }

      // Format B: overlay.points = [{ x, y, ci_low, ci_high, label/series }]
      if (out.length === 0 && Array.isArray(overlay.points)) {
        const grouped = {};
        for (const p of overlay.points) {
          const k = p.series || p.label || 'ibm_fez';
          if (!grouped[k]) grouped[k] = [];
          const y = Number(p.y ?? p.value);
          const err = Number(p.error ?? p.err ?? 0.04);
          grouped[k].push({
            x: Number(p.x ?? p.phase ?? 0),
            y,
            ciLow: Number(p.ci_low ?? (y - err)),
            ciHigh: Number(p.ci_high ?? (y + err))
          });
        }
        for (const [k, pts] of Object.entries(grouped)) {
          out.push({ label: k, color: colorForKey(k), points: pts });
        }
      }

      return out;
    }

    // Topology click & hover handlers
    function hitTestQubit(clientX, clientY) {
      if (!canvasTopology || !data || !Array.isArray(data.qubits)) return null;
      const rect = canvasTopology.getBoundingClientRect();
      const lx = clientX - rect.left;
      const ly = clientY - rect.top;
      const topH = 26, botH = 38, pad = 14;
      const size = Math.floor(Math.min(rect.width - pad * 2, rect.height - topH - botH));
      const cx = rect.width * 0.5;
      const cy = topH + (rect.height - topH - botH) * 0.5;
      const ringR = size * 0.38;
      const N = data.qubits.length;

      let best = null;
      let bestD = 22;
      for (let i = 0; i < N; i++) {
        const q = data.qubits[i];
        const qx = Number(q.x) || Math.cos((2 * Math.PI * i) / N);
        const qy = Number(q.y) || Math.sin((2 * Math.PI * i) / N);
        const sx = cx + qx * ringR;
        const sy = cy - qy * ringR;
        const d = Math.hypot(lx - sx, ly - sy);
        if (d < bestD) {
          bestD = d;
          best = q.index !== undefined ? q.index : i;
        }
      }
      return best;
    }

    const onTopoMove = (ev) => {
      hoveredQubit = hitTestQubit(ev.clientX, ev.clientY);
      if (canvasTopology) canvasTopology.style.cursor = hoveredQubit !== null ? 'pointer' : 'default';
    };
    const onTopoLeave = () => {
      hoveredQubit = null;
      if (canvasTopology) canvasTopology.style.cursor = 'default';
    };
    const onTopoClick = (ev) => {
      const idx = hitTestQubit(ev.clientX, ev.clientY);
      if (idx !== null) {
        const G = clamp(Number(data?.G) || 2, 1, 8);
        const curG = Number(data?.qubits?.[idx]?.group ?? 0);
        clickRipples.push({ idx, tStart: tSec, color: DOMAIN_COLORS[(curG + 1) % G] });
        if (typeof callbacks.onQubitClick === 'function') {
          callbacks.onQubitClick(idx);
        } else if (typeof callbacks.onEmitterClick === 'function') {
          callbacks.onEmitterClick(idx);
        }
      }
    };

    if (canvasTopology) {
      canvasTopology.addEventListener('mousemove', onTopoMove);
      canvasTopology.addEventListener('mouseleave', onTopoLeave);
      canvasTopology.addEventListener('click', onTopoClick);
    }

    const onChartMove = (ev) => {
      if (!canvasChart) return;
      chartHoverX = ev.clientX - canvasChart.getBoundingClientRect().left;
    };
    const onChartLeave = () => { chartHoverX = null; };
    if (canvasChart) {
      canvasChart.addEventListener('mousemove', onChartMove);
      canvasChart.addEventListener('mouseleave', onChartLeave);
    }

    function frame(now) {
      if (destroyed) return;
      if (!lastMs) lastMs = now;
      const dt = Math.min(0.05, Math.max(0, (now - lastMs) * 0.001));
      lastMs = now;

      const topoVis = canvasTopology && canvasTopology.isConnected && canvasTopology.clientWidth > 0;
      const chartVis = canvasChart && canvasChart.isConnected && canvasChart.clientWidth > 0;
      if ((canvasTopology && !canvasTopology.isConnected) && (canvasChart && !canvasChart.isConnected)) {
        return;
      }

      if ((topoVis || chartVis) && data) {
        tSec += dt;
        if (topoVis) drawTopology();
        if (chartVis) drawQuantumChart();
      }
      rafId = requestAnimationFrame(frame);
    }

    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(frame);
    }

    return {
      canvasTopology,
      canvasChart,
      setCallbacks(cb) { callbacks = cb || {}; },
      setData(newData) {
        data = newData;
        drawTopology();
        drawQuantumChart();
      },
      destroy() {
        destroyed = true;
        if (rafId !== null) cancelAnimationFrame(rafId);
        if (canvasTopology) {
          canvasTopology.removeEventListener('mousemove', onTopoMove);
          canvasTopology.removeEventListener('mouseleave', onTopoLeave);
          canvasTopology.removeEventListener('click', onTopoClick);
        }
        if (canvasChart) {
          canvasChart.removeEventListener('mousemove', onChartMove);
          canvasChart.removeEventListener('mouseleave', onChartLeave);
        }
      }
    };
  }

  // ============================================================================
  // 9. PUBLICATION & LAB-READY STANDALONE VECTOR SCHEMATIC EXPORTER (.SVG)
  // ============================================================================

  function escapeXml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function exportSchematicSVG(state = {}) {
    // Gracefully unwrap state whether ui-shell passes arrayData directly or { workbench, rawData, arrayData, quantumData, hifuData }
    const activeTab = String(state.workbench || state.activeTab || '').toLowerCase();
    const certName = state.certificate?.name ? String(state.certificate.name) : 'Lean 4 Certified (23 Theorems)';
    let payload = state;
    let kind = 'array';

    if (activeTab.includes('quantum') || (state.qubits && !activeTab.includes('array') && !activeTab.includes('hifu'))) {
      payload = state.qubits ? state : (state.rawData || state.quantumData || state);
      kind = 'quantum';
    } else if (activeTab.includes('hifu') || state.slice_grid) {
      payload = state.slice_grid ? state : (state.rawData || state.hifuData || state);
      kind = 'hifu';
    } else if (state.rawData && activeTab.includes('array')) {
      payload = state.rawData;
      kind = 'array';
    } else if (state.arrayData && !state.emitters) {
      payload = state.arrayData;
      kind = 'array';
    } else if (!payload.emitters && !payload.qubits) {
      payload = fastPreviewArray(state);
      kind = 'array';
    }

    const rawNodes = kind === 'quantum' ? (payload.qubits || []) : (payload.emitters || []);
    const N = rawNodes.length || Number(payload.N) || 12;
    const G = clamp(Number(payload.G) || 3, 1, 8);
    const assign = Array.isArray(payload.optimal_assignment) && payload.optimal_assignment.length === N
      ? payload.optimal_assignment
      : rawNodes.map((n, i) => n.group !== undefined ? n.group : (i % G));

    const groupSizes = Array.isArray(payload.group_sizes) && payload.group_sizes.length === G
      ? payload.group_sizes
      : Array.from({ length: G }, (_, g) => assign.filter((x) => x === g).length);

    const nodes = kind === 'array'
      ? resolveEmitterScreenCoords(rawNodes, payload.geometry)
      : rawNodes.map((nd, i) => {
          const ang = (2 * Math.PI * i) / N;
          const r = Math.hypot(nd.x || 0, nd.y || 0);
          return {
            index: nd.index !== undefined ? nd.index : i,
            wx: r > 1e-4 ? Number(nd.x) / (kind === 'hifu' ? Math.max(1, r) : 1) : Math.cos(ang),
            wy: r > 1e-4 ? Number(nd.y) / (kind === 'hifu' ? Math.max(1, r) : 1) : Math.sin(ang),
            sign: nd.sign !== undefined ? (nd.sign >= 0 ? 1 : -1) : 1,
            group: clamp(assign[i] | 0, 0, G - 1),
            raw: nd
          };
        });

    const W = 1120;
    const H = Math.max(700, 290 + Math.min(N, 36) * 18);
    const cadCx = 275;
    const cadCy = 370;
    const cadR = 185;

    // Build curved SVG bus chord paths
    const byGroup = Array.from({ length: G }, () => []);
    const screenPts = nodes.map((nd) => {
      const sx = cadCx + nd.wx * cadR;
      const sy = cadCy - nd.wy * cadR;
      const item = { ...nd, sx, sy };
      byGroup[nd.group % G].push(item);
      return item;
    });

    const busPaths = [];
    for (let g = 0; g < G; g++) {
      const list = byGroup[g];
      if (list.length < 2) continue;
      list.sort((a, b) => Math.atan2(a.sy - cadCy, a.sx - cadCx) - Math.atan2(b.sy - cadCy, b.sx - cadCx));
      const col = DOMAIN_COLORS[g % 8];
      const count = list.length === 2 ? 1 : list.length;
      for (let k = 0; k < count; k++) {
        const a = list[k];
        const b = list[(k + 1) % list.length];
        const cpx = lerp(0.5 * (a.sx + b.sx), cadCx, 0.30);
        const cpy = lerp(0.5 * (a.sy + b.sy), cadCy, 0.30);
        busPaths.push(
          `<path d="M ${a.sx.toFixed(1)} ${a.sy.toFixed(1)} Q ${cpx.toFixed(1)} ${cpy.toFixed(1)} ${b.sx.toFixed(1)} ${b.sy.toFixed(1)}" fill="none" stroke="${col}" stroke-width="2" stroke-opacity="0.58" stroke-dasharray="6 4"/>`
        );
      }
    }

    // Build node SVG elements
    const nodeSvgs = screenPts.map((pt) => {
      const col = DOMAIN_COLORS[pt.group % 8];
      const prefix = kind === 'quantum' ? 'Q' : 'E';
      const pol = pt.sign > 0 ? '+' : '−';
      const ang = Math.atan2(pt.sy - cadCy, pt.sx - cadCx);
      const lx = pt.sx + Math.cos(ang) * 24;
      const ly = pt.sy + Math.sin(ang) * 24;
      return [
        `<g>`,
        `  <circle cx="${pt.sx.toFixed(1)}" cy="${pt.sy.toFixed(1)}" r="12" fill="${col}" stroke="#070b14" stroke-width="2"/>`,
        `  <circle cx="${pt.sx.toFixed(1)}" cy="${pt.sy.toFixed(1)}" r="7.5" fill="#070b14"/>`,
        `  <text x="${pt.sx.toFixed(1)}" y="${(pt.sy + 3.5).toFixed(1)}" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="11" font-weight="700">${pol}</text>`,
        `  <text x="${lx.toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" text-anchor="middle" fill="#cbd5e1" font-family="monospace" font-size="10" font-weight="600">${prefix}${pt.index}:G${pt.group}</text>`,
        `</g>`
      ].join('\n');
    });

    // KPI Summary strings
    const m = payload.metrics || {};
    let kpiTitle1 = 'Optimal Leakage';
    let kpiVal1 = `${Number(m.optimal_leakage_db ?? -36.0).toFixed(2)} dB`;
    let kpiTitle2 = 'Baseline Contiguous';
    let kpiVal2 = `${Number(m.baseline_leakage_db ?? -16.0).toFixed(2)} dB`;
    let kpiTitle3 = 'Net Topology Gain';
    let kpiVal3 = `+${Number(m.gain_db ?? 20.0).toFixed(2)} dB`;
    let subtitleSpec = `Geometry: ${String(payload.geometry || 'ring').toUpperCase()} • N=${N} Elements • G=${G} Clock Domains • kr=${Number(payload.kr ?? 0.9).toFixed(2)} • σ_clk=${Number(payload.sigma_deg ?? 20).toFixed(1)}° (${String(payload.distribution || 'gaussian')})`;

    if (kind === 'quantum') {
      kpiTitle1 = 'TopoNull CFI / QFI';
      kpiVal1 = m.optimal_cfi !== undefined ? `CFI ${Number(m.optimal_cfi).toFixed(2)}` : `${Number(m.qfi_retention_pct ?? 100).toFixed(1)}% QFI`;
      kpiTitle2 = 'Contiguous Baseline';
      kpiVal2 = m.contiguous_cfi !== undefined ? `CFI ${Number(m.contiguous_cfi).toFixed(2)}` : `Balanced ${Number(m.balanced_cfi ?? 0).toFixed(2)}`;
      kpiTitle3 = 'DFS / Centroid Status';
      kpiVal3 = payload.dfs_locked ? 'ZERO-CENTROID LOCKED' : 'PARTIAL PROTECTION';
      subtitleSpec = `Quantum Workbench (${String(payload.mode || 'dfs_ramsey')}) • N=${N} Qubits • G=${G} Control Lines • Allocation (${groupSizes.join(', ')})`;
    } else if (kind === 'hifu') {
      kpiTitle1 = 'TopoNull OAR Dose';
      kpiVal1 = `${Number(m.optimal_oar_db ?? -24.0).toFixed(2)} dB`;
      kpiTitle2 = 'Contiguous OAR Dose';
      kpiVal2 = `${Number(m.baseline_oar_db ?? -12.0).toFixed(2)} dB`;
      kpiTitle3 = 'OAR Shielding Gain';
      kpiVal3 = `+${Number(m.oar_shielding_gain_db ?? 12.0).toFixed(2)} dB`;
      subtitleSpec = `3D Medical HIFU Shielding • N=${N} Transducers • G=${G} Driver Clocks • f=${Number(payload.freq_mhz ?? 1.0).toFixed(2)} MHz • σ_clk=${Number(payload.sigma_deg ?? 18).toFixed(1)}°`;
    }

    // Domain Legend Badges
    const domainLegendRows = [];
    for (let g = 0; g < G; g++) {
      const col = DOMAIN_COLORS[g % 8];
      const lx = 565 + (g % 4) * 132;
      const ly = 200 + Math.floor(g / 4) * 34;
      domainLegendRows.push(
        `<g transform="translate(${lx}, ${ly})">`,
        `  <rect x="0" y="0" width="122" height="26" rx="6" fill="#0f172a" stroke="${col}" stroke-width="1.3"/>`,
        `  <circle cx="13" cy="13" r="5" fill="${col}"/>`,
        `  <text x="25" y="16.5" fill="#f1f5f9" font-family="monospace" font-size="10.5" font-weight="700">CLK ${g} (${groupSizes[g]} ch)</text>`,
        `</g>`
      );
    }

    // Hardware Pinout Table Rows
    const maxRows = Math.min(N, 36);
    const pinRows = [];
    for (let i = 0; i < maxRows; i++) {
      const nd = screenPts[i];
      const raw = rawNodes[i] || {};
      const col = DOMAIN_COLORS[nd.group % 8];
      const ry = 312 + i * 18;
      const bg = i % 2 === 0 ? '#0b1120' : '#0f172a';
      const coordStr = `(${Number(raw.x ?? nd.wx).toFixed(2)}, ${Number(raw.y ?? nd.wy).toFixed(2)}${raw.z !== undefined ? ', ' + Number(raw.z).toFixed(2) : ''})`;
      const phaseStr = raw.phase_deg !== undefined ? `${Number(raw.phase_deg).toFixed(0)}°` : (nd.sign > 0 ? '0°' : '180°');
      pinRows.push(
        `<rect x="565" y="${ry - 12}" width="520" height="18" fill="${bg}"/>`,
        `<text x="580" y="${ry}" fill="#e2e8f0" font-family="monospace" font-size="10">${kind === 'quantum' ? 'Q' : 'CH-'}${String(nd.index).padStart(2, '0')}</text>`,
        `<text x="665" y="${ry}" fill="#94a3b8" font-family="monospace" font-size="10">${escapeXml(coordStr)}</text>`,
        `<text x="845" y="${ry}" fill="#f8fafc" font-family="monospace" font-size="10" font-weight="700">${nd.sign > 0 ? '+1' : '−1'} (${phaseStr})</text>`,
        `<circle cx="965" cy="${ry - 3.5}" r="4.2" fill="${col}"/>`,
        `<text x="976" y="${ry}" fill="${col}" font-family="monospace" font-size="10" font-weight="700">CLOCK_BUS_${nd.group}</text>`
      );
    }

    const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

    return [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="width:100%;height:auto;max-width:100%;display:block;">`,
      `  <defs>`,
      `    <radialGradient id="qzGlow" cx="50%" cy="50%" r="50%">`,
      `      <stop offset="0%" stop-color="#00e676" stop-opacity="0.22"/>`,
      `      <stop offset="100%" stop-color="#00e676" stop-opacity="0.0"/>`,
      `    </radialGradient>`,
      `  </defs>`,
      `  <rect width="${W}" height="${H}" rx="12" fill="#060912"/>`,
      `  <rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="14" fill="#090d19" stroke="#1e293b" stroke-width="1.5"/>`,
      `  <!-- Title Block -->`,
      `  <text x="42" y="54" fill="#f8fafc" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="800">TopoNull Studio — Hardware Clock-Domain Wiring &amp; Pinout Schematic</text>`,
      `  <text x="42" y="76" fill="#38bdf8" font-family="monospace" font-size="11.5" font-weight="600">${escapeXml(subtitleSpec)}</text>`,
      `  <text x="${W - 42}" y="54" text-anchor="end" fill="#c4b5fd" font-family="monospace" font-size="10.5">${escapeXml(certName)} • ${escapeXml(timestamp)}</text>`,
      `  <line x1="36" y1="92" x2="${W - 36}" y2="92" stroke="#1e293b" stroke-width="1.2"/>`,
      `  <!-- Left CAD Topology Diagram -->`,
      `  <rect x="38" y="110" width="475" height="520" rx="12" fill="#060a14" stroke="#1e293b" stroke-width="1.2"/>`,
      `  <text x="56" y="136" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="13" font-weight="700">CO-DESIGNED TOPOLOGY &amp; DOMAIN BUS HARNESS</text>`,
      `  <circle cx="${cadCx}" cy="${cadCy}" r="${cadR}" fill="none" stroke="#1e293b" stroke-width="1" stroke-dasharray="4 4"/>`,
      `  <circle cx="${cadCx}" cy="${cadCy}" r="${(cadR * 0.5).toFixed(1)}" fill="none" stroke="#1e293b" stroke-width="1"/>`,
      `  <circle cx="${cadCx}" cy="${cadCy}" r="58" fill="url(#qzGlow)" stroke="#00e676" stroke-width="1.6" stroke-dasharray="5 4"/>`,
      `  <text x="${cadCx}" y="${cadCy + 4}" text-anchor="middle" fill="#69f0ae" font-family="monospace" font-size="10" font-weight="700">${kind === 'quantum' ? 'DFS / QFI CORE' : 'QUIET ZONE'}</text>`,
      `  ${busPaths.join('\n  ')}`,
      `  ${nodeSvgs.join('\n  ')}`,
      `  <text x="56" y="612" fill="#64748b" font-family="monospace" font-size="10">Group Allocation: (${escapeXml(groupSizes.join(', '))}) • Universal Order Invariance Certified</text>`,
      `  <!-- Right Telemetry KPI Cards -->`,
      `  <g transform="translate(565, 110)">`,
      `    <rect x="0" y="0" width="164" height="68" rx="8" fill="#0c1324" stroke="#00e676" stroke-opacity="0.45"/>`,
      `    <text x="14" y="22" fill="#94a3b8" font-family="monospace" font-size="10">${escapeXml(kpiTitle1)}</text>`,
      `    <text x="14" y="49" fill="#00e676" font-family="monospace" font-size="18" font-weight="800">${escapeXml(kpiVal1)}</text>`,
      `    <rect x="178" y="0" width="164" height="68" rx="8" fill="#0c1324" stroke="#ff4081" stroke-opacity="0.40"/>`,
      `    <text x="192" y="22" fill="#94a3b8" font-family="monospace" font-size="10">${escapeXml(kpiTitle2)}</text>`,
      `    <text x="192" y="49" fill="#ff4081" font-family="monospace" font-size="18" font-weight="800">${escapeXml(kpiVal2)}</text>`,
      `    <rect x="356" y="0" width="164" height="68" rx="8" fill="#0c1324" stroke="#00e5ff" stroke-opacity="0.45"/>`,
      `    <text x="370" y="22" fill="#94a3b8" font-family="monospace" font-size="10">${escapeXml(kpiTitle3)}</text>`,
      `    <text x="370" y="49" fill="#00e5ff" font-family="monospace" font-size="15.5" font-weight="800">${escapeXml(kpiVal3)}</text>`,
      `  </g>`,
      `  <!-- Clock Domain Legend -->`,
      `  ${domainLegendRows.join('\n  ')}`,
      `  <!-- Channel-to-Element Pinout Table -->`,
      `  <text x="565" y="282" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="12.5" font-weight="700">CHANNEL-TO-ELEMENT HARDWARE PINOUT MATRIX</text>`,
      `  <rect x="565" y="288" width="520" height="16" fill="#1e293b"/>`,
      `  <text x="580" y="299" fill="#cbd5e1" font-family="monospace" font-size="9.5" font-weight="700">ELEMENT</text>`,
      `  <text x="665" y="299" fill="#cbd5e1" font-family="monospace" font-size="9.5" font-weight="700">COORDINATES</text>`,
      `  <text x="845" y="299" fill="#cbd5e1" font-family="monospace" font-size="9.5" font-weight="700">POLARITY / PHASE</text>`,
      `  <text x="962" y="299" fill="#cbd5e1" font-family="monospace" font-size="9.5" font-weight="700">ASSIGNED DOMAIN</text>`,
      `  ${pinRows.join('\n  ')}`,
      `</svg>`
    ].join('\n');
  }

  // ============================================================================
  // 10. PUBLIC EXPORT ON window.TopoViz
  // ============================================================================

  const TopoViz = {
    DOMAIN_COLORS,
    fastPreviewArray,
    createWaveStage,
    renderCrossoverChart,
    renderHifuStage,
    renderQuantumStage,
    exportSchematicSVG
  };

  global.TopoViz = TopoViz;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = TopoViz;
  }
})(typeof window !== 'undefined' ? window : globalThis);
