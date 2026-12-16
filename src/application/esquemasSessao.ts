// Campos do formulário de sessão de estudo. A data depende de "hoje" (não pode ser futura).

import { z } from "zod";
import { dataValida, DIAS_PARA_TRAS, SESSAO_MINUTOS_MAXIMO, SESSAO_NOTA_MAXIMO, somarDias } from "@/domain/sessao";
import { id, textoOpcional } from "./campos";

export function esquemaDadosSessao(hoje: string) {
  const maisAntiga = somarDias(hoje, -DIAS_PARA_TRAS);
  return z.object({
    planoId: id("Escolha um plano."),
    aulaId: textoOpcional.pipe(z.uuid({ message: "Aula inválida." }).nullable()),
    data: z
      .string()
      .refine(dataValida, { message: "Informe uma data válida." })
      .refine((d) => d <= hoje, { message: "A data não pode estar no futuro." })
      .refine((d) => d >= maisAntiga, { message: "Só dá para registrar estudos do último ano." }),
    minutos: z.coerce
      .number({ message: "Informe quantos minutos você estudou." })
      .int({ message: "Use um número inteiro de minutos." })
      .min(1, { message: "Informe quantos minutos você estudou." })
      .max(SESSAO_MINUTOS_MAXIMO, { message: `No máximo ${SESSAO_MINUTOS_MAXIMO / 60} horas por registro.` }),
    nota: textoOpcional.refine((n) => n === null || n.length <= SESSAO_NOTA_MAXIMO, {
      message: `A nota pode ter no máximo ${SESSAO_NOTA_MAXIMO} caracteres.`,
    }),
  });
}

export type EntradaDadosSessao = z.input<ReturnType<typeof esquemaDadosSessao>>;
