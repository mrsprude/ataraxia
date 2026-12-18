"""Agenda em .ics (iCalendar, RFC 5545): blocos da semana e revisões pendentes.

.ics = formato de texto que o Google Agenda, o iCloud e outros aplicativos entendem.
Regras puras: só a biblioteca padrão, sem Supabase.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta, timezone

FUSO = "America/Sao_Paulo"
DIAS_ICS = ("MO", "TU", "WE", "TH", "FR", "SA", "SU")  # 0 = segunda … 6 = domingo
LIMITE_LINHA = 75  # bytes por linha, segundo o padrão


@dataclass(frozen=True)
class BlocoAgenda:
    id: str
    plano: str
    dia_semana: int
    inicio: time
    minutos: int
    nota: str | None
    desde: date  # dia em que o bloco foi criado: a repetição começa dali


@dataclass(frozen=True)
class RevisaoAgenda:
    id: str
    plano: str
    titulo: str
    degrau: int
    data: date


@dataclass(frozen=True)
class DadosAgenda:
    blocos: list[BlocoAgenda]
    revisoes: list[RevisaoAgenda]


def escapar(texto: str) -> str:
    """Protege os caracteres que têm significado no formato (\\ ; , e quebra de linha)."""
    texto = texto.replace("\r\n", "\n").replace("\r", "\n")
    return texto.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n")


def dobrar(linha: str) -> str:
    """Quebra linhas com mais de 75 bytes; a continuação começa com um espaço."""
    partes: list[str] = []
    atual, tamanho = "", 0
    for letra in linha:
        bytes_letra = len(letra.encode())
        if tamanho + bytes_letra > LIMITE_LINHA:
            partes.append(atual)
            atual, tamanho = " ", 1
        atual += letra
        tamanho += bytes_letra
    partes.append(atual)
    return "\r\n".join(partes)


def primeira_ocorrencia(desde: date, dia_semana: int) -> date:
    """Primeiro dia da semana pedido, a partir de `desde` (inclusive)."""
    return desde + timedelta(days=(dia_semana - desde.weekday()) % 7)


def _evento_bloco(b: BlocoAgenda, carimbo: str) -> list[str]:
    inicio = datetime.combine(primeira_ocorrencia(b.desde, b.dia_semana), b.inicio)
    fim = inicio + timedelta(minutes=b.minutos)
    linhas = [
        "BEGIN:VEVENT",
        f"UID:bloco-{b.id}@ataraxia",
        f"DTSTAMP:{carimbo}",
        f"DTSTART;TZID={FUSO}:{inicio:%Y%m%dT%H%M%S}",
        f"DTEND;TZID={FUSO}:{fim:%Y%m%dT%H%M%S}",
        f"RRULE:FREQ=WEEKLY;BYDAY={DIAS_ICS[b.dia_semana]}",
        f"SUMMARY:{escapar('Estudar: ' + b.plano)}",
    ]
    if b.nota:
        linhas.append(f"DESCRIPTION:{escapar(b.nota)}")
    return [*linhas, "END:VEVENT"]


def _evento_revisao(r: RevisaoAgenda, hoje: date, carimbo: str) -> list[str]:
    dia = max(r.data, hoje)  # atrasada aparece em hoje
    return [
        "BEGIN:VEVENT",
        f"UID:revisao-{r.id}@ataraxia",
        f"DTSTAMP:{carimbo}",
        f"DTSTART;VALUE=DATE:{dia:%Y%m%d}",
        f"DTEND;VALUE=DATE:{dia + timedelta(days=1):%Y%m%d}",
        f"SUMMARY:{escapar('Revisar: ' + r.titulo)}",
        f"DESCRIPTION:{escapar(f'{r.plano} · {r.degrau}ª revisão')}",
        "TRANSP:TRANSPARENT",  # não marca o dia como ocupado
        "END:VEVENT",
    ]


def montar_ics(dados: DadosAgenda, hoje: date, agora: datetime) -> str:
    carimbo = f"{agora.astimezone(timezone.utc):%Y%m%dT%H%M%SZ}"
    linhas = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Ataraxia//Agenda de estudos//PT-BR",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "X-WR-CALNAME:Ataraxia",
        f"X-WR-TIMEZONE:{FUSO}",
        # Sugestão de atualização; cada aplicativo decide se respeita.
        "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
        "X-PUBLISHED-TTL:PT1H",
        # Brasília sem horário de verão desde 2019: UTC-3 o ano todo.
        "BEGIN:VTIMEZONE",
        f"TZID:{FUSO}",
        "BEGIN:STANDARD",
        "DTSTART:19700101T000000",
        "TZOFFSETFROM:-0300",
        "TZOFFSETTO:-0300",
        "TZNAME:-03",
        "END:STANDARD",
        "END:VTIMEZONE",
    ]
    for b in dados.blocos:
        linhas += _evento_bloco(b, carimbo)
    for r in dados.revisoes:
        linhas += _evento_revisao(r, hoje, carimbo)
    linhas.append("END:VCALENDAR")
    return "\r\n".join(dobrar(linha) for linha in linhas) + "\r\n"
