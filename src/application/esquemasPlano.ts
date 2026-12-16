// Campos do formulário de plano, compartilhados por criar e editar.

import { z } from "zod";
import { LISTA_CORES, type CorPlano } from "@/domain/plano";
import { textoOpcional } from "./campos";

export const esquemaDadosPlano = z.object({
  nome: z.string().trim().min(1, { message: "Dê um nome ao plano." }).max(80, { message: "O nome pode ter no máximo 80 caracteres." }),
  tipo: z.enum(["faculdade", "idioma", "curso_online", "outro"], { message: "Escolha o tipo do plano." }),
  cor: z.coerce
    .number()
    .refine((c): c is CorPlano => (LISTA_CORES as number[]).includes(c), { message: "Escolha uma cor." })
    .transform((c) => c as CorPlano),
  link: textoOpcional.refine((l) => l === null || (/^https?:\/\/\S+$/i.test(l) && l.length <= 500), {
    message: "O link precisa começar com http:// ou https://.",
  }),
  descricao: textoOpcional.refine((d) => d === null || d.length <= 500, { message: "A descrição pode ter no máximo 500 caracteres." }),
});

export type EntradaDadosPlano = z.input<typeof esquemaDadosPlano>;
