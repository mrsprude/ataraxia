import { describe, expect, it } from "vitest";
import { precisaDoGuia, saudacao, type Perfil } from "./perfil";

const base: Perfil = { usuarioId: "u1", nome: null, guiaConcluidoEm: null };

describe("perfil", () => {
  it("precisa do guia quando não tem perfil ou não concluiu", () => {
    expect(precisaDoGuia(null)).toBe(true);
    expect(precisaDoGuia(base)).toBe(true);
    expect(precisaDoGuia({ ...base, guiaConcluidoEm: "2026-12-16T10:00:00Z" })).toBe(false);
  });

  it("saudação usa o nome quando existe", () => {
    expect(saudacao({ ...base, nome: "Mel" })).toBe("Olá, Mel");
    expect(saudacao({ ...base, nome: "   " })).toBe("Olá");
    expect(saudacao(null)).toBe("Olá");
  });
});
