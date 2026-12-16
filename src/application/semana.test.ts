import { describe, expect, it } from "vitest";
import type { BlocoRepository } from "@/domain/repositorios";
import type { Bloco, DadosBloco, DiaSemana } from "@/domain/semana";
import { adicionarBloco } from "./adicionarBloco";
import { copiarDia } from "./copiarDia";
import { editarBloco } from "./editarBloco";
import { removerBloco } from "./removerBloco";

const PLANO = "22222222-2222-4222-8222-222222222222";
const BLOCO = "33333333-3333-4333-8333-333333333333";

function repoFalso() {
  const chamadas: unknown[][] = [];
  const repo: BlocoRepository = {
    listar: async () => [],
    criar: async (d: DadosBloco) => {
      chamadas.push(["criar", d]);
      return BLOCO;
    },
    criarVarios: async (d: DadosBloco[]) => {
      chamadas.push(["varios", d.length]);
    },
    editar: async (id: string, d: DadosBloco) => {
      chamadas.push(["editar", id, d]);
    },
    remover: async (id: string) => {
      chamadas.push(["remover", id]);
    },
    removerDosDias: async (dias: DiaSemana[]) => {
      chamadas.push(["limpar", dias]);
    },
  };
  return { repo, chamadas };
}

const formulario = { planoId: PLANO, dia: "2", minutos: "90", inicio: "07:30", nota: " Módulo 2 " };

describe("bloco de estudo", () => {
  it("adiciona com os campos convertidos", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await adicionarBloco(repo, formulario)).toEqual({ ok: true, valor: BLOCO });
    expect(chamadas).toEqual([["criar", { planoId: PLANO, dia: 2, minutos: 90, inicio: "07:30", nota: "Módulo 2" }]]);
  });

  it("horário e nota vazios viram null", async () => {
    const { repo, chamadas } = repoFalso();
    await adicionarBloco(repo, { ...formulario, inicio: "", nota: "" });
    expect(chamadas[0][1]).toMatchObject({ inicio: null, nota: null });
  });

  it("recusa plano vazio, duração fora do limite, horário e dia inválidos", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await adicionarBloco(repo, { ...formulario, planoId: "" })).toEqual({ ok: false, erro: "Escolha um plano." });
    expect(await adicionarBloco(repo, { ...formulario, minutos: "3" })).toEqual({ ok: false, erro: "A duração mínima é de 5 minutos." });
    expect(await adicionarBloco(repo, { ...formulario, minutos: "800" })).toEqual({ ok: false, erro: "A duração máxima é de 12 horas." });
    expect(await adicionarBloco(repo, { ...formulario, inicio: "25:00" })).toEqual({ ok: false, erro: "Horário inválido. Use o formato 07:30." });
    expect(await adicionarBloco(repo, { ...formulario, dia: "7" })).toEqual({ ok: false, erro: "Escolha o dia da semana." });
    expect(chamadas).toEqual([]);
  });

  it("editar e remover exigem id válido", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await editarBloco(repo, "x", formulario)).ok).toBe(false);
    expect((await editarBloco(repo, BLOCO, formulario)).ok).toBe(true);
    expect((await removerBloco(repo, BLOCO)).ok).toBe(true);
    expect(chamadas.map((c) => c[0])).toEqual(["editar", "remover"]);
  });
});

describe("copiar dia", () => {
  const semana: Bloco[] = [{ id: BLOCO, planoId: PLANO, dia: 0, minutos: 60, inicio: null, nota: null }];

  it("copia para os destinos; com substituir, limpa os destinos antes", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await copiarDia(repo, { origem: 0, destinos: [1, 2], substituir: true }, semana)).toEqual({ ok: true, valor: 2 });
    expect(chamadas).toEqual([
      ["limpar", [1, 2]],
      ["varios", 2],
    ]);
  });

  it("sem substituir só acrescenta", async () => {
    const { repo, chamadas } = repoFalso();
    await copiarDia(repo, { origem: 0, destinos: [4], substituir: false }, semana);
    expect(chamadas).toEqual([["varios", 1]]);
  });

  it("recusa dia vazio, nenhum destino ou só a própria origem", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await copiarDia(repo, { origem: 3, destinos: [4], substituir: true }, semana)).toEqual({ ok: false, erro: "Esse dia ainda não tem blocos para copiar." });
    expect(await copiarDia(repo, { origem: 0, destinos: [], substituir: false }, semana)).toEqual({ ok: false, erro: "Escolha pelo menos um dia." });
    expect(await copiarDia(repo, { origem: 0, destinos: [0], substituir: false }, semana)).toEqual({ ok: false, erro: "Escolha um dia diferente do dia de origem." });
    expect(chamadas).toEqual([]);
  });
});
