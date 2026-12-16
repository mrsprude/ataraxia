// Caso de uso: excluir um plano (as aulas dele são apagadas junto, pelo banco).

import { z } from "zod";
import type { PlanoRepository } from "@/domain/repositorios";
import { id } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export async function excluirPlano(repo: PlanoRepository, planoId: string): Promise<Resultado> {
  const v = validar(z.object({ planoId: id("Plano não encontrado.") }), { planoId });
  if (!v.ok) return v;
  return executar(() => repo.excluir(v.valor.planoId));
}
