import { describe, expect, it } from "vitest";
import type { SessaoRepository } from "@/domain/repositorios";
import type { NovaRevisao } from "@/domain/revisao";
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
  const pendentes = new Set<string>();
  const revisoes = {
    criar: async (n: NovaRevisao) => {
      chamadas.push(["revisao", n]);
      return "r1";
    },
    temPendenteDaAula: async (aulaId: string) => pendentes.has(aulaId),
  };
  const deps = { sessoes, planos, revisoes };
  return { sessoes, planos, revisoes, deps, pendentes, chamadas };
}

const formulario = { planoId: PLANO, aulaId: "", data: "2026-12-16", minutos: "45", nota: "", marcarAula: true };

describe("registrar sessão", () => {
  it("sem aula: só cria a sessão", async () => {
    const { deps, chamadas } = repos();
    expect(await registrarSessao(deps, formulario, AGORA)).toEqual({ ok: true, valor: { sessaoId: SESSAO, revisaoEm: null } });
    expect(chamadas).toEqual([["criar", { planoId: PLANO, aulaId: null, data: "2026-12-16", minutos: 45, nota: null }]]);
  });

  it("com aula e marcarAula: cria e marca a aula como concluída", async () => {
    const { deps, chamadas } = repos();
    await registrarSessao(deps, { ...formulario, aulaId: AULA }, AGORA);
    expect(chamadas[1]).toEqual(["marcarAula", AULA, "2026-12-16T13:00:00.000Z"]);
  });

  it("com aula mas sem marcarAula: não mexe na aula", async () => {
    const { deps, chamadas } = repos();
    await registrarSessao(deps, { ...formulario, aulaId: AULA, marcarAula: false }, AGORA);
    expect(chamadas.map((c) => c[0])).toEqual(["criar"]);
  });

  it("recusa data futura, data de mais de um ano e minutos inválidos", async () => {
    const { deps, chamadas } = repos();
    expect(await registrarSessao(deps, { ...formulario, data: "2026-12-17" }, AGORA)).toEqual({ ok: false, erro: "A data não pode estar no futuro." });
    expect(await registrarSessao(deps, { ...formulario, data: "2025-12-01" }, AGORA)).toEqual({
      ok: false,
      erro: "Só dá para registrar estudos do último ano.",
    });
    expect(await registrarSessao(deps, { ...formulario, minutos: "0" }, AGORA)).toEqual({ ok: false, erro: "Informe quantos minutos você estudou." });
    expect(await registrarSessao(deps, { ...formulario, data: "2026-02-30" }, AGORA)).toEqual({ ok: false, erro: "Informe uma data válida." });
    expect(chamadas).toEqual([]);
  });

  it("às 23h de Brasília (já é amanhã em UTC) a data de hoje ainda vale", async () => {
    const { deps } = repos();
    const noite = new Date("2026-12-17T02:00:00Z");
    expect((await registrarSessao(deps, { ...formulario, data: "2026-12-16" }, noite)).ok).toBe(true);
    expect((await registrarSessao(deps, { ...formulario, data: "2026-12-17" }, noite)).ok).toBe(false);
  });
});

describe("agendar revisão ao registrar", () => {
  it("com aula: 1ª revisão no dia seguinte ao estudo", async () => {
    const { deps, chamadas } = repos();
    const r = await registrarSessao(deps, { ...formulario, aulaId: AULA, agendarRevisao: true }, AGORA);
    expect(r).toEqual({ ok: true, valor: { sessaoId: SESSAO, revisaoEm: "2026-12-17" } });
    expect(chamadas[2]).toEqual(["revisao", { planoId: PLANO, aulaId: AULA, assunto: null, sessaoId: SESSAO, degrau: 1, dataPrevista: "2026-12-17" }]);
  });

  it("aula com revisão pendente não ganha outra série", async () => {
    const { deps, pendentes, chamadas } = repos();
    pendentes.add(AULA);
    const r = await registrarSessao(deps, { ...formulario, aulaId: AULA, agendarRevisao: true, marcarAula: false }, AGORA);
    expect(r).toEqual({ ok: true, valor: { sessaoId: SESSAO, revisaoEm: null } });
    expect(chamadas.map((c) => c[0])).toEqual(["criar"]);
  });

  it("sem aula: exige o assunto, e usa o assunto na revisão", async () => {
    const { deps, chamadas } = repos();
    expect(await registrarSessao(deps, { ...formulario, agendarRevisao: true, assuntoRevisao: "  " }, AGORA)).toEqual({
      ok: false,
      erro: "Escreva o assunto a revisar (ou escolha uma aula).",
    });
    expect(chamadas).toEqual([]);
    await registrarSessao(deps, { ...formulario, data: "2026-12-01", agendarRevisao: true, assuntoRevisao: " Verbos " }, AGORA);
    expect(chamadas[1]).toEqual(["revisao", { planoId: PLANO, aulaId: null, assunto: "Verbos", sessaoId: SESSAO, degrau: 1, dataPrevista: "2026-12-16" }]);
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
