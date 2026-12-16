"""Estado da API: usado só para conferir se a função Python está no ar."""
from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Saude:
    app: str
    status: str


def verificar_saude() -> Saude:
    return Saude(app="Ataraxia", status="ok")
