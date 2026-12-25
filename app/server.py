#!/usr/bin/env python3
"""
TopoNull Studio — High-Concurrency ThreadingHTTPServer & Pydantic REST API
==========================================================================
Serves static assets from `app/static/` and exposes JSON endpoints on `127.0.0.1:8765`:
  - GET  /api/health
  - GET  /api/bootstrap
  - POST /api/optimize-array
  - POST /api/hifu-simulate
  - POST /api/quantum-simulate
"""
from __future__ import annotations

import argparse
import json
import sys
import traceback
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional
from urllib.parse import urlparse

from pydantic import BaseModel, ConfigDict, Field, ValidationError

from app.physics_engine import (
    get_bootstrap_payload,
    get_health_status,
    optimize_array,
    simulate_hifu,
    simulate_quantum,
)

STATIC_DIR = Path(__file__).resolve().parent / "static"

MIME_TYPES: Dict[str, str] = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".svg": "image/svg+xml",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".ico": "image/x-icon",
    ".txt": "text/plain; charset=utf-8",
}

DEFAULT_FAVICON_SVG = (
    b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'
    b'<rect width="32" height="32" rx="7" fill="#0b1020"/>'
    b'<circle cx="16" cy="16" r="10" fill="none" stroke="#00e5ff" stroke-width="2.4"/>'
    b'<circle cx="16" cy="16" r="3.2" fill="#00e676"/>'
    b"</svg>"
)


# ==============================================================================
# PYDANTIC V2 REQUEST SCHEMAS
# ==============================================================================
class OptimizeArrayRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    geometry: Literal["ring", "disk", "cube", "q4"] = "ring"
    N: Optional[int] = Field(default=None, ge=4, le=48)
    G: Optional[int] = Field(default=None, ge=2, le=8)
    kr: float = Field(default=0.9, ge=0.01, le=12.0)
    sigma_deg: float = Field(default=20.0, ge=0.0, le=180.0)
    distribution: Literal["gaussian", "uniform", "bimodal", "laplace"] = "gaussian"
    allow_asymmetric: bool = False
    solver: Literal["cpsat", "sinkhorn", "manual"] = "cpsat"
    manual_assignment: Optional[List[int]] = None
    gain_tol: float = Field(default=0.0, ge=0.0, le=50.0)
    pos_tol_mm: float = Field(default=0.0, ge=0.0, le=50.0)
    indep_phase_deg: float = Field(default=0.0, ge=0.0, le=45.0)
    coupling_strength: float = Field(default=0.0, ge=0.0, le=0.50)
    multipath_rho: float = Field(default=0.0, ge=0.0, le=0.95)
    grid_res: int = Field(default=56, ge=16, le=96)


class HifuSimulateRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    N: int = Field(default=24, ge=8, le=64)
    G: int = Field(default=4, ge=2, le=8)
    sigma_deg: float = Field(default=18.0, ge=0.0, le=90.0)
    oar_offset_mm: float = Field(default=12.0, ge=5.5, le=26.0)
    allow_asymmetric: bool = True
    freq_mhz: float = Field(default=1.0, ge=0.25, le=3.0)
    tissue_aberration_deg: float = Field(default=0.0, ge=0.0, le=60.0)
    breathing_motion_mm: float = Field(default=0.0, ge=0.0, le=8.0)
    manual_assignment: Optional[List[int]] = None
    grid_res: int = Field(default=56, ge=16, le=96)


class QuantumSimulateRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")

    N: int = Field(default=6, ge=4, le=16)
    G: int = Field(default=2, ge=2, le=6)
    mode: Literal["dfs_ramsey", "qfi_centroid", "subradiant_qed"] = "dfs_ramsey"
    sigma_deg: float = Field(default=15.0, ge=0.0, le=90.0)
    dephasing_p: float = Field(default=0.35, ge=0.0, le=1.0)
    lattice_a_over_lambda: float = Field(default=0.08, ge=0.03, le=0.50)
    allow_asymmetric: bool = True
    t1_t2_decay: float = Field(default=0.0, ge=0.0, le=0.80)
    zz_crosstalk: float = Field(default=0.0, ge=0.0, le=0.60)
    readout_err: float = Field(default=0.0, ge=0.0, le=0.25)
    manual_assignment: Optional[List[int]] = None


# ==============================================================================
# HTTP SERVER & REQUEST HANDLER
# ==============================================================================
class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


class TopoNullRequestHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    quiet_logs: bool = False

    def log_message(self, fmt: str, *args: Any) -> None:
        if not self.quiet_logs:
            sys.stderr.write(f"[TopoNull] {self.address_string()} - {fmt % args}\n")

    def _send_cors_headers(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Accept")

    def _send_json(self, payload: Dict[str, Any], status: int = HTTPStatus.OK) -> None:
        body = json.dumps(payload, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self._send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _send_bytes(self, content: bytes, content_type: str, status: int = HTTPStatus.OK) -> None:
        self.send_response(status)
        self._send_cors_headers()
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        self.end_headers()
        self.wfile.write(content)

    def _read_json_body(self) -> Dict[str, Any]:
        length_str = self.headers.get("Content-Length", "0").strip()
        length = int(length_str) if length_str else 0
        if length == 0:
            return {}
        if length > 2 * 1024 * 1024:
            raise ValueError("JSON request payload exceeds 2 MB limit.")
        raw = self.rfile.read(length)
        if not raw:
            return {}
        parsed = json.loads(raw.decode("utf-8"))
        if not isinstance(parsed, dict):
            raise ValueError("Request JSON body must be an object.")
        return parsed

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(HTTPStatus.NO_CONTENT)
        self._send_cors_headers()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        try:
            if path == "/api/health":
                self._send_json(get_health_status(), HTTPStatus.OK)
                return

            if path == "/api/bootstrap":
                self._send_json(get_bootstrap_payload(), HTTPStatus.OK)
                return

            if path.startswith("/api/"):
                self._send_json(
                    {"error": "not_found", "detail": f"Unknown API endpoint: GET {path}"},
                    HTTPStatus.NOT_FOUND,
                )
                return

            self._serve_static(path)
        except Exception as exc:
            self._send_json(
                {"error": "internal_error", "detail": str(exc)},
                HTTPStatus.INTERNAL_SERVER_ERROR,
            )

    def do_POST(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        try:
            raw_data = self._read_json_body()

            if path == "/api/optimize-array":
                req = OptimizeArrayRequest.model_validate(raw_data)
                params = req.model_dump()
                params["_solver_explicit"] = "solver" in req.model_fields_set
                result = optimize_array(params)
                self._send_json(result, HTTPStatus.OK)
                return

            if path == "/api/hifu-simulate":
                req_hifu = HifuSimulateRequest.model_validate(raw_data)
                result = simulate_hifu(req_hifu.model_dump())
                self._send_json(result, HTTPStatus.OK)
                return

            if path == "/api/quantum-simulate":
                req_q = QuantumSimulateRequest.model_validate(raw_data)
                result = simulate_quantum(req_q.model_dump())
                self._send_json(result, HTTPStatus.OK)
                return

            self._send_json(
                {"error": "not_found", "detail": f"Unknown API endpoint: POST {path}"},
                HTTPStatus.NOT_FOUND,
            )
        except json.JSONDecodeError as exc:
            self._send_json(
                {"error": "invalid_json", "detail": f"Malformed JSON payload: {exc}"},
                HTTPStatus.BAD_REQUEST,
            )
        except ValidationError as exc:
            self._send_json(
                {"error": "validation_error", "detail": exc.errors()},
                HTTPStatus.UNPROCESSABLE_ENTITY,
            )
        except ValueError as exc:
            self._send_json(
                {"error": "bad_request", "detail": str(exc)},
                HTTPStatus.BAD_REQUEST,
            )
        except Exception as exc:
            traceback.print_exc(file=sys.stderr)
            self._send_json(
                {"error": "internal_error", "detail": str(exc)},
                HTTPStatus.INTERNAL_SERVER_ERROR,
            )

    def _serve_static(self, raw_path: str) -> None:
        rel_path = "index.html" if raw_path in ("", "/") else raw_path.lstrip("/")
        if rel_path == "favicon.ico" and not (STATIC_DIR / "favicon.ico").is_file():
            self._send_bytes(DEFAULT_FAVICON_SVG, "image/svg+xml", HTTPStatus.OK)
            return

        static_root = STATIC_DIR.resolve()
        candidate = (STATIC_DIR / rel_path).resolve()
        if not candidate.is_relative_to(static_root) or not candidate.is_file():
            self._send_json(
                {"error": "not_found", "detail": f"Static file not found: {raw_path}"},
                HTTPStatus.NOT_FOUND,
            )
            return

        mime = MIME_TYPES.get(candidate.suffix.lower(), "application/octet-stream")
        self._send_bytes(candidate.read_bytes(), mime, HTTPStatus.OK)


def create_server(host: str = "127.0.0.1", port: int = 8765, quiet: bool = False) -> ReusableThreadingHTTPServer:
    # Pre-warm bootstrap payload cache on server creation
    get_bootstrap_payload()
    handler_cls = type(
        "ConfiguredTopoNullHandler",
        (TopoNullRequestHandler,),
        {"quiet_logs": quiet},
    )
    return ReusableThreadingHTTPServer((host, port), handler_cls)


def main(argv: Optional[List[str]] = None) -> None:
    parser = argparse.ArgumentParser(description="TopoNull Studio REST & Static CAD Server")
    parser.add_argument("--host", type=str, default="127.0.0.1", help="Bind host (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8765, help="Bind port (default: 8765)")
    parser.add_argument("--quiet", action="store_true", help="Suppress per-request stderr access logs")
    args = parser.parse_args(argv)

    server = create_server(host=args.host, port=args.port, quiet=args.quiet)
    actual_host, actual_port = server.server_address[:2]
    print(
        f"TopoNull Studio running at http://{actual_host}:{actual_port} "
        f"(static_dir={STATIC_DIR})",
        flush=True,
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down TopoNull Studio server...", flush=True)
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
