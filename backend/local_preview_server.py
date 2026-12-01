"""Zero-dependency local web server for Türkiye Personal Carbon Footprint System.

Serves modular frontend assets from `backend/static/` (`index.html`, `styles.css`, `app.js`)
and connects directly to `backend/app/engine` (40 Türkiye factors, uncertainty propagation,
savings-ranked recommendations, What-If simulator, and CSV exporter).
"""

from __future__ import annotations

import json
import mimetypes
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

BACKEND_DIR = Path(__file__).resolve().parent
STATIC_DIR = BACKEND_DIR / "static"
sys.path.insert(0, str(BACKEND_DIR))

from app.engine.calculator import calculate_footprint
from app.engine.models import CalculationInput
from app.engine.recommendations import apply_what_if
from app.engine.registry import DEFAULT_REGISTRY_VERSION, get_registry, list_available_versions
from app.services.exporter import generate_csv_report


class CarbonPreviewHandler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:
        pass

    def _send_bytes(self, raw: bytes, content_type: str, status: int = 200, extra_headers: dict | None = None) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(raw)

    def _send_json(self, payload: dict, status: int = 200) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self._send_bytes(raw, "application/json; charset=utf-8", status=status)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(body.decode("utf-8"))

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path in {"/", "/index.html"}:
            self._send_bytes((STATIC_DIR / "index.html").read_bytes(), "text/html; charset=utf-8")
            return

        if path.startswith("/static/"):
            rel = path[len("/static/"):].lstrip("/")
            target = (STATIC_DIR / rel).resolve()
            if STATIC_DIR.resolve() in target.parents and target.is_file():
                ctype, _ = mimetypes.guess_type(str(target))
                if target.suffix == ".css":
                    ctype = "text/css; charset=utf-8"
                elif target.suffix == ".js":
                    ctype = "application/javascript; charset=utf-8"
                self._send_bytes(target.read_bytes(), ctype or "application/octet-stream")
                return
            self._send_json({"detail": "Static asset not found"}, status=404)
            return

        if path == "/api/v1/health":
            self._send_json(
                {
                    "status": "ok",
                    "mode": "local_preview_stdlib",
                    "default_factor_version": DEFAULT_REGISTRY_VERSION,
                    "available_factor_versions": list_available_versions(),
                }
            )
            return

        if path == "/api/v1/factors":
            qs = parse_qs(parsed.query)
            version = qs.get("version", [DEFAULT_REGISTRY_VERSION])[0]
            category = qs.get("category", [None])[0]
            try:
                reg = get_registry(version)
                self._send_json(
                    {
                        "metadata": reg.to_metadata_dict(),
                        "factors": [f.to_dict() for f in reg.list_all(category=category)],
                    }
                )
            except Exception as exc:
                self._send_json({"detail": str(exc)}, status=404)
            return

        self._send_json({"detail": "Not found"}, status=404)

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        try:
            body = self._read_json()
            if parsed.path == "/api/v1/calculate":
                inp = CalculationInput.from_dict(body)
                res = calculate_footprint(inp)
                self._send_json(res.to_dict())
                return

            if parsed.path == "/api/v1/calculate/what-if":
                inp = CalculationInput.from_dict(body.get("calculation", {}))
                action_ids = body.get("action_ids", [])
                res = apply_what_if(inp, action_ids)
                self._send_json(res.to_dict())
                return

            if parsed.path == "/api/v1/exports/csv":
                inp = CalculationInput.from_dict(body.get("calculation", {}))
                lang = body.get("language", "tr")
                res = calculate_footprint(inp)
                csv_bytes = generate_csv_report(res, language=lang)
                self._send_bytes(
                    csv_bytes,
                    "text/csv; charset=utf-8",
                    extra_headers={
                        "Content-Disposition": 'attachment; filename="karbon-ayak-izi-raporu.csv"'
                    },
                )
                return

            self._send_json({"detail": "Not found"}, status=404)
        except Exception as exc:
            self._send_json({"detail": str(exc)}, status=400)


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    server = ThreadingHTTPServer(("127.0.0.1", port), CarbonPreviewHandler)
    print(f"Carbon Footprint Web System running at http://127.0.0.1:{port}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
