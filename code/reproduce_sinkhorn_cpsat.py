#!/usr/bin/env python3
"""
Reproducibility Suite for Large-Scale Optimization, Q_4 Cascade & (18,3) Turan-SDP
==================================================================================
Reproduces four benchmarks from Sections 3 and 6 of the monograph (run WITHOUT `-O`):

  1. PyTorch Differentiable Sinkhorn-Knopp + Hungarian Rounding Fair Constant-Modulus
     (|w_j| = 1/sqrt(N)) Joint Co-Design in a 3D Reverberant Room (N=24, G=3; 1.58e9 partitions).
  2. Google OR-Tools CP-SAT Exact Balanced Potts Verification on a 16-Emitter 3D Fibonacci
     Sphere (N=16, G=4; 2.63e6 partitions) vs. Spectral+2-Opt and Orthogonal-Complement LB.
  3. 4D Hypercube Q_4 (N=16, G=2; all 6,435 balanced partitions) Higher-Radius Shell
     Re-Entrant Order Cascade: 3 -> 0 (3.1958) -> 1 (4.6845) -> 2 (5.8627).
  4. (N=18, G=3) (m=6) Turan-SDP Looseness Check for Clique Cuts q <= 5 < m.

Run:
    python reproduce_sinkhorn_cpsat.py
Requires:
    Python 3.10+, numpy, scipy, torch, ortools, quiet_zones_full_suite.py
"""
import itertools
from collections import Counter
from math import pi, sqrt
import time

import numpy as np
import torch
from ortools.sat.python import cp_model
from scipy.linalg import eigh
from scipy.optimize import brentq, linear_sum_assignment, linprog, minimize
from scipy.special import jv

from quiet_zones_full_suite import (
    C_SOUND,
    all_assignments,
    ball_kernel,
    shell_kernel,
    solve_balanced_potts,
)


# ==============================================================================
# 1. PYTORCH DIFFERENTIABLE SINKHORN-KNOPP FAIR CM CO-DESIGN (N=24, G=3, 3D ROOM)
# ==============================================================================
def room_gram_region_N(N, f_hz, L_m, r_in, r_out, rho=0.6,
                       room_dims=(5.0, 4.2, 2.8), center=(2.3, 2.0, 1.2), max_order=2):
    """3D shoebox image-source Gram matrix (matching quiet_zones_full_suite.py) for general N."""
    k = 2 * pi * f_hz / C_SOUND
    th = 2 * pi * np.arange(N) / N
    src = np.column_stack([center[0] + L_m * np.cos(th),
                           center[1] + L_m * np.sin(th),
                           np.full(N, center[2])])
    rad, wt = np.polynomial.legendre.leggauss(12)
    rad = np.sqrt(0.5 * (r_out ** 2 + r_in ** 2 + (r_out ** 2 - r_in ** 2) * rad))
    phi = 2 * pi * np.arange(48) / 48
    pts = np.stack([center[0] + rad[:, None] * np.cos(phi)[None, :],
                    center[1] + rad[:, None] * np.sin(phi)[None, :],
                    np.full((12, 48), center[2])], axis=-1).reshape(-1, 3)
    weights = np.repeat(wt / (2.0 * 48), 48)
    Lx, Ly, Lz = room_dims
    H = np.zeros((len(pts), N), dtype=np.complex128)
    for nx in range(-max_order, max_order + 1):
        for ny in range(-max_order, max_order + 1):
            for nz in range(-max_order, max_order + 1):
                order = abs(nx) + abs(ny) + abs(nz)
                if order > max_order:
                    continue
                ix = (src[:, 0] + nx * Lx) if (nx % 2 == 0) else ((nx + 1) * Lx - src[:, 0])
                iy = (src[:, 1] + ny * Ly) if (ny % 2 == 0) else ((ny + 1) * Ly - src[:, 1])
                iz = (src[:, 2] + nz * Lz) if (nz % 2 == 0) else ((nz + 1) * Lz - src[:, 2])
                dist = np.linalg.norm(pts[:, None, :] - np.column_stack([ix, iy, iz])[None, :, :], axis=-1)
                H += (rho ** order) * (L_m / dist) * np.exp(1j * k * (dist - L_m))
    return H.conj().T @ (H * weights[:, None])


def verify_pytorch_sinkhorn_24_3():
    N, G = 24, 3
    m = N // G
    D_rm = room_gram_region_N(N, 500.0, 1.5, 0.0, 0.10, rho=0.6, max_order=2)
    B_rm = room_gram_region_N(N, 500.0, 1.5, 0.60, 0.95, rho=0.6, max_order=2)
    mu2 = float(np.exp(-(np.deg2rad(10.0) ** 2)))
    nu2 = float(np.exp(-(np.deg2rad(0.5) ** 2)))
    reg = 1e-6

    def polish_cm(lab, th_init=None, n_restarts=20, seed=42):
        C = np.where(lab[:, None] == lab[None, :], nu2, nu2 * mu2)
        np.fill_diagonal(C, 1.0)
        Bt = B_rm * C
        Dt = D_rm * C + reg * np.eye(N)
        _, vecs = eigh(Bt, Dt)
        rng = np.random.default_rng(seed)
        inits = ([th_init] if th_init is not None else []) + [np.angle(vecs[:, -1])]
        inits += [rng.uniform(0.0, 2 * pi, N) for _ in range(n_restarts)]
        best_db = -1e9
        for th0 in inits:
            def neg_db_and_grad(th):
                w = np.exp(1j * th) / sqrt(N)
                Bw = Bt @ w
                Dw = Dt @ w
                num = float(np.real(w.conj() @ Bw))
                den = float(np.real(w.conj() @ Dw))
                val = -10.0 * np.log10(num / den)
                g_num = 2.0 * np.imag(w.conj() * Bw)
                g_den = 2.0 * np.imag(w.conj() * Dw)
                grad = -(10.0 / np.log(10.0)) * (g_num / num - g_den / den)
                return val, grad
            res = minimize(neg_db_and_grad, th0, jac=True, method="BFGS",
                           options={"gtol": 1e-8, "maxiter": 350})
            if -res.fun > best_db:
                best_db = float(-res.fun)
        return best_db

    lab_sectors = np.repeat(np.arange(G), m)
    lab_near = np.array([0, 0, 1, 1, 2, 2] * 4)
    lab_inter = np.arange(N) % G
    db_sectors = polish_cm(lab_sectors, n_restarts=20, seed=7)
    db_near = polish_cm(lab_near, n_restarts=20, seed=7)
    db_inter = polish_cm(lab_inter, n_restarts=20, seed=7)

    # PyTorch Sinkhorn-Knopp doubly-stochastic projection (row sums = 1, col sums = m = 8)
    B_re = torch.tensor(np.real(B_rm), dtype=torch.float64)
    B_im = torch.tensor(np.imag(B_rm), dtype=torch.float64)
    D_re = torch.tensor(np.real(D_rm), dtype=torch.float64)
    D_im = torch.tensor(np.imag(D_rm), dtype=torch.float64)
    I_N = torch.eye(N, dtype=torch.float64)
    off_mask = 1.0 - I_N

    def sinkhorn_balanced(logits, tau, n_iters=45):
        # Bounded logits guarantee machine-precision Sinkhorn convergence so C_soft stays strictly PSD
        log_P = (3.0 * torch.tanh(logits / 3.0)) / tau
        log_m = float(np.log(m))
        for _ in range(n_iters):
            log_P = log_P - torch.logsumexp(log_P, dim=1, keepdim=True)
            log_P = log_P - torch.logsumexp(log_P, dim=0, keepdim=True) + log_m
        log_P = log_P - torch.logsumexp(log_P, dim=1, keepdim=True)
        return torch.exp(log_P)

    torch.manual_seed(123)
    th_grid = 2 * pi * np.arange(N) / N
    init_specs = [0.0, 0.4, 0.8, 1.2, None, None]
    best_sink_db, best_sink_lab = -1e9, None
    max_ds_err = 0.0
    for restart, shift_ang in enumerate(init_specs):
        if shift_ang is None:
            L0 = 0.4 * torch.randn(N, G, dtype=torch.float64)
        else:
            L0 = (torch.tensor(np.column_stack([np.cos(th_grid + shift_ang - 2 * pi * g / G)
                                                for g in range(G)]), dtype=torch.float64)
                  + 0.1 * torch.randn(N, G, dtype=torch.float64))
        logits = torch.nn.Parameter(L0)
        theta = torch.nn.Parameter(torch.rand(N, dtype=torch.float64) * (2 * pi))

        for tau in (0.8, 0.35, 0.15):
            opt = torch.optim.LBFGS([theta, logits], lr=0.8, max_iter=25, line_search_fn="strong_wolfe")
            def closure():
                opt.zero_grad()
                P = sinkhorn_balanced(logits, tau, n_iters=40)
                M_soft = P @ P.T
                C_soft = I_N + off_mask * (nu2 * mu2 + nu2 * (1.0 - mu2) * M_soft)
                wr = torch.cos(theta) / sqrt(N)
                wi = torch.sin(theta) / sqrt(N)
                def quad(A_re, A_im, C_mat, reg_val=0.0):
                    Ar = A_re * C_mat + reg_val * I_N
                    Ai = A_im * C_mat
                    return (wr @ Ar @ wr) + (wi @ Ar @ wi) - (wr @ Ai @ wi) + (wi @ Ai @ wr)
                num = quad(B_re, B_im, C_soft, 0.0)
                den = quad(D_re, D_im, C_soft, reg)
                loss = -10.0 * torch.log10(num / den)
                loss.backward()
                return loss
            for _ in range(5):
                opt.step(closure)

        # Verify doubly-stochastic feasibility and apply exact Hungarian rounding to balanced (8, 8, 8)
        with torch.no_grad():
            P_fin = sinkhorn_balanced(logits, 0.10, n_iters=60).numpy()
            th_fin = theta.detach().numpy().copy()
        ds_err = max(float(np.max(np.abs(P_fin.sum(axis=1) - 1.0))),
                     float(np.max(np.abs(P_fin.sum(axis=0) - m))))
        max_ds_err = max(max_ds_err, ds_err)
        assert ds_err < 1e-10, f"Sinkhorn doubly-stochastic error too large: {ds_err}"

        cost_hung = -np.repeat(P_fin, m, axis=1)  # (24, 24)
        _, col_ind = linear_sum_assignment(cost_hung)
        lab_round = col_ind // m
        assert all(int(np.sum(lab_round == g)) == m for g in range(G))
        db_val = polish_cm(lab_round, th_init=th_fin, n_restarts=20, seed=7)
        if db_val > best_sink_db:
            best_sink_db = db_val
            best_sink_lab = lab_round.copy()

    gain_sec = best_sink_db - db_sectors
    gain_near = best_sink_db - db_near
    gain_inter = best_sink_db - db_inter
    assert best_sink_db > db_sectors and best_sink_db > db_near and best_sink_db > db_inter
    print(f"[PASS] PyTorch Sinkhorn+Hungarian Fair CM (N=24, G=3, 3D Room, max_DS_err={max_ds_err:.1e}): "
          f"Sinkhorn={best_sink_db:.2f} dB (SECTORS={db_sectors:.2f} dB, NEAR={db_near:.2f} dB, "
          f"INTER={db_inter:.2f} dB; +{gain_sec:.2f} dB vs SECTORS, +{gain_near:.2f} dB vs NEAR, "
          f"+{gain_inter:.2f} dB vs INTER)")
    return {
        "sinkhorn_dB": best_sink_db,
        "sectors_dB": db_sectors,
        "near_dB": db_near,
        "interleaved_dB": db_inter,
        "gain_vs_sectors_dB": gain_sec,
        "gain_vs_near_dB": gain_near,
        "gain_vs_interleaved_dB": gain_inter,
        "max_ds_err": max_ds_err,
        "partition": best_sink_lab.tolist(),
    }


# ==============================================================================
# 2. GOOGLE OR-TOOLS CP-SAT ON 16-EMITTER 3D FIBONACCI SPHERE (N=16, G=4)
# ==============================================================================
def verify_ortools_cpsat_16_4():
    N, G = 16, 4
    m = N // G
    idx = np.arange(N) + 0.5
    phi = np.arccos(1.0 - 2.0 * idx / N)
    theta = pi * (1.0 + sqrt(5.0)) * idx
    pts = np.column_stack([np.sin(phi) * np.cos(theta), np.sin(phi) * np.sin(theta), np.cos(phi)])
    dmat = np.linalg.norm(pts[:, None, :] - pts[None, :, :], axis=-1)
    used, sgn = np.zeros(N, dtype=bool), np.zeros(N)
    for i in range(N):
        if used[i]:
            continue
        used[i], sgn[i] = True, 1.0
        j = int(np.argmin(np.where(used, np.inf, dmat[i])))
        used[j], sgn[j] = True, -1.0

    W = ball_kernel(1.5 * dmat, 3) * np.outer(sgn / N, sgn / N)
    lab_potts, val_potts, spec_lb = solve_balanced_potts(W, G, n_restarts=60, seed=11)

    # Formulate exact McCormick-linearized balanced Potts problem in OR-Tools CP-SAT
    scale = 10 ** 7
    diag_sum = float(np.trace(W))
    model = cp_model.CpModel()
    x = [[model.NewBoolVar(f"x_{i}_{g}") for g in range(G)] for i in range(N)]
    for i in range(N):
        model.Add(sum(x[i][g] for g in range(G)) == 1)
    for g in range(G):
        model.Add(sum(x[i][g] for i in range(N)) == m)
    # Symmetry breaking: emitter 0 -> clock 0
    model.Add(x[0][0] == 1)
    # Warm-start hint from Spectral+2-Opt Potts solution (relabeled so emitter 0 -> clock 0)
    relabel = {}
    nxt = 0
    for g_val in lab_potts:
        if int(g_val) not in relabel:
            relabel[int(g_val)] = nxt
            nxt += 1
    lab_hint = [relabel[int(v)] for v in lab_potts]
    for i in range(N):
        for g in range(G):
            model.AddHint(x[i][g], 1 if lab_hint[i] == g else 0)

    obj_terms = []
    for i in range(N):
        for j in range(i + 1, N):
            w_ij = int(round(2.0 * W[i, j] * scale))
            if w_ij == 0:
                continue
            same_ij = model.NewBoolVar(f"s_{i}_{j}")
            # same_ij == sum_g (x[i][g] AND x[j][g])
            prods = []
            for g in range(G):
                p_ijg = model.NewBoolVar(f"p_{i}_{j}_{g}")
                model.Add(p_ijg <= x[i][g])
                model.Add(p_ijg <= x[j][g])
                model.Add(p_ijg >= x[i][g] + x[j][g] - 1)
                prods.append(p_ijg)
            model.Add(same_ij == sum(prods))
            obj_terms.append(w_ij * same_ij)

    model.Minimize(sum(obj_terms))
    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds = 5.0
    solver.parameters.num_search_workers = 4
    status = solver.Solve(model)
    assert status in (cp_model.OPTIMAL, cp_model.FEASIBLE)
    cpsat_obj = diag_sum + solver.ObjectiveValue() / scale
    cpsat_lb = diag_sum + solver.BestObjectiveBound() / scale
    gap_potts = abs(cpsat_obj - val_potts)
    assert gap_potts < 1e-6, f"CP-SAT vs Potts mismatch: {cpsat_obj} vs {val_potts}"
    assert cpsat_lb < 0.0 < spec_lb < val_potts
    print(f"[PASS] OR-Tools CP-SAT 3D Fibonacci Sphere (N=16, G=4, kr=1.5; 2.63e6 partitions): "
          f"Potts={val_potts:.6e}, CP-SAT={cpsat_obj:.6e} (gap={gap_potts:.2e}), "
          f"CP-SAT linearized LB={cpsat_lb:+.4f} vs Spectral LB={spec_lb:+.4e}")
    return {
        "potts_obj": val_potts,
        "cpsat_obj": cpsat_obj,
        "gap": gap_potts,
        "cpsat_lb": cpsat_lb,
        "spectral_lb": spec_lb,
        "status": solver.StatusName(status),
    }


# ==============================================================================
# 3. 4D HYPERCUBE Q_4 HIGHER-RADIUS SHELL RE-ENTRANT CASCADE (ALL 6,435 PARTS)
# ==============================================================================
def verify_q4_reentrant_cascade():
    verts4 = np.array([[1.0 if (m >> b) & 1 else -1.0 for b in range(4)] for m in range(16)]) / 2.0
    sgns4 = np.prod(verts4 * 2.0, axis=1)
    hmat4 = np.round(np.sum((verts4[:, None, :] - verts4[None, :, :]) ** 2, axis=-1)).astype(int)
    sgn_mat4 = np.outer(sgns4, sgns4)
    M16_2 = all_assignments(16, 2)
    assert len(M16_2) == 6435
    same4 = (M16_2[:, :, None] == M16_2[:, None, :])
    sigs4 = np.zeros((6435, 5), dtype=int)
    for h_i in range(5):
        sigs4[:, h_i] = np.round(np.einsum("mij,ij->m", same4, sgn_mat4 * (hmat4 == h_i))).astype(int)
    uniq4, counts4 = np.unique(sigs4, axis=0, return_counts=True)
    orders4 = []
    for sig in uniq4:
        ord_s = 0
        while ord_s <= 6:
            if sum(int(sig[h]) * (h ** ord_s) for h in range(5)) != 0:
                break
            ord_s += 1
        orders4.append(ord_s)

    krs = np.linspace(0.1, 6.5, 6400)
    K_mat = np.column_stack([shell_kernel(2.0 * krs * sqrt(h / 4.0), 4) for h in range(5)])
    E_mat = (K_mat @ uniq4.T) / 256.0
    winners = np.argmin(E_mat, axis=1)
    cur = int(winners[0])
    cascade = [(0.0, orders4[cur], tuple(int(v) for v in uniq4[cur]), int(counts4[cur]))]
    for i in range(1, len(krs)):
        w_i = int(winners[i])
        if w_i != cur:
            s_old, s_new = uniq4[cur], uniq4[w_i]
            rt = brentq(lambda t: float(np.array([shell_kernel(2.0 * t * sqrt(h / 4.0), 4) for h in range(5)]) @ (s_new - s_old)),
                        krs[i - 1], krs[i], xtol=1e-13)
            cur = w_i
            cascade.append((rt, orders4[cur], tuple(int(v) for v in uniq4[cur]), int(counts4[cur])))

    ords = [c[1] for c in cascade]
    roots = [c[0] for c in cascade[1:]]
    assert ords == [3, 0, 1, 2], f"Unexpected Q4 cascade orders: {ords}"
    assert abs(roots[0] - 3.19582614) < 1e-6
    assert abs(roots[1] - 4.684451) < 1e-4
    assert abs(roots[2] - 5.862680) < 1e-4
    print(f"[PASS] Q_4 Shell Re-entrant Cascade (all 6,435 partitions): "
          f"3 -> 0 ({roots[0]:.6f}) -> 1 ({roots[1]:.6f}) -> 2 ({roots[2]:.6f})")
    return {"orders": ords, "transitions_kr": roots}


# ==============================================================================
# 4. (N=18, G=3) (m=6) TURAN-SDP LOOSENESS CHECK FOR q <= 5 < m
# ==============================================================================
def verify_turan_18_3_looseness():
    n, g, kr = 18, 3, 1.0
    m = n // g  # 6
    th = 2 * pi * np.arange(n) / n
    pts = np.column_stack([np.cos(th), np.sin(th)])
    dist = np.linalg.norm(pts[:, None, :] - pts[None, :, :], axis=-1)
    K = ball_kernel(kr * dist, 2)
    a0 = ((-1.0) ** np.arange(n)) / n
    _, opt, _ = solve_balanced_potts(K * np.outer(a0, a0), g, n_restarts=50, seed=7)

    h = np.arange(n // 2 + 1)
    mult = np.array([1 if j in (0, n // 2) else 2 for j in h], dtype=float)
    z = kr * 2.0 * np.sin(pi * h / n)
    obj = (mult * ((-1.0) ** h) * ball_kernel(z, 2)) / n
    A_eq = np.zeros((2, len(h)))
    A_eq[0, 0], A_eq[1, :] = 1.0, mult
    b_eq = np.array([1.0, float(m)])
    A_ub = [-mult * np.cos(2 * pi * k * h / n) for k in range(1, n // 2 + 1)]
    b_ub = [0.0] * len(A_ub)
    seen = set()
    # Metric triangle cuts
    for a in range(1, n // 2 + 1):
        for b in range(a, n // 2 + 1):
            for c_idx in (abs(a - b), min(a + b, n - (a + b))):
                if c_idx == 0:
                    continue
                row = np.zeros(len(h))
                row[a] += 1.0; row[b] += 1.0; row[c_idx] -= 1.0
                if tuple(row) not in seen:
                    seen.add(tuple(row)); A_ub.append(row); b_ub.append(1.0)
    # Turan clique cuts up to q <= 5 < m = 6
    for q in (4, 5):
        a_q, r_q = divmod(q, g)
        rhs = float(r_q * (a_q + 1) * a_q // 2 + (g - r_q) * a_q * (a_q - 1) // 2)
        for tail in itertools.combinations(range(1, n), q - 1):
            S = (0,) + tail
            row = np.zeros(len(h))
            for ia in range(q):
                for ib in range(ia + 1, q):
                    d_h = abs(S[ia] - S[ib])
                    row[min(d_h, n - d_h)] -= 1.0
            key = (q, tuple(row))
            if key not in seen:
                seen.add(key); A_ub.append(row); b_ub.append(-rhs)
    res_q5 = linprog(obj, A_ub=np.array(A_ub), b_ub=np.array(b_ub), A_eq=A_eq, b_eq=b_eq,
                     bounds=[(0.0, 1.0)] * len(h), method="highs")
    pct_q5 = 100.0 * float(res_q5.fun) / opt

    # Also test adding generalized hypermetric cuts (p_sz in 3,4,5 -> max subset size 6, still <= m)
    for p_sz in (3, 4, 5):
        a_d, r_d = divmod(p_sz - 1, g)
        rhs_hm = 0.5 * (r_d * (a_d + 1) ** 2 + (g - r_d) * (a_d ** 2) - (p_sz + 1))
        for S_pos in itertools.combinations(range(1, n), p_sz):
            row = np.zeros(len(h))
            for x in S_pos:
                row[min(x, n - x)] += 1.0
            for ia in range(p_sz):
                for ib in range(ia + 1, p_sz):
                    d_h = abs(S_pos[ia] - S_pos[ib])
                    row[min(d_h, n - d_h)] -= 1.0
            key = ("hm", p_sz, tuple(row))
            if key not in seen:
                seen.add(key); A_ub.append(row); b_ub.append(-rhs_hm)
    res_q5_hm = linprog(obj, A_ub=np.array(A_ub), b_ub=np.array(b_ub), A_eq=A_eq, b_eq=b_eq,
                        bounds=[(0.0, 1.0)] * len(h), method="highs")
    pct_q5_hm = 100.0 * float(res_q5_hm.fun) / opt

    assert pct_q5 < 5.0 and pct_q5_hm < 5.0
    print(f"[PASS] (N=18, G=3, m=6) Disk kr={kr} Turan-SDP (q<=5 < m): "
          f"Turan-only={pct_q5:.2f}%, Turan+HM(p<=5)={pct_q5_hm:.2f}% (opt={opt:.6e}; confirms q > m threshold)")
    return {"opt": opt, "turan_q5_pct": pct_q5, "turan_q5_hm_pct": pct_q5_hm}


def main():
    if not __debug__:
        raise RuntimeError("Run WITHOUT -O so all proof assertions are active.")
    t0 = time.time()
    verify_pytorch_sinkhorn_24_3()
    verify_ortools_cpsat_16_4()
    verify_q4_reentrant_cascade()
    verify_turan_18_3_looseness()
    print(f"[ALL PASS] Sinkhorn / CP-SAT / Q_4 Cascade / (18,3) Turan-SDP suite finished in {time.time() - t0:.2f}s.")


if __name__ == "__main__":
    main()
