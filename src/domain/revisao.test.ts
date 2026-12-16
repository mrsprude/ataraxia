import { describe, expect, it } from "vitest";
import {
  aulaJaTemRevisaoPendente,
  dataAdiada,
  dataPrimeiraRevisao,
  diasDeAtraso,
  proximaRevisao,
  type Revisao,
  rotuloDegrau,
  separarPorPrazo,
  tituloDaRevisao,
} from "./revisao";

const HOJE = "2026-12-16";

const rev = (id: string, dataPrevista: string, feitaEm: string | null = null, aulaId: string | null = null): Revisao => ({
  id,
  planoId: "p",
  aulaId,
  aulaTitulo: null,
  assunto: "x",
  sessaoId: null,
  degrau: 1,
  dataPrevista,
  feitaEm,
  resultado: feitaEm ? "revisei" : null,
});

describe("escada 1 → 7 → 30", () => {
  it("1ª revisão um dia depois do estudo, nunca no passado", () => {
    expect(dataPrimeiraRevisao("2026-12-16", HOJE)).toBe("2026-12-17");
    expect(dataPrimeiraRevisao("2026-12-15", HOJE)).toBe("2026-12-16");
    expect(dataPrimeiraRevisao("2026-12-01", HOJE)).toBe(HOJE);
  });
  it("revisei sobe o degrau; a 3ª encerra", () => {
    expect(proximaRevisao(1, "revisei", HOJE)).toEqual({ degrau: 2, dataPrevista: "2026-12-23" });
    expect(proximaRevisao(2, "revisei", HOJE)).toEqual({ degrau: 3, dataPrevista: "2027-01-15" });
    expect(proximaRevisao(3, "revisei", HOJE)).toBeNull();
  });
  it("difícil volta ao degrau 1, amanhã", () => {
    expect(proximaRevisao(3, "dificil", HOJE)).toEqual({ degrau: 1, dataPrevista: "2026-12-17" });
  });
  it("adiar vai para amanhã", () => {
    expect(dataAdiada(HOJE)).toBe("2026-12-17");
  });
});

describe("prazos", () => {
  it("dias de atraso", () => {
    expect(diasDeAtraso("2026-12-13", HOJE)).toBe(3);
    expect(diasDeAtraso(HOJE, HOJE)).toBe(0);
    expect(diasDeAtraso("2026-12-20", HOJE)).toBe(0);
  });
  it("separa pendentes: hoje (atrasadas primeiro), próximos 7 dias, depois", () => {
    const lista = [rev("a", "2026-12-20"), rev("b", HOJE), rev("c", "2026-12-10"), rev("d", "2026-12-23"), rev("e", "2026-12-24"), rev("f", "2026-12-01", "2026-12-02T10:00:00Z")];
    const r = separarPorPrazo(lista, HOJE);
    expect(r.paraHoje.map((x) => x.id)).toEqual(["c", "b"]);
    expect(r.proximos7Dias.map((x) => x.id)).toEqual(["a", "d"]);
    expect(r.depois.map((x) => x.id)).toEqual(["e"]);
  });
  it("não duplica série de aula com revisão pendente", () => {
    const lista = [rev("a", HOJE, null, "aula1"), rev("b", HOJE, "2026-12-16T10:00:00Z", "aula2")];
    expect(aulaJaTemRevisaoPendente("aula1", lista)).toBe(true);
    expect(aulaJaTemRevisaoPendente("aula2", lista)).toBe(false);
  });
});

describe("textos", () => {
  it("rótulo e título", () => {
    expect(rotuloDegrau(2)).toBe("2ª revisão");
    expect(tituloDaRevisao({ aulaTitulo: "Condicionais", assunto: null })).toBe("Condicionais");
    expect(tituloDaRevisao({ aulaTitulo: null, assunto: "Verbos" })).toBe("Verbos");
  });
});
