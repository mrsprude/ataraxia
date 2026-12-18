// Caso de uso: ativar a agenda (cria o link secreto). Se já estiver ativa, mantém o link.

import type { AgendaRepository } from "@/domain/repositorios";
import { executar, type Resultado } from "./resultado";

export async function ativarAgenda(repo: AgendaRepository): Promise<Resultado<string>> {
  return executar(async () => (await repo.meuCodigo()) ?? (await repo.ativar()));
}
