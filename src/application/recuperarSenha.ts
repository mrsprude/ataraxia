// Caso de uso: pedir o link para criar uma nova senha.

import { z } from "zod";
import type { ServicoConta } from "@/domain/repositorios";
import { email } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export const esquemaRecuperarSenha = z.object({ email });

export async function recuperarSenha(
  conta: ServicoConta,
  entrada: z.input<typeof esquemaRecuperarSenha>,
  urlRetorno: string
): Promise<Resultado> {
  const v = validar(esquemaRecuperarSenha, entrada);
  if (!v.ok) return v;
  return executar(() => conta.recuperarSenha(v.valor.email, urlRetorno));
}
