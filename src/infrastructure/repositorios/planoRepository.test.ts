import { describe, expect, it } from "vitest";
import { aulaDoBanco, dadosParaBanco, planoDoBanco } from "./planoRepository";

describe("mapeamento de planos", () => {
  it("linha do banco vira plano; cor fora da paleta cai na 1", () => {
    const linha = { id: "p", nome: "Inglês", tipo: "idioma" as const, cor: 4, link: null, descricao: null, situacao: "ativo" as const, criado_em: "2026-12-16" };
    expect(planoDoBanco(linha)).toEqual({ id: "p", nome: "Inglês", tipo: "idioma", cor: 4, link: null, descricao: null, situacao: "ativo", criadoEm: "2026-12-16" });
    expect(planoDoBanco({ ...linha, cor: 9 }).cor).toBe(1);
  });
  it("aula e dados de plano", () => {
    expect(aulaDoBanco({ id: "a", plano_id: "p", titulo: "T", modulo: null, ordem: 2, concluida_em: null })).toEqual({
      id: "a",
      planoId: "p",
      titulo: "T",
      modulo: null,
      ordem: 2,
      concluidaEm: null,
    });
    expect(dadosParaBanco({ nome: "N", tipo: "outro", cor: 2, link: null, descricao: "d" })).toEqual({ nome: "N", tipo: "outro", cor: 2, link: null, descricao: "d" });
  });
});
