// Busca a frequência na função Python GET /api/frequencia, com o token de quem está logada
// (a função repassa o token ao Supabase, e a RLS continua valendo).

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Frequencia } from "@/domain/frequencia";

/** Formato JSON devolvido por api/frequencia.py. */
export type RespostaFrequencia = {
  hoje: string;
  regra: "folga_nao_quebra" | "todo_dia";
  sequencia_atual: number;
  melhor_sequencia: number;
  estudou_hoje: boolean;
  mes: { ano: number; mes: number; dias_estudados: number; minutos: number; media_por_dia_estudado: number; dias: { data: string; minutos: number }[] };
  semanas: { inicio: string; estudado: number; planejado: number }[];
};

export function frequenciaDaApi(r: RespostaFrequencia): Frequencia {
  return {
    hoje: r.hoje,
    regra: r.regra,
    sequenciaAtual: r.sequencia_atual,
    melhorSequencia: r.melhor_sequencia,
    estudouHoje: r.estudou_hoje,
    mes: {
      ano: r.mes.ano,
      mes: r.mes.mes,
      diasEstudados: r.mes.dias_estudados,
      minutos: r.mes.minutos,
      mediaPorDiaEstudado: r.mes.media_por_dia_estudado,
      dias: r.mes.dias,
    },
    semanas: r.semanas,
  };
}

export async function buscarFrequencia(db: SupabaseClient, mes: string): Promise<Frequencia> {
  const { data } = await db.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sua sessão expirou. Entre de novo.");
  let res: Response;
  try {
    res = await fetch(`/api/frequencia?mes=${encodeURIComponent(mes)}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  } catch {
    throw new Error("Não foi possível calcular a frequência agora. Confira a conexão.");
  }
  if (!res.ok) {
    throw new Error(
      res.status === 404 || res.status >= 500
        ? "Não foi possível calcular a frequência agora. (No computador: o python3 dev_api.py está rodando?)"
        : "Não foi possível calcular a frequência agora."
    );
  }
  return frequenciaDaApi((await res.json()) as RespostaFrequencia);
}
