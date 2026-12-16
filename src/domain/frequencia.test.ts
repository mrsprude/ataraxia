import { describe, expect, it } from "vitest";
import { gradeDoMes, mesVizinho, nivelDoDia, nomeDoMes, rotuloDias } from "./frequencia";

describe("frequência na tela", () => {
  it("nível do dia por minutos", () => {
    expect([0, 1, 29, 30, 59, 60, 119, 120, 600].map(nivelDoDia)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4]);
  });
  it("textos", () => {
    expect(rotuloDias(1)).toBe("1 dia");
    expect(rotuloDias(0)).toBe("0 dias");
    expect(nomeDoMes(2026, 12)).toBe("dezembro de 2026");
  });
  it("mês vizinho atravessa o ano", () => {
    expect(mesVizinho(2026, 12, 1)).toEqual({ ano: 2027, mes: 1, chave: "2027-01" });
    expect(mesVizinho(2026, 1, -1)).toEqual({ ano: 2025, mes: 12, chave: "2025-12" });
  });
  it("grade começa na segunda certa e fecha a última semana", () => {
    // dezembro de 2026 começa numa terça
    const dias = Array.from({ length: 31 }, (_, i) => ({ data: `2026-12-${String(i + 1).padStart(2, "0")}`, minutos: 0 }));
    const grade = gradeDoMes(dias);
    expect(grade[0][0]).toBeNull();
    expect(grade[0][1]?.data).toBe("2026-12-01");
    expect(grade.every((s) => s.length === 7)).toBe(true);
    expect(grade.flat().filter(Boolean)).toHaveLength(31);
    expect(gradeDoMes([])).toEqual([]);
  });
});
