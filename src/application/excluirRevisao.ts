// Caso de uso: excluir uma revisão (as já feitas continuam no histórico).

import { z } from "zod";
import type { RevisaoRepository } from "@/domain/repositorios";
import { id } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export async function excluirRevisao(repo: RevisaoRepository, revisaoId: string): Promise<Resultado> {
  const v = validar(z.object({ revisaoId: id("Revisão não encontrada.") }), { revisaoId });
  if (!v.ok) return v;
  return executar(() => repo.excluir(v.valor.revisaoId));
}
