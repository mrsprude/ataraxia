import { describe, expect, it } from "vitest";
import { blocoDoBanco, blocoParaBanco } from "./blocoRepository";

describe("mapeamento de blocos", () => {
  it("corta os segundos do horário e converte os nomes", () => {
    expect(blocoDoBanco({ id: "b", plano_id: "p", dia_semana: 3, minutos: 45, inicio: "07:30:00", nota: null })).toEqual({
      id: "b",
      planoId: "p",
      dia: 3,
      minutos: 45,
      inicio: "07:30",
      nota: null,
    });
    expect(blocoDoBanco({ id: "b", plano_id: "p", dia_semana: 0, minutos: 5, inicio: null, nota: "x" }).inicio).toBeNull();
  });
  it("dados para o banco em snake_case", () => {
    expect(blocoParaBanco({ planoId: "p", dia: 6, minutos: 30, inicio: null, nota: null })).toEqual({
      plano_id: "p",
      dia_semana: 6,
      minutos: 30,
      inicio: null,
      nota: null,
    });
  });
});
