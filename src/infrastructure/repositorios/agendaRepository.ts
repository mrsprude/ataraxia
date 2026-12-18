// AgendaRepository com Supabase (tabela agendas, protegida por RLS).

import type { SupabaseClient } from "@supabase/supabase-js";
import type { AgendaRepository } from "@/domain/repositorios";

function falhou(acao: string): never {
  throw new Error(`Não foi possível ${acao} agora. Tente de novo em instantes.`);
}

export class SupabaseAgendaRepository implements AgendaRepository {
  constructor(private readonly db: SupabaseClient) {}

  private async minhaId(): Promise<string> {
    const { data } = await this.db.auth.getUser();
    if (!data.user) throw new Error("Sua sessão expirou. Entre de novo.");
    return data.user.id;
  }

  async meuCodigo(): Promise<string | null> {
    const { data, error } = await this.db.from("agendas").select("codigo").maybeSingle();
    if (error) falhou("carregar a agenda");
    return (data as { codigo: string } | null)?.codigo ?? null;
  }

  async ativar(): Promise<string> {
    const { data, error } = await this.db.from("agendas").insert({ user_id: await this.minhaId() }).select("codigo").single();
    if (error || !data) falhou("ativar a agenda");
    return (data as { codigo: string }).codigo;
  }

  async desativar(): Promise<void> {
    const { error } = await this.db.from("agendas").delete().eq("user_id", await this.minhaId());
    if (error) falhou("desativar a agenda");
  }
}
