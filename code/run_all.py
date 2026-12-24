#!/usr/bin/env python3
"""
Master Reproduction Entrypoint — Universal Theory of Synchronization-Invariant Wave Nulling
===========================================================================================
Runs all verification suites in strict proof mode (asserts active; do NOT use `python -O`):
  1. Exact algebraic Bernstein certificates:
     - 2D (N=8, G=2) ring & disk in Z[sqrt(2)]
     - 2D (N=12, G=2) ring Order 3 -> Order 0 in Z[sqrt(3)]
     - 2D (N=12, G=3) ring & disk in Z[sqrt(3)]
     - 3D Cube (N=8, G=2) shell & ball 8-way degeneracy in exact Q
  2. Extended Near-Pairing dominance bounds (s = 1..6) & Universal d-Hypercube Law (d = 2..8)
     + Fold bifurcation audit (d=5 -> d=6)
  3. Large-scale 3D Fibonacci Sphere (N=36, G=6; 6.3e24 partitions) Potts + Spectral LB
     & Correlated Daisy-Chain PLL (N=12, G=4)
  4. 3D Reverberant Room: Unconstrained vs. Fair Constant-Modulus Joint Co-Design
  5. 3D Maxwell Vector QED: 1-Photon & 2-Photon Subradiant Atomic Ring (N=12)
  6. Exact Quantum Metrology Theorem: QFI-Centroid Law verified to < 1e-13
  7. Topological Vortex (OAM) Duality & Lam-Leung Modular Obstruction
  8. Extremal Graph Theory: Turan Cliques + Hypermetric SDP Zero-Duality-Gap Certificates (G=2,3,4)

Usage:
    python run_all.py
    python run_all.py --out master_results.json
"""
import argparse
import json
from itertools import combinations
from math import comb, pi, sqrt
from pathlib import Path

import numpy as np
from scipy.linalg import eig, eigh
from scipy.optimize import brentq, minimize
from scipy.special import jv

from quiet_zones_full_suite import (
    all_assignments,
    certify_2d_exact,
    certify_3d_cube_exact,
    compute_hypercube_law,
    compute_near_pairing_bounds,
    room_gram_region,
    run_fibonacci_and_chain_benchmarks,
    run_room_codesign,
    shell_kernel,
    solve_balanced_potts,
)
from quantum_sdp_breakthroughs import exact_circulant_metric_sdp, qed_vector_kernel_z
from frontier_quantum_vortex_turan import (
    circulant_turan_hypermetric_sdp,
    exact_qfi_ring,
    verify_qfi_centroid_theorem,
    verify_turan_zero_gap,
)


def run_fair_cm_audit(f_hz: float = 500.0):
    """Audit unconstrained single-clock collapse vs fair constant-modulus |w_j| = 1/sqrt(12)."""
    D_rm = room_gram_region(f_hz, 1.5, 0.0, 0.10, rho=0.6, max_order=2)
    B_rm = room_gram_region(f_hz, 1.5, 0.60, 0.95, rho=0.6, max_order=2)
    mu2 = np.exp(-np.deg2rad(10.0) ** 2)
    nu2 = np.exp(-np.deg2rad(0.5) ** 2)

    def cov_mat(lab):
        C = np.where(lab[:, None] == lab[None, :], nu2, nu2 * mu2)
        np.fill_diagonal(C, 1.0)
        return C

    def eval_uncon_and_cm(lab, n_restarts=10, seed=42):
        C = cov_mat(lab)
        Bt = B_rm * C
        Dt_u = D_rm * C + 1e-5 * np.eye(12)
        Dt_c = D_rm * C + 1e-6 * np.eye(12)
        vals, vecs = eigh(Bt, Dt_u)
        w = vecs[:, -1]
        w /= np.linalg.norm(w)
        uncon_db = float(10 * np.log10(vals[-1]))
        clk0_pct = float(100.0 * np.sum(np.abs(w[lab == 0]) ** 2))

        rng = np.random.default_rng(seed)
        inits = [np.angle(w)] + [rng.uniform(0, 2 * pi, 12) for _ in range(n_restarts)]
        best_cm = -1e9
        for th0 in inits:
            def neg_c(th):
                wc = np.exp(1j * th) / sqrt(12.0)
                return -10.0 * np.log10(float((wc.conj() @ Bt @ wc).real) / float((wc.conj() @ Dt_c @ wc).real))
            res = minimize(neg_c, th0, method="BFGS", options={"gtol": 1e-7, "maxiter": 250})
            if -res.fun > best_cm:
                best_cm = float(-res.fun)
        return {"unconstrained_dB": uncon_db, "clock0_power_pct": clk0_pct, "fair_cm_dB": best_cm}

    configs = {
        "SIGN": np.array([0, 1] * 6),
        "HALVES": np.array([0] * 6 + [1] * 6),
        "NEAR": np.array([0, 0, 1, 1] * 3),
        "Unconstrained_P_star": np.array([0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1]),
        "Fair_CM_P_star": np.array([0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 0]),
    }
    return {name: eval_uncon_and_cm(lab) for name, lab in configs.items()}


def qed_vector_omega_z(xi):
    """Exact 3D Maxwell free-space coherent dipole-dipole shift Omega_ij/gamma_0 (z-polarized dipoles, 0 on diag)."""
    xi = np.asarray(xi, dtype=float)
    out = np.zeros_like(xi)
    nz = xi > 1e-9
    x = xi[nz]
    out[nz] = 0.75 * (-np.cos(x) / x + np.sin(x) / (x ** 2) + np.cos(x) / (x ** 3))
    return out


def run_quantum_qed_1p_and_2p():
    """3D Maxwell Vector QED subradiant ring (N=12): 1-photon & 2-photon lifetimes (Gamma-only & full H_eff)."""
    N = 12
    chords = 2.0 * np.sin(pi * np.arange(7) / N)
    kR_08 = pi * 0.08 / np.sin(pi / N)
    Kv = qed_vector_kernel_z(kR_08 * chords)
    one_p = {
        "a_008_G2_NEAR_tau": float(N / (Kv @ np.array([12, -12, 0, -12, 24, -12, 0]))),
        "a_008_G2_HALVES_tau": float(N / (Kv @ np.array([12, -20, 16, -12, 8, -4, 0]))),
        "a_008_G2_SIGN_tau": float(N / (Kv @ np.array([12, 0, 24, 0, 24, 0, 12]))),
    }
    dk3 = np.array([12, -12, 0, -4, 8, -8, 4]) - np.array([12, -12, 0, 0, 0, -12, 12])
    kR_sw = brentq(lambda t: float(qed_vector_kernel_z(t * chords) @ dk3), 1.0, 1.6, xtol=1e-13)
    one_p["G3_switch_kR_star"] = float(kR_sw)
    one_p["G3_switch_a_over_lambda"] = float(kR_sw * np.sin(pi / N) / pi)

    # 2-photon entangled subradiant eigenstate at a/lam = 0.08 and 0.16
    th = 2 * pi * np.arange(N) / N
    pts = np.column_stack([np.cos(th), np.sin(th)])
    dist = np.linalg.norm(pts[:, None, :] - pts[None, :, :], axis=-1)
    pairs = list(combinations(range(N), 2))
    dim = len(pairs)

    labs = {
        "G2_NEAR": np.array([0, 0, 1, 1] * 3),
        "G2_HALVES": np.array([0] * 6 + [1] * 6),
        "G2_SIGN": np.array([0, 1] * 6),
        "G3_NEAR": np.array([0, 0, 1, 1, 2, 2] * 2),
        "G3_NEXT": np.array([0, 0, 1, 1, 0, 0, 2, 2, 1, 1, 2, 2]),
        "G3_SECTORS": np.array([0] * 4 + [1] * 4 + [2] * 4),
    }
    masks = {}
    for nm, lab in labs.items():
        ms = [tuple(sorted((int(lab[j]), int(lab[k])))) for j, k in pairs]
        masks[nm] = np.array([[ms[a] == ms[b] for b in range(dim)] for a in range(dim)], dtype=float)

    def build_2p_op(M):
        H2 = np.zeros((dim, dim), dtype=float)
        for a, (j, k) in enumerate(pairs):
            for b, (jp, kp) in enumerate(pairs):
                if a == b:
                    H2[a, b] = M[j, j] + M[k, k]
                elif j == jp:
                    H2[a, b] = M[k, kp]
                elif j == kp:
                    H2[a, b] = M[k, jp]
                elif k == jp:
                    H2[a, b] = M[j, kp]
                elif k == kp:
                    H2[a, b] = M[j, jp]
        return H2

    def eval_2p_gamma_only(a_lam):
        """Dissipative Gamma^(2)-only projection (omits coherent Omega^(2); retained for Fig. 7C continuity)."""
        kR = pi * a_lam / np.sin(pi / N)
        G2 = build_2p_op(qed_vector_kernel_z(kR * dist))
        ev, vec = eigh(G2)
        psi2 = vec[:, 0]
        rho2 = np.outer(psi2, psi2)
        out = {"model": "dissipative_Gamma_only", "pure_2p_tau": float(1.0 / ev[0])}
        for nm in labs:
            rate = float(np.sum((rho2 * masks[nm]) * G2))
            out[nm + "_tau"] = float(1.0 / rate)
        return out

    def eval_2p_full_heff(a_lam):
        """Full physical non-Hermitian effective Hamiltonian H_eff^(2) = Omega^(2) - (i/2)*Gamma^(2)."""
        kR = pi * a_lam / np.sin(pi / N)
        G2 = build_2p_op(qed_vector_kernel_z(kR * dist))
        O2 = build_2p_op(qed_vector_omega_z(kR * dist))
        w_eff, vr_eff = eig(O2 - 0.5j * G2)
        decay_rates = -2.0 * np.imag(w_eff)
        idx_min = int(np.argmin(decay_rates))
        psi2 = vr_eff[:, idx_min]
        psi2 = psi2 / np.linalg.norm(psi2)
        rate_pure = float(np.real(psi2.conj() @ G2 @ psi2))
        assert abs(rate_pure - decay_rates[idx_min]) < 1e-9, "Complex-symmetric decay rate mismatch"
        rho2 = np.outer(psi2, psi2.conj())
        out = {
            "model": "full_nonhermitian_Heff_Omega_minus_iGamma_over_2",
            "comm_O2_G2_fro": float(np.linalg.norm(O2 @ G2 - G2 @ O2)),
            "pure_2p_tau": float(1.0 / rate_pure),
        }
        for nm in labs:
            rate = float(np.real(np.sum((rho2 * masks[nm]) * G2)))
            out[nm + "_tau"] = float(1.0 / rate)
        return out

    # Locate exact G=3 crossovers under full physical H_eff^(2):
    # (1) Near-field branch transition (Omega-dominated SECTORS -> subradiant NEXT) in [0.070, 0.080]
    lo_b, hi_b = 0.070, 0.080
    for _ in range(45):
        mid = 0.5 * (lo_b + hi_b)
        r_m = eval_2p_full_heff(mid)
        if r_m["G3_NEXT_tau"] > r_m["G3_SECTORS_tau"]:
            hi_b = mid
        else:
            lo_b = mid
    a_branch = 0.5 * (lo_b + hi_b)

    # (2) Smooth subradiant NEXT -> SECTORS crossover in [0.10, 0.16]
    def g3_next_minus_sect(a_lam):
        r = eval_2p_full_heff(a_lam)
        return r["G3_NEXT_tau"] - r["G3_SECTORS_tau"]

    a_next_to_sect = float(brentq(g3_next_minus_sect, 0.10, 0.16, xtol=1e-7))

    heff_008 = eval_2p_full_heff(0.08)
    heff_016 = eval_2p_full_heff(0.16)
    assert heff_008["G3_NEXT_tau"] > heff_008["G3_NEAR_tau"] > heff_008["G3_SECTORS_tau"]
    assert heff_016["G3_SECTORS_tau"] > heff_016["G3_NEXT_tau"] > heff_016["G3_NEAR_tau"]
    assert heff_016["G2_NEAR_tau"] > heff_016["G2_HALVES_tau"]

    return {
        "one_photon": one_p,
        "two_photon_a008": eval_2p_gamma_only(0.08),
        "two_photon_a016": eval_2p_gamma_only(0.16),
        "two_photon_full_Heff_a008": heff_008,
        "two_photon_full_Heff_a016": heff_016,
        "two_photon_full_Heff_G3_crossovers": {
            "branch_switch_SECTORS_to_NEXT_a_over_lambda": float(a_branch),
            "smooth_switch_NEXT_to_SECTORS_a_over_lambda": a_next_to_sect,
        },
    }


def run_vortex_and_bifurcation():
    # Hypercube fold bifurcation (d=5 vs d=6)
    bif = {}
    for d in (5, 6):
        def hdiff(t):
            return sum(
                comb(d - 1, 2 * k - 1)
                * (shell_kernel(2 * t * sqrt((2 * k - 1) / d), d) + shell_kernel(2 * t * sqrt((2 * k) / d), d))
                for k in range(1, d // 2 + 1)
            ) / (2 ** d)
        res = minimize(lambda x: hdiff(x[0]), [5.0], bounds=[(3.5, 6.0)])
        bif[f"d{d}_first_trough"] = {"kr": float(res.x[0]), "value": float(res.fun)}

    # OAM Vortex duality (N=12, kr=0.8)
    N = 12
    th = 2 * pi * np.arange(N) / N
    pts = np.column_stack([np.cos(th), np.sin(th)])
    dist = np.linalg.norm(pts[:, None, :] - pts[None, :, :], axis=-1)
    z = 0.8 * dist
    K = np.divide(2 * jv(1, z), z, out=np.ones_like(z), where=z != 0)
    vortex_db = {}
    for ell in range(1, 7):
        W = K * np.cos(ell * (th[:, None] - th[None, :])) / (N ** 2)
        def ev(lab): return float(np.sum(W * (lab[:, None] == lab[None, :])))
        vortex_db[f"ell_{ell}"] = {
            "G2_Interleaved_over_NEAR_dB": float(10 * np.log10(ev(np.array([0, 0, 1, 1] * 3)) / ev(np.array([0, 1] * 6)))),
            "G3_Interleaved_over_NEAR_dB": float(10 * np.log10(ev(np.array([0, 0, 1, 1, 2, 2] * 2)) / ev(np.array([0, 1, 2] * 4)))),
        }
    return {"hypercube_fold_bifurcation": bif, "oam_vortex_duality_kr08": vortex_db}


def run_turan_sdp_summary():
    out = {}
    for n, g, kr, which in [
        (8, 2, 2.2, "disk"),
        (12, 2, 1.86, "ring"),
        (12, 3, 1.0, "disk"),
        (12, 3, 1.15, "ring"),
        (12, 3, 1.6, "disk"),
        (12, 4, 1.0, "disk"),
    ]:
        th = 2 * pi * np.arange(n) / n
        pts = np.column_stack([np.cos(th), np.sin(th)])
        dist = np.linalg.norm(pts[:, None, :] - pts[None, :, :], axis=-1)
        z = kr * dist
        K = jv(0, z) if which == "ring" else np.divide(2 * jv(1, z), z, out=np.ones_like(z), where=z != 0)
        a0 = ((-1.0) ** np.arange(n)) / n
        _, opt, _ = solve_balanced_potts(K * np.outer(a0, a0), g, n_restarts=40, seed=7)
        dnn, met = exact_circulant_metric_sdp(n, g, kr, which)
        tur = circulant_turan_hypermetric_sdp(n, g, kr, which)
        out[f"({n},{g})_{which}_kr{kr}"] = {
            "opt": opt,
            "dnn_pct": 100.0 * dnn / opt,
            "metric_pct": 100.0 * met / opt,
            "turan_hypermetric_pct": 100.0 * tur / opt,
        }
    return out


def main():
    if not __debug__:
        raise RuntimeError("Run without -O so all exact proof assertions remain active.")
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out", type=Path, default=Path("master_results.json"))
    args = ap.parse_args()

    verify_qfi_centroid_theorem()
    verify_turan_zero_gap()

    master = {
        "exact_2d_certificates": certify_2d_exact(),
        "exact_3d_cube_certificates": certify_3d_cube_exact(),
        "near_pairing_dominance_bounds": compute_near_pairing_bounds(6),
        "universal_hypercube_law": compute_hypercube_law(8),
        "large_scale_and_correlated": run_fibonacci_and_chain_benchmarks(),
        "room_3d_joint_codesign": run_room_codesign(500.0),
        "room_3d_fair_cm_audit": run_fair_cm_audit(500.0),
        "quantum_qed_3d_maxwell": run_quantum_qed_1p_and_2p(),
        "vortex_and_bifurcation": run_vortex_and_bifurcation(),
        "turan_hypermetric_sdp": run_turan_sdp_summary(),
    }

    args.out.write_text(json.dumps(master, indent=2), encoding="utf-8")
    print(f"[ALL PASS] Master verification complete. Wrote {args.out}.")


if __name__ == "__main__":
    main()
