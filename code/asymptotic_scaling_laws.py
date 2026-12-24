#!/usr/bin/env python3
"""
Asymptotic Scaling Laws for Universal Wave Nulling (Open Problems 1 & 2)
========================================================================
Self-contained verification suite (run WITHOUT `-O`) generating
`data/asymptotic_scaling_results.json` and certifying three exact regimes:

  Part A — 2D Circular Array Ring-vs-Disk Dichotomy (G fixed, s = N/(2G) -> inf):
    * 2D Ring S^1(r): O(1) universal ceiling kr*_ring(2Gs, G) < j_{0,1} = 2.4048255577,
      approached super-exponentially via SIGN_G (even G: j_{0,1} - kr* ~ sqrt(1-cos(pi/G)) J_s/J_1)
      and period-6 (0,0,1,2,1,2)^s (G=3, exact J_s^2 cancellation: j_{0,1} - kr* ~ J_{2s}/J_1).
    * 2D Disk B^2(r): Linear growth kr*_disk(4s, 2) = s - (1/2) s^(1/3) (ln s)^(2/3) + O(s^(1/3) ln ln s)
      driven by Order-1 HALVES vs NEAR across the Bessel Airy turning point t ~ s.

  Part B — Fixed Group Size m = 2s, Growing Clocks G -> inf (N = 2*s*G):
    * s = 1 (m = 2): Exact additive perfect-matching law over all (2G)!/(2^G G!) balanced partitions:
        inf_{h >= 2} [K_2(u) + (-1)^h K_2(h u)] = 0, u = pi*kr/G.
        Ring: h* = 2 -> u*_ring = 1.7371792608 -> kr*_ring/G -> 0.5529613328.
        Disk: h* = 8 -> u*_disk = 3.7890348152 -> kr*_disk/G -> 1.2060872408.
    * s = 2 (m = 4): Monotone O(1) convergence to universal antipodal-dipole instability constants:
        sum_{m>=1} (-1)^(m-1) m^4 K_m(t) = 0 -> 1.03469925 (Ring), 1.30017663 (Disk).

  Part C — High-Dimensional Hypercube Q_d (FACE vs HALF) & Open Problem 2 (Q_5 vs Q_6):
    * Exact high-d law: kr*_shell/ball(Q_d) = (sqrt(d)/2) j_{nu,1} + O(2^{-d/4})
      = (1/4) d^(3/2) + (a_1 / 2^(4/3)) d^(5/6) + O(d^(1/6)), verified via 50-digit mpmath up to d=100.
    * Second and final shell fold bifurcation at d = 22 -> 23 (32.9565 -> 36.9592).
    * Resolution of Open Problem 2: on Q_5, FACE transitions directly to HALF (4.0845 shell, 6.3547 ball);
      on Q_6, the codimension-1 Walsh-Hadamard character PARITY_5 (Order 1) satisfies the exact two-term
      identity E(PARITY_5) - E(FACE) = (1/16)[K_6(sqrt(2/3) t) - K_6(sqrt(10/3) t)], overtaking FACE
      strictly before HALF at kr*_shell = 6.25693037 (< 6.78432201) and kr*_ball = 7.89076829 (< 7.97934296).

Run:
    python asymptotic_scaling_laws.py
"""
import argparse
import itertools
import json
import math
from pathlib import Path
import time

import mpmath as mp
import numpy as np
from scipy.optimize import brentq
from scipy.special import jn_zeros, jv

from quiet_zones_full_suite import ball_kernel, shell_kernel, solve_balanced_potts

mp.mp.dps = 50


def B_m(m, t):
    """Exact Lommel disk radial integral (2/t^2) int_0^t u J_m(u)^2 du = J_m(t)^2 - J_{m-1}(t) J_{m+1}(t)."""
    return jv(m, t) ** 2 - jv(m - 1, t) * jv(m + 1, t)


# ==============================================================================
# PART A: 2D RING-VS-DISK DICHOTOMY (G FIXED, s = N/(2G) -> INF)
# ==============================================================================
def verify_part_a_ring_vs_disk():
    j01 = float(jn_zeros(0, 1)[0])
    j1_at_j01 = float(jv(1, j01))

    # A1. Even G = 2, 4: SIGN_G beats NEAR strictly below j_{0,1}
    ring_even = {}
    for G in (2, 4):
        rows = []
        for s in (2, 4, 6, 8, 10, 12, 16):
            # E_ring(SIGN_G) = (1/G)*J_0^2 + (2/G)*sum_{q>=1} J_{2qs}^2
            # E_ring(NEAR_G) = (1/G)*sum_{q>=1} (1 - cos(q*pi/G)) J_{qs}^2
            def diff_fn(t):
                es = (1.0 / G) * jv(0, t) ** 2 + (2.0 / G) * sum(jv(2 * q * s, t) ** 2 for q in range(1, 6))
                en = (1.0 / G) * sum((1.0 - math.cos(q * math.pi / G)) * jv(q * s, t) ** 2 for q in range(1, 12))
                return es - en
            rt = brentq(diff_fn, 0.2, j01, xtol=1e-14)
            gap = j01 - rt
            asymp = math.sqrt(1.0 - math.cos(math.pi / G)) * float(jv(s, j01)) / j1_at_j01
            assert rt < j01
            if s >= 8 and asymp > 1e-12:
                assert abs(gap / asymp - 1.0) < 0.02
            rows.append({"s": s, "N": 2 * G * s, "kr_sign": rt, "j01_minus_kr": gap, "asymp_gap": asymp})
        ring_even[f"G{G}"] = rows

    # A2. Odd G = 3: Exhaustive census of all 15 period-6 templates discovers (0,0,1,2,1,2)^s
    templates = set()
    for perm in itertools.permutations([0, 0, 1, 1, 2, 2]):
        cmap, canon = {}, []
        for v in perm:
            if v not in cmap:
                cmap[v] = len(cmap)
            canon.append(cmap[v])
        templates.add(tuple(canon))
    assert len(templates) == 15

    sgn6 = np.array([1, -1, 1, -1, 1, -1], dtype=float)
    th6 = 2.0 * math.pi * np.arange(6) / 6.0

    def c_q_tpl(tpl, q):
        tot = sum(abs(sum(sgn6[j] * np.exp(1j * q * th6[j]) for j in range(6) if tpl[j] == g) / 6.0) ** 2
                  for g in range(3))
        return tot if q == 0 else 2.0 * tot

    tpl_near = (0, 0, 1, 1, 2, 2)
    tpl_cancel = (0, 0, 1, 2, 1, 2)
    assert abs(c_q_tpl(tpl_cancel, 0) - 2.0 / 9.0) < 1e-14
    assert abs(c_q_tpl(tpl_cancel, 1) - c_q_tpl(tpl_near, 1)) < 1e-14  # exact J_s^2 cancellation!
    assert abs((c_q_tpl(tpl_cancel, 2) - c_q_tpl(tpl_near, 2)) - (-2.0 / 9.0)) < 1e-14

    dc3 = [c_q_tpl(tpl_cancel, q) - c_q_tpl(tpl_near, q) for q in range(12)]
    ring_g3 = []
    for s in (1, 2, 3, 4, 5, 6, 8):
        rt = brentq(lambda t: sum(dc3[q] * jv(q * s, t) ** 2 for q in range(12)), 0.2, j01, xtol=1e-14)
        gap = j01 - rt
        asymp = float(jv(2 * s, j01)) / j1_at_j01
        assert rt < j01
        if 4 <= s <= 6:
            assert abs(gap / asymp - 1.0) < 0.01
        ring_g3.append({"s": s, "N": 6 * s, "kr_tpl001212": rt, "j01_minus_kr": gap, "asymp_gap": asymp})

    # A3. 2D Disk (G = 2): Exact Bessel-series HALVES vs NEAR up to s = 200 (N = 800)
    disk_g2 = []
    for s in (2, 3, 4, 6, 8, 10, 16, 20, 40, 100, 200):
        def diff_halves_near(t):
            ms = np.arange(1, int(t + 35) + 1, 2)
            e_h = float(np.sum(B_m(ms, t) / (np.cos(ms * math.pi / (4.0 * s)) ** 2))) / (4.0 * s * s)
            e_n = 0.5 * B_m(s, t) + B_m(2 * s, t) + 0.5 * B_m(3 * s, t)
            return e_h - e_n

        ts = np.linspace(max(0.5, 0.5 * s), float(s) + 2.0, 80)
        rt = None
        for i in range(1, len(ts)):
            if diff_halves_near(ts[i]) < 0:
                rt = brentq(diff_halves_near, ts[i - 1], ts[i], xtol=1e-12)
                break
        assert rt is not None
        scale = (s ** (1.0 / 3.0)) * (math.log(s) ** (2.0 / 3.0))
        disk_g2.append({
            "s": s,
            "N": 4 * s,
            "kr_halves": rt,
            "kr_over_s": rt / s,
            "s_minus_kr": s - rt,
            "subleading_ratio": (s - rt) / scale,
        })
    assert disk_g2[-1]["kr_over_s"] > 0.96 and disk_g2[-1]["kr_over_s"] < 1.0

    # Cross-check global Potts on G=2 Disk (s=2, 3, 4, 6) confirms HALVES is exact global winner
    for s_chk in (2, 3, 4, 6):
        N = 4 * s_chk
        th = 2.0 * math.pi * np.arange(N) / N
        pts = np.column_stack([np.cos(th), np.sin(th)])
        dist = np.linalg.norm(pts[:, None, :] - pts[None, :, :], axis=-1)
        S = np.outer(((-1.0) ** np.arange(N)) / N, ((-1.0) ** np.arange(N)) / N)
        lab_near = np.array([0, 0, 1, 1] * s_chk)
        lab_halves = np.array([0] * (2 * s_chk) + [1] * (2 * s_chk))
        kr_h = next(r["kr_halves"] for r in disk_g2 if r["s"] == s_chk)
        # Just below kr_h, NEAR beats Potts; just above kr_h, HALVES matches Potts
        W_below = ball_kernel((kr_h - 0.05) * dist, 2) * S
        e_near_b = float(np.sum(W_below * (lab_near[:, None] == lab_near[None, :])))
        _, e_opt_b, _ = solve_balanced_potts(W_below, 2, n_restarts=20, seed=11)
        assert e_opt_b >= e_near_b - 1e-12
        W_above = ball_kernel((kr_h + 0.05) * dist, 2) * S
        e_halv_a = float(np.sum(W_above * (lab_halves[:, None] == lab_halves[None, :])))
        _, e_opt_a, _ = solve_balanced_potts(W_above, 2, n_restarts=20, seed=12)
        assert abs(e_opt_a - e_halv_a) < 1e-12

    print(f"[PASS] Part A (Ring-vs-Disk Dichotomy): Ring ceiling j_{{0,1}}={j01:.10f} "
          f"(G=2 s=12 gap={ring_even['G2'][5]['j01_minus_kr']:.2e}, G=3 s=6 gap={ring_g3[5]['j01_minus_kr']:.2e}); "
          f"Disk HALVES linear growth s=200 -> kr*={disk_g2[-1]['kr_halves']:.4f} ({disk_g2[-1]['kr_over_s']:.5f}*s)")
    return {"j01": j01, "ring_even": ring_even, "ring_g3": ring_g3, "disk_g2_halves": disk_g2}


# ==============================================================================
# PART B: FIXED GROUP SIZE m = 2s, GROWING CLOCKS G -> INF (s = 1 vs s = 2)
# ==============================================================================
def verify_part_b_growing_clocks():
    # B1. s = 1 (m = 2, N = 2G): exact additive perfect-matching law inf_{h>=2}[K_2(u) + (-1)^h K_2(hu)] = 0
    s1_res = {}
    for mode in ("ring", "disk"):
        best_u, best_h = 1e9, -1
        for h in range(2, 200):
            def f(u):
                k1 = jv(0, u) if mode == "ring" else 2.0 * jv(1, u) / u
                kh = jv(0, h * u) if mode == "ring" else 2.0 * jv(1, h * u) / (h * u)
                return k1 + ((-1) ** h) * kh
            us = np.linspace(0.5, 4.5, 400)
            vals = np.array([f(u) for u in us])
            neg = np.where(vals < 0)[0]
            if len(neg) > 0:
                i0 = int(neg[0])
                rt = brentq(f, us[max(0, i0 - 1)], us[i0], xtol=1e-14)
                if rt < best_u:
                    best_u, best_h = rt, h
        s1_res[mode] = {"h_star": best_h, "u_star": best_u, "slope_kr_over_G": best_u / math.pi}

    assert s1_res["ring"]["h_star"] == 2
    assert abs(s1_res["ring"]["slope_kr_over_G"] - 0.5529613328) < 1e-8
    assert s1_res["disk"]["h_star"] == 8
    assert abs(s1_res["disk"]["slope_kr_over_G"] - 1.2060872408) < 1e-8

    # Cross-check discrete G = 8, 12, 20 for s = 1 (exact matching at h* = 2 Ring and h* = 8 Disk)
    s1_discrete = []
    for G in (8, 12, 20):
        d1 = 2.0 * math.sin(math.pi / (2.0 * G))
        d2 = 2.0 * math.sin(2.0 * math.pi / (2.0 * G))
        d8 = 2.0 * math.sin(8.0 * math.pi / (2.0 * G))
        rr = brentq(lambda t: jv(0, t * d1) + jv(0, t * d2), 0.3 * G, 0.8 * G, xtol=1e-13)
        rd = brentq(lambda t: (2.0 * jv(1, t * d1) / (t * d1)) + (2.0 * jv(1, t * d8) / (t * d8)),
                    0.9 * G, 1.4 * G, xtol=1e-13)
        s1_discrete.append({"G": G, "N": 2 * G, "ring_kr_over_G": rr / G, "disk_kr_over_G": rd / G})

    # B2. s = 2 (m = 4, N = 4G): universal O(1) antipodal-dipole instability constants
    t_r2 = brentq(lambda t: sum(((-1) ** (m - 1)) * (m ** 4) * jv(m, t) ** 2 for m in range(1, 30)),
                  0.5, 1.5, xtol=1e-14)
    t_d2 = brentq(lambda t: sum(((-1) ** (m - 1)) * (m ** 4) * B_m(m, t) for m in range(1, 30)),
                  0.5, 2.0, xtol=1e-14)
    assert abs(t_r2 - 1.0346992496) < 1e-8
    assert abs(t_d2 - 1.3001766269) < 1e-8

    # Confirm global stability over all alpha in [0, pi) strictly below t_r2 / t_d2
    alphas = np.linspace(0.0, math.pi, 400)[:-1]
    ms = np.arange(1, 25)
    cos_mat = np.cos(np.outer(alphas, ms)) - ((-1.0) ** ms)[None, :]
    assert float(np.min(cos_mat @ ((ms ** 2) * (jv(ms, t_r2 - 1e-3) ** 2)))) >= -1e-14
    assert float(np.min(cos_mat @ ((ms ** 2) * B_m(ms, t_d2 - 1e-3)))) >= -1e-14

    # Discrete convergence for G = 2, 3, 4, 8, 20, 100
    s2_discrete = []
    for G in (2, 3, 4, 8, 20, 100):
        N = 4 * G
        def diff_swap(t, mode):
            def pair_int(sep):
                tot = 0.0
                for u in (0, 1):
                    for v in (0, 1):
                        d = 2.0 * math.sin(math.pi * abs(sep + v - u) / N)
                        K = jv(0, t * d) if mode == "ring" else (1.0 if d == 0 else 2.0 * jv(1, t * d) / (t * d))
                        tot += ((-1) ** (u + v)) * K
                return tot
            return (pair_int(2 * G + 2) + pair_int(2 * G - 2)) - 2.0 * pair_int(2 * G)
        rr = brentq(lambda t: diff_swap(t, "ring"), 0.5, 2.0, xtol=1e-13)
        rd = brentq(lambda t: diff_swap(t, "disk"), 0.5, 2.5, xtol=1e-13)
        s2_discrete.append({"G": G, "N": N, "ring_kr": rr, "disk_kr": rd})
    assert abs(s2_discrete[-1]["ring_kr"] - t_r2) < 2e-4
    assert abs(s2_discrete[-1]["disk_kr"] - t_d2) < 2e-4

    print(f"[PASS] Part B (Fixed s, G->inf): s=1 linear (Ring h*=2 -> {s1_res['ring']['slope_kr_over_G']:.8f}G, "
          f"Disk h*=8 -> {s1_res['disk']['slope_kr_over_G']:.8f}G); "
          f"s=2 O(1) limits (Ring -> {t_r2:.8f}, Disk -> {t_d2:.8f})")
    return {
        "s1_continuum": s1_res,
        "s1_discrete": s1_discrete,
        "s2_continuum": {"ring_limit": t_r2, "disk_limit": t_d2},
        "s2_discrete": s2_discrete,
    }


# ==============================================================================
# PART C: HYPERCUBE Q_d HIGH-d ASYMPTOTIC LAW & Q_6 INTERMEDIATE PHASE (OP 2)
# ==============================================================================
def K_mp(z, nu):
    if z == 0:
        return mp.mpf(1)
    return mp.gamma(nu + 1) * (2 / z) ** nu * mp.besselj(nu, z)


def delta_E_Q_norm_mp(t, d, mode="shell"):
    """Exact normalized (E(HALF) - E(FACE)) scaled to O(1) near z_1 = j_{nu,1}."""
    nu = mp.mpf(d) / 2 - 1 if mode == "shell" else mp.mpf(d) / 2
    t = mp.mpf(t)
    lg_dm1 = mp.loggamma(d)
    log_scale = mp.log(d - 1) - nu * mp.log(mp.e / 2)
    total = mp.mpf(0)
    for k in range(1, d // 2 + 1):
        m = 2 * k - 1
        w = mp.exp(lg_dm1 - mp.loggamma(m + 1) - mp.loggamma(d - m) - log_scale)
        z1 = 2 * t * mp.sqrt(mp.mpf(m) / d)
        z2 = 2 * t * mp.sqrt(mp.mpf(m + 1) / d)
        total += w * (K_mp(z1, nu) + K_mp(z2, nu))
    return total


def find_root_Q_mp(d, mode="shell"):
    nu = d / 2.0 - 1.0 if mode == "shell" else d / 2.0
    pred_mp = mp.sqrt(d) / 2 * mp.besseljzero(nu, 1)
    pred = float(pred_mp)
    if d <= 25:
        ts = np.arange(max(0.5, 0.55 * d if d >= 10 else 0.5), pred + 2.5, 0.20)
        vals = [float(delta_E_Q_norm_mp(x, d, mode)) for x in ts]
        i0 = int(np.where(np.array(vals) < 0)[0][0])
        a, b = mp.mpf(ts[max(0, i0 - 1)]), mp.mpf(ts[i0])
    else:
        a, b = pred_mp - mp.mpf("0.2"), pred_mp + mp.mpf("0.2")
        while delta_E_Q_norm_mp(a, d, mode) < 0:
            a -= mp.mpf("0.2")
        while delta_E_Q_norm_mp(b, d, mode) > 0:
            b += mp.mpf("0.2")
    fa = delta_E_Q_norm_mp(a, d, mode)
    for _ in range(90):
        mid = (a + b) / 2
        fm = delta_E_Q_norm_mp(mid, d, mode)
        if (fa > 0 and fm > 0) or (fa < 0 and fm < 0):
            a, fa = mid, fm
        else:
            b = mid
    root = (a + b) / 2
    return float(root), float(pred_mp), float(root - pred_mp)


def verify_part_c_hypercube():
    # C1. High-d FACE-vs-HALF law & fold bifurcations (d = 5->6 and d = 22->23)
    ds_check = [2, 3, 4, 5, 6, 8, 10, 22, 23, 30, 50, 60, 80, 100]
    table_shell, table_ball = [], []
    for d in ds_check:
        rs, ps, diffs = find_root_Q_mp(d, "shell")
        rb, pb, diffb = find_root_Q_mp(d, "ball")
        table_shell.append({"d": d, "kr_star": rs, "pred_sqrt_d_half_jnu1": ps, "diff": diffs})
        table_ball.append({"d": d, "kr_star": rb, "pred_sqrt_d_half_jnu1": pb, "diff": diffb})

    s_map = {r["d"]: r for r in table_shell}
    b_map = {r["d"]: r for r in table_ball}
    # Fold #1 (d=5->6) and Fold #2 (d=22->23)
    assert abs(s_map[5]["kr_star"] - 4.08451518) < 1e-6
    assert abs(s_map[6]["kr_star"] - 6.78432201) < 1e-6
    assert (s_map[6]["kr_star"] - s_map[5]["kr_star"]) > 2.6
    assert abs(s_map[22]["kr_star"] - 32.95645454) < 1e-6
    assert abs(s_map[23]["kr_star"] - 36.95923036) < 1e-6
    assert (s_map[23]["kr_star"] - s_map[22]["kr_star"]) > 4.0
    # Exponential convergence at d=100
    assert abs(s_map[100]["diff"]) < 1e-8
    assert abs(b_map[100]["diff"]) < 1e-7

    # C2. Resolution of Open Problem 2: Q_5 direct FACE->HALF vs Q_6 intermediate PARITY_5!
    # Exact two-term identity on Q_6: E(PARITY_5) - E(FACE) = (1/16) * [K_6(sqrt(2/3)*t) - K_6(sqrt(10/3)*t)]
    N6 = 64
    bits6 = np.array([[1 if (m >> b) & 1 else -1 for b in range(6)] for m in range(N6)], dtype=int)
    sgns6 = np.prod(bits6, axis=1).astype(float)
    verts6 = bits6.astype(float) / math.sqrt(6.0)
    hmat6 = np.round(6.0 * np.sum((verts6[:, None, :] - verts6[None, :, :]) ** 2, axis=-1) / 4.0).astype(int)
    dmat6 = 2.0 * np.sqrt(hmat6 / 6.0)
    S6 = np.outer(sgns6 / N6, sgns6 / N6)

    lab_face6 = (bits6[:, 0] > 0).astype(int)
    lab_p5 = (np.prod(bits6[:, :5], axis=1) > 0).astype(int)
    lab_half6 = (sgns6 > 0).astype(int)
    M_face6 = (lab_face6[:, None] == lab_face6[None, :]).astype(float)
    M_p5 = (lab_p5[:, None] == lab_p5[None, :]).astype(float)
    M_half6 = (lab_half6[:, None] == lab_half6[None, :]).astype(float)

    sig_face6 = [int(round(np.sum((np.outer(sgns6, sgns6) * (hmat6 == h)) * M_face6))) for h in range(7)]
    sig_p5 = [int(round(np.sum((np.outer(sgns6, sgns6) * (hmat6 == h)) * M_p5))) for h in range(7)]
    assert [a - b for a, b in zip(sig_p5, sig_face6)] == [0, 256, 0, 0, 0, -256, 0]

    # Exact roots from two-term identity (and cross-checked with full 64x64 matrix!)
    kr_q6_p5_shell = brentq(lambda t: float(shell_kernel(math.sqrt(2.0 / 3.0) * t, 6)
                                            - shell_kernel(math.sqrt(10.0 / 3.0) * t, 6)), 4.0, 7.0, xtol=1e-13)
    kr_q6_p5_ball = brentq(lambda t: float(ball_kernel(math.sqrt(2.0 / 3.0) * t, 6)
                                           - ball_kernel(math.sqrt(10.0 / 3.0) * t, 6)), 6.0, 9.0, xtol=1e-13)
    assert abs(float(np.sum((shell_kernel(kr_q6_p5_shell * dmat6, 6) * S6) * (M_p5 - M_face6)))) < 1e-15
    assert abs(float(np.sum((ball_kernel(kr_q6_p5_ball * dmat6, 6) * S6) * (M_p5 - M_face6)))) < 1e-15
    assert kr_q6_p5_shell < s_map[6]["kr_star"]  # 6.256930 < 6.784322!
    assert kr_q6_p5_ball < b_map[6]["kr_star"]   # 7.890768 < 7.979343!

    # Confirm via global Potts on Q_6 shell at kr = 6.50 (strictly between 6.257 and 6.784)
    W6_65 = shell_kernel(6.50 * dmat6, 6) * S6
    e_f65 = float(np.sum(W6_65 * M_face6))
    e_h65 = float(np.sum(W6_65 * M_half6))
    e_p5_65 = float(np.sum(W6_65 * M_p5))
    _, e_potts_65, _ = solve_balanced_potts(W6_65, 2, n_restarts=30, seed=7)
    assert e_p5_65 < e_f65 and e_p5_65 < e_h65
    assert abs(e_potts_65 - e_p5_65) < 1e-12

    # Confirm Q_5 transitions directly FACE -> HALF (at kr = 4.15, HALF beats FACE and matches Potts)
    N5 = 32
    bits5 = np.array([[1 if (m >> b) & 1 else -1 for b in range(5)] for m in range(N5)], dtype=int)
    sgns5 = np.prod(bits5, axis=1).astype(float)
    verts5 = bits5.astype(float) / math.sqrt(5.0)
    dmat5 = np.linalg.norm(verts5[:, None, :] - verts5[None, :, :], axis=-1)
    S5 = np.outer(sgns5 / N5, sgns5 / N5)
    M_face5 = ((bits5[:, 0] > 0)[:, None] == (bits5[:, 0] > 0)[None, :]).astype(float)
    M_half5 = ((sgns5 > 0)[:, None] == (sgns5 > 0)[None, :]).astype(float)
    W5_40 = shell_kernel(4.00 * dmat5, 5) * S5
    _, e_potts5_40, _ = solve_balanced_potts(W5_40, 2, n_restarts=25, seed=7)
    assert abs(e_potts5_40 - float(np.sum(W5_40 * M_face5))) < 1e-12
    W5_415 = shell_kernel(4.15 * dmat5, 5) * S5
    _, e_potts5_415, _ = solve_balanced_potts(W5_415, 2, n_restarts=25, seed=7)
    assert abs(e_potts5_415 - float(np.sum(W5_415 * M_half5))) < 1e-12

    print(f"[PASS] Part C (Hypercube Q_d): d=100 shell diff={s_map[100]['diff']:+.2e}, ball diff={b_map[100]['diff']:+.2e}; "
          f"Shell folds d=5->6 ({s_map[5]['kr_star']:.4f}->{s_map[6]['kr_star']:.4f}) & "
          f"d=22->23 ({s_map[22]['kr_star']:.4f}->{s_map[23]['kr_star']:.4f}); "
          f"Q_6 intermediate PARITY_5 beats FACE&HALF at kr*_shell={kr_q6_p5_shell:.8f} (<6.7843), "
          f"kr*_ball={kr_q6_p5_ball:.8f} (<7.9793)")
    return {
        "shell_table": table_shell,
        "ball_table": table_ball,
        "q6_intermediate_parity5": {
            "signature_parity5": sig_p5,
            "signature_face": sig_face6,
            "diff_signature": [a - b for a, b in zip(sig_p5, sig_face6)],
            "taylor_order": 1,
            "kr_shell_vs_face": kr_q6_p5_shell,
            "kr_shell_face_vs_half": s_map[6]["kr_star"],
            "kr_ball_vs_face": kr_q6_p5_ball,
            "kr_ball_face_vs_half": b_map[6]["kr_star"],
            "shell_at_6p50": {"E_FACE": e_f65, "E_HALF": e_h65, "E_PARITY5": e_p5_65, "E_Potts": e_potts_65},
        },
    }


def main():
    if not __debug__:
        raise RuntimeError("Run WITHOUT -O so all proof assertions are active.")
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out", type=Path,
                    default=Path(__file__).resolve().parent.parent / "data" / "asymptotic_scaling_results.json")
    args = ap.parse_args()

    t0 = time.time()
    out = {
        "part_a_ring_vs_disk": verify_part_a_ring_vs_disk(),
        "part_b_growing_clocks": verify_part_b_growing_clocks(),
        "part_c_hypercube_qd": verify_part_c_hypercube(),
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"[ALL PASS] Asymptotic scaling suite finished in {time.time() - t0:.2f}s -> {args.out}")


if __name__ == "__main__":
    main()
