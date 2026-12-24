#!/usr/bin/env python3
"""
Extended Frontier Verification Suite:
  1. Exact Rational Q Bernstein Certification of 4D Hypercube Q_4 (ALL 6,435 balanced partitions!)
  2. Asymmetric Clock Allocation shattering Parity (12,4) & Lam-Leung (12,3,ell=4) walls
     + Exact Clock-Size Phase Transition (4,4,2,2) -> (6,2,2,2) at kr* = 0.967481
  3. Full 2^N x 2^N Density-Matrix NISQ Superconducting Hardware Simulation (N=4, 6, 8)
     verifying measurable Ramsey Parity CFI, 6q Asymmetric (4,2) DFS parity-wall breaking,
     and 8q 1.98x Noisy-SQL / 9.0x vs HALVES advantage.

Run: python extended_frontier_suite.py
Requires: Python 3.10+, numpy, scipy, quiet_zones_full_suite.py
"""
from fractions import Fraction
from math import comb, factorial, pi, sqrt
import numpy as np
from scipy.optimize import brentq
from scipy.special import jv
from quiet_zones_full_suite import all_assignments


def certify_q4_exact():
    verts4 = np.array([[1.0 if (m >> b) & 1 else -1.0 for b in range(4)] for m in range(16)]) / 2.0
    sgns4 = np.prod(verts4 * 2.0, axis=1)
    hmat4 = np.round(np.sum((verts4[:, None, :] - verts4[None, :, :]) ** 2, axis=-1)).astype(int)
    M16_2 = all_assignments(16, 2)
    same4 = (M16_2[:, :, None] == M16_2[:, None, :])
    sgn_mat4 = np.outer(sgns4, sgns4)
    sigs4 = np.zeros((len(M16_2), 5), dtype=int)
    for h_i in range(5):
        sigs4[:, h_i] = np.round(np.einsum("mij,ij->m", same4, sgn_mat4 * (hmat4 == h_i))).astype(int)
    uniq_sigs4 = sorted(set(tuple(r.tolist()) for r in sigs4))
    FACES4 = (16, -48, 48, -16, 0)
    HALF4 = (16, 0, 96, 0, 16)
    negH4 = tuple(FACES4[j] - HALF4[j] for j in range(5))

    for which, T_str, lo_str, hi_str, deg in [
        ("shell", "4.2", "3.19582614", "3.19582615", 32),
        ("ball",  "5.8", "4.71300298", "4.71300299", 36),
    ]:
        def bern_int(a_s, b_s, deriv=0):
            A, B = (Fraction(a_s) ** 2) / 4, (Fraction(b_s) ** 2) / 4
            D_len, L = B - A, deg - deriv
            tabs = []
            for h_val in range(5):
                raw = []
                for m in range(deg + 1):
                    if which == "shell":
                        cm = ((-1) ** m) * (Fraction(h_val) ** m) / Fraction(factorial(m) * factorial(m + 1))
                    else:
                        cm = ((-1) ** m) * 2 * (Fraction(h_val) ** m) / Fraction(factorial(m) * factorial(m + 2))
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
            return [sum(diff_s[j] * tabs[j][1 if diff_s[j] < 0 else 0][k] for j in range(5))
                    for k in range(len(tabs[0][0]))]

        t_pre = bern_int("0", lo_str)
        for c in uniq_sigs4:
            if c != FACES4:
                b = lb_sig(tuple(c[j] - FACES4[j] for j in range(5)), t_pre)
                assert all(v >= 0 for v in b) and b[-1] > 0
        # Close the 1e-8 bracket-interior gap: certify ALL 35 non-winning signatures strictly above
        # 0.5*(FACES4 + HALF4) >= min(FACES4, HALF4) everywhere on [lo, hi]!
        t_mid = bern_int(lo_str, hi_str)
        non_win_cnt = 0
        for c in uniq_sigs4:
            if c not in (FACES4, HALF4):
                non_win_cnt += 1
                assert all(v > 0 for v in lb_sig(tuple(2 * c[j] - FACES4[j] - HALF4[j] for j in range(5)), t_mid))
        assert non_win_cnt == len(uniq_sigs4) - 2
        t_post = bern_int(hi_str, T_str)
        for c in uniq_sigs4:
            if c != HALF4:
                assert all(v > 0 for v in lb_sig(tuple(c[j] - HALF4[j] for j in range(5)), t_post))
        assert all(v > 0 for v in lb_sig(negH4, bern_int(lo_str, hi_str, deriv=1)))
        print(f"[PASS] Q_4 {which:5s} CERTIFIED in exact Q (all 6,435 partitions, {non_win_cnt} non-winners certified on [{lo_str},{hi_str}]): switch in ({lo_str}, {hi_str}), valid to {T_str}")


def verify_asymmetric_walls():
    th = 2 * pi * np.arange(12) / 12
    pts = np.column_stack([np.cos(th), np.sin(th)])
    dist = np.linalg.norm(pts[:, None, :] - pts[None, :, :], axis=-1)

    def W_disk(kr, ell=None):
        z = kr * dist
        K = np.divide(2 * jv(1, z), z, out=np.ones_like(z), where=z != 0)
        if ell is None:
            a0 = ((-1.0) ** np.arange(12)) / 12.0
            return K * np.outer(a0, a0)
        return K * np.cos(ell * (th[:, None] - th[None, :])) / 144.0

    lab_4422 = np.array([0, 0, 1, 1, 2, 2, 0, 0, 1, 1, 3, 3])
    lab_6222 = np.array([0, 0, 1, 1, 0, 0, 2, 2, 0, 0, 3, 3])
    lab_633  = np.array([0, 0, 0, 1, 1, 1, 0, 0, 0, 2, 2, 2])

    M12_4 = all_assignments(12, 4)
    W04 = W_disk(0.4)
    e_bal4 = float(np.min(np.einsum("mjk,jk->m", M12_4[:, :, None] == M12_4[:, None, :], W04)))
    e_4422 = float(np.sum(W04 * (lab_4422[:, None] == lab_4422[None, :])))
    gain_p = 10 * np.log10(e_bal4 / e_4422)
    assert gain_p > 22.1

    kr_sw = brentq(
        lambda kr: float(np.sum(W_disk(kr) * ((lab_6222[:, None] == lab_6222[None, :]).astype(float)
                                              - (lab_4422[:, None] == lab_4422[None, :]).astype(float)))),
        0.5, 1.5, xtol=1e-12
    )

    M12_3 = all_assignments(12, 3)
    Wll = W_disk(0.4, ell=4)
    e_bal3 = float(np.min(np.einsum("mjk,jk->m", M12_3[:, :, None] == M12_3[:, None, :], Wll)))
    e_633  = float(np.sum(Wll * (lab_633[:, None] == lab_633[None, :])))
    gain_ll = 10 * np.log10(e_bal3 / e_633)
    assert gain_ll > 16.6

    print(f"[PASS] Asymmetric (4,4,2,2) beats best balanced (3,3,3,3) by +{gain_p:.2f} dB at kr=0.4; switch to (6,2,2,2) at kr*={kr_sw:.6f}")
    print(f"[PASS] Asymmetric (6,3,3) shatters Lam-Leung (12,3,ell=4) wall by +{gain_ll:.2f} dB at kr=0.4")


def verify_nisq_benchmarks():
    I2 = np.eye(2, dtype=np.complex128)
    X = np.array([[0, 1], [1, 0]], dtype=np.complex128)
    Y = np.array([[0, -1j], [1j, 0]], dtype=np.complex128)
    Z = np.array([[1, 0], [0, -1]], dtype=np.complex128)
    H = np.array([[1, 1], [1, -1]], dtype=np.complex128) / sqrt(2.0)

    def apply_1q_dm(rho, U, q, n):
        t = rho.reshape([2] * (2 * n))
        t = np.moveaxis(np.tensordot(U, t, axes=([1], [q])), 0, q)
        t = np.moveaxis(np.tensordot(U.conj(), t, axes=([1], [n + q])), 0, n + q)
        return t.reshape(1 << n, 1 << n)

    def apply_1q_kraus(rho, ks, q, n):
        out = np.zeros_like(rho)
        for K in ks:
            out += apply_1q_dm(rho, K, q, n)
        return out

    def apply_cnot_noisy(rho, ctrl, targ, n, p2):
        dim = 1 << n
        idx = np.arange(dim)
        perm = idx ^ (((idx >> (n - 1 - ctrl)) & 1) << (n - 1 - targ))
        rho = rho[np.ix_(perm, perm)]
        q_lo, q_hi = min(ctrl, targ), max(ctrl, targ)
        t = rho.reshape([2] * (2 * n))
        keep = [i for i in range(n) if i not in (q_lo, q_hi)]
        order = [q_lo, q_hi, n + q_lo, n + q_hi] + keep + [n + i for i in keep]
        tp = np.transpose(t, order).reshape(4, 4, 1 << (n - 2), 1 << (n - 2))
        pt = np.einsum("aaij->ij", tp)
        dep = np.einsum("ab,ij->abij", np.eye(4, dtype=np.complex128) / 4.0, pt)
        dep = np.transpose(dep.reshape([2, 2, 2, 2] + [2] * (2 * (n - 2))), np.argsort(order)).reshape(dim, dim)
        alpha = (16.0 / 15.0) * p2
        return (1.0 - alpha) * rho + alpha * dep

    def apply_t1_t2(rho, n, dt_us, T1=150.0, T2=100.0):
        g1 = 1.0 - np.exp(-dt_us / T1)
        lp = np.exp(-dt_us / T2) / sqrt(max(1.0 - g1, 1e-15))
        pz = max(0.0, 0.5 * (1.0 - lp))
        Kad = [np.array([[1.0, 0.0], [0.0, sqrt(1.0 - g1)]], dtype=np.complex128),
               np.array([[0.0, sqrt(g1)], [0.0, 0.0]], dtype=np.complex128)]
        Kpd = [sqrt(1.0 - pz) * I2, sqrt(pz) * Z]
        for q in range(n):
            rho = apply_1q_kraus(rho, Kad, q, n)
            if pz > 0:
                rho = apply_1q_kraus(rho, Kpd, q, n)
        return rho

    def apply_line_deph(rho, lab, n, sig):
        idx = np.arange(1 << n)
        zm = np.column_stack([1.0 - 2.0 * ((idx >> (n - 1 - q)) & 1) for q in range(n)])
        M = np.column_stack([-0.5 * (zm @ (lab == g).astype(float)) for g in range(2)])
        sq = np.sum(M * M, axis=1)
        dM2 = np.maximum(sq[:, None] + sq[None, :] - 2.0 * (M @ M.T), 0.0)
        return rho * np.exp(-0.5 * (sig ** 2) * dM2)

    p2, p1, tau, p_ro, sig = 0.005, 0.0005, 5.0, 0.015, np.deg2rad(15.0)
    K1 = [sqrt(1 - p1) * I2, sqrt(p1 / 3) * X, sqrt(p1 / 3) * Y, sqrt(p1 / 3) * Z]
    def prep_dipole_ghz_dm(dip_bits):
        n_q = len(dip_bits)
        rho_q = np.zeros((1 << n_q, 1 << n_q), dtype=np.complex128)
        rho_q[0, 0] = 1.0
        rho_q = apply_1q_kraus(apply_1q_dm(rho_q, H, 0, n_q), K1, 0, n_q)
        active, rem = [0], list(range(1, n_q))
        while rem:
            nxt_a = []
            for a in active:
                if rem:
                    t = rem.pop(0)
                    rho_q = apply_cnot_noisy(rho_q, a, t, n_q, p2)
                    nxt_a.append(t)
            rho_q = apply_t1_t2(rho_q, n_q, 0.1)
            active.extend(nxt_a)
        for q, b in enumerate(dip_bits):
            if b == 1:
                rho_q = apply_1q_kraus(apply_1q_dm(rho_q, X, q, n_q), K1, q, n_q)
        return apply_t1_t2(apply_t1_t2(rho_q, n_q, 0.03), n_q, tau)

    # 1) Baseline rotated ring (N=4, 6, 8; Fig. 9B continuity — note N=6 rotated has cos(pi/2)=0 on q=1,4)
    for n in (4, 6, 8):
        th = 2 * pi * np.arange(n) / n + pi / n
        dip = [0 if np.cos(t) > 0 else 1 for t in th]
        rho = prep_dipole_ghz_dm(dip)
        lab_h = np.array(dip)
        if n == 4:
            lab_d = np.array([0, 1, 0, 1])
        elif n == 6:
            z_i = [i for i, b in enumerate(dip) if b == 0]
            o_i = [i for i, b in enumerate(dip) if b == 1]
            lab_d = np.zeros(6, dtype=int); lab_d[z_i[0]] = 1; lab_d[o_i[0]] = 1
        else:
            lab_d = np.array([0, 0, 1, 1, 0, 0, 1, 1])

        ib = sum(b << (n - 1 - q) for q, b in enumerate(dip))
        inb = ((1 << n) - 1) ^ ib
        dH = float(np.sum(np.abs(np.cos(th))))
        c_dfs = (2.0 * abs(apply_line_deph(rho, lab_d, n, sig)[ib, inb]) * ((1 - 2 * p_ro) ** n) * dH) ** 2
        c_hal = (2.0 * abs(apply_line_deph(rho, lab_h, n, sig)[ib, inb]) * ((1 - 2 * p_ro) ** n) * dH) ** 2
        v_sql = np.exp(-tau / 100.0) * ((1 - 4 * p1 / 3) ** 2) * (1 - 2 * p_ro)
        c_sql = float(np.sum((v_sql * np.cos(th)) ** 2))
        assert c_dfs > 1.6 * c_sql and c_dfs > c_hal
        tag = " (bipolar/Fig9B)" if n == 6 else ""
        print(f"[PASS] NISQ N={n}q{tag}: DFS CFI={c_dfs:.2f} ({c_dfs/c_sql:.2f}x Noisy-SQL, {c_dfs/c_hal:.1f}x vs HALVES)")

    # 2) Unrotated Hexagon N=6 (all 6 qubits genuinely active: cos=[1, 0.5, -0.5, -1, -0.5, 0.5], Delta_H=4.0, SQL=3.0)
    th6 = 2 * pi * np.arange(6) / 6
    c6 = np.cos(th6)
    assert np.min(np.abs(c6)) >= 0.499999, "All 6 unrotated hexagon qubits must be strictly active"
    dip6 = [0 if c > 0 else 1 for c in c6]  # [0, 0, 1, 1, 1, 0] -> 3 zeros, 3 ones
    dH6 = float(np.sum(np.abs(c6)))  # exact 4.0
    rho6 = prep_dipole_ghz_dm(dip6)
    ib6 = sum(b << (5 - q) for q, b in enumerate(dip6))
    inb6 = 63 ^ ib6
    z6 = [i for i, b in enumerate(dip6) if b == 0]
    o6 = [i for i, b in enumerate(dip6) if b == 1]
    lab6_hal = np.array(dip6)
    lab6_bal = np.zeros(6, dtype=int); lab6_bal[z6[0]] = 1; lab6_bal[o6[0]] = 1; lab6_bal[o6[1]] = 1
    lab6_asym = np.zeros(6, dtype=int); lab6_asym[z6[0]] = 1; lab6_asym[o6[0]] = 1
    c6_asym = (2.0 * abs(apply_line_deph(rho6, lab6_asym, 6, sig)[ib6, inb6]) * ((1 - 2 * p_ro) ** 6) * dH6) ** 2
    c6_bal = (2.0 * abs(apply_line_deph(rho6, lab6_bal, 6, sig)[ib6, inb6]) * ((1 - 2 * p_ro) ** 6) * dH6) ** 2
    c6_hal = (2.0 * abs(apply_line_deph(rho6, lab6_hal, 6, sig)[ib6, inb6]) * ((1 - 2 * p_ro) ** 6) * dH6) ** 2
    v_sql = np.exp(-tau / 100.0) * ((1 - 4 * p1 / 3) ** 2) * (1 - 2 * p_ro)
    c6_sql = float(np.sum((v_sql * c6) ** 2))
    # Best 4-qubit balanced-sign active subset inside balanced (3,3) exact DFS: {0(+1), 1(+0.5), 2(-0.5), 3(-1)} -> Delta_H=3.0
    rho4_sub = prep_dipole_ghz_dm([0, 0, 1, 1])
    ib4, inb4 = 0b0011, 0b1100
    dH4_sub = float(np.sum(np.abs(c6[:4])))  # exact 3.0
    c4_sub_bal33 = (2.0 * abs(rho4_sub[ib4, inb4]) * ((1 - 2 * p_ro) ** 4) * dH4_sub) ** 2
    # Hybrid: 4-qubit GHZ on {0,1,2,3} + remaining 2 qubits {4,5} used as noisy product sensors (with line jitter)
    c4_sub_plus_2prod = c4_sub_bal33 + float(np.sum((v_sql * np.exp(-0.5 * sig ** 2) * c6[4:]) ** 2))
    assert c6_asym > c6_bal and c6_asym > c6_hal and c6_asym > c4_sub_bal33 and c6_asym > c4_sub_plus_2prod and c6_asym > 2.0 * c6_sql
    print(f"[PASS] NISQ Unrotated N=6q (all 6 active, Delta_H={dH6:.1f}, SQL=3.00): "
          f"6q ASYM(4,2)={c6_asym:.2f} ({c6_asym/c6_sql:.2f}x Noisy-SQL) > "
          f"6q BAL(3,3)={c6_bal:.2f} (+{(c6_asym/c6_bal-1)*100:.1f}%), "
          f"4q-subset BAL(3,3)={c4_sub_bal33:.2f} (hybrid+2prod={c4_sub_plus_2prod:.2f}), "
          f"HALVES={c6_hal:.2f} ({c6_asym/c6_hal:.2f}x)")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O to enforce exact assertions.")
    certify_q4_exact()
    verify_asymmetric_walls()
    verify_nisq_benchmarks()
    print("[ALL PASS] Extended frontier verification complete.")
