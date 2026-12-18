import os
import sys
import unittest
from datetime import date, datetime, time, timezone

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "api"))

from agenda import responder  # noqa: E402
from backend.domain.agenda import BlocoAgenda, DadosAgenda, RevisaoAgenda, dobrar, escapar, montar_ics, primeira_ocorrencia  # noqa: E402
from backend.infrastructure.agenda_repo import agenda_do_banco  # noqa: E402

HOJE = date(2026, 12, 18)  # sexta-feira
AGORA = datetime(2026, 12, 18, 15, 0, tzinfo=timezone.utc)
CODIGO = "a1" * 32
BLOCO = BlocoAgenda("b1", "Inglês", 0, time(19, 30), 90, "Ouvir, ler; escrever", date(2026, 12, 16))


class RepoFalso:
    def __init__(self, dados: DadosAgenda | None = None, erro: bool = False) -> None:
        self.dados = dados
        self.erro = erro
        self.consultas: list[str] = []

    def por_codigo(self, codigo: str) -> DadosAgenda | None:
        self.consultas.append(codigo)
        if self.erro:
            raise OSError("sem rede")
        return self.dados


class TestFormato(unittest.TestCase):
    def test_escapar(self) -> None:
        self.assertEqual(escapar("a,b;c\\d\r\ne"), "a\\,b\\;c\\\\d\\ne")

    def test_dobrar_respeita_75_bytes_sem_cortar_acento(self) -> None:
        linha = "SUMMARY:" + "ação" * 60
        dobrada = dobrar(linha)
        self.assertTrue(all(len(p.encode()) <= 75 for p in dobrada.split("\r\n")))
        self.assertEqual(dobrada.replace("\r\n ", ""), linha)
        self.assertEqual(dobrar("x" * 75), "x" * 75)

    def test_primeira_ocorrencia(self) -> None:
        self.assertEqual(primeira_ocorrencia(date(2026, 12, 16), 0), date(2026, 12, 21))
        self.assertEqual(primeira_ocorrencia(date(2026, 12, 16), 2), date(2026, 12, 16))


class TestMontarIcs(unittest.TestCase):
    def test_bloco_repete_toda_semana(self) -> None:
        linhas = montar_ics(DadosAgenda([BLOCO], []), HOJE, AGORA).split("\r\n")
        for esperada in (
            "DTSTART;TZID=America/Sao_Paulo:20261221T193000",
            "DTEND;TZID=America/Sao_Paulo:20261221T210000",
            "RRULE:FREQ=WEEKLY;BYDAY=MO",
            "SUMMARY:Estudar: Inglês",
            "DESCRIPTION:Ouvir\\, ler\\; escrever",
            "DTSTAMP:20261218T150000Z",
        ):
            self.assertIn(esperada, linhas)

    def test_bloco_que_passa_da_meia_noite(self) -> None:
        tarde = BlocoAgenda("b2", "Inglês", 4, time(23, 30), 60, None, HOJE)
        self.assertIn("DTEND;TZID=America/Sao_Paulo:20261219T003000", montar_ics(DadosAgenda([tarde], []), HOJE, AGORA))

    def test_revisao_dia_inteiro_e_atrasada_em_hoje(self) -> None:
        futura = RevisaoAgenda("r1", "Inglês", "Verbos", 2, date(2026, 12, 31))
        atrasada = RevisaoAgenda("r2", "Inglês", "Artigos", 1, date(2026, 12, 10))
        ics = montar_ics(DadosAgenda([], [futura, atrasada]), HOJE, AGORA)
        self.assertIn("DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101", ics)
        self.assertIn("DTSTART;VALUE=DATE:20261218\r\nDTEND;VALUE=DATE:20261219", ics)
        self.assertIn("DESCRIPTION:Inglês · 2ª revisão", ics)

    def test_agenda_vazia_e_valida(self) -> None:
        ics = montar_ics(DadosAgenda([], []), HOJE, AGORA)
        self.assertTrue(ics.startswith("BEGIN:VCALENDAR\r\n") and ics.endswith("END:VCALENDAR\r\n"))


class TestApiAgenda(unittest.TestCase):
    def test_codigo_certo(self) -> None:
        status, corpo = responder(RepoFalso(DadosAgenda([BLOCO], [])), f"/api/agenda?codigo={CODIGO}", AGORA)
        self.assertEqual(status, 200)
        self.assertIn("UID:bloco-b1@ataraxia", corpo)

    def test_codigo_desconhecido(self) -> None:
        self.assertEqual(responder(RepoFalso(), f"/api/agenda?codigo={CODIGO}", AGORA)[0], 404)

    def test_codigo_malformado_nem_consulta_o_banco(self) -> None:
        repo = RepoFalso()
        for caminho in ("/api/agenda", "/api/agenda?codigo=abc", f"/api/agenda?codigo={CODIGO}%0A"):
            self.assertEqual(responder(repo, caminho, AGORA)[0], 404)
        self.assertEqual(repo.consultas, [])

    def test_falha_do_banco_nao_apaga_a_agenda(self) -> None:
        self.assertEqual(responder(RepoFalso(erro=True), f"/api/agenda?codigo={CODIGO}", AGORA)[0], 502)

    def test_dados_do_banco(self) -> None:
        self.assertIsNone(agenda_do_banco(None))
        dados = agenda_do_banco(
            {
                "blocos": [{"id": "b1", "plano": "Inglês", "dia_semana": 0, "inicio": "19:30", "minutos": 90, "nota": "Ouvir, ler; escrever", "desde": "2026-12-16"}],
                "revisoes": [{"id": "r1", "plano": "Inglês", "titulo": "Verbos", "degrau": 1, "data": "2026-12-20"}],
            }
        )
        self.assertEqual(dados, DadosAgenda([BLOCO], [RevisaoAgenda("r1", "Inglês", "Verbos", 1, date(2026, 12, 20))]))


if __name__ == "__main__":
    unittest.main()
