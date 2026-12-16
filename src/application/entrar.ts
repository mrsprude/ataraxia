// Caso de uso: entrar com email e senha.

import { z } from "zod";
import type { ServicoConta } from "@/domain/repositorios";
import { email } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export const esquemaEntrar = z.object({
  email,
  senha: z.string().min(1, { message: "Informe a senha." }),
});

export async function entrar(conta: ServicoConta, entrada: z.input<typeof esquemaEntrar>): Promise<Resultado> {
  const v = validar(esquemaEntrar, entrada);
  if (!v.ok) return v;
  return executar(() => conta.entrar(v.valor.email, v.valor.senha));
}
