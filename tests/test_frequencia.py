import unittest
from datetime import date, datetime, timezone

from backend.domain.frequencia import (
    calcular_frequencia,
    hoje_em_brasilia,
    melhor_sequencia,
    resumo_do_mes,
    sequencia_atual,
    ultimas_semanas,
)

# Semana de 14/12/2026 (segunda) a 20/12/2026 (domingo).
SEG, TER, QUA, QUI, SEX, SAB, DOM = (date(2026, 12, d) for d in range(14, 21))
DIAS_UTEIS = {0, 1, 2, 3, 4}  # segunda a sexta planejados; sábado e domingo são folga


class TestSequencia(unittest.TestCase):
    def test_sem_estudo_nenhum(self) -> None:
        self.assertEqual(sequencia_atual({}, DIAS_UTEIS, QUA), 0)
        self.assertEqual(melhor_sequencia({}, DIAS_UTEIS, QUA), 0)

    def test_hoje_ainda_nao_quebra(self) -> None:
        estudos = {SEG: 30, TER: 45}
        self.assertEqual(sequencia_atual(estudos, DIAS_UTEIS, QUA), 2)

    def test_folga_nao_quebra(self) -> None:
        # Estudou sexta passada (11/12), folgou no fim de semana, estudou segunda e terça.
        estudos = {date(2026, 12, 11): 30, SEG: 30, TER: 30}
        self.assertEqual(sequencia_atual(estudos, DIAS_UTEIS, TER), 3)

    def test_estudar_na_folga_soma(self) -> None:
        estudos = {SEX: 30, SAB: 20, DOM: 10}
        self.assertEqual(sequencia_atual(estudos, DIAS_UTEIS, DOM), 3)

    def test_dia_planejado_sem_estudo_quebra(self) -> None:
        estudos = {SEG: 30, QUA: 30}  # faltou na terça
        self.assertEqual(sequencia_atual(estudos, DIAS_UTEIS, QUA), 1)

    def test_ontem_planejado_sem_estudo_zera(self) -> None:
        estudos = {SEG: 30}
        self.assertEqual(sequencia_atual(estudos, DIAS_UTEIS, QUA), 0)

    def test_semana_modelo_vazia_todo_dia_conta(self) -> None:
        estudos = {SEX: 30, DOM: 30}  # faltou no sábado
        self.assertEqual(sequencia_atual(estudos, set(), DOM), 1)

    def test_melhor_sequencia_guarda_o_recorde(self) -> None:
        estudos = {date(2026, 12, 7): 30, date(2026, 12, 8): 30, date(2026, 12, 9): 30, date(2026, 12, 10): 30, SEG: 30}
        # 7 a 10 (seg a qui) = 4; sexta 11 faltou; segunda 14 recomeça.
        self.assertEqual(melhor_sequencia(estudos, DIAS_UTEIS, TER), 4)
        self.assertEqual(sequencia_atual(estudos, DIAS_UTEIS, TER), 1)

    def test_estudo_com_zero_minutos_nao_conta(self) -> None:
        self.assertEqual(sequencia_atual({SEG: 0}, DIAS_UTEIS, SEG), 0)


class TestMesESemanas(unittest.TestCase):
    def test_resumo_do_mes(self) -> None:
        mes = resumo_do_mes({SEG: 30, TER: 60, date(2026, 11, 30): 99}, 2026, 12)
        self.assertEqual(len(mes.dias), 31)
        self.assertEqual((mes.dias_estudados, mes.minutos, mes.media_por_dia_estudado), (2, 90, 45))

    def test_fevereiro_e_dezembro(self) -> None:
        self.assertEqual(len(resumo_do_mes({}, 2028, 2).dias), 29)
        self.assertEqual(resumo_do_mes({}, 2026, 12).dias[-1].data, date(2026, 12, 31))

    def test_ultimas_semanas(self) -> None:
        planejado = [60, 60, 60, 60, 60, 0, 0]
        semanas = ultimas_semanas({SEG: 30, DOM: 20, date(2026, 12, 13): 15}, planejado, QUA, quantidade=2)
        self.assertEqual([s.inicio for s in semanas], [date(2026, 12, 7), SEG])
        self.assertEqual([s.estudado for s in semanas], [15, 50])
        self.assertEqual(semanas[0].planejado, 300)


class TestCalcular(unittest.TestCase):
    def test_junta_tudo(self) -> None:
        f = calcular_frequencia({SEG: 30, TER: 30}, [30, 30, 30, 30, 30, 0, 0], TER, 2026, 12)
        self.assertEqual((f.regra, f.sequencia_atual, f.melhor_sequencia, f.estudou_hoje), ("folga_nao_quebra", 2, 2, True))
        self.assertEqual(len(f.semanas), 8)

    def test_semana_vazia_usa_todo_dia(self) -> None:
        self.assertEqual(calcular_frequencia({}, [0] * 7, TER, 2026, 12).regra, "todo_dia")

    def test_planejado_precisa_de_7_dias(self) -> None:
        with self.assertRaises(ValueError):
            calcular_frequencia({}, [0] * 6, TER, 2026, 12)

    def test_hoje_em_brasilia(self) -> None:
        self.assertEqual(hoje_em_brasilia(datetime(2026, 12, 17, 2, 30, tzinfo=timezone.utc)), date(2026, 12, 16))
        self.assertEqual(hoje_em_brasilia(datetime(2026, 12, 17, 3, 30, tzinfo=timezone.utc)), date(2026, 12, 17))


if __name__ == "__main__":
    unittest.main()
