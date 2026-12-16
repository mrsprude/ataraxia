// Caso de uso: criar conta com email e senha. Pode exigir confirmação por email.

import { z } from "zod";
import type { ResultadoCadastro, ServicoConta } from "@/domain/repositorios";
import { email, senha } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export const esquemaCriarConta = z
  .object({ email, senha, confirmacao: z.string() })
  .refine((d) => d.senha === d.confirmacao, { message: "As duas senhas não são iguais.", path: ["confirmacao"] });

export async function criarConta(
  conta: ServicoConta,
  entrada: z.input<typeof esquemaCriarConta>,
  urlRetorno: string
): Promise<Resultado<ResultadoCadastro>> {
  const v = validar(esquemaCriarConta, entrada);
  if (!v.ok) return v;
  return executar(() => conta.criarConta(v.valor.email, v.valor.senha, urlRetorno));
}
