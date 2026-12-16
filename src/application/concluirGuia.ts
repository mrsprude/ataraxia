// Caso de uso: concluir (ou pular) o guia de primeiro acesso, guardando o nome se informado.

import { z } from "zod";
import { NOME_MAXIMO } from "@/domain/perfil";
import type { PerfilRepository } from "@/domain/repositorios";
import { textoOpcional } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export const esquemaConcluirGuia = z.object({
  nome: textoOpcional.refine((n) => n === null || n.length <= NOME_MAXIMO, {
    message: `O nome pode ter no máximo ${NOME_MAXIMO} caracteres.`,
  }),
});

export async function concluirGuia(repo: PerfilRepository, entrada: z.input<typeof esquemaConcluirGuia>): Promise<Resultado> {
  const v = validar(esquemaConcluirGuia, entrada);
  if (!v.ok) return v;
  return executar(() => repo.concluirGuia(v.valor.nome));
}
