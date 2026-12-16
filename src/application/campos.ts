// Pedaços de validação reaproveitados pelos esquemas dos casos de uso.

import { z } from "zod";

export const email = z.string().trim().toLowerCase().pipe(z.email({ message: "Informe um email válido." }));

export const senha = z
  .string()
  .min(8, { message: "A senha precisa ter pelo menos 8 caracteres." })
  .max(72, { message: "A senha pode ter no máximo 72 caracteres." });

/** Texto opcional: vazio ou só espaços vira null. */
export const textoOpcional = z
  .string()
  .nullish()
  .transform((t) => (t && t.trim() !== "" ? t.trim() : null));

/** Identificador gerado pelo banco (uuid). */
export const id = (mensagem = "Item não encontrado.") => z.uuid({ message: mensagem });
