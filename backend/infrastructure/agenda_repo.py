"""Busca os dados da agenda pela função agenda_por_codigo do banco (migration 006).

O Google e o iCloud não fazem login, então aqui não há token de pessoa: a chamada
usa só a chave pública, e o banco devolve apenas os dados do dono do código.
Nunca usar chave de administrador.
"""
from __future__ import annotations

import json
import urllib.request
from datetime import date, time
from typing import Any

from backend.domain.agenda import BlocoAgenda, DadosAgenda, RevisaoAgenda


def agenda_do_banco(corpo: dict[str, Any] | None) -> DadosAgenda | None:
    if corpo is None:
        return None
    return DadosAgenda(
        blocos=[
            BlocoAgenda(
                id=b["id"],
                plano=b["plano"],
                dia_semana=int(b["dia_semana"]),
                inicio=time.fromisoformat(b["inicio"]),
                minutos=int(b["minutos"]),
                nota=b["nota"],
                desde=date.fromisoformat(b["desde"]),
            )
            for b in corpo["blocos"]
        ],
        revisoes=[
            RevisaoAgenda(id=r["id"], plano=r["plano"], titulo=r["titulo"], degrau=int(r["degrau"]), data=date.fromisoformat(r["data"]))
            for r in corpo["revisoes"]
        ],
    )


class SupabaseAgendaRepository:
    def __init__(self, url: str, chave_publica: str) -> None:
        self._base = url.rstrip("/")
        self._chave = chave_publica

    def por_codigo(self, codigo: str) -> DadosAgenda | None:
        # O código vai no corpo (POST), não no endereço, para não aparecer nos logs do banco.
        req = urllib.request.Request(
            f"{self._base}/rest/v1/rpc/agenda_por_codigo",
            data=json.dumps({"p_codigo": codigo}).encode(),
            headers={"apikey": self._chave, "Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            return agenda_do_banco(json.loads(resp.read()))
