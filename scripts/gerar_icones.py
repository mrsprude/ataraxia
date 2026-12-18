"""Gera os ícones do app (PNG) em public/, só com a biblioteca padrão.

Desenho: quadrado em degradê violeta (o mesmo do logo do menu) com as letras "at"
em branco, feitas de formas geométricas (sem fonte). Rodar na raiz do projeto:
    python3 scripts/gerar_icones.py
"""
from __future__ import annotations

import math
import struct
import zlib
from pathlib import Path

VIOLETA = (81, 70, 194)  # --accent do globals.css (#5146c2)
VIOLETA_CLARO = (107, 91, 211)  # fim do degradê do .marca-logo (70% accent + 30% #a78bfa)
BRANCO = (255, 255, 255)
AMOSTRAS = 3  # suavização das bordas: 3x3 amostras por pixel


def _na_letra_a(x: float, y: float) -> bool:
    """Anel com uma haste reta à direita."""
    anel = 0.085 <= math.hypot(x - 0.37, y - 0.56) <= 0.15
    haste = 0.46 <= x <= 0.525 and 0.41 <= y <= 0.71
    return anel or haste


def _na_letra_t(x: float, y: float) -> bool:
    """Haste vertical, travessão e pé curvo para a direita."""
    haste = 0.60 <= x <= 0.665 and 0.31 <= y <= 0.62
    travessao = 0.555 <= x <= 0.755 and 0.41 <= y <= 0.47
    pe = 0.025 <= math.hypot(x - 0.69, y - 0.62) <= 0.09 and x <= 0.69 and y >= 0.62
    ponta = 0.69 <= x <= 0.75 and 0.645 <= y <= 0.71
    return haste or travessao or pe or ponta


def _cor(x: float, y: float, cantos: bool) -> tuple[int, int, int, int]:
    """Cor do ponto (coordenadas de 0 a 1). cantos=True arredonda o quadrado."""
    if cantos:
        raio = 0.26
        cx = min(max(x, raio), 1 - raio)
        cy = min(max(y, raio), 1 - raio)
        if math.hypot(x - cx, y - cy) > raio:
            return (0, 0, 0, 0)
    # As letras ficam na área segura (círculo central de 80%) para o Android poder recortar.
    if _na_letra_a(x, y) or _na_letra_t(x, y):
        return (*BRANCO, 255)
    t = (x + y) / 2
    r, g, b = (round(a + (c - a) * t) for a, c in zip(VIOLETA, VIOLETA_CLARO))
    return (r, g, b, 255)


def _bloco(tipo: bytes, dados: bytes) -> bytes:
    return struct.pack(">I", len(dados)) + tipo + dados + struct.pack(">I", zlib.crc32(tipo + dados) & 0xFFFFFFFF)


def _png(tamanho: int, cantos: bool) -> bytes:
    linhas = bytearray()
    passos = [(s + 0.5) / AMOSTRAS for s in range(AMOSTRAS)]
    for py in range(tamanho):
        linhas.append(0)  # filtro "nenhum" da linha
        for px in range(tamanho):
            cores = [_cor((px + sx) / tamanho, (py + sy) / tamanho, cantos) for sy in passos for sx in passos]
            alfa = sum(c[3] for c in cores)
            if alfa == 0:
                linhas += bytes(4)
                continue
            linhas += bytes(round(sum(c[i] * c[3] for c in cores) / alfa) for i in range(3))
            linhas.append(round(alfa / len(cores)))
    cabecalho = struct.pack(">IIBBBBB", tamanho, tamanho, 8, 6, 0, 0, 0)  # RGBA, 8 bits
    return b"\x89PNG\r\n\x1a\n" + _bloco(b"IHDR", cabecalho) + _bloco(b"IDAT", zlib.compress(bytes(linhas), 9)) + _bloco(b"IEND", b"")


def main() -> None:
    pasta = Path(__file__).resolve().parent.parent / "public"
    pasta.mkdir(exist_ok=True)
    arquivos = {
        "favicon.png": (48, True),
        "icon-192.png": (192, True),
        "icon-512.png": (512, True),
        "icon-maskable-512.png": (512, False),  # o Android recorta no formato que quiser
        "apple-touch-icon.png": (180, False),  # o iPhone arredonda sozinho
    }
    for nome, (tamanho, cantos) in arquivos.items():
        (pasta / nome).write_bytes(_png(tamanho, cantos))
        print(f"public/{nome} ({tamanho}x{tamanho})")


if __name__ == "__main__":
    main()
