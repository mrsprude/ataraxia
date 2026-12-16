import { describe, expect, it } from "vitest";
import { agruparPorModulo, type Aula, lerTextoColado, progresso, proximaOrdem, sugerirCor } from "./plano";

const aula = (id: string, ordem: number, modulo: string | null, feita = false): Aula => ({
  id,
  planoId: "p1",
  titulo: `Aula ${id}`,
  modulo,
  ordem,
  concluidaEm: feita ? "2026-12-16T10:00:00Z" : null,
});

describe("progresso", () => {
  it("conta aulas feitas e arredonda a porcentagem", () => {
    expect(progresso([aula("a", 0, null, true), aula("b", 1, null), aula("c", 2, null)])).toEqual({ feitas: 1, total: 3, percentual: 33 });
  });
  it("plano sem aulas fica em 0%", () => {
    expect(progresso([])).toEqual({ feitas: 0, total: 0, percentual: 0 });
  });
});

describe("agrupar por módulo", () => {
  it("respeita a ordem e junta aulas seguidas do mesmo módulo", () => {
    const grupos = agruparPorModulo([aula("c", 2, "M2"), aula("a", 0, "M1", true), aula("b", 1, "M1")]);
    expect(grupos.map((g) => [g.modulo, g.aulas.map((a) => a.id), g.progresso.feitas])).toEqual([
      ["M1", ["a", "b"], 1],
      ["M2", ["c"], 0],
    ]);
  });
  it("aulas sem módulo formam um grupo com modulo null", () => {
    expect(agruparPorModulo([aula("a", 0, null)])[0].modulo).toBeNull();
  });
});

describe("ler texto colado", () => {
  it("linhas viram aulas e linhas com ':' no fim viram módulo", () => {
    const texto = "Módulo 1 — Fundamentos:\n- Variáveis e tipos\n2. Condicionais\n\nMódulo 2 — Funções:\n  • Parâmetros  \n";
    expect(lerTextoColado(texto)).toEqual([
      { titulo: "Variáveis e tipos", modulo: "Módulo 1 — Fundamentos" },
      { titulo: "Condicionais", modulo: "Módulo 1 — Fundamentos" },
      { titulo: "Parâmetros", modulo: "Módulo 2 — Funções" },
    ]);
  });
  it("sem módulo no texto usa o módulo inicial (ou nenhum)", () => {
    expect(lerTextoColado("Aula 1\r\nAula 2", "Cálculo I")).toEqual([
      { titulo: "Aula 1", modulo: "Cálculo I" },
      { titulo: "Aula 2", modulo: "Cálculo I" },
    ]);
    expect(lerTextoColado("Aula 1")[0].modulo).toBeNull();
  });
  it("texto vazio não gera aulas e títulos longos são cortados", () => {
    expect(lerTextoColado("  \n\n")).toEqual([]);
    expect(lerTextoColado("x".repeat(300))[0].titulo).toHaveLength(200);
  });
});

describe("cores e ordem", () => {
  it("sugere a cor menos usada, na ordem validada", () => {
    expect(sugerirCor([])).toBe(1);
    expect(sugerirCor([{ cor: 1 }, { cor: 2 }])).toBe(3);
    expect(sugerirCor([1, 2, 3, 4, 5, 6, 1].map((c) => ({ cor: c as 1 })))).toBe(2);
  });
  it("próxima ordem vem depois da maior", () => {
    expect(proximaOrdem([])).toBe(0);
    expect(proximaOrdem([{ ordem: 3 }, { ordem: 7 }])).toBe(8);
  });
});
