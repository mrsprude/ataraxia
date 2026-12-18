import { describe, expect, it } from "vitest";
import { novoFoco, TEMPOS_PADRAO } from "@/domain/foco";
import { FocoLocal, PREFERENCIAS_PADRAO } from "./focoLocal";

function armazemFalso() {
  const dados = new Map<string, string>();
  return {
    getItem: (c: string) => dados.get(c) ?? null,
    setItem: (c: string, v: string) => void dados.set(c, v),
    removeItem: (c: string) => void dados.delete(c),
  };
}
const foco = novoFoco({ planoId: "p", modo: "pomodoro", tempos: TEMPOS_PADRAO }, 1000);

describe("foco guardado no navegador", () => {
  it("guarda, lê e apaga, separado por pessoa", () => {
    const a = armazemFalso();
    const eu = new FocoLocal("eu", a);
    eu.gravarFoco(foco);
    expect(eu.lerFoco()).toEqual(foco);
    expect(new FocoLocal("outra", a).lerFoco()).toBeNull();
    eu.gravarFoco(null);
    expect(eu.lerFoco()).toBeNull();
  });

  it("dado corrompido conta como vazio", () => {
    const a = armazemFalso();
    const eu = new FocoLocal("eu", a);
    a.setItem(eu.chaveFoco, "{quebrado");
    expect(eu.lerFoco()).toBeNull();
    a.setItem(eu.chaveFoco, JSON.stringify({ ...foco, modo: "outro" }));
    expect(eu.lerFoco()).toBeNull();
    expect(eu.lerPreferencias()).toEqual(PREFERENCIAS_PADRAO);
  });

  it("navegador que bloqueia o armazenamento não quebra a tela", () => {
    const bloqueado = () => {
      throw new Error("bloqueado");
    };
    const eu = new FocoLocal("eu", { getItem: bloqueado, setItem: bloqueado, removeItem: bloqueado });
    expect(eu.lerFoco()).toBeNull();
    expect(eu.gravarFoco(foco)).toBe(false);
  });
});
