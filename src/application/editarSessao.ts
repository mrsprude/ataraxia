// Caso de uso: corrigir uma sessão de estudo (plano, aula, data, minutos, nota).

import { z } from "zod";
import type { SessaoRepository } from "@/domain/repositorios";
import { dataLocal } from "@/domain/sessao";
import { id } from "./campos";
import { esquemaDadosSessao, type EntradaDadosSessao } from "./esquemasSessao";
import { executar, type Resultado, validar } from "./resultado";

export async function editarSessao(repo: SessaoRepository, sessaoId: string, entrada: EntradaDadosSessao, agora: Date = new Date()): Promise<Resultado> {
  const esquema = z.object({ sessaoId: id("Registro não encontrado."), dados: esquemaDadosSessao(dataLocal(agora)) });
  const v = validar(esquema, { sessaoId, dados: entrada });
  if (!v.ok) return v;
  return executar(() => repo.editar(v.valor.sessaoId, v.valor.dados));
}
