import { describe, expect, it } from "vitest";
import { novaRevisaoParaBanco, revisaoDoBanco } from "./revisaoRepository";

describe("mapeamento de revisões", () => {
  const linha = {
    id: "r",
    plano_id: "p",
    aula_id: "a",
    assunto: null,
    sessao_id: null,
    degrau: 2,
    data_prevista: "2026-12-23",
    feita_em: null,
    resultado: null,
    aulas: { titulo: "Condicionais" },
  };
  it("traz o título da aula (objeto ou lista)", () => {
    expect(revisaoDoBanco(linha).aulaTitulo).toBe("Condicionais");
    expect(revisaoDoBanco({ ...linha, aulas: [{ titulo: "X" }] }).aulaTitulo).toBe("X");
    expect(revisaoDoBanco({ ...linha, aulas: null, aula_id: null, assunto: "Verbos" }).aulaTitulo).toBeNull();
  });
  it("degrau fora do intervalo cai no 1; nova revisão em snake_case", () => {
    expect(revisaoDoBanco({ ...linha, degrau: 7 }).degrau).toBe(1);
    expect(novaRevisaoParaBanco({ planoId: "p", aulaId: null, assunto: "V", sessaoId: "s", degrau: 1, dataPrevista: "2026-12-17" })).toEqual({
      plano_id: "p",
      aula_id: null,
      assunto: "V",
      sessao_id: "s",
      degrau: 1,
      data_prevista: "2026-12-17",
    });
  });
});
