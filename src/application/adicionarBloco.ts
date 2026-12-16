// Caso de uso: adicionar um bloco de estudo à semana-modelo. Devolve o id criado.

import type { BlocoRepository } from "@/domain/repositorios";
import { esquemaDadosBloco, type EntradaDadosBloco } from "./esquemasBloco";
import { executar, type Resultado, validar } from "./resultado";

export async function adicionarBloco(repo: BlocoRepository, entrada: EntradaDadosBloco): Promise<Resultado<string>> {
  const v = validar(esquemaDadosBloco, entrada);
  if (!v.ok) return v;
  return executar(() => repo.criar(v.valor));
}
