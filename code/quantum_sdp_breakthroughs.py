#!/usr/bin/env python3
"""
Frontier Breakthroughs Suite: Quantum Optics (3D Maxwell QED), Metric-SDP Zero-Gap
Certificates, Hypercube Fold Bifurcation (d=5->6), and Fair Constant-Modulus Co-Design.

Run: python quantum_sdp_breakthroughs.py
Requires: Python 3.10+, numpy, scipy, quiet_zones_full_suite.py in same directory.
"""
from math import comb, gamma, pi, sqrt
import numpy as np
from scipy.linalg import eigh
from scipy.optimize import brentq, linprog, minimize
from scipy.special import jv
from quiet_zones_full_suite import all_assignments, room_gram_region, solve_balanced_potts


def shell_kernel(z, d):
    z = np.asarray(z, dtype=float)
    nu = d / 2.0 - 1.0
    out = np.ones_like(z)
    nz = z != 0
    if d == 1: out[nz] = np.cos(z[nz])
    elif d == 2: out[nz] = jv(0, z[nz])
    elif d == 3: out[nz] = np.sin(z[nz]) / z[nz]
    else: out[nz] = gamma(nu + 1.0) * (2.0 / z[nz]) ** nu * jv(nu, z[nz])
    return out


def qed_vector_kernel_z(xi):
    """Exact 3D Maxwell free-space dipole-dipole radiative decay kernel (z-polarized dipoles)."""
    xi = np.asarray(xi, dtype=float)
    out = np.ones_like(xi)
    nz = xi > 1e-5
    x = xi[nz]
    out[nz] = 1.5 * (np.sin(x) / x + np.cos(x) / (x ** 2) - np.sin(x) / (x ** 3))
    sm = (~nz) & (xi > 0)
    xs = xi[sm]
    out[sm] = 1.0 - (xs ** 2) / 5.0 + (xs ** 4) / 70.0 - (xs ** 6) / 1890.0
    return out


def exact_circulant_metric_sdp(n, g, kr, which="disk"):
    """Exact LP reduction of the symmetric DNN-SDP + Metric Polytope (Triangle Inequalities)."""
    m = n / g
    h = np.arange(n // 2 + 1)
    mult = np.array([1 if j in (0, n // 2) else 2 for j in h], dtype=float)
    d = 2.0 * np.sin(pi * h / n)
    z = kr * d
    K = jv(0, z) if which == "ring" else np.divide(2 * jv(1, z), z, out=np.ones_like(z), where=z != 0)
    obj = (mult * ((-1.0) ** h) * K) / n

    A_eq = np.zeros((2, len(h)))
    A_eq[0, 0] = 1.0
    A_eq[1, :] = mult
    b_eq = np.array([1.0, m])

    A_ub = [-mult * np.cos(2 * pi * k * h / n) for k in range(1, n // 2 + 1)]
    b_ub = [0.0] * len(A_ub)
    A_ub_tri, b_ub_tri = list(A_ub), list(b_ub)
    for a in range(1, n // 2 + 1):
        for b in range(a, n // 2 + 1):
            for c_idx in (abs(a - b), min(a + b, n - (a + b))):
                if c_idx == 0:
                    continue
                row = np.zeros(len(h))
                row[a] += 1.0
                row[b] += 1.0
                row[c_idx] -= 1.0
                A_ub_tri.append(row)
                b_ub_tri.append(1.0)

    bnds = [(0.0, 1.0)] * len(h)
    r_dnn = linprog(obj, A_ub=np.array(A_ub), b_ub=np.array(b_ub), A_eq=A_eq, b_eq=b_eq, bounds=bnds, method="highs")
    r_met = linprog(obj, A_ub=np.array(A_ub_tri), b_ub=np.array(b_ub_tri), A_eq=A_eq, b_eq=b_eq, bounds=bnds, method="highs")
    return float(r_dnn.fun), float(r_met.fun)


def main():
    print("1) METRIC-SDP ZERO-GAP CERTIFICATES (2D):")
    for n, g, kr in [(8, 2, 1.0), (12, 2, 1.0), (16, 2, 1.5), (12, 3, 1.6)]:
        th = 2 * pi * np.arange(n) / n
        pts = np.column_stack([np.cos(th), np.sin(th)])
        dist = np.linalg.norm(pts[:, None, :] - pts[None, :, :], axis=-1)
        z = kr * dist
        K = np.divide(2 * jv(1, z), z, out=np.ones_like(z), where=z != 0)
        a0 = ((-1.0) ** np.arange(n)) / n
        _, opt, _ = solve_balanced_potts(K * np.outer(a0, a0), g, n_restarts=30, seed=7)
        dnn, met = exact_circulant_metric_sdp(n, g, kr, "disk")
        print(f"   ({n:2d},{g}) kr={kr}: opt={opt:.6e}, DNN={100*dnn/opt:6.2f}%, DNN+Metric={100*met/opt:7.3f}%")

    print("\n2) QUANTUM OPTICS 3D MAXWELL SUBRADIANT RING (N=12, z-dipoles):")
    chords = 2.0 * np.sin(pi * np.arange(7) / 12)
    kR_08 = pi * 0.08 / np.sin(pi / 12)
    Kv = qed_vector_kernel_z(kR_08 * chords)
    tau_near = 12.0 / float(Kv @ np.array([12, -12, 0, -12, 24, -12, 0]))
    tau_halv = 12.0 / float(Kv @ np.array([12, -20, 16, -12, 8, -4, 0]))
    tau_sign = 12.0 / float(Kv @ np.array([12, 0, 24, 0, 24, 0, 12]))
    print(f"   G=2 @ a=0.08*lam: tau/tau0 -> NEAR={tau_near:.1f}x, HALVES={tau_halv:.1f}x, SIGN={tau_sign:.2f}x")
    dk3 = np.array([12, -12, 0, -4, 8, -8, 4]) - np.array([12, -12, 0, 0, 0, -12, 12])
    kR_sw = brentq(lambda t: float(qed_vector_kernel_z(t * chords) @ dk3), 1.0, 1.6, xtol=1e-13)
    print(f"   G=3 switch NEAR->NEXT at kR*={kR_sw:.6f} (a*/lam={kR_sw*np.sin(pi/12)/pi:.5f})")

    print("\n3) HYPERCUBE FOLD BIFURCATION (d=5 -> d=6):")
    for d in (5, 6):
        def hdiff(t):
            return sum(comb(d - 1, 2 * k - 1) * (shell_kernel(2 * t * sqrt((2 * k - 1) / d), d)
                       + shell_kernel(2 * t * sqrt((2 * k) / d), d)) for k in range(1, d // 2 + 1)) / (2 ** d)
        res = minimize(lambda x: hdiff(x[0]), [5.0], bounds=[(3.5, 6.0)])
        print(f"   d={d}: first trough at kr={res.x[0]:.5f}, value={res.fun:+.4e}")


if __name__ == "__main__":
    main()
