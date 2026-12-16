"""Caso de uso: calcular a frequência de estudos e os números do mês pedido.

Recebe o repositório por parâmetro (inversão de dependência): em produção vem
o do Supabase; nos testes, um falso em memória.
"""
from __future__ import annotations

from datetime import date

from backend.domain.frequencia import Frequencia, calcular_frequencia
from backend.domain.repositorios import FrequenciaRepository


def gerar_frequencia(repo: FrequenciaRepository, hoje: date, ano: int, mes: int) -> Frequencia:
    if not 1 <= mes <= 12 or not 2000 <= ano <= 2100:
        raise ValueError("Mês inválido.")
    return calcular_frequencia(repo.minutos_por_dia(), repo.planejado_por_dia_semana(), hoje, ano, mes)
