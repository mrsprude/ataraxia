// Caso de uso: cadastrar um plano de estudo. Devolve o id do plano criado.

import type { PlanoRepository } from "@/domain/repositorios";
import { esquemaDadosPlano, type EntradaDadosPlano } from "./esquemasPlano";
import { executar, type Resultado, validar } from "./resultado";

export async function criarPlano(repo: PlanoRepository, entrada: EntradaDadosPlano): Promise<Resultado<string>> {
  const v = validar(esquemaDadosPlano, entrada);
  if (!v.ok) return v;
  return executar(() => repo.criar(v.valor));
}
