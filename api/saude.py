"""GET /api/saude — responde {"app": "Ataraxia", "status": "ok"}.

Handler fino da Vercel: só cuida do HTTP. Usa apenas a biblioteca padrão do Python.
"""
from __future__ import annotations

import json
import os
import sys
from dataclasses import asdict
from http.server import BaseHTTPRequestHandler

# Permite importar a pasta backend/ (na raiz do projeto) a partir de api/.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.domain.saude import verificar_saude  # noqa: E402


class handler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        data = json.dumps(asdict(verificar_saude())).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)
