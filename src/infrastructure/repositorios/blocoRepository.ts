// BlocoRepository com Supabase (tabela blocos_estudo, protegida por RLS).

import type { SupabaseClient } from "@supabase/supabase-js";
import type { BlocoRepository } from "@/domain/repositorios";
import type { Bloco, DadosBloco, DiaSemana } from "@/domain/semana";

export type LinhaBloco = {
  id: string;
  plano_id: string;
  dia_semana: number;
  minutos: number;
  inicio: string | null; // o Postgres devolve "07:30:00"
  nota: string | null;
};

const CAMPOS = "id, plano_id, dia_semana, minutos, inicio, nota";

export function blocoDoBanco(l: LinhaBloco): Bloco {
  return {
    id: l.id,
    planoId: l.plano_id,
    dia: l.dia_semana as DiaSemana,
    minutos: l.minutos,
    inicio: l.inicio ? l.inicio.slice(0, 5) : null,
    nota: l.nota,
  };
}

export function blocoParaBanco(d: DadosBloco) {
  return { plano_id: d.planoId, dia_semana: d.dia, minutos: d.minutos, inicio: d.inicio, nota: d.nota };
}

function falhou(acao: string): never {
  throw new Error(`Não foi possível ${acao} agora. Tente de novo em instantes.`);
}

export class SupabaseBlocoRepository implements BlocoRepository {
  constructor(private readonly db: SupabaseClient) {}

  async listar(): Promise<Bloco[]> {
    const { data, error } = await this.db.from("blocos_estudo").select(CAMPOS).order("criado_em");
    if (error) falhou("carregar o planejamento");
    return ((data ?? []) as LinhaBloco[]).map(blocoDoBanco);
  }

  async criar(dados: DadosBloco): Promise<string> {
    const { data, error } = await this.db.from("blocos_estudo").insert(blocoParaBanco(dados)).select("id").single();
    if (error || !data) falhou("adicionar o bloco");
    return (data as { id: string }).id;
  }

  async criarVarios(dados: DadosBloco[]): Promise<void> {
    const { error } = await this.db.from("blocos_estudo").insert(dados.map(blocoParaBanco));
    if (error) falhou("copiar os blocos");
  }

  async editar(id: string, dados: DadosBloco): Promise<void> {
    const { error } = await this.db.from("blocos_estudo").update(blocoParaBanco(dados)).eq("id", id);
    if (error) falhou("salvar o bloco");
  }

  async remover(id: string): Promise<void> {
    const { error } = await this.db.from("blocos_estudo").delete().eq("id", id);
    if (error) falhou("remover o bloco");
  }

  async removerDosDias(dias: DiaSemana[]): Promise<void> {
    const { error } = await this.db.from("blocos_estudo").delete().in("dia_semana", dias);
    if (error) falhou("limpar os dias");
  }
}
