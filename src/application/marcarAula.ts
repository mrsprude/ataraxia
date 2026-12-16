// Caso de uso: marcar uma aula como concluída (ou desmarcar).

import { z } from "zod";
import type { PlanoRepository } from "@/domain/repositorios";
import { id } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

const esquema = z.object({ aulaId: id("Aula não encontrada."), concluida: z.boolean() });

/** agora: o momento da marcação (passado por parâmetro para facilitar o teste). */
export async function marcarAula(repo: PlanoRepository, entrada: z.input<typeof esquema>, agora: Date = new Date()): Promise<Resultado> {
  const v = validar(esquema, entrada);
  if (!v.ok) return v;
  return executar(() => repo.marcarAula(v.valor.aulaId, v.valor.concluida ? agora.toISOString() : null));
}
