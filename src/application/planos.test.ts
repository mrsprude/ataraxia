import { describe, expect, it } from "vitest";
import type { DadosPlano, NovaAula, SituacaoPlano } from "@/domain/plano";
import type { PlanoRepository } from "@/domain/repositorios";
import { adicionarAulas } from "./adicionarAulas";
import { criarPlano } from "./criarPlano";
import { editarPlano } from "./editarPlano";
import { excluirPlano } from "./excluirPlano";
import { marcarAula } from "./marcarAula";
import { mudarSituacaoPlano } from "./mudarSituacaoPlano";
import { removerAula } from "./removerAula";

const ID = "11111111-1111-4111-8111-111111111111";

/** Repositório falso que só anota as chamadas. */
function repoFalso(erro?: string) {
  const chamadas: unknown[][] = [];
  const anotar = async (...args: unknown[]) => {
    chamadas.push(args);
    if (erro) throw new Error(erro);
  };
  const repo: PlanoRepository = {
    listar: async () => [],
    buscar: async () => null,
    criar: async (dados: DadosPlano) => {
      await anotar("criar", dados);
      return ID;
    },
    editar: (id: string, dados: DadosPlano) => anotar("editar", id, dados),
    mudarSituacao: (id: string, s: SituacaoPlano) => anotar("situacao", id, s),
    excluir: (id: string) => anotar("excluir", id),
    adicionarAulas: (planoId: string, aulas: NovaAula[], ordem: number) => anotar("aulas", planoId, aulas, ordem),
    marcarAula: (id: string, quando: string | null) => anotar("marcar", id, quando),
    removerAula: (id: string) => anotar("remover", id),
  };
  return { repo, chamadas };
}

const formulario = { nome: "  Inglês ", tipo: "idioma" as const, cor: "3", link: "", descricao: "  " };

describe("criar e editar plano", () => {
  it("limpa os campos e converte a cor", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await criarPlano(repo, formulario)).toEqual({ ok: true, valor: ID });
    expect(chamadas).toEqual([["criar", { nome: "Inglês", tipo: "idioma", cor: 3, link: null, descricao: null }]]);
  });

  it("recusa nome vazio, cor fora da paleta e link sem http", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await criarPlano(repo, { ...formulario, nome: "  " })).toEqual({ ok: false, erro: "Dê um nome ao plano." });
    expect(await criarPlano(repo, { ...formulario, cor: "9" })).toEqual({ ok: false, erro: "Escolha uma cor." });
    expect(await criarPlano(repo, { ...formulario, link: "pythonando.com.br" })).toEqual({
      ok: false,
      erro: "O link precisa começar com http:// ou https://.",
    });
    expect(chamadas).toEqual([]);
  });

  it("editar exige um id válido", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await editarPlano(repo, "x", formulario)).ok).toBe(false);
    expect((await editarPlano(repo, ID, { ...formulario, link: "https://pythonando.com.br" })).ok).toBe(true);
    expect(chamadas).toEqual([["editar", ID, { nome: "Inglês", tipo: "idioma", cor: 3, link: "https://pythonando.com.br", descricao: null }]]);
  });

  it("situação e exclusão", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await mudarSituacaoPlano(repo, { planoId: ID, situacao: "pausado" })).ok).toBe(true);
    expect((await excluirPlano(repo, ID)).ok).toBe(true);
    expect(chamadas).toEqual([
      ["situacao", ID, "pausado"],
      ["excluir", ID],
    ]);
  });

  it("erro do banco vira mensagem", async () => {
    const { repo } = repoFalso("Não foi possível salvar agora.");
    expect(await criarPlano(repo, formulario)).toEqual({ ok: false, erro: "Não foi possível salvar agora." });
  });
});

describe("aulas", () => {
  it("adiciona no fim da lista, com o módulo escolhido", async () => {
    const { repo, chamadas } = repoFalso();
    const r = await adicionarAulas(repo, { planoId: ID, texto: "Aula 1\nAula 2", modulo: " Unidade 1 " }, [{ ordem: 0 }, { ordem: 4 }]);
    expect(r).toEqual({ ok: true, valor: 2 });
    expect(chamadas).toEqual([
      [
        "aulas",
        ID,
        [
          { titulo: "Aula 1", modulo: "Unidade 1" },
          { titulo: "Aula 2", modulo: "Unidade 1" },
        ],
        5,
      ],
    ]);
  });

  it("texto vazio não chama o banco", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await adicionarAulas(repo, { planoId: ID, texto: " \n ", modulo: null }, [])).toEqual({ ok: false, erro: "Escreva pelo menos uma aula." });
    expect(chamadas).toEqual([]);
  });

  it("marcar grava a data; desmarcar grava null; remover", async () => {
    const { repo, chamadas } = repoFalso();
    const agora = new Date("2026-12-16T13:00:00Z");
    await marcarAula(repo, { aulaId: ID, concluida: true }, agora);
    await marcarAula(repo, { aulaId: ID, concluida: false }, agora);
    await removerAula(repo, ID);
    expect(chamadas).toEqual([
      ["marcar", ID, "2026-12-16T13:00:00.000Z"],
      ["marcar", ID, null],
      ["remover", ID],
    ]);
  });
});
