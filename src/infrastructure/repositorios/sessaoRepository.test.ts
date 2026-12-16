import { describe, expect, it } from "vitest";
import { sessaoDoBanco, sessaoParaBanco } from "./sessaoRepository";

describe("mapeamento de sessões", () => {
  it("ida e volta mantém os dados", () => {
    const linha = { id: "s", plano_id: "p", aula_id: null, data: "2026-12-16", minutos: 45, nota: "lista 3" };
    const sessao = sessaoDoBanco(linha);
    expect(sessao).toEqual({ id: "s", planoId: "p", aulaId: null, data: "2026-12-16", minutos: 45, nota: "lista 3" });
    const { id: _id, ...dados } = sessao;
    expect(sessaoParaBanco(dados)).toEqual({ plano_id: "p", aula_id: null, data: "2026-12-16", minutos: 45, nota: "lista 3" });
  });
});
