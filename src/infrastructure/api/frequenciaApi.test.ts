import { describe, expect, it } from "vitest";
import { frequenciaDaApi } from "./frequenciaApi";

describe("frequência da API Python", () => {
  it("snake_case vira camelCase", () => {
    const f = frequenciaDaApi({
      hoje: "2026-12-16",
      regra: "folga_nao_quebra",
      sequencia_atual: 3,
      melhor_sequencia: 9,
      estudou_hoje: true,
      mes: { ano: 2026, mes: 12, dias_estudados: 5, minutos: 300, media_por_dia_estudado: 60, dias: [{ data: "2026-12-01", minutos: 30 }] },
      semanas: [{ inicio: "2026-12-14", estudado: 120, planejado: 300 }],
    });
    expect([f.sequenciaAtual, f.melhorSequencia, f.estudouHoje]).toEqual([3, 9, true]);
    expect(f.mes.mediaPorDiaEstudado).toBe(60);
    expect(f.semanas[0].planejado).toBe(300);
  });
});
