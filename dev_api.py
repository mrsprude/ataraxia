"""Servidor local das funções Python, só para desenvolvimento.

Uso (em um segundo terminal, na pasta do projeto):  python3 dev_api.py
Serve os arquivos de api/ em http://127.0.0.1:8000/api/<nome>.
O Next.js (npm run dev) encaminha /api/* para ele. Na Vercel este arquivo não é usado.
"""
from __future__ import annotations

import importlib
import os
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, "api"))


def carregar_env(caminho: str) -> None:
    if not os.path.exists(caminho):
        return
    with open(caminho, encoding="utf-8") as f:
        for linha in f:
            linha = linha.strip()
            if not linha or linha.startswith("#") or "=" not in linha:
                continue
            chave, valor = linha.split("=", 1)
            os.environ.setdefault(chave.strip(), valor.strip().strip('"').strip("'"))


for nome in (".env.local", ".env"):
    carregar_env(os.path.join(ROOT, nome))


class Roteador(BaseHTTPRequestHandler):
    """Repassa /api/<nome> para o handler de api/<nome>.py."""

    def _repassar(self) -> None:
        nome = self.path.split("?")[0].removeprefix("/api/").strip("/")
        if not nome.isidentifier() or not os.path.exists(os.path.join(ROOT, "api", nome + ".py")):
            self.send_error(404)
            return
        modulo = importlib.import_module(nome)
        if not hasattr(modulo.handler, "do_" + self.command):
            self.send_error(405)
            return
        # A requisição já foi lida por este objeto: ele "vira" o handler da função
        # (mesma base BaseHTTPRequestHandler), assim os métodos auxiliares dela funcionam.
        self.__class__ = modulo.handler
        getattr(self, "do_" + self.command)()

    def do_GET(self) -> None:
        self._repassar()

    def do_POST(self) -> None:
        self._repassar()


print("API Python em http://127.0.0.1:8000  (Ctrl+C para parar)")
HTTPServer(("127.0.0.1", 8000), Roteador).serve_forever()
