#!/usr/bin/env python3
"""
Universal Theory of Synchronization-Invariant Wave Nulling (Grouped-Phase Interference)
======================================================================================
Complete, self-contained reproduction suite for all exact algebraic certificates,
universal d-dimensional scaling laws, polynomial-time Potts/Spectral optimization,
correlated clock topologies, broadband speech evaluation, and 3D room co-design.

Usage:
    python quiet_zones_full_suite.py
    python quiet_zones_full_suite.py --json results_summary.json

Requirements:
    Python 3.10+, numpy, scipy
    (Run WITHOUT -O so all exact proof assertions remain active.)
"""
import argparse
import json
from collections import Counter
from fractions import Fraction
from itertools import combinations
from math import comb, factorial, gamma, pi, sqrt
from pathlib import Path

import numpy as np
from scipy.linalg import eigh
from scipy.optimize import brentq
from scipy.special import jv

C_SOUND = 343.0


# ==============================================================================
# 1. UNIVERSAL d-DIMENSIONAL KERNELS & COMBINATORIAL HELPERS
# ==============================================================================
def shell_kernel(z, d: int):
    """Exact spherical-shell mean of exp(i k (u_j - u_k) . x) over S^{d-1}(r)."""
    z = np.asarray(z, dtype=float)
    nu = d / 2.0 - 1.0
    out = np.ones_like(z)
    nz = z != 0
    if d == 1:
        out[nz] = np.cos(z[nz])
    elif d == 2:
        out[nz] = jv(0, z[nz])
    elif d == 3:
        out[nz] = np.sin(z[nz]) / z[nz]
    else:
        out[nz] = gamma(nu + 1.0) * (2.0 / z[nz]) ** nu * jv(nu, z[nz])
    return out


def ball_kernel(z, d: int):
    """Exact volumetric mean of exp(i k (u_j - u_k) . x) over solid ball B^d(r)."""
    z = np.asarray(z, dtype=float)
    nu = d / 2.0
    out = np.ones_like(z)
    nz = z != 0
    out[nz] = gamma(nu + 1.0) * (2.0 / z[nz]) ** nu * jv(nu, z[nz])
    return out


def partitions(points, width):
    if len(points) == width:
        yield (points,)
        return
    for tail in combinations(points[1:], width - 1):
        block = (points[0],) + tail
        rest = tuple(x for x in points if x not in block)
        for other in partitions(rest, width):
            yield (block,) + other


def all_assignments(n: int, g: int) -> np.ndarray:
    assert n % g == 0
    blocks = np.array(list(partitions(tuple(range(n)), n // g)), dtype=np.int16)
    labels = np.empty((len(blocks), n), dtype=np.int16)
    np.put_along_axis(
        labels, blocks.reshape(-1, n), np.repeat(np.arange(g), n // g)[None, :], 1
    )
    return labels


def signatures_2d(labels: np.ndarray) -> np.ndarray:
    n = labels.shape[1]
    cols = []
    for h in range(n // 2 + 1):
        mult = 1 if h in (0, n // 2) else 2
        cols.append(mult * ((-1) ** h) * (labels == np.roll(labels, h, axis=1)).sum(axis=1))
    return np.stack(cols, axis=1)


def kernel_2d(t, n: int, which: str):
    h = np.arange(n // 2 + 1)
    d = 2.0 * np.sin(pi * h / n)
    z = np.asarray(t)[..., None] * d
    if which == "ring":
        return jv(0, z)
    assert which == "disk"
    return np.divide(2.0 * jv(1, z), z, out=np.ones_like(z), where=z != 0)


# ==============================================================================
# 2. EXACT QUADRATIC-RING & RATIONAL BERNSTEIN CERTIFICATES
#    - 2D (N=8, G=2)  in Z[sqrt(2)]
#    - 2D (N=12, G=2) in Z[sqrt(3)]
#    - 2D (N=12, G=3) in Z[sqrt(3)]
#    - 3D Cube (N=8, G=2) in Q
# ==============================================================================
def _mul_quad(z, w, D: int):
    return (z[0] * w[0] + D * z[1] * w[1], z[0] * w[1] + z[1] * w[0])


def _pos_quad(z, D: int) -> bool:
    a, b = z
    if b == 0:
        return a > 0
    if a == 0 or (a > 0) == (b > 0):
        return b > 0
    return (a * a > D * b * b) if a > 0 else (D * b * b > a * a)


def _basis_tables_quad(which: str, tmax: str, chords2, D: int, deriv_mode: int = 0, degree: int = 20):
    """Exact Bernstein lower/upper tables in Z[sqrt(D)] for 2D Bessel kernels.
    deriv_mode: 0 -> K(t); 1 -> dK/dy; 2 -> d/dy (K(t)/y) (for zero-constant diff).
    """
    Y = (Fraction(tmax) / 2) ** 2
    assert 0 < Y <= 1
    u, v = Y.numerator, Y.denominator
    h = deriv_mode
    L = degree - h
    out = []
    for r in chords2:
        power = (1, 0)
        P = []
        for m in range(degree + 1):
            if m >= h:
                i = m - h
                factor = (factorial(degree) // factorial(m)) ** 2
                factor *= factorial(degree + 1) // (m + 1 if which == "disk" else 1)
                if deriv_mode == 1:
                    factor *= m
                elif deriv_mode == 2:
                    factor *= m - 1
                factor *= (u ** i) * (v ** (L - i)) * (factorial(L) // comb(L, i))
                P.append((power[0] * factor, power[1] * factor))
            power = _mul_quad(power, (-r[0], -r[1]), D)
        rows = []
        for last in (L - 1, L):
            rows.append([
                tuple(sum(comb(k, i) * P[i][a] for i in range(min(k, last) + 1)) for a in (0, 1))
                for k in range(L + 1)
            ])
        out.append(rows)
    return out


def _lower_quad(sig_diff, T):
    return [
        tuple(sum(d * T[j][int(d < 0)][k][a] for j, d in enumerate(sig_diff)) for a in (0, 1))
        for k in range(len(T[0][0]))
    ]


def _diff(b, a):
    return tuple(int(v) - int(w) for v, w in zip(b, a))


def certify_2d_exact():
    results = {}

    # A. (N=8, G=2) in Z[sqrt(2)]
    chords2_8 = ((0, 0), (2, -1), (2, 0), (2, 1), (4, 0))
    counts8 = Counter(tuple(map(int, r)) for r in signatures_2d(all_assignments(8, 2)))
    NEAR8, HALVES8 = (8, -8, 0, -8, 8), (8, -12, 8, -4, 0)
    H8, neg8 = _diff(HALVES8, NEAR8), _diff(NEAR8, HALVES8)
    for which, tmax, lo, hi in [
        ("ring", "1.6", "1.43251253", "1.43251254"),
        ("disk", "2.0", "1.80704248", "1.80704249"),
    ]:
        T = _basis_tables_quad(which, tmax, chords2_8, D=2, deriv_mode=0, degree=20)
        for c in counts8:
            if c in (NEAR8, HALVES8):
                continue
            b = _lower_quad(_diff(c, NEAR8), T)
            assert all(z == (0, 0) or _pos_quad(z, 2) for z in b) and _pos_quad(b[-1], 2)
        b_der = _lower_quad(neg8, _basis_tables_quad(which, tmax, chords2_8, D=2, deriv_mode=2, degree=20))
        assert all(_pos_quad(z, 2) for z in b_der)
        assert _pos_quad(_lower_quad(H8, _basis_tables_quad(which, lo, chords2_8, D=2, degree=20))[-1], 2)
        assert _pos_quad(_lower_quad(neg8, _basis_tables_quad(which, hi, chords2_8, D=2, degree=20))[-1], 2)
        root = brentq(lambda t: float(kernel_2d(t, 8, which) @ np.array(H8)), float(lo), float(hi), xtol=1e-14)
        results[f"2d_8_2_{which}"] = {"bracket": [lo, hi], "tmax": tmax, "kr_star": root, "r_over_lambda": root / (2 * pi)}

    # B. (N=12, G=2) ring Order 3 -> Order 0 in Z[sqrt(3)]
    chords2_12 = ((0, 0), (2, -1), (1, 0), (2, 0), (3, 0), (2, 1), (4, 0))
    counts12_2 = Counter(tuple(map(int, r)) for r in signatures_2d(all_assignments(12, 2)))
    NEAR12_2 = (12, -12, 0, -12, 24, -12, 0)
    ALT3_12_2 = (12, -16, 8, 0, 8, -16, 12)
    H12, neg12 = _diff(ALT3_12_2, NEAR12_2), _diff(NEAR12_2, ALT3_12_2)
    lo12, hi12, tmax12 = "1.85129317", "1.85129318", "1.9"
    T12 = _basis_tables_quad("ring", tmax12, chords2_12, D=3, deriv_mode=0, degree=22)
    for c in counts12_2:
        if c in (NEAR12_2, ALT3_12_2):
            continue
        b = _lower_quad(_diff(c, NEAR12_2), T12)
        assert all(z == (0, 0) or _pos_quad(z, 3) for z in b) and _pos_quad(b[-1], 3)
    assert all(_pos_quad(z, 3) for z in _lower_quad(neg12, _basis_tables_quad("ring", tmax12, chords2_12, D=3, deriv_mode=1, degree=22)))
    assert _pos_quad(_lower_quad(H12, _basis_tables_quad("ring", lo12, chords2_12, D=3, degree=22))[-1], 3)
    assert _pos_quad(_lower_quad(neg12, _basis_tables_quad("ring", hi12, chords2_12, D=3, degree=22))[-1], 3)
    root12 = brentq(lambda t: float(kernel_2d(t, 12, "ring") @ np.array(H12)), float(lo12), float(hi12), xtol=1e-14)
    results["2d_12_2_ring"] = {"bracket": [lo12, hi12], "tmax": tmax12, "kr_star": root12, "r_over_lambda": root12 / (2 * pi)}

    # C. (N=12, G=3) ring & disk in Z[sqrt(3)]
    counts12_3 = Counter(tuple(map(int, r)) for r in signatures_2d(all_assignments(12, 3)))
    NEAR12_3, NEXT12_3 = (12, -12, 0, 0, 0, -12, 12), (12, -12, 0, -4, 8, -8, 4)
    H12_3, neg12_3 = _diff(NEXT12_3, NEAR12_3), _diff(NEAR12_3, NEXT12_3)
    for which, tmax, lo, hi in [
        ("ring", "1.4", "1.18916825", "1.18916826"),
        ("disk", "1.8", "1.49472984", "1.49472985"),
    ]:
        T = _basis_tables_quad(which, tmax, chords2_12, D=3, deriv_mode=0, degree=16)
        for c in counts12_3:
            if c in (NEAR12_3, NEXT12_3):
                continue
            b = _lower_quad(_diff(c, NEAR12_3), T)
            assert all(z == (0, 0) or _pos_quad(z, 3) for z in b) and _pos_quad(b[-1], 3)
        assert all(_pos_quad(z, 3) for z in _lower_quad(neg12_3, _basis_tables_quad(which, tmax, chords2_12, D=3, deriv_mode=2, degree=16)))
        assert _pos_quad(_lower_quad(H12_3, _basis_tables_quad(which, lo, chords2_12, D=3, degree=16))[-1], 3)
        assert _pos_quad(_lower_quad(neg12_3, _basis_tables_quad(which, hi, chords2_12, D=3, degree=16))[-1], 3)
        root = brentq(lambda t: float(kernel_2d(t, 12, which) @ np.array(H12_3)), float(lo), float(hi), xtol=1e-14)
        results[f"2d_12_3_{which}"] = {"bracket": [lo, hi], "tmax": tmax, "kr_star": root, "r_over_lambda": root / (2 * pi)}

    return results


def certify_3d_cube_exact():
    """Exact rational Q Bernstein certification for 3D Cube (N=8, G=2) 8-way transition."""
    d2_fracs = [Fraction(dv, 3) for dv in (0, 4, 8, 12)]
    FACES, TETRA = (8, -16, 8, 0), (8, 0, 24, 0)
    negH = _diff(FACES, TETRA)
    all_sigs = [(8, -16, 8, 0), (8, -12, 8, -4), (8, -12, 12, 0),
                (8, -8, 8, -8), (8, -8, 12, -4), (8, 0, 24, 0)]
    results = {}
    for which, T_str, lo_str, hi_str, deg in [
        ("shell", "2.8", "2.33031932", "2.33031933", 28),
        ("ball", "4.0", "3.46967451", "3.46967452", 30),
    ]:
        def bern_int(a_s, b_s, deriv=0):
            A, B = Fraction(a_s) ** 2, Fraction(b_s) ** 2
            D_len, L = B - A, deg - deriv
            tabs = []
            for r2 in d2_fracs:
                raw = []
                for m in range(deg + 1):
                    cm = ((-1) ** m) * (r2 ** m) / Fraction(factorial(2 * m + 1))
                    if which == "ball":
                        cm *= Fraction(3, 2 * m + 3)
                    if deriv == 1:
                        if m == 0:
                            continue
                        cm *= m
                    raw.append(cm)
                rows = []
                for last in (L - 1, L):
                    pu = [Fraction(0)] * (L + 1)
                    for m in range(last + 1):
                        for i in range(m + 1):
                            pu[i] += raw[m] * comb(m, i) * (A ** (m - i)) * (D_len ** i)
                    rows.append([sum(pu[i] * Fraction(comb(k, i), comb(L, i))
                                     for i in range(min(k, last) + 1)) for k in range(L + 1)])
                tabs.append(rows)
            return tabs

        def lb_sig(diff_s, tabs):
            return [sum(diff_s[j] * tabs[j][1 if diff_s[j] < 0 else 0][k] for j in range(4))
                    for k in range(len(tabs[0][0]))]

        t_pre = bern_int("0", lo_str)
        for c in all_sigs:
            if c != FACES:
                b = lb_sig(_diff(c, FACES), t_pre)
                assert all(v >= 0 for v in b) and b[-1] > 0
        t_post = bern_int(hi_str, T_str)
        for c in all_sigs:
            if c != TETRA:
                assert all(v > 0 for v in lb_sig(_diff(c, TETRA), t_post))
        # Close the (lo, hi) bracket-interior gap:
        # 1) Exact collinear tie: 4 * (8, -12, 12, 0) == 3 * FACES + TETRA (so it >= min(FACES, TETRA) everywhere).
        COLLIN = (8, -12, 12, 0)
        assert tuple(4 * COLLIN[j] for j in range(4)) == tuple(3 * FACES[j] + TETRA[j] for j in range(4))
        # 2) Certify the 3 non-collinear competitors strictly above BOTH FACES and TETRA across [lo, hi].
        t_mid = bern_int(lo_str, hi_str)
        for c in all_sigs:
            if c not in (FACES, TETRA, COLLIN):
                assert all(v > 0 for v in lb_sig(_diff(c, FACES), t_mid))
                assert all(v > 0 for v in lb_sig(_diff(c, TETRA), t_mid))
        assert all(v > 0 for v in lb_sig(negH, bern_int(lo_str, hi_str, deriv=1)))
        kfn = shell_kernel if which == "shell" else ball_kernel
        root = brentq(lambda t: float(kfn(2 * t / sqrt(3), 3) + kfn(2 * t * sqrt(2 / 3), 3)),
                      float(lo_str), float(hi_str), xtol=1e-14)
        results[f"3d_cube_{which}"] = {"bracket": [lo_str, hi_str], "tmax": T_str, "kr_star": root, "r_over_lambda": root / (2 * pi), "tie_multiplicity": 8}
    return results


# ==============================================================================
# 3. EXTENDED NEAR-PAIRING BOUND & UNIVERSAL d-HYPERCUBE LAW
# ==============================================================================
def compute_near_pairing_bounds(s_max: int = 6):
    out = {}
    for s in range(1, s_max + 1):
        def g(t):
            q = np.arange(2, 25)
            return jv(s, t) ** 2 - np.sum((q ** 2) * (jv(q * s, t) ** 2))
        ts = np.linspace(0.1, 2.0 * s + 5.0, 2000)
        vals = [g(t) for t in ts]
        idx = next(i for i in range(len(vals) - 1) if vals[i] > 0 and vals[i + 1] <= 0)
        t_suff = brentq(g, ts[idx], ts[idx + 1], xtol=1e-12)
        out[str(s)] = {"t_suff": t_suff, "r_over_lambda": t_suff / (2 * pi)}
    return out


def hypercube_diff(t: float, d: int, which: str) -> float:
    kfn = shell_kernel if which == "shell" else ball_kernel
    total = 0.0
    for k in range(1, d // 2 + 1):
        c = comb(d - 1, 2 * k - 1)
        total += c * (kfn(2 * t * sqrt((2 * k - 1) / d), d) + kfn(2 * t * sqrt((2 * k) / d), d))
    return total / (2 ** d)


def compute_hypercube_law(d_max: int = 8):
    out = {}
    for d in range(2, d_max + 1):
        ts = np.linspace(0.1, 2.5 * d + 4.0, 4000)
        v_s = [hypercube_diff(t, d, "shell") for t in ts]
        i_s = next(i for i in range(len(v_s) - 1) if v_s[i] > 0 and v_s[i + 1] <= 0)
        r_s = brentq(lambda t: hypercube_diff(t, d, "shell"), ts[i_s], ts[i_s + 1], xtol=1e-13)
        v_b = [hypercube_diff(t, d, "ball") for t in ts]
        i_b = next(i for i in range(len(v_b) - 1) if v_b[i] > 0 and v_b[i + 1] <= 0)
        r_b = brentq(lambda t: hypercube_diff(t, d, "ball"), ts[i_b], ts[i_b + 1], xtol=1e-13)
        out[str(d)] = {"N": 2 ** d, "shell_kr_star": r_s, "ball_kr_star": r_b}
    return out


# ==============================================================================
# 4. POLYNOMIAL POTTS SOLVER (SPECTRAL + 2-OPT) & LARGE-SCALE 3D / CORRELATED
# ==============================================================================
def solve_balanced_potts(W: np.ndarray, G: int, Sigma=None, n_restarts: int = 40, seed: int = 0):
    N = W.shape[0]
    assert N % G == 0
    m = N // G
    W_re = np.real(W).copy()
    S_re = np.eye(G) if Sigma is None else np.real(Sigma)
    rng = np.random.default_rng(seed)
    _, eigvecs = eigh(W_re)

    inits = []
    for k_ev in range(min(4, N)):
        order = np.argsort(eigvecs[:, k_ev])
        lab = np.empty(N, dtype=int)
        for g in range(G):
            lab[order[g * m : (g + 1) * m]] = g
        inits.append(lab)
        lab2 = np.empty(N, dtype=int)
        lab2[order] = np.arange(N) % G
        inits.append(lab2)
    for _ in range(n_restarts):
        perm = rng.permutation(N)
        lab = np.empty(N, dtype=int)
        for g in range(G):
            lab[perm[g * m : (g + 1) * m]] = g
        inits.append(lab)

    best_lab, best_val = None, np.inf
    for lab0 in inits:
        lab = lab0.copy()
        improved = True
        while improved:
            improved = False
            F = W_re @ S_re[lab, :]
            best_delta, best_pair = -1e-13, None
            for j in range(N):
                gj = lab[j]
                for k in range(j + 1, N):
                    gk = lab[k]
                    if gj == gk:
                        continue
                    d_lin = 2.0 * (F[j, gk] - F[j, gj] + F[k, gj] - F[k, gk])
                    corr = (
                        W_re[j, j] * (S_re[gk, gk] - S_re[gj, gj] - 2 * (S_re[gj, gk] - S_re[gj, gj]))
                        + W_re[k, k] * (S_re[gj, gj] - S_re[gk, gk] - 2 * (S_re[gk, gj] - S_re[gk, gk]))
                        + 2.0 * W_re[j, k] * (2 * S_re[gj, gk] - S_re[gj, gj] - S_re[gk, gk])
                    )
                    if d_lin + corr < best_delta:
                        best_delta = d_lin + corr
                        best_pair = (j, k)
            if best_pair is not None:
                j, k = best_pair
                lab[j], lab[k] = lab[k], lab[j]
                improved = True
        val = float(np.sum(W_re * S_re[lab[:, None], lab[None, :]]))
        if val < best_val:
            best_val, best_lab = val, lab.copy()

    ones = np.ones((N, 1)) / sqrt(N)
    Q, _ = np.linalg.qr(np.hstack([ones, np.eye(N)[:, 1:]]))
    ev_sub = np.sort(eigh(Q[:, 1:].T @ W_re @ Q[:, 1:], eigvals_only=True))
    lb = float((m / N) * np.sum(W_re) + m * np.sum(ev_sub[: G - 1])) if np.allclose(S_re, np.eye(G)) else float("nan")
    return best_lab, best_val, lb


def run_fibonacci_and_chain_benchmarks():
    # 3D Fibonacci Sphere (N=36, G=6 -> 6.3e24 partitions)
    n_fib, g_fib = 36, 6
    idx = np.arange(n_fib) + 0.5
    phi = np.arccos(1 - 2 * idx / n_fib)
    theta = pi * (1 + 5 ** 0.5) * idx
    pts = np.column_stack([np.sin(phi) * np.cos(theta), np.sin(phi) * np.sin(theta), np.cos(phi)])
    dmat = np.linalg.norm(pts[:, None, :] - pts[None, :, :], axis=-1)
    used, sgn = np.zeros(n_fib, dtype=bool), np.zeros(n_fib)
    for i in range(n_fib):
        if used[i]:
            continue
        used[i], sgn[i] = True, 1.0
        j = int(np.argmin(np.where(used, np.inf, dmat[i])))
        used[j], sgn[j] = True, -1.0

    W_fib = ball_kernel(0.5 * dmat, 3) * np.outer(sgn / n_fib, sgn / n_fib)
    _, v_opt, lb = solve_balanced_potts(W_fib, g_fib, n_restarts=45, seed=11)
    p_same = (n_fib // g_fib - 1) / (n_fib - 1)
    v_rand = float(np.trace(W_fib) + p_same * (np.sum(W_fib) - np.trace(W_fib)))

    # Correlated Daisy-Chain PLL (N=12, G=4, 15 deg/hop)
    rho = np.exp(-0.5 * np.deg2rad(15.0) ** 2)
    S_chain = np.array([[rho ** abs(a - b) for b in range(4)] for a in range(4)])
    th12 = 2 * pi * np.arange(12) / 12
    p12 = np.column_stack([np.cos(th12), np.sin(th12)])
    d12 = np.linalg.norm(p12[:, None, :] - p12[None, :, :], axis=-1)
    a12 = ((-1.0) ** np.arange(12)) / 12.0
    W12 = ball_kernel(0.8 * d12, 2) * np.outer(a12, a12)
    lab_ch, v_ch, _ = solve_balanced_potts(W12, 4, Sigma=S_chain, n_restarts=50, seed=3)
    lab_int = np.array([0, 1, 2, 3] * 3)
    v_int = float(np.sum(W12 * S_chain[lab_int[:, None], lab_int[None, :]]))
    sgn_sums = [int(np.sum(((-1) ** np.arange(12))[lab_ch == g])) for g in range(4)]

    return {
        "fibonacci_36_6_kr05": {
            "potts_opt": v_opt,
            "spectral_lb": lb,
            "lb_ratio": lb / v_opt,
            "gain_vs_random_dB": float(10 * np.log10(v_rand / v_opt)),
        },
        "daisy_chain_12_4": {
            "chain_opt_energy": v_ch,
            "interleaved_energy": v_int,
            "gain_vs_interleaved_dB": float(10 * np.log10(v_int / v_ch)),
            "sign_sums_per_clock": sgn_sums,
        },
    }


# ==============================================================================
# 5. BROADBAND SPEECH & 3D REVERBERANT ROOM JOINT CO-DESIGN
# ==============================================================================
def room_gram_region(f_hz, L_m, r_in, r_out, rho=0.6, room_dims=(5.0, 4.2, 2.8), center=(2.3, 2.0, 1.2), max_order=2):
    k = 2 * pi * f_hz / C_SOUND
    th = 2 * pi * np.arange(12) / 12
    src = np.column_stack([center[0] + L_m * np.cos(th), center[1] + L_m * np.sin(th), np.full(12, center[2])])
    rad, wt = np.polynomial.legendre.leggauss(12)
    rad = np.sqrt(0.5 * (r_out ** 2 + r_in ** 2 + (r_out ** 2 - r_in ** 2) * rad))
    phi = 2 * pi * np.arange(48) / 48
    pts = np.stack([center[0] + rad[:, None] * np.cos(phi)[None, :],
                    center[1] + rad[:, None] * np.sin(phi)[None, :],
                    np.full((12, 48), center[2])], axis=-1).reshape(-1, 3)
    weights = np.repeat(wt / (2.0 * 48), 48)
    Lx, Ly, Lz = room_dims
    H = np.zeros((len(pts), 12), dtype=np.complex128)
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


def run_room_codesign(f_hz: float = 500.0):
    D_rm = room_gram_region(f_hz, 1.5, 0.0, 0.10, rho=0.6, max_order=2)
    B_rm = room_gram_region(f_hz, 1.5, 0.60, 0.95, rho=0.6, max_order=2)
    mu2 = np.exp(-np.deg2rad(10.0) ** 2)
    nu2 = np.exp(-np.deg2rad(0.5) ** 2)

    def cov(lab):
        C = np.where(lab[:, None] == lab[None, :], nu2, nu2 * mu2)
        np.fill_diagonal(C, 1.0)
        return C

    def eval_c(w, lab):
        C = cov(lab)
        return float(10 * np.log10((w.conj() @ (B_rm * C) @ w).real / (w.conj() @ (D_rm * C) @ w).real))

    def opt_w(lab, reg=1e-5):
        C = cov(lab)
        vals, vecs = eigh(B_rm * C, D_rm * C + reg * np.eye(12))
        w = vecs[:, -1]
        return w / np.linalg.norm(w), float(10 * np.log10(vals[-1]))

    lab_h = np.array([0] * 6 + [1] * 6)
    lab_n = np.array([0, 0, 1, 1] * 3)
    w_sync, _ = opt_w(np.zeros(12, dtype=int))
    _, c_rob_h = opt_w(lab_h)
    _, c_rob_n = opt_w(lab_n)

    best_c, best_lab = -1e9, None
    for row in all_assignments(12, 2):
        _, cv = opt_w(row)
        if cv > best_c:
            best_c, best_lab = cv, row.copy()

    return {
        "sync_acc_halves_dB": eval_c(w_sync, lab_h),
        "sync_acc_near_dB": eval_c(w_sync, lab_n),
        "robust_acc_halves_dB": c_rob_h,
        "robust_acc_near_dB": c_rob_n,
        "joint_codesign_dB": best_c,
        "joint_optimal_partition": "".join(str(x + 1) for x in best_lab),
    }


def verify_distributional_universality_mc(n_trials: int = 50000, seed: int = 20261224):
    """50,000-trial Monte Carlo verification of Theorem 2.1 (Eq. 4) and exact invariance
    of the (N=12, G=3) disk crossover at r/lambda = 0.2379 under:
      1) Small Gaussian clock/channel jitter (sigma_clk = 5 deg, sigma_ch = 1 deg)
      2) Bimodal discrete clock slips ({0 deg, 15 deg}) + uniform channel jitter ([-3 deg, 3 deg])
    """
    rng = np.random.default_rng(seed)
    N, G = 12, 3
    th = 2 * pi * np.arange(N) / N
    pts = np.column_stack([np.cos(th), np.sin(th)])
    dist = np.linalg.norm(pts[:, None, :] - pts[None, :, :], axis=-1)
    a0 = ((-1.0) ** np.arange(N)) / N
    lab_near = np.array([0, 0, 1, 1, 2, 2, 0, 0, 1, 1, 2, 2])
    lab_next = np.array([0, 0, 1, 1, 0, 0, 2, 2, 1, 1, 2, 2])
    M_near = (lab_near[:, None] == lab_near[None, :]).astype(float)
    M_next = (lab_next[:, None] == lab_next[None, :]).astype(float)

    laws = [
        (
            "gaussian_5deg_1deg",
            np.deg2rad(rng.normal(0.0, 5.0, (n_trials, G))),
            np.deg2rad(rng.normal(0.0, 1.0, (n_trials, N))),
            np.exp(-0.5 * np.deg2rad(5.0) ** 2),
            np.exp(-0.5 * np.deg2rad(1.0) ** 2),
        ),
        (
            "bimodal_0_15deg_unif_3deg",
            np.deg2rad(rng.choice([0.0, 15.0], size=(n_trials, G))),
            np.deg2rad(rng.uniform(-3.0, 3.0, size=(n_trials, N))),
            0.5 * (1.0 + np.exp(1j * np.deg2rad(15.0))),
            np.sin(np.deg2rad(3.0)) / np.deg2rad(3.0),
        ),
    ]
    out = {}
    for name, betas, eps, mu, nu in laws:
        mu2, nu2 = abs(mu) ** 2, abs(nu) ** 2
        ph_near = np.exp(1j * (betas[:, lab_near] + eps))
        ph_next = np.exp(1j * (betas[:, lab_next] + eps))
        C_near = np.real((ph_near.T @ ph_near.conj()) / n_trials)
        C_next = np.real((ph_next.T @ ph_next.conj()) / n_trials)

        def mc_diff(kr):
            W = ball_kernel(kr * dist, 2) * np.outer(a0, a0)
            return float(np.sum(W * (C_next - C_near)))

        kr_mc = brentq(mc_diff, 1.35, 1.65, xtol=1e-12)
        W_ref = ball_kernel(1.4 * dist, 2) * np.outer(a0, a0)
        e_sync = float(np.sum(W_ref))
        e_thm = nu2 * mu2 * e_sync + nu2 * (1.0 - mu2) * float(np.sum(W_ref * M_near)) + (1.0 - nu2) * float(np.sum(a0 ** 2))
        e_mc = float(np.sum(W_ref * C_near))
        rel_err = abs(e_mc - e_thm) / e_thm
        assert rel_err < 0.015, f"MC Eq.(4) mismatch on {name}: {rel_err}"
        assert abs(kr_mc / (2 * pi) - 0.237893644) < 0.002, f"Crossover drift on {name}: {kr_mc/(2*pi)}"
        out[name] = {
            "n_trials": n_trials,
            "kr_star_mc": kr_mc,
            "r_over_lambda_mc": kr_mc / (2 * pi),
            "eq4_rel_err_at_kr14": rel_err,
        }
    return out


def main():
    if not __debug__:
        raise RuntimeError("Re-run without -O so all exact proof assertions are enforced.")
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--json", type=Path, help="Optional output path for structured JSON summary")
    args = ap.parse_args()

    summary = {
        "distributional_universality_mc": verify_distributional_universality_mc(),
        "exact_2d_certificates": certify_2d_exact(),
        "exact_3d_cube_certificates": certify_3d_cube_exact(),
        "near_pairing_dominance_bounds": compute_near_pairing_bounds(6),
        "universal_hypercube_law": compute_hypercube_law(8),
        "large_scale_and_correlated": run_fibonacci_and_chain_benchmarks(),
        "room_3d_joint_codesign": run_room_codesign(500.0),
    }

    print("=== ALL EXACT CERTIFICATES & BENCHMARKS PASSED ===")
    print(json.dumps(summary, indent=2))
    if args.json:
        args.json.write_text(json.dumps(summary, indent=2), encoding="utf-8")
        print(f"Saved JSON summary to {args.json}")


if __name__ == "__main__":
    main()
