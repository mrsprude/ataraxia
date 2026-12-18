"""GET /api/agenda?codigo=<código secreto> — agenda de estudos em .ics.

Aberta pelo Google Agenda e pelo iCloud, que não fazem login: quem protege é o
código secreto (ver docs/adr/0010). Handler fino; as regras ficam em backend/.
"""
from __future__ import annotations

import os
import sys
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

# Permite importar a pasta backend/ (na raiz do projeto) a partir de api/.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.application.gerar_agenda import gerar_agenda  # noqa: E402
from backend.domain.repositorios import AgendaRepository  # noqa: E402
from backend.infrastructure.agenda_repo import SupabaseAgendaRepository  # noqa: E402


def env(nome: str) -> str:
    """Aceita SUPABASE_URL/SUPABASE_ANON_KEY ou as versões NEXT_PUBLIC_ delas."""
    return os.environ.get(nome) or os.environ.get("NEXT_PUBLIC_" + nome) or ""


def responder(repo: AgendaRepository, caminho: str, agora: datetime) -> tuple[int, str]:
    """Status HTTP e corpo da resposta."""
    codigo = parse_qs(urlparse(caminho).query).get("codigo", [""])[0]
    try:
        ics = gerar_agenda(repo, codigo, agora)
    except Exception:
        # Erro temporário: 502 faz o aplicativo de agenda tentar de novo e manter o que já tem.
        return 502, "Agenda indisponível no momento."
    return (404, "Agenda não encontrada.") if ics is None else (200, ics)


class handler(BaseHTTPRequestHandler):
    def _responder(self, com_corpo: bool) -> None:
        if env("SUPABASE_URL") and env("SUPABASE_ANON_KEY"):
            repo = SupabaseAgendaRepository(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"))
            status, texto = responder(repo, self.path, datetime.now(timezone.utc))
        else:
            status, texto = 500, "Variáveis do Supabase ausentes."
        dados = texto.encode()
        self.send_response(status)
        tipo = "text/calendar" if status == 200 else "text/plain"
        self.send_header("Content-Type", f"{tipo}; charset=utf-8")
        if status == 200:
            self.send_header("Content-Disposition", 'inline; filename="ataraxia.ics"')
        self.send_header("Content-Length", str(len(dados)))
        self.send_header("Cache-Control", "no-store")  # link desativado para na hora
        self.end_headers()
        if com_corpo:
            self.wfile.write(dados)

    def do_GET(self) -> None:
        self._responder(com_corpo=True)

    def do_HEAD(self) -> None:
        self._responder(com_corpo=False)

    def log_message(self, format: str, *args: object) -> None:
        """Não registra a requisição: o endereço contém o código secreto."""
