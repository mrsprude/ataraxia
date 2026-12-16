// Caso de uso: definir a nova senha (depois de abrir o link do email).

import { z } from "zod";
import type { ServicoConta } from "@/domain/repositorios";
import { senha } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export const esquemaNovaSenha = z
  .object({ senha, confirmacao: z.string() })
  .refine((d) => d.senha === d.confirmacao, { message: "As duas senhas não são iguais.", path: ["confirmacao"] });

export async function definirNovaSenha(conta: ServicoConta, entrada: z.input<typeof esquemaNovaSenha>): Promise<Resultado> {
  const v = validar(esquemaNovaSenha, entrada);
  if (!v.ok) return v;
  return executar(() => conta.definirNovaSenha(v.valor.senha));
}
