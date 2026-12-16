// Caso de uso: remover uma aula do plano.

import { z } from "zod";
import type { PlanoRepository } from "@/domain/repositorios";
import { id } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export async function removerAula(repo: PlanoRepository, aulaId: string): Promise<Resultado> {
  const v = validar(z.object({ aulaId: id("Aula não encontrada.") }), { aulaId });
  if (!v.ok) return v;
  return executar(() => repo.removerAula(v.valor.aulaId));
}
