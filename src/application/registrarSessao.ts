// Caso de uso: registrar uma sessão de estudo. Se escolher uma aula, pode marcá-la como concluída.

import type { PlanoRepository, SessaoRepository } from "@/domain/repositorios";
import { dataLocal } from "@/domain/sessao";
import { esquemaDadosSessao, type EntradaDadosSessao } from "./esquemasSessao";
import { executar, type Resultado, validar } from "./resultado";

export type EntradaRegistrar = EntradaDadosSessao & { marcarAula: boolean };

/** agora: o momento do registro (passado por parâmetro para facilitar o teste). Devolve o id criado. */
export async function registrarSessao(
  sessoes: SessaoRepository,
  planos: Pick<PlanoRepository, "marcarAula">,
  entrada: EntradaRegistrar,
  agora: Date = new Date()
): Promise<Resultado<string>> {
  const v = validar(esquemaDadosSessao(dataLocal(agora)), entrada);
  if (!v.ok) return v;
  return executar(async () => {
    const novoId = await sessoes.criar(v.valor);
    if (v.valor.aulaId && entrada.marcarAula) await planos.marcarAula(v.valor.aulaId, agora.toISOString());
    return novoId;
  });
}
