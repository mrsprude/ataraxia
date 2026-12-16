"""Repositório que lê os dados do Supabase pela API REST (PostgREST).

Usa o token da pessoa logada: a RLS do banco continua valendo, então cada
pessoa só recebe as próprias linhas. Nunca usar chave de administrador.
"""
from __future__ import annotations

import json
import urllib.request
from datetime import date
from typing import Any

PAGINA = 1000


class SupabaseFrequenciaRepository:
    def __init__(self, url: str, chave_publica: str, token_usuario: str) -> None:
        self._base = url.rstrip("/")
        self._chave = chave_publica
        self._token = token_usuario

    def _buscar_tudo(self, caminho: str) -> list[dict[str, Any]]:
        """GET paginado em /rest/v1/<caminho>. Erros HTTP sobem como urllib.error.HTTPError."""
        linhas: list[dict[str, Any]] = []
        inicio = 0
        while True:
            req = urllib.request.Request(
                f"{self._base}/rest/v1/{caminho}",
                headers={
                    "apikey": self._chave,
                    "Authorization": f"Bearer {self._token}",
                    "Range-Unit": "items",
                    "Range": f"{inicio}-{inicio + PAGINA - 1}",
                },
            )
            with urllib.request.urlopen(req, timeout=15) as resp:
                pedaco: list[dict[str, Any]] = json.loads(resp.read())
            linhas.extend(pedaco)
            if len(pedaco) < PAGINA:
                return linhas
            inicio += PAGINA

    def minutos_por_dia(self) -> dict[date, int]:
        totais: dict[date, int] = {}
        for linha in self._buscar_tudo("sessoes_estudo?select=data,minutos&order=data"):
            dia = date.fromisoformat(linha["data"])
            totais[dia] = totais.get(dia, 0) + int(linha["minutos"])
        return totais

    def planejado_por_dia_semana(self) -> list[int]:
        totais = [0] * 7
        for linha in self._buscar_tudo("blocos_estudo?select=dia_semana,minutos"):
            totais[int(linha["dia_semana"])] += int(linha["minutos"])
        return totais
