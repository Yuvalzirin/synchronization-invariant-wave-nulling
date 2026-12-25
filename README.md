# Synchronization-Invariant Wave Nulling: Wiring Topology as a Physical Degree of Freedom

**Author:** Yuval Zirin  
**Manuscripts:**
- **Focused Journal Letter (3 pages, mathematically certified core):** [`paper/wave_nulling_letter.pdf`](paper/wave_nulling_letter.pdf) ([`paper/wave_nulling_letter.tex`](paper/wave_nulling_letter.tex))
- **Comprehensive Monograph & Exploratory Appendix (21 pages, 11 figures):** [`paper/universal_wave_nulling_monograph.pdf`](paper/universal_wave_nulling_monograph.pdf) ([`paper/universal_wave_nulling_monograph.tex`](paper/universal_wave_nulling_monograph.tex))

---

## Overview

Coherent wave arrays in acoustics, millimeter-wave phased arrays, optical nulling interferometry, therapeutic ultrasound, and quantum emitter networks are routinely partitioned into $G$ unsynchronized or partially correlated clock, local-oscillator (LO), amplifier, or control-line domains. This repository provides the complete mathematical proofs, **Lean 4** formalizations, exact algebraic Bernstein certificates, and reproducible Python / Qiskit / Cirq verification suites establishing discrete **assignment topology** $P : \{0,\dots,N-1\} \to \{1,\dots,G\}$ as an independent physical degree of freedom requiring zero additional synchronization hardware.

### Core Certified Results

1. **Distributional Universality (Theorem 2.1, algebraic core Lean 4 verified):** For arbitrary i.i.d. inter-clock phase distributions ($|\mu| < 1$) and independent per-channel jitter ($|\nu| > 0$), the complete preference ordering over all partitions $P$ (balanced or unbalanced) and every critical crossover radius $kr^*$ are strictly distribution-invariant and governed by $\operatorname{Tr}(W_r M_P)$.
2. **Exact Finite-Radius Phase Diagrams, Hypercube Fold Bifurcations & Asymptotic Scaling Laws (Section 3, exact Bernstein + 3D-cube IVT Lean 4 + 50-digit `mpmath.iv`):**
   - Strengthens adjacent-polygon (`NEAR`) dominance among all $G!$ maximal-order partitions ($N = 2Gs$, with corrected Bessel normalization $L = (t/2)^s / s!$) up to $kr \le 9.5469$ ($s = 6$).
   - Certifies exact continuum crossovers (zero floating-point error) in $\mathbb{Z}[\sqrt{2}]$, $\mathbb{Z}[\sqrt{3}]$, and $\mathbb{Q}$ across 2D polygons, the 3D cube (exact **8-way degeneracy**), and all $6{,}435$ balanced partitions of the 4D hypercube $Q_4$ (re-entrant $3 \to 0 \to 1 \to 2$ order cascade).
   - Proves exact asymptotic scaling laws across three regimes (`code/asymptotic_scaling_laws.py` -> `data/asymptotic_scaling_results.json`): (i) **2D Ring-vs.-Disk dichotomy** as $s = N/(2G) \to \infty$ ($O(1)$ ring ceiling $kr_{\mathrm{ring}}^* \to j_{0,1}^- = 2.4048$ via `SIGN_G` and $G=3$ template `(0,0,1,2,1,2)^s`, vs. linear disk growth $kr_{\mathrm{disk},\,\mathrm{NEAR}\leftrightarrow\mathrm{HALVES}}^*(4s,2) = s - \frac{1}{2}s^{1/3}(\ln s)^{2/3} + O(s^{1/3}\ln\ln s)$); (ii) **fixed-$m=2s, G \to \infty$ dichotomy** ($s=1$ exact additive perfect-matching slopes $0.5530\,G$ at $h^*=2$ on Ring and $1.2061\,G$ at $h^*=8$ on Disk vs. $s=2$ universal $O(1)$ antipodal-dipole limits $1.0347$ Ring and $1.3002$ Disk); and (iii) **high-dimensional $Q_d$ `FACE`-vs.-`HALF` law** $\frac{\sqrt{d}}{2}j_{\nu,1} + O(2^{-d/4}) \sim \frac{1}{4}d^{3/2}$ with two and only two shell fold bifurcations ($d=5 \to 6$ and $d=22 \to 23$) plus an exact Order-1 Walsh–Hadamard intermediate phase (`PARITY_5`) overtaking `FACE` strictly before `HALF` on $Q_6$ ($6.2569 < 6.7843$ shell; $7.8908 < 7.9793$ ball).
3. **Asymmetric Clock Allocation & Lam–Leung OAM Obstruction (Section 4, Lam–Leung arithmetic core Lean 4 verified):**
   - Relaxing equal group sizes shatters Order-0 parity barriers ($+22.19\text{ dB}$ on $(N=12, G=4)$ with a clock-size phase transition $(4,4,2,2) \to (6,2,2,2)$ at $kr^* = 0.967481$).
   - Identifies a cube-root-of-unity Lam–Leung obstruction locking all $5{,}775$ balanced partitions of $(N=12, G=3, \ell=4)$ OAM vortex arrays at Order 0, broken by $+16.62\text{ dB}$ via asymmetric $(6,3,3)$ allocation.
4. **Quantum Metrology, 3D Maxwell QED, & NISQ Circuits (Section 5):**
   - Exact closed-form **QFI–Centroid Law** for balanced partitions ($N \ge 3$, uniform amplitudes) under block dephasing (and partition-independent zero-centroid sufficiency $\mathbf{c}_g = \mathbf{0} \implies \mathcal{F}_Q = 2$).
   - $46\times$ single-photon subradiant lifetime enhancement ($836.8\tau_0$) and $G=3$ two-photon Pauli-antibunching crossover reversal in 3D vector-QED atomic rings (preserved under the full non-Hermitian $H_{\mathrm{eff}}^{(2)} = \Omega^{(2)} - \frac{i}{2}\Gamma^{(2)}$: `NEXT` $10.06 > 9.51\tau_0$ at $a=0.08\lambda$, `SECTORS` wins above $a/\lambda = 0.1529$).
   - Full $2^N \times 2^N$ noisy density-matrix NISQ benchmarks ($N=4,6,8$, including unrotated $N=6$ hexagon `ASYM(4,2)` CFI $= 5.59$ vs. balanced $(3,3)$ $4.87$, $3.43\times$ vs. `HALVES`; framed honestly as an application of a known Dipole-GHZ DFS mechanism) and **live superconducting hardware execution on a 156-qubit IBM Heron r2 QPU (`ibm_fez`, Job ID `dcmkkje3bgfs73dtje40`, `data/ibm_qpu_results.json`, with correlated line jitter injected digitally via virtual-$R_z$ frame rotations at zero idle delay $\tau=0$)** demonstrating $N=8$ measurable parity CFI $= 14.09$ (95% CI $[13.43, 14.77]$, $3.52\times$ ideal noiseless SQL, $7.68\times$ vs. `HALVES`) and $N=6$ asymmetric $(4,2)$ DFS parity-wall breaking over balanced $(3,3)$ (CFI $= 7.95$, CI $[7.64, 8.25]$ vs. $6.44$, CI $[5.73, 7.15]$, $+23.3\%$, $5.95\times$ vs. `HALVES`).
5. **Turán-SDP Zero Duality Gap & Fair Constant-Modulus Co-Design (Section 6, Turán clique inequality Lean 4 verified):**
   - Augmenting circulant DNN-SDPs with metric, Turán pigeonhole clique, and hypermetric cuts closes the integrality gap to $100.000\%$ across tested circulant $G \in \{2,3,4\}$ benchmarks ($N \in \{8,12\}$, including post-crossover $G=2$ instances left loose at $61.0\%$--$91.8\%$ by metric cuts, and $97.31\%$ on $(12,3)$ at $kr=1.6$).
   - Exposes *single-clock collapse* ($98.8\%$ power on one clock) in unconstrained robust beamforming and resolves it via fair constant-modulus ($|w_j| = 1/\sqrt{N}$) differentiable PyTorch Sinkhorn co-design (`code/reproduce_sinkhorn_cpsat.py`, $N=24, G=3$).

---

## Repository Structure

- `paper/` — LaTeX sources and compiled PDFs for both [`wave_nulling_letter.tex`](paper/wave_nulling_letter.tex) (3-page Letter) and [`universal_wave_nulling_monograph.tex`](paper/universal_wave_nulling_monograph.tex) (21-page Monograph + Appendix A).
- `lean/` — Formal **Lean 4 (`v4.20.0`) + Mathlib (`v4.20.0`)** verification project (`6` modules, `23` theorems, `2` public lemmas, `0` errors, `0` warnings, `0` `sorry`, standard Lean axioms only):
  - `WaveNulling/Universality.lean` — Theorem 2.1 algebraic reduction (`distributional_universality_decomp`, `order_invariance` + lemma `coherenceWeight_eq`).
  - `WaveNulling/HypercubeLaw.lean` — Pascal pairing (`hypercube_pascal_pairing`), `d=3` closed form, unconditional alternating Taylor bounds for $\sin,\cos$ on $z \ge 0$ (`trig_taylor_bounds`), and exact rational IVT root certifications (`cube3_shell_root_exists`, `cube3_ball_root_exists`).
  - `WaveNulling/VortexLamLeung.lean` — Cube-root Lam–Leung obstruction & $(6,3,3)$ escape (`cube_roots_vanishing_forces_equal_counts`, `cube_roots_vanishing_div_three`, `lam_leung_blocks_balanced_4`, `asymmetric_633_escapes`).
  - `WaveNulling/TuranCuts.lean` — Exact doubled Turán pigeonhole clique inequality (`turan_clique_bound` + lemma `int_quad_lower`).
  - `WaveNulling/QFICentroid.lean` — Finite-dimensional Braunstein–Caves algebraic spectral identity, eigenvalue prefactor reduction to Eq. (9), and partition-independent block-projection zero-moment sufficiency.
  - `WaveNulling/FrontierTheorems.lean` — Universal $1/G$ Cauchy–Schwarz decoherence floor, $G=2$ anti-synchronization parallelogram law, nearly-balanced Parseval minimax bound & both Gauss–Paley complex-norm sign conventions, and multi-board self-healing moment invariance.
- `code/` — Self-contained Python & quantum verification suites:
  - `run_all.py` — Master algebraic, Potts, 3D room co-design, 1- & 2-photon 3D Maxwell QED (both $\Gamma^{(2)}$ and full $H_{\mathrm{eff}}^{(2)}$), QFI–Centroid, and Turán-SDP verifier.
  - `extended_frontier_suite.py` — Exact $\mathbb{Q}$-certification of $Q_4$ (all 6,435 partitions, including bracket interior), asymmetric wall breaking, and full-density-matrix NISQ benchmarks ($N=4,6,8$, including unrotated $N=6$ hexagon).
  - `asymptotic_scaling_laws.py` — Exact verification of the 2D Ring-vs.-Disk dichotomy, fixed-$s$ $G\to\infty$ matching/dipole limits, $Q_d$ $\frac{\sqrt{d}}{2}j_{\nu,1}$ law (50-digit `mpmath` through $d=100$), second shell fold bifurcation ($d=22\to 23$), and $Q_6$ `PARITY_5` intermediate phase (`data/asymptotic_scaling_results.json`).
  - `reproduce_sinkhorn_cpsat.py` — PyTorch differentiable Sinkhorn-Knopp fair constant-modulus co-design ($N=24, G=3$), Google OR-Tools CP-SAT 3D Fibonacci sphere ($N=16, G=4$), $Q_4$ shell re-entrant cascade, and $(18,3)$ Turán-SDP threshold check.
  - `cross_disciplinary_breakthroughs.py` — Exploratory extensions (Appendix A & Monograph Figure 11 / `figures/fig10_cross_disciplinary_frontiers.png`: 3D focused ultrasound OAR shielding, Gauss–Paley prime OAM dichotomy, quadrature-orthogonal exoplanet nuller, and self-healing partner muting).
  - `blind_independent_audit.py` — **Zero-project-import** independent audit using 50-digit `mpmath.iv` interval arithmetic, raw zero-Bessel 2D wave Monte-Carlo, and 2D Helmholtz rigid-cylinder multiple-scattering with manufacturing tolerances.
  - `verify_qiskit_cirq.py` — Dual IBM Qiskit + Google Cirq gate-level simulator verification.
  - `ibm_quantum_hardware_experiment.py` — Qiskit Aer, real IBM Quantum Open-Plan (`SamplerV2`) Ramsey parity hardware experiment, and `--reanalyze-json` bootstrap CI auditor.
- `figures/` — Publication figures `fig1_phase_diagram.png` through `fig11_ibm_fez_real_qpu.png`.
- `data/` — Verified JSON outputs (`master_results.json`, `results_summary.json`, `asymptotic_scaling_results.json`, `cross_disciplinary_results.json`, `ibm_qpu_results.json`).
- `app/` & `run_studio.sh` — **TopoNull Studio v3.0**, an interactive local web workbench (FastAPI + real-time 2D/3D acoustic, RF/mmWave, optical, ultrasound, and NISQ quantum simulators, Dirty Lab robustness controls, and live Lean 4 proof viewer) with backend test suite `app/test_backend.py`.
- `original/` — Archival 8-page Hebrew baseline research note (`quiet-zones.pdf`, preserved verbatim for provenance; predates the English bibliography audit and contains an old Ref. `[7]` that was removed from both English manuscripts).

---

## Quick Reproduction

### 1. Python & Quantum Verification Suites (run strictly **without** `-O`)
```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pip install qiskit qiskit-aer qiskit-ibm-runtime cirq

cd code
python run_all.py --out ../data/master_results.json
python extended_frontier_suite.py
python asymptotic_scaling_laws.py
python reproduce_sinkhorn_cpsat.py
python cross_disciplinary_breakthroughs.py
python blind_independent_audit.py
python verify_qiskit_cirq.py --backend all --shots 4000
python ibm_quantum_hardware_experiment.py --mode aer --qubits 4 6 8 --sigma-deg 15
python ibm_quantum_hardware_experiment.py --reanalyze-json
```

*(Optional — real IBM Quantum Open-Plan QPU execution, $0):*
```bash
export IBM_QUANTUM_TOKEN="YOUR_IBM_TOKEN"
python ibm_quantum_hardware_experiment.py --mode ibm_qpu --qubits 4 6 8 --sigma-deg 15 --shots 2048 --out ../data/ibm_qpu_results.json
```

### 2. Lean 4 Formal Verification
```bash
cd lean
lake exe cache get
lake build
```

### 3. TopoNull Studio (Interactive Workbench)
```bash
./run_studio.sh
# Launches local server on 127.0.0.1 port 8765

# Run backend API & physics tests:
.venv/bin/python app/test_backend.py
```

---

## AI Use Disclosure

This project is a human-directed, AI-assisted research effort. Generative AI systems (including Gemini and automated coding/verification agents) drafted the initial research note (`original/quiet-zones.pdf`), codebase, mathematical derivations, Lean 4 formalizations, and manuscripts under the author's prompting, direction, and iterative oversight. The author is not a domain specialist in mathematical physics or quantum optics; accordingly, formal claims are anchored in machine-checked Lean 4 proofs (zero `sorry`, standard axioms only) and reproducible numerical scripts rather than personal domain authority. Independent review by domain experts—both for physical framing and for novelty against existing literature—remains pending.

---

## License

- **Code, Lean 4 proofs, and TopoNull Studio (`code/`, `lean/`, `app/`, `run_studio.sh`):** Licensed under the **MIT License** (see [`LICENSE`](LICENSE)).
- **Manuscripts, figures, and datasets (`paper/`, `figures/`, `data/`):** Licensed under **Creative Commons Attribution 4.0 International (CC BY 4.0)** — free to share and adapt with attribution to Yuval Zirin.
