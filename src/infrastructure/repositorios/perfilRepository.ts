// PerfilRepository com Supabase (tabela perfis, protegida por RLS).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Perfil } from "@/domain/perfil";
import type { PerfilRepository } from "@/domain/repositorios";

type LinhaPerfil = { user_id: string; nome: string | null; guia_concluido_em: string | null };

export function perfilDoBanco(l: LinhaPerfil): Perfil {
  return { usuarioId: l.user_id, nome: l.nome, guiaConcluidoEm: l.guia_concluido_em };
}

export class SupabasePerfilRepository implements PerfilRepository {
  constructor(private readonly db: SupabaseClient) {}

  async meuPerfil(): Promise<Perfil | null> {
    const { data, error } = await this.db.from("perfis").select("user_id, nome, guia_concluido_em").maybeSingle();
    if (error) throw new Error(error.message);
    return data ? perfilDoBanco(data as LinhaPerfil) : null;
  }

  async concluirGuia(nome: string | null): Promise<void> {
    const { data } = await this.db.auth.getUser();
    if (!data.user) throw new Error("Sua sessão expirou. Entre de novo.");
    // upsert = cria a linha se o gatilho do cadastro não tiver criado; senão atualiza.
    const { error } = await this.db
      .from("perfis")
      .upsert({ user_id: data.user.id, nome, guia_concluido_em: new Date().toISOString() }, { onConflict: "user_id" });
    if (error) throw new Error("Não foi possível salvar agora. Tente de novo em instantes.");
  }
}
