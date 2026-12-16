// RevisaoRepository com Supabase (tabela revisoes, protegida por RLS).

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Degrau, NovaRevisao, ResultadoRevisao, Revisao } from "@/domain/revisao";
import type { RevisaoRepository } from "@/domain/repositorios";

export type LinhaRevisao = {
  id: string;
  plano_id: string;
  aula_id: string | null;
  assunto: string | null;
  sessao_id: string | null;
  degrau: number;
  data_prevista: string;
  feita_em: string | null;
  resultado: ResultadoRevisao | null;
  aulas: { titulo: string } | { titulo: string }[] | null;
};

const CAMPOS = "id, plano_id, aula_id, assunto, sessao_id, degrau, data_prevista, feita_em, resultado, aulas(titulo)";

export function revisaoDoBanco(l: LinhaRevisao): Revisao {
  // A aula vem junto (relação "muitos para um": objeto; a tipagem do cliente pode achar que é lista).
  const aula = Array.isArray(l.aulas) ? l.aulas[0] : l.aulas;
  const degrau = (l.degrau >= 1 && l.degrau <= 3 ? l.degrau : 1) as Degrau;
  return {
    id: l.id,
    planoId: l.plano_id,
    aulaId: l.aula_id,
    aulaTitulo: aula?.titulo ?? null,
    assunto: l.assunto,
    sessaoId: l.sessao_id,
    degrau,
    dataPrevista: l.data_prevista,
    feitaEm: l.feita_em,
    resultado: l.resultado,
  };
}

export function novaRevisaoParaBanco(n: NovaRevisao) {
  return { plano_id: n.planoId, aula_id: n.aulaId, assunto: n.assunto, sessao_id: n.sessaoId, degrau: n.degrau, data_prevista: n.dataPrevista };
}

function falhou(acao: string): never {
  throw new Error(`Não foi possível ${acao} agora. Tente de novo em instantes.`);
}

export class SupabaseRevisaoRepository implements RevisaoRepository {
  constructor(private readonly db: SupabaseClient) {}

  async listarPendentes(): Promise<Revisao[]> {
    const { data, error } = await this.db.from("revisoes").select(CAMPOS).is("feita_em", null).order("data_prevista");
    if (error) falhou("carregar as revisões");
    return ((data ?? []) as unknown as LinhaRevisao[]).map(revisaoDoBanco);
  }

  async listarFeitasDesde(instante: string): Promise<Revisao[]> {
    const { data, error } = await this.db.from("revisoes").select(CAMPOS).gte("feita_em", instante).order("feita_em", { ascending: false });
    if (error) falhou("carregar as revisões feitas");
    return ((data ?? []) as unknown as LinhaRevisao[]).map(revisaoDoBanco);
  }

  async criar(nova: NovaRevisao): Promise<string> {
    const { data, error } = await this.db.from("revisoes").insert(novaRevisaoParaBanco(nova)).select("id").single();
    if (error || !data) falhou("agendar a revisão");
    return (data as { id: string }).id;
  }

  async responder(id: string, resultado: ResultadoRevisao, quando: string): Promise<void> {
    const { error } = await this.db.from("revisoes").update({ feita_em: quando, resultado }).eq("id", id).is("feita_em", null);
    if (error) falhou("salvar a revisão");
  }

  async mudarData(id: string, dataPrevista: string): Promise<void> {
    const { error } = await this.db.from("revisoes").update({ data_prevista: dataPrevista }).eq("id", id);
    if (error) falhou("adiar a revisão");
  }

  async excluir(id: string): Promise<void> {
    const { error } = await this.db.from("revisoes").delete().eq("id", id);
    if (error) falhou("excluir a revisão");
  }

  async temPendenteDaAula(aulaId: string): Promise<boolean> {
    const { count, error } = await this.db.from("revisoes").select("id", { count: "exact", head: true }).eq("aula_id", aulaId).is("feita_em", null);
    if (error) falhou("conferir as revisões");
    return (count ?? 0) > 0;
  }
}
