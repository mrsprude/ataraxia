import { describe, expect, it } from "vitest";
import type { AgendaRepository } from "@/domain/repositorios";
import { ativarAgenda } from "./ativarAgenda";
import { desativarAgenda } from "./desativarAgenda";
import { trocarLinkAgenda } from "./trocarLinkAgenda";

function repoFalso(codigo: string | null, falhaAoAtivar = false) {
  const estado = { codigo };
  const repo: AgendaRepository = {
    meuCodigo: async () => estado.codigo,
    ativar: async () => {
      if (falhaAoAtivar) throw new Error("Sem conexão.");
      return (estado.codigo = "novo");
    },
    desativar: async () => {
      estado.codigo = null;
    },
  };
  return { repo, estado };
}

describe("agenda", () => {
  it("ativar cria o código, mas mantém o que já existe", async () => {
    expect(await ativarAgenda(repoFalso(null).repo)).toEqual({ ok: true, valor: "novo" });
    expect(await ativarAgenda(repoFalso("antigo").repo)).toEqual({ ok: true, valor: "antigo" });
  });

  it("trocar gera outro código; se falhar, o antigo já não vale", async () => {
    expect(await trocarLinkAgenda(repoFalso("antigo").repo)).toEqual({ ok: true, valor: "novo" });
    const { repo, estado } = repoFalso("antigo", true);
    expect(await trocarLinkAgenda(repo)).toEqual({ ok: false, erro: "Sem conexão." });
    expect(estado.codigo).toBeNull();
  });

  it("desativar apaga o código", async () => {
    const { repo, estado } = repoFalso("antigo");
    expect((await desativarAgenda(repo)).ok).toBe(true);
    expect(estado.codigo).toBeNull();
  });
});
