// Caso de uso: remover um bloco de estudo.

import { z } from "zod";
import type { BlocoRepository } from "@/domain/repositorios";
import { id } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export async function removerBloco(repo: BlocoRepository, blocoId: string): Promise<Resultado> {
  const v = validar(z.object({ blocoId: id("Bloco não encontrado.") }), { blocoId });
  if (!v.ok) return v;
  return executar(() => repo.remover(v.valor.blocoId));
}
