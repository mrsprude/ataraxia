// Caso de uso: criar uma revisão avulsa (sem vir de um registro de estudo).

import { z } from "zod";
import { ASSUNTO_MAXIMO } from "@/domain/revisao";
import type { RevisaoRepository } from "@/domain/repositorios";
import { dataLocal, dataValida, somarDias } from "@/domain/sessao";
import { id, textoOpcional } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

function esquema(hoje: string) {
  return z
    .object({
      planoId: id("Escolha um plano."),
      aulaId: textoOpcional.pipe(z.uuid({ message: "Aula inválida." }).nullable()),
      assunto: textoOpcional.refine((a) => a === null || a.length <= ASSUNTO_MAXIMO, { message: `O assunto pode ter no máximo ${ASSUNTO_MAXIMO} caracteres.` }),
      dataPrevista: z
        .string()
        .refine(dataValida, { message: "Informe uma data válida." })
        .refine((d) => d >= hoje, { message: "A data não pode estar no passado." })
        .refine((d) => d <= somarDias(hoje, 365), { message: "Escolha uma data dentro do próximo ano." }),
    })
    .refine((d) => d.aulaId !== null || d.assunto !== null, { message: "Escolha uma aula ou escreva o assunto." });
}

export async function criarRevisaoAvulsa(
  repo: RevisaoRepository,
  entrada: z.input<ReturnType<typeof esquema>>,
  agora: Date = new Date()
): Promise<Resultado<string>> {
  const v = validar(esquema(dataLocal(agora)), entrada);
  if (!v.ok) return v;
  // Com aula, o título vem da aula: o assunto só vale quando não há aula.
  const assunto = v.valor.aulaId ? null : v.valor.assunto;
  return executar(() => repo.criar({ ...v.valor, assunto, sessaoId: null, degrau: 1 }));
}
