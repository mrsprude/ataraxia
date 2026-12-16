// PlanoRepository com Supabase (tabelas planos e aulas, protegidas por RLS).
// Converte as linhas do banco (snake_case) para as entidades do domínio (camelCase).

import type { SupabaseClient } from "@supabase/supabase-js";
import { type Aula, type CorPlano, type DadosPlano, type NovaAula, type Plano, type PlanoResumo, progresso, type SituacaoPlano, type TipoPlano } from "@/domain/plano";
import type { PlanoRepository } from "@/domain/repositorios";

export type LinhaPlano = {
  id: string;
  nome: string;
  tipo: TipoPlano;
  cor: number;
  link: string | null;
  descricao: string | null;
  situacao: SituacaoPlano;
  criado_em: string;
};

export type LinhaAula = {
  id: string;
  plano_id: string;
  titulo: string;
  modulo: string | null;
  ordem: number;
  concluida_em: string | null;
};

const CAMPOS_PLANO = "id, nome, tipo, cor, link, descricao, situacao, criado_em";
const CAMPOS_AULA = "id, plano_id, titulo, modulo, ordem, concluida_em";

export function planoDoBanco(l: LinhaPlano): Plano {
  const cor = (l.cor >= 1 && l.cor <= 6 ? l.cor : 1) as CorPlano;
  return { id: l.id, nome: l.nome, tipo: l.tipo, cor, link: l.link, descricao: l.descricao, situacao: l.situacao, criadoEm: l.criado_em };
}

export function aulaDoBanco(l: LinhaAula): Aula {
  return { id: l.id, planoId: l.plano_id, titulo: l.titulo, modulo: l.modulo, ordem: l.ordem, concluidaEm: l.concluida_em };
}

export function dadosParaBanco(d: DadosPlano) {
  return { nome: d.nome, tipo: d.tipo, cor: d.cor, link: d.link, descricao: d.descricao };
}

/** Mensagem amigável; o texto técnico do banco não vai para a tela. */
function falhou(acao: string): never {
  throw new Error(`Não foi possível ${acao} agora. Tente de novo em instantes.`);
}

export class SupabasePlanoRepository implements PlanoRepository {
  constructor(private readonly db: SupabaseClient) {}

  async listar(): Promise<PlanoResumo[]> {
    const { data, error } = await this.db.from("planos").select(`${CAMPOS_PLANO}, aulas(concluida_em)`).order("criado_em");
    if (error) falhou("carregar os planos");
    return ((data ?? []) as (LinhaPlano & { aulas: { concluida_em: string | null }[] | null })[]).map((l) => ({
      ...planoDoBanco(l),
      progresso: progresso((l.aulas ?? []).map((a) => ({ concluidaEm: a.concluida_em }))),
    }));
  }

  async buscar(id: string): Promise<{ plano: Plano; aulas: Aula[] } | null> {
    const { data, error } = await this.db.from("planos").select(CAMPOS_PLANO).eq("id", id).maybeSingle();
    if (error) falhou("carregar o plano");
    if (!data) return null;
    const aulas = await this.db.from("aulas").select(CAMPOS_AULA).eq("plano_id", id).order("ordem");
    if (aulas.error) falhou("carregar as aulas");
    return { plano: planoDoBanco(data as LinhaPlano), aulas: ((aulas.data ?? []) as LinhaAula[]).map(aulaDoBanco) };
  }

  async criar(dados: DadosPlano): Promise<string> {
    const { data, error } = await this.db.from("planos").insert(dadosParaBanco(dados)).select("id").single();
    if (error || !data) falhou("criar o plano");
    return (data as { id: string }).id;
  }

  async editar(id: string, dados: DadosPlano): Promise<void> {
    const { error } = await this.db.from("planos").update(dadosParaBanco(dados)).eq("id", id);
    if (error) falhou("salvar o plano");
  }

  async mudarSituacao(id: string, situacao: SituacaoPlano): Promise<void> {
    const { error } = await this.db.from("planos").update({ situacao }).eq("id", id);
    if (error) falhou("mudar a situação");
  }

  async excluir(id: string): Promise<void> {
    const { error } = await this.db.from("planos").delete().eq("id", id);
    if (error) falhou("excluir o plano");
  }

  async adicionarAulas(planoId: string, aulas: NovaAula[], ordemInicial: number): Promise<void> {
    const linhas = aulas.map((a, i) => ({ plano_id: planoId, titulo: a.titulo, modulo: a.modulo, ordem: ordemInicial + i }));
    const { error } = await this.db.from("aulas").insert(linhas);
    if (error) falhou("adicionar as aulas");
  }

  async marcarAula(aulaId: string, concluidaEm: string | null): Promise<void> {
    const { error } = await this.db.from("aulas").update({ concluida_em: concluidaEm }).eq("id", aulaId);
    if (error) falhou("marcar a aula");
  }

  async removerAula(aulaId: string): Promise<void> {
    const { error } = await this.db.from("aulas").delete().eq("id", aulaId);
    if (error) falhou("remover a aula");
  }
}
