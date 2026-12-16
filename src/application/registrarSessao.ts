// Caso de uso: registrar uma sessão de estudo.
// - com uma aula, pode marcá-la como concluída;
// - pode agendar a 1ª revisão (aula, ou um assunto escrito quando não há aula).

import { z } from "zod";
import { ASSUNTO_MAXIMO, dataPrimeiraRevisao } from "@/domain/revisao";
import type { PlanoRepository, RevisaoRepository, SessaoRepository } from "@/domain/repositorios";
import { dataLocal } from "@/domain/sessao";
import { textoOpcional } from "./campos";
import { esquemaDadosSessao, type EntradaDadosSessao } from "./esquemasSessao";
import { executar, falha, type Resultado, validar } from "./resultado";

export type EntradaRegistrar = EntradaDadosSessao & {
  marcarAula: boolean;
  agendarRevisao?: boolean;
  /** O que revisar quando não há aula (ex.: "verbos irregulares"). */
  assuntoRevisao?: string | null;
};

export type Dependencias = {
  sessoes: SessaoRepository;
  planos: Pick<PlanoRepository, "marcarAula">;
  revisoes: Pick<RevisaoRepository, "criar" | "temPendenteDaAula">;
};

export type Registro = { sessaoId: string; revisaoEm: string | null };

const assunto = textoOpcional.refine((a) => a === null || a.length <= ASSUNTO_MAXIMO, {
  message: `O assunto da revisão pode ter no máximo ${ASSUNTO_MAXIMO} caracteres.`,
});

/** agora: o momento do registro (passado por parâmetro para facilitar o teste). */
export async function registrarSessao(deps: Dependencias, entrada: EntradaRegistrar, agora: Date = new Date()): Promise<Resultado<Registro>> {
  const hoje = dataLocal(agora);
  const v = validar(esquemaDadosSessao(hoje), entrada);
  if (!v.ok) return v;
  const a = validar(z.object({ assunto }), { assunto: entrada.assuntoRevisao });
  if (!a.ok) return a;
  const agendar = entrada.agendarRevisao === true;
  if (agendar && !v.valor.aulaId && !a.valor.assunto) return falha("Escreva o assunto a revisar (ou escolha uma aula).");

  return executar(async () => {
    const sessaoId = await deps.sessoes.criar(v.valor);
    if (v.valor.aulaId && entrada.marcarAula) await deps.planos.marcarAula(v.valor.aulaId, agora.toISOString());

    let revisaoEm: string | null = null;
    if (agendar) {
      // Aula com revisão pendente não ganha outra série (evita duplicar).
      const repetida = v.valor.aulaId ? await deps.revisoes.temPendenteDaAula(v.valor.aulaId) : false;
      if (!repetida) {
        revisaoEm = dataPrimeiraRevisao(v.valor.data, hoje);
        await deps.revisoes.criar({
          planoId: v.valor.planoId,
          aulaId: v.valor.aulaId,
          assunto: v.valor.aulaId ? null : a.valor.assunto,
          sessaoId,
          degrau: 1,
          dataPrevista: revisaoEm,
        });
      }
    }
    return { sessaoId, revisaoEm };
  });
}
