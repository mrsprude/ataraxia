"""Caso de uso: gerar o arquivo .ics de quem tem o código secreto informado."""
from __future__ import annotations

import re
from datetime import datetime

from backend.domain.agenda import montar_ics
from backend.domain.frequencia import hoje_em_brasilia
from backend.domain.repositorios import AgendaRepository


def gerar_agenda(repo: AgendaRepository, codigo: str, agora: datetime) -> str | None:
    """Devolve o texto .ics, ou None se o código não existe (ou foi desativado)."""
    if not re.fullmatch(r"[0-9a-f]{64}", codigo):
        return None  # nem consulta o banco
    dados = repo.por_codigo(codigo)
    return None if dados is None else montar_ics(dados, hoje_em_brasilia(agora), agora)
