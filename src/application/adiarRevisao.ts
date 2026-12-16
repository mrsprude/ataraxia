// Caso de uso: adiar uma revisão para amanhã.

import { z } from "zod";
import { dataAdiada } from "@/domain/revisao";
import type { RevisaoRepository } from "@/domain/repositorios";
import { dataLocal } from "@/domain/sessao";
import { id } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export async function adiarRevisao(repo: RevisaoRepository, revisaoId: string, agora: Date = new Date()): Promise<Resultado<string>> {
  const v = validar(z.object({ revisaoId: id("Revisão não encontrada.") }), { revisaoId });
  if (!v.ok) return v;
  const nova = dataAdiada(dataLocal(agora));
  return executar(async () => {
    await repo.mudarData(v.valor.revisaoId, nova);
    return nova;
  });
}
