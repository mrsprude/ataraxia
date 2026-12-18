"""Interfaces de repositório: O QUE o domínio precisa buscar, sem dizer COMO.

Repositório = objeto que busca dados, escondendo de onde eles vêm.
A implementação com Supabase fica em backend/infrastructure/; nos testes
usamos uma versão falsa, em memória.
"""
from __future__ import annotations

from datetime import date
from typing import Protocol

from backend.domain.agenda import DadosAgenda


class FrequenciaRepository(Protocol):
    def minutos_por_dia(self) -> dict[date, int]:
        """Minutos estudados em cada dia (todas as sessões da pessoa logada)."""
        ...

    def planejado_por_dia_semana(self) -> list[int]:
        """Minutos planejados na semana-modelo: 7 valores, de segunda (0) a domingo (6)."""
        ...


class AgendaRepository(Protocol):
    def por_codigo(self, codigo: str) -> DadosAgenda | None:
        """Blocos e revisões de quem tem o código secreto; None se o código não existe."""
        ...
