// Caso de uso: desativar a agenda (o link para de funcionar).

import type { AgendaRepository } from "@/domain/repositorios";
import { executar, type Resultado } from "./resultado";

export async function desativarAgenda(repo: AgendaRepository): Promise<Resultado> {
  return executar(() => repo.desativar());
}
