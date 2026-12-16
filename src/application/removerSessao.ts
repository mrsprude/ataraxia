// Caso de uso: apagar um registro de estudo (a aula continua como estava).

import { z } from "zod";
import type { SessaoRepository } from "@/domain/repositorios";
import { id } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export async function removerSessao(repo: SessaoRepository, sessaoId: string): Promise<Resultado> {
  const v = validar(z.object({ sessaoId: id("Registro não encontrado.") }), { sessaoId });
  if (!v.ok) return v;
  return executar(() => repo.remover(v.valor.sessaoId));
}
