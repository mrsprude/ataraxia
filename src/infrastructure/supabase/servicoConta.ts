// ServicoConta com o login do Supabase (email e senha). Traduz os erros para português.
import type { AuthError, SupabaseClient } from "@supabase/supabase-js";
import type { ResultadoCadastro, ServicoConta } from "@/domain/repositorios";

const MENSAGENS: Record<string, string> = {
  invalid_credentials: "Email ou senha incorretos.",
  email_not_confirmed: "Confirme o seu email antes de entrar: abra o link que enviamos para a sua caixa de entrada.",
  user_already_exists: "Já existe uma conta com esse email. Tente entrar.",
  weak_password: "Essa senha é fraca. Use pelo menos 8 caracteres, misturando letras e números.",
  same_password: "A nova senha precisa ser diferente da atual.",
  over_email_send_rate_limit: "Muitos emails enviados em pouco tempo. Espere alguns minutos e tente de novo.",
  over_request_rate_limit: "Muitas tentativas. Espere um pouco e tente de novo.",
};

export function mensagemDeErro(erro: Pick<AuthError, "code" | "message">): string {
  return (erro.code && MENSAGENS[erro.code]) || "Não foi possível concluir agora. Tente de novo em instantes.";
}

export class SupabaseServicoConta implements ServicoConta {
  constructor(private readonly db: SupabaseClient) {}

  async entrar(email: string, senha: string): Promise<void> {
    const { error } = await this.db.auth.signInWithPassword({ email, password: senha });
    if (error) throw new Error(mensagemDeErro(error));
  }

  async criarConta(email: string, senha: string, urlRetorno: string): Promise<ResultadoCadastro> {
    const { data, error } = await this.db.auth.signUp({ email, password: senha, options: { emailRedirectTo: urlRetorno } });
    if (error) throw new Error(mensagemDeErro(error));
    return data.session ? "logada" : "confirmar_email";
  }

  async recuperarSenha(email: string, urlRetorno: string): Promise<void> {
    const { error } = await this.db.auth.resetPasswordForEmail(email, { redirectTo: urlRetorno });
    if (error) throw new Error(mensagemDeErro(error));
  }

  async definirNovaSenha(senha: string): Promise<void> {
    const { error } = await this.db.auth.updateUser({ password: senha });
    if (error) throw new Error(mensagemDeErro(error));
  }
}
