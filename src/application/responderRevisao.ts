// Caso de uso: responder uma revisão ("Revisei" ou "Difícil") e agendar a próxima.
// São duas gravações (marcar e criar a próxima), não uma transação: se a segunda falhar,
// a revisão fica feita sem a próxima, e a pessoa pode criar uma avulsa.

import { z } from "zod";
import { proximaRevisao, type Revisao } from "@/domain/revisao";
import type { RevisaoRepository } from "@/domain/repositorios";
import { dataLocal } from "@/domain/sessao";
import { id } from "./campos";
import { executar, falha, type Resultado, validar } from "./resultado";

const esquema = z.object({ resultado: z.enum(["revisei", "dificil"], { message: "Resposta inválida." }), revisaoId: id("Revisão não encontrada.") });

/** Devolve a data da próxima revisão (ou null quando a série terminou). */
export async function responderRevisao(
  repo: RevisaoRepository,
  revisao: Revisao,
  resultado: z.input<typeof esquema>["resultado"],
  agora: Date = new Date()
): Promise<Resultado<string | null>> {
  const v = validar(esquema, { resultado, revisaoId: revisao.id });
  if (!v.ok) return v;
  if (revisao.feitaEm !== null) return falha("Esta revisão já foi feita.");
  const hoje = dataLocal(agora);
  const proxima = proximaRevisao(revisao.degrau, v.valor.resultado, hoje);
  return executar(async () => {
    await repo.responder(revisao.id, v.valor.resultado, agora.toISOString());
    if (!proxima) return null;
    await repo.criar({
      planoId: revisao.planoId,
      aulaId: revisao.aulaId,
      assunto: revisao.assunto,
      sessaoId: revisao.sessaoId,
      degrau: proxima.degrau,
      dataPrevista: proxima.dataPrevista,
    });
    return proxima.dataPrevista;
  });
}
