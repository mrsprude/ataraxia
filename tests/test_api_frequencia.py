import os
import sys
import unittest
from datetime import date

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "api"))

from backend.application.gerar_frequencia import gerar_frequencia  # noqa: E402
from frequencia import mes_da_query, montar_resposta  # noqa: E402

HOJE = date(2026, 12, 16)


class RepoFalso:
    def __init__(self, minutos: dict[date, int], planejado: list[int]) -> None:
        self._minutos = minutos
        self._planejado = planejado

    def minutos_por_dia(self) -> dict[date, int]:
        return self._minutos

    def planejado_por_dia_semana(self) -> list[int]:
        return self._planejado


class TestApiFrequencia(unittest.TestCase):
    def test_mes_padrao_e_informado(self) -> None:
        self.assertEqual(mes_da_query({}, HOJE), (2026, 12))
        self.assertEqual(mes_da_query({"mes": ["2026-11"]}, HOJE), (2026, 11))
        with self.assertRaises(ValueError):
            mes_da_query({"mes": ["nov"]}, HOJE)

    def test_mes_fora_do_intervalo(self) -> None:
        with self.assertRaises(ValueError):
            gerar_frequencia(RepoFalso({}, [0] * 7), HOJE, 2026, 13)

    def test_resposta_em_json(self) -> None:
        repo = RepoFalso({date(2026, 12, 15): 30, HOJE: 45}, [30, 30, 30, 30, 30, 0, 0])
        r = montar_resposta(repo, {"mes": ["2026-12"]}, HOJE)
        self.assertEqual(r["sequencia_atual"], 2)
        self.assertEqual(r["regra"], "folga_nao_quebra")
        self.assertEqual(r["mes"]["dias"][15], {"data": "2026-12-16", "minutos": 45})
        self.assertEqual(r["mes"]["minutos"], 75)
        self.assertEqual(len(r["semanas"]), 8)
        self.assertEqual(r["semanas"][-1], {"inicio": "2026-12-14", "estudado": 75, "planejado": 150})


if __name__ == "__main__":
    unittest.main()
