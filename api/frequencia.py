"""GET /api/frequencia?mes=AAAA-MM — sequência de estudos, recorde, mês e últimas semanas.

Header: Authorization: Bearer <access_token do Supabase>

Handler fino da Vercel: lê a requisição, chama o caso de uso e devolve JSON.
O cálculo fica em backend/domain/frequencia.py; o acesso ao banco em
backend/infrastructure/supabase_repo.py. A função repassa o token da pessoa ao
Supabase, então a RLS continua valendo. Só biblioteca padrão.
"""
from __future__ import annotations

import json
import os
import re
import sys
import urllib.error
from datetime import date
from http.server import BaseHTTPRequestHandler
from typing import Any
from urllib.parse import parse_qs, urlparse

# Permite importar a pasta backend/ (na raiz do projeto) a partir de api/.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.application.gerar_frequencia import gerar_frequencia  # noqa: E402
from backend.domain.frequencia import Frequencia, hoje_em_brasilia  # noqa: E402
from backend.domain.repositorios import FrequenciaRepository  # noqa: E402
from backend.infrastructure.supabase_repo import SupabaseFrequenciaRepository  # noqa: E402


def env(nome: str) -> str:
    """Aceita SUPABASE_URL/SUPABASE_ANON_KEY ou as versões NEXT_PUBLIC_ delas."""
    return os.environ.get(nome) or os.environ.get("NEXT_PUBLIC_" + nome) or ""


def mes_da_query(query: dict[str, list[str]], hoje: date) -> tuple[int, int]:
    """Lê ?mes=AAAA-MM (padrão: mês de hoje)."""
    texto = query.get("mes", [""])[0]
    if not texto:
        return hoje.year, hoje.month
    if not re.fullmatch(r"\d{4}-\d{2}", texto):
        raise ValueError("Mês inválido. Use AAAA-MM.")
    return int(texto[:4]), int(texto[5:])


def frequencia_para_json(f: Frequencia) -> dict[str, Any]:
    return {
        "hoje": f.hoje.isoformat(),
        "regra": f.regra,
        "sequencia_atual": f.sequencia_atual,
        "melhor_sequencia": f.melhor_sequencia,
        "estudou_hoje": f.estudou_hoje,
        "mes": {
            "ano": f.mes.ano,
            "mes": f.mes.mes,
            "dias_estudados": f.mes.dias_estudados,
            "minutos": f.mes.minutos,
            "media_por_dia_estudado": f.mes.media_por_dia_estudado,
            "dias": [{"data": d.data.isoformat(), "minutos": d.minutos} for d in f.mes.dias],
        },
        "semanas": [{"inicio": s.inicio.isoformat(), "estudado": s.estudado, "planejado": s.planejado} for s in f.semanas],
    }


def montar_resposta(repo: FrequenciaRepository, query: dict[str, list[str]], hoje: date) -> dict[str, Any]:
    ano, mes = mes_da_query(query, hoje)
    return frequencia_para_json(gerar_frequencia(repo, hoje, ano, mes))


class handler(BaseHTTPRequestHandler):
    def _enviar(self, status: int, corpo: dict[str, Any]) -> None:
        dados = json.dumps(corpo).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(dados)

    def do_GET(self) -> None:
        auth = self.headers.get("Authorization", "")
        if not auth.startswith("Bearer "):
            return self._enviar(401, {"erro": "Não autenticado"})
        if not env("SUPABASE_URL") or not env("SUPABASE_ANON_KEY"):
            return self._enviar(500, {"erro": "Variáveis do Supabase ausentes"})
        try:
            repo = SupabaseFrequenciaRepository(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), auth[7:])
            query = parse_qs(urlparse(self.path).query)
            return self._enviar(200, montar_resposta(repo, query, hoje_em_brasilia()))
        except ValueError as e:
            return self._enviar(400, {"erro": str(e)})
        except urllib.error.HTTPError as e:
            return self._enviar(401 if e.code in (401, 403) else 502, {"erro": "Falha ao consultar o banco"})
        except Exception:
            return self._enviar(500, {"erro": "Erro interno"})
