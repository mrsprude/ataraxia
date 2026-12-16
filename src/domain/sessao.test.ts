import { describe, expect, it } from "vitest";
import type { Bloco } from "./semana";
import {
  agruparPorData,
  dataLocal,
  dataValida,
  diaDaSemanaDaData,
  minutosNoDia,
  percentualDoPlanejado,
  rotuloData,
  type Sessao,
  situacaoDosBlocos,
  somarDias,
} from "./sessao";

const sessao = (id: string, data: string, minutos: number, planoId = "p1"): Sessao => ({ id, planoId, aulaId: null, data, minutos, nota: null });
const bloco = (id: string, planoId: string, minutos: number): Bloco => ({ id, planoId, dia: 2, minutos, inicio: null, nota: null });

describe("datas", () => {
  it("data local respeita o fuso de São Paulo", () => {
    expect(dataLocal(new Date("2026-12-17T02:30:00Z"))).toBe("2026-12-16");
    expect(dataLocal(new Date("2026-12-17T03:30:00Z"))).toBe("2026-12-17");
  });
  it("somar dias atravessa meses e anos", () => {
    expect(somarDias("2026-12-31", 1)).toBe("2027-01-01");
    expect(somarDias("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("valida datas reais", () => {
    expect(dataValida("2026-12-16")).toBe(true);
    expect(dataValida("2026-02-30")).toBe(false);
    expect(dataValida("16/12/2026")).toBe(false);
  });
  it("dia da semana de uma data (0 = segunda)", () => {
    expect(diaDaSemanaDaData("2026-12-14")).toBe(0);
    expect(diaDaSemanaDaData("2026-12-20")).toBe(6);
  });
  it("rótulos Hoje, Ontem e data curta", () => {
    expect(rotuloData("2026-12-16", "2026-12-16")).toBe("Hoje");
    expect(rotuloData("2026-12-15", "2026-12-16")).toBe("Ontem");
    expect(rotuloData("2026-12-14", "2026-12-16")).toMatch(/seg.*14.*dez/i);
  });
});

describe("totais e agrupamento", () => {
  const lista = [sessao("a", "2026-12-15", 30), sessao("b", "2026-12-16", 45), sessao("c", "2026-12-16", 15)];
  it("minutos no dia", () => {
    expect(minutosNoDia(lista, "2026-12-16")).toBe(60);
    expect(minutosNoDia(lista, "2026-12-01")).toBe(0);
  });
  it("agrupa por data, mais recente primeiro", () => {
    expect(agruparPorData(lista).map((d) => [d.data, d.sessoes.length, d.minutos])).toEqual([
      ["2026-12-16", 2, 60],
      ["2026-12-15", 1, 30],
    ]);
  });
  it("percentual do planejado", () => {
    expect(percentualDoPlanejado(45, 90)).toBe(50);
    expect(percentualDoPlanejado(200, 90)).toBe(100);
    expect(percentualDoPlanejado(30, 0)).toBeNull();
  });
});

describe("blocos de hoje cumpridos", () => {
  it("os minutos de cada plano pagam os blocos dele, em ordem", () => {
    const blocos = [bloco("b1", "ingles", 30), bloco("b2", "python", 60), bloco("b3", "ingles", 30)];
    const r = situacaoDosBlocos(blocos, [
      { planoId: "ingles", minutos: 40 },
      { planoId: "python", minutos: 30 },
      { planoId: "python", minutos: 30 },
    ]);
    expect(r.map((x) => [x.bloco.id, x.feito])).toEqual([
      ["b1", true],
      ["b2", true],
      ["b3", false],
    ]);
  });
});
