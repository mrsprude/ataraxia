// Guarda o foco em andamento e as preferências no próprio navegador (localStorage).
// Ficam só o id do plano e os horários: nenhum nome de plano, aula ou nota.

import { z } from "zod";
import { type Foco, TEMPOS_PADRAO } from "@/domain/foco";

const tempos = z.object({ foco: z.number().positive(), pausa: z.number().positive(), pausaLonga: z.number().positive() });

const esquemaFoco = z.object({
  planoId: z.string(),
  modo: z.enum(["livre", "pomodoro"]),
  tempos,
  dia: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  fase: z.enum(["foco", "pausa"]),
  desde: z.number().nullable(),
  acumulado: z.number().nonnegative(),
  focoAnterior: z.number().nonnegative(),
  ciclos: z.number().int().nonnegative(),
});

const esquemaPreferencias = z.object({ modo: z.enum(["livre", "pomodoro"]), tempos, som: z.boolean() });
export type PreferenciasFoco = z.infer<typeof esquemaPreferencias>;
export const PREFERENCIAS_PADRAO: PreferenciasFoco = { modo: "pomodoro", tempos: TEMPOS_PADRAO, som: true };

type Armazem = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export class FocoLocal {
  /** A chave leva o id da pessoa: duas contas no mesmo navegador não se misturam. */
  readonly chaveFoco: string;
  private readonly chavePreferencias: string;

  constructor(
    usuarioId: string,
    private readonly armazem: Armazem
  ) {
    this.chaveFoco = `ataraxia:foco:${usuarioId}`;
    this.chavePreferencias = `ataraxia:foco-preferencias:${usuarioId}`;
  }

  /** Dado ausente, corrompido ou de versão antiga conta como "não há". */
  private ler<T>(chave: string, esquema: z.ZodType<T>): T | null {
    try {
      const r = esquema.safeParse(JSON.parse(this.armazem.getItem(chave) ?? "null"));
      return r.success ? r.data : null;
    } catch {
      return null;
    }
  }

  /** Devolve false se o navegador não deixou guardar (ex.: armazenamento bloqueado). */
  private gravar(chave: string, valor: unknown): boolean {
    try {
      if (valor === null) this.armazem.removeItem(chave);
      else this.armazem.setItem(chave, JSON.stringify(valor));
      return true;
    } catch {
      return false;
    }
  }

  lerFoco(): Foco | null {
    return this.ler(this.chaveFoco, esquemaFoco);
  }

  /** null apaga o foco guardado. */
  gravarFoco(foco: Foco | null): boolean {
    return this.gravar(this.chaveFoco, foco);
  }

  lerPreferencias(): PreferenciasFoco {
    return this.ler(this.chavePreferencias, esquemaPreferencias) ?? PREFERENCIAS_PADRAO;
  }

  gravarPreferencias(p: PreferenciasFoco): boolean {
    return this.gravar(this.chavePreferencias, p);
  }
}
