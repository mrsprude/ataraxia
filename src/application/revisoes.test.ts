import { describe, expect, it } from "vitest";
import type { NovaRevisao, ResultadoRevisao, Revisao } from "@/domain/revisao";
import type { RevisaoRepository } from "@/domain/repositorios";
import { adiarRevisao } from "./adiarRevisao";
import { criarRevisaoAvulsa } from "./criarRevisaoAvulsa";
import { excluirRevisao } from "./excluirRevisao";
import { responderRevisao } from "./responderRevisao";

const PLANO = "77777777-7777-4777-8777-777777777777";
const AULA = "88888888-8888-4888-8888-888888888888";
const REV = "99999999-9999-4999-8999-999999999999";
const AGORA = new Date("2026-12-16T13:00:00Z"); // 10h em Brasília

function repoFalso() {
  const chamadas: unknown[][] = [];
  const repo: RevisaoRepository = {
    listarPendentes: async () => [],
    listarFeitasDesde: async () => [],
    criar: async (n: NovaRevisao) => {
      chamadas.push(["criar", n]);
      return "nova";
    },
    responder: async (id: string, r: ResultadoRevisao, quando: string) => {
      chamadas.push(["responder", id, r, quando]);
    },
    mudarData: async (id: string, d: string) => {
      chamadas.push(["data", id, d]);
    },
    excluir: async (id: string) => {
      chamadas.push(["excluir", id]);
    },
    temPendenteDaAula: async () => false,
  };
  return { repo, chamadas };
}

const revisao = (degrau: Revisao["degrau"], feitaEm: string | null = null): Revisao => ({
  id: REV,
  planoId: PLANO,
  aulaId: AULA,
  aulaTitulo: "Condicionais",
  assunto: null,
  sessaoId: null,
  degrau,
  dataPrevista: "2026-12-15",
  feitaEm,
  resultado: feitaEm ? "revisei" : null,
});

describe("responder revisão", () => {
  it("revisei: marca e agenda o próximo degrau", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await responderRevisao(repo, revisao(1), "revisei", AGORA)).toEqual({ ok: true, valor: "2026-12-23" });
    expect(chamadas).toEqual([
      ["responder", REV, "revisei", "2026-12-16T13:00:00.000Z"],
      ["criar", { planoId: PLANO, aulaId: AULA, assunto: null, sessaoId: null, degrau: 2, dataPrevista: "2026-12-23" }],
    ]);
  });

  it("3ª revisão feita encerra a série", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await responderRevisao(repo, revisao(3), "revisei", AGORA)).toEqual({ ok: true, valor: null });
    expect(chamadas.map((c) => c[0])).toEqual(["responder"]);
  });

  it("difícil volta para a 1ª, amanhã", async () => {
    const { repo, chamadas } = repoFalso();
    await responderRevisao(repo, revisao(2), "dificil", AGORA);
    expect(chamadas[1][1]).toMatchObject({ degrau: 1, dataPrevista: "2026-12-17" });
  });

  it("não responde de novo uma revisão já feita", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await responderRevisao(repo, revisao(1, "2026-12-15T10:00:00Z"), "revisei", AGORA)).toEqual({ ok: false, erro: "Esta revisão já foi feita." });
    expect(chamadas).toEqual([]);
  });
});

describe("adiar, excluir e avulsa", () => {
  it("adiar vai para amanhã; excluir exige id", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await adiarRevisao(repo, REV, AGORA)).toEqual({ ok: true, valor: "2026-12-17" });
    expect((await excluirRevisao(repo, "x")).ok).toBe(false);
    expect((await excluirRevisao(repo, REV)).ok).toBe(true);
    expect(chamadas).toEqual([
      ["data", REV, "2026-12-17"],
      ["excluir", REV],
    ]);
  });

  it("avulsa: precisa de aula ou assunto; data não pode estar no passado", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await criarRevisaoAvulsa(repo, { planoId: PLANO, aulaId: "", assunto: "", dataPrevista: "2026-12-16" }, AGORA)).toEqual({
      ok: false,
      erro: "Escolha uma aula ou escreva o assunto.",
    });
    expect(await criarRevisaoAvulsa(repo, { planoId: PLANO, aulaId: "", assunto: "Verbos", dataPrevista: "2026-12-15" }, AGORA)).toEqual({
      ok: false,
      erro: "A data não pode estar no passado.",
    });
    expect((await criarRevisaoAvulsa(repo, { planoId: PLANO, aulaId: AULA, assunto: "ignorado", dataPrevista: "2026-12-16" }, AGORA)).ok).toBe(true);
    expect(chamadas).toEqual([["criar", { planoId: PLANO, aulaId: AULA, assunto: null, sessaoId: null, degrau: 1, dataPrevista: "2026-12-16" }]]);
  });
});
