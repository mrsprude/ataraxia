import { describe, expect, it } from "vitest";
import {
  type Bloco,
  blocosDoDia,
  blocosSobrepostos,
  copiarDia,
  diaDaSemana,
  formatarMinutos,
  horarioFim,
  horarioValido,
  totalDaSemana,
  totalPorDia,
  totalPorPlano,
} from "./semana";

const bloco = (id: string, dia: Bloco["dia"], minutos: number, inicio: string | null = null, planoId = "p1"): Bloco => ({
  id,
  planoId,
  dia,
  minutos,
  inicio,
  nota: null,
});

describe("formatos", () => {
  it("minutos por extenso curto", () => {
    expect(formatarMinutos(45)).toBe("45 min");
    expect(formatarMinutos(60)).toBe("1h");
    expect(formatarMinutos(90)).toBe("1h30");
    expect(formatarMinutos(605)).toBe("10h05");
    expect(formatarMinutos(0)).toBe("0 min");
  });
  it("horário de fim e validação", () => {
    expect(horarioFim("07:30", 90)).toBe("09:00");
    expect(horarioFim("23:30", 60)).toBe("24:30");
    expect(horarioValido("07:05")).toBe(true);
    expect(horarioValido("24:00")).toBe(false);
    expect(horarioValido("7:05")).toBe(false);
  });
});

describe("blocos do dia", () => {
  it("com horário primeiro, em ordem; depois os sem horário", () => {
    const lista = [bloco("a", 0, 30), bloco("b", 0, 30, "19:00"), bloco("c", 0, 30, "07:00"), bloco("d", 1, 30, "06:00")];
    expect(blocosDoDia(lista, 0).map((b) => b.id)).toEqual(["c", "b", "a"]);
  });
});

describe("totais", () => {
  const lista = [bloco("a", 0, 60, null, "ingles"), bloco("b", 0, 30, null, "python"), bloco("c", 6, 90, null, "python")];
  it("por dia e da semana", () => {
    expect(totalPorDia(lista)).toEqual([90, 0, 0, 0, 0, 0, 90]);
    expect(totalDaSemana(lista)).toBe(180);
  });
  it("por plano, do maior para o menor", () => {
    expect(totalPorPlano(lista)).toEqual([
      { planoId: "python", minutos: 120 },
      { planoId: "ingles", minutos: 60 },
    ]);
  });
});

describe("sobreposição", () => {
  it("acusa blocos do mesmo dia que se cruzam; encostar não é sobrepor", () => {
    const lista = [bloco("a", 0, 60, "07:00"), bloco("b", 0, 30, "07:30"), bloco("c", 0, 30, "08:00"), bloco("d", 1, 60, "07:00"), bloco("e", 0, 600)];
    expect([...blocosSobrepostos(lista)].sort()).toEqual(["a", "b"]);
  });
});

describe("copiar dia", () => {
  it("copia para os destinos, sem repetir nem copiar para a própria origem", () => {
    const lista = [bloco("a", 0, 60, "07:00"), bloco("b", 0, 30), bloco("c", 2, 45)];
    const copias = copiarDia(lista, 0, [3, 1, 0, 1]);
    expect(copias.map((c) => [c.dia, c.minutos, c.inicio])).toEqual([
      [1, 60, "07:00"],
      [1, 30, null],
      [3, 60, "07:00"],
      [3, 30, null],
    ]);
    expect(copias[0]).not.toHaveProperty("id");
  });
});

describe("dia da semana no fuso de São Paulo", () => {
  it("segunda = 0, domingo = 6, e respeita o fuso", () => {
    expect(diaDaSemana(new Date("2026-12-14T12:00:00Z"))).toBe(0); // segunda
    expect(diaDaSemana(new Date("2026-12-20T12:00:00Z"))).toBe(6); // domingo
    // 02:00 UTC de terça ainda é segunda à noite em São Paulo
    expect(diaDaSemana(new Date("2026-12-15T02:00:00Z"))).toBe(0);
  });
});
