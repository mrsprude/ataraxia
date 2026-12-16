// SessaoRepository com Supabase (tabela sessoes_estudo, protegida por RLS).

import type { SupabaseClient } from "@supabase/supabase-js";
import type { SessaoRepository } from "@/domain/repositorios";
import type { DadosSessao, Sessao, SessaoDetalhada } from "@/domain/sessao";

export type LinhaSessao = { id: string; plano_id: string; aula_id: string | null; data: string; minutos: number; nota: string | null };

const CAMPOS = "id, plano_id, aula_id, data, minutos, nota";

export function sessaoDoBanco(l: LinhaSessao): Sessao {
  return { id: l.id, planoId: l.plano_id, aulaId: l.aula_id, data: l.data, minutos: l.minutos, nota: l.nota };
}

export function sessaoParaBanco(d: DadosSessao) {
  return { plano_id: d.planoId, aula_id: d.aulaId, data: d.data, minutos: d.minutos, nota: d.nota };
}

function falhou(acao: string): never {
  throw new Error(`Não foi possível ${acao} agora. Tente de novo em instantes.`);
}

export class SupabaseSessaoRepository implements SessaoRepository {
  constructor(private readonly db: SupabaseClient) {}

  async listarDesde(data: string): Promise<SessaoDetalhada[]> {
    return this.listar((q) => q.gte("data", data));
  }

  async listarDoDia(data: string): Promise<SessaoDetalhada[]> {
    return this.listar((q) => q.eq("data", data));
  }

  private async listar(filtrar: (q: ReturnType<typeof this.consulta>) => ReturnType<typeof this.consulta>): Promise<SessaoDetalhada[]> {
    const { data: linhas, error } = await filtrar(this.consulta())
      .order("data", { ascending: false })
      .order("criado_em", { ascending: false });
    if (error) falhou("carregar os estudos");
    // A aula vem junto (relação "muitos para um": objeto; a tipagem do cliente pode achar que é lista).
    type Linha = LinhaSessao & { aulas: { titulo: string } | { titulo: string }[] | null };
    return ((linhas ?? []) as unknown as Linha[]).map((l) => {
      const aula = Array.isArray(l.aulas) ? l.aulas[0] : l.aulas;
      return { ...sessaoDoBanco(l), aulaTitulo: aula?.titulo ?? null };
    });
  }

  private consulta() {
    return this.db.from("sessoes_estudo").select(`${CAMPOS}, aulas(titulo)`);
  }

  async criar(dados: DadosSessao): Promise<string> {
    const { data, error } = await this.db.from("sessoes_estudo").insert(sessaoParaBanco(dados)).select("id").single();
    if (error || !data) falhou("registrar o estudo");
    return (data as { id: string }).id;
  }

  async editar(id: string, dados: DadosSessao): Promise<void> {
    const { error } = await this.db.from("sessoes_estudo").update(sessaoParaBanco(dados)).eq("id", id);
    if (error) falhou("salvar o registro");
  }

  async remover(id: string): Promise<void> {
    const { error } = await this.db.from("sessoes_estudo").delete().eq("id", id);
    if (error) falhou("apagar o registro");
  }
}
