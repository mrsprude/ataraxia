// Caso de uso: copiar os blocos de um dia para outros dias da semana.
// substituir = true apaga antes o que já existe nos dias de destino.

import { z } from "zod";
import type { BlocoRepository } from "@/domain/repositorios";
import { type Bloco, copiarDia as copiar } from "@/domain/semana";
import { dia } from "./esquemasBloco";
import { executar, falha, type Resultado, validar } from "./resultado";

const esquema = z.object({
  origem: dia,
  destinos: z.array(dia).min(1, { message: "Escolha pelo menos um dia." }),
  substituir: z.boolean(),
});

/** blocosAtuais: a semana como está agora. Devolve quantos blocos foram criados. */
export async function copiarDia(repo: BlocoRepository, entrada: z.input<typeof esquema>, blocosAtuais: Bloco[]): Promise<Resultado<number>> {
  const v = validar(esquema, entrada);
  if (!v.ok) return v;
  const novos = copiar(blocosAtuais, v.valor.origem, v.valor.destinos);
  const destinos = Array.from(new Set(v.valor.destinos)).filter((d) => d !== v.valor.origem);
  if (destinos.length === 0) return falha("Escolha um dia diferente do dia de origem.");
  if (novos.length === 0) return falha("Esse dia ainda não tem blocos para copiar.");
  return executar(async () => {
    if (v.valor.substituir) await repo.removerDosDias(destinos);
    await repo.criarVarios(novos);
    return novos.length;
  });
}
