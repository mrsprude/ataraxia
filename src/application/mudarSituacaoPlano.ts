// Caso de uso: marcar um plano como ativo, pausado ou concluído.

import { z } from "zod";
import type { PlanoRepository } from "@/domain/repositorios";
import { id } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

const esquema = z.object({
  planoId: id("Plano não encontrado."),
  situacao: z.enum(["ativo", "pausado", "concluido"], { message: "Situação inválida." }),
});

export async function mudarSituacaoPlano(repo: PlanoRepository, entrada: z.input<typeof esquema>): Promise<Resultado> {
  const v = validar(esquema, entrada);
  if (!v.ok) return v;
  return executar(() => repo.mudarSituacao(v.valor.planoId, v.valor.situacao));
}
