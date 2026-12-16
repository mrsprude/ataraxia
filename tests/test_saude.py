import unittest

from backend.domain.saude import verificar_saude


class TestSaude(unittest.TestCase):
    def test_responde_ok(self) -> None:
        s = verificar_saude()
        self.assertEqual(s.app, "Ataraxia")
        self.assertEqual(s.status, "ok")


if __name__ == "__main__":
    unittest.main()
