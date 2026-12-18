// Caso de uso: trocar o link da agenda (ex.: o link vazou).
// Apaga o antigo ANTES de criar o novo: se a criação falhar, a agenda fica
// desativada, mas o link vazado nunca continua valendo.

import type { AgendaRepository } from "@/domain/repositorios";
import { executar, type Resultado } from "./resultado";

export async function trocarLinkAgenda(repo: AgendaRepository): Promise<Resultado<string>> {
  return executar(async () => {
    await repo.desativar();
    return repo.ativar();
  });
}
