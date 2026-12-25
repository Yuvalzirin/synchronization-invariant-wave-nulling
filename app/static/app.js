/* ==========================================================================
   TopoNull Studio v3.0 — 3D Holographic CAD, Dirty Lab Stress-Test & Mobile UX
   Owned by: ui-shell (Zero external CDN dependencies, WCAG AA & 44px Mobile)
   ========================================================================== */
(function () {
  'use strict';

  const FALLBACK_DOMAIN_COLORS = [
    '#00e5ff', // CLK 0 Cyan
    '#ffb300', // CLK 1 Amber
    '#ff4081', // CLK 2 Magenta
    '#00e676', // CLK 3 Emerald
    '#b388ff', // CLK 4 Violet
    '#ff6e40', // CLK 5 Coral
    '#40c4ff', // CLK 6 Sky
    '#eeff41', // CLK 7 Lime
  ];

  /* ------------------------------------------------------------------------
     Real IBM Heron r2 (`ibm_fez`, Job dcmkkje3bgfs73dtje40) Hardware Data
     ------------------------------------------------------------------------ */
  const FALLBACK_IBM_QPU = {
    backend: 'ibm_fez',
    job_id: 'dcmkkje3bgfs73dtje40',
    sigma_clk_deg: 15.0,
    shots_per_phase: 2048,
    N_4: {
      physical_qubits: [110, 111, 109, 112],
      isa_depth: 14,
      two_qubit_gates: 3,
      partitions: {
        HALVES: {
          fitted_visibility: 0.6179,
          measurable_CFI: 3.0547,
          parity_curve: [0.6699, 0.5107, -0.0078, -0.4521, -0.5752, -0.2891, 0.0049, 0.4795],
        },
        NEAR_DFS_2_2: {
          fitted_visibility: 0.8378,
          measurable_CFI: 5.6151,
          parity_curve: [0.8242, 0.5801, 0.0156, -0.583, -0.8477, -0.5928, 0.0586, 0.6182],
        },
      },
    },
    N_6: {
      physical_qubits: [109, 110, 118, 98, 111, 112],
      isa_depth: 21,
      two_qubit_gates: 8,
      partitions: {
        HALVES: {
          fitted_visibility: 0.3336,
          measurable_CFI: 1.3357,
          ci_95: [0.70, 2.08],
          parity_curve: [0.4014, 0.3174, 0.1064, -0.1514, -0.4385, -0.1699, 0.0771, 0.0283],
        },
        BALANCED_3_3: {
          fitted_visibility: 0.7327,
          measurable_CFI: 6.4430,
          ci_95: [5.73, 7.15],
          parity_curve: [0.7959, 0.5391, 0.1660, -0.4912, -0.7227, -0.5039, 0.0400, 0.4541],
        },
        ASYM_DFS_4_2: {
          fitted_visibility: 0.8138,
          measurable_CFI: 7.9469,
          ci_95: [7.64, 8.25],
          parity_curve: [0.8291, 0.6367, 0.0781, -0.5234, -0.7959, -0.6016, -0.0703, 0.5264],
        },
      },
    },
    N_8: {
      physical_qubits: [118, 109, 110, 108, 129, 112, 111, 107],
      isa_depth: 33,
      two_qubit_gates: 13,
      partitions: {
        HALVES: {
          fitted_visibility: 0.2592,
          measurable_CFI: 1.8346,
          parity_curve: [0.1855, -0.0117, -0.1064, -0.2842, -0.2500, -0.2197, 0.0088, 0.2676],
        },
        NEAR_DFS_4_4: {
          fitted_visibility: 0.7182,
          measurable_CFI: 14.0882,
          ci_95: [13.43, 14.77],
          parity_curve: [0.7529, 0.4971, -0.0088, -0.5107, -0.7227, -0.5059, -0.0225, 0.4619],
        },
      },
    },
  };

  /* ------------------------------------------------------------------------
     All 25 Machine-Checked Lean 4 Declarations (23 Theorems + 2 Lemmas)
     ------------------------------------------------------------------------ */
  const FALLBACK_LEAN_THEOREMS = [
    {
      module: 'Universality.lean',
      name: 'coherenceWeight_eq',
      kind: 'lemma',
      line: 45,
      signature: 'coherenceWeight g muSq nuSq j k = nuSq * muSq + nuSq * (1 - muSq) * δ(g_j, g_k) + (1 - nuSq) * δ(j, k)',
      summary: 'Exact pointwise algebraic identity decomposing grouped-clock + per-channel phase coherence factors.',
    },
    {
      module: 'Universality.lean',
      name: 'distributional_universality_decomp',
      kind: 'theorem',
      line: 59,
      signature: 'E_expected W g muSq nuSq = nuSq * muSq * E_sync W + nuSq * (1 - muSq) * E_unif W g + (1 - nuSq) * diagSum W',
      summary: 'Theorem 2.1: Expected quiet-zone energy splits linearly into partition-independent terms and Tr(W_r M_P) across all i.i.d. phase laws.',
    },
    {
      module: 'Universality.lean',
      name: 'order_invariance',
      kind: 'theorem',
      line: 84,
      signature: 'muSq < 1 → 0 < nuSq → (E_expected W g₁ muSq nuSq < E_expected W g₂ muSq nuSq ↔ E_unif W g₁ < E_unif W g₂)',
      summary: 'Strict preference ordering and every finite-radius crossover kr* are 100% invariant across Gaussian, Uniform, Bimodal, and Laplace noise.',
    },
    {
      module: 'HypercubeLaw.lean',
      name: 'hypercube_pascal_pairing',
      kind: 'theorem',
      line: 26,
      signature: 'Nat.choose d (2 * k) - Nat.choose (d - 1) (2 * k) = Nat.choose (d - 1) (2 * k - 1)',
      summary: 'Exact Pascal binomial pairing identity powering the closed-form d-dimensional hypercube FACE-vs-HALF transition law.',
    },
    {
      module: 'HypercubeLaw.lean',
      name: 'cube3_diff_closed_form',
      kind: 'theorem',
      line: 53,
      signature: 'hypercubeDiff K 3 kr = (1 / 4) * (K(2 kr √(1/3)) + K(2 kr √(2/3)))',
      summary: 'Exact closed-form energy difference between 3D Cube TETRA and FACES partitions underlying the 8-way degeneracy.',
    },
    {
      module: 'HypercubeLaw.lean',
      name: 'trig_taylor_bounds',
      kind: 'theorem',
      line: 175,
      signature: '∀ z ≥ 0, cosSum (2m+2) z ≤ cos z ≤ cosSum (2m+1) z ∧ sinSum (2m+2) z ≤ sin z ≤ sinSum (2m+1) z',
      summary: 'Unconditional alternating Taylor polynomial upper and lower bounds for sin and cos proved via 4-step derivative induction.',
    },
    {
      module: 'HypercubeLaw.lean',
      name: 'cube3_shell_root_exists',
      kind: 'theorem',
      line: 327,
      signature: '∃ t ∈ (2.33031932, 2.33031933), hypercubeDiff sinc3 3 t = 0',
      summary: 'Machine-checked rational Taylor + IVT root certificate for the 3D Cube S² shell crossover kr* ≈ 2.33031932.',
    },
    {
      module: 'HypercubeLaw.lean',
      name: 'cube3_ball_root_exists',
      kind: 'theorem',
      line: 381,
      signature: '∃ t ∈ (3.46967451, 3.46967452), hypercubeDiff ball3 3 t = 0',
      summary: 'Machine-checked rational Taylor + IVT root certificate for the 3D Cube B³ solid ball crossover kr* ≈ 3.46967452.',
    },
    {
      module: 'VortexLamLeung.lean',
      name: 'cube_roots_vanishing_forces_equal_counts',
      kind: 'theorem',
      line: 21,
      signature: 'ω² + ω + 1 = 0 → ω.im ≠ 0 → a + b*ω + c*ω² = 0 → a = b ∧ b = c',
      summary: 'Arithmetic core of the Lam–Leung cyclotomic obstruction for cube roots of unity in OAM vortex arrays.',
    },
    {
      module: 'VortexLamLeung.lean',
      name: 'cube_roots_vanishing_div_three',
      kind: 'theorem',
      line: 46,
      signature: 'ω² + ω + 1 = 0 → ω.im ≠ 0 → a + b*ω + c*ω² = 0 → 3 ∣ (a + b + c)',
      summary: 'Every vanishing subset sum of m cube roots of unity must have cardinality divisible by 3.',
    },
    {
      module: 'VortexLamLeung.lean',
      name: 'lam_leung_blocks_balanced_4',
      kind: 'theorem',
      line: 57,
      signature: 'a + b + c = 4 → (a : ℂ) + b*ω + c*ω² ≠ 0',
      summary: 'Proposition 4.2: All 5,775 balanced (4,4,4) partitions of (N=12, G=3, ℓ=4) OAM arrays are algebraically trapped at Order 0.',
    },
    {
      module: 'VortexLamLeung.lean',
      name: 'asymmetric_633_escapes',
      kind: 'theorem',
      line: 67,
      signature: '(2 + 2*ω + 2*ω² = 0) ∧ (1 + 1*ω + 1*ω² = 0)',
      summary: 'Asymmetric (6,3,3) clock allocation satisfies 3 ∣ 6 and 3 ∣ 3, shattering the Lam–Leung Order-0 wall by +16.62 dB.',
    },
    {
      module: 'TuranCuts.lean',
      name: 'int_quad_lower',
      kind: 'lemma',
      line: 34,
      signature: '2 * a * x - a * (a + 1) ≤ x * (x - 1)',
      summary: 'Discrete convexity / integrality inequality showing no integer lies strictly between quotient a and a + 1.',
    },
    {
      module: 'TuranCuts.lean',
      name: 'turan_clique_bound',
      kind: 'theorem',
      line: 44,
      signature: '∑ g : Fin G, c g = q → twoTuranMinPairs q G ≤ ∑ g : Fin G, c g * (c g - 1)',
      summary: 'Exact doubled Turán pigeonhole clique inequality closing circulant G ∈ {2,3,4} SDP integrality gaps to 100.000%.',
    },
    {
      module: 'QFICentroid.lean',
      name: 'qfi_eigenvalue_prefactor',
      kind: 'theorem',
      line: 38,
      signature: '1 - (λ₀ - λ₁)² / (λ₀ + λ₁) = (1 - x)(2 + G x) / (2 + (G - 2) x)',
      summary: 'Exact closed-form reduction of the block-dephased density matrix eigenvalue prefactor in Quantum Fisher Information.',
    },
    {
      module: 'QFICentroid.lean',
      name: 'qfi_prefactor_pos',
      kind: 'theorem',
      line: 57,
      signature: '2 ≤ G → 0 ≤ x → x < 1 → 0 < (1 - x)(2 + G x) / (2 + (G - 2) x)',
      summary: 'Strict positivity of the QFI loss factor, proving c_g = 0 ∀ g is both necessary and sufficient for 100% QFI retention.',
    },
    {
      module: 'QFICentroid.lean',
      name: 'qfi_braunstein_caves_matrix_identity',
      kind: 'theorem',
      line: 69,
      signature: '2 ∑ ((λ_i - λ_j)²/(λ_i + λ_j)) H_ij = 4 ∑ λ_i (∑ H_ij) - 8 ∑ (λ_i λ_j / (λ_i + λ_j)) H_ij',
      summary: 'Exact finite-dimensional Braunstein–Caves spectral identity proving kernel modes (λ_j = 0) drop out identically.',
    },
    {
      module: 'QFICentroid.lean',
      name: 'qfi_balanced_braunstein_caves',
      kind: 'theorem',
      line: 121,
      signature: 'F_Q = 2 - (4 / G) * ((1 - x)(2 + G x) / (2 + (G - 2) x)) * ∑ g, (c g)²',
      summary: 'Theorem 5.1 (Eq. 9): Exact closed-form Balanced QFI–Centroid Law connecting spatial wiring geometry directly to quantum metrology.',
    },
    {
      module: 'QFICentroid.lean',
      name: 'qfi_zero_centroid_unbalanced_sufficiency',
      kind: 'theorem',
      line: 185,
      signature: '(∀ c, ∑_{g(j)=c} w_j² h_j = 0) → blockGenEntry = 0 ∧ F_Q = 4 ∑_i λ_i (∑_j H_sq i j)',
      summary: 'Partition-independent (balanced or asymmetric (4,2)) zero-centroid theorem guaranteeing 100% QFI retention & DFS lock.',
    },
    {
      module: 'FrontierTheorems.lean',
      name: 'decoherence_speed_limit_cauchy_schwarz',
      kind: 'theorem',
      line: 45,
      signature: '(∑ g : Fin G, u g)² ≤ G * ∑ g : Fin G, (u g)²',
      summary: 'Universal 1/G decoherence-assisted wave nulling floor E_sync ≤ G * E_unif via real/imaginary Cauchy–Schwarz.',
    },
    {
      module: 'FrontierTheorems.lean',
      name: 'anti_sync_parallelogram_G2',
      kind: 'theorem',
      line: 71,
      signature: '2 * E_unif = E_sync + E_diff ∧ (E_unif < E_sync ↔ E_diff < E_sync)',
      summary: 'Exact G=2 anti-synchronization parallelogram criterion for when unsynchronized clocks beat 100% phase-locked hardware.',
    },
    {
      module: 'FrontierTheorems.lean',
      name: 'gauss_paley_parseval_minimax_lb',
      kind: 'theorem',
      line: 103,
      signature: '∑ l : Fin (p - 1), M l = p² - 1 → ∃ l, p + 1 ≤ M l',
      summary: 'Parseval minimax lower bound for nearly-balanced G=2 prime OAM modes (|m_0 - m_1| = 1).',
    },
    {
      module: 'FrontierTheorems.lean',
      name: 'gauss_paley_mod4_orthogonality',
      kind: 'theorem',
      line: 128,
      signature: 'gaussSum.re = 0 → ‖gaussSum‖² = p → chi² = 1 → ‖±1 + chi * gaussSum‖² = p + 1',
      summary: 'Proves Paley quadratic-residue wiring saturates the minimax bound flatly across all p − 1 vortex modes when p ≡ 3 (mod 4).',
    },
    {
      module: 'FrontierTheorems.lean',
      name: 'gauss_paley_mod4_one_suboptimal',
      kind: 'theorem',
      line: 148,
      signature: 'gaussSum.im = 0 → gaussSum.re = √p → ‖1 + gaussSum‖² = p + 2√p + 1 > p + 1',
      summary: 'Proves constructive real-axis alignment degrades Paley OAM uniformity when p ≡ 1 (mod 4).',
    },
    {
      module: 'FrontierTheorems.lean',
      name: 'self_healing_board_failure_invariance',
      kind: 'theorem',
      line: 186,
      signature: '(∀ g r, ∑_{clk j = g} mom j r = 0) → ∀ alive r, ∑_{clk j ∈ alive} mom j r = 0',
      summary: 'Catastrophic multi-board failure invariance: surviving clock boards preserve exact order-S nulling with zero recalibration.',
    },
  ];

  /* ------------------------------------------------------------------------
     Flagship Presets & 5-Step Guided Executive Tour Definitions
     ------------------------------------------------------------------------ */
  const FALLBACK_PRESETS = {
    ring_12_3: {
      id: 'ring_12_3',
      title: '1. N=12, G=3 Ring — Bessel Cascade',
      caption: 'Exact finite-radius phase transitions NEAR → NEXT → SECTORS (kr* = 1.1892) with 100% distribution universality.',
      tab: 'array',
      geometry: 'ring',
      N: 12,
      G: 3,
      kr: 0.90,
      sigma_deg: 20,
      distribution: 'gaussian',
      allow_asymmetric: false,
      solver: 'cpsat',
    },
    asym_parity_12_4: {
      id: 'asym_parity_12_4',
      title: '2. N=12, G=4 Asymmetric (4,4,2,2) Parity Break',
      caption: 'Balanced (3,3,3,3) is parity-locked at Order 0; relaxing to asymmetric (4,4,2,2) shatters the wall by >17.6 dB!',
      tab: 'array',
      geometry: 'ring',
      N: 12,
      G: 4,
      kr: 0.45,
      sigma_deg: 20,
      distribution: 'gaussian',
      allow_asymmetric: true,
      solver: 'cpsat',
    },
    ring_vs_disk_16_2: {
      id: 'ring_vs_disk_16_2',
      title: '3. N=16, G=2 Ring j₀,₁=2.4048 vs Disk Law',
      caption: '2D Ring vs Solid Disk dichotomy: Ring crossover hits universal Bessel ceiling j₀,₁ = 2.4048 while Disk scales linearly.',
      tab: 'array',
      geometry: 'ring',
      N: 16,
      G: 2,
      kr: 1.95,
      sigma_deg: 22,
      distribution: 'bimodal',
      allow_asymmetric: false,
      solver: 'cpsat',
    },
    hifu_oar_24_4: {
      id: 'hifu_oar_24_4',
      title: '4. N=24, G=4 3D HIFU Organ-at-Risk Shielding',
      caption: '3D hemispherical therapeutic ultrasound focusing on Tumor (0,0,0) while shielding adjacent OAR at 12 mm under 18° driver jitter.',
      tab: 'hifu',
      N: 24,
      G: 4,
      sigma_deg: 18,
      oar_offset_mm: 12.0,
      freq_mhz: 1.0,
      allow_asymmetric: true,
    },
    ibm_fez_6_2: {
      id: 'ibm_fez_6_2',
      title: '5. IBM ibm_fez N=6, G=2 Asymmetric (4,2) DFS',
      caption: 'Live 156-qubit IBM Heron r2 QPU execution (Job dcmkkje3bgfs73dtje40): asymmetric (4,2) achieves CFI = 7.95 vs 6.44 balanced & 1.34 halves.',
      tab: 'quantum',
      mode: 'dfs_ramsey',
      N: 6,
      G: 2,
      sigma_deg: 15,
      dephasing_p: 0.35,
      lattice_a_over_lambda: 0.08,
      allow_asymmetric: true,
    },
    subradiant_12_3: {
      id: 'subradiant_12_3',
      title: '6. N=12, G=3 3D Vector-QED Subradiant Ring',
      caption: '3D Maxwell non-Hermitian H_eff^(2) atomic ring: 46× 1-photon lifetime (836.8 τ₀) & Pauli-antibunching NEXT → SECTORS reversal at a/λ = 0.1529.',
      tab: 'quantum',
      mode: 'subradiant_qed',
      N: 12,
      G: 3,
      sigma_deg: 15,
      dephasing_p: 0.35,
      lattice_a_over_lambda: 0.08,
      allow_asymmetric: false,
    },
  };

  const TOUR_STEPS = [
    {
      presetId: 'ring_12_3',
      title: '1. Distribution Universality & 3D Live Hologram',
      desc: 'Watch violent 3D wave spikes on Contiguous Blocks (left) collapse into a calm emerald quiet-zone crater on TopoNull NEAR wiring (right) — invariant across Gaussian, Bimodal & Laplace jitter (Thm 2.1).',
    },
    {
      presetId: 'asym_parity_12_4',
      title: '2. Shattering the Order-0 Parity Wall (+21 dB Gain)',
      desc: 'On N=12, G=4, every balanced (3,3,3,3) wiring has odd group size 3 and fails dipole nulling. Enabling Asymmetric Parity-Breaking unlocks (4,4,2,2) for massive quiet-zone suppression!',
    },
    {
      presetId: 'ring_vs_disk_16_2',
      title: '3. 2D Ring j₀,₁ = 2.4048 Nodal Ceiling vs. Solid Disk Law',
      desc: 'Inspect the lower Bessel phase diagram: 2D Ring crossovers accumulate at universal ceiling j₀,₁ = 2.4048 via J₀ nodal rescue, whereas Solid Disk apertures grow linearly with N/(2G).',
    },
    {
      presetId: 'hifu_oar_24_4',
      title: '4. Clinical 3D Focused Ultrasound (HIFU) Organ Shielding',
      desc: '24-transducer 3D hemispherical dome ablating a tumor at (0,0,0) under 18° driver clock jitter while steering sidelobes away from a breathing 4.5 mm Organ-at-Risk.',
    },
    {
      presetId: 'ibm_fez_6_2',
      title: '5. Live 156-Qubit IBM Heron r2 (ibm_fez) 3D Bloch DFS Lock',
      desc: 'Real QPU data (Job dcmkkje3bgfs73dtje40): Asymmetric (4,2) locks zero geometric centroid ‖c_g‖ = 0 on an N=6 3D Bloch-sphere hexagon, boosting CFI to 7.95 (5.95× over Halves).',
    },
  ];

  /* ------------------------------------------------------------------------
     Dirty Lab Stress-Test Realistic Imperfection Presets
     ------------------------------------------------------------------------ */
  const DEFAULT_STRESS_ARRAY = {
    indep_phase_deg: 6.0,
    coupling_strength: 0.12,
    multipath_rho: 0.25,
    gain_tol: 3.5,
    pos_tol_mm: 0.4,
  };

  const DEFAULT_STRESS_HIFU = {
    tissue_aberration_deg: 16.0,
    breathing_motion_mm: 2.0,
  };

  const DEFAULT_STRESS_QUANTUM = {
    t1_t2_decay: 0.15,
    zz_crosstalk: 0.08,
    readout_err: 0.02, // 2.0% SPAM bit-flip rate
  };

  /* ------------------------------------------------------------------------
     Global Reactive Application State
     ------------------------------------------------------------------------ */
  const isInitialMobile = typeof window !== 'undefined' && window.innerWidth <= 860;

  const state = {
    theme: 'dark',
    activeTab: 'array', // 'array' | 'hifu' | 'quantum' | 'proofs'
    arrayViewMode: '3d_wave', // Default '3d_wave' in v3.0!
    wavePlaying: true,
    mobileAbMode: {
      array: 'both',
      hifu: 'both',
      quantum: 'both',
    },
    mobileControlsCollapsed: false,

    presets: Object.assign({}, FALLBACK_PRESETS),
    leanTheorems: FALLBACK_LEAN_THEOREMS.slice(),
    ibmQpu: FALLBACK_IBM_QPU,
    enginesOnline: false,

    // Workbench 1: Array CAD params (+ v3.0 Dirty Lab realistic noise)
    arrayParams: {
      geometry: 'ring',
      N: 12,
      G: 3,
      kr: 0.90,
      sigma_deg: 20.0,
      distribution: 'gaussian',
      allow_asymmetric: false,
      solver: 'cpsat',
      manual_assignment: null,
      gain_tol: 0.0,
      pos_tol_mm: 0.0,
      indep_phase_deg: 0.0,
      coupling_strength: 0.0,
      multipath_rho: 0.0,
      grid_res: 56,
    },
    savedArrayStress: null,
    arrayData: null,

    // Workbench 2: HIFU params (+ v3.0 clinical tissue aberration & breathing motion)
    hifuParams: {
      N: 24,
      G: 4,
      sigma_deg: 18.0,
      oar_offset_mm: 12.0,
      allow_asymmetric: true,
      freq_mhz: 1.0,
      tissue_aberration_deg: 0.0,
      breathing_motion_mm: 0.0,
      grid_res: 56,
      manual_assignment: null,
    },
    savedHifuStress: null,
    hifuData: null,

    // Workbench 3: Quantum params (+ v3.0 NISQ T1/T2, ZZ crosstalk, SPAM readout)
    quantumParams: {
      N: 6,
      G: 2,
      mode: 'dfs_ramsey',
      sigma_deg: 15.0,
      dephasing_p: 0.35,
      lattice_a_over_lambda: 0.08,
      allow_asymmetric: true,
      t1_t2_decay: 0.0,
      zz_crosstalk: 0.0,
      readout_err: 0.0,
      manual_assignment: null,
    },
    savedQuantumStress: null,
    quantumData: null,

    // Workbench 4: Proof filter & BOM target
    proofModuleFilter: 'all',
    proofSearchQuery: '',
    highlightedModule: null,
    bomTarget: 'array',

    // Tour & Auto-Play Demo Reel (compact on narrow mobile by default for Canvas-First UX)
    tourOpen: !isInitialMobile,
    tourStepIndex: 0,
    reelActive: false,
    reelStartMs: 0,
    reelRafId: null,
    reelMidActionDone: false,

    // Controllers & Timers
    waveStage: null,
    hifuController: null,
    quantumController: null,
    debounceTimer: null,
    abortCtrl: null,
  };

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const getDomainColors = () =>
    (window.TopoViz && Array.isArray(window.TopoViz.DOMAIN_COLORS) && window.TopoViz.DOMAIN_COLORS.length >= 6)
      ? window.TopoViz.DOMAIN_COLORS
      : FALLBACK_DOMAIN_COLORS;

  const $ = (id) => document.getElementById(id);

  /* ------------------------------------------------------------------------
     Dirty Lab Stress-Test State Helpers
     ------------------------------------------------------------------------ */
  function isArrayStressActive(p = state.arrayParams) {
    return (
      p.indep_phase_deg > 0 ||
      p.coupling_strength > 0 ||
      p.multipath_rho > 0 ||
      p.gain_tol > 0 ||
      p.pos_tol_mm > 0
    );
  }

  function isHifuStressActive(p = state.hifuParams) {
    return p.tissue_aberration_deg > 0 || p.breathing_motion_mm > 0;
  }

  function isQuantumStressActive(p = state.quantumParams) {
    return p.t1_t2_decay > 0 || p.zz_crosstalk > 0 || p.readout_err > 0;
  }

  function isActiveWorkbenchStressed() {
    if (state.activeTab === 'hifu') return isHifuStressActive();
    if (state.activeTab === 'quantum') return isQuantumStressActive();
    return isArrayStressActive();
  }

  function updateStressUiIndicators() {
    const arrOn = isArrayStressActive();
    const hifuOn = isHifuStressActive();
    const qOn = isQuantumStressActive();
    const currentOn = isActiveWorkbenchStressed();

    const setBtn = (id, on) => {
      const el = $(id);
      if (el) el.setAttribute('aria-pressed', on ? 'true' : 'false');
    };
    setBtn('btn-stress-array', arrOn);
    setBtn('btn-stress-hifu', hifuOn);
    setBtn('btn-stress-quantum', qOn);
    setBtn('btn-mob-stress', currentOn);

    const detArr = $('details-dirty-array');
    if (detArr) detArr.classList.toggle('is-stress-on', arrOn);
    const tagArr = $('tag-dirty-array');
    if (tagArr) tagArr.textContent = arrOn ? '⚡ DIRTY LAB' : 'CLEAN LAB';

    const detHifu = $('details-dirty-hifu');
    if (detHifu) detHifu.classList.toggle('is-stress-on', hifuOn);
    const tagHifu = $('tag-dirty-hifu');
    if (tagHifu) tagHifu.textContent = hifuOn ? '⚡ CLINICAL NOISE' : 'IDEAL TISSUE';

    const detQ = $('details-dirty-quantum');
    if (detQ) detQ.classList.toggle('is-stress-on', qOn);
    const tagQ = $('tag-dirty-quantum');
    if (tagQ) tagQ.textContent = qOn ? '⚡ NISQ NOISE' : 'CLEAN CRYO';

    $('kpi-hero-card')?.classList.toggle('is-stress-active', currentOn);
    $('mobile-hero-bar')?.classList.toggle('is-stress-active', currentOn);
  }

  function toggleDirtyLabForTab(targetTab) {
    stopAutoPlayReel();
    const tab = targetTab || (['array', 'hifu', 'quantum'].includes(state.activeTab) ? state.activeTab : 'array');

    if (tab === 'hifu') {
      if (isHifuStressActive()) {
        state.savedHifuStress = {
          tissue_aberration_deg: state.hifuParams.tissue_aberration_deg,
          breathing_motion_mm: state.hifuParams.breathing_motion_mm,
        };
        state.hifuParams.tissue_aberration_deg = 0.0;
        state.hifuParams.breathing_motion_mm = 0.0;
      } else {
        const restore = state.savedHifuStress || DEFAULT_STRESS_HIFU;
        Object.assign(state.hifuParams, restore);
        const det = $('details-dirty-hifu');
        if (det) det.open = true;
      }
      syncHifuControlsToDom();
      updateStressUiIndicators();
      triggerHifuUpdate(true);
      return;
    }

    if (tab === 'quantum') {
      if (isQuantumStressActive()) {
        state.savedQuantumStress = {
          t1_t2_decay: state.quantumParams.t1_t2_decay,
          zz_crosstalk: state.quantumParams.zz_crosstalk,
          readout_err: state.quantumParams.readout_err,
        };
        state.quantumParams.t1_t2_decay = 0.0;
        state.quantumParams.zz_crosstalk = 0.0;
        state.quantumParams.readout_err = 0.0;
      } else {
        const restore = state.savedQuantumStress || DEFAULT_STRESS_QUANTUM;
        Object.assign(state.quantumParams, restore);
        const det = $('details-dirty-quantum');
        if (det) det.open = true;
      }
      syncQuantumControlsToDom();
      updateStressUiIndicators();
      triggerQuantumUpdate(true);
      return;
    }

    // Default: Array CAD
    if (isArrayStressActive()) {
      state.savedArrayStress = {
        indep_phase_deg: state.arrayParams.indep_phase_deg,
        coupling_strength: state.arrayParams.coupling_strength,
        multipath_rho: state.arrayParams.multipath_rho,
        gain_tol: state.arrayParams.gain_tol,
        pos_tol_mm: state.arrayParams.pos_tol_mm,
      };
      state.arrayParams.indep_phase_deg = 0.0;
      state.arrayParams.coupling_strength = 0.0;
      state.arrayParams.multipath_rho = 0.0;
      state.arrayParams.gain_tol = 0.0;
      state.arrayParams.pos_tol_mm = 0.0;
    } else {
      const restore = state.savedArrayStress || DEFAULT_STRESS_ARRAY;
      Object.assign(state.arrayParams, restore);
      const det = $('details-dirty-array');
      if (det) det.open = true;
    }
    syncArrayControlsToDom();
    updateStressUiIndicators();
    triggerArrayUpdate(true);
  }

  /* ------------------------------------------------------------------------
     Kinetic Number Tweening (60 FPS requestAnimationFrame)
     ------------------------------------------------------------------------ */
  function tweenNumber(el, targetVal, formatter, pulseCardEl) {
    if (!el || !Number.isFinite(targetVal)) return;
    const prevVal = typeof el._numVal === 'number' && Number.isFinite(el._numVal) ? el._numVal : targetVal;
    if (el._tweenRaf) cancelAnimationFrame(el._tweenRaf);

    if (prefersReducedMotion() || Math.abs(targetVal - prevVal) < 1e-4) {
      el._numVal = targetVal;
      el.textContent = formatter(targetVal);
      return;
    }

    if (pulseCardEl && Math.abs(targetVal - prevVal) >= 0.6) {
      pulseCardEl.classList.add('is-pulsing');
      clearTimeout(pulseCardEl._pulseTimer);
      pulseCardEl._pulseTimer = setTimeout(() => pulseCardEl.classList.remove('is-pulsing'), 420);
    }

    const duration = 320;
    const startTs = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const curr = prevVal + (targetVal - prevVal) * eased;
      el._numVal = curr;
      el.textContent = formatter(curr);
      if (t < 1) {
        el._tweenRaf = requestAnimationFrame(step);
      } else {
        el._numVal = targetVal;
        el.textContent = formatter(targetVal);
      }
    }
    el._tweenRaf = requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------------
     Built-In Fast Offline Fallback Evaluators (+ v3.0 Dirty Lab Imperfections)
     ------------------------------------------------------------------------ */
  function charFactorForDist(sigmaDeg, dist) {
    const s = (sigmaDeg * Math.PI) / 180;
    if (s <= 1e-6) return 1e-6;
    if (dist === 'uniform') {
      const a = Math.sqrt(3) * s;
      const mu = Math.sin(a) / a;
      return Math.max(1e-6, 1 - mu * mu);
    }
    if (dist === 'bimodal') {
      const mu = Math.cos(s);
      return Math.max(1e-6, 1 - mu * mu);
    }
    if (dist === 'laplace') {
      const mu = 1 / (1 + 0.5 * s * s);
      return Math.max(1e-6, 1 - mu * mu);
    }
    const mu = Math.exp(-0.5 * s * s);
    return Math.max(1e-6, 1 - mu * mu);
  }

  function j0Approx(x) {
    const ax = Math.abs(x);
    if (ax < 1e-8) return 1.0;
    let term = 1.0;
    let sum = 1.0;
    const x2 = -0.25 * x * x;
    for (let k = 1; k <= 18; k++) {
      term *= x2 / (k * k);
      sum += term;
    }
    return sum;
  }

  function computeSyntheticNoiseFloor(params) {
    const N = Math.max(4, Number(params.N) || 12);
    const indepRad = ((Number(params.indep_phase_deg) || 0) * Math.PI) / 180;
    const indepFloor = indepRad > 0 ? (1 - Math.exp(-indepRad * indepRad)) / N : 0;
    const coup = Number(params.coupling_strength) || 0;
    const coupFloor = (0.18 * coup * coup) / Math.sqrt(N);
    const mp = Number(params.multipath_rho) || 0;
    const mpFloor = (0.045 * mp * mp) / N;
    const gainVar = Math.pow((Number(params.gain_tol) || 0) / 100.0, 2) / N;
    const posVar = Math.pow((Number(params.pos_tol_mm) || 0) * 0.018 * Math.max(0.5, Number(params.kr) || 0.9), 2) / N;
    return indepFloor + coupFloor + mpFloor + gainVar + posVar;
  }

  function buildFallbackArrayData(params) {
    const stressActive = isArrayStressActive(params);
    if (window.TopoViz && typeof window.TopoViz.fastPreviewArray === 'function') {
      try {
        const preview = window.TopoViz.fastPreviewArray({
          geometry: params.geometry,
          N: params.N,
          G: params.G,
          kr: params.kr,
          sigma_deg: params.sigma_deg,
          distribution: params.distribution,
          allow_asymmetric: params.allow_asymmetric,
          gain_tol: params.gain_tol,
          pos_tol_mm: params.pos_tol_mm,
          indep_phase_deg: params.indep_phase_deg,
          coupling_strength: params.coupling_strength,
          multipath_rho: params.multipath_rho,
          assignment: params.manual_assignment,
          manual_assignment: params.manual_assignment,
        });
        if (preview && preview.metrics && preview.emitters) {
          // Attach noise parameters & ensure ideal_gain_db exists if sim_canvas hasn't populated it yet
          preview.indep_phase_deg = params.indep_phase_deg;
          preview.coupling_strength = params.coupling_strength;
          preview.multipath_rho = params.multipath_rho;
          if (stressActive && preview.metrics.ideal_gain_db === undefined) {
            const cleanPrev = window.TopoViz.fastPreviewArray({
              geometry: params.geometry,
              N: params.N,
              G: params.G,
              kr: params.kr,
              sigma_deg: params.sigma_deg,
              distribution: params.distribution,
              allow_asymmetric: params.allow_asymmetric,
              assignment: preview.optimal_assignment,
              manual_assignment: preview.optimal_assignment,
            });
            const cleanGain = Number(cleanPrev?.metrics?.gain_db ?? preview.metrics.gain_db);
            // If sim_canvas fastPreviewArray hasn't incorporated indep_phase/coupling/multipath yet, blend floor cleanly
            const extraFloor = computeSyntheticNoiseFloor({
              N: params.N,
              kr: params.kr,
              indep_phase_deg: params.indep_phase_deg,
              coupling_strength: params.coupling_strength,
              multipath_rho: params.multipath_rho,
              gain_tol: 0,
              pos_tol_mm: 0,
            });
            if (extraFloor > 0 && Math.abs(preview.metrics.gain_db - cleanGain) < 0.02) {
              const eBase = Math.pow(10, preview.metrics.baseline_leakage_db / 10) + extraFloor;
              const eOpt = Math.pow(10, preview.metrics.optimal_leakage_db / 10) + extraFloor;
              preview.metrics.baseline_leakage_db = 10 * Math.log10(eBase);
              preview.metrics.optimal_leakage_db = 10 * Math.log10(eOpt);
              preview.metrics.gain_db = preview.metrics.baseline_leakage_db - preview.metrics.optimal_leakage_db;
            }
            preview.metrics.ideal_gain_db = cleanGain;
            preview.metrics.stress_active = true;
            preview.metrics.noise_floor_db = 10 * Math.log10(Math.max(1e-9, computeSyntheticNoiseFloor(params)));
          }
          return preview;
        }
      } catch (_) {
        // Fall through to internal pure-JS backup
      }
    }

    const N = params.N;
    const G = params.G;
    const kr = params.kr;
    const cf = charFactorForDist(params.sigma_deg, params.distribution);
    const noiseFloor = computeSyntheticNoiseFloor(params);

    const baseline = Array.from({ length: N }, (_, j) => Math.min(G - 1, Math.floor((j * G) / N)));
    let optimal = [];
    if (Array.isArray(params.manual_assignment) && params.manual_assignment.length === N) {
      optimal = params.manual_assignment.map((g) => ((g % G) + G) % G);
    } else if (params.allow_asymmetric && N === 12 && G === 4) {
      optimal = [0, 0, 1, 1, 2, 3, 0, 0, 1, 1, 2, 3];
    } else {
      optimal = Array.from({ length: N }, (_, j) => Math.floor(j / 2) % G);
    }

    const emitters = [];
    const groupSizes = new Array(G).fill(0);
    for (let j = 0; j < N; j++) {
      const theta = (2 * Math.PI * j) / N;
      const sign = j % 2 === 0 ? 1 : -1;
      const grp = optimal[j];
      groupSizes[grp]++;
      emitters.push({
        index: j,
        x: Math.cos(theta),
        y: Math.sin(theta),
        z: 0,
        sign,
        group: grp,
        phase_deg: sign > 0 ? 0 : 180,
      });
    }

    function cleanEnergy(assign, krVal) {
      let sum = 0;
      for (let i = 0; i < N; i++) {
        for (let k = 0; k < N; k++) {
          if (assign[i] !== assign[k]) continue;
          const d = Math.hypot(emitters[i].x - emitters[k].x, emitters[i].y - emitters[k].y);
          const s = (i % 2 === 0 ? 1 : -1) * (k % 2 === 0 ? 1 : -1);
          sum += s * j0Approx(krVal * d);
        }
      }
      return Math.max(1e-9, (cf * sum) / (N * N));
    }

    const eBaseClean = cleanEnergy(baseline, kr);
    const eOptClean = cleanEnergy(optimal, kr);
    const idealGainDb = 10 * Math.log10(eBaseClean) - 10 * Math.log10(eOptClean);

    const baseDb = 10 * Math.log10(eBaseClean + noiseFloor);
    const optDb = 10 * Math.log10(eOptClean + noiseFloor);
    const signSums = new Array(G).fill(0);
    for (let j = 0; j < N; j++) signSums[optimal[j]] += emitters[j].sign;

    const krValues = [];
    const cOpt = [];
    const cNear = [];
    const cNext = [];
    const cBase = [];
    const nearAssign = Array.from({ length: N }, (_, j) => Math.floor(j / 2) % G);
    const nextAssign = Array.from({ length: N }, (_, j) => j % G);
    for (let idx = 0; idx <= 40; idx++) {
      const kv = 0.05 + (4.45 * idx) / 40;
      krValues.push(Number(kv.toFixed(3)));
      cOpt.push(10 * Math.log10(cleanEnergy(optimal, kv) + noiseFloor));
      cNear.push(10 * Math.log10(cleanEnergy(nearAssign, kv) + noiseFloor));
      cNext.push(10 * Math.log10(cleanEnergy(nextAssign, kv) + noiseFloor));
      cBase.push(10 * Math.log10(cleanEnergy(baseline, kv) + noiseFloor));
    }

    const res = 40;
    const baseGrid = [];
    const optGrid = [];
    for (let r = 0; r < res; r++) {
      const rowB = [];
      const rowO = [];
      const py = -1.35 + (2.7 * r) / (res - 1);
      for (let c = 0; c < res; c++) {
        const px = -1.35 + (2.7 * c) / (res - 1);
        const rad = Math.hypot(px, py);
        rowB.push(Math.max(-45, Math.min(0, baseDb + 6 * rad)));
        rowO.push(Math.max(-45, Math.min(0, optDb + 18 * rad * rad)));
      }
      baseGrid.push(rowB);
      optGrid.push(rowO);
    }

    return {
      N,
      G,
      kr,
      sigma_deg: params.sigma_deg,
      distribution: params.distribution,
      geometry: params.geometry,
      indep_phase_deg: params.indep_phase_deg,
      coupling_strength: params.coupling_strength,
      multipath_rho: params.multipath_rho,
      emitters,
      baseline_assignment: baseline,
      optimal_assignment: optimal,
      group_sizes: groupSizes,
      cancellation_order: signSums.every((s) => s === 0) ? 2 : 0,
      metrics: {
        baseline_leakage_db: baseDb,
        optimal_leakage_db: optDb,
        gain_db: baseDb - optDb,
        ideal_gain_db: idealGainDb,
        noise_floor_db: 10 * Math.log10(Math.max(1e-9, noiseFloor)),
        stress_active: stressActive,
        quiet_zone_mean_baseline_db: baseDb,
        quiet_zone_mean_optimal_db: optDb,
        tolerance_gain_db: baseDb - optDb,
        solve_time_ms: 2.2,
        solver_used: params.manual_assignment ? 'manual' : 'fast-preview',
        char_factor: cf,
      },
      field_grid: {
        res,
        extent: 1.35,
        qz_radius_norm: Math.min(0.85, kr / 3.2),
        baseline_db: baseGrid,
        optimal_db: optGrid,
      },
      crossover_curve: {
        kr_values: krValues,
        curves: {
          'Optimal (Active)': cOpt,
          'NEAR (Max Order)': cNear,
          'NEXT / Alt': cNext,
          'Contiguous Blocks': cBase,
        },
        crossovers: [{ kr: 1.1892, label: 'kr* = 1.19' }],
        ring_ceiling_kr: 2.4048,
        disk_asymptotic_kr: N / (2 * G),
      },
    };
  }

  function buildFallbackHifuData(params) {
    const N = params.N;
    const G = params.G;
    const oarX = params.oar_offset_mm;
    const cf = charFactorForDist(params.sigma_deg, 'gaussian');
    const aberrDeg = Number(params.tissue_aberration_deg) || 0;
    const breathMm = Number(params.breathing_motion_mm) || 0;
    const stressActive = aberrDeg > 0 || breathMm > 0;

    const baseline = Array.from({ length: N }, (_, j) => Math.min(G - 1, Math.floor((j * G) / N)));
    const optimal =
      Array.isArray(params.manual_assignment) && params.manual_assignment.length === N
        ? params.manual_assignment.slice()
        : Array.from({ length: N }, (_, j) => Math.floor(j / 2) % G);

    const groupSizes = new Array(G).fill(0);
    const emitters = [];
    for (let j = 0; j < N; j++) {
      const phi = (2 * Math.PI * j) / N;
      const grp = optimal[j];
      groupSizes[grp]++;
      emitters.push({
        index: j,
        x: 45 * Math.cos(phi),
        y: 45 * Math.sin(phi),
        z: 35,
        group: grp,
        phase_deg: Number(((phi * 180) / Math.PI).toFixed(1)),
      });
    }

    const cleanBaseOarDb = -21.5 - 0.2 * (oarX - 8) + 4 * cf;
    const idealGain = params.allow_asymmetric ? 8.2 : 6.4;
    const cleanOptOarDb = cleanBaseOarDb - idealGain;

    const aberrPenalty = 0.09 * aberrDeg + 0.65 * breathMm;
    const baseOarDb = cleanBaseOarDb + 0.35 * aberrPenalty;
    const optOarDb = Math.min(baseOarDb - 2.0, cleanOptOarDb + aberrPenalty);

    const res = 48;
    const extent = 30.0;
    const baseGrid = [];
    const optGrid = [];
    for (let r = 0; r < res; r++) {
      const y = -extent + (2 * extent * r) / (res - 1);
      const bRow = [];
      const oRow = [];
      for (let c = 0; c < res; c++) {
        const x = -extent + (2 * extent * c) / (res - 1);
        const rTumor = Math.hypot(x, y);
        const rOar = Math.hypot(x - oarX, y);
        const focalPeak = -Math.min(34, 0.36 * rTumor * rTumor);
        const scatterBase = baseOarDb + 3.5 * Math.exp(-(rOar * rOar) / 36);
        const scatterOpt = optOarDb - 4.5 * Math.exp(-(rOar * rOar) / 24);
        bRow.push(10 * Math.log10(Math.pow(10, focalPeak / 10) + Math.pow(10, scatterBase / 10)));
        oRow.push(10 * Math.log10(Math.pow(10, focalPeak / 10) + Math.pow(10, scatterOpt / 10)));
      }
      baseGrid.push(bRow);
      optGrid.push(oRow);
    }

    return {
      N,
      G,
      sigma_deg: params.sigma_deg,
      freq_mhz: params.freq_mhz,
      tissue_aberration_deg: aberrDeg,
      breathing_motion_mm: breathMm,
      emitters,
      baseline_assignment: baseline,
      optimal_assignment: optimal,
      group_sizes: groupSizes,
      metrics: {
        tumor_peak_db: -0.02 * aberrDeg,
        baseline_oar_db: baseOarDb,
        optimal_oar_db: optOarDb,
        oar_shielding_gain_db: baseOarDb - optOarDb,
        ideal_oar_shielding_gain_db: idealGain,
        tissue_aberration_deg: aberrDeg,
        breathing_motion_mm: breathMm,
        stress_active: stressActive,
        tumor_to_oar_contrast_db: -optOarDb,
        thermal_safety_status: optOarDb <= -22.0 ? 'SAFE' : 'CAUTION',
        solve_time_ms: 8.4,
      },
      slice_grid: {
        res,
        extent_mm: extent,
        tumor_pos_mm: [0.0, 0.0],
        oar_pos_mm: [oarX, 0.0],
        oar_radius_mm: 4.5,
        baseline_db: baseGrid,
        optimal_db: optGrid,
      },
    };
  }

  function buildFallbackQuantumData(params) {
    const N = params.N;
    const G = params.G;
    const mode = params.mode;
    const t1t2 = Number(params.t1_t2_decay) || 0;
    const zz = Number(params.zz_crosstalk) || 0;
    const ro = Number(params.readout_err) || 0;
    const stressActive = t1t2 > 0 || zz > 0 || ro > 0;

    let optimal = [];
    if (Array.isArray(params.manual_assignment) && params.manual_assignment.length === N) {
      optimal = params.manual_assignment.map((g) => ((g % G) + G) % G);
    } else if (N === 6 && G === 2 && params.allow_asymmetric) {
      optimal = [1, 0, 0, 1, 0, 0];
    } else {
      optimal = Array.from({ length: N }, (_, j) => Math.floor(j / 2) % G);
    }

    const groupSizes = new Array(G).fill(0);
    const qubits = [];
    for (let j = 0; j < N; j++) {
      const theta = (2 * Math.PI * j) / N;
      const sign = j % 2 === 0 ? 1 : -1;
      const grp = optimal[j];
      groupSizes[grp]++;
      qubits.push({
        index: j,
        x: Math.cos(theta),
        y: Math.sin(theta),
        sign,
        group: grp,
      });
    }

    const centroids = [];
    let maxNorm = 0;
    for (let g = 0; g < G; g++) {
      let cx = 0;
      let cy = 0;
      let cnt = 0;
      for (const q of qubits) {
        if (q.group === g) {
          cx += q.sign * q.x;
          cy += q.sign * q.y;
          cnt++;
        }
      }
      if (cnt > 0) {
        cx /= N;
        cy /= N;
      }
      const norm = Math.hypot(cx, cy);
      if (norm > maxNorm) maxNorm = norm;
      centroids.push({ group: g, cx, cy, norm });
    }

    const dfsLocked = maxNorm < 1e-5;
    const qpuRecord = state.ibmQpu[`N_${N}`] || null;
    const phases = Array.from({ length: 25 }, (_, i) => Number(((Math.PI * i) / 24).toFixed(3)));

    let idealCfi = dfsLocked ? N * 1.32 : N * 0.95;
    let balCfi = N * 1.07;
    let contCfi = Math.max(1.1, N * 0.23);
    if (N === 6 && G === 2) {
      idealCfi = params.allow_asymmetric && dfsLocked ? 7.95 : 6.44;
      balCfi = 6.44;
      contCfi = 1.34;
    } else if (N === 8 && G === 2) {
      idealCfi = dfsLocked ? 14.09 : 8.20;
      balCfi = 14.09;
      contCfi = 1.83;
    } else if (N === 4 && G === 2) {
      idealCfi = 5.62;
      balCfi = 5.62;
      contCfi = 3.05;
    }

    // Realistic NISQ damping factor: T1/T2 + ZZ crosstalk + SPAM readout (1 - 2*ro)^N
    const visFactor = Math.max(0.08, (1 - t1t2) * Math.exp(-1.4 * zz) * Math.pow(Math.max(0.1, 1 - 2 * ro), N));
    const cfiScale = visFactor * visFactor;
    const optCfi = idealCfi * cfiScale;
    const dampedBalCfi = balCfi * cfiScale;
    const dampedContCfi = contCfi * cfiScale;

    let chart = null;
    if (mode === 'qfi_centroid') {
      const pVals = Array.from({ length: 21 }, (_, i) => Number((0.05 * i).toFixed(2)));
      const sumCsq = centroids.reduce((acc, c) => acc + c.norm * c.norm * G * G, 0);
      const qfiCeil = 100.0 * (1 - 0.85 * t1t2) * Math.exp(-zz);
      chart = {
        x_label: 'Block Dephasing Probability p',
        y_label: 'Quantum Fisher Information Retention (%)',
        x_values: pVals,
        series: {
          'TopoNull Optimal': pVals.map((p) => (dfsLocked ? qfiCeil : Math.max(12, qfiCeil - 52 * p * sumCsq))),
          'Balanced Baseline': pVals.map((p) => (N % (2 * G) === 0 ? qfiCeil : Math.max(24, qfiCeil - 38 * p))),
          'Contiguous Halves': pVals.map((p) => Math.max(8, qfiCeil - 78 * p)),
        },
        ibm_qpu_overlay: null,
      };
    } else if (mode === 'subradiant_qed') {
      const aVals = Array.from({ length: 25 }, (_, i) => Number((0.05 + 0.009 * i).toFixed(3)));
      const dampQED = Math.max(0.2, 1 - 1.2 * t1t2 - 0.9 * zz);
      chart = {
        x_label: 'Atomic Ring Spacing a / λ',
        y_label: 'Subradiant Lifetime Enhancement (τ / τ₀)',
        x_values: aVals,
        series: {
          'TopoNull Optimal': aVals.map((a) => dampQED * 9.8 * Math.pow(0.08 / a, 2.7) * (dfsLocked ? 1.15 : 0.75)),
          'Balanced Baseline': aVals.map((a) => dampQED * 9.5 * Math.pow(0.08 / a, 2.45)),
          'Contiguous Halves': aVals.map((a) => dampQED * 4.9 * Math.pow(0.08 / a, 1.4)),
        },
        ibm_qpu_overlay: null,
      };
    } else {
      const visOpt = (dfsLocked ? 0.82 : 0.66) * visFactor;
      const visBal = 0.73 * visFactor;
      const visHalves = 0.33 * visFactor;
      chart = {
        x_label: 'Interrogation Phase φ (rad)',
        y_label: 'Ramsey Parity ⟨Π(φ)⟩',
        x_values: phases,
        series: {
          'TopoNull Optimal': phases.map((ph) => visOpt * Math.cos(N * 0.5 * ph)),
          'Balanced Baseline': phases.map((ph) => visBal * Math.cos(N * 0.5 * ph)),
          'Contiguous Halves': phases.map((ph) => visHalves * Math.cos(N * 0.5 * ph)),
        },
        ibm_qpu_overlay: qpuRecord,
      };
    }

    return {
      N,
      G,
      mode,
      sigma_deg: params.sigma_deg,
      t1_t2_decay: t1t2,
      zz_crosstalk: zz,
      readout_err: ro,
      qubits,
      optimal_assignment: optimal,
      group_sizes: groupSizes,
      centroids,
      dfs_locked: dfsLocked,
      metrics: {
        qfi_retention_pct: (dfsLocked ? 100.0 : Math.max(24.0, 100.0 - 110.0 * maxNorm)) * (1 - 0.85 * t1t2),
        optimal_cfi: optCfi,
        ideal_cfi: idealCfi,
        stress_active: stressActive,
        balanced_cfi: dampedBalCfi,
        contiguous_cfi: dampedContCfi,
        sql_cfi: N * 0.5,
        subradiant_1p_tau: (params.lattice_a_over_lambda <= 0.085 ? 836.8 : 112.4) * Math.max(0.2, 1 - t1t2),
        subradiant_2p_tau: (params.lattice_a_over_lambda <= 0.1529 ? 10.06 : 2.95) * Math.max(0.2, 1 - t1t2),
        baseline_1p_tau: 18.17,
      },
      chart,
    };
  }

  /* ------------------------------------------------------------------------
     Custom Clinical HIFU Bar / Margin Chart (`#canvas-hifu-chart`)
     ------------------------------------------------------------------------ */
  function renderHifuDoseChart(hifuData) {
    const canvas = $('canvas-hifu-chart');
    if (!canvas || !hifuData || !hifuData.metrics) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;
    const isLight = state.theme === 'light';
    const isCompact = W < 480;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = isLight ? '#f8fafc' : '#101828';
    ctx.fillRect(0, 0, W, H);

    const padL = isCompact ? 118 : 176;
    const padR = isCompact ? 64 : 86;
    const padT = 24;
    const padB = 28;
    const plotW = Math.max(60, W - padL - padR);
    const plotH = Math.max(60, H - padT - padB);

    const minDb = -40;
    const maxDb = 0;
    const xForDb = (db) => {
      const clamped = Math.max(minDb, Math.min(maxDb, db));
      return padL + ((clamped - minDb) / (maxDb - minDb)) * plotW;
    };

    ctx.strokeStyle = isLight ? '#cbd5e1' : '#1e2d47';
    ctx.lineWidth = 1;
    ctx.font = `600 ${isCompact ? '10px' : '11px'} "JetBrains Mono", "SF Mono", monospace`;
    ctx.fillStyle = isLight ? '#475569' : '#9fb0c7';
    ctx.textAlign = 'center';

    for (let db = -40; db <= 0; db += 10) {
      const gx = xForDb(db);
      ctx.beginPath();
      ctx.moveTo(gx, padT - 4);
      ctx.lineTo(gx, padT + plotH);
      ctx.stroke();
      ctx.fillText(`${db}`, gx, padT + plotH + 16);
    }

    const safeX = xForDb(-20);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = isLight ? '#047857' : '#00e676';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(safeX, padT - 6);
    ctx.lineTo(safeX, padT + plotH + 2);
    ctx.stroke();
    ctx.fillStyle = isLight ? '#047857' : '#3df59e';
    ctx.textAlign = 'left';
    ctx.fillText(isCompact ? 'Safe −20dB' : 'OAR Thermal Safety (−20 dB)', safeX + 5, padT + 7);
    ctx.restore();

    const m = hifuData.metrics;
    const bars = [
      {
        label: isCompact ? 'Tumor Focus' : 'Tumor Focus Peak',
        val: Number.isFinite(m.tumor_peak_db) ? m.tumor_peak_db : 0.0,
        color: '#00e5ff',
      },
      {
        label: isCompact ? 'Standard OAR' : 'Baseline OAR Exposure',
        val: Number.isFinite(m.baseline_oar_db) ? m.baseline_oar_db : -13.5,
        color: '#ff4081',
      },
      {
        label: isCompact ? 'TopoNull OAR' : 'TopoNull Shielded OAR',
        val: Number.isFinite(m.optimal_oar_db) ? m.optimal_oar_db : -28.4,
        color: '#00e676',
      },
    ];

    const rowH = plotH / bars.length;
    bars.forEach((b, idx) => {
      const cy = padT + idx * rowH + rowH * 0.5 + 4;
      const barH = Math.min(20, rowH * 0.52);
      const bx = xForDb(b.val);

      ctx.fillStyle = isLight ? '#0f172a' : '#e2e8f0';
      ctx.font = `600 ${isCompact ? '11px' : '12px'} -apple-system, BlinkMacSystemFont, system-ui, sans-serif`;
      ctx.textAlign = 'right';
      ctx.fillText(b.label, padL - 8, cy + 4);

      ctx.fillStyle = isLight ? '#e2e8f0' : '#17233a';
      ctx.beginPath();
      ctx.roundRect(padL, cy - barH / 2, plotW, barH, 5);
      ctx.fill();

      const fillW = Math.max(6, bx - padL);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.roundRect(padL, cy - barH / 2, fillW, barH, 5);
      ctx.fill();

      ctx.fillStyle = isLight ? '#0f172a' : '#f1f5f9';
      ctx.font = `700 ${isCompact ? '10.5px' : '11.5px'} "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.fillText(`${b.val.toFixed(1)} dB`, padL + plotW + 6, cy + 4);
    });
  }

  /* ------------------------------------------------------------------------
     Active Lean 4 Certificate Selection Logic
     ------------------------------------------------------------------------ */
  function getActiveCertificate() {
    if (state.activeTab === 'hifu') {
      return {
        module: 'WaveNulling/FrontierTheorems.lean',
        shortModule: 'FrontierTheorems.lean',
        line: 'L186',
        name: 'self_healing_board_failure_invariance',
        summary:
          'Multi-driver 3D acoustic nulling invariance: per-board multipole cancellation steers driver clock jitter out of the Organ-at-Risk even under board dropouts.',
      };
    }

    if (state.activeTab === 'quantum') {
      if (state.quantumParams.mode === 'subradiant_qed') {
        return {
          module: 'WaveNulling/FrontierTheorems.lean',
          shortModule: 'FrontierTheorems.lean',
          line: 'L45',
          name: 'decoherence_speed_limit_cauchy_schwarz',
          summary:
            'Universal 1/G decoherence speed limit & G=2 anti-synchronization parallelogram law governing collective subradiant 3D Maxwell decay channels.',
        };
      }
      return {
        module: 'WaveNulling/QFICentroid.lean',
        shortModule: 'QFICentroid.lean',
        line: 'L185',
        name: state.quantumParams.allow_asymmetric
          ? 'qfi_zero_centroid_unbalanced_sufficiency'
          : 'qfi_balanced_braunstein_caves',
        summary: state.quantumParams.allow_asymmetric
          ? 'Partition-independent zero-centroid block-projection theorem: vanishing domain moments ∑ w_j² h_j = 0 (including asymmetric (4,2)) lock 100% QFI & DFS immunity.'
          : 'Theorem 5.1 (Eq. 9): Exact closed-form QFI–Centroid Law F_Q = 2 − (4/G) α(|μ|²) ∑ c_g² under correlated control-line dephasing.',
      };
    }

    const p = state.arrayParams;
    if (p.geometry === 'cube' || p.geometry === 'q4') {
      return {
        module: 'WaveNulling/HypercubeLaw.lean',
        shortModule: 'HypercubeLaw.lean',
        line: 'L327',
        name: p.geometry === 'cube' ? 'cube3_shell_root_exists' : 'hypercube_pascal_pairing',
        summary:
          'Theorem 3.3: Pascal binomial pairing identity and machine-checked rational Taylor + IVT root bracket certifying exact hypercube phase crossovers.',
      };
    }
    if (p.allow_asymmetric && state.arrayData && Array.isArray(state.arrayData.group_sizes)) {
      const gs = state.arrayData.group_sizes;
      const isUnbalanced = gs.length > 1 && gs.some((s) => s !== gs[0]);
      if (isUnbalanced) {
        return {
          module: 'WaveNulling/VortexLamLeung.lean',
          shortModule: 'VortexLamLeung.lean',
          line: 'L67',
          name: 'asymmetric_633_escapes',
          summary:
            'Section 4 Parity & Lam–Leung Escape: Relaxing equal clock group sizes shatters Order-0 parity obstructions while preserving Theorem 2.1 universality.',
        };
      }
    }
    if (p.solver === 'sinkhorn') {
      return {
        module: 'WaveNulling/TuranCuts.lean',
        shortModule: 'TuranCuts.lean',
        line: 'L44',
        name: 'turan_clique_bound',
        summary:
          'Section 6 Co-Design: Exact Turán pigeonhole clique lower bound & constant-modulus |w_j| = 1/√N Sinkhorn optimization preventing single-clock collapse.',
      };
    }
    return {
      module: 'WaveNulling/Universality.lean',
      shortModule: 'Universality.lean',
      line: 'L84',
      name: 'order_invariance',
      summary:
        'Theorem 2.1: For any i.i.d. clock error law (|μ| < 1) and independent per-channel jitter (|ν| > 0), optimal topology P* and all crossovers kr* are strictly invariant.',
    };
  }

  /* ------------------------------------------------------------------------
     Right Rail & Mobile Hero Bar Telemetry Updates
     ------------------------------------------------------------------------ */
  function renderPinoutMatrix(items, G, kindPrefix) {
    const grid = $('pinout-pills-grid');
    const legend = $('domain-legend-row');
    if (!grid || !legend || !Array.isArray(items)) return;

    const colors = getDomainColors();
    const counts = new Array(G).fill(0);
    items.forEach((it) => {
      const g = Number.isFinite(it.group) ? it.group : 0;
      if (g >= 0 && g < G) counts[g]++;
    });

    legend.innerHTML = '';
    for (let g = 0; g < G; g++) {
      const chip = document.createElement('span');
      chip.className = 'domain-chip';
      const sw = document.createElement('span');
      sw.className = 'domain-swatch';
      sw.style.backgroundColor = colors[g % colors.length];
      chip.appendChild(sw);
      chip.appendChild(document.createTextNode(`CLK ${g} (${counts[g]})`));
      legend.appendChild(chip);
    }

    grid.innerHTML = '';
    items.forEach((it, idx) => {
      const grp = Number.isFinite(it.group) ? it.group : 0;
      const col = colors[grp % colors.length];
      const signStr = typeof it.sign === 'number' ? (it.sign >= 0 ? '+' : '−') : '';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pinout-pill';
      btn.style.setProperty('--dom-color', col);
      const idStr = `${kindPrefix}${String(idx).padStart(2, '0')}`;
      btn.setAttribute(
        'aria-label',
        `${idStr} ${signStr ? `polarity ${signStr}` : ''} assigned to Clock ${grp}. Activate to cycle clock domain.`
      );

      const leftSpan = document.createElement('span');
      leftSpan.textContent = signStr ? `${idStr}${signStr}` : idStr;

      const rightSpan = document.createElement('span');
      rightSpan.className = 'pinout-clk';
      rightSpan.textContent = `C${grp}`;

      btn.appendChild(leftSpan);
      btn.appendChild(rightSpan);

      btn.addEventListener('click', () => {
        stopAutoPlayReel();
        if (state.activeTab === 'array') {
          cycleArrayEmitterGroup(idx);
        } else if (state.activeTab === 'hifu') {
          cycleHifuEmitterGroup(idx);
        } else if (state.activeTab === 'quantum') {
          cycleQuantumQubitGroup(idx);
        }
      });

      grid.appendChild(btn);
    });
  }

  function updateCertificateCard() {
    const cert = getActiveCertificate();
    $('cert-module-name').textContent = cert.module;
    $('cert-module-line').textContent = cert.line;
    $('cert-theorem-name').textContent = cert.name;
    $('cert-theorem-summary').textContent = cert.summary;
    state.highlightedModule = cert.shortModule;
  }

  function updateMobileHeroBar(label, numericVal, formatter, subText) {
    $('mob-kpi-label').textContent = label;
    tweenNumber($('mob-kpi-value'), numericVal, formatter, $('mobile-hero-bar'));
    $('mob-kpi-sub').textContent = subText;
  }

  function updateRightRailForArray(data) {
    if (!data || !data.metrics) return;
    const m = data.metrics;
    const heroCard = $('kpi-hero-card');
    const stressed = Boolean(m.stress_active || isArrayStressActive());
    const netGain = Number(m.gain_db ?? 0);
    const idealGain = Number.isFinite(Number(m.ideal_gain_db)) ? Number(m.ideal_gain_db) : netGain;

    updateStressUiIndicators();

    $('kpi-gain-label').textContent = stressed ? 'Net Gain (Dirty Lab)' : 'Net Topology Gain';
    const gainBadge = $('kpi-gain-badge');
    gainBadge.classList.toggle('is-amber', stressed);
    gainBadge.textContent = stressed
      ? '⚡ STRESS ACTIVE'
      : data.N === 12 && data.G === 4 && state.arrayParams.allow_asymmetric
        ? 'PARITY BREAK'
        : 'ZERO HARDWARE';

    const fmtGain = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)} dB`;
    tweenNumber($('kpi-gain-value'), netGain, fmtGain, heroCard);

    if (stressed) {
      const floorStr = Number.isFinite(Number(m.noise_floor_db))
        ? ` • Floor ${Number(m.noise_floor_db).toFixed(1)} dB`
        : '';
      $('kpi-gain-sub').textContent = `Clean Ideal Ref: ${fmtGain(idealGain)}${floorStr}`;
    } else {
      $('kpi-gain-sub').textContent = `Dist: ${String(data.distribution || 'gaussian').toUpperCase()} (1−|μ|² = ${Number(
        m.char_factor ?? 0
      ).toFixed(3)})`;
    }

    $('kpi-opt-label').textContent = 'TopoNull Quiet-Zone';
    tweenNumber($('kpi-opt-value'), Number(m.optimal_leakage_db ?? -30), (v) => `${v.toFixed(1)} dB`);
    $('kpi-base-compare').textContent = `vs ${Number(m.baseline_leakage_db ?? -12).toFixed(1)} dB contiguous`;

    $('kpi-order-label').textContent = 'Taylor Null Order';
    const ord = Number(data.cancellation_order ?? 0);
    $('kpi-order-value').textContent = `Order ${ord}`;
    $('kpi-order-sub').textContent = ord > 0 ? 'Multipole moments locked' : 'Order-0 parity trapped';

    const gs = Array.isArray(data.group_sizes) ? data.group_sizes : [];
    const isAsym = gs.length > 1 && gs.some((s) => s !== gs[0]);
    $('kpi-balance-label').textContent = 'Domain Load';
    $('kpi-balance-value').textContent = `(${gs.join(', ')})`;
    $('kpi-balance-sub').textContent = isAsym ? 'Asymmetric Parity-Break' : 'Balanced Allocation';

    tweenNumber($('kpi-latency-value'), Number(m.solve_time_ms ?? 3.0), (v) => `${v.toFixed(1)} ms`);
    const solverMap = {
      cpsat: 'OR-Tools CP-SAT',
      sinkhorn: 'PyTorch Sinkhorn',
      manual: 'Manual Live Rewire',
      'fast-preview': '60 FPS Fast Preview',
    };
    $('kpi-solver-name').textContent = solverMap[m.solver_used] || String(m.solver_used || 'OR-Tools CP-SAT');

    $('badge-baseline-db').textContent = `${Number(m.baseline_leakage_db ?? -12).toFixed(1)} dB`;
    $('badge-optimal-db').textContent = `${Number(m.optimal_leakage_db ?? -32).toFixed(1)} dB`;
    $('tag-active-kr').textContent = `kr = ${Number(data.kr ?? state.arrayParams.kr).toFixed(2)}`;
    if (data.crossover_curve) {
      const ceil = Number(data.crossover_curve.ring_ceiling_kr ?? 2.4048).toFixed(4);
      $('tag-ceiling-kr').textContent =
        data.geometry === 'disk'
          ? `Disk Law kr* ≈ ${Number(data.crossover_curve.disk_asymptotic_kr ?? data.N / (2 * data.G)).toFixed(2)}`
          : `Ring j₀,₁ = ${ceil}`;
    }

    updateMobileHeroBar(
      stressed ? 'Net Gain (Dirty Lab)' : '3D Array Gain',
      netGain,
      fmtGain,
      stressed ? `Ideal Ref: ${fmtGain(idealGain)}` : `Ord ${ord} • (${gs.join(',')})`
    );

    renderPinoutMatrix(data.emitters || [], data.G, 'E');
    updateCertificateCard();
  }

  function updateRightRailForHifu(data) {
    if (!data || !data.metrics) return;
    const m = data.metrics;
    const heroCard = $('kpi-hero-card');
    const stressed = Boolean(m.stress_active || isHifuStressActive());
    const netGain = Number(m.oar_shielding_gain_db ?? 0);
    const idealGain = Number.isFinite(Number(m.ideal_oar_shielding_gain_db))
      ? Number(m.ideal_oar_shielding_gain_db)
      : netGain;

    updateStressUiIndicators();

    $('kpi-gain-label').textContent = stressed ? 'OAR Gain (Aberr+Motion)' : 'OAR Shielding Gain';
    const gainBadge = $('kpi-gain-badge');
    gainBadge.classList.toggle('is-amber', stressed);
    gainBadge.textContent = stressed ? '⚡ CLINICAL STRESS' : m.thermal_safety_status || 'SAFE';

    const fmtGain = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)} dB`;
    tweenNumber($('kpi-gain-value'), netGain, fmtGain, heroCard);
    $('kpi-gain-sub').textContent = stressed
      ? `Clean Ideal Ref: ${fmtGain(idealGain)} • ±${state.hifuParams.breathing_motion_mm.toFixed(1)} mm`
      : 'Organ-at-Risk acoustic sidelobe reduction';

    $('kpi-opt-label').textContent = 'Protected OAR Dose';
    tweenNumber($('kpi-opt-value'), Number(m.optimal_oar_db ?? -28), (v) => `${v.toFixed(1)} dB`);
    $('kpi-base-compare').textContent = `vs ${Number(m.baseline_oar_db ?? -14).toFixed(1)} dB standard`;

    $('kpi-order-label').textContent = 'Tumor:OAR Contrast';
    tweenNumber($('kpi-order-value'), Number(m.tumor_to_oar_contrast_db ?? 28), (v) => `${v.toFixed(1)} dB`);
    $('kpi-order-sub').textContent = `Status: ${m.thermal_safety_status || 'SAFE'}`;

    const gs = Array.isArray(data.group_sizes) ? data.group_sizes : [];
    const isAsym = gs.length > 1 && gs.some((s) => s !== gs[0]);
    $('kpi-balance-label').textContent = 'Driver Board Load';
    $('kpi-balance-value').textContent = `(${gs.join(', ')})`;
    $('kpi-balance-sub').textContent = isAsym ? 'Asymmetric Shielding' : 'Balanced Driver Banks';

    tweenNumber($('kpi-latency-value'), Number(m.solve_time_ms ?? 8.5), (v) => `${v.toFixed(1)} ms`);
    $('kpi-solver-name').textContent = '3D Focal + Null Solver';

    $('badge-hifu-base-db').textContent = `OAR ${Number(m.baseline_oar_db ?? -14).toFixed(1)} dB`;
    $('badge-hifu-opt-db').textContent = `OAR ${Number(m.optimal_oar_db ?? -28).toFixed(1)} dB`;
    $('tag-hifu-contrast').textContent = `Contrast ${Number(m.tumor_to_oar_contrast_db ?? 28).toFixed(1)} dB`;

    const safetyPill = $('hifu-safety-pill');
    const isSafe = String(m.thermal_safety_status || 'SAFE').toUpperCase().includes('SAFE');
    safetyPill.textContent = isSafe ? 'THERMAL OAR SAFE' : 'OAR CAUTION';
    safetyPill.classList.toggle('is-exposed', !isSafe);

    updateMobileHeroBar(
      stressed ? 'HIFU Shield (Stress)' : '3D HIFU OAR Gain',
      netGain,
      fmtGain,
      stressed ? `Ideal Ref: ${fmtGain(idealGain)}` : `${m.thermal_safety_status || 'SAFE'} • ${Number(m.optimal_oar_db ?? -28).toFixed(1)} dB`
    );

    renderPinoutMatrix(data.emitters || [], data.G, 'T');
    updateCertificateCard();
  }

  function updateRightRailForQuantum(data) {
    if (!data || !data.metrics) return;
    const m = data.metrics;
    const mode = data.mode;
    const heroCard = $('kpi-hero-card');
    const stressed = Boolean(m.stress_active || isQuantumStressActive());
    const gainBadge = $('kpi-gain-badge');
    gainBadge.classList.toggle('is-amber', stressed);

    updateStressUiIndicators();

    if (mode === 'subradiant_qed') {
      const ratio = Number(m.subradiant_1p_tau ?? 836.8) / Math.max(0.1, Number(m.baseline_1p_tau ?? 18.17));
      $('kpi-gain-label').textContent = stressed ? '1p Lifetime (NISQ)' : '1-Photon Subradiant τ';
      gainBadge.textContent = stressed ? '⚡ NISQ STRESS' : `${ratio.toFixed(1)}× GAIN`;
      tweenNumber($('kpi-gain-value'), Number(m.subradiant_1p_tau ?? 836.8), (v) => `${v.toFixed(1)} τ₀`, heroCard);
      $('kpi-gain-sub').textContent = `vs ${Number(m.baseline_1p_tau ?? 18.2).toFixed(1)} τ₀ contiguous halves`;

      $('kpi-opt-label').textContent = '2-Photon Full H_eff';
      tweenNumber($('kpi-opt-value'), Number(m.subradiant_2p_tau ?? 10.06), (v) => `${v.toFixed(2)} τ₀`);
      $('kpi-base-compare').textContent = `a/λ = ${state.quantumParams.lattice_a_over_lambda.toFixed(3)} non-Hermitian`;

      $('quantum-chart-title').textContent = '3D Maxwell Vector-QED Subradiant Lifetimes';
      $('quantum-chart-sub').textContent = 'Non-Hermitian H_eff^(2) = Ω^(2) − iΓ^(2)/2 • NEXT → SECTORS crossover at a/λ = 0.1529';
      $('badge-quantum-metric').textContent = `${Number(m.subradiant_1p_tau ?? 836.8).toFixed(1)} τ₀`;

      updateMobileHeroBar(
        '3D Vector-QED τ',
        Number(m.subradiant_1p_tau ?? 836.8),
        (v) => `${v.toFixed(1)} τ₀`,
        `${ratio.toFixed(1)}× vs Halves`
      );
    } else if (mode === 'qfi_centroid') {
      $('kpi-gain-label').textContent = stressed ? 'QFI Retention (Noisy)' : 'QFI Retention';
      gainBadge.textContent = stressed ? '⚡ NISQ STRESS' : data.dfs_locked ? '100% EXACT' : 'PARTIAL LOSS';
      tweenNumber($('kpi-gain-value'), Number(m.qfi_retention_pct ?? 100), (v) => `${v.toFixed(1)}%`, heroCard);
      $('kpi-gain-sub').textContent = stressed
        ? `Clean DFS Ideal: 100.0% • T1/T2=${state.quantumParams.t1_t2_decay.toFixed(2)}`
        : 'Braunstein–Caves Quantum Fisher Information';

      $('kpi-opt-label').textContent = 'Measurable CFI';
      tweenNumber($('kpi-opt-value'), Number(m.optimal_cfi ?? 7.95), (v) => `CFI ${v.toFixed(2)}`);
      $('kpi-base-compare').textContent = `vs ${Number(m.contiguous_cfi ?? 1.34).toFixed(2)} Halves`;

      $('quantum-chart-title').textContent = 'Quantum Fisher Information vs. Block Dephasing';
      $('quantum-chart-sub').textContent = 'Zero-centroid c_g = 0 eliminates quadratic inter-support QFI loss identically';
      $('badge-quantum-metric').textContent = `QFI ${Number(m.qfi_retention_pct ?? 100).toFixed(1)}%`;

      updateMobileHeroBar(
        'QFI Retention',
        Number(m.qfi_retention_pct ?? 100),
        (v) => `${v.toFixed(1)}%`,
        data.dfs_locked ? 'DFS Locked ‖c_g‖=0' : 'Centroid Leakage'
      );
    } else {
      const optCfi = Number(m.optimal_cfi ?? 7.95);
      const idealCfi = Number.isFinite(Number(m.ideal_cfi)) ? Number(m.ideal_cfi) : optCfi;
      const mult = optCfi / Math.max(0.05, Number(m.contiguous_cfi ?? 1.34));
      $('kpi-gain-label').textContent = stressed ? 'Ramsey CFI (NISQ)' : 'Ramsey Parity CFI';
      gainBadge.textContent = stressed ? '⚡ NISQ STRESS' : `${mult.toFixed(2)}× VS HALVES`;
      tweenNumber($('kpi-gain-value'), optCfi, (v) => `${v.toFixed(2)} CFI`, heroCard);
      $('kpi-gain-sub').textContent = stressed
        ? `Clean Ideal Ref: ${idealCfi.toFixed(2)} CFI • ${mult.toFixed(2)}× vs Halves`
        : `Balanced: ${Number(m.balanced_cfi ?? 6.44).toFixed(2)} • SQL: ${Number(m.sql_cfi ?? data.N * 0.5).toFixed(1)}`;

      $('kpi-opt-label').textContent = 'QFI Retention';
      tweenNumber($('kpi-opt-value'), Number(m.qfi_retention_pct ?? 100), (v) => `${v.toFixed(1)}%`);
      $('kpi-base-compare').textContent = `Halves CFI: ${Number(m.contiguous_cfi ?? 1.34).toFixed(2)}`;

      $('quantum-chart-title').textContent = 'Ramsey Parity Fringes & IBM ibm_fez QPU Overlay';
      $('quantum-chart-sub').textContent =
        data.N === 6
          ? 'Real 156q Heron r2 QPU: Asymmetric (4,2) CFI 7.95 [7.64, 8.25] beats Balanced (3,3) 6.44 (+23.3%)'
          : data.N === 8
            ? 'Real 156q Heron r2 QPU: N=8 NEAR DFS achieves CFI 14.09 [13.43, 14.77] (3.52× SQL)'
            : 'Dipole-GHZ Ramsey interferometry under correlated control-line virtual-Rz phase jitter';
      $('badge-quantum-metric').textContent = `CFI = ${optCfi.toFixed(2)}`;

      updateMobileHeroBar(
        stressed ? 'Quantum CFI (NISQ)' : 'IBM ibm_fez CFI',
        optCfi,
        (v) => `${v.toFixed(2)} CFI`,
        stressed ? `Ideal Ref: ${idealCfi.toFixed(2)} CFI` : `${mult.toFixed(2)}× vs Halves`
      );
    }

    const maxNorm = Array.isArray(data.centroids)
      ? data.centroids.reduce((mx, c) => Math.max(mx, Number(c.norm ?? 0)), 0)
      : 0;
    $('kpi-order-label').textContent = 'DFS Centroid Lock';
    $('kpi-order-value').textContent = data.dfs_locked ? 'DFS LOCKED' : 'UNLOCKED';
    $('kpi-order-sub').textContent = `max ‖c_g‖ = ${maxNorm.toFixed(3)}`;

    $('badge-centroid-norm').textContent = `max ‖c_g‖ = ${maxNorm.toFixed(3)}`;
    $('badge-centroid-norm').className = `db-pill ${data.dfs_locked ? 'db-pill-good' : 'db-pill-warn'}`;

    const dfsPill = $('quantum-dfs-pill');
    dfsPill.textContent = data.dfs_locked ? 'ZERO-CENTROID DFS LOCKED' : 'CENTROID LEAKAGE ACTIVE';
    dfsPill.classList.toggle('is-unlocked', !data.dfs_locked);

    const gs = Array.isArray(data.group_sizes) ? data.group_sizes : [];
    const isAsym = gs.length > 1 && gs.some((s) => s !== gs[0]);
    $('kpi-balance-label').textContent = 'Control Line Load';
    $('kpi-balance-value').textContent = `(${gs.join(', ')})`;
    $('kpi-balance-sub').textContent = isAsym ? 'Asymmetric Parity-Break' : 'Balanced Control Lines';

    $('kpi-latency-value').textContent = [4, 6, 8].includes(data.N) ? 'ibm_fez QPU' : 'Exact QED';
    $('kpi-solver-name').textContent = [4, 6, 8].includes(data.N) ? 'Job dcmkkje3bgfs73dtje40' : 'Density Matrix';

    const qpuN = state.ibmQpu[`N_${data.N}`] || state.ibmQpu.N_6;
    if (qpuN) {
      $('qpu-meta-backend').textContent = [4, 6, 8].includes(data.N)
        ? `ibm_fez (156q Heron r2 • N=${data.N})`
        : `Analytic + ibm_fez Reference (N=6)`;
      $('qpu-meta-qubits').textContent = `[${(qpuN.physical_qubits || []).join(', ')}]`;
      $('qpu-meta-depth').textContent = `${qpuN.isa_depth} (${qpuN.two_qubit_gates} CZ gates)`;
      if (data.N === 8) {
        $('qpu-meta-gain').textContent = '14.09 [13.43, 14.77] vs 1.83 Halves (7.68×)';
      } else if (data.N === 4) {
        $('qpu-meta-gain').textContent = '5.62 NEAR vs 3.05 Halves (1.84×)';
      } else {
        $('qpu-meta-gain').textContent = '7.95 Asym(4,2) vs 6.44 Bal / 1.34 Halves (5.95×)';
      }
    }

    renderPinoutMatrix(data.qubits || [], data.G, 'Q');
    updateCertificateCard();
  }

  /* ------------------------------------------------------------------------
     Canvas Rendering Bridge to `window.TopoViz` (`sim_canvas.js`)
     ------------------------------------------------------------------------ */
  function ensureWaveStage() {
    if (state.waveStage) return state.waveStage;
    const cBase = $('canvas-baseline');
    const cOpt = $('canvas-optimal');
    if (!cBase || !cOpt) return null;

    if (window.TopoViz && typeof window.TopoViz.createWaveStage === 'function') {
      state.waveStage = window.TopoViz.createWaveStage(cBase, cOpt, {
        onEmitterClick: (emitterIndex) => {
          stopAutoPlayReel();
          cycleArrayEmitterGroup(emitterIndex);
        },
        onHoverMetric: (info) => {
          const readout = $('hover-readout');
          if (!readout) return;
          if (!info) {
            readout.textContent = '↻ Drag 3D to orbit • Tap node to rewire';
          } else if (typeof info === 'string') {
            readout.textContent = info;
          } else if (typeof info.emitterIndex === 'number') {
            const sideHint = info.side === 'optimal' ? 'Tap/Click to cycle CLK' : 'Baseline emitter';
            readout.textContent = `Emitter E${String(info.emitterIndex).padStart(2, '0')} • CLK ${info.group ?? 0} — ${sideHint}`;
          } else if (Number.isFinite(info.db)) {
            const label = info.side === 'optimal' ? 'TopoNull' : 'Baseline';
            const cx = Number(info.wx ?? info.x ?? 0).toFixed(2);
            const cy = Number(info.wy ?? info.y ?? 0).toFixed(2);
            readout.textContent = `${label} (${cx}, ${cy}) • ${info.db.toFixed(1)} dB`;
          }
        },
      });
      if (state.waveStage) {
        if (typeof state.waveStage.setTheme === 'function') state.waveStage.setTheme(state.theme);
        if (typeof state.waveStage.setViewMode === 'function') state.waveStage.setViewMode(state.arrayViewMode);
        if (typeof state.waveStage.setPlaying === 'function') state.waveStage.setPlaying(state.wavePlaying);
      }
    }
    return state.waveStage;
  }

  function reset3DCameraForStage(stageKind) {
    let ctrl = null;
    let fallbackCanvas = null;
    if (stageKind === 'hifu') {
      ctrl = state.hifuController;
      fallbackCanvas = $('canvas-hifu-optimal');
    } else if (stageKind === 'quantum') {
      ctrl = state.quantumController;
      fallbackCanvas = $('canvas-quantum-topology');
    } else {
      ctrl = state.waveStage;
      fallbackCanvas = $('canvas-optimal');
    }

    if (ctrl && typeof ctrl.resetCamera === 'function') {
      ctrl.resetCamera();
    } else if (ctrl && typeof ctrl.resetView === 'function') {
      ctrl.resetView();
    } else if (ctrl && typeof ctrl.reset3D === 'function') {
      ctrl.reset3D();
    } else if (fallbackCanvas) {
      fallbackCanvas.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true }));
    }
  }

  function renderArrayVisuals(data) {
    if (!data) return;
    // Ensure noise parameters are mirrored onto arrayData so sim_canvas 3D stage sees them
    data.indep_phase_deg = data.indep_phase_deg ?? state.arrayParams.indep_phase_deg;
    data.coupling_strength = data.coupling_strength ?? state.arrayParams.coupling_strength;
    data.multipath_rho = data.multipath_rho ?? state.arrayParams.multipath_rho;

    const ws = ensureWaveStage();
    if (ws && typeof ws.setData === 'function') {
      ws.setData(data);
      if (typeof ws.setViewMode === 'function') ws.setViewMode(state.arrayViewMode);
      if (typeof ws.setPlaying === 'function') {
        ws.setPlaying(state.activeTab === 'array' && state.wavePlaying);
      }
    }
    const cChart = $('canvas-chart');
    if (cChart && window.TopoViz && typeof window.TopoViz.renderCrossoverChart === 'function' && data.crossover_curve) {
      window.TopoViz.renderCrossoverChart(cChart, data.crossover_curve, data.kr ?? state.arrayParams.kr);
    }
    if (state.activeTab === 'array') {
      updateRightRailForArray(data);
    }
  }

  function renderHifuVisuals(data) {
    if (!data) return;
    data.tissue_aberration_deg = data.tissue_aberration_deg ?? state.hifuParams.tissue_aberration_deg;
    data.breathing_motion_mm = data.breathing_motion_mm ?? state.hifuParams.breathing_motion_mm;

    const cBase = $('canvas-hifu-baseline');
    const cOpt = $('canvas-hifu-optimal');
    if (cBase && cOpt && window.TopoViz && typeof window.TopoViz.renderHifuStage === 'function') {
      const maybeCtrl = window.TopoViz.renderHifuStage(cBase, cOpt, data);
      if (maybeCtrl && typeof maybeCtrl === 'object') {
        state.hifuController = maybeCtrl;
      }
    }
    renderHifuDoseChart(data);
    if (state.activeTab === 'hifu') {
      updateRightRailForHifu(data);
    }
  }

  function renderQuantumVisuals(data) {
    if (!data) return;
    data.t1_t2_decay = data.t1_t2_decay ?? state.quantumParams.t1_t2_decay;
    data.zz_crosstalk = data.zz_crosstalk ?? state.quantumParams.zz_crosstalk;
    data.readout_err = data.readout_err ?? state.quantumParams.readout_err;
    data.sigma_deg = data.sigma_deg ?? state.quantumParams.sigma_deg;

    const cTopo = $('canvas-quantum-topology');
    const cChart = $('canvas-quantum-chart');
    if (cTopo && cChart && window.TopoViz && typeof window.TopoViz.renderQuantumStage === 'function') {
      const maybeCtrl = window.TopoViz.renderQuantumStage(cTopo, cChart, data, {
        onQubitClick: (idx) => {
          stopAutoPlayReel();
          cycleQuantumQubitGroup(idx);
        },
      });
      if (maybeCtrl && typeof maybeCtrl === 'object') {
        state.quantumController = maybeCtrl;
      }
    }
    if (state.activeTab === 'quantum') {
      updateRightRailForQuantum(data);
    }
  }

  /* ------------------------------------------------------------------------
     Interactive Element Click-to-Rewire Handlers
     ------------------------------------------------------------------------ */
  function cycleArrayEmitterGroup(idx) {
    const N = state.arrayParams.N;
    const G = state.arrayParams.G;
    if (idx < 0 || idx >= N) return;
    const current =
      Array.isArray(state.arrayParams.manual_assignment) && state.arrayParams.manual_assignment.length === N
        ? state.arrayParams.manual_assignment.slice()
        : Array.isArray(state.arrayData?.optimal_assignment) && state.arrayData.optimal_assignment.length === N
          ? state.arrayData.optimal_assignment.slice()
          : Array.from({ length: N }, (_, j) => Math.floor(j / 2) % G);

    current[idx] = ((current[idx] ?? 0) + 1) % G;
    state.arrayParams.manual_assignment = current;
    state.arrayParams.solver = 'manual';
    $('btn-reset-manual').hidden = false;
    $('btn-solve-cpsat').classList.remove('is-selected');
    $('btn-solve-sinkhorn').classList.remove('is-selected');

    triggerArrayUpdate(true);
  }

  function cycleHifuEmitterGroup(idx) {
    const N = state.hifuParams.N;
    const G = state.hifuParams.G;
    if (idx < 0 || idx >= N) return;
    const current =
      Array.isArray(state.hifuParams.manual_assignment) && state.hifuParams.manual_assignment.length === N
        ? state.hifuParams.manual_assignment.slice()
        : Array.isArray(state.hifuData?.optimal_assignment) && state.hifuData.optimal_assignment.length === N
          ? state.hifuData.optimal_assignment.slice()
          : Array.from({ length: N }, (_, j) => Math.floor(j / 2) % G);
    current[idx] = ((current[idx] ?? 0) + 1) % G;
    state.hifuParams.manual_assignment = current;

    if (state.hifuData && Array.isArray(state.hifuData.emitters)) {
      state.hifuData.optimal_assignment = current;
      const gs = new Array(G).fill(0);
      state.hifuData.emitters.forEach((em, j) => {
        em.group = current[j];
        gs[current[j]]++;
      });
      state.hifuData.group_sizes = gs;
      renderHifuVisuals(state.hifuData);
    }
    triggerHifuUpdate(false);
  }

  function cycleQuantumQubitGroup(idx) {
    const N = state.quantumParams.N;
    const G = state.quantumParams.G;
    if (idx < 0 || idx >= N) return;
    const current =
      Array.isArray(state.quantumParams.manual_assignment) && state.quantumParams.manual_assignment.length === N
        ? state.quantumParams.manual_assignment.slice()
        : Array.isArray(state.quantumData?.optimal_assignment) && state.quantumData.optimal_assignment.length === N
          ? state.quantumData.optimal_assignment.slice()
          : Array.from({ length: N }, (_, j) => Math.floor(j / 2) % G);

    current[idx] = ((current[idx] ?? 0) + 1) % G;
    state.quantumParams.manual_assignment = current;
    $('btn-reset-quantum-manual').hidden = false;

    triggerQuantumUpdate(true);
  }

  /* ------------------------------------------------------------------------
     Instant 60 FPS Preview + 120ms Debounced Backend Sync (`AbortController`)
     ------------------------------------------------------------------------ */
  function setSyncBadge(text) {
    const badge = $('solver-sync-badge');
    if (badge) badge.textContent = text;
  }

  function scheduleBackendFetch(endpoint, payload, onSuccess) {
    clearTimeout(state.debounceTimer);
    if (state.abortCtrl) {
      state.abortCtrl.abort();
      state.abortCtrl = null;
    }

    state.debounceTimer = setTimeout(async () => {
      const ctrl = new AbortController();
      state.abortCtrl = ctrl;
      setSyncBadge('Solving...');

      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!ctrl.signal.aborted && json) {
          onSuccess(json);
          setSyncBadge('Certified Sync');
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        setSyncBadge('60 FPS Preview');
      }
    }, 120);
  }

  function triggerArrayUpdate(immediatePreview = true) {
    updateStressUiIndicators();
    if (immediatePreview) {
      const preview = buildFallbackArrayData(state.arrayParams);
      state.arrayData = preview;
      renderArrayVisuals(preview);
    }
    scheduleBackendFetch('/api/optimize-array', state.arrayParams, (exactData) => {
      state.arrayData = exactData;
      renderArrayVisuals(exactData);
      if (state.activeTab === 'proofs' && state.bomTarget === 'array') {
        renderBomPane();
      }
    });
  }

  function triggerHifuUpdate(immediatePreview = true) {
    updateStressUiIndicators();
    if (immediatePreview) {
      const preview = buildFallbackHifuData(state.hifuParams);
      state.hifuData = preview;
      if (state.activeTab === 'hifu') renderHifuVisuals(preview);
    }
    const payload = {
      N: state.hifuParams.N,
      G: state.hifuParams.G,
      sigma_deg: state.hifuParams.sigma_deg,
      oar_offset_mm: state.hifuParams.oar_offset_mm,
      allow_asymmetric: state.hifuParams.allow_asymmetric,
      freq_mhz: state.hifuParams.freq_mhz,
      tissue_aberration_deg: state.hifuParams.tissue_aberration_deg,
      breathing_motion_mm: state.hifuParams.breathing_motion_mm,
      manual_assignment: state.hifuParams.manual_assignment,
      grid_res: 56,
    };
    scheduleBackendFetch('/api/hifu-simulate', payload, (exactData) => {
      state.hifuData = exactData;
      if (state.activeTab === 'hifu') renderHifuVisuals(exactData);
      if (state.activeTab === 'proofs' && state.bomTarget === 'hifu') {
        renderBomPane();
      }
    });
  }

  function triggerQuantumUpdate(immediatePreview = true) {
    updateStressUiIndicators();
    if (immediatePreview) {
      const preview = buildFallbackQuantumData(state.quantumParams);
      state.quantumData = preview;
      if (state.activeTab === 'quantum') renderQuantumVisuals(preview);
    }
    scheduleBackendFetch('/api/quantum-simulate', state.quantumParams, (exactData) => {
      state.quantumData = exactData;
      if (state.activeTab === 'quantum') renderQuantumVisuals(exactData);
      if (state.activeTab === 'proofs' && state.bomTarget === 'quantum') {
        renderBomPane();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Tab 4: Lean 4 Theorem Explorer & Hardware BOM / SVG / CSV / JSON Exporter
     ------------------------------------------------------------------------ */
  function renderTheoremsList() {
    const container = $('theorems-list');
    if (!container) return;

    const query = state.proofSearchQuery.trim().toLowerCase();
    const modFilter = state.proofModuleFilter;

    const filtered = state.leanTheorems.filter((t) => {
      const modBase = String(t.module || '').split('/').pop();
      if (modFilter !== 'all' && modBase !== modFilter) return false;
      if (!query) return true;
      return (
        String(t.name || '').toLowerCase().includes(query) ||
        String(t.module || '').toLowerCase().includes(query) ||
        String(t.summary || '').toLowerCase().includes(query) ||
        String(t.signature || '').toLowerCase().includes(query)
      );
    });

    container.innerHTML = '';
    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'pane-sub';
      empty.textContent = 'No Lean 4 declarations match the current filter.';
      container.appendChild(empty);
      return;
    }

    filtered.forEach((thm) => {
      const modBase = String(thm.module || '').split('/').pop();
      const article = document.createElement('article');
      article.className = 'theorem-item';
      if (state.highlightedModule && modBase === state.highlightedModule) {
        article.classList.add('is-highlighted');
      }

      const top = document.createElement('div');
      top.className = 'theorem-top';

      const nameCluster = document.createElement('div');
      nameCluster.className = 'theorem-name-cluster';

      const badge = document.createElement('span');
      const isLemma = String(thm.kind || 'theorem').toLowerCase() === 'lemma';
      badge.className = `kind-badge ${isLemma ? 'is-lemma' : ''}`;
      badge.textContent = isLemma ? 'lemma' : 'theorem';

      const h3 = document.createElement('h3');
      h3.className = 'theorem-ident';
      h3.textContent = thm.name;

      nameCluster.appendChild(badge);
      nameCluster.appendChild(h3);

      const loc = document.createElement('span');
      loc.className = 'theorem-loc';
      loc.textContent = `WaveNulling/${modBase}:L${thm.line || 1}`;

      top.appendChild(nameCluster);
      top.appendChild(loc);

      const desc = document.createElement('p');
      desc.className = 'theorem-desc';
      desc.textContent = thm.summary || 'Machine-checked Lean 4 formal verification theorem (0 sorry).';

      article.appendChild(top);
      article.appendChild(desc);

      const fallbackMatch = FALLBACK_LEAN_THEOREMS.find((f) => f.name === thm.name);
      const sigText = thm.signature || fallbackMatch?.signature;
      if (sigText) {
        const pre = document.createElement('pre');
        pre.className = 'theorem-code';
        pre.textContent = sigText;
        article.appendChild(pre);
      }

      container.appendChild(article);
    });
  }

  function getActiveExportBundle() {
    const target = state.bomTarget;
    if (target === 'hifu') {
      const d = state.hifuData || buildFallbackHifuData(state.hifuParams);
      return {
        workbench: 'hifu',
        title: `TopoNull 3D HIFU Shielding (N=${d.N}, G=${d.G})`,
        geometry: 'hemisphere_3d',
        N: d.N,
        G: d.G,
        sigma_deg: d.sigma_deg,
        elements: (d.emitters || []).map((e, i) => ({
          id: `T${String(i).padStart(2, '0')}`,
          index: i,
          x: Number(e.x ?? 0),
          y: Number(e.y ?? 0),
          z: Number(e.z ?? 0),
          sign: 1,
          group: Number(e.group ?? 0),
          phase_deg: Number(e.phase_deg ?? 0),
        })),
        emitters: d.emitters || [],
        optimal_assignment: d.optimal_assignment || [],
        assignment: d.optimal_assignment || [],
        baseline_assignment: d.baseline_assignment || [],
        group_sizes: d.group_sizes || [],
        metrics: d.metrics || {},
        certificate: getActiveCertificate(),
        rawData: d,
      };
    }

    if (target === 'quantum') {
      const d = state.quantumData || buildFallbackQuantumData(state.quantumParams);
      const elems = (d.qubits || []).map((q, i) => ({
        id: `Q${String(i).padStart(2, '0')}`,
        index: i,
        x: Number(q.x ?? 0),
        y: Number(q.y ?? 0),
        z: 0,
        sign: Number(q.sign ?? 1),
        group: Number(q.group ?? 0),
        phase_deg: Number(q.sign ?? 1) >= 0 ? 0 : 180,
      }));
      return {
        workbench: 'quantum',
        mode: d.mode,
        title: `TopoNull Quantum Register (${d.mode}, N=${d.N}, G=${d.G})`,
        geometry: 'quantum_ring',
        N: d.N,
        G: d.G,
        sigma_deg: state.quantumParams.sigma_deg,
        elements: elems,
        emitters: elems,
        qubits: d.qubits || [],
        optimal_assignment: d.optimal_assignment || [],
        assignment: d.optimal_assignment || [],
        group_sizes: d.group_sizes || [],
        dfs_locked: d.dfs_locked,
        centroids: d.centroids || [],
        metrics: d.metrics || {},
        certificate: getActiveCertificate(),
        rawData: d,
      };
    }

    const d = state.arrayData || buildFallbackArrayData(state.arrayParams);
    return {
      workbench: 'array',
      title: `TopoNull Phased Array (${String(d.geometry || 'ring').toUpperCase()}, N=${d.N}, G=${d.G}, kr=${Number(
        d.kr ?? 0.9
      ).toFixed(2)})`,
      geometry: d.geometry || 'ring',
      N: d.N,
      G: d.G,
      kr: d.kr,
      sigma_deg: d.sigma_deg,
      distribution: d.distribution,
      cancellation_order: d.cancellation_order,
      elements: (d.emitters || []).map((e, i) => ({
        id: `E${String(i).padStart(2, '0')}`,
        index: i,
        x: Number(e.x ?? 0),
        y: Number(e.y ?? 0),
        z: Number(e.z ?? 0),
        sign: Number(e.sign ?? 1),
        group: Number(e.group ?? 0),
        phase_deg: Number(e.phase_deg ?? (Number(e.sign ?? 1) >= 0 ? 0 : 180)),
      })),
      emitters: d.emitters || [],
      optimal_assignment: d.optimal_assignment || [],
      assignment: d.optimal_assignment || [],
      baseline_assignment: d.baseline_assignment || [],
      group_sizes: d.group_sizes || [],
      metrics: d.metrics || {},
      certificate: getActiveCertificate(),
      rawData: d,
    };
  }

  function generateFallbackSchematicSVG(bundle) {
    const colors = getDomainColors();
    const elems = bundle.elements || [];
    const G = bundle.G || 2;
    const maxR = Math.max(
      1e-3,
      elems.reduce((m, e) => Math.max(m, Math.hypot(e.x, e.y)), 1)
    );

    const cx = 175;
    const cy = 165;
    const scale = 108 / maxR;

    let chords = '';
    for (let g = 0; g < G; g++) {
      const groupNodes = elems.filter((e) => e.group === g);
      const col = colors[g % colors.length];
      for (let i = 0; i < groupNodes.length; i++) {
        const a = groupNodes[i];
        const b = groupNodes[(i + 1) % groupNodes.length];
        if (groupNodes.length < 2) break;
        const x1 = (cx + a.x * scale).toFixed(1);
        const y1 = (cy - a.y * scale).toFixed(1);
        const x2 = (cx + b.x * scale).toFixed(1);
        const y2 = (cy - b.y * scale).toFixed(1);
        chords += `<path d="M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}" stroke="${col}" stroke-opacity="0.34" stroke-width="1.6" fill="none"/>`;
      }
    }

    let nodes = '';
    elems.forEach((e) => {
      const px = (cx + e.x * scale).toFixed(1);
      const py = (cy - e.y * scale).toFixed(1);
      const col = colors[e.group % colors.length];
      const signChar = e.sign >= 0 ? '+' : '−';
      nodes += `
        <g>
          <circle cx="${px}" cy="${py}" r="10.5" fill="#0b1322" stroke="${col}" stroke-width="2.4"/>
          <text x="${px}" y="${(Number(py) + 3.6).toFixed(1)}" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="10.5" font-weight="700">${signChar}</text>
        </g>`;
    });

    let legend = '';
    for (let g = 0; g < G; g++) {
      const col = colors[g % colors.length];
      const cnt = bundle.group_sizes?.[g] ?? elems.filter((e) => e.group === g).length;
      const ly = 72 + g * 24;
      legend += `
        <rect x="355" y="${ly - 10}" width="12" height="12" rx="3" fill="${col}"/>
        <text x="375" y="${ly}" fill="#e2e8f0" font-family="monospace" font-size="12">CLK ${g} Bus — ${cnt} channels</text>`;
    }

    const metricLine =
      bundle.workbench === 'quantum'
        ? `CFI: ${Number(bundle.metrics.optimal_cfi ?? 7.95).toFixed(2)} | QFI: ${Number(
            bundle.metrics.qfi_retention_pct ?? 100
          ).toFixed(1)}%`
        : bundle.workbench === 'hifu'
          ? `OAR Shield Gain: +${Number(bundle.metrics.oar_shielding_gain_db ?? 8.2).toFixed(1)} dB (${
              bundle.metrics.thermal_safety_status || 'SAFE'
            })`
          : `Net Gain: +${Number(bundle.metrics.gain_db ?? 22.19).toFixed(2)} dB | Optimal: ${Number(
              bundle.metrics.optimal_leakage_db ?? -34.6
            ).toFixed(1)} dB`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320" width="640" height="320">
      <rect width="640" height="320" rx="12" fill="#070b14"/>
      <text x="24" y="30" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="15" font-weight="700">${bundle.title}</text>
      <text x="24" y="48" fill="#38bdf8" font-family="monospace" font-size="11.5">${metricLine}</text>
      <circle cx="${cx}" cy="${cy}" r="110" fill="none" stroke="#1e2d47" stroke-dasharray="4 4"/>
      <circle cx="${cx}" cy="${cy}" r="34" fill="rgba(0,230,118,0.08)" stroke="#00e676" stroke-dasharray="3 3"/>
      ${chords}
      ${nodes}
      <text x="355" y="48" fill="#94a3b8" font-family="monospace" font-size="11" font-weight="700">CLOCK DOMAIN ALLOCATION</text>
      ${legend}
      <text x="355" y="268" fill="#c4b5fd" font-family="monospace" font-size="10.5">Lean 4 Cert: ${bundle.certificate.name}</text>
      <text x="355" y="286" fill="#64748b" font-family="monospace" font-size="10">Generated by TopoNull Studio v3.0 CAD</text>
    </svg>`;
  }

  function buildSchematicSvgString(bundle) {
    if (window.TopoViz && typeof window.TopoViz.exportSchematicSVG === 'function') {
      try {
        const svg = window.TopoViz.exportSchematicSVG({
          activeTab: bundle.workbench,
          workbench: bundle.workbench,
          arrayData: bundle.workbench === 'array' ? bundle.rawData : state.arrayData,
          hifuData: bundle.workbench === 'hifu' ? bundle.rawData : state.hifuData,
          quantumData: bundle.workbench === 'quantum' ? bundle.rawData : state.quantumData,
        });
        if (typeof svg === 'string' && svg.includes('<svg')) {
          return svg;
        }
      } catch (_) {}
    }
    return generateFallbackSchematicSVG(bundle);
  }

  function renderBomPane() {
    const bundle = getActiveExportBundle();
    const colors = getDomainColors();

    $('bom-summary-badge').textContent = `N=${bundle.N} • G=${bundle.G} • (${(bundle.group_sizes || []).join(',')})`;

    const previewBox = $('svg-preview-container');
    if (previewBox) {
      previewBox.innerHTML = buildSchematicSvgString(bundle);
    }

    const tbody = $('bom-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';
    bundle.elements.forEach((el) => {
      const tr = document.createElement('tr');
      const col = colors[el.group % colors.length];
      const coords = `(${el.x.toFixed(2)}, ${el.y.toFixed(2)}${el.z ? `, ${el.z.toFixed(1)}` : ''})`;

      const tdId = document.createElement('td');
      tdId.textContent = el.id;

      const tdCoord = document.createElement('td');
      tdCoord.textContent = coords;

      const tdSign = document.createElement('td');
      tdSign.textContent = el.sign >= 0 ? '+1' : '−1';

      const tdClk = document.createElement('td');
      const dot = document.createElement('span');
      dot.className = 'domain-swatch';
      dot.style.backgroundColor = col;
      dot.style.display = 'inline-block';
      dot.style.marginRight = '6px';
      tdClk.appendChild(dot);
      tdClk.appendChild(document.createTextNode(`CLK_${el.group}`));

      const tdPhase = document.createElement('td');
      tdPhase.textContent = `${el.phase_deg.toFixed(1)}°`;

      tr.appendChild(tdId);
      tr.appendChild(tdCoord);
      tr.appendChild(tdSign);
      tr.appendChild(tdClk);
      tr.appendChild(tdPhase);
      tbody.appendChild(tr);
    });
  }

  function triggerDownload(filename, mimeType, content) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    const toast = $('export-status-toast');
    if (toast) {
      toast.hidden = false;
      toast.textContent = `✓ Exported ${filename} (${(content.length / 1024).toFixed(1)} KB) — Ready for lab / PCB / publication workflow.`;
      clearTimeout(toast._hideTimer);
      toast._hideTimer = setTimeout(() => {
        toast.hidden = true;
      }, 5000);
    }
  }

  /* ------------------------------------------------------------------------
     Workbench Tab Navigation (Desktop ARIA Tablist + Mobile Bottom Thumb Dock)
     ------------------------------------------------------------------------ */
  const TAB_ORDER = ['array', 'hifu', 'quantum', 'proofs'];

  function presetTabForId(presetId) {
    const raw = state.presets[presetId] || FALLBACK_PRESETS[presetId];
    if (!raw) return 'array';
    return (
      raw.tab ||
      raw.workbench ||
      (presetId.includes('hifu')
        ? 'hifu'
        : presetId.includes('ibm') || presetId.includes('subradiant')
          ? 'quantum'
          : 'array')
    );
  }

  function defaultPresetForTab(tabName) {
    if (tabName === 'hifu') return 'hifu_oar_24_4';
    if (tabName === 'quantum') {
      return state.quantumParams.mode === 'subradiant_qed' ? 'subradiant_12_3' : 'ibm_fez_6_2';
    }
    if (tabName === 'array') {
      if (state.arrayParams.N === 12 && state.arrayParams.G === 4 && state.arrayParams.allow_asymmetric) {
        return 'asym_parity_12_4';
      }
      if (state.arrayParams.N === 16 && state.arrayParams.G === 2) {
        return 'ring_vs_disk_16_2';
      }
      return 'ring_12_3';
    }
    return null;
  }

  function syncTourBannerToPreset(presetId) {
    let stepIdx = TOUR_STEPS.findIndex((s) => s.presetId === presetId);
    if (stepIdx < 0) {
      if (presetId === 'subradiant_12_3') stepIdx = 4;
      else if (presetId && presetId.includes('hifu')) stepIdx = 3;
    }
    if (stepIdx >= 0 && stepIdx < TOUR_STEPS.length) {
      state.tourStepIndex = stepIdx;
      const step = TOUR_STEPS[stepIdx];
      $('tour-step-title').textContent = step.title;
      $('tour-step-desc').textContent = step.desc;
      document.querySelectorAll('.tour-step-pill').forEach((btn) => {
        btn.classList.toggle('is-active', Number(btn.dataset.tourStep) === stepIdx);
      });
    }
  }

  function syncPresetDropdownForTab(tabName) {
    if (!['array', 'hifu', 'quantum'].includes(tabName)) return;
    const select = $('preset-select');
    if (!select) return;
    const currentId = select.value;
    let targetId = currentId;
    if (!currentId || presetTabForId(currentId) !== tabName) {
      targetId = defaultPresetForTab(tabName);
    }
    if (targetId && (state.presets[targetId] || FALLBACK_PRESETS[targetId])) {
      const p = Object.assign({}, FALLBACK_PRESETS[targetId] || {}, state.presets[targetId] || {});
      select.value = targetId;
      $('preset-caption').textContent = p.caption || p.description || p.summary || '';
      syncTourBannerToPreset(targetId);
    }
  }

  function switchWorkbenchTab(tabName, focusTab = false, fromPreset = false) {
    if (!TAB_ORDER.includes(tabName)) return;
    state.activeTab = tabName;

    if (!fromPreset && ['array', 'hifu', 'quantum'].includes(tabName)) {
      state.bomTarget = tabName;
      const bomSel = $('bom-target-select');
      if (bomSel) bomSel.value = tabName;
      syncPresetDropdownForTab(tabName);
    }

    // Update Desktop ARIA tab buttons & Mobile Bottom Dock buttons
    TAB_ORDER.forEach((t) => {
      const btn = $(`tab-${t}`);
      if (btn) {
        const active = t === tabName;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.setAttribute('tabindex', active ? '0' : '-1');
        if (active && focusTab) btn.focus();
      }
      const mobBtn = $(`mob-tab-${t}`);
      if (mobBtn) {
        mobBtn.classList.toggle('is-active', t === tabName);
      }
    });

    const isProofs = tabName === 'proofs';
    $('workbench-3col').hidden = isProofs;
    $('panel-proofs').hidden = !isProofs;
    $('mobile-hero-bar').hidden = isProofs;

    if (!isProofs) {
      $('panel-array').hidden = tabName !== 'array';
      $('panel-hifu').hidden = tabName !== 'hifu';
      $('panel-quantum').hidden = tabName !== 'quantum';

      $('controls-array').hidden = tabName !== 'array';
      $('controls-hifu').hidden = tabName !== 'hifu';
      $('controls-quantum').hidden = tabName !== 'quantum';
    }

    updateStressUiIndicators();

    if (state.waveStage && typeof state.waveStage.setPlaying === 'function') {
      state.waveStage.setPlaying(tabName === 'array' && state.wavePlaying);
    }

    requestAnimationFrame(() => {
      if (tabName === 'array') {
        if (state.waveStage && typeof state.waveStage.resize === 'function') {
          state.waveStage.resize();
        }
        renderArrayVisuals(state.arrayData || buildFallbackArrayData(state.arrayParams));
      } else if (tabName === 'hifu') {
        if (!state.hifuData) {
          triggerHifuUpdate(true);
        } else {
          renderHifuVisuals(state.hifuData);
        }
      } else if (tabName === 'quantum') {
        if (!state.quantumData) {
          triggerQuantumUpdate(true);
        } else {
          renderQuantumVisuals(state.quantumData);
        }
      } else if (tabName === 'proofs') {
        renderTheoremsList();
        renderBomPane();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Presets, Guided Tour & Auto-Play Demo Reel
     ------------------------------------------------------------------------ */
  function syncArrayControlsToDom() {
    const p = state.arrayParams;
    $('ctrl-geometry').value = p.geometry;
    $('ctrl-n').value = String(p.N);
    $('out-n').textContent = String(p.N);
    $('ctrl-n').setAttribute('aria-valuetext', `${p.N} emitters`);

    const isFixedHypercube = p.geometry === 'cube' || p.geometry === 'q4';
    $('ctrl-n').disabled = isFixedHypercube;
    $('hint-geometry-n').textContent = isFixedHypercube
      ? `Fixed ${p.N}-vertex hypercube manifold`
      : 'Even dipole balance across aperture';

    $('ctrl-g').value = String(p.G);
    $('out-g').textContent = String(p.G);
    $('ctrl-g').setAttribute('aria-valuetext', `${p.G} clock domains`);

    $('ctrl-kr').value = String(p.kr);
    $('out-kr').textContent = `${p.kr.toFixed(2)} (${(p.kr / (2 * Math.PI)).toFixed(2)}λ)`;
    $('ctrl-kr').setAttribute('aria-valuetext', `kr ${p.kr.toFixed(2)}`);

    $('ctrl-sigma').value = String(p.sigma_deg);
    $('out-sigma').textContent = `${Math.round(p.sigma_deg)}°`;
    $('ctrl-sigma').setAttribute('aria-valuetext', `${Math.round(p.sigma_deg)} degrees`);

    $('ctrl-dist').value = p.distribution;
    $('ctrl-asym').checked = Boolean(p.allow_asymmetric);

    $('ctrl-indep-phase').value = String(p.indep_phase_deg);
    $('out-indep-phase').textContent = `${p.indep_phase_deg.toFixed(1)}°`;
    $('ctrl-indep-phase').setAttribute('aria-valuetext', `${p.indep_phase_deg.toFixed(1)} degrees independent phase noise`);

    $('ctrl-coupling').value = String(p.coupling_strength);
    $('out-coupling').textContent = p.coupling_strength.toFixed(2);
    $('ctrl-coupling').setAttribute('aria-valuetext', `${p.coupling_strength.toFixed(2)} mutual coupling crosstalk`);

    $('ctrl-multipath').value = String(p.multipath_rho);
    $('out-multipath').textContent = p.multipath_rho.toFixed(2);
    $('ctrl-multipath').setAttribute('aria-valuetext', `${p.multipath_rho.toFixed(2)} room multipath scattering`);

    $('ctrl-gain-tol').value = String(p.gain_tol);
    $('out-gain-tol').textContent = `±${p.gain_tol.toFixed(1)}%`;
    $('ctrl-pos-tol').value = String(p.pos_tol_mm);
    $('out-pos-tol').textContent = `±${p.pos_tol_mm.toFixed(1)} mm`;

    $('btn-reset-manual').hidden = p.manual_assignment === null;
    $('btn-solve-cpsat').classList.toggle('is-selected', p.solver === 'cpsat');
    $('btn-solve-sinkhorn').classList.toggle('is-selected', p.solver === 'sinkhorn');
  }

  function syncHifuControlsToDom() {
    const p = state.hifuParams;
    $('hifu-n').value = String(p.N);
    $('out-hifu-n').textContent = String(p.N);
    $('hifu-g').value = String(p.G);
    $('out-hifu-g').textContent = String(p.G);
    $('hifu-sigma').value = String(p.sigma_deg);
    $('out-hifu-sigma').textContent = `${Math.round(p.sigma_deg)}°`;
    $('hifu-oar-dist').value = String(p.oar_offset_mm);
    $('out-hifu-oar-dist').textContent = `${p.oar_offset_mm.toFixed(1)} mm`;
    $('hifu-freq').value = String(p.freq_mhz);
    $('out-hifu-freq').textContent = `${p.freq_mhz.toFixed(1)} MHz`;
    $('hifu-asym').checked = Boolean(p.allow_asymmetric);

    $('hifu-aberration').value = String(p.tissue_aberration_deg);
    $('out-hifu-aberration').textContent = `${Math.round(p.tissue_aberration_deg)}°`;
    $('hifu-aberration').setAttribute('aria-valuetext', `${Math.round(p.tissue_aberration_deg)} degrees tissue phase aberration`);

    $('hifu-breathing').value = String(p.breathing_motion_mm);
    $('out-hifu-breathing').textContent = `${p.breathing_motion_mm.toFixed(1)} mm`;
    $('hifu-breathing').setAttribute('aria-valuetext', `${p.breathing_motion_mm.toFixed(1)} millimeters respiratory motion`);
  }

  function syncQuantumControlsToDom() {
    const p = state.quantumParams;
    $('q-mode').value = p.mode;
    $('q-n').value = String(p.N);
    $('out-q-n').textContent = [4, 6, 8].includes(p.N) ? `${p.N} (ibm_fez QPU)` : String(p.N);
    $('q-g').value = String(p.G);
    $('out-q-g').textContent = String(p.G);
    $('q-asym').checked = Boolean(p.allow_asymmetric);
    $('q-sigma').value = String(p.sigma_deg);
    $('out-q-sigma').textContent = `${Math.round(p.sigma_deg)}°`;
    $('q-dephasing').value = String(p.dephasing_p);
    $('out-q-dephasing').textContent = p.dephasing_p.toFixed(2);
    $('q-lattice').value = String(p.lattice_a_over_lambda);
    $('out-q-lattice').textContent = `${p.lattice_a_over_lambda.toFixed(3)} λ`;

    $('q-t1t2').value = String(p.t1_t2_decay);
    $('out-q-t1t2').textContent = p.t1_t2_decay.toFixed(2);
    $('q-t1t2').setAttribute('aria-valuetext', `${p.t1_t2_decay.toFixed(2)} T1 T2 decoherence floor`);

    $('q-zz').value = String(p.zz_crosstalk);
    $('out-q-zz').textContent = p.zz_crosstalk.toFixed(2);
    $('q-zz').setAttribute('aria-valuetext', `${p.zz_crosstalk.toFixed(2)} parasitic ZZ crosstalk`);

    const roPct = p.readout_err * 100.0;
    $('q-readout').value = String(Number(roPct.toFixed(1)));
    $('out-q-readout').textContent = `${roPct.toFixed(1)}%`;
    $('q-readout').setAttribute('aria-valuetext', `${roPct.toFixed(1)} percent readout SPAM error`);

    $('btn-reset-quantum-manual').hidden = p.manual_assignment === null;
  }

  function applyPresetById(presetId) {
    const raw = state.presets[presetId] || FALLBACK_PRESETS[presetId];
    if (!raw) return;
    const p = Object.assign({}, FALLBACK_PRESETS[presetId] || {}, raw, raw.params || {});

    $('preset-select').value = presetId;
    $('preset-caption').textContent = p.caption || p.description || p.summary || '';
    syncTourBannerToPreset(presetId);

    const targetTab = presetTabForId(presetId);

    if (targetTab === 'hifu') {
      state.hifuParams = Object.assign({}, state.hifuParams, {
        N: Number(p.N ?? 24),
        G: Number(p.G ?? 4),
        sigma_deg: Number(p.sigma_deg ?? 18),
        oar_offset_mm: Number(p.oar_offset_mm ?? 12.0),
        freq_mhz: Number(p.freq_mhz ?? 1.0),
        allow_asymmetric: p.allow_asymmetric !== undefined ? Boolean(p.allow_asymmetric) : true,
        manual_assignment: null,
      });
      state.bomTarget = 'hifu';
      $('bom-target-select').value = 'hifu';
      syncHifuControlsToDom();
      switchWorkbenchTab('hifu', false, true);
      triggerHifuUpdate(true);
      return;
    }

    if (targetTab === 'quantum') {
      state.quantumParams = Object.assign({}, state.quantumParams, {
        mode: p.mode || (presetId.includes('subradiant') ? 'subradiant_qed' : 'dfs_ramsey'),
        N: Number(p.N ?? 6),
        G: Number(p.G ?? 2),
        sigma_deg: Number(p.sigma_deg ?? 15),
        dephasing_p: Number(p.dephasing_p ?? 0.35),
        lattice_a_over_lambda: Number(p.lattice_a_over_lambda ?? 0.08),
        allow_asymmetric: p.allow_asymmetric !== undefined ? Boolean(p.allow_asymmetric) : true,
        manual_assignment: null,
      });
      state.bomTarget = 'quantum';
      $('bom-target-select').value = 'quantum';
      syncQuantumControlsToDom();
      switchWorkbenchTab('quantum', false, true);
      triggerQuantumUpdate(true);
      return;
    }

    state.arrayParams = Object.assign({}, state.arrayParams, {
      geometry: p.geometry || 'ring',
      N: Number(p.N ?? 12),
      G: Number(p.G ?? 3),
      kr: Number(p.kr ?? 0.9),
      sigma_deg: Number(p.sigma_deg ?? 20),
      distribution: p.distribution || 'gaussian',
      allow_asymmetric: Boolean(p.allow_asymmetric),
      solver: p.solver || 'cpsat',
      manual_assignment: null,
    });
    state.bomTarget = 'array';
    $('bom-target-select').value = 'array';
    syncArrayControlsToDom();
    switchWorkbenchTab('array', false, true);
    triggerArrayUpdate(true);
  }

  function activateTourStep(stepIndex) {
    const idx = ((stepIndex % TOUR_STEPS.length) + TOUR_STEPS.length) % TOUR_STEPS.length;
    state.tourStepIndex = idx;
    const step = TOUR_STEPS[idx];

    $('tour-step-title').textContent = step.title;
    $('tour-step-desc').textContent = step.desc;

    document.querySelectorAll('.tour-step-pill').forEach((btn) => {
      const bIdx = Number(btn.dataset.tourStep);
      btn.classList.toggle('is-active', bIdx === idx);
    });

    applyPresetById(step.presetId);
  }

  function stopAutoPlayReel() {
    if (!state.reelActive) return;
    state.reelActive = false;
    if (state.reelRafId) {
      cancelAnimationFrame(state.reelRafId);
      state.reelRafId = null;
    }
    const btn = $('btn-autoplay-reel');
    if (btn) btn.setAttribute('aria-pressed', 'false');
    $('reel-icon').textContent = '▶';
    $('reel-label').textContent = 'Auto-Play Demo Reel';
    $('reel-label-mobile').textContent = 'Demo';
    $('tour-reel-bar').style.width = '0%';
  }

  function startAutoPlayReel() {
    if (!state.tourOpen) {
      state.tourOpen = true;
      $('tour-banner').hidden = false;
      $('btn-tour-toggle').setAttribute('aria-expanded', 'true');
    }
    state.reelActive = true;
    state.reelStartMs = performance.now();
    state.reelMidActionDone = false;

    $('btn-autoplay-reel').setAttribute('aria-pressed', 'true');
    $('reel-icon').textContent = '⏹';
    $('reel-label').textContent = 'Stop Demo Reel';
    $('reel-label-mobile').textContent = 'Stop';

    activateTourStep(state.tourStepIndex);

    const STEP_DURATION_MS = 5600;
    function tickReel(now) {
      if (!state.reelActive) return;
      const elapsed = now - state.reelStartMs;
      const pct = Math.min(100, (elapsed / STEP_DURATION_MS) * 100);
      $('tour-reel-bar').style.width = `${pct.toFixed(1)}%`;

      if (state.tourStepIndex === 0 && !state.reelMidActionDone && elapsed > 2600) {
        state.reelMidActionDone = true;
        state.arrayParams.distribution = 'bimodal';
        $('ctrl-dist').value = 'bimodal';
        triggerArrayUpdate(true);
      }

      if (elapsed >= STEP_DURATION_MS) {
        state.reelStartMs = now;
        state.reelMidActionDone = false;
        activateTourStep((state.tourStepIndex + 1) % TOUR_STEPS.length);
      }
      state.reelRafId = requestAnimationFrame(tickReel);
    }

    state.reelRafId = requestAnimationFrame(tickReel);
  }

  /* ------------------------------------------------------------------------
     Theme Management (Dark Obsidian <-> Daylight Cleanroom)
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = state.theme;
    try {
      localStorage.setItem('toponull_theme', state.theme);
    } catch (_) {}

    const isLight = state.theme === 'light';
    $('theme-toggle-label').textContent = isLight ? 'Dark' : 'Daylight';
    $('btn-theme-toggle').setAttribute(
      'aria-label',
      isLight ? 'Switch to Dark theme' : 'Switch to Daylight theme'
    );

    if (state.waveStage && typeof state.waveStage.setTheme === 'function') {
      state.waveStage.setTheme(state.theme);
    }
    if (state.activeTab === 'array') renderArrayVisuals(state.arrayData);
    if (state.activeTab === 'hifu') renderHifuVisuals(state.hifuData);
    if (state.activeTab === 'quantum') renderQuantumVisuals(state.quantumData);
  }

  /* ------------------------------------------------------------------------
     Bootstrap & Health API Initialization
     ------------------------------------------------------------------------ */
  async function loadBootstrapAndHealth() {
    try {
      const [healthRes, bootRes] = await Promise.all([
        fetch('/api/health').catch(() => null),
        fetch('/api/bootstrap').catch(() => null),
      ]);

      if (healthRes && healthRes.ok) {
        const h = await healthRes.json();
        state.enginesOnline = h.status === 'ok';
        const dot = $('engine-status-dot');
        const tag = $('engine-live-tag');
        if (state.enginesOnline) {
          dot.classList.add('is-online');
          const eng = h.engines || {};
          const activeList = [
            eng.ortools ? 'OR-Tools CP-SAT' : 'Exact Combinatorial',
            eng.torch ? 'PyTorch Sinkhorn' : 'Sinkhorn Co-Design',
            'Lean 4 Certified (23 Theorems)',
          ];
          $('engine-status-text').textContent = activeList.join(' • ');
          tag.textContent = 'LIVE ENGINE';
        }
      } else {
        $('engine-status-dot').classList.remove('is-online');
        $('engine-live-tag').textContent = 'CLIENT PREVIEW';
      }

      if (bootRes && bootRes.ok) {
        const b = await bootRes.json();

        if (b.ibm_qpu && typeof b.ibm_qpu === 'object') {
          state.ibmQpu = Object.assign({}, FALLBACK_IBM_QPU, b.ibm_qpu);
        }

        if (Array.isArray(b.lean_theorems) && b.lean_theorems.length > 0) {
          state.leanTheorems = b.lean_theorems.map((t) => {
            const fb = FALLBACK_LEAN_THEOREMS.find((x) => x.name === t.name);
            return Object.assign({}, fb || {}, t);
          });
          const allPill = document.querySelector('.mod-pill[data-module="all"]');
          if (allPill) allPill.textContent = `All (${state.leanTheorems.length})`;
        }

        if (b.presets) {
          const list = Array.isArray(b.presets)
            ? b.presets
            : Object.entries(b.presets).map(([k, v]) => Object.assign({ id: k }, v));

          const select = $('preset-select');
          if (list.length > 0 && select) {
            select.innerHTML = '';
            list.forEach((item, index) => {
              const id = item.id || `preset_${index}`;
              const merged = Object.assign({}, FALLBACK_PRESETS[id] || {}, item, item.params || {});
              state.presets[id] = merged;

              const opt = document.createElement('option');
              opt.value = id;
              opt.textContent = merged.title || merged.name || merged.label || id;
              select.appendChild(opt);
            });
            Object.keys(FALLBACK_PRESETS).forEach((fbId) => {
              if (!state.presets[fbId]) {
                state.presets[fbId] = FALLBACK_PRESETS[fbId];
              }
            });
            select.value =
              state.activeTab === 'hifu'
                ? 'hifu_oar_24_4'
                : state.activeTab === 'quantum'
                  ? state.quantumParams.mode === 'subradiant_qed'
                    ? 'subradiant_12_3'
                    : 'ibm_fez_6_2'
                  : 'ring_12_3';
            syncPresetDropdownForTab(state.activeTab);
          }
        }
      }
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     DOM Event Wiring (Desktop + Mobile Touch & A/B Viewers)
     ------------------------------------------------------------------------ */
  function bindEvents() {
    $('btn-theme-toggle').addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    $('tour-banner').hidden = !state.tourOpen;
    $('btn-tour-toggle').setAttribute('aria-expanded', state.tourOpen ? 'true' : 'false');

    $('btn-tour-toggle').addEventListener('click', () => {
      state.tourOpen = !state.tourOpen;
      $('tour-banner').hidden = !state.tourOpen;
      $('btn-tour-toggle').setAttribute('aria-expanded', state.tourOpen ? 'true' : 'false');
    });

    $('btn-autoplay-reel').addEventListener('click', () => {
      if (state.reelActive) {
        stopAutoPlayReel();
      } else {
        startAutoPlayReel();
      }
    });

    $('btn-export-bom').addEventListener('click', () => {
      stopAutoPlayReel();
      if (['array', 'hifu', 'quantum'].includes(state.activeTab)) {
        state.bomTarget = state.activeTab;
        $('bom-target-select').value = state.bomTarget;
      }
      switchWorkbenchTab('proofs');
      requestAnimationFrame(() => {
        const panel = $('bom-export-panel');
        if (panel) panel.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
      });
    });

    // Mobile Hero Quick-Action Bar (`⚡ Stress-Test` & `Optimize`)
    $('btn-mob-stress').addEventListener('click', () => {
      toggleDirtyLabForTab();
    });

    $('btn-mob-optimize').addEventListener('click', () => {
      stopAutoPlayReel();
      if (state.activeTab === 'hifu') {
        state.hifuParams.manual_assignment = null;
        triggerHifuUpdate(true);
      } else if (state.activeTab === 'quantum') {
        state.quantumParams.manual_assignment = null;
        syncQuantumControlsToDom();
        triggerQuantumUpdate(true);
      } else {
        state.arrayParams.solver = 'cpsat';
        state.arrayParams.manual_assignment = null;
        syncArrayControlsToDom();
        triggerArrayUpdate(true);
      }
    });

    // Stage Toolbar Dirty Lab Stress-Test Toggles & Reset 3D Camera Buttons
    $('btn-stress-array').addEventListener('click', () => toggleDirtyLabForTab('array'));
    $('btn-stress-hifu').addEventListener('click', () => toggleDirtyLabForTab('hifu'));
    $('btn-stress-quantum').addEventListener('click', () => toggleDirtyLabForTab('quantum'));

    $('btn-reset-3d-array').addEventListener('click', () => reset3DCameraForStage('array'));
    $('btn-reset-3d-hifu').addEventListener('click', () => reset3DCameraForStage('hifu'));
    $('btn-reset-3d-quantum').addEventListener('click', () => reset3DCameraForStage('quantum'));

    // Mobile A/B Canvas Focus Switcher (`Split Both` | `TopoNull 3D` | `Standard 3D`)
    document.querySelectorAll('.ab-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const target = pill.dataset.abTarget || 'array';
        const mode = pill.dataset.abMode || 'both';
        state.mobileAbMode[target] = mode;

        const gridId =
          target === 'hifu'
            ? 'grid-hifu-canvases'
            : target === 'quantum'
              ? 'grid-quantum-canvases'
              : 'grid-array-canvases';
        const gridEl = $(gridId);
        if (gridEl) gridEl.setAttribute('data-ab-view', mode);

        document.querySelectorAll(`.ab-pill[data-ab-target="${target}"]`).forEach((btn) => {
          btn.classList.toggle('is-active', btn === pill);
        });

        requestAnimationFrame(() => {
          window.dispatchEvent(new Event('resize'));
        });
      });
    });

    // Mobile Bottom Thumb Navigation Dock + Collapsible Controls Drawer Jump
    document.querySelectorAll('.mob-dock-btn[data-mob-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAutoPlayReel();
        const targetTab = btn.dataset.mobTab;
        if (targetTab) {
          switchWorkbenchTab(targetTab);
          window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        }
      });
    });

    $('btn-mob-controls').addEventListener('click', () => {
      stopAutoPlayReel();
      if (state.activeTab === 'proofs') {
        switchWorkbenchTab('array');
      }
      const rail = $('rail-left-controls');
      if (!rail) return;

      if (state.mobileControlsCollapsed) {
        state.mobileControlsCollapsed = false;
        rail.classList.remove('is-collapsed-mobile');
        $('btn-mob-collapse-controls').setAttribute('aria-expanded', 'true');
        $('mob-collapse-label').textContent = 'Hide Controls ↑';
      }

      const rect = rail.getBoundingClientRect();
      const inView = rect.top >= 0 && rect.top <= window.innerHeight * 0.48;
      if (inView) {
        $('btn-mob-controls').classList.remove('is-open');
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      } else {
        $('btn-mob-controls').classList.add('is-open');
        rail.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }
    });

    $('btn-mob-collapse-controls').addEventListener('click', () => {
      state.mobileControlsCollapsed = !state.mobileControlsCollapsed;
      const rail = $('rail-left-controls');
      if (rail) rail.classList.toggle('is-collapsed-mobile', state.mobileControlsCollapsed);
      $('btn-mob-collapse-controls').setAttribute(
        'aria-expanded',
        state.mobileControlsCollapsed ? 'false' : 'true'
      );
      $('mob-collapse-label').textContent = state.mobileControlsCollapsed
        ? 'Show Controls ↓'
        : 'Hide Controls ↑';
      if (state.mobileControlsCollapsed) {
        $('btn-mob-controls').classList.remove('is-open');
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    });

    // Guided Tour Step Pills
    document.querySelectorAll('.tour-step-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAutoPlayReel();
        activateTourStep(Number(btn.dataset.tourStep || 0));
      });
    });

    $('btn-tour-next').addEventListener('click', () => {
      stopAutoPlayReel();
      activateTourStep(state.tourStepIndex + 1);
    });

    // Desktop ARIA Workbench Tabs
    TAB_ORDER.forEach((tabName, idx) => {
      const tabBtn = $(`tab-${tabName}`);
      if (!tabBtn) return;
      tabBtn.addEventListener('click', () => {
        stopAutoPlayReel();
        switchWorkbenchTab(tabName);
      });
      tabBtn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
          e.preventDefault();
          stopAutoPlayReel();
          let nextIdx = idx;
          if (e.key === 'ArrowRight') nextIdx = (idx + 1) % TAB_ORDER.length;
          if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
          if (e.key === 'Home') nextIdx = 0;
          if (e.key === 'End') nextIdx = TAB_ORDER.length - 1;
          switchWorkbenchTab(TAB_ORDER[nextIdx], true);
        }
      });
    });

    // Global Keyboard Shortcuts (`1`..`4` for tabs, `Space` for Play/Pause)
    window.addEventListener('keydown', (e) => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      const inEditable = ['INPUT', 'SELECT', 'TEXTAREA'].includes(tag) || document.activeElement?.isContentEditable;
      if (inEditable || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key >= '1' && e.key <= '4') {
        stopAutoPlayReel();
        switchWorkbenchTab(TAB_ORDER[Number(e.key) - 1]);
      } else if (e.code === 'Space' && state.activeTab === 'array' && tag !== 'BUTTON' && tag !== 'SUMMARY') {
        e.preventDefault();
        toggleWavePlayPause();
      }
    });

    // Preset Selector
    $('preset-select').addEventListener('change', (e) => {
      stopAutoPlayReel();
      applyPresetById(e.target.value);
    });

    // Array CAD 3-Mode View Switcher (`3d_wave` | `live_wave` | `heatmap`)
    ['btn-mode-3d', 'btn-mode-wave', 'btn-mode-heatmap'].forEach((btnId) => {
      const el = $(btnId);
      if (!el) return;
      el.addEventListener('click', () => {
        const mode = el.dataset.viewMode || '3d_wave';
        state.arrayViewMode = mode;
        if (mode !== 'heatmap') state.wavePlaying = true;
        updateWaveModeUi();
        if (state.waveStage) {
          if (typeof state.waveStage.setViewMode === 'function') state.waveStage.setViewMode(mode);
          if (mode !== 'heatmap' && typeof state.waveStage.setPlaying === 'function') {
            state.waveStage.setPlaying(true);
          }
        }
      });
    });

    $('btn-wave-play').addEventListener('click', () => {
      toggleWavePlayPause();
    });

    // Array CAD Core & Dirty Lab Controls
    $('ctrl-geometry').addEventListener('change', (e) => {
      stopAutoPlayReel();
      const geom = e.target.value;
      state.arrayParams.geometry = geom;
      state.arrayParams.manual_assignment = null;
      if (geom === 'cube') state.arrayParams.N = 8;
      if (geom === 'q4') state.arrayParams.N = 16;
      if (state.arrayParams.solver === 'manual') state.arrayParams.solver = 'cpsat';
      syncArrayControlsToDom();
      triggerArrayUpdate(true);
    });

    $('ctrl-n').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.arrayParams.N = Number(e.target.value);
      state.arrayParams.manual_assignment = null;
      if (state.arrayParams.solver === 'manual') state.arrayParams.solver = 'cpsat';
      syncArrayControlsToDom();
      triggerArrayUpdate(true);
    });

    $('ctrl-g').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.arrayParams.G = Number(e.target.value);
      state.arrayParams.manual_assignment = null;
      if (state.arrayParams.solver === 'manual') state.arrayParams.solver = 'cpsat';
      syncArrayControlsToDom();
      triggerArrayUpdate(true);
    });

    $('ctrl-kr').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.arrayParams.kr = Number(e.target.value);
      syncArrayControlsToDom();
      triggerArrayUpdate(true);
    });

    $('ctrl-sigma').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.arrayParams.sigma_deg = Number(e.target.value);
      syncArrayControlsToDom();
      triggerArrayUpdate(true);
    });

    $('ctrl-dist').addEventListener('change', (e) => {
      stopAutoPlayReel();
      state.arrayParams.distribution = e.target.value;
      triggerArrayUpdate(true);
    });

    $('ctrl-asym').addEventListener('change', (e) => {
      stopAutoPlayReel();
      state.arrayParams.allow_asymmetric = e.target.checked;
      state.arrayParams.manual_assignment = null;
      if (state.arrayParams.solver === 'manual') state.arrayParams.solver = 'cpsat';
      syncArrayControlsToDom();
      triggerArrayUpdate(true);
    });

    $('ctrl-indep-phase').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.arrayParams.indep_phase_deg = Number(e.target.value);
      syncArrayControlsToDom();
      triggerArrayUpdate(true);
    });

    $('ctrl-coupling').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.arrayParams.coupling_strength = Number(e.target.value);
      syncArrayControlsToDom();
      triggerArrayUpdate(true);
    });

    $('ctrl-multipath').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.arrayParams.multipath_rho = Number(e.target.value);
      syncArrayControlsToDom();
      triggerArrayUpdate(true);
    });

    $('ctrl-gain-tol').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.arrayParams.gain_tol = Number(e.target.value);
      syncArrayControlsToDom();
      triggerArrayUpdate(true);
    });

    $('ctrl-pos-tol').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.arrayParams.pos_tol_mm = Number(e.target.value);
      syncArrayControlsToDom();
      triggerArrayUpdate(true);
    });

    $('btn-solve-cpsat').addEventListener('click', () => {
      stopAutoPlayReel();
      state.arrayParams.solver = 'cpsat';
      state.arrayParams.manual_assignment = null;
      syncArrayControlsToDom();
      triggerArrayUpdate(true);
    });

    $('btn-solve-sinkhorn').addEventListener('click', () => {
      stopAutoPlayReel();
      state.arrayParams.solver = 'sinkhorn';
      state.arrayParams.manual_assignment = null;
      syncArrayControlsToDom();
      triggerArrayUpdate(false);
    });

    $('btn-reset-manual').addEventListener('click', () => {
      stopAutoPlayReel();
      state.arrayParams.solver = 'cpsat';
      state.arrayParams.manual_assignment = null;
      syncArrayControlsToDom();
      triggerArrayUpdate(true);
    });

    // HIFU Core & Clinical Imperfection Controls
    $('hifu-n').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.hifuParams.N = Number(e.target.value);
      state.hifuParams.manual_assignment = null;
      syncHifuControlsToDom();
      triggerHifuUpdate(true);
    });

    $('hifu-g').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.hifuParams.G = Number(e.target.value);
      state.hifuParams.manual_assignment = null;
      syncHifuControlsToDom();
      triggerHifuUpdate(true);
    });

    $('hifu-sigma').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.hifuParams.sigma_deg = Number(e.target.value);
      syncHifuControlsToDom();
      triggerHifuUpdate(true);
    });

    $('hifu-oar-dist').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.hifuParams.oar_offset_mm = Number(e.target.value);
      syncHifuControlsToDom();
      triggerHifuUpdate(true);
    });

    $('hifu-freq').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.hifuParams.freq_mhz = Number(e.target.value);
      syncHifuControlsToDom();
      triggerHifuUpdate(true);
    });

    $('hifu-asym').addEventListener('change', (e) => {
      stopAutoPlayReel();
      state.hifuParams.allow_asymmetric = e.target.checked;
      state.hifuParams.manual_assignment = null;
      triggerHifuUpdate(true);
    });

    $('hifu-aberration').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.hifuParams.tissue_aberration_deg = Number(e.target.value);
      syncHifuControlsToDom();
      triggerHifuUpdate(true);
    });

    $('hifu-breathing').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.hifuParams.breathing_motion_mm = Number(e.target.value);
      syncHifuControlsToDom();
      triggerHifuUpdate(true);
    });

    $('btn-solve-hifu').addEventListener('click', () => {
      stopAutoPlayReel();
      state.hifuParams.manual_assignment = null;
      triggerHifuUpdate(true);
    });

    // Quantum Core & NISQ Cryo Stress-Test Controls
    $('q-mode').addEventListener('change', (e) => {
      stopAutoPlayReel();
      state.quantumParams.mode = e.target.value;
      triggerQuantumUpdate(true);
    });

    $('q-n').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.quantumParams.N = Number(e.target.value);
      state.quantumParams.manual_assignment = null;
      syncQuantumControlsToDom();
      triggerQuantumUpdate(true);
    });

    $('q-g').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.quantumParams.G = Number(e.target.value);
      state.quantumParams.manual_assignment = null;
      syncQuantumControlsToDom();
      triggerQuantumUpdate(true);
    });

    $('q-asym').addEventListener('change', (e) => {
      stopAutoPlayReel();
      state.quantumParams.allow_asymmetric = e.target.checked;
      state.quantumParams.manual_assignment = null;
      syncQuantumControlsToDom();
      triggerQuantumUpdate(true);
    });

    $('q-sigma').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.quantumParams.sigma_deg = Number(e.target.value);
      syncQuantumControlsToDom();
      triggerQuantumUpdate(true);
    });

    $('q-dephasing').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.quantumParams.dephasing_p = Number(e.target.value);
      syncQuantumControlsToDom();
      triggerQuantumUpdate(true);
    });

    $('q-lattice').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.quantumParams.lattice_a_over_lambda = Number(e.target.value);
      syncQuantumControlsToDom();
      triggerQuantumUpdate(true);
    });

    $('q-t1t2').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.quantumParams.t1_t2_decay = Number(e.target.value);
      syncQuantumControlsToDom();
      triggerQuantumUpdate(true);
    });

    $('q-zz').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.quantumParams.zz_crosstalk = Number(e.target.value);
      syncQuantumControlsToDom();
      triggerQuantumUpdate(true);
    });

    $('q-readout').addEventListener('input', (e) => {
      stopAutoPlayReel();
      state.quantumParams.readout_err = Number(e.target.value) / 100.0;
      syncQuantumControlsToDom();
      triggerQuantumUpdate(true);
    });

    $('btn-solve-quantum').addEventListener('click', () => {
      stopAutoPlayReel();
      state.quantumParams.manual_assignment = null;
      syncQuantumControlsToDom();
      triggerQuantumUpdate(true);
    });

    $('btn-reset-quantum-manual').addEventListener('click', () => {
      stopAutoPlayReel();
      state.quantumParams.manual_assignment = null;
      syncQuantumControlsToDom();
      triggerQuantumUpdate(true);
    });

    // Right-Rail Lean Certificate Jump Button
    $('btn-inspect-proof').addEventListener('click', () => {
      stopAutoPlayReel();
      const cert = getActiveCertificate();
      state.proofModuleFilter = cert.shortModule || 'all';
      document.querySelectorAll('.mod-pill').forEach((p) => {
        p.classList.toggle('is-active', p.dataset.module === state.proofModuleFilter);
      });
      switchWorkbenchTab('proofs');
    });

    // Tab 4: Proof Filter & BOM Export Controls
    $('proof-search').addEventListener('input', (e) => {
      state.proofSearchQuery = e.target.value;
      renderTheoremsList();
    });

    document.querySelectorAll('.mod-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.proofModuleFilter = pill.dataset.module || 'all';
        document.querySelectorAll('.mod-pill').forEach((p) => p.classList.toggle('is-active', p === pill));
        renderTheoremsList();
      });
    });

    $('bom-target-select').addEventListener('change', (e) => {
      state.bomTarget = e.target.value;
      renderBomPane();
    });

    $('btn-dl-svg').addEventListener('click', () => {
      const bundle = getActiveExportBundle();
      const svg = buildSchematicSvgString(bundle);
      triggerDownload(
        `toponull_${bundle.workbench}_N${bundle.N}_G${bundle.G}_schematic.svg`,
        'image/svg+xml;charset=utf-8',
        svg
      );
    });

    $('btn-dl-csv').addEventListener('click', () => {
      const bundle = getActiveExportBundle();
      const header = 'Channel_ID,Index,X,Y,Z,Polarity_Sign,Clock_Domain,Phase_Deg\n';
      const rows = bundle.elements
        .map(
          (e) =>
            `${e.id},${e.index},${e.x.toFixed(5)},${e.y.toFixed(5)},${e.z.toFixed(5)},${e.sign >= 0 ? '+1' : '-1'},CLK_${
              e.group
            },${e.phase_deg.toFixed(2)}`
        )
        .join('\n');
      triggerDownload(
        `toponull_${bundle.workbench}_N${bundle.N}_G${bundle.G}_pinout_bom.csv`,
        'text/csv;charset=utf-8',
        header + rows + '\n'
      );
    });

    $('btn-dl-json').addEventListener('click', () => {
      const bundle = getActiveExportBundle();
      const spec = {
        platform: 'TopoNull Studio v3.0',
        generated_at: new Date().toISOString(),
        workbench: bundle.workbench,
        title: bundle.title,
        topology: {
          geometry: bundle.geometry,
          N: bundle.N,
          G: bundle.G,
          group_sizes: bundle.group_sizes,
          optimal_assignment: bundle.optimal_assignment,
        },
        metrics: bundle.metrics,
        lean4_formal_certificate: bundle.certificate,
        pinout_channels: bundle.elements,
      };
      triggerDownload(
        `toponull_${bundle.workbench}_N${bundle.N}_G${bundle.G}_codesign_spec.json`,
        'application/json;charset=utf-8',
        JSON.stringify(spec, null, 2)
      );
    });

    window.addEventListener('resize', () => {
      if (state.activeTab === 'array') {
        if (state.waveStage && typeof state.waveStage.resize === 'function') state.waveStage.resize();
        if (state.arrayData) renderArrayVisuals(state.arrayData);
      } else if (state.activeTab === 'hifu' && state.hifuData) {
        renderHifuVisuals(state.hifuData);
      } else if (state.activeTab === 'quantum' && state.quantumData) {
        renderQuantumVisuals(state.quantumData);
      }
    });
  }

  function updateWaveModeUi() {
    const mode = state.arrayViewMode;
    ['btn-mode-3d', 'btn-mode-wave', 'btn-mode-heatmap'].forEach((id) => {
      const el = $(id);
      if (!el) return;
      const active = el.dataset.viewMode === mode;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    $('wave-play-icon').textContent = state.wavePlaying ? '⏸' : '▶';
    $('wave-play-text').textContent = state.wavePlaying ? 'Pause' : 'Play';
    $('btn-wave-play').setAttribute(
      'aria-label',
      state.wavePlaying ? 'Pause live wavefront animation' : 'Play live wavefront animation'
    );
  }

  function toggleWavePlayPause() {
    if (state.arrayViewMode === 'heatmap') {
      state.arrayViewMode = '3d_wave';
      state.wavePlaying = true;
      if (state.waveStage && typeof state.waveStage.setViewMode === 'function') {
        state.waveStage.setViewMode('3d_wave');
      }
    } else {
      state.wavePlaying = !state.wavePlaying;
    }
    updateWaveModeUi();
    if (state.waveStage && typeof state.waveStage.setPlaying === 'function') {
      state.waveStage.setPlaying(state.wavePlaying);
    }
  }

  /* ------------------------------------------------------------------------
     Boot Sequence (Defaults directly into 60 FPS 3D Live Hologram!)
     ------------------------------------------------------------------------ */
  async function initApp() {
    let savedTheme = 'dark';
    try {
      savedTheme = localStorage.getItem('toponull_theme') || 'dark';
    } catch (_) {}
    applyTheme(savedTheme);

    syncArrayControlsToDom();
    syncHifuControlsToDom();
    syncQuantumControlsToDom();
    updateWaveModeUi();
    updateStressUiIndicators();
    bindEvents();

    // Instant frame-0 3D Live Hologram preview!
    state.arrayData = buildFallbackArrayData(state.arrayParams);
    renderArrayVisuals(state.arrayData);

    await loadBootstrapAndHealth();
    triggerArrayUpdate(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
