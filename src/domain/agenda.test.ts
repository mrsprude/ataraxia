import { describe, expect, it } from "vitest";
import { contarBlocosDaAgenda, enderecoSoLocal, linksDaAgenda } from "./agenda";
import type { Plano } from "./plano";
import type { Bloco } from "./semana";

describe("agenda", () => {
  it("monta os dois links", () => {
    expect(linksDaAgenda("https://exemplo.com", "abc")).toEqual({
      https: "https://exemplo.com/api/agenda?codigo=abc",
      webcal: "webcal://exemplo.com/api/agenda?codigo=abc",
    });
  });

  it("reconhece o endereço do próprio computador", () => {
    expect(enderecoSoLocal("localhost")).toBe(true);
    expect(enderecoSoLocal("exemplo.com")).toBe(false);
  });

  it("conta só blocos de planos ativos, separando os sem horário", () => {
    const plano = (id: string, situacao: Plano["situacao"]) => ({ id, situacao }) as Plano;
    const bloco = (planoId: string, inicio: string | null) => ({ planoId, inicio }) as Bloco;
    const blocos = [bloco("a", "08:00"), bloco("a", null), bloco("p", "09:00")];
    expect(contarBlocosDaAgenda(blocos, [plano("a", "ativo"), plano("p", "pausado")])).toEqual({ vao: 1, semHorario: 1 });
  });
});
