// Caso de uso: adicionar uma ou várias aulas a um plano, a partir de um texto colado.

import { z } from "zod";
import { type Aula, lerTextoColado, MODULO_MAXIMO, proximaOrdem } from "@/domain/plano";
import type { PlanoRepository } from "@/domain/repositorios";
import { id, textoOpcional } from "./campos";
import { executar, falha, type Resultado, validar } from "./resultado";

const esquema = z.object({
  planoId: id("Plano não encontrado."),
  texto: z.string(),
  modulo: textoOpcional.refine((m) => m === null || m.length <= MODULO_MAXIMO, {
    message: `O módulo pode ter no máximo ${MODULO_MAXIMO} caracteres.`,
  }),
});

export const LIMITE_AULAS_POR_VEZ = 300;

/** aulasAtuais: as aulas que o plano já tem (as novas entram no fim). Devolve quantas foram adicionadas. */
export async function adicionarAulas(
  repo: PlanoRepository,
  entrada: z.input<typeof esquema>,
  aulasAtuais: Pick<Aula, "ordem">[]
): Promise<Resultado<number>> {
  const v = validar(esquema, entrada);
  if (!v.ok) return v;
  const novas = lerTextoColado(v.valor.texto, v.valor.modulo);
  if (novas.length === 0) return falha("Escreva pelo menos uma aula.");
  if (novas.length > LIMITE_AULAS_POR_VEZ) return falha(`Adicione no máximo ${LIMITE_AULAS_POR_VEZ} aulas por vez.`);
  return executar(async () => {
    await repo.adicionarAulas(v.valor.planoId, novas, proximaOrdem(aulasAtuais));
    return novas.length;
  });
}
