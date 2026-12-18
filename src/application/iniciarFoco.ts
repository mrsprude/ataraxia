// Caso de uso: começar um foco (cronômetro livre ou Pomodoro).

import { z } from "zod";
import { type Foco, novoFoco, TEMPOS_PADRAO } from "@/domain/foco";
import { id } from "./campos";
import { type Resultado, sucesso, validar } from "./resultado";

const minutos = (nome: string, maximo: number) => {
  const message = `${nome}: use de 1 a ${maximo} minutos.`;
  return z.coerce.number({ message }).int({ message }).min(1, { message }).max(maximo, { message });
};

const base = z.object({ planoId: id("Escolha um plano."), modo: z.enum(["livre", "pomodoro"], { message: "Escolha um modo." }) });
const tempos = z.object({ foco: minutos("Foco", 180), pausa: minutos("Pausa", 60), pausaLonga: minutos("Pausa longa", 60) });

/** Os tempos chegam como texto, do jeito que estão nos campos da tela. */
export type EntradaFoco = { planoId: string; modo: "livre" | "pomodoro"; tempos: Record<"foco" | "pausa" | "pausaLonga", string | number> };

export function iniciarFoco(entrada: EntradaFoco, agora: number = Date.now()): Resultado<Foco> {
  const b = validar(base, entrada);
  if (!b.ok) return b;
  // No modo livre os tempos não são usados: um campo inválido escondido não pode travar o início.
  if (b.valor.modo === "livre") return sucesso(novoFoco({ ...b.valor, tempos: TEMPOS_PADRAO }, agora));
  const t = validar(tempos, entrada.tempos);
  return t.ok ? sucesso(novoFoco({ ...b.valor, tempos: t.valor }, agora)) : t;
}
