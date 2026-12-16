// Caso de uso: editar nome, tipo, cor, link e descrição de um plano.

import { z } from "zod";
import type { PlanoRepository } from "@/domain/repositorios";
import { id } from "./campos";
import { esquemaDadosPlano, type EntradaDadosPlano } from "./esquemasPlano";
import { executar, type Resultado, validar } from "./resultado";

export async function editarPlano(repo: PlanoRepository, planoId: string, entrada: EntradaDadosPlano): Promise<Resultado> {
  const v = validar(z.object({ planoId: id("Plano não encontrado."), dados: esquemaDadosPlano }), { planoId, dados: entrada });
  if (!v.ok) return v;
  return executar(() => repo.editar(v.valor.planoId, v.valor.dados));
}
