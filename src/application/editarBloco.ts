// Caso de uso: editar um bloco de estudo (plano, dia, duração, horário, nota).

import { z } from "zod";
import type { BlocoRepository } from "@/domain/repositorios";
import { id } from "./campos";
import { esquemaDadosBloco, type EntradaDadosBloco } from "./esquemasBloco";
import { executar, type Resultado, validar } from "./resultado";

export async function editarBloco(repo: BlocoRepository, blocoId: string, entrada: EntradaDadosBloco): Promise<Resultado> {
  const v = validar(z.object({ blocoId: id("Bloco não encontrado."), dados: esquemaDadosBloco }), { blocoId, dados: entrada });
  if (!v.ok) return v;
  return executar(() => repo.editar(v.valor.blocoId, v.valor.dados));
}
