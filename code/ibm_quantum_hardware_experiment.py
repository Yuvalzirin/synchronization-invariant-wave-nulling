#!/usr/bin/env python3
"""
IBM Quantum Real-Hardware Experiment: Grouped Control-Line Wiring & Asymmetric DFS
==================================================================================
Runs experimentally measurable Ramsey Parity Oscillations on N = 4, 6, 8 qubits
using log-depth binary-tree Dipole-GHZ preparation to compare:
  - N=4: NEAR-DFS (2,2) vs HALVES vs Unentangled Product SQL
  - N=6: Asymmetric-DFS (4,2) vs Balanced (3,3) vs HALVES vs Product SQL
  - N=8: NEAR-DFS (4,4) vs HALVES vs Product SQL

Modes:
  1. --mode numpy_dryrun  : Runs exact shot-based Ramsey fringe simulation in NumPy
                            (zero quantum packages needed) to verify fringe fitting & CFI.
  2. --mode aer           : Runs on Qiskit AerSimulator (with optional realistic noise).
  3. --mode ibm_qpu       : Submits batched PUBs to a real IBM Quantum processor
                            via `qiskit-ibm-runtime` SamplerV2 (free Open Plan compatible!).

Setup for IBM Quantum (free Open Plan):
    pip install qiskit qiskit-aer qiskit-ibm-runtime numpy scipy
    export IBM_QUANTUM_TOKEN="your_token_here"
    python ibm_quantum_hardware_experiment.py --mode ibm_qpu --qubits 4 6 --sigma-deg 15 --shots 2000

Dry-run verification (no Qiskit/token needed):
    python ibm_quantum_hardware_experiment.py --mode numpy_dryrun --qubits 4 6 8 --sigma-deg 15
"""
import argparse
import json
import os
from math import pi, sqrt
from pathlib import Path
import numpy as np


def dipole_setup(n: int):
    """Return rotated ring angles, Dipole-GHZ bitstring, Delta_H, and candidate wiring partitions."""
    th = 2.0 * pi * np.arange(n) / n + pi / n
    dip_bits = [0 if np.cos(t) > 0 else 1 for t in th]
    delta_H = float(np.sum(np.abs(np.cos(th))))
    z_idx = [i for i, b in enumerate(dip_bits) if b == 0]
    o_idx = [i for i, b in enumerate(dip_bits) if b == 1]

    partitions = {"HALVES": np.array(dip_bits, dtype=int)}
    if n % 4 == 0:
        lab_dfs = np.zeros(n, dtype=int)
        for i in z_idx[len(z_idx) // 2 :]:
            lab_dfs[i] = 1
        for i in o_idx[len(o_idx) // 2 :]:
            lab_dfs[i] = 1
        partitions[f"NEAR_DFS_{n//2}_{n//2}"] = lab_dfs
    elif n == 6:
        # Balanced (3,3) cannot achieve exact DFS (odd group size -> residue +-1)
        lab_bal = np.zeros(n, dtype=int)
        lab_bal[z_idx[0]] = 1
        lab_bal[o_idx[0]] = 1
        lab_bal[o_idx[1]] = 1
        partitions["BALANCED_3_3"] = lab_bal
        # Asymmetric (4,2) shatters the parity wall -> EXACT DFS!
        lab_asym = np.zeros(n, dtype=int)
        lab_asym[z_idx[0]] = 1
        lab_asym[o_idx[0]] = 1
        partitions["ASYM_DFS_4_2"] = lab_asym
    else:
        raise ValueError("Supported qubit counts: 4, 6, 8 (or multiples of 4).")
    return th, dip_bits, delta_H, partitions


def tree_cnot_edges(n: int):
    """Log-depth binary tree of CNOTs starting from qubit 0 (depth = ceil(log2(n)))."""
    edges = []
    active = [0]
    remaining = list(range(1, n))
    while remaining:
        new_active = []
        for a in active:
            if remaining:
                nxt = remaining.pop(0)
                edges.append((a, nxt))
                new_active.append(nxt)
        active.extend(new_active)
    return edges


def fit_ramsey_visibility(phases: np.ndarray, parities: np.ndarray):
    """Least-squares fit P(phi) = V * cos(phi + phi0) + c; returns visibility V clamped to [0, 1]."""
    A = np.column_stack([np.cos(phases), np.sin(phases), np.ones_like(phases)])
    coef, _, _, _ = np.linalg.lstsq(A, parities, rcond=None)
    vis = min(1.0, float(np.hypot(coef[0], coef[1])))
    return vis, coef


def build_qiskit_ramsey_parametric(n: int, dip_bits):
    """Build ONE parameterized Ramsey parity circuit so all phases & wirings share identical physical qubits/gates."""
    from qiskit import QuantumCircuit
    from qiskit.circuit import ParameterVector

    rz_angles = ParameterVector("phi_q", n)
    qc = QuantumCircuit(n, n)
    qc.h(0)
    for c, t in tree_cnot_edges(n):
        qc.cx(c, t)
    for q, bit in enumerate(dip_bits):
        if bit == 1:
            qc.x(q)
    qc.barrier()
    for q in range(n):
        qc.rz(rz_angles[q], q)
    qc.barrier()
    for q in range(n):
        qc.h(q)
    qc.measure(range(n), range(n))
    return qc, rz_angles


def parity_from_counts(counts: dict) -> float:
    r"""Compute <Z^{\otimes n}> = (N_even - N_odd) / N_total from Qiskit bitstring counts."""
    tot = sum(counts.values())
    if tot == 0:
        return 0.0
    acc = 0.0
    for bitstr, cnt in counts.items():
        ones = bitstr.replace(" ", "").count("1")
        acc += cnt if (ones % 2 == 0) else -cnt
    return acc / tot


def run_numpy_dryrun(qubit_list, sigma_deg: float, n_phases: int, n_noise_draws: int, shots: int, seed: int):
    """Exact shot-level dry-run mimicking IBM SamplerV2 Ramsey parity measurement + NISQ tax."""
    rng = np.random.default_rng(seed)
    sigma_rad = np.deg2rad(sigma_deg)
    phases = np.linspace(0.0, 2.0 * pi, n_phases, endpoint=False)
    # Realistic IBM Heron-class hardware attenuation model for dry-run preview:
    p2, p_ro = 0.005, 0.015
    results = {}

    print(f"=== [NUMPY DRY-RUN] Ramsey Parity Oscillation Verification (sigma_clk={sigma_deg} deg, {shots} shots/pt) ===")
    for n in qubit_list:
        th, dip_bits, delta_H, partitions = dipole_setup(n)
        z_dip = np.array([1.0 if b == 0 else -1.0 for b in dip_bits])
        # Approximate Heron-class prep + readout visibility before line noise
        base_vis = ((1.0 - 1.3 * p2) ** (n - 1)) * np.exp(-n * 5.0 / 100.0) * ((1.0 - 2.0 * p_ro) ** n)
        res_n = {}
        print(f"\nN={n} qubits (Delta_H={delta_H:.3f}, base NISQ vis={base_vis:.3f}):")
        for name, lab in partitions.items():
            par_means = []
            for phi in phases:
                # Average over correlated line-jitter realizations (mimicking shot-to-shot drift)
                b_clk = rng.normal(0.0, sigma_rad, (n_noise_draws, 2))
                noise_phi = b_clk[:, lab] @ (-z_dip)
                # True parity expectation per draw = base_vis * cos(phi + noise_phi)
                p_even = 0.5 * (1.0 + base_vis * np.cos(phi + noise_phi))
                shots_per_draw = max(1, shots // n_noise_draws)
                evens = rng.binomial(shots_per_draw, p_even).sum()
                tot_s = shots_per_draw * n_noise_draws
                par_means.append((2.0 * evens - tot_s) / tot_s)
            vis_fit, _ = fit_ramsey_visibility(phases, np.array(par_means))
            cfi_meas = (vis_fit * delta_H) ** 2
            res_n[name] = {"fitted_visibility": vis_fit, "measurable_CFI": cfi_meas}
            print(f"  {name:18s}: Fitted Fringe Vis = {vis_fit:.4f}, Measurable Parity CFI = {cfi_meas:5.2f}")
        results[f"N_{n}"] = res_n
    return results


def run_qiskit_backend(mode: str, backend_name: str, qubit_list, sigma_deg: float, n_phases: int, n_noise_draws: int, shots: int, seed: int):
    """Execute batched Ramsey parity circuits on Qiskit AerSimulator OR real IBM Quantum QPU (SamplerV2)."""
    from qiskit.transpiler.preset_passmanagers import generate_preset_pass_manager

    rng = np.random.default_rng(seed)
    sigma_rad = np.deg2rad(sigma_deg)
    phases = np.linspace(0.0, 2.0 * pi, n_phases, endpoint=False)

    if mode == "aer":
        from qiskit_aer import AerSimulator
        from qiskit_ibm_runtime import SamplerV2
        backend = AerSimulator()
        pm = generate_preset_pass_manager(optimization_level=1, backend=backend)
        sampler = SamplerV2(mode=backend)
        use_runtime = False
        print(f"=== [QISKIT AER SIMULATOR] Running (sigma_clk={sigma_deg} deg) ===", flush=True)
    else:
        from qiskit_ibm_runtime import QiskitRuntimeService, SamplerV2
        token = (os.environ.get("IBM_QUANTUM_TOKEN") or "").strip() or None
        instance = (os.environ.get("IBM_QUANTUM_INSTANCE") or "").strip() or None
        if token:
            service = QiskitRuntimeService(
                channel="ibm_quantum_platform",
                token=token,
                instance=instance,
                plans_preference=["open"],
            )
        else:
            service = QiskitRuntimeService(plans_preference=["open"])
        if backend_name:
            backend = service.backend(backend_name)
        else:
            cands = service.backends(operational=True, simulator=False, min_num_qubits=max(qubit_list))
            for b in cands:
                try:
                    print(f"  Available QPU: {b.name} ({b.num_qubits}q, pending_jobs={b.status().pending_jobs})", flush=True)
                except Exception:
                    pass
            backend = service.least_busy(operational=True, simulator=False, min_num_qubits=max(qubit_list))
        pm = generate_preset_pass_manager(optimization_level=3, backend=backend, seed_transpiler=seed)
        sampler = SamplerV2(mode=backend)
        use_runtime = True
        print(f"=== [IBM QUANTUM REAL QPU: {backend.name}] Submitting single batched SamplerV2 job (sigma_clk={sigma_deg} deg) ===", flush=True)

    shots_per_draw = max(64, shots // n_noise_draws)
    pubs = []
    pub_meta = []
    layout_info = {}

    for n in qubit_list:
        th, dip_bits, delta_H, partitions = dipole_setup(n)
        sgn_vec = np.array([1.0 if b == 0 else -1.0 for b in dip_bits], dtype=float)
        base_qc, rz_params = build_qiskit_ramsey_parametric(n, dip_bits)
        # Transpile ONCE for qubit count `n` so ALL wirings use identical physical qubits & 2q gates!
        isa_qc = pm.run(base_qc)
        phys_qubits = [isa_qc.find_bit(q).index for q in base_qc.qubits] if isa_qc.layout is None else [
            isa_qc.layout.initial_index_layout()[q] for q in range(n)
        ]
        two_q_ops = sum(1 for inst in isa_qc.data if len(inst.qubits) == 2)
        layout_info[n] = {"physical_qubits": phys_qubits, "isa_depth": isa_qc.depth(), "two_qubit_gates": two_q_ops}
        # Draw the exact same random line-jitter realizations across wirings for paired variance reduction!
        b_draws = rng.normal(0.0, sigma_rad, (n_phases, n_noise_draws, 2))
        for name, lab in partitions.items():
            angle_grid = np.empty((n_phases * n_noise_draws, n), dtype=float)
            idx_row = 0
            for ip, phi in enumerate(phases):
                for idr in range(n_noise_draws):
                    angle_grid[idx_row] = sgn_vec * (float(phi) / n) + b_draws[ip, idr, lab]
                    idx_row += 1
            pubs.append((isa_qc, angle_grid, shots_per_draw))
            pub_meta.append((n, delta_H, name))

    job = sampler.run(pubs)
    job_id_str = job.job_id() if use_runtime else "aer_local"
    if use_runtime:
        print(f"  [LIVE] Submitted IBM Quantum Job ID: {job_id_str} on {backend.name} ({len(pubs)} PUBs x {n_phases*n_noise_draws} circuits x {shots_per_draw} shots)", flush=True)
        print("  Waiting for real hardware execution results...", flush=True)
    pub_results = job.result()

    results = {
        "backend": getattr(backend, "name", mode),
        "job_id": job_id_str,
        "sigma_clk_deg": sigma_deg,
        "shots_per_phase": shots_per_draw * n_noise_draws,
    }
    grouped = {}
    for pub_idx, (n, delta_H, name) in enumerate(pub_meta):
        data_c = pub_results[pub_idx].data.c
        # data_c has shape (n_phases * n_noise_draws,) — slice counts per parameter row!
        n_rows = n_phases * n_noise_draws
        par_all = [parity_from_counts(data_c[r].get_counts()) for r in range(n_rows)]
        par_by_phase = np.array(par_all).reshape(n_phases, n_noise_draws).mean(axis=1)
        vis_fit, _ = fit_ramsey_visibility(phases, par_by_phase)
        cfi_meas = (vis_fit * delta_H) ** 2
        grouped.setdefault(n, {"delta_H": delta_H, **layout_info[n], "partitions": {}})["partitions"][name] = {
            "fitted_visibility": vis_fit,
            "measurable_CFI": cfi_meas,
            "parity_curve": par_by_phase.tolist(),
        }

    for n in qubit_list:
        info = grouped[n]
        print(f"\nN={n} qubits (Delta_H={info['delta_H']:.3f}, physical_qubits={info['physical_qubits']}, 2q_gates={info['two_qubit_gates']}, depth={info['isa_depth']}):", flush=True)
        for name, pdata in info["partitions"].items():
            print(f"  {name:18s}: Fitted Fringe Vis = {pdata['fitted_visibility']:.4f}, Measurable Parity CFI = {pdata['measurable_CFI']:5.2f}", flush=True)
        results[f"N_{n}"] = info
    return results


def reanalyze_qpu_json(json_path: Path, n_noise_draws: int = 16, n_boot: int = 20000, seed: int = 20260001):
    """Read-only statistical re-analysis of saved IBM QPU results (exact ratios, bias-corrected CFI, 95% CIs)."""
    data = json.loads(json_path.read_text(encoding="utf-8"))
    sigma_deg = float(data["sigma_clk_deg"])
    sigma_rad = np.deg2rad(sigma_deg)
    shots_per_phase = int(data["shots_per_phase"])
    shots_per_draw = max(1, shots_per_phase // n_noise_draws)
    rng = np.random.default_rng(seed)

    print(f"=== [READ-ONLY RE-ANALYSIS] {json_path} (backend={data['backend']}, job={data['job_id']}, "
          f"sigma={sigma_deg} deg, {shots_per_phase} shots/phase, {n_noise_draws} draws/phase) ===")

    for n in (4, 6, 8):
        key = f"N_{n}"
        if key not in data:
            continue
        info = data[key]
        dH = float(info["delta_H"])
        sql_ideal = n / 2.0
        _, dip_bits, _, partitions = dipole_setup(n)
        sgn = np.array([1.0 if b == 0 else -1.0 for b in dip_bits], dtype=float)
        print(f"\nN={n} (Delta_H={dH:.4f}, Ideal SQL={sql_ideal:.2f}):")

        cfis = {}
        vis_obs = {}
        se_v_mc = {}
        se_v_emp = {}
        for name, pdata in info["partitions"].items():
            P = np.array(pdata["parity_curve"], dtype=float)
            n_phases = len(P)
            phases = np.linspace(0.0, 2.0 * pi, n_phases, endpoint=False)
            vis_fit, coef = fit_ramsey_visibility(phases, P)
            a, b, c = coef
            phi0 = float(np.arctan2(-b, a))
            cfi_fit = (vis_fit * dH) ** 2
            resid = P - (a * np.cos(phases) + b * np.sin(phases) + c)
            se_emp = sqrt(float(np.sum(resid ** 2)) / max(1, n_phases - 3) / (n_phases / 2.0))

            lab = partitions[name]
            s0 = float(np.sum(sgn[lab == 0]))
            s1 = float(np.sum(sgn[lab == 1]))
            n_std = sqrt(s0 ** 2 + s1 ** 2) * sigma_rad
            theo_att = float(np.exp(-0.5 * (s0 ** 2 + s1 ** 2) * (sigma_rad ** 2)))
            v_base = min(1.0, vis_fit / theo_att)

            noise_phi = rng.normal(0.0, n_std, (n_boot, n_phases, n_noise_draws)) if n_std > 0 else np.zeros((n_boot, n_phases, n_noise_draws))
            p_even = np.clip(0.5 * (1.0 + v_base * np.cos(phases[None, :, None] + phi0 + noise_phi) + c), 0.0, 1.0)
            evens = rng.binomial(shots_per_draw, p_even).sum(axis=2)
            P_sim = (2.0 * evens - shots_per_phase) / shots_per_phase
            a_sim = (2.0 / n_phases) * (P_sim @ np.cos(phases))
            b_sim = (2.0 / n_phases) * (P_sim @ np.sin(phases))
            V_sim = np.minimum(1.0, np.hypot(a_sim, b_sim))
            cfi_sim = (V_sim * dH) ** 2
            cfi_true = (v_base * theo_att * dH) ** 2
            bias_cfi = float(np.mean(cfi_sim) - cfi_true)
            cfi_bc = max(0.0, cfi_fit - bias_cfi)
            ci_lo, ci_hi = np.percentile(np.maximum(0.0, cfi_sim - bias_cfi), [2.5, 97.5])

            cfis[name] = cfi_fit
            vis_obs[name] = vis_fit
            se_v_mc[name] = float(np.std(V_sim, ddof=1))
            se_v_emp[name] = se_emp
            print(f"  {name:14s}: V={vis_fit:.4f}, CFI={cfi_fit:6.2f} (bias-corr={cfi_bc:6.2f}, 95% CI=[{ci_lo:5.2f}, {ci_hi:5.2f}], "
                  f"SQL={cfi_fit/sql_ideal:.2f}x, theo_atten={theo_att:.4f})")

        if n == 4:
            print(f"  Exact ratios: NEAR_DFS/HALVES = {cfis['NEAR_DFS_2_2']/cfis['HALVES']:.2f}x, "
                  f"NEAR_DFS/SQL = {cfis['NEAR_DFS_2_2']/sql_ideal:.2f}x")
        elif n == 6:
            dV = vis_obs["ASYM_DFS_4_2"] - vis_obs["BALANCED_3_3"]
            z_mc = dV / sqrt(se_v_mc["ASYM_DFS_4_2"] ** 2 + se_v_mc["BALANCED_3_3"] ** 2)
            z_emp = dV / sqrt(se_v_emp["ASYM_DFS_4_2"] ** 2 + se_v_emp["BALANCED_3_3"] ** 2)
            print(f"  Exact ratios: ASYM/HALVES = {cfis['ASYM_DFS_4_2']/cfis['HALVES']:.2f}x (ensemble theo 3.43x), "
                  f"ASYM/BAL = {(cfis['ASYM_DFS_4_2']/cfis['BALANCED_3_3'] - 1)*100:+.1f}% (ensemble theo +14.7%, z_MC={z_mc:.2f}, z_emp={z_emp:.2f}), "
                  f"ASYM/SQL = {cfis['ASYM_DFS_4_2']/sql_ideal:.2f}x")
        elif n == 8:
            print(f"  Exact ratios: NEAR_DFS/HALVES = {cfis['NEAR_DFS_4_4']/cfis['HALVES']:.2f}x (ensemble theo 8.96x), "
                  f"NEAR_DFS/SQL = {cfis['NEAR_DFS_4_4']/sql_ideal:.2f}x")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--mode", choices=["numpy_dryrun", "aer", "ibm_qpu"], default="numpy_dryrun")
    ap.add_argument("--backend-name", type=str, default="", help="Specific IBM QPU name (blank = least busy)")
    ap.add_argument("--qubits", type=int, nargs="+", default=[4, 6, 8])
    ap.add_argument("--sigma-deg", type=float, default=15.0)
    ap.add_argument("--phases", type=int, default=8, help="Ramsey phase points across [0, 2pi)")
    ap.add_argument("--noise-draws", type=int, default=16, help="Correlated line-jitter trajectories per phase")
    ap.add_argument("--shots", type=int, default=2048, help="Total shots per phase point")
    ap.add_argument("--seed", type=int, default=2026)
    ap.add_argument("--out", type=Path, default=None, help="Optional JSON output path")
    ap.add_argument("--reanalyze-json", type=Path, nargs="?", const=Path("../data/ibm_qpu_results.json"), default=None,
                    help="Read-only statistical re-analysis of saved IBM QPU JSON (exact ratios, bias-corrected CFI, 95%% CIs)")
    args = ap.parse_args()

    if args.reanalyze_json is not None:
        reanalyze_qpu_json(args.reanalyze_json, n_noise_draws=args.noise_draws)
        return

    if args.mode == "numpy_dryrun":
        res = run_numpy_dryrun(args.qubits, args.sigma_deg, args.phases, args.noise_draws, args.shots, args.seed)
    else:
        res = run_qiskit_backend(args.mode, args.backend_name, args.qubits, args.sigma_deg, args.phases, args.noise_draws, args.shots, args.seed)

    if args.out:
        args.out.write_text(json.dumps(res, indent=2), encoding="utf-8")
        print(f"\nSaved experiment results to {args.out}")


if __name__ == "__main__":
    main()
