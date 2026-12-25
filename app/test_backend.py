#!/usr/bin/env python3
"""
TopoNull Studio — Comprehensive Backend & Scientific Invariant Test Suite
=========================================================================
Exercises the full HTTP/1.1 server & Pydantic REST API stack (using a live TCP
`ThreadingHTTPServer` socket when permitted, or automatically falling back to raw
HTTP/1.1 wire execution through `TopoNullRequestHandler` inside `no-network` sandboxes):
  1. GET  /api/health       — Engine discovery (numpy, scipy, torch, ortools) & <250ms latency
  2. GET  /api/bootstrap    — 6 flagship presets, IBM Fez QPU Job `dcmkkje3bgfs73dtje40`,
                              asymptotic scaling laws, and dynamic scan of 23 Lean 4 theorems + 2 lemmas
  3. POST /api/optimize-array:
     - Exact schema contract & <250ms response latency across OR-Tools CP-SAT & PyTorch Sinkhorn
     - Theorem 2.1 Distribution Universality: identical optimal assignment across Gaussian, Uniform,
       Bimodal, and Laplace phase error distributions with distinct char_factor = 1 - |char_fn|^2
     - Asymmetric Parity-Wall Breaking on (N=12, G=4): asymmetric (4,4,2,2) beats optimal balanced
       (3,3,3,3) by >12 dB (and transitions to (6,2,2,2) above kr* = 0.9675)
     - 2D Ring vs Solid Disk, 3D Cube (N=8), 4D Hypercube Q_4 (N=16), manual assignment, & tolerances
  4. POST /api/hifu-simulate:
     - 3D hemispherical HIFU Tumor-to-OAR shielding (>5 dB OAR protection, >24 dB contrast, SAFE)
  5. POST /api/quantum-simulate:
     - N=6, G=2 asymmetric (4,2) Dipole-GHZ DFS parity-wall breaking & zero centroid (||c_g|| = 0),
       real IBM `ibm_fez` QPU overlay (CFI 7.95 vs 6.44 vs 1.34), N=8 QPU overlay (CFI 14.09),
       Exact QFI-Centroid 100% retention, and 3D Maxwell Vector-QED 1p + 2p non-Hermitian lifetimes
  6. Static asset serving, CORS preflight, & clean HTTP error JSON handling
"""
from __future__ import annotations

import io
import json
import sys
import threading
import time
import unittest
from email.parser import BytesParser
from pathlib import Path
from typing import Any, Dict, Optional, Tuple
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

# Ensure workspace root is importable whether invoked as `python app/test_backend.py` or `-m unittest`
ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from app.physics_engine import get_bootstrap_payload  # noqa: E402
from app.server import TopoNullRequestHandler, create_server  # noqa: E402


class _InMemoryWireSocket:
    """In-memory raw HTTP/1.1 socket for executing BaseHTTPRequestHandler inside no-network sandboxes."""

    def __init__(self, raw_request: bytes) -> None:
        self._rfile = io.BytesIO(raw_request)
        self._wfile = io.BytesIO()

    def makefile(self, mode: str, *args: Any, **kwargs: Any) -> io.BytesIO:
        return self._rfile if "r" in mode else self._wfile

    def sendall(self, data: bytes) -> None:
        self._wfile.write(data)

    def get_response_bytes(self) -> bytes:
        return self._wfile.getvalue()

    def close(self) -> None:
        pass


class _QuietTestHandler(TopoNullRequestHandler):
    quiet_logs = True


class TopoNullBackendTestSuite(unittest.TestCase):
    server = None
    thread = None
    base_url = ""
    use_in_memory_wire = False

    @classmethod
    def setUpClass(cls) -> None:
        get_bootstrap_payload()
        try:
            cls.server = create_server(host="127.0.0.1", port=0, quiet=True)
            host, port = cls.server.server_address[:2]
            cls.base_url = f"http://{host}:{port}"
            cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
            cls.thread.start()
            # Probe whether loopback socket connect is permitted in current sandbox
            with urlopen(Request(f"{cls.base_url}/api/health", method="GET"), timeout=1.5) as resp:
                _ = resp.read()
            cls.use_in_memory_wire = False
        except (PermissionError, URLError, OSError):
            if cls.server is not None:
                try:
                    cls.server.shutdown()
                    cls.server.server_close()
                except Exception:
                    pass
                cls.server = None
            cls.use_in_memory_wire = True

    @classmethod
    def tearDownClass(cls) -> None:
        if cls.server is not None:
            cls.server.shutdown()
            cls.server.server_close()
        if cls.thread is not None:
            cls.thread.join(timeout=2.0)

    def _raw_http_request(
        self,
        method: str,
        path: str,
        body: Optional[bytes] = None,
        content_type: Optional[str] = None,
    ) -> Tuple[int, bytes, Dict[str, str], float]:
        if not self.use_in_memory_wire:
            headers = {"Content-Type": content_type} if content_type else {}
            req = Request(f"{self.base_url}{path}", data=body, headers=headers, method=method)
            t0 = time.perf_counter()
            try:
                with urlopen(req, timeout=5.0) as resp:
                    raw = resp.read()
                    dt_ms = (time.perf_counter() - t0) * 1000.0
                    hdrs = {k.lower(): v for k, v in resp.headers.items()}
                    return int(resp.status), raw, hdrs, dt_ms
            except HTTPError as err:
                raw = err.read()
                dt_ms = (time.perf_counter() - t0) * 1000.0
                hdrs = {k.lower(): v for k, v in err.headers.items()}
                return int(err.code), raw, hdrs, dt_ms

        # Exact HTTP/1.1 wire execution through TopoNullRequestHandler
        payload = body or b""
        lines = [
            f"{method} {path} HTTP/1.1",
            "Host: 127.0.0.1:8765",
            "Connection: close",
        ]
        if content_type:
            lines.append(f"Content-Type: {content_type}")
        if body is not None:
            lines.append(f"Content-Length: {len(payload)}")
        raw_req = ("\r\n".join(lines) + "\r\n\r\n").encode("utf-8") + payload

        sock = _InMemoryWireSocket(raw_req)
        t0 = time.perf_counter()
        _QuietTestHandler(sock, ("127.0.0.1", 54321), None)  # type: ignore[arg-type]
        dt_ms = (time.perf_counter() - t0) * 1000.0

        resp_bytes = sock.get_response_bytes()
        head_bytes, _, resp_body = resp_bytes.partition(b"\r\n\r\n")
        status_line, _, header_block = head_bytes.partition(b"\r\n")
        status_code = int(status_line.decode("iso-8859-1").split()[1])
        parsed_headers = BytesParser().parsebytes(header_block)
        hdrs = {k.lower(): v for k, v in parsed_headers.items()}
        return status_code, resp_body, hdrs, dt_ms

    def _get_json(self, path: str) -> Tuple[int, Dict[str, Any], float, Dict[str, str]]:
        status, raw, hdrs, dt_ms = self._raw_http_request("GET", path)
        return status, json.loads(raw.decode("utf-8")), dt_ms, hdrs

    def _post_json(self, path: str, payload: Dict[str, Any]) -> Tuple[int, Dict[str, Any], float]:
        body = json.dumps(payload).encode("utf-8")
        status, raw, _, dt_ms = self._raw_http_request("POST", path, body=body, content_type="application/json")
        return status, json.loads(raw.decode("utf-8")), dt_ms

    # ------------------------------------------------------------------
    # 1. HEALTH & CORS
    # ------------------------------------------------------------------
    def test_01_health_and_cors(self) -> None:
        status, data, dt_ms, headers = self._get_json("/api/health")
        self.assertEqual(status, 200)
        self.assertLess(dt_ms, 250.0, f"/api/health took {dt_ms:.1f}ms (>250ms)")
        self.assertEqual(data["status"], "ok")
        self.assertEqual(headers.get("access-control-allow-origin"), "*")
        engines = data["engines"]
        for key in ("numpy", "scipy", "torch", "ortools", "qiskit"):
            self.assertIn(key, engines)
            self.assertIsInstance(engines[key], bool)
        self.assertTrue(engines["numpy"])
        self.assertTrue(engines["scipy"])
        self.assertTrue(engines["torch"])
        self.assertTrue(engines["ortools"])

        # OPTIONS preflight check
        opt_status, _, opt_hdrs, _ = self._raw_http_request("OPTIONS", "/api/optimize-array")
        self.assertEqual(opt_status, 204)
        self.assertEqual(opt_hdrs.get("access-control-allow-origin"), "*")

    # ------------------------------------------------------------------
    # 2. BOOTSTRAP: PRESETS, IBM FEZ QPU, ASYMPTOTICS & 25 LEAN ITEMS
    # ------------------------------------------------------------------
    def test_02_bootstrap_contract_and_lean_scan(self) -> None:
        status, data, dt_ms, _ = self._get_json("/api/bootstrap")
        self.assertEqual(status, 200)
        self.assertLess(dt_ms, 250.0, f"/api/bootstrap took {dt_ms:.1f}ms (>250ms)")

        # 6 Flagship presets
        presets = data["presets"]
        self.assertEqual(len(presets), 6)
        preset_ids = {p["id"] for p in presets}
        expected_ids = {
            "ring_12_3",
            "asym_parity_12_4",
            "ring_vs_disk_16_2",
            "hifu_oar_24_4",
            "ibm_fez_6_2",
            "subradiant_12_3",
        }
        self.assertEqual(preset_ids, expected_ids)

        # IBM Fez QPU verification
        ibm = data["ibm_qpu"]
        self.assertEqual(ibm["backend"], "ibm_fez")
        self.assertEqual(ibm["job_id"], "dcmkkje3bgfs73dtje40")
        p6 = ibm["N_6"]["partitions"]
        self.assertAlmostEqual(p6["ASYM_DFS_4_2"]["measurable_CFI"], 7.9469, places=3)
        self.assertEqual(p6["ASYM_DFS_4_2"]["ci_95"], [7.64, 8.25])
        self.assertAlmostEqual(p6["BALANCED_3_3"]["measurable_CFI"], 6.4430, places=3)
        self.assertEqual(p6["BALANCED_3_3"]["ci_95"], [5.73, 7.15])
        self.assertAlmostEqual(p6["HALVES"]["measurable_CFI"], 1.3357, places=3)
        self.assertEqual(p6["HALVES"]["ci_95"], [0.70, 2.08])
        p8 = ibm["N_8"]["partitions"]
        self.assertAlmostEqual(p8["NEAR_DFS_4_4"]["measurable_CFI"], 14.0882, places=3)
        self.assertEqual(p8["NEAR_DFS_4_4"]["ci_95"], [13.43, 14.77])

        # Asymptotics summary
        asym = data["asymptotics"]
        self.assertAlmostEqual(asym["ring_ceiling_j01"], 2.4048255577, places=6)

        # Lean 4 dynamic scanner: 25 public declarations = 23 theorems + 2 lemmas
        lean_items = data["lean_theorems"]
        self.assertEqual(len(lean_items), 25)
        n_thm = sum(1 for item in lean_items if item["kind"] == "theorem")
        n_lem = sum(1 for item in lean_items if item["kind"] == "lemma")
        self.assertEqual(n_thm, 23)
        self.assertEqual(n_lem, 2)
        for item in lean_items:
            for k in ("module", "name", "kind", "line", "summary"):
                self.assertIn(k, item)
            self.assertTrue(item["module"].endswith(".lean"))
            self.assertGreater(item["line"], 0)
            self.assertGreater(len(item["summary"]), 10)

    # ------------------------------------------------------------------
    # 3. OPTIMIZE-ARRAY: UNIVERSALITY, ASYMMETRIC PARITY, CP-SAT & SINKHORN
    # ------------------------------------------------------------------
    def test_03_optimize_array_distribution_universality(self) -> None:
        required_keys = {
            "N", "G", "kr", "sigma_deg", "distribution", "geometry",
            "emitters", "baseline_assignment", "optimal_assignment",
            "group_sizes", "cancellation_order", "metrics", "field_grid",
            "crossover_curve",
        }
        assignments = []
        char_factors = []
        for dist_name in ("gaussian", "uniform", "bimodal", "laplace"):
            status, res, dt_ms = self._post_json(
                "/api/optimize-array",
                {
                    "geometry": "ring",
                    "N": 12,
                    "G": 3,
                    "kr": 0.9,
                    "sigma_deg": 20.0,
                    "distribution": dist_name,
                    "allow_asymmetric": False,
                    "solver": "cpsat",
                    "grid_res": 56,
                },
            )
            self.assertEqual(status, 200)
            self.assertLess(dt_ms, 250.0, f"optimize-array ({dist_name}) took {dt_ms:.1f}ms (>250ms)")
            self.assertTrue(required_keys.issubset(res.keys()))
            self.assertEqual(len(res["emitters"]), 12)
            self.assertEqual(res["cancellation_order"], 2)
            self.assertGreater(res["metrics"]["gain_db"], 5.5)
            self.assertEqual(res["metrics"]["solver_used"], "cpsat")
            self.assertEqual(len(res["field_grid"]["optimal_db"]), 56)
            self.assertEqual(len(res["field_grid"]["optimal_db"][0]), 56)
            for curve_name in ("Optimal (Active)", "NEAR (Max Order)", "NEXT / Alt", "Contiguous Blocks"):
                self.assertIn(curve_name, res["crossover_curve"]["curves"])
            self.assertAlmostEqual(res["crossover_curve"]["ring_ceiling_kr"], 2.4048, places=4)
            assignments.append(res["optimal_assignment"])
            char_factors.append(res["metrics"]["char_factor"])

        # Theorem 2.1: Exact identical optimal assignment across all 4 distributions!
        for asgn in assignments[1:]:
            self.assertEqual(asgn, assignments[0])
        # All 4 distributions have positive, distinct characteristic factors at 20 deg
        self.assertEqual(len(set(round(cf, 5) for cf in char_factors)), 4)

    def test_04_asymmetric_12_4_beats_balanced_by_over_12db(self) -> None:
        _, res_bal, dt_bal = self._post_json(
            "/api/optimize-array",
            {
                "geometry": "disk",
                "N": 12,
                "G": 4,
                "kr": 0.45,
                "sigma_deg": 20.0,
                "allow_asymmetric": False,
                "solver": "cpsat",
            },
        )
        _, res_asym, dt_asym = self._post_json(
            "/api/optimize-array",
            {
                "geometry": "disk",
                "N": 12,
                "G": 4,
                "kr": 0.45,
                "sigma_deg": 20.0,
                "allow_asymmetric": True,
                "solver": "cpsat",
            },
        )
        self.assertLess(dt_bal, 250.0)
        self.assertLess(dt_asym, 250.0)
        self.assertEqual(sorted(res_bal["group_sizes"]), [3, 3, 3, 3])
        self.assertEqual(res_bal["cancellation_order"], 0)
        self.assertEqual(sorted(res_asym["group_sizes"], reverse=True), [4, 4, 2, 2])
        self.assertGreaterEqual(res_asym["cancellation_order"], 1)

        asym_over_balanced_db = res_bal["metrics"]["optimal_leakage_db"] - res_asym["metrics"]["optimal_leakage_db"]
        self.assertGreater(
            asym_over_balanced_db,
            12.0,
            f"Expected asymmetric (4,4,2,2) to beat optimal balanced (3,3,3,3) by >12 dB, got {asym_over_balanced_db:.2f} dB",
        )

        # Also verify clock-size phase transition (4,4,2,2) -> (6,2,2,2) above kr* = 0.9675
        _, res_post, dt_post = self._post_json(
            "/api/optimize-array",
            {
                "geometry": "disk",
                "N": 12,
                "G": 4,
                "kr": 1.15,
                "sigma_deg": 20.0,
                "allow_asymmetric": True,
                "solver": "cpsat",
            },
        )
        self.assertLess(dt_post, 250.0)
        self.assertEqual(sorted(res_post["group_sizes"], reverse=True), [6, 2, 2, 2])

    def test_05_pytorch_sinkhorn_3d_cube_q4_manual_and_tolerances(self) -> None:
        # PyTorch Sinkhorn solver
        st_s, res_s, dt_s = self._post_json(
            "/api/optimize-array",
            {
                "geometry": "disk",
                "N": 12,
                "G": 4,
                "kr": 0.45,
                "sigma_deg": 20.0,
                "allow_asymmetric": True,
                "solver": "sinkhorn",
            },
        )
        self.assertEqual(st_s, 200)
        self.assertLess(dt_s, 250.0, f"PyTorch Sinkhorn took {dt_s:.1f}ms (>250ms)")
        self.assertEqual(res_s["metrics"]["solver_used"], "sinkhorn")
        self.assertEqual(sorted(res_s["group_sizes"], reverse=True), [4, 4, 2, 2])
        self.assertGreater(res_s["metrics"]["gain_db"], 15.0)

        # 3D Cube (N=8, G=2) Order-2 FACES at kr=0.9 -> Order-0 TETRA at kr=2.8
        st_c1, res_c1, dt_c1 = self._post_json("/api/optimize-array", {"geometry": "cube", "G": 2, "kr": 0.9})
        st_c2, res_c2, dt_c2 = self._post_json("/api/optimize-array", {"geometry": "cube", "G": 2, "kr": 2.8})
        self.assertEqual(st_c1, 200)
        self.assertEqual(st_c2, 200)
        self.assertLess(dt_c1, 250.0)
        self.assertLess(dt_c2, 250.0)
        self.assertEqual(res_c1["N"], 8)
        self.assertEqual(res_c1["cancellation_order"], 2)
        self.assertEqual(res_c2["cancellation_order"], 0)

        # 4D Hypercube Q_4 (N=16, G=2) Order-3 FACES at kr=1.2 -> Order-0 HALF at kr=3.6
        st_q4, res_q4, dt_q4 = self._post_json("/api/optimize-array", {"geometry": "q4", "G": 2, "kr": 1.2})
        self.assertEqual(st_q4, 200)
        self.assertLess(dt_q4, 250.0)
        self.assertEqual(res_q4["N"], 16)
        self.assertEqual(res_q4["cancellation_order"], 3)

        # Manual assignment + hardware tolerance audit
        manual = [0, 0, 1, 1, 2, 2, 0, 0, 1, 1, 2, 2]
        st_m, res_m, dt_m = self._post_json(
            "/api/optimize-array",
            {
                "geometry": "ring",
                "N": 12,
                "G": 3,
                "kr": 0.9,
                "solver": "manual",
                "manual_assignment": manual,
                "gain_tol": 3.0,
                "pos_tol_mm": 3.0,
            },
        )
        self.assertEqual(st_m, 200)
        self.assertLess(dt_m, 250.0)
        self.assertEqual(res_m["optimal_assignment"], manual)
        self.assertEqual(res_m["metrics"]["solver_used"], "manual")
        self.assertGreater(res_m["metrics"]["tolerance_gain_db"], 2.0)

    # ------------------------------------------------------------------
    # 4. 3D MEDICAL HIFU TUMOR-TO-OAR SHIELDING
    # ------------------------------------------------------------------
    def test_06_hifu_simulate(self) -> None:
        status, res, dt_ms = self._post_json(
            "/api/hifu-simulate",
            {
                "N": 24,
                "G": 4,
                "sigma_deg": 18.0,
                "oar_offset_mm": 12.0,
                "allow_asymmetric": True,
                "freq_mhz": 1.0,
                "grid_res": 56,
            },
        )
        self.assertEqual(status, 200)
        self.assertLess(dt_ms, 250.0, f"/api/hifu-simulate took {dt_ms:.1f}ms (>250ms)")
        for k in ("N", "G", "sigma_deg", "freq_mhz", "emitters", "baseline_assignment", "optimal_assignment", "group_sizes", "metrics", "slice_grid"):
            self.assertIn(k, res)
        self.assertEqual(len(res["emitters"]), 24)
        m = res["metrics"]
        self.assertGreater(m["oar_shielding_gain_db"], 5.0)
        self.assertGreater(m["tumor_to_oar_contrast_db"], 24.0)
        self.assertEqual(m["thermal_safety_status"], "SAFE")
        sg = res["slice_grid"]
        self.assertEqual(sg["res"], 56)
        self.assertEqual(sg["extent_mm"], 30.0)
        self.assertEqual(sg["oar_pos_mm"], [12.0, 0.0])
        self.assertEqual(sg["oar_radius_mm"], 4.5)
        self.assertEqual(len(sg["optimal_db"]), 56)

    # ------------------------------------------------------------------
    # 5. QUANTUM METROLOGY, IBM FEZ QPU OVERLAY & 3D VECTOR-QED
    # ------------------------------------------------------------------
    def test_07_quantum_simulate_all_modes(self) -> None:
        # A) N=6, G=2 Asymmetric (4,2) Dipole-GHZ Ramsey DFS + IBM Fez QPU overlay
        st_q1, res_q1, dt_q1 = self._post_json(
            "/api/quantum-simulate",
            {
                "N": 6,
                "G": 2,
                "mode": "dfs_ramsey",
                "sigma_deg": 15.0,
                "allow_asymmetric": True,
            },
        )
        self.assertEqual(st_q1, 200)
        self.assertLess(dt_q1, 250.0, f"quantum-simulate dfs_ramsey took {dt_q1:.1f}ms (>250ms)")
        self.assertTrue(res_q1["dfs_locked"])
        self.assertEqual(sorted(res_q1["group_sizes"], reverse=True), [4, 2])
        for c in res_q1["centroids"]:
            self.assertLess(c["norm"], 1e-6)
        mq1 = res_q1["metrics"]
        self.assertAlmostEqual(mq1["qfi_retention_pct"], 100.0, places=3)
        self.assertAlmostEqual(mq1["optimal_cfi"], 7.947, places=2)
        self.assertAlmostEqual(mq1["balanced_cfi"], 6.443, places=2)
        self.assertAlmostEqual(mq1["contiguous_cfi"], 1.336, places=2)
        self.assertAlmostEqual(mq1["sql_cfi"], 3.0, places=3)
        overlay = res_q1["chart"]["ibm_qpu_overlay"]
        self.assertIsNotNone(overlay)
        self.assertEqual(overlay["job_id"], "dcmkkje3bgfs73dtje40")
        self.assertIn("TopoNull Optimal", overlay["series"])
        self.assertEqual(len(overlay["series"]["TopoNull Optimal"]["parity_curve"]), 8)

        # Contrast with balanced (3,3) parity wall when allow_asymmetric=False on N=6, G=2
        _, res_q1_bal, _ = self._post_json(
            "/api/quantum-simulate",
            {"N": 6, "G": 2, "mode": "dfs_ramsey", "sigma_deg": 15.0, "allow_asymmetric": False},
        )
        self.assertFalse(res_q1_bal["dfs_locked"])
        self.assertEqual(res_q1_bal["group_sizes"], [3, 3])
        self.assertLess(res_q1_bal["metrics"]["optimal_cfi"], mq1["optimal_cfi"])

        # B) QFI-Centroid mode on N=8, G=2
        st_q2, res_q2, dt_q2 = self._post_json(
            "/api/quantum-simulate",
            {"N": 8, "G": 2, "mode": "qfi_centroid", "dephasing_p": 0.45, "allow_asymmetric": False},
        )
        self.assertEqual(st_q2, 200)
        self.assertLess(dt_q2, 250.0)
        self.assertTrue(res_q2["dfs_locked"])
        self.assertAlmostEqual(res_q2["metrics"]["qfi_retention_pct"], 100.0, places=3)

        # C) 3D Maxwell Vector-QED 1p & 2p full non-Hermitian H_eff^(2) on N=12, G=3
        st_q3, res_q3, dt_q3 = self._post_json(
            "/api/quantum-simulate",
            {"N": 12, "G": 3, "mode": "subradiant_qed", "lattice_a_over_lambda": 0.08, "allow_asymmetric": False},
        )
        self.assertEqual(st_q3, 200)
        self.assertLess(dt_q3, 250.0, f"quantum-simulate subradiant_qed took {dt_q3:.1f}ms (>250ms)")
        self.assertGreater(res_q3["metrics"]["subradiant_1p_tau"], res_q3["metrics"]["baseline_1p_tau"])
        self.assertGreater(res_q3["metrics"]["subradiant_2p_tau"], 1.0)

    # ------------------------------------------------------------------
    # 6. STATIC FILE SERVING & ERROR RESPONSES
    # ------------------------------------------------------------------
    def test_08_static_and_error_handling(self) -> None:
        # Favicon fallback returns 200 SVG without 404 console error
        st_fav, _, hdr_fav, _ = self._raw_http_request("GET", "/favicon.ico")
        self.assertEqual(st_fav, 200)
        self.assertIn("image/", hdr_fav.get("content-type", ""))

        # Verify `/` serves text/html and `.css` / `.js` return exact MIME types
        for rel, expected_mime in (
            ("/", "text/html"),
            ("/styles.css", "text/css"),
            ("/app.js", "application/javascript"),
            ("/sim_canvas.js", "application/javascript"),
        ):
            target = ROOT_DIR / "app" / "static" / ("index.html" if rel == "/" else rel.lstrip("/"))
            if target.is_file():
                st_f, raw_f, hdr_f, _ = self._raw_http_request("GET", rel)
                self.assertEqual(st_f, 200)
                self.assertIn(expected_mime, hdr_f.get("content-type", ""))
                self.assertEqual(hdr_f.get("cache-control"), "no-store, must-revalidate")
                self.assertGreater(len(raw_f), 100)

        # Invalid endpoint -> 404 JSON
        st_404, err_404, _ = self._post_json("/api/does-not-exist", {})
        self.assertEqual(st_404, 404)
        self.assertIn("error", err_404)

        # Invalid geometry -> 422 JSON
        st_422, err_422, _ = self._post_json("/api/optimize-array", {"geometry": "torus"})
        self.assertEqual(st_422, 422)
        self.assertEqual(err_422["error"], "validation_error")

    # ------------------------------------------------------------------
    # 7. V3.0 DIRTY LAB REAL-WORLD HARDWARE NOISE STRESS-TEST (<100ms)
    # ------------------------------------------------------------------
    def test_09_v3_dirty_lab_stress_tests(self) -> None:
        # 1) Array CAD Dirty Lab Stress-Test: indep_phase_deg, coupling_strength, multipath_rho
        st_clean, res_clean, dt_clean = self._post_json(
            "/api/optimize-array",
            {
                "geometry": "disk",
                "N": 12,
                "G": 4,
                "kr": 0.45,
                "sigma_deg": 20.0,
                "allow_asymmetric": True,
                "solver": "cpsat",
            },
        )
        self.assertEqual(st_clean, 200)
        self.assertLess(dt_clean, 100.0, f"Clean optimize-array took {dt_clean:.1f}ms (>100ms)")
        self.assertFalse(res_clean["metrics"]["stress_active"])
        self.assertAlmostEqual(res_clean["metrics"]["gain_db"], res_clean["metrics"]["ideal_gain_db"], places=3)

        st_dirty, res_dirty, dt_dirty = self._post_json(
            "/api/optimize-array",
            {
                "geometry": "disk",
                "N": 12,
                "G": 4,
                "kr": 0.45,
                "sigma_deg": 20.0,
                "allow_asymmetric": True,
                "solver": "cpsat",
                "indep_phase_deg": 6.0,
                "coupling_strength": 0.16,
                "multipath_rho": 0.35,
            },
        )
        self.assertEqual(st_dirty, 200)
        self.assertLess(dt_dirty, 100.0, f"Dirty Lab optimize-array took {dt_dirty:.1f}ms (>100ms)")
        md = res_dirty["metrics"]
        self.assertTrue(md["stress_active"])
        self.assertGreater(md["ideal_gain_db"], md["gain_db"])
        self.assertGreater(md["gain_db"], 4.0)
        self.assertGreater(md["noise_floor_db"], -45.0)
        self.assertLess(md["noise_floor_db"], -15.0)

        # 2) Clinical HIFU Imperfections: tissue_aberration_deg & breathing_motion_mm
        st_hifu, res_hifu, dt_hifu = self._post_json(
            "/api/hifu-simulate",
            {
                "N": 24,
                "G": 4,
                "sigma_deg": 18.0,
                "oar_offset_mm": 12.0,
                "allow_asymmetric": True,
                "freq_mhz": 1.0,
                "tissue_aberration_deg": 18.0,
                "breathing_motion_mm": 2.2,
            },
        )
        self.assertEqual(st_hifu, 200)
        self.assertLess(dt_hifu, 100.0, f"Dirty Lab hifu-simulate took {dt_hifu:.1f}ms (>100ms)")
        mh = res_hifu["metrics"]
        self.assertTrue(mh["stress_active"])
        self.assertAlmostEqual(mh["tissue_aberration_deg"], 18.0, places=3)
        self.assertAlmostEqual(mh["breathing_motion_mm"], 2.2, places=3)
        self.assertGreater(mh["ideal_oar_shielding_gain_db"], mh["oar_shielding_gain_db"])
        self.assertGreater(mh["oar_shielding_gain_db"], 2.0)

        # 3) Quantum NISQ Imperfections: t1_t2_decay, zz_crosstalk, readout_err
        st_q_clean, res_q_clean, dt_q_clean = self._post_json(
            "/api/quantum-simulate",
            {"N": 6, "G": 2, "mode": "dfs_ramsey", "sigma_deg": 15.0, "allow_asymmetric": True},
        )
        self.assertEqual(st_q_clean, 200)
        self.assertLess(dt_q_clean, 100.0)
        self.assertFalse(res_q_clean["metrics"]["stress_active"])
        self.assertAlmostEqual(res_q_clean["metrics"]["ideal_cfi"], res_q_clean["metrics"]["optimal_cfi"], places=3)

        st_q_nisq, res_q_nisq, dt_q_nisq = self._post_json(
            "/api/quantum-simulate",
            {
                "N": 6,
                "G": 2,
                "mode": "dfs_ramsey",
                "sigma_deg": 15.0,
                "allow_asymmetric": True,
                "t1_t2_decay": 0.12,
                "zz_crosstalk": 0.10,
                "readout_err": 0.03,
            },
        )
        self.assertEqual(st_q_nisq, 200)
        self.assertLess(dt_q_nisq, 100.0, f"Dirty Lab quantum-simulate took {dt_q_nisq:.1f}ms (>100ms)")
        mq = res_q_nisq["metrics"]
        self.assertTrue(mq["stress_active"])
        self.assertAlmostEqual(mq["ideal_cfi"], 7.947, places=2)
        self.assertLess(mq["optimal_cfi"], mq["ideal_cfi"])
        self.assertGreater(mq["optimal_cfi"], mq["balanced_cfi"])
        self.assertGreater(mq["balanced_cfi"], mq["contiguous_cfi"])
        self.assertLess(mq["qfi_retention_pct"], 100.0)
        self.assertGreater(mq["qfi_retention_pct"], 40.0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
