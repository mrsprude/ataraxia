// Contratos (interfaces) que a infraestrutura cumpre. O domínio não sabe que existe Supabase.

import type { Perfil } from "./perfil";
import type { Bloco, DadosBloco, DiaSemana } from "./semana";
import type { DadosSessao, SessaoDetalhada } from "./sessao";
import type { NovaRevisao, ResultadoRevisao, Revisao } from "./revisao";
import type { Aula, DadosPlano, NovaAula, Plano, PlanoResumo, SituacaoPlano } from "./plano";

export interface PerfilRepository {
  /** Perfil de quem está logada; null se ainda não existe. */
  meuPerfil(): Promise<Perfil | null>;
  /** Guarda o nome (opcional) e marca o guia como concluído agora. */
  concluirGuia(nome: string | null): Promise<void>;
}

export type ResultadoCadastro = "logada" | "confirmar_email";

export interface ServicoConta {
  entrar(email: string, senha: string): Promise<void>;
  /** urlRetorno: para onde o link do email de confirmação leva. */
  criarConta(email: string, senha: string, urlRetorno: string): Promise<ResultadoCadastro>;
  recuperarSenha(email: string, urlRetorno: string): Promise<void>;
  definirNovaSenha(senha: string): Promise<void>;
}


export interface PlanoRepository {
  listar(): Promise<PlanoResumo[]>;
  /** null quando o plano não existe (ou não é da pessoa). */
  buscar(id: string): Promise<{ plano: Plano; aulas: Aula[] } | null>;
  /** Devolve o id do plano criado. */
  criar(dados: DadosPlano): Promise<string>;
  editar(id: string, dados: DadosPlano): Promise<void>;
  mudarSituacao(id: string, situacao: SituacaoPlano): Promise<void>;
  excluir(id: string): Promise<void>;
  /** Grava as aulas a partir da posição ordemInicial, na ordem recebida. */
  adicionarAulas(planoId: string, aulas: NovaAula[], ordemInicial: number): Promise<void>;
  /** concluidaEm null = desmarcar. */
  marcarAula(aulaId: string, concluidaEm: string | null): Promise<void>;
  removerAula(aulaId: string): Promise<void>;
}

export interface BlocoRepository {
  listar(): Promise<Bloco[]>;
  /** Devolve o id do bloco criado. */
  criar(dados: DadosBloco): Promise<string>;
  criarVarios(dados: DadosBloco[]): Promise<void>;
  editar(id: string, dados: DadosBloco): Promise<void>;
  remover(id: string): Promise<void>;
  /** Apaga todos os blocos dos dias informados. */
  removerDosDias(dias: DiaSemana[]): Promise<void>;
}

export interface SessaoRepository {
  /** Sessões com data a partir de "AAAA-MM-DD" (inclusive), da mais recente para a mais antiga. */
  listarDesde(data: string): Promise<SessaoDetalhada[]>;
  /** Sessões de um único dia. */
  listarDoDia(data: string): Promise<SessaoDetalhada[]>;
  /** Devolve o id da sessão criada. */
  criar(dados: DadosSessao): Promise<string>;
  editar(id: string, dados: DadosSessao): Promise<void>;
  remover(id: string): Promise<void>;
}

export interface RevisaoRepository {
  /** Todas as revisões ainda não feitas. */
  listarPendentes(): Promise<Revisao[]>;
  /** Revisões feitas a partir do instante ISO informado, da mais recente para a mais antiga. */
  listarFeitasDesde(instante: string): Promise<Revisao[]>;
  /** Devolve o id da revisão criada. */
  criar(nova: NovaRevisao): Promise<string>;
  responder(id: string, resultado: ResultadoRevisao, quando: string): Promise<void>;
  mudarData(id: string, dataPrevista: string): Promise<void>;
  excluir(id: string): Promise<void>;
  temPendenteDaAula(aulaId: string): Promise<boolean>;
}

export interface AgendaRepository {
  /** Código secreto do link, ou null se a agenda está desativada. */
  meuCodigo(): Promise<string | null>;
  /** Cria a agenda com um código novo, sorteado pelo banco, e devolve o código. */
  ativar(): Promise<string>;
  /** Apaga o código: o link para de funcionar. */
  desativar(): Promise<void>;
}
