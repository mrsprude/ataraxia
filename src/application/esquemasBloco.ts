// Campos do formulário de bloco de estudo, compartilhados por adicionar e editar.

import { z } from "zod";
import { type DiaSemana, horarioValido, MINUTOS_MAXIMO, MINUTOS_MINIMO, NOTA_MAXIMO } from "@/domain/semana";
import { id, textoOpcional } from "./campos";

export const dia = z.coerce
  .number({ message: "Escolha o dia da semana." })
  .int({ message: "Escolha o dia da semana." })
  .min(0, { message: "Escolha o dia da semana." })
  .max(6, { message: "Escolha o dia da semana." })
  .transform((d) => d as DiaSemana);

export const esquemaDadosBloco = z.object({
  planoId: id("Escolha um plano."),
  dia,
  minutos: z.coerce
    .number({ message: "Informe a duração em minutos." })
    .int({ message: "A duração precisa ser um número inteiro de minutos." })
    .min(MINUTOS_MINIMO, { message: `A duração mínima é de ${MINUTOS_MINIMO} minutos.` })
    .max(MINUTOS_MAXIMO, { message: `A duração máxima é de ${MINUTOS_MAXIMO / 60} horas.` }),
  inicio: textoOpcional.refine((h) => h === null || horarioValido(h), { message: "Horário inválido. Use o formato 07:30." }),
  nota: textoOpcional.refine((n) => n === null || n.length <= NOTA_MAXIMO, { message: `A nota pode ter no máximo ${NOTA_MAXIMO} caracteres.` }),
});

export type EntradaDadosBloco = z.input<typeof esquemaDadosBloco>;
