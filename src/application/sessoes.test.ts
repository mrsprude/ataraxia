import { describe, expect, it } from "vitest";
import type { SessaoRepository } from "@/domain/repositorios";
import type { DadosSessao } from "@/domain/sessao";
import { editarSessao } from "./editarSessao";
import { registrarSessao } from "./registrarSessao";
import { removerSessao } from "./removerSessao";

const PLANO = "44444444-4444-4444-8444-444444444444";
const AULA = "55555555-5555-4555-8555-555555555555";
const SESSAO = "66666666-6666-4666-8666-666666666666";
// 16/12/2026 às 10h em Brasília
const AGORA = new Date("2026-12-16T13:00:00Z");

function repos() {
  const chamadas: unknown[][] = [];
  const sessoes: SessaoRepository = {
    listarDesde: async () => [],
    listarDoDia: async () => [],
    criar: async (d: DadosSessao) => {
      chamadas.push(["criar", d]);
      return SESSAO;
    },
    editar: async (id: string, d: DadosSessao) => {
      chamadas.push(["editar", id, d]);
    },
    remover: async (id: string) => {
      chamadas.push(["remover", id]);
    },
  };
  const planos = {
    marcarAula: async (id: string, quando: string | null) => {
      chamadas.push(["marcarAula", id, quando]);
    },
  };
  return { sessoes, planos, chamadas };
}

const formulario = { planoId: PLANO, aulaId: "", data: "2026-12-16", minutos: "45", nota: "", marcarAula: true };

describe("registrar sessão", () => {
  it("sem aula: só cria a sessão", async () => {
    const { sessoes, planos, chamadas } = repos();
    expect(await registrarSessao(sessoes, planos, formulario, AGORA)).toEqual({ ok: true, valor: SESSAO });
    expect(chamadas).toEqual([["criar", { planoId: PLANO, aulaId: null, data: "2026-12-16", minutos: 45, nota: null }]]);
  });

  it("com aula e marcarAula: cria e marca a aula como concluída", async () => {
    const { sessoes, planos, chamadas } = repos();
    await registrarSessao(sessoes, planos, { ...formulario, aulaId: AULA }, AGORA);
    expect(chamadas[1]).toEqual(["marcarAula", AULA, "2026-12-16T13:00:00.000Z"]);
  });

  it("com aula mas sem marcarAula: não mexe na aula", async () => {
    const { sessoes, planos, chamadas } = repos();
    await registrarSessao(sessoes, planos, { ...formulario, aulaId: AULA, marcarAula: false }, AGORA);
    expect(chamadas.map((c) => c[0])).toEqual(["criar"]);
  });

  it("recusa data futura, data de mais de um ano e minutos inválidos", async () => {
    const { sessoes, planos, chamadas } = repos();
    expect(await registrarSessao(sessoes, planos, { ...formulario, data: "2026-12-17" }, AGORA)).toEqual({ ok: false, erro: "A data não pode estar no futuro." });
    expect(await registrarSessao(sessoes, planos, { ...formulario, data: "2025-12-01" }, AGORA)).toEqual({
      ok: false,
      erro: "Só dá para registrar estudos do último ano.",
    });
    expect(await registrarSessao(sessoes, planos, { ...formulario, minutos: "0" }, AGORA)).toEqual({ ok: false, erro: "Informe quantos minutos você estudou." });
    expect(await registrarSessao(sessoes, planos, { ...formulario, data: "2026-02-30" }, AGORA)).toEqual({ ok: false, erro: "Informe uma data válida." });
    expect(chamadas).toEqual([]);
  });

  it("às 23h de Brasília (já é amanhã em UTC) a data de hoje ainda vale", async () => {
    const { sessoes, planos } = repos();
    const noite = new Date("2026-12-17T02:00:00Z");
    expect((await registrarSessao(sessoes, planos, { ...formulario, data: "2026-12-16" }, noite)).ok).toBe(true);
    expect((await registrarSessao(sessoes, planos, { ...formulario, data: "2026-12-17" }, noite)).ok).toBe(false);
  });
});

describe("editar e remover", () => {
  it("editar valida igual ao registrar; remover exige id", async () => {
    const { sessoes, chamadas } = repos();
    expect((await editarSessao(sessoes, SESSAO, { ...formulario, minutos: "60" }, AGORA)).ok).toBe(true);
    expect((await editarSessao(sessoes, "x", formulario, AGORA)).ok).toBe(false);
    expect((await removerSessao(sessoes, SESSAO)).ok).toBe(true);
    expect(chamadas.map((c) => c[0])).toEqual(["editar", "remover"]);
  });
});
