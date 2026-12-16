// Contratos (interfaces) que a infraestrutura cumpre. O domínio não sabe que existe Supabase.

import type { Perfil } from "./perfil";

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
