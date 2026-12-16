"""Frequência de estudos: sequência de dias, recorde, números do mês e das semanas.

Regra "folga não quebra" (escolhida pela usuária):
- dia com estudo (minutos > 0) soma 1 à sequência;
- dia sem estudo e SEM nada planejado na semana-modelo é folga: não soma nem quebra;
- dia sem estudo COM algo planejado quebra a sequência;
- hoje, enquanto não houver estudo, ainda não quebra (o dia não acabou).
Se a semana-modelo estiver vazia, todo dia sem estudo quebra (senão a sequência nunca zeraria).

Regras puras: só a biblioteca padrão, sem Supabase.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone

# Brasília não tem horário de verão desde 2019: UTC-3 fixo (não depende do tzdata do servidor).
FUSO_BRASILIA = timezone(timedelta(hours=-3))

SEMANAS_NO_GRAFICO = 8


def hoje_em_brasilia(agora: datetime | None = None) -> date:
    instante = agora or datetime.now(timezone.utc)
    return instante.astimezone(FUSO_BRASILIA).date()


@dataclass(frozen=True)
class Semana:
    inicio: date  # segunda-feira
    estudado: int  # minutos
    planejado: int  # minutos


@dataclass(frozen=True)
class DiaDoMes:
    data: date
    minutos: int


@dataclass(frozen=True)
class Mes:
    ano: int
    mes: int
    dias: list[DiaDoMes]
    dias_estudados: int
    minutos: int
    media_por_dia_estudado: int


@dataclass(frozen=True)
class Frequencia:
    hoje: date
    regra: str  # "folga_nao_quebra" ou "todo_dia" (semana-modelo vazia)
    sequencia_atual: int
    melhor_sequencia: int
    estudou_hoje: bool
    mes: Mes
    semanas: list[Semana]


def _situacao(dia: date, minutos_por_dia: dict[date, int], dias_planejados: set[int], hoje: date) -> str:
    """'estudo', 'folga' (não conta nem quebra) ou 'falta' (quebra)."""
    if minutos_por_dia.get(dia, 0) > 0:
        return "estudo"
    if dia == hoje:
        return "folga"  # hoje ainda não acabou
    if dias_planejados and dia.weekday() not in dias_planejados:
        return "folga"
    return "falta"


def sequencia_atual(minutos_por_dia: dict[date, int], dias_planejados: set[int], hoje: date) -> int:
    """Dias de estudo seguidos até hoje, pulando folgas."""
    estudados = [d for d, m in minutos_por_dia.items() if m > 0 and d <= hoje]
    if not estudados:
        return 0
    primeiro = min(estudados)
    total = 0
    dia = hoje
    while dia >= primeiro:
        situacao = _situacao(dia, minutos_por_dia, dias_planejados, hoje)
        if situacao == "falta":
            break
        if situacao == "estudo":
            total += 1
        dia -= timedelta(days=1)
    return total


def melhor_sequencia(minutos_por_dia: dict[date, int], dias_planejados: set[int], hoje: date) -> int:
    """Maior sequência de toda a história (inclui a atual)."""
    estudados = [d for d, m in minutos_por_dia.items() if m > 0 and d <= hoje]
    if not estudados:
        return 0
    melhor = atual = 0
    dia = min(estudados)
    while dia <= hoje:
        situacao = _situacao(dia, minutos_por_dia, dias_planejados, hoje)
        if situacao == "estudo":
            atual += 1
            melhor = max(melhor, atual)
        elif situacao == "falta":
            atual = 0
        dia += timedelta(days=1)
    return melhor


def resumo_do_mes(minutos_por_dia: dict[date, int], ano: int, mes: int) -> Mes:
    primeiro = date(ano, mes, 1)
    proximo = date(ano + (mes == 12), mes % 12 + 1, 1)
    dias: list[DiaDoMes] = []
    dia = primeiro
    while dia < proximo:
        dias.append(DiaDoMes(data=dia, minutos=minutos_por_dia.get(dia, 0)))
        dia += timedelta(days=1)
    com_estudo = [d for d in dias if d.minutos > 0]
    total = sum(d.minutos for d in dias)
    return Mes(
        ano=ano,
        mes=mes,
        dias=dias,
        dias_estudados=len(com_estudo),
        minutos=total,
        media_por_dia_estudado=round(total / len(com_estudo)) if com_estudo else 0,
    )


def ultimas_semanas(minutos_por_dia: dict[date, int], planejado_por_dia_semana: list[int], hoje: date, quantidade: int = SEMANAS_NO_GRAFICO) -> list[Semana]:
    """Estudado e planejado de cada semana (segunda a domingo), da mais antiga até a atual."""
    planejado_semana = sum(planejado_por_dia_semana)
    segunda_atual = hoje - timedelta(days=hoje.weekday())
    semanas: list[Semana] = []
    for i in range(quantidade - 1, -1, -1):
        inicio = segunda_atual - timedelta(weeks=i)
        estudado = sum(minutos_por_dia.get(inicio + timedelta(days=d), 0) for d in range(7))
        semanas.append(Semana(inicio=inicio, estudado=estudado, planejado=planejado_semana))
    return semanas


def calcular_frequencia(minutos_por_dia: dict[date, int], planejado_por_dia_semana: list[int], hoje: date, ano: int, mes: int) -> Frequencia:
    if len(planejado_por_dia_semana) != 7:
        raise ValueError("planejado_por_dia_semana precisa ter 7 valores (segunda a domingo)")
    dias_planejados = {i for i, m in enumerate(planejado_por_dia_semana) if m > 0}
    return Frequencia(
        hoje=hoje,
        regra="folga_nao_quebra" if dias_planejados else "todo_dia",
        sequencia_atual=sequencia_atual(minutos_por_dia, dias_planejados, hoje),
        melhor_sequencia=melhor_sequencia(minutos_por_dia, dias_planejados, hoje),
        estudou_hoje=minutos_por_dia.get(hoje, 0) > 0,
        mes=resumo_do_mes(minutos_por_dia, ano, mes),
        semanas=ultimas_semanas(minutos_por_dia, planejado_por_dia_semana, hoje),
    )
